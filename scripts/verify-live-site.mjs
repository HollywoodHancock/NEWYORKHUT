import fs from 'node:fs';
import {LEGACY_ROUTE_REDIRECTS} from '../src/legacy-route-redirects.js';
import {CORE_GUIDES} from '../src/content/core-guides.js';
import {CONSOLIDATION_REDIRECTS} from '../src/seo-consolidation.js';
import {RECOVERY_PATHS} from './search-recovery-pages.mjs';

const base = process.env.SITE_URL || 'https://newyorkhut.com';
const routes = [...new Set(['/', '/learn', '/tools', '/services', '/search', '/new-york-hut-guide', '/form-tmt-1-ny-hut', '/terms', '/privacy-policy', ...CORE_GUIDES.keys(), ...RECOVERY_PATHS])];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const entry = fs.readFileSync('src/index.js', 'utf8');
const targetMatch = entry.match(/import\s+site\s+from\s+['"]\.\/(index-v(\d+)\.js)['"]/);
if (!targetMatch) throw new Error('Unable to determine active production target from src/index.js');
const expectedTarget = `src/${targetMatch[1]}`;
const expectedMarker = entry.match(/const DEPLOYMENT_MARKER = ['"]([^'"]+)/)?.[1];
const expectedVersion = `v${targetMatch[2]}`;

async function get(path) {
  let lastError;
  for (let attempt = 1; attempt <= 12; attempt++) {
    try {
      const response = await fetch(`${base}${path}`, {redirect: 'follow', headers: {'user-agent': 'NewYorkHUT-functional-guard/1.0'}});
      const body = await response.text();
      if (response.ok) return {response, body};
      lastError = new Error(`${path} returned HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await sleep(15000);
  }
  throw lastError;
}

async function getExpectedProbe() {
  let lastError;
  for (let attempt = 1; attempt <= 16; attempt++) {
    try {
      const probe = await get('/__deploy_probe');
      const data = JSON.parse(probe.body);
      if (data.version === expectedVersion && data.target === expectedTarget && data.deploymentMarker === expectedMarker) return {probe, data};
      lastError = new Error(`Deployment is ${data.version}/${data.target}; waiting for ${expectedVersion}/${expectedTarget}`);
    } catch (error) {
      lastError = error;
    }
    await sleep(15_000);
  }
  throw lastError;
}

const {probe, data} = await getExpectedProbe();
for (const [key, expected] of Object.entries({application: 'NewYorkHUT.com', version: expectedVersion, entrypoint: 'src/index.js', target: expectedTarget, deploymentMarker: expectedMarker})) {
  if (data[key] !== expected) throw new Error(`Probe ${key} expected ${expected}, received ${data[key]}`);
}

for (const route of routes) {
  const {response, body} = await get(route);
  if (!body.includes('aria-label="Primary navigation"')) throw new Error(`${route} is missing accessible primary navigation`);
  if (body.includes('body>header:not(#nyh47-header),body>nav:not(.nyh47-menu),body>footer:not(#nyh47-footer){display:none!important}')) {
    throw new Error(`${route} still contains the unmodified legacy header-hiding rule`);
  }
  if (response.headers.get('x-newyorkhut-version') !== expectedVersion) throw new Error(`${route} is not served by ${expectedVersion}`);
  if (!/<footer\b/i.test(body)) throw new Error(`${route} is missing a footer`);
  if ((body.match(/<footer\b/gi) || []).length !== 1) throw new Error(`${route} has duplicate footers`);
  for (const [label, pattern] of [
    ['title', /<title\b/gi],
    ['canonical', /<link\b[^>]*\brel=["']canonical["']/gi],
    ['H1', /<h1\b/gi]
  ]) {
    const count = (body.match(pattern) || []).length;
    if (count !== 1) throw new Error(`${route} expected one ${label}, found ${count}`);
  }
  const shouldNoindex = route === '/search';
  const robotsHeader = response.headers.get('x-robots-tag') ?? '';
  if (shouldNoindex ? !/\bnoindex\b/i.test(robotsHeader) : /\bnoindex\b/i.test(robotsHeader)) {
    throw new Error(`${route} has unexpected X-Robots-Tag: ${robotsHeader}`);
  }
  const canonicalTag = body.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/i)?.[0];
  const canonical = canonicalTag?.match(/\bhref=["']([^"']+)["']/i)?.[1];
  if (canonical !== `${base}${route}`) throw new Error(`${route} has unexpected canonical ${canonical}`);
  const robotsMeta = body.match(/<meta\b[^>]*name=["']robots["'][^>]*>/i)?.[0] ?? '';
  if (shouldNoindex ? !/\bnoindex\b/i.test(robotsMeta) : /\bnoindex\b/i.test(robotsMeta)) {
    throw new Error(`${route} has unexpected robots meta: ${robotsMeta || '(missing)'}`);
  }
  console.log(`PASS ${route}`);
}

// Check the old hostname itself, not only current sitemap destinations.
// A reduced but internally valid sitemap must not hide a lost historical page.
if (base === 'https://newyorkhut.com') {
  for (const route of RECOVERY_PATHS) {
    const response = await fetch(`http://www.newyorkhut.com${route}`, {redirect:'manual', signal:AbortSignal.timeout(25000)});
    const expected = `${base}${route}`;
    if (response.status !== 301 || response.headers.get('location') !== expected) {
      throw new Error(`Historical URL ${route} must redirect directly to ${expected}; got ${response.status}/${response.headers.get('location')}`);
    }
    await response.arrayBuffer();
    console.log(`PASS historical HTTP/www ${route}`);
  }
}

for (const [source, target] of [
  ...LEGACY_ROUTE_REDIRECTS,
  ...CONSOLIDATION_REDIRECTS,
  ['/what-is-hut', '/new-york-hut-guide'],
  ['/new-york-hut-weight-threshold', '/learn/how-gvw-affects-your-hut-tax'],
  ['/learn/adding-a-vehicle-to-your-new-york-hut-account', '/learn/adding-a-vehicle-to-new-york-hut']
]) {
  let response;
  for (let attempt = 0; attempt < 6; attempt++) {
    response = await fetch(`${base}${source}`, {redirect: 'manual'});
    if (response.status === 301 && new URL(response.headers.get('location')).pathname === target) break;
    await response.arrayBuffer();
    await sleep(5000);
  }
  if (response.status !== 301) throw new Error(`${source} expected 301, received ${response.status}`);
  if (new URL(response.headers.get('location')).pathname !== target) throw new Error(`${source} has unexpected redirect target`);
  console.log(`PASS ${source} → ${target}`);
}

const missing = await fetch(`${base}/__missing_route_regression_20261006`, {redirect: 'manual'});
if (missing.status !== 404) throw new Error(`Unknown route expected 404, received ${missing.status}`);
console.log('PASS unknown route → 404');

console.log('Live production functional check passed for deployment probe and all critical routes.');
