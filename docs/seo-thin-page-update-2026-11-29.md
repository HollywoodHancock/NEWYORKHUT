# SEO thin-page update — 2026-11-29

## Hypothesis

Adding original, decision-useful guidance to the eligibility checker and VIN decoder, plus an original cross-program decision map to the Carrier Compliance Center, will make these pages more useful as standalone educational resources. Keep the three URLs, their canonicals, and the NYHUT.com service hand-offs unchanged.

## Baseline

- Property: `sc-domain:newyorkhut.com`
- Search type: Web
- Search Console performance data last updated about four hours before this review; settled dates shown by GSC:
  - Previous 28 days: 2026-10-31 to 2026-11-27 — sitewide 1 click, 149 impressions, 0.7% CTR, average position 51.3.
  - Previous 7 days: 2026-11-21 to 2026-11-27 — sitewide 0 clicks, 33 impressions, 0% CTR, average position 59.8.
- A page filter matching the three affected URLs returned 0 clicks and 0 impressions in both windows.
- The Pages indexing report's last update was still 2026-11-22 at the time of work, so it did not yet reflect later crawl or validation activity.
- URL Inspection showed the eligibility checker was indexed, with last crawl 2026-11-20 08:01 ET, smartphone Googlebot, successful fetch, indexing allowed, and the self URL as user-declared canonical. It showed no referring sitemap. The VIN decoder and Carrier Compliance Center were also reported as indexed; their last-crawl details were not expanded.
- Baseline limitation: the 7-day/28-day page filter was combined across the three affected URLs. No individual page breakdown or query breakdown was captured before the edit.

## Affected URLs

- `https://newyorkhut.com/tools/eligibility-checker`
- `https://newyorkhut.com/tools/vin-decoder`
- `https://newyorkhut.com/carrier-compliance-center`

No URL consolidation, redirects, canonical changes, sitemap edits, or NYHUT.com ordering/payment changes were made.

## Changes

- Eligibility checker: added the distinction between gross-weight and unloaded-weight methods, an explanation of what the screen cannot decide, and direct New York Tax Department references.
- VIN decoder: added NHTSA data limits, a practical cross-check against vehicle records and actual configuration, and links to NHTSA and NY Tax guidance. The existing decoder form and endpoint were preserved.
- Carrier Compliance Center: added a decision table showing which carrier record to check for HUT, IFTA, IRP, federal HVUT, UCR, and FMCSA, with links to the existing detailed guides.
- Repository source: updated `src/index-v49.js`, `src/index-v36.js`, and `src/index-v65.js`. An initial edit to the unused VIN module `src/index-v26.js` was removed in the follow-up commit.
- Source commits: `182ace74f4274fd9aaa0409780d250692df2e953` and `a1e106d5b093026451f6f4e037a1f713047e4c76`. The pre-change source commit for rollback is `167335dbbe4a7102a9765422d75201fc9a87b719`.

## Deployment and checks

- Cloudflare Worker: `newyorkhut`; content deployment `5e911561e1d54d7a90b4a4c2545b6a3c`; updated 2026-11-29 18:13 UTC.
- Production browser checks on 2026-11-29 confirmed the added visible content on all three intended URLs. The navigation, canonical URLs, and NYHUT.com hand-off links remained present.
- Search Console URL Inspection returned “URL is on Google” for all three pages. After the edits, each URL was submitted separately; Google confirmed each was added to its priority crawl queue.
- Automated source build, full redirect/sitemap audit, and order-flow smoke test were not run for this content-only release. No claim is made that Google has recrawled the new content or that rankings have recovered.

## Follow-up

Review each URL in Search Console after Google recrawls it. Check the Pages report for updated crawl dates and compare like-for-like 28-day and 7-day performance windows. Do not submit the unchanged URLs repeatedly; Google said duplicate submissions do not change queue priority.