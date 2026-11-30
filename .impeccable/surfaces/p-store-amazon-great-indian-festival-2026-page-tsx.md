---
version: 1
slug: "p-store-amazon-great-indian-festival-2026-page-tsx"
primary_target: "frontend-next/src/app/store/amazon-great-indian-festival-2026/page.tsx"
related_targets: ["frontend-next/src/components/features/festival/AmazonFestivalPreview.tsx","frontend-next/src/components/features/festival/AmazonFestivalPreview.module.css"]
---

# Amazon festival store UI trial

Mode: Operate. Audience: shoppers comparing the existing Amazon festival inventory. Scope: only /store/amazon-great-indian-festival-2026/. The supplied new store ui.png is the visual authority; shared navigation, footer, other stores and data remain owned by their existing implementations.

## Direction contract

THESIS: Recreate the supplied store layout around real festival offers and direct shopping actions.
OWN-WORLD: White surfaces, dark Satoshi headings, restrained gray copy, orange actions, fine gray borders and rounded offer rows.
STORY: Identify Amazon, filter offer types, inspect conditions, compare products, browse real categories, then check Amazon.
FIRST VIEWPORT: Breadcrumb above a large merchant logo and campaign identity; black visit button on the right; orange-underlined offer tabs; horizontal coupon and payment rows below.
FORM: User-supplied PNG; no concept seed because composition and visual direction are explicitly supplied. Keep factual content, persistent saves, filters, sources and retry behavior. Do not reproduce illustrative coupon codes, ratings or shopper counts.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

The previously removed wishlist collection stays absent. Categories are working filters generated from the actual inventory. Implementation uses a dedicated component and CSS Module, imported only by this route. The PNG is a development reference and is not shipped as the page.
