import site from './index-v117.js';
import {applyBrandHeader, DESKTOP_BANNER, MOBILE_BANNER, serveBrandAsset} from './brand-header.js';
import {LEGACY_SITEMAP_PATHS} from './legacy-sitemaps.js';
import {CORE_GUIDES, renderCoreGuide} from './content/core-guides.js';
import {EDUCATIONAL_REDIRECTS, canonicalPath, reconcileEducationalLinks, reconcileConsolidatedSitemap} from './seo-consolidation.js';

const VERSION = 'v118';
const FEATURE = 'restore-missing-footer-v118';
const FOOTER_STYLE = `<style id="nyh118-footer-css">
#nyh47-footer.nyh118-footer{display:block!important;background:#061f37;color:#dce8f3;padding:42px 0 20px;font-family:Inter,system-ui,sans-serif}
.nyh118-inner{width:min(1180px,calc(100% - 40px));margin:auto}
.nyh118-grid{display:grid;grid-template-columns:1.5fr repeat(3,1fr);gap:28px}
#nyh47-footer.nyh118-footer h2,#nyh47-footer.nyh118-footer h3{color:#fff;margin:0 0 12px}
#nyh47-footer.nyh118-footer h3{font-size:.85rem;text-transform:uppercase;letter-spacing:.07em}
#nyh47-footer.nyh118-footer a{display:block;color:#dce8f3!important;margin:8px 0;text-decoration:none}
#nyh47-footer.nyh118-footer a:hover{text-decoration:underline}
.nyh118-bottom{border-top:1px solid rgba(255,255,255,.18);margin-top:25px;padding-top:16px;font-size:.85rem}
@media(max-width:700px){.nyh118-grid{grid-template-columns:1fr 1fr}.nyh118-grid>div:first-child{grid-column:1/-1}}
@media(max-width:430px){.nyh118-grid{grid-template-columns:1fr}.nyh118-grid>div:first-child{grid-column:auto}}
</style>`;

const FOOTER = `<footer id="nyh47-footer" class="nyh118-footer"><div class="nyh118-inner"><div class="nyh118-grid">
<div><h2>NewYorkHUT.com</h2><p>Independent New York Highway Use Tax education and carrier tools.</p><a href="https://nyhut.com/ny-hut-permit">Start a HUT permit at NYHUT.com</a></div>
<div><h3>Learn</h3><a href="/new-york-hut-guide">HUT permit guide</a><a href="/learn">Learning center</a><a href="/official-resources">Official resources</a></div>
<div><h3>Tools</h3><a href="/tools">All tools</a><a href="/tools/hut-permit-requirement">Permit requirement tool</a><a href="/ny-hut-axle-count">Axle-count guide</a></div>
<div><h3>Company</h3><a href="/about">About</a><a href="/privacy-policy">Privacy policy</a><a href="/terms">Terms</a></div>
</div><div class="nyh118-bottom">Independent educational resource—not a New York State agency.</div></div></footer>`;

export function restoreMissingFooter(html) {
  const lower = html.toLowerCase();
  if (lower.includes("<footer") || !lower.includes("</body>")) return html;
  const headEnd = lower.indexOf("</head>");
  const withStyle = headEnd < 0
    ? html
    : html.slice(0, headEnd) + FOOTER_STYLE + html.slice(headEnd);
  const bodyEnd = withStyle.toLowerCase().indexOf("</body>");
  return bodyEnd < 0
    ? withStyle
    : withStyle.slice(0, bodyEnd) + FOOTER + withStyle.slice(bodyEnd);
}

export function setSearchNoindex(html) {
  const noindex = '<meta name="robots" content="noindex,follow">';
  const lower = html.toLowerCase();
  const doubleQuoteAt = lower.indexOf('name="robots"');
  const singleQuoteAt = lower.indexOf("name='robots'");
  const positions = [doubleQuoteAt, singleQuoteAt].filter(n => n >= 0);
  if (positions.length) {
    const nameAt = Math.min(...positions);
    const metaStart = lower.lastIndexOf("<meta", nameAt);
    const tagEnd = lower.indexOf(">", nameAt);
    if (metaStart >= 0 && tagEnd >= 0) {
      return html.slice(0, metaStart) + noindex + html.slice(tagEnd + 1);
    }
  }
  const headEnd = lower.indexOf("</head>");
  if (headEnd < 0) return html;
  return html.slice(0, headEnd) + noindex + html.slice(headEnd);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (path === DESKTOP_BANNER || path === MOBILE_BANNER) return serveBrandAsset(request, env);
    const target = canonicalPath(path);
    // Resolve reviewed aliases before the historical handlers and host redirect.
    // Keep a single hop, including HTTP/www and trailing-slash variants.
    if (EDUCATIONAL_REDIRECTS.has(path) || (CORE_GUIDES.has(target) &&
        (url.protocol !== 'https:' || url.hostname !== 'newyorkhut.com' || url.pathname !== target))) {
      const destination = new URL(target, 'https://newyorkhut.com');
      destination.search = url.search;
      return new Response(null, {status:301, headers:{location:destination.toString(),
        'cache-control':'public, max-age=300', 'x-newyorkhut-version':VERSION, 'x-newyorkhut-feature':FEATURE}});
    }
    const coreHtml = renderCoreGuide(path);
    const response = coreHtml === null ? await site.fetch(request, env, ctx) :
      new Response(coreHtml, {headers:{'content-type':'text/html; charset=utf-8', 'cache-control':'public, max-age=300'}});
    const headers = new Headers(response.headers);
    headers.set('x-newyorkhut-version', VERSION);
    headers.set('x-newyorkhut-feature', FEATURE);
    const type = headers.get('content-type') || '';
    if ((path === '/sitemap.xml' || LEGACY_SITEMAP_PATHS.has(path)) && response.status === 200 && type.includes('xml')) {
      const result = reconcileConsolidatedSitemap(await response.text(), {includeCoreGuides:path === '/sitemap.xml'});
      headers.set('x-sitemap-url-count', String(result.count));
      return new Response(result.xml, {status:200, headers});
    }
    if (response.status === 200 && type.includes('text/html')) {
      const html = reconcileEducationalLinks(restoreMissingFooter(await response.text()));
      const output = applyBrandHeader(path === '/search' ? setSearchNoindex(html) : html, path);
      return new Response(output, {
        status: response.status, statusText: response.statusText, headers
      });
    }
    return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
  }
};
