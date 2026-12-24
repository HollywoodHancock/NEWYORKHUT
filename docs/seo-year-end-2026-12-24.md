# NewYorkHUT.com — year-end duplicate content and OSCAR discovery release

Date: 2026-12-24. Prior production source: `923d4aa2abc9ce032195ab3096673a17abab14ac`. Rollback: revert this release as a unit and let the normal Cloudflare build deploy that revert. Keep the August homepage, canonical HTTPS apex host, and historical traffic-earning pages. NYHUT.com is not changed.

Hypothesis: consolidate redundant answers into the existing sitemap-listed destination, align internal links and redirects, and give the existing 2027 OSCAR guide crawlable discovery from the home page and relevant articles. Look for Google selecting the intended canonicals and improved impressions on the destination URLs; do not confuse an indexing request with ranking recovery.

Search Console baseline as of Dec 24: all-known indexing 177 indexed / 260 not indexed; sitemap-filtered 68 indexed / 7 discovered not indexed (75 known); root sitemap 76 live URLs. 101 redirect, 81 proper alternate canonical, 36 404, 16 crawled not indexed. Seven-day performance through Dec 22: 0 clicks, 52 impressions, avg position 34.4 vs prior 7 days 0 clicks, 57 impressions, position 37.9. 3 months Sep 23–Dec 22: 488 impressions, 2 clicks, avg position 47.3. 28-day baseline not yet captured; record separately if available. OSCAR guide live Google test eligible; last indexed inspection still crawled not indexed (Dec 21 successful fetch). It is in the current live sitemap.

## Reviewed duplicate paths
Render audit: 254 route candidates, 216 HTML responses, 201 indexable self-canonicals. Compared titles, H1 and five-word shingle overlap; template similarity is a flag, not evidence for blanket deletion. Seven redundant sources map directly to five existing sitemap destinations:

| Old URL | Canonical destination |
| --- | --- |
| /faq/farm-exemption | /learn/new-york-hut-farm-vehicle-exemption |
| /exemptions/farm-vehicles | /learn/new-york-hut-farm-vehicle-exemption |
| /learn/lost-new-york-hut-certificate | /learn/lost-hut-certificate |
| /learn/lost-new-york-hut-decal | /learn/lost-or-damaged-hut-decal |
| /filing/zero-activity-returns | /learn/amended-final-and-no-activity-mt-903-returns |
| /faq/no-miles-return | /learn/amended-final-and-no-activity-mt-903-returns |
| /faq/who-needs-hut | /learn/who-needs-a-new-york-hut-permit |

Retained unique farm eligibility and examples, documentation, mixed-use tax rule, certificate/decal replacement and interim operation checks, and return workflow. Verified the farm policy against official TB-HU-245. Kept /permit-types because it is a workflow directory, not a duplicate of the general permit article. Separate vehicle and exemption pages and cost/FAQ/filing templates share significant boilerplate (vehicle examples often >60% five-word shingle similarity). Review January performance and intent before improving these, not a mass redirect. Preserve historical clicked pages including /vehicles/box-trucks and /vehicles/garbage-trucks. No new page or cross-domain canonical.

## Spring 2027
Keep /oscar-login as the single 2027 transition guide with an updated source check date, direct official login section first, and a small visible home-page link. Clarify TMT-39 retirement timing in the general permit guide and decal changes only at launch in the replacement article. Official announcement: https://www.tax.ny.gov/online/oscar-changes.htm (checked Dec 24). No exact launch date; current rules remain applicable until go-live. Keep independent educational role and NYHUT.com order links.

## Verification
Existing 31 functional tests and dedicated year-end test cover historical routes, direct redirects, all sitemap families and updated guides. Build and live smoke checks must pass; verify deployment marker `v118-year-end-seo-2026-12-24`. Recheck Search Console after one and two weeks, then twice weekly through Jan 31. Prioritize sitemap-known pages (68 of 75 indexed), OSCAR canonical/indexing, queries such as NY HUT login and NY HUT permit, organic impressions and clicks; report lag and seasonality. Do not treat all excluded URLs as errors.

## Same-day correction: service assistance first (owner direction)
Supersedes the original decision to put the state login first. The existing /oscar-login URL, title, H1, canonical and 2027 facts remain intact. Lead with paid NYHUT.com permit assistance and the service bureau workflow; the primary CTA goes to https://nyhut.com/ny-hut-permit. State login transition context follows the core topics, with direct state login only in the official source references. The homepage notice points to the guide as a permit assistance resource. No changes to redirects, sitemaps, other educational guides or commerce flow. Dedicated regression test enforces the CTA, section order and reference-only login link.

## Same-day visual release: distinct educational brand

Owner approved the forest-green Hudson Valley header and requested desktop/mobile optimization and publication. Prior commit for rollback: `f48e9f7aed6a327e1d3e9910404f69e66ac352f7`. Hypothesis: clearer visual separation between the knowledge site and commercial NYHUT.com, a legible mobile banner and smaller transfer sizes, without changing content or search signals. Reuse the same-day search baseline above (28-day figures unavailable); this is not a ranking experiment. No URL, metadata, canonical, H1, article, sitemap, redirect, checkout or state-login guidance changes. New header uses fingerprinted 1800x518 desktop (160,486 bytes) and 960x400 mobile (66,506 bytes) WebP assets; the original blue asset routes remain available. The shared public header retains tailored permit URLs, adds a clear service CTA to headers without one and preserves educational navigation. The previous seven consolidation redirects and reference-only state login remain in place. Regression coverage includes the union of historical and all published sitemap routes, all 299 successful HTML renders, assets and responsive selection. Verify probe `v118-green-brand-2026-12-24` and live sitemap after deployment, then continue the planned January search monitoring; no fresh indexing requests for visual changes.
