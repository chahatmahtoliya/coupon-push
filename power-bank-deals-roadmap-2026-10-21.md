# CouponPush: Power Bank Deals plan and 90-day roadmap

Prepared 21 October 2026. Market: India, English, INR. Deliverable: an execution plan; no catalog, frontend or production changes are included.

Build one maintained Power Bank Deals destination, supported by selective buying categories, useful guides and reliable retailer offers. Reuse the existing `/category/power-banks/` route. The first objective is to help a shopper choose an appropriate model and identify a current, eligible price; organic growth and merchant clicks follow that utility.

## 1. What the research establishes

Your figures are reproduced by the connected Semrush API: **2,240,000 estimated monthly searches and KD 26 for `power bank deals` in India**, with September 2026 shown in the all-region report. This validates what the tool reports, rather than guaranteeing actual demand or an easy ranking. [Semrush keyword overview](https://www.semrush.com/analytics/keywordoverview/?q=power%20bank%20deals&db=in).

There are two reasons to validate this opportunity before committing a large budget. The same India report gives `power bank` 246,000 searches and `power bank offers` 480, making the exact deals query unusually large. Also, the requested India SERP report returned mostly UK and Irish retailers. That report is geographically inconsistent and must not be presented as a verified India ranking list. Record an independent India desktop/mobile SERP sample, compare another keyword source where available, and inspect the last 12 months of trends. Do not multiply 2.24M by a guessed CTR to forecast traffic.

General web research surfaced retailer collections, editorial sale roundups and a comparison directory. These are examples of competing formats, not verified ranking positions. The comparison result advertises 19 products and capacity/output comparisons; the editorial example uses sale-specific model and price tables. CouponPush needs equally useful selection and price evidence. [Comparison example](https://www.cheapestinindia.com/compare/power-bank), [sale roundup](https://www.gadgets360.com/others/news/amazon-great-indian-festival-2026-best-power-bank-deals-xiaomi-boat-samsung-12195783).

### Keyword evidence and page ownership

The following numbers are Semrush India estimates retrieved on 21 October. The batch report does not expose its data month. General product/brand volumes do not establish the volume of their corresponding deals modifiers; do not sum these overlapping terms into a market size.

| Query | Monthly volume | KD | Proposed role |
|---|---:|---:|---|
| power bank deals | 2,240,000 | 26 | Main hub; validate outlier |
| power bank offers | 480 | 39 | Same main hub |
| power bank | 246,000 | 38 | Context; broader shopping intent |
| power bank under 1000 | 2,400 | 37 | First budget category candidate |
| power bank under 2000 | 320 | 37 | Hub filter first |
| 10000mah power bank | 4,400 | 21 | First capacity category candidate |
| 20000mah power bank | 9,900 | 40 | Capacity filter; separate page after validation |
| fast charging power bank | 8,100 | 25 | First feature category candidate |
| magsafe power bank | 60,500 | 43 | Later feature category; verify compatibility |
| ambrane power bank | 60,500 | 45 | Brand filter; not a proven deals volume |
| anker power bank | 27,100 | 32 | Brand filter; not a proven deals volume |
| mi power bank | 22,200 | 40 | Xiaomi/Mi normalized brand filter |
| amazon power bank deals | 880 | 33 | Retailer section initially |

`flipkart power bank offers` was requested but not returned. Its volume is unknown, not zero. Raw responses and the unreliable SERP result are preserved in `output/seo/power-bank-keyword-research-2026-10-21.json`.

## 2. Existing CouponPush constraints

The local snapshot already contains a **Power Banks** category at slug `power-banks`, with **zero attached coupons**. One unique matching coupon appears elsewhere: ID 172, an Ambrane 10,000mAh Amazon offer, last updated 12 September. Its stored price is not verified as current. Recheck it or exclude it from active inventory. Local snapshot preparation/capture timestamps differ and do not establish current production contents.

The category route generates static pages only for categories containing coupons. Its current indexability gate is three active coupons. An empty database category therefore does not create the intended searchable landing page. Three records alone are also insufficient editorial evidence of a useful power-bank hub.

More significantly, `api/coupons.php` filters categories through **the store's category**, and `api/categories.php` counts through the store's category. Although the local schema contains `coupons.category_id`, these queries do not use it. Adding a Power Banks category row will not correctly collect power-bank products from Amazon, Flipkart and other broad retailers. Do not move Amazon itself into Power Banks.

Implementation priority: use offer-level category assignment for this product cluster, preserving a documented merchant-category fallback for legacy unclassified offers. Update API filtering, counts, imports and snapshot generation together. Consider many-to-many offer categories only if overlapping product categories require them; use structured attributes for capacity, wattage and budget filters. Verify the actual deployed schema before applying a migration.

The public frontend is a Next.js static export backed by PHP/MySQL. Current prices need a dependable source-to-snapshot-to-deployment process. A browser refresh alone cannot update initial HTML, metadata, sitemap or expired deals in the exported page. The existing GSC screenshot records only a small site footprint and omits its reporting dates/filters; it is not a dated power-bank baseline.

## 3. Category architecture

Navigation: **Home > Electronics > Power Bank Deals**. Keep the canonical hub at `/category/power-banks/`. Use the existing `/category/[slug]/` convention for initial standalone children, and breadcrumbs/contextual links to express the hierarchy. Do not introduce duplicate `/power-bank-deals/`, `/powerbank-deals/` and `/power-bank-offers/` pages.

| Category or section | Proposed URL if promoted | Launch treatment | Priority |
|---|---|---|---|
| Power Bank Deals | `/category/power-banks/` | Main maintained hub | P0 |
| Under Rs.1,000 | `/category/power-banks-under-1000/` | Filter/section first; first child candidate | P1 |
| 10,000mAh | `/category/10000mah-power-banks/` | Filter/section first; first child candidate | P1 |
| Fast charging / USB-C PD | `/category/fast-charging-power-banks/` | Filter/section first; first child candidate | P1 |
| 20,000mAh | `/category/20000mah-power-banks/` | Promote after inventory and intent checks | P2 |
| Under Rs.2,000 | `/category/power-banks-under-2000/` | Filter first; avoid near-copy of Rs.1,000 page | P2 |
| Magnetic / MagSafe-compatible | `/category/magnetic-power-banks/` | Filter first; label actual standards accurately | P2 |
| Laptop charging | `/category/laptop-power-banks/` | Filter first; verified device/port suitability | P2 |
| Mini / built-in cable | No launch URL | Filter; maintain separate attributes | P3 |
| Xiaomi, Ambrane, boAt, Anker, others | No launch URL | Brand filters; merchant links where useful | P3 |
| Amazon / Flipkart / direct brands | No launch URL | Retailer sections and existing merchant links | P1 |
| Festival / Prime / other sales | Existing relevant sale page | Featured hub section with confirmed terms | Seasonal |

These are a taxonomy and expansion queue, not instructions to index every row. Launch the hub first. By day 60, aim for **at most three standalone child categories**, and by day 90 at most a fourth, only when supported.

Promotion gate for a child: a distinct buying task confirmed by target-market search results or GSC queries; approximately five distinct suitable in-stock models; useful selection commentary; reliable offer sourcing; and capacity to maintain it. These counts are internal planning thresholds, not Google ranking rules. If results substantially overlap the hub or another child, retain a section instead. Products can legitimately appear in more than one useful selection; templated duplicate copy cannot justify a new page.

Keep filter combinations in browser state/fragments initially. Publish clean, self-canonical URLs only for approved categories; keep combinations out of the sitemap. Avoid a brand × retailer × capacity × budget URL explosion. [Google faceted-navigation guidance](https://developers.google.com/crawling/docs/faceted-navigation).

## 4. Main landing-page brief

**Title:** `Power Bank Deals in India: Compare Prices | CouponPush`

**H1:** `Power Bank Deals in India`

**Description:** `Compare power bank deals by price, capacity and charging speed. Check retailer offers, eligibility and when each price was last checked.` Use this only after those functions exist.

Recommended content order:

1. A brief explanation of the collection and clearly visible last inventory review date.
2. Three editorial picks: budget, everyday fast charging and higher capacity. Each has one reason, one limitation and a current offer; no invented testing or ratings.
3. Buying shortcuts: under Rs.1,000, 10,000mAh, 20,000mAh, fast charging and magnetic charging. Keep these usable on mobile.
4. Deal cards/table with exact model and variant, retailer/seller, unconditional price, conditional payable price, capacity, relevant single-port output, charging standard, stock status, check time and direct merchant CTA.
5. A like-for-like retailer comparison where matching SKU/variant and comparable delivery information are available. Explain shipping and payment conditions beside the price.
6. A short selection guide: capacity versus portability, input versus output speed, single-port versus combined output, phone compatibility and cable requirements. Cite manufacturer specifications for product claims.
7. Relevant questions: Is a code required? Does the quoted price require a card? What changes between 10,000mAh and 20,000mAh? When was this checked?
8. Author/reviewer, selection method, affiliate disclosure, report-expired action and links to relevant guides and merchants.

Launch inventory target: roughly **12-20 distinct models from at least three brands**, with two retailer sources where suitable feeds/access exist. If only one retailer is reliable, label that scope honestly and remove cross-retailer claims. Use 8-12 well-sourced models as a smaller pilot if needed; delay children rather than padding the hub with irrelevant products.

The competitive advantage should be accurate payable prices, visible restrictions, precise model identification and useful technical comparison. Describe a price as below a tracked usual price only after collecting adequate history; label MRP separately. Do not claim a historical low without the observation period and evidence. Do not publish fake coupon codes for automatic price reductions.

## 5. Supporting content and internal links

Publish four substantial guides over the pilot, each with a different buying question and a clear path back to current offers. They support the hub without competing for its exact title and intent.

| Sequence | Proposed guide | Original value and link destination |
|---|---|---|
| Week 2 | How to choose a power bank: capacity, ports and charging speed | Explain specs using sourced models; link hub and capacity filters |
| Week 3 | 10,000mAh vs 20,000mAh: which fits your use? | Weight/spec comparison; no unsupported exact recharge promises |
| Week 5 | Fast-charging power banks: PD, PPS and per-port wattage | Manufacturer-backed compatibility examples; link fast-charging selection |
| Week 7 | Power bank sale prices: MRP discount vs usual price | Use dated observations collected since launch; disclose sample limitations |

Later comparison/review pages require exact model demand and original comparison or hands-on work. No separate model URL is required for every imported offer. Travel/airline eligibility content belongs in a later, separately researched brief using current airline/official rules; do not give blanket flight-safe labels from mAh alone.

Link the hub from Electronics, the categories directory and relevant existing Amazon/Flipkart content. Each child links to its parent and one or two helpful siblings. Each guide links to the appropriate buying destination; the hub links back where explanation helps. Reuse existing merchant and festival URLs. Keep all intended indexable pages reachable through real links, ideally within three clicks from the homepage.

## 6. Offer sourcing and maintenance

Prefer permitted affiliate feeds/APIs, partner-provided data and official merchant/product pages. Confirm affiliate eligibility and current program terms before assuming commissions. Competitor lists are discovery leads, not evidence that a price or code still works.

Minimum data per product/offer:

- Stable product/model/variant ID; brand; capacity; port-level output and charging protocols; image/spec source.
- Retailer, seller where available, source URL, permitted affiliate destination, country/currency and stock evidence.
- Base price, shipping if known, conditional discount, applicable code, payment/membership requirements, minimum spend/cap and exclusions.
- Last checked time, verification method, reviewer, starts/expires dates when published, and active/stale/expired status.

Several source/verification fields already exist in the local SQL schema. Audit their live availability and propagation through API/import/snapshot before adding duplicates. Add typed product attributes and price observations only where missing. Keep unknown values null.

Operating loop: source -> match exact variant -> normalize -> verify conditions -> editorial review -> publish/rebuild -> check deployed output -> monitor expiry and failures. Maintain an observation history from launch; do not invent earlier prices.

Suggested pilot service levels: review ordinary offers at least daily, featured offers every 4-6 hours during active sale coverage when staffing permits, and time-limited offers at expiry. These are staffing targets, not a promise that prices cannot change between checks. Demote stale offers from featured positions; clearly label uncertainty. Do not interpret a missing expiry as proof of ongoing availability.

Keep a useful established hub during a short inventory gap with an honest no-current-deals state and relevant advice. For a new empty category, defer indexing. Review prolonged empty pages individually rather than repeatedly toggling indexability with every small stock fluctuation.

## 7. Engineering backlog and release gates

| Order | Work item | Acceptance criterion |
|---|---|---|
| P0 | Audit offer/category mapping; implement product-level classification | Two Amazon offers in different product categories appear only in the right collections; store assignment remains correct |
| P0 | Align counts, API category query, snapshot, route generation and sitemap | Active offer totals and category contents agree across all five surfaces |
| P0 | Establish reviewed source records and freshness fields | Every published pilot offer has identifiable source, check time and eligibility |
| P0 | Reliable static publication pipeline | Price/expiry updates reach visible initial HTML; failed refresh cannot silently publish an old catalog as fresh |
| P1 | Extend the existing category template for this hub | Useful product specs, price conditions, filters, source timestamps and guide links; preserve CouponPush conventions |
| P1 | Canonical/robots/metadata control | Main hub returns 200 with intended canonical and robots; included in sitemap only after quality gate |
| P1 | Offer-click and filter instrumentation | One event per action with page, offer/product, retailer and placement; event duplication checked |
| P1 | Crawlable inventory and mobile checks | Initial HTML contains meaningful offers; no hidden products available only through unlinked button pagination |
| P2 | Optional approved child categories and price history | Distinct selection intent and evidence; no automatically indexed filter combinations |

With the small pilot, rendering all 12-20 models initially may be simpler than pagination. If the collection grows, provide crawlable page links rather than relying entirely on click handlers. [Google pagination guidance](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading).

Use BreadcrumbList and an accurately described collection/list structure on the hub. Product rich-result eligibility is primarily for pages focused on a single product or its variants; do not expect a multi-product category to qualify by marking every card as a standalone rich-result page. Validate any later product-page markup against visible, current facts. [Google product-snippet guidance](https://developers.google.com/search/docs/appearance/structured-data/product-snippet).

## 8. Roadmap: first 90 days

Day 1 starts when execution begins. If starting 22 October, the first seven days are 22-28 October, day 30 is 20 November, day 60 is 20 December and day 90 is 19 January 2027. Ranking improvements are evaluated over months; these are delivery milestones.

| Window | Actions and deliverables | Owner | Exit gate |
|---|---|---|---|
| Days 1-3 | Validate India SERP/volume anomaly; capture GSC baseline; inventory/affiliate access audit; choose 12-20 candidate models | SEO/editor + owner | Market and intent recorded; maintainable supply identified |
| Days 4-7 | Correct offer-category mapping, expose required data, align counts/snapshot, prepare first reviewed inventory | Developer + editor | Category tests pass; hub contents are genuinely power-bank offers |
| Days 8-14 | Ship hub, five useful filters, metadata, source times, tracking and first guide; link from existing relevant pages | Developer + editor | Deployed HTML/canonical/sitemap checked; merchant clicks work |
| Days 15-30 | Review freshness daily; publish second guide; inspect indexing and initial queries; improve price comparisons | Editor + SEO | 100% pilot offers sourced; freshness target met; discovery issues addressed |
| Days 31-45 | Add first one or two child categories if gates pass; publish fast-charging guide; refine weak cards/titles | Editor + developer | New pages have distinct utility and maintained inventory |
| Days 46-60 | Consider third child; publish original price-observation guide; assess merchant-click quality and workload | SEO/editor + owner | Scale decision based on evidence, not estimated head volume |
| Days 61-90 | Improve pages earning impressions; consolidate overlapping pages; optional fourth child or one model comparison; distribute original findings | Owner + editor | Maintainable cluster, clear commercial tracking and next-quarter decision |

Resource assumption: one developer, one SEO/editor and an owner making commercial decisions. Plan roughly **8-12 developer days and 6-10 editorial/SEO setup days** across the pilot, then approximately **30-60 minutes daily** for normal inventory review. These are rough estimates to revise after the data audit. Festival coverage needs additional review slots; reduce model/page counts if staffing is lower. A solo operator should prioritize the hub and two guides before any children.

## 9. Distribution and commercial plan

Start with contextual links from pages CouponPush already maintains and relevant product/category navigation. After publication, repurpose useful findings into short product-choice or savings posts on owned channels. Offer an optional price alert only if the consent and delivery workflow can be maintained; it is not a launch dependency.

By days 45-60, prepare one original piece of evidence worth referencing: for example, a small dated study of advertised MRP savings versus observed selling prices. Publish model list, observation dates, sources and limitations. Then consider relevant editorial outreach or direct brand relationships. Do not buy bulk links or publish near-identical keyword pages. [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies).

Use permitted affiliate attribution/subIDs to distinguish category, placement and offer. Record approved commission and returns where partner reporting provides them. Do not treat an outbound merchant click as a purchase. Evaluate price usefulness alongside commission so the page does not default to the highest-paying option.

## 10. Measurement and expansion decisions

Before launch, record exact GSC property, dates, India filter, device and search type. Save 28-day and 90-day views; compare equivalent complete windows after launch. Capture hub/child queries and landing pages separately from unrelated merchant traffic. Use analytics organic landing sessions for page behavior, GSC for search exposure and partner reports for attributed transactions.

| Metric | Pilot operating target or decision |
|---|---|
| Data completeness | 100% of active pilot offers have source, check time, exact model and restrictions |
| Freshness | At least 95% of active offers checked within the chosen daily window; prioritize featured items |
| Publication correctness | No unintended noindex, duplicate canonical, generic metadata or stale-data claim |
| Discovery | Inspect every released URL; track submitted, indexed and impression-receiving pages separately |
| Search traction | Weekly impressions, clicks and query coverage for this cluster; no guaranteed volume target |
| Merchant-click rate | Unique eligible merchant-click sessions / hub organic landing sessions; establish baseline before setting a lift target |
| Commercial return | Approved attributable commission / organic landing sessions; also report review and content cost |
| Offer quality | Reported expiry/price mismatch, failed codes and broken links; review individual failures promptly |

Decision rules:

- No meaningful search exposure: check actual indexing, crawlable links, category inventory and intent before creating more pages.
- Impressions with weak clicks: compare queries and position; refine title/promise and selection relevance. Do not blame CTR without considering rank and SERP layout.
- Visits without merchant clicks: investigate unsuitable models, unclear eligibility, stale prices or weak mobile presentation.
- Merchant clicks without attributed sales: check affiliate tracking and reporting lag before concluding that demand does not convert.
- Multiple pages attracting the same queries with near-identical inventories: review intent, improve differentiation or consolidate with appropriate redirects.
- Expand after several weeks of reliable maintenance and observable relevant demand. Continue a useful early pilot if signals are small; avoid declaring failure merely because the head term has not ranked in 90 days.

Use `organic sessions × merchant-click rate × merchant conversion × approved commission per order` only after those inputs are observed or explicitly modeled. No revenue or traffic promise is justified by volume/KD alone. A spreadsheet forecast can follow once current commission terms and initial behavior exist.

## First-week action checklist

- [ ] Capture India desktop/mobile search results and independently review the 2.24M estimate.
- [ ] Confirm canonical route `/category/power-banks/`; retain the existing slug.
- [ ] Recheck old offer 172 and source the first maintained model shortlist.
- [ ] Fix offer-level category selection and category count agreement.
- [ ] Confirm permitted merchant data/affiliate access and review capacity.
- [ ] Map required fields through admin/import -> API -> snapshot -> exported HTML.
- [ ] Complete the hub content brief and first selection guide.
- [ ] Establish GSC/analytics baseline and review publication acceptance checks.

The initial release is one useful hub, current product inventory, five filters and one guide. Standalone children, further guides and price-history features follow the evidence and maintenance gates above.
