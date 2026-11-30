# CouponPush traffic recovery

## Search Console evidence received after authentication

The user supplied an admin screenshot showing **5 clicks, 110 impressions, 4.5% CTR and average position 5.5**. These are actual reported Google Search metrics for the selected window, distinct from Semrush's estimated zero traffic. The screenshot crops out dates, the property selector and filters, so the reporting window and population remain unspecified. Visible rows are preserved in `gsc-screenshot-baseline-2026-10-21.json`.

The homepage has four clicks; `/store/flipkart/` has one click and 18 page impressions. A separate query row records `flipkart coupon code for earbuds` with one click and one impression. This is an initial lead, not evidence of a large attainable audience or a proven query/page pairing. The query and page tables are not joined. Average position 5.5 describes recorded impressions and is not evidence that broad commercial keywords rank near fifth. Query detail can omit searches; do not attribute the four homepage clicks to branded traffic from this screenshot.

Additional current page/source checks identified two concrete editorial problems:

1. Flipkart offer ID 18 is classified as a code, but the stored value is `COUPON CODE ACTIVATED`. It has no source or review date. Treat it as an unsupported placeholder and review the actual merchant offer; do not present it as a usable code or automatically relabel the unverified 80% saving as confirmed. The existing Flipkart URL should be the first small content pilot once a real offer is sourced. Explain earbuds model/variant, seller, code versus sale-price or bank eligibility and the payable amount. No new earbuds URL is justified by one impression alone.
2. Amazon's supplied metadata says `Up to 80% Off 2025`, claims daily verified codes, and describes Summer Sale 2026 as live while the page has zero public codes. Replace stale and unsupported promises with inventory-appropriate metadata and reviewed promotion information. The single headphone-query impression justifies checking relevance, not a forecast or a new page by itself.

Use the existing Derma Co page to answer bundle availability and sale-end questions only against a dated official promotion. Keep Blinkit on the shortlist and explain account/payment eligibility when current source terms exist. Continue the six-empty-store recovery queue in parallel with these already-visible pages. A screenshot with only a few non-branded impressions does not justify mass-producing pages or buying backlinks.

No production content or catalog rows were changed in response to the screenshot. Its figures are a baseline, not a before/after result of the prepared local work. Source guidance: [Google's aggregation explanation](https://support.google.com/webmasters/answer/17011364) and [query dimensions and anonymized queries](https://support.google.com/webmasters/answer/17011259).

Reviewed 21 October 2026. Market: India. The immediate growth opportunity is recovering useful merchant pages with current offers, then choosing the next pages from Search Console evidence.

## Findings

| Priority | Finding | Evidence | Action |
| --- | --- | --- | --- |
| P0 | Six existing beauty/fashion pages have zero active offers and `noindex` | Fresh HTTP checks of Deconstruct, Snitch, Pilgrim, NEWME, Foxtale and Plum; local records expired on October 5 | Restore sourced useful inventory, refresh catalog, rebuild and confirm indexability. Keep empty pages out of the index until useful. |
| P1 | Only three Semrush India tracked queries, positions 70, 75 and 83 | `organic-keywords-2026-10-21.json`; Cetaphil queries attributed to homepage, headphone query to Amazon | Check actual query/page assignments and index status in Search Console. Third-party ranking coverage is not all site traffic. |
| P1 | Offer reviews are stale or missing even on date-eligible pages | `catalog-freshness-2026-10-21.json`: 26 canonical snapshot stores; 15 empty, eight priority stores need maintenance | Recheck source, audience, minimum spend, exclusions and date. Unknown expiry is not proof of continued availability. |
| P1 | Full catalog refresh could not be verified | Five direct API requests returned 403 | Resolve catalog API access before production refresh. Do not publish an old snapshot as though it contains the imported offers. |
| P2 | Search Console baseline is missing | Existing baseline CSV is an unfilled template; user confirmed they can provide reports | Retrieve 90 days of Performance and inspect priority URLs; record property, dates and filters. |

All 59 URLs in the live sitemap crawl passed the checked status/canonical/robots/metadata checks; all 57 sampled image URLs passed. This is a sitemap-limited technical check, not a full SEO health certificate or Search Console indexing census. The six empty pages are outside that sitemap population. Speed and backlinks were not audited this turn.

## Execution order

1. **First recovery batch:** six merchant-advertised offers across Deconstruct and Pilgrim are prepared under `imports/traffic-recovery-2026-10-21/`. Review and import, refresh from API, build and publish. All offer and export changes remain unpublished. Snitch/NEWME stay in the next batch until usable current terms can be sourced; their public sites did not establish a reliable offer in this audit.
2. **Search Console baseline:** retrieve 90 days of complete Web data for the exact property, initially without a country filter; then compare India separately. Export daily totals, queries, pages and query/page pairs separately. Use property totals for traffic totals: query detail can omit anonymized searches. Compare the latest complete 28 days with the previous 28. Inspect all six recovery URLs plus the Cetaphil URL.
3. **Next maintained pages:** use GSC impressions and commercial intent to select at most three more pages. Prefer pages already earning relevant impressions where genuine current offers are available. Investigate Cetaphil's homepage ranking rather than inventing a Cetaphil public code. Preserve established merchant URLs.
4. **Improve the actual offer decision:** clear eligibility tables, minimum spend, customer/channel restrictions, dates, source and correction links. Add a worked basket comparison when current numbers support it. Maintain first-order and bundle sections on the parent merchant URL; do not multiply synonym/monthly pages.
5. **Distribution after restoration:** link maintained pages from the relevant category and useful existing guides. Share an accurate basket comparison through existing owned channels and relevant communities where allowed. Measure referral visits and outbound merchant clicks separately from organic clicks. No messages or posts were sent.
6. **Weekly maintenance:** run `npm run seo:freshness` against a refreshed snapshot. Review expiring offers before their dates pass, recheck unknown-expiry offers, and assign an owner to the review queue. The report is a manual check, not a scheduled job.
7. **Day 28 readout:** compare complete-period GSC clicks, impressions, query/page assignments, CTR and position; inspect indexed canonicals. Track merchant outbound clicks as a separate engagement metric. Rankings and traffic gains are not guaranteed by a rebuild or sitemap submission.

## Keyword shortlist

Semrush India estimates retrieved 21 October; underlying snapshot date not exposed. Volume is estimated monthly keyword searches, not expected visits. KD is a third-party score out of 100, not a ranking guarantee. Related queries overlap and should not be added as distinct audiences.

| Query | Volume | KD | Decision |
| --- | ---: | ---: | --- |
| deconstruct coupon code | 1,900 | 16 | First recovery batch; advertise deals honestly while public codes are unconfirmed |
| pilgrim coupon code | 880 | 16 | First recovery batch; source-backed codes with basket restrictions |
| snitch coupon code | 2,900 | 14 | Next only after real current inventory is available |
| newme coupon code | 1,900 | 17 | Next only after real current inventory is available |
| plum coupon code | 2,400 | 29 | Recover inventory before expansion |
| porter coupon code | 8,100 | 18 | Watchlist; official offer page requires regional context and returned no offer without selection |
| hostinger coupon code | 18,100 | 53 | Maintain existing page; higher measured difficulty than the initial pilots |

Foxtale and Hyphen queries returned no row; this is missing data, not zero demand. GSC evidence takes precedence when choosing the next work.

## Files and validation

- `priority-live-pages-2026-10-21.json`: fresh HTTP checks, including robots/canonical and empty inventory evidence.
- `live-indexing-audit.json`: 59 sitemap pages and 57 image responses; no issues found in these checks.
- `organic-keywords-2026-10-21.json` and `keyword-opportunities-2026-10-21.json`: raw Semrush rows and report permalinks.
- `catalog-freshness-2026-10-21.json` / `.csv`: local snapshot inventory and maintenance queue.
- `frontend-next/scripts/audit-catalog-freshness.py`: repeatable read-only monitor with optional strict exit.

Validated expiry-day boundaries, scheduled/inactive inventory, invalid dates, unknown expiries, stale/future review dates, strict failure and six rows in each CSV against current import schemas. No frontend rebuild, admin import, live publication, authenticated Search Console call or merchant checkout test occurred.

Official guidance: [Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query), [URL Inspection](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect). Both require authorized property access; read-only scope suffices. URL Inspection returns Google's indexed version and cannot request indexing.
