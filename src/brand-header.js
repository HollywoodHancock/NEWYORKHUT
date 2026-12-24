// Single, deliberately scoped public header component. Existing page content,
// canonical tags, article links, sitemaps, and legacy banner URLs stay unchanged.
export const DESKTOP_BANNER = '/newyorkhut-green-desktop-5a3a09653b45.webp';
export const MOBILE_BANNER = '/newyorkhut-green-mobile-fd6c65134ca6.webp';
const ALT = 'NewYorkHUT.com — New York Highway Use Tax guides, tools, and compliance help';
const BANNER = `<div class="nyh-global-banner nyh-v76-banner nyh-green-banner"><picture><source media="(max-width:700px)" srcset="${MOBILE_BANNER}" width="960" height="400"><img src="${DESKTOP_BANNER}" alt="${ALT}" width="1800" height="518" loading="eager" decoding="async" fetchpriority="high"></picture></div>`;
const CSS = `<style id="nyh-green-brand-css">
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header){background:#fff!important;color:#123e2b!important;border-bottom:1px solid #d5e6db!important}
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) a{color:#123e2b!important}
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]{display:flex!important;align-items:center;justify-content:space-between;gap:12px;min-height:64px}
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]>a[href="/"]{flex:none;color:#123e2b!important;font-weight:850;margin:0!important}
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]>nav{display:flex!important;align-items:center;justify-content:flex-end;flex:1 1 auto;flex-wrap:wrap!important;gap:8px;min-width:0;overflow:visible!important}
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]>nav a{width:auto!important;color:#123e2b!important;border-color:#cddfd3!important;background:#f5faf6!important;border-radius:7px;padding:7px 10px!important;min-height:34px}
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]>nav a:hover{background:#e7f3e9!important;color:#124b2e!important}
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) a.nyh-header-order{display:inline-flex!important;justify-content:center;align-items:center;flex:none;background:#17643c!important;color:#fff!important;border:1px solid #17643c!important;border-radius:8px!important;text-decoration:none!important;font-weight:800!important;font-size:.84rem;line-height:1.2;text-align:center;padding:10px 14px!important;min-height:40px;max-width:100%}
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) a.nyh-header-order:hover{background:#124b2e!important;border-color:#124b2e!important}
header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) a:focus-visible{outline:3px solid #168352;outline-offset:3px}
.nyh-header-special-order{display:flex;justify-content:center;padding:7px 12px}
body .nyh-green-banner{height:clamp(200px,27vw,400px)!important;overflow:hidden!important;background:#062d20!important;border:0!important;width:100%!important}
body .nyh-green-banner picture{display:block;width:100%;max-width:1800px;height:100%;margin:auto}
body .nyh-green-banner img{display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center 50%!important}
@media(max-width:900px){
 header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]{display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;min-height:0;padding-top:7px;padding-bottom:7px}
 header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]>a[href="/"]{grid-column:1;grid-row:1;font-size:clamp(.85rem,3.7vw,1.16rem)!important;min-width:0;white-space:nowrap}
 header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]>a.nyh-header-order{grid-column:2;grid-row:1}
 header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]>nav{grid-column:1/-1;grid-row:2;justify-content:flex-start!important;flex-wrap:wrap!important;gap:4px 11px}
 header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) [data-nyh-brand-shell]>nav a{white-space:nowrap;flex:none;font-size:.83rem!important;padding:5px 6px!important;min-height:28px}
}
@media(max-width:700px){
 body .nyh-green-banner{height:auto!important;aspect-ratio:12/5}
 body .nyh-green-banner picture{height:100%}
 body .nyh-green-banner img{object-fit:contain!important}
 header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) a.nyh-header-order{font-size:.78rem;max-width:155px;padding:8px 10px!important;min-height:40px}
}
@media(max-width:360px){header.nyh-green-header:is(#nyh-global-header,.nyh-green-header) a.nyh-header-order{max-width:125px;font-size:.73rem;padding:7px 8px!important}}
</style>`;

// Only the recognized public header, and its immediately-adjacent historical banner,
// may be changed. No substitutions in page copy, metadata or footers.
export function applyBrandHeader(html, path) {
  if (html.includes('id="nyh-green-brand-css"')) return html;
  const match = /<header\b[^>]*>[\s\S]*?<\/header>/i.exec(html);
  if (!match) return html;
  let head = match[0];
  if (!head.includes('NewYorkHUT.com')) return html;
  const close = html.toLowerCase().indexOf('</head>');
  if (close < 0 || close >= match.index) return html;
  let order = /<a\b[^>]*href="([^"]+)"[^>]*>\s*Order Permit\s*<\/a>/i.exec(head);
  // Preserve tailored existing commerce URLs and campaign attribution.
  const href = order?.[1] || `https://nyhut.com/ny-hut-permit?utm_source=newyorkhut.com&amp;utm_medium=referral&amp;utm_campaign=authority_site&amp;utm_content=${encodeURIComponent(path === '/' ? 'home' : path.slice(1).replace(/\//g,'-'))}-header-order`;
  const cta = `<a class="nyh-header-order" href="${href}">Get Your NY HUT Permit</a>`;
  if (order) head = head.replace(order[0], '');
  head = head.replace(/^<header\b([^>]*)>/i, (_, attrs) => {
    return /\bclass="/.test(attrs) ? '<header' + attrs.replace('class="','class="nyh-green-header ') + '>' : '<header' + attrs + ' class="nyh-green-header">';
  });
  // The standard, alternate and core headers already share a direct brand + nav shell.
  const shell = /(<div\b[^>]*class="(?:nyh-global-nav|nyh-nav-wrap|wrap|w)"[^>]*>)(\s*<a\b[^>]*href="\/"[^>]*>[\s\S]*?<\/a>\s*<nav\b)/i;
  if (shell.test(head) && head.includes('</nav>')) {
    head = head.replace(shell, (_,div,children) => div.replace(/>$/,' data-nyh-brand-shell>') + children);
    head = head.replace('</nav>', '</nav>' + cta);
  } else {
    head = head.replace('</header>', '<div class="nyh-header-special-order">' + cta + '</div></header>');
  }
  const end = match.index + match[0].length;
  const rest = html.slice(end);
  const previousBanner = /^\s*<div\b[^>]*class="(?:nyh-global-banner nyh-v76-banner|banner)"[^>]*>\s*<img\b[^>]*\bsrc="[^"]*(?:newyorkhut-header-banner[^"]*|data:image\/webp[^"]*)"[^>]*>\s*<\/div>/i.exec(rest);
  return html.slice(0,close) + CSS + html.slice(close,match.index) + head + BANNER + rest.slice(previousBanner?.[0].length || 0);
}

export async function serveBrandAsset(request, env) {
  if (!env?.ASSETS?.fetch) return new Response('Banner asset unavailable',{status:503,headers:{'cache-control':'no-store'}});
  const response = await env.ASSETS.fetch(request);
  if (!response.ok && response.status !== 304) return response;
  const headers = new Headers(response.headers);
  headers.set('cache-control','public, max-age=31536000, immutable');
  headers.set('x-content-type-options','nosniff');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
