# Power Bank Deals URL and Impact verification release

Status: deployed and verified live on 25 October 2026.

- Live page: https://couponpush.com/Power-Bank-Deals/
- Production commit: `693fce08800b51ebb3cb2bd213c2b5bedd287f18`
- Base production commit: `de48dd2ada94f501a3fe8888f04b00ca3cb6fa8f`
- Release workspace: `D:/Cpush/tmp/power-bank-slug-20261025`
- Cloudflare build: https://dash.cloudflare.com/c0a5c88b769e70c3bd3e88c72b1f39c2/workers/services/view/coupon-push/production/builds/92febc87-7063-45db-83e6-27dfce173433

The category now uses the exact `/Power-Bank-Deals/` path and the keyword `Power Bank Deals`. Canonical metadata, structured data, internal navigation, article links and the category sitemap use the new URL. The old category path and the lowercase root alias return HTTP 301 to the new path. The data/API category slug remains `power-banks`.

The homepage head contains exactly one `<meta name="impact-site-verification" value="bf4a5f51-71b4-42eb-902b-42d06ad4bbcf">` tag. It is emitted by the shared application layout.

The release was built from the current production branch. Its catalog snapshot was preserved, along with all 13 power-bank FAQs. The only removed HTML document is the old category page, replaced by the new page and permanent redirects. Source and the complete static export were committed and pushed to `main`; Cloudflare reported success.

Validation: production build and TypeScript passed, 19 redirect/source/SEO logic tests passed, 100-page indexability and sitemap audit passed, 45-page blog validation passed, two comparison exports passed, and 59 images including 27 remote images passed. Final export verification checked the new URL and homepage verification tag. Live HTTP checks confirmed the homepage, new page, both redirects, category sitemap, category navigation and an existing article.

One existing storefront test still expects the Minimalist page title to say `Offers & Deals`. The production baseline already says `Minimalist Coupon Codes & Offers | CouponPush`; the title is identical before and after this release. This unrelated assertion was recorded and the page was preserved.

Detailed live results: `power-bank-slug-live-2026-10-25.json`. Export results: `power-bank-slug-export-check-2026-10-25.json`.
