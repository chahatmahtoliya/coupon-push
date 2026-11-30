[programmatic-seo](https://github.com/rampstackco/claude-skills/tree/main/skills/programmatic-seo)

## Skill: Programmatic SEO Engine (pSEO)

**Name:** pseo-engine

**Description:** Plan, build, launch and scale programmatic SEO sites: template pages generated from structured data to capture long-tail demand. Use when the user mentions pSEO, programmatic SEO, template pages at scale, location or comparison or coupon or calculator pages, data-driven page generation, or wants to rank thousands of pages without thin or duplicate content penalties.

### Core principle

A pSEO page ranks only if it gives the searcher something a human-written page could not give at that scale: unique data, live data, computation, or aggregation. If a page is the same sentence with a swapped keyword, do not build it. Every decision below serves one test: would this page deserve to exist if search engines did not?

### Workflow (run in order, never skip a gate)

1. Demand mapping
2. Pattern selection and scoring
3. Data moat design
4. Template architecture
5. Uniqueness engineering
6. Technical architecture
7. Pilot launch and gate
8. Scale, then maintain

### 1. Demand mapping

Goal: find a keyword pattern, not a keyword list.

- Break the niche into a **head term + modifier** grid. Example: "\[brand\] coupon code" x 2,000 brands, "\[insurer\] claim settlement ratio" x 60 insurers, "\[city\] \[service\]" x 500 cities.
- Pull real volumes with whatever is available (Search Console, Ahrefs, Semrush, Keyword Planner, autosuggest scraping, People Also Ask). Never estimate volume from memory.
- Record per pattern: total addressable monthly searches, number of unique pages, median volume per page, SERP intent (informational, transactional, navigational, comparison), and who ranks.
- Mine existing site data first: Search Console queries already getting impressions with no dedicated page are the cheapest wins.
- Reject patterns where median volume per page is under roughly 10 AND the pattern has no commercial value, unless the pages are nearly free to maintain.

### 2. Pattern selection and scoring

Score each candidate pattern 1 to 5 on every factor, then multiply by weight. Build only patterns scoring 70 percent or higher.

| Factor | Weight | What a 5 looks like |
| --- | --- | --- |
| Aggregate demand | 20 | Large total volume across the pattern |
| Data moat | 25 | Proprietary or hard to replicate data |
| SERP weakness | 15 | Top results are thin, outdated, forum or aggregator pages |
| Monetization fit | 15 | Clear revenue path per page (affiliate, lead, ads) |
| Template viability | 10 | One layout fits all entities with real variation |
| Maintenance cost | 10 | Data refreshes automatically |
| Brand and policy risk | 5 | No YMYL or scraped content exposure |

Pattern types to consider: directory or listing, comparison (A vs B), alternatives, location x service, calculator or tool x variant, price or rate by entity, glossary or definition, template or example libraries, coupon or deal by merchant, rankings or best-of by category x attribute, integrations (X + Y).

### 3. Data moat design

Data is the product. The template is only the container.

- Rank data sources by defensibility: **proprietary** (your own users, transactions, scraped first-party panels) > **licensed or API** > **aggregated and enriched** > **public domain scraped** > **LLM-generated only** (never acceptable as the sole source).
- Every page needs at least 3 data fields that differ meaningfully between entities, and at least 1 that is not available on the top 3 ranking pages.
- Add **computed fields**: rankings, percentiles, price change over 30 days, best value flag, composite scores. Computation creates uniqueness that copying cannot.
- Add **freshness fields**: last verified date, change log, expiry status. Show them on the page and in schema.
- Build a schema (entities, attributes, types, source, refresh cadence, confidence). Store in a database or versioned CSV, never hand-edited HTML.
- Validate before generation: null rate per field, outlier detection, duplicate entity detection, encoding errors. Block pages from rendering when required fields fail validation.

### 4. Template architecture

Design the page around the searcher's decision, not around the keyword.

- **Above the fold:** direct answer to the query intent in the first 100 words (the number, the verdict, the list). Featured snippet shaped.
- **Core module:** the data table, comparison, calculator or list. Sortable and scannable. This is the reason the page exists.
- **Context module:** entity specific explanation built from data conditionals, not filler paragraphs.
- **Decision support:** pros and cons, who it suits, alternatives, FAQ drawn from real PAA and support questions.
- **Trust module:** sources, methodology link, last updated date, author or editorial policy, disclosures.
- **Internal linking module:** see section 6.
- **Conversion module:** CTA matched to intent, placed after value delivery, not before.

Use **conditional blocks**: sections render only when the entity has the data. Sparse entities get a shorter page or no page. Never show empty modules or "data not available".

Create 2 to 4 template variants per pattern for different entity tiers (rich data, medium, sparse) so page shape varies naturally.

### 5. Uniqueness engineering

The fix for thin content is substance, not spinning.

- **Uniqueness budget:** target at least 40 percent of visible body text and 60 percent of the data points unique versus the nearest sibling page. Measure with shingle or cosine similarity across the full page set. Flag any pair above 70 percent similarity.
- **Sources of real variation:** entity data, computed insights, local or segment context, user generated content (reviews, Q and A, ratings), recent changes, comparisons to the entity's own peers, charts rendered from the data.
- **Synthetic variation rules:** spun synonyms and shuffled sentence order do not count. LLM written text is allowed only when it (a) is grounded in the entity's structured data passed into the prompt, (b) is checked against the data for factual match, (c) differs structurally, not only lexically, and (d) is human sampled (at least 5 percent per batch).
- **Quality floor per page:** minimum word count is irrelevant; minimum **information count** matters. Require N distinct facts, 1 visual or table, 1 unique insight, 1 outbound or internal reference.
- **YMYL verticals (insurance, finance, health, legal):** add expert review, cited sources, and compliance disclaimers. Do not publish generated claims about premiums, claim ratios, returns or coverage without a data source on the page.

### 6. Technical architecture

**URL and structure**

- Hub and spoke: `/category/` (hub) > `/category/entity/` (spoke) > optional `/category/entity/attribute/`. Keep depth to 3 clicks from home. Lowercase, hyphenated, stable slugs, no parameters.
- Canonicals self-referencing. Faceted or filter combinations are noindex unless they match proven demand.

**Crawl and index control**

- Split XML sitemaps by pattern and by 10,000 URLs max, with accurate `lastmod` only when content truly changed. Submit each in Search Console to read index coverage per pattern.
- Internal linking is the main crawl budget lever: related entities (same category, nearby, similar price), parent hub, popular siblings, and "next best" links. Every page needs at least 5 contextual inbound links from other pages. No orphans.
- Pagination for hubs with crawlable links, not infinite scroll only.
- Robots rules for search result pages, internal filters, duplicates. Return real 404 or 410 for removed entities, 301 to the closest parent when value existed.

**Performance**

- Server render or static generation. Core Web Vitals pass on mobile (LCP under 2.5s, INP under 200ms, CLS under 0.1). Cache at CDN, regenerate incrementally when data changes.
- Mobile first, since Indian traffic skews heavily to mobile on mid range devices. Keep JS light.

**Structured data**

- Match schema to page type: Product, Offer, AggregateRating (only with real reviews), FAQPage (where eligible), BreadcrumbList, ItemList, LocalBusiness, Organization, HowTo, Dataset where useful. Validate in bulk. Schema must reflect visible content.

**On page elements via templates**

- Title: primary entity + pattern modifier + one differentiator + year or freshness cue (under about 60 characters).
- Meta description: a data driven hook with a real number from the entity (under about 155 characters).
- H1 matches intent, H2s answer sub questions. Alt text generated from entity attributes.
- Detect and block duplicate titles and descriptions across the set before deploy.

### 7. Pilot launch and gate

Never launch the full set.

1. Build 50 to 200 pages across all tiers of one pattern.
2. Manual QA of 25 random pages for data accuracy, template breakage, layout, tone, compliance.
3. Publish, request indexing through sitemaps, and wait 3 to 6 weeks.
4. Read the gate metrics:

| Metric | Pass | Action if failing |
| --- | --- | --- |
| Indexed ratio (indexed / submitted) | 70 percent or higher | Strengthen uniqueness, internal links, data depth |
| Status "Crawled, currently not indexed" | Under 20 percent | Thin or duplicate signal, fix template, prune |
| Impressions per page after 6 weeks | Rising trend | Check intent match, titles, SERP gap |
| Avg position of indexed pages | Improving toward top 20 | Add data moat fields, build links to hubs |
| Engagement (time, scroll, CTA click) | At or above site median | Rework above the fold and core module |

5. Pass: scale in waves of 10 to 25 percent, re-checking gates each wave. Fail: fix the root cause, never scale a failing template.

### 8. Scale and maintain

- **Waves:** add entities in batches, hubs first, then spokes, with internal links live before new pages are submitted.
- **Monitoring (weekly):** indexed ratio per pattern, crawl stats, 5xx and 4xx, similarity drift, Core Web Vitals, ranking distribution (top 3, 10, 20, 50), revenue per 1,000 pages.
- **Refresh loop:** automated data refresh with change detection. Update `lastmod`, on page timestamps and changed values only when something actually changed.
- **Prune policy (quarterly):** pages with zero impressions after 6 months and no strategic value get improved, merged, canonicalized or removed (410). A smaller high quality set beats a large weak one.
- **Expand:** double down on patterns above benchmark, add new attributes to winning templates, add layered patterns (entity x attribute, entity x location), and add UGC to deepen pages.
- **Link building:** publish the dataset itself as linkable assets (annual reports, rankings, calculators, open data), pitch the data to journalists and niche sites, earn links to hubs and flow equity down via internal links.

### Risk register (check before every launch)

- Scaled content abuse: pages created mainly to manipulate rankings with little original value. Counter with the data moat and uniqueness rules above.
- Doorway pages: near identical pages funnelling to one destination. Counter with distinct intent and distinct value per page.
- Scraped or copied data: licensing and copyright exposure, plus no moat. Counter with licensed or first party sources.
- Regulated claims (insurance, finance, health): follow the relevant regulator and advertising rules for the market (for India, IRDAI and ASCI norms for insurance), keep disclaimers visible, avoid guaranteed outcome language.
- Fake reviews or ratings, and schema that does not match visible content. Never do either.
- Index bloat: publishing pages with no demand. Counter with demand mapping and pruning.

### Output formats this skill produces

When invoked, deliver in this order and stop at the gate the user asked for:

1. **Pattern report:** top patterns table with demand, SERP, moat and score, plus the recommended pick and why.
2. **Data schema:** entity fields, source, refresh cadence, validation rules.
3. **Template spec:** wireframe in text, conditional blocks, title and meta formulas, schema types, internal link rules.
4. **Generation pipeline:** script or workflow (data to validation to render to similarity check to sitemap).
5. **Pilot plan:** page list, QA checklist, gate metrics and dates.
6. **Scale and maintenance calendar.**

### Quick decision rules

- No unique data available: do not do pSEO, build editorial content instead.
- Sparse entity (under 60 percent of fields filled): no page, or merge into the hub.
- SERP shows strong brand or government sites only for the pattern: skip it.
- Pattern volume is high but intent is mixed: build the hub, test spokes in the pilot.
- Indexed ratio under 50 percent after 8 weeks: stop scaling, audit, prune, fix.

### 9. AI search and GEO layer

- Open every page with a 40 to 60 word direct answer, then a clean table. Definitional sentences and original numbers are what AI systems quote.
- Publish original data worth citing (rankings, price indexes, yearly reports) and link to the methodology.
- Keep full schema, an `llms.txt`, and an explicit crawler policy for AI bots. Decide deliberately which bots to allow.
- Track AI citations monthly for 20 head queries on Google AI Overviews, ChatGPT, Perplexity and Gemini, next to rankings.

### 10. Automated quality gates (CI for content)

Block the build when any check fails:

- Similarity above 70 percent to a sibling page, or required fields missing or null.
- Duplicate title or meta, broken internal or outbound links, invalid schema.
- Banned claims list hit (guaranteed returns, best, cheapest, no rejection) or missing disclaimer on YMYL pages.
- Empty modules rendered, or page below the information count floor.

### 11. Index recovery and core update playbook

1. Diagnose first: separate a technical cause (crawl, canonical, rendering, 5xx) from a quality cause (thin, duplicate, intent mismatch) using Search Console by pattern.
2. Freeze scaling and publishing for the affected pattern.
3. Fix in this order: improve data and uniqueness, then merge or canonicalize near duplicates, then noindex weak pages, then 410 pages with no value.
4. Resubmit sitemaps with accurate `lastmod`.
5. Judge after 6 to 12 weeks, and after the next core update, not after days. Log every change with its date.

### 12. Authority and trust layer

- Topical map: hubs, supporting editorial articles, and glossary pages that link into the programmatic set.
- Author pages with real credentials, expert review badges, editorial and correction policy, methodology page, organization schema with `sameAs`.
- Link plan: publish the dataset as linkable assets, pitch journalists and niche sites, and push equity to hubs with internal links.

### 13. Measurement, testing and decay

- Log file analysis: Googlebot hits per pattern, wasted crawl on parameters, orphan and starved pages.
- Template split tests on bucketed page groups with a control group (title formula, module order, table vs cards).
- Decay alerts: clicks down 30 percent over 90 days, stale data, or SERP change queues the page for refresh.
- Revenue per 1,000 sessions by pattern. Rework or kill patterns that rank but do not earn.

### 14. Niche module: coupons and deals (India)

- Freshness is the product: verify codes on a schedule, show last verified time and success rate, auto expire dead offers, and never keep expired codes live.
- Merchant pages need unique value: cashback rates, bank offer stacking, historical best discount, seasonal sale calendar (Big Billion Days, Great Indian Festival, EOSS), and a how to apply guide per merchant.
- Build seasonal landing pages early (4 to 6 weeks before the event) and keep the URL permanent year to year.
- Affiliate disclosure on every page. Do not publish fake or unverified codes.

### 15. Niche module: insurance (India)

- Data per insurer and plan: claim settlement ratio, incurred claim ratio, network hospitals, waiting periods, sub limits, with the IRDAI source and year cited on the page.
- Premium examples must come from real quotes or a stated formula with age, city and sum insured. Never imply a guaranteed premium or approval.
- Add reviewer credentials (licensed advisor or insurance professional), required disclaimers, and ASCI and IRDAI compliant language.
- Page types that work: insurer vs insurer, plan vs plan, plan by city or age, claim process by insurer, and calculators. Lead capture comes after value delivery, with clear consent.

## What to add to this skill (expert review)

The skill is strong on build and launch. After years of running pSEO sites through core updates, these are the gaps that decide who survives. Ordered by impact.

1. **Search intent and SERP feature layer.** For each pattern, classify the SERP (what Google already rewards: lists, tools, maps, video, forums) and match the page format to it. Add a step to check which SERP features exist (featured snippet, PAA, AI Overviews, shopping, local pack) and design a block to win each.
2. **Entity and topical authority.** Add a topical map: hub pages, supporting editorial content, and entity definitions (about pages, author pages, organization schema, sameAs links). pSEO pages without a trusted domain and topic cluster around them stall at "crawled, not indexed".
3. **E-E-A-T and YMYL protocol.** Author bios with real credentials, expert review badges, editorial policy page, methodology page, correction policy, and cited primary sources. Critical for insurance and finance pages.
4. **AI search and GEO readiness.** Add a section for AI Overviews, ChatGPT, Perplexity and Gemini citations: answer first paragraphs, clean tables, definitional sentences, schema, original data worth citing, and an llms.txt and bot access policy. Track citations, not only rankings.
5. **Automated quality gates in the pipeline.** Pre-publish checks that block pages: similarity above threshold, missing required fields, duplicate title or meta, broken links, schema errors, banned claims, null modules. Treat it like CI for content.
6. **Log file and crawl budget analysis.** Use server logs to see Googlebot hit rate per pattern, wasted crawls on parameters, and orphan pages. Add crawl depth targets and an internal PageRank simulation to find which spokes are starved.
7. **Index recovery playbook.** What to do when indexed ratio drops or a core update hits: diagnosis tree, pruning rules, noindex then merge then 301 order, re-submission timing, and how long to wait before judging.
8. **Entity level experimentation.** SEO split tests on templates (title formula, module order, table vs cards) using bucketed page groups and a control group. Log every template change with date so wins and losses can be attributed.
9. **Monetization and CRO layer.** Revenue per 1,000 sessions by pattern, CTA placement tests, affiliate and lead form variants, and a rule to kill or rework patterns that rank but do not earn. Include compliance for affiliate disclosure.
10. **Link and digital PR plan.** Turn the dataset into linkable assets (yearly reports, indexes, calculators, embeddable widgets), plus a hub level link target list and anchor text policy. pSEO without links caps out fast.
11. **Programmatic content refresh and decay detection.** Flag pages whose clicks fall 30 percent over 90 days, whose data went stale, or whose SERP changed, and queue them for refresh automatically.
12. **International and language handling.** If you go multi-region or Hindi and regional languages: hreflang rules, native data instead of translation, local currency and regulation, and separate gates per locale.
13. **Competitor and SERP drift monitoring.** Track top 5 results per head pattern monthly and alert when a new aggregator, forum or AI answer takes the space.
14. **Legal and data compliance.** Scraping terms, licensing of data, copyright on images, privacy rules for any user data (DPDP Act in India), and takedown handling.
15. **Tooling and stack blueprint.** Recommended stack for generation (Next.js or Astro with a database, or Python static builds), data pipeline (Airflow or cron), similarity checks, Search Console API reporting, and a weekly dashboard.

**If you add only three, add these:** the AI search and GEO layer (4), the automated quality gates (5), and the index recovery playbook (7). Together they protect you from the two biggest risks, scaled content demotion and invisible pages.
