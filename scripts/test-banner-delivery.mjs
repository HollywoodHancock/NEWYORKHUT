import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import site from '../src/index.js';
import {DESKTOP_BANNER,MOBILE_BANNER,applyBrandHeader} from '../src/brand-header.js';
import {LEGACY_SITEMAP_PATHS} from '../src/legacy-sitemaps.js';

const origin = 'https://newyorkhut.com';
const oldWebp = '/newyorkhut-header-banner-bda5bffb9eba.webp';
const oldPng = '/newyorkhut-header-banner.png';
const assetPaths = [DESKTOP_BANNER, MOBILE_BANNER, oldWebp, oldPng];
const env = {ASSETS:{fetch:async()=>new Response('not found',{status:404})}};
const get = path => site.fetch(new Request(origin+path),env,{});

test('optimized green desktop and mobile assets are fingerprinted, small and requested responsively', async () => {
  const desktop = readFileSync(new URL('../public' + DESKTOP_BANNER, import.meta.url));
  const mobile = readFileSync(new URL('../public' + MOBILE_BANNER, import.meta.url));
  for (const [asset, bytes, budget] of [[DESKTOP_BANNER,desktop,200_000],[MOBILE_BANNER,mobile,100_000]]) {
    assert.ok(bytes.length < budget, asset);
    assert.ok(asset.includes(createHash('sha256').update(bytes).digest('hex').slice(0,12)));
    assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  }
  assert.ok(mobile.length < desktop.length);
  // The route inventory and all published sitemaps cover both historical and core shells.
  const routeBaseline = JSON.parse(readFileSync(new URL('./site-route-baseline.json',import.meta.url)));
  const paths = new Set(routeBaseline.map(x=>x[0]));
  for (const map of ['/sitemap.xml',...LEGACY_SITEMAP_PATHS]) {
    const xml = await (await get(map)).text();
    for (const entry of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) paths.add(new URL(entry[1]).pathname);
  }
  let count = 0;
  for (const path of paths) {
    const response = await get(path);
    if (response.status!==200 || !response.headers.get('content-type')?.includes('text/html')) continue;
    const html = await response.text();
    const image = html.match(/<div\b[^>]*class="[^"]*nyh-green-banner[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    assert.ok(image, path+' missing green banner');
    assert.equal((html.match(/class="nyh-global-banner nyh-v76-banner nyh-green-banner"/g)||[]).length,1,path);
    assert.doesNotMatch(html,/<img\b[^>]*src="[^"]*newyorkhut-header-banner(?:-bda5bffb9eba\.webp|\.png)/i,path+' old banner still visible');
    for (const attr of [`src="${DESKTOP_BANNER}"`,`srcset="${MOBILE_BANNER}"`,'media="(max-width:700px)"','width="1800"','height="518"','loading="eager"','fetchpriority="high"']) assert.ok(image.includes(attr),path+' '+attr);
    const header = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)?.[0];
    assert.match(header,/class="nyh-header-order" href="https:\/\/nyhut\.com\//,path);
    assert.match(header,/>Get Your NY HUT Permit<\/a>/,path);
    assert.equal(applyBrandHeader(html,path),html,path+' idempotency');
    count++;
  }
  assert.ok(count>=200, 'Verified '+count+' educational pages');
  console.log('Green header verified on '+count+' live-renderable HTML routes');
});

test('header branding preserves metadata, all page body content and tailored commerce URLs', () => {
  const before = '<!doctype html><html><head><title>Original title</title><link rel="canonical" href="https://newyorkhut.com/test"></head><body><header id="nyh-global-header"><div class="nyh-global-nav"><a href="/">NewYorkHUT.com</a><nav aria-label="Primary navigation"><a href="/learn">Learn</a><a href="https://nyhut.com/ny-hut-renewal?utm_source=test&amp;utm_medium=referral">Order Permit</a></nav></div></header><div class="banner"><img src="/newyorkhut-header-banner.png?v=20260802-05"></div><main><h1>Original H1</h1><p>Original page copy.</p></main><footer>Original footer.</footer></body></html>';
  const after = applyBrandHeader(before,'/test');
  assert.equal(after.slice(after.indexOf('<main>')),before.slice(before.indexOf('<main>')));
  assert.match(after,/<title>Original title<\/title><link rel="canonical" href="https:\/\/newyorkhut\.com\/test">/);
  assert.match(after,/href="\/learn">Learn<\/a>/);
  assert.match(after,/href="https:\/\/nyhut\.com\/ny-hut-renewal\?utm_source=test&amp;utm_medium=referral">Get Your NY HUT Permit<\/a>/);
  assert.doesNotMatch(after,/<img src="\/newyorkhut-header-banner\.png/);
});

test('new and historical assets preserve HEAD and conditional semantics', async () => {
  for (const path of [...assetPaths,oldPng+'?v=20260802-05']) for (const method of ['GET','HEAD']) {
    let calls=0;
    const assetEnv={ASSETS:{fetch:async request=>{
      calls++; assert.equal(request.url,origin+path); assert.equal(request.method,method);
      assert.equal(request.headers.get('if-none-match'),'"banner"');
      return new Response(null,{status:304,headers:{etag:'"banner"'}});
    }}};
    const response=await site.fetch(new Request(origin+path,{method,headers:{'if-none-match':'"banner"'}}),assetEnv,{});
    assert.equal(calls,1);assert.equal(response.status,304);assert.equal(response.headers.get('etag'),'"banner"');assert.equal(await response.text(),'');
  }
});

test('banner asset delivery preserves bytes, MIME type and immutable fingerprinted caching',async()=>{
  for(const path of assetPaths){
    const mime=path.endsWith('.webp')?'image/webp':'image/png';
    // New assets checked above; use a deterministic upstream fixture for legacy compatibility.
    const bytes=path===DESKTOP_BANNER||path===MOBILE_BANNER ? readFileSync(new URL('../public'+path,import.meta.url)) : Buffer.from('legacy asset fixture');
    const assetEnv={ASSETS:{fetch:async()=>new Response(bytes,{headers:{'content-type':mime}})}};
    const response=await site.fetch(new Request(origin+path),assetEnv,{});
    assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),mime);assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes);
    assert.match(response.headers.get('cache-control'),path===oldPng?/max-age=86400/:/max-age=31536000, immutable/);
  }
});
