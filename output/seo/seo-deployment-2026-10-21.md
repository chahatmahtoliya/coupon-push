# CouponPush SEO release — 21 October 2026

Status: **deployed successfully to https://couponpush.com and verified live.** Cloudflare's `Workers Builds: coupon-push` check completed successfully for the release commit.

Commit: [`2ade120998c5956921468b984882030b7685b780`](https://github.com/chahatmahtoliya/coupon-push/commit/2ade120998c5956921468b984882030b7685b780).

## What changed

- Refreshed the static export from the public API: 30 canonical merchant profiles and 532 offer records, after the existing content safeguards and placeholder quarantine. Previously deployed HTML used an older catalog even though the browser API had newer inventory.
- Regenerated 694 application routes, sitemaps and canonical redirects. The validated indexable population increased from 59 to 78 pages; indexable merchant URLs increased from 10 to 26. These are eligibility counts, not a claim that Google has indexed them.
- Restored initial-HTML offers and index eligibility for Deconstruct, Snitch, Foxtale, Pilgrim, NEWME and Plum using their actual API inventory. Empty pages were not made indexable by simply overriding robots tags.
- Replaced Amazon's obsolete 2025 title and sale/verification promises with inventory-appropriate metadata. Updated the homepage title and removed the unsupported Amazon promo-code section heading.
- Added merchant-specific offer guidance and FAQs for Amazon, Flipkart, Blinkit and The Derma Co. The Amazon headphone and Flipkart earbud sections address the searches visible in the supplied Search Console screenshot without fabricating codes or promotions.
- Added direct contextual homepage links into those headphone/earbud sections and corrected three homepage links to their canonical trailing-slash target.
- Quarantined offer ID 18, whose stored code was `COUPON CODE ACTIVATED`. Shared code handling, catalog preparation and live-response normalization prevent placeholder records returning through refreshes. The record is archived in the release checkout's `output/seo/placeholder-offer-review-*.json`; the production database row was not deleted.
- Updated coupon dialogs to distinguish usable codes from listings and removed the unsupported claim that opening a deal activates it.
- Corrected two logo references to the working API host and copied two existing merchant logos into first-party static assets so initial HTML does not depend on the third-party CDN certificate chain.
- Added the JSON Accept header to catalog preparation so API refresh succeeds in the release workflow.
- Set editorial modification dates for the four reviewed merchant guides, reflected in their collection metadata and sitemap last-modified values.

The frontend release preserves the existing homepage promotion creatives and offer evidence rules. Importing an API listing does not establish that its code was checkout-tested; missing source/review fields remain labelled accordingly.

## Validation

- Optimized Next.js production build and TypeScript checks passed; 694 application routes generated.
- SEO export checks passed: all 78 indexable URLs have matching sitemap coverage.
- Image validation passed: 58 unique image URLs, including 27 remote images, with zero errors.
- Internal crawl passed: zero broken links, zero noncanonical internal links, zero orphan indexable pages, and zero indexable pages beyond three clicks from the homepage.
- SEO regression checks passed, including placeholder rejection on list/detail API normalization, legitimate code preservation, evidence labels, metadata and merchant guide presence.
- Coupon filter checks passed, including date boundaries, combinations, verification evidence, sorting and URL state.
- Nine canonical-origin/redirect checks and the backend-selected logo-origin check passed.
- Checked initial HTML, canonicals, FAQ data and indexability for ten priority merchant pages, plus the homepage title and contextual links.
- Post-deployment crawl passed on the live domain: **78 sitemap pages and 58 images**, with zero sitemap, page, metadata or image issues. Ten priority merchant pages separately passed live status, one-H1, self-canonical, indexability and FAQ checks. Evidence is in `seo-live-release-2026-10-21.json` and `live-indexing-audit-after-seo-2026-10-21.json` beside this report.

## Release scope

Only `frontend-next/` source and generated export files were committed. PHP admin files, backend configuration, credentials and database data were not included in this deployment.

The release was created from the latest production Git revision in an isolated checkout:

`D:/Cpush/tmp/seo-release-20261021`

The original `D:/Cpush` checkout contains unrelated pending changes and was preserved. Before a future release from that original checkout, merge the current remote `main` carefully so older source/export files do not overwrite this release.

Cloudflare build: [Workers Builds: coupon-push](https://dash.cloudflare.com/c0a5c88b769e70c3bd3e88c72b1f39c2/workers/services/view/coupon-push/production/builds/8dca96ed-d08f-4976-b6eb-f7bf040ac2b0).

Google still needs to recrawl the updated pages. Track subsequent Search Console results using a fixed property, date range and filters; the supplied screenshot's dates and filters were cropped out, so it is not a complete period-comparison baseline.
