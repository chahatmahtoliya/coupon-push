# Power bank deals CSV package

Prepared from the supplied research dated 21 October 2026. Obsolete research exports, duplicate retailer imports and temporary files were removed during cleanup. No database import, website change or publication was performed.

## Use this file

**`power-bank-deals-import.csv`** contains 1,697 entries and the exact 20-column standard header downloaded from `https://api.couponpush.com/admin/templates/coupon-import-template.csv`. It is 1,921,473 bytes, below the 2 MB / 2,000-row limits. Encoding: UTF-8 with BOM, comma-separated, CRLF line endings.

This version works with the legacy coupon schema without the optional festival columns. Brand, coupon label, bank-offer inclusion, source URL, review date and verification method are preserved as labelled text in `terms_conditions`. All other standard fields retain their previous values. The real PHP parser and validator accepted all rows; the importer's INSERT statement and optional-field save path were also exercised for all 1,697 rows in a disposable SQLite database without festival columns. Production database compatibility has not been tested directly.

Upload it through **Bulk Import Coupons**, run **Validate Only**, then use **Skip existing matches** unless intentionally updating an existing matching offer. The importer matches deals by store plus title. Distinct variants/listings have distinct titles so they do not collapse into one row.

The combined import contains 325 Amazon listings, 873 Flipkart listings and 499 direct-brand storefront listings. The duplicate retailer-specific CSVs were removed. The remaining companion CSVs are the review records and category SEO handoff described below.

## Store assignment

The checkout/source domain determines the store. A Portronics, Xiaomi, Zebronics, realme-related or unfamiliar-brand product on Amazon is stored under **Amazon**. A product on Flipkart is stored under **Flipkart**. Its product brand is preserved under `Brand` in the terms; marketplace sellers are not created as CouponPush stores.

The direct-store allowlist is Ambrane, Anker, boAt Lifestyle, Intex, Lapcare, Nu Republic, Pebble, Portronics, pTron, Spigen, Stuffcool, UGREEN, URBN and Zebronics. These are mapped to specific supplied storefront domains, not generated from arbitrary brand strings. `boAt Lifestyle` reuses the existing `boat-lifestyle` store identity. Zebronics direct offers use `shop.zebronics.com`; its reference-only `zebronics.com` catalog is not treated as a direct deal store.

Xiaomi/Redmi marketplace offers retain their actual marketplace. The ten supplied Xiaomi/Redmi direct-site records did not have a verified selling price and are retained in the review file. No invented Xiaomi, Redmi or realme direct-store deal is supplied. The source's Realme TechLife/realfit marketplace identity is preserved without asserting affiliation or manufacturing authenticity.

## Active and inactive entries

- **1,147 entries have `status=1`:** a positive observed selling price, stock evidence and a retrieved product detail or direct-store catalog record exist in the supplied research.
- **550 entries have `status=0`:** missing prices, unavailable/unestablished stock or search-only details need review. This includes all 325 retained Amazon records: 223 lack selling prices; 102 have search-observed prices without verified product details. These records can be staged without displaying them as active offers.
- **All entries have `is_verified=0` and `Verification: merchant_advertised` in the terms.** No checkout tests were performed. Active does not mean checkout verified, delivery confirmed or rechecked after the source timestamp.

An inactive reason is written in the offer terms. Recheck the source price, exact variant and stock before changing `status` to 1. Do not mass-enable the inactive rows. Source review dates are preserved under `Checked` in the terms; no expiry/start dates are invented.

## SEO and content

Every import row uses category **Power Banks**, matching the existing `power-banks` slug, with a model/variant-specific title, factual description, listed price, relevant source specifications and offer conditions. The exact phrase **power bank deals** belongs to the category hub; product descriptions use the natural singular variant without duplicating the exact phrase in every title.

**`power-bank-deals-category-pseo.csv`** contains the main keyword, secondary phrases, canonical URL, title, meta description, H1, introduction, selection guidance, FAQs and internal links for `/category/power-banks/`. This is a category-content handoff file, **not** a coupon-import file. Apply it through category/frontend content support; do not upload it to Bulk Import Coupons. Do not create a duplicate `/power-bank-deals/` page for the same intent.

The existing API filters categories through the retailer's category in the reviewed source. Although this import assigns each coupon to Power Banks, the API/count/snapshot mapping must use offer-level categories before the power-bank hub can reliably collect Amazon/Flipkart offers. Do not reclassify Amazon or Flipkart itself as a Power Banks store.

## Price and coupon treatment

- `sale_price` is the observed unconditional selling price. Conditional bank/card/member prices are not substituted for it. Separately listed fees and conditional offer text remain in `terms_conditions`.
- `original_price` is the supplied MRP/reference/compare-at price, with its type explained in the terms. A computed flat difference is against that reference, not a claim of usual-price savings or a historical low.
- AMB10 and BOATHEAD were observed as store-banner codes without established per-product applicability. They remain in the terms; `code` stays blank and `coupon_type=deal`, preventing the importer from merging many product rows under one store-level code.
- `Bank offer included: 0` in the terms means the imported selling price does not deduct the conditional bank offer.
- Direct product URLs are preserved in `affiliate_link` as the merchant destination. No commission tags or short links are fabricated.
- The supplied research has no product-image URLs. `image` remains blank; source URLs are not used as image URLs.

## Review records and coverage

**`power-bank-deals-review.csv`** preserves 174 source rows, each with its original research fields, original CSV row number and a specific review reason. It is not an admin coupon-import file.

| Review reason | Rows |
|---|---:|
| Reference-only brand catalogs without direct selling prices | 154 |
| Xiaomi/Redmi unavailable or unpriced direct listings | 10 |
| USB cables | 5 |
| Charging cases requiring category review | 3 |
| LED accessory / portable power station | 2 |

Reconciliation: **1,697 import entries + 174 review rows = all 1,871 supplied source rows**. Product variants and retailer offers remain separate; these counts are listings rather than unique models. `validation.json` records counts and file sizes. Original observations are source data, not a fresh market-price check.
