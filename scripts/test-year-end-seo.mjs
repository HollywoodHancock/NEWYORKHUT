import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../src/index.js';
const origin='https://newyorkhut.com';
const env={ASSETS:{fetch:async()=>new Response('Not found',{status:404})}};
const get=path=>worker.fetch(new Request(origin+path),env,{});
const redirects=[
 ['/faq/farm-exemption','/learn/new-york-hut-farm-vehicle-exemption'],
 ['/exemptions/farm-vehicles','/learn/new-york-hut-farm-vehicle-exemption'],
 ['/learn/lost-new-york-hut-certificate','/learn/lost-hut-certificate'],
 ['/learn/lost-new-york-hut-decal','/learn/lost-or-damaged-hut-decal'],
 ['/filing/zero-activity-returns','/learn/amended-final-and-no-activity-mt-903-returns'],
 ['/faq/no-miles-return','/learn/amended-final-and-no-activity-mt-903-returns'],
 ['/faq/who-needs-hut','/learn/who-needs-a-new-york-hut-permit'],
];
test('year-end duplicate aliases are permanently redirected; root sitemap retains all five destinations',async()=>{
 const xml=await (await get('/sitemap.xml')).text();
 for(const [from,to] of redirects){
  const r=await get(from);
  assert.equal(r.status,301,from);
  assert.equal(r.headers.get('location'),origin+to);
  assert.ok(!xml.includes('<loc>'+origin+from+'</loc>'),from);
  assert.equal(xml.split('<loc>'+origin+to+'</loc>').length,2,to);
 }
});
test('canonical destinations preserve the transferred guidance and crawlability',async()=>{
 for(const [p,needle] of [
  ['/learn/new-york-hut-farm-vehicle-exemption',/contiguous.*entire calendar month/s],
  ['/learn/lost-hut-certificate',/operation is permitted while the replacement is pending/],
  ['/learn/lost-or-damaged-hut-decal',/Until then follow today’s rules/],
  ['/learn/amended-final-and-no-activity-mt-903-returns',/required zero-tax return/],
  ['/learn/who-needs-a-new-york-hut-permit',/credential screen/i],
  ['/permit-types',/Automotive Fuel Carrier Registration/],
  ['/oscar-login',/official NY OSCAR login/]
 ]){
  const r=await get(p),h=await r.text();
  assert.equal(r.status,200,p);assert.match(h,needle,p);
  assert.equal((h.match(/<title\b/gi)||[]).length,1,p);
  assert.equal((h.match(/rel="canonical"/gi)||[]).length,1,p);
  assert.ok(h.includes('rel="canonical" href="'+origin+p+'"'),p);
  assert.equal((h.match(/<h1\b/gi)||[]).length,1,p);
  assert.equal((h.match(/<footer\b/gi)||[]).length,1,p);
  assert.doesNotMatch(r.headers.get('x-robots-tag')||'',/noindex/i,p);
  assert.doesNotMatch(h,/<meta[^>]*name="robots"[^>]*noindex/i,p);
 }
});
test('spring 2027 guide retains current state login, transition details, and commercial handoff',async()=>{
 const home=await (await get('/')).text();
 assert.match(home,/id="oscar-update"/);
 assert.match(home,/href="\/oscar-login"[^>]*>Read the 2027 NY HUT changes/);
 const guide=await (await get('/oscar-login')).text();
 const bureauAt=guide.indexOf('id="bureau"'), loginAt=guide.indexOf('id="login"'), officialAt=guide.indexOf('id="official-sources"');
 assert.ok(bureauAt>=0 && bureauAt<guide.indexOf('id="decals"') && bureauAt<loginAt && loginAt<officialAt);
 const heroCta=guide.match(/<p class="hero-cta"><a class="cta" href="([^"]+)">([^<]+)<\/a>/);
 assert.ok(heroCta, 'Primary hero CTA exists');
 assert.match(heroCta[1], /^https:\/\/nyhut\.com\/ny-hut-permit\?/);
 assert.equal(heroCta[2], 'Start your NY HUT permit request');
 assert.match(guide.slice(bureauAt,loginAt),/Get help with your New York HUT registration/);
 assert.doesNotMatch(guide.slice(guide.indexOf('<main'),officialAt), /href="https?:\/\/(?:www\.)?oscar\.ny\.gov\//i, 'Direct official login link belongs only in references');
 assert.match(guide.slice(officialAt), /href="https?:\/\/(?:www\.)?oscar\.ny\.gov\//i);
 assert.match(home,/Read the 2027 NY HUT changes and permit assistance guide/);

 for(const needle of ['spring 2027','TMT-39','Business Online Services','25th-series','72-hour','https://www.tax.ny.gov/online/oscar-changes.htm','https://nyhut.com/ny-hut-permit'])assert.ok(guide.includes(needle),needle);
 assert.match(guide,/has not given an exact date/);
 const main=await (await get('/new-york-hut-guide')).text();
 assert.match(main,/href="\/oscar-login">2027 OSCAR transition guide/);
});
