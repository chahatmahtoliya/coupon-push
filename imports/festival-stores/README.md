# Amazon Great Indian Festival store connection

The festival page keeps its current design and loads deals and coupon codes from the standard store API:

`GET /api/store.php?slug=amazon-great-indian-festival-2026`

Coupon rows belong to this store through `coupons.store_id`. There is no hardcoded product list and no fallback to another store's offers.

## Enable the store

1. Apply [the database migration](../../database/add_festival_store_template.sql) to the PHP API database. It adds optional template and offer fields, preserves existing data, and can be rerun.
2. Deploy the PHP admin/API changes and their shared includes. The entry points are `admin/stores.php`, `admin/coupons.php`, `admin/bulk-import.php`, `admin/bulk-import-stores.php`, `api/store.php`, and `api/stores.php`. Include the new files under `admin/includes/` and `includes/festival-store-fields.php` and the CSV files under `admin/templates/`.
3. Open **Admin → Import Stores**. Validate and then import [the festival store CSV](amazon-great-indian-festival-2026-store.csv). Use **Update** when the matching store already exists. The store name is **Amazon Great Indian Festival 2026** and its slug is `amazon-great-indian-festival-2026`. This file keeps the existing store template's exact 17 columns. The dedicated Amazon festival route already uses the festival design; select **Festival** in the store editor to use that design on the generic store preview too.
4. Review the prices, URLs and eligibility in [the offer CSV](amazon-great-indian-festival-2026-offers.csv), then upload it through **Admin → Bulk Import**. The eight rows were sourced from Amazon's early-deals announcement on 30 September 2026 and require review before publication. They are merchant-advertised deals, not fabricated checkout coupon codes.
5. Publish the frontend with `npm run build`. This refreshes the store catalog from the API, exports the static page, and updates its sitemap entry and initial content. After publication, the browser also fetches fresh coupons, so coupon edits do not require a frontend rebuild to appear to visitors.

Before publishing, confirm that the API response succeeds and returns the correct store and its coupons. Opening the page locally does not upload CSV files or create a store on the production server.

The campaign banner and sample product images live in the frontend's `public/assets/festival-2026/` directory. Publish those assets alongside the page. Its homepage container links to `/store/amazon-great-indian-festival-2026/`.

## Adding and maintaining offers

- **Ready-to-import files:** `amazon-great-indian-festival-2026-store.csv` and `amazon-great-indian-festival-2026-offers.csv` use the existing templates' exact 17 and 20 columns respectively. Import the store first, then its eight offers. Coupon codes are blank because the sources advertise deals and product-page coupons rather than checkout codes. Source URLs and eligibility notes are included in the offer terms.
- **Optional extended files:** the matching `-store-extended.csv` and `-offers-extended.csv` files add festival metadata, including the template selection, brand, bank-price flag and source review fields. Use these only after deploying the migration and updated import handlers above.
- **Manually:** open **Admin → Coupons**, choose this festival store, and add or edit a deal, offer or coupon code. Set its image, target/affiliate URL, price, category and dates. Festival card fields include brand, coupon label, bank-offer inclusion, source URL and review date.
- **CSV:** use `admin/templates/festival-offers-template.csv`. Keep the first 20 standard coupon columns unchanged; the six optional festival columns follow them. The `store` column must be **Amazon Great Indian Festival 2026**.
- Deals use `coupon_type=deal`; a product-page coupon without a checkout code can use `offer`. A genuine checkout coupon uses `coupon_type=code` and a real value in `code`.
- `sale_price` fills the card's advertised price. Leave it blank for an offer without a product price; the card shows **Check price**, not ₹0. Do not invent a list price, saving or expiry date.
- `coupon_label` appears in the coupon row. For example, write `Extra 5% Prime coupon` only when the source confirms that benefit. It does not imply the discount is already deducted from `sale_price`.
- `includes_bank_offer=1` means the displayed price already includes an eligible bank discount. It powers the bank-price filter.
- `source_url`, `checked_at` (`YYYY-MM-DD`) and `verification_method` preserve provenance. Use `merchant_advertised` or `checkout_tested` as appropriate; a review date cannot be in the future.
- Set `status=1` to publish. Inactive, expired and not-yet-started rows are excluded. An empty response clears the old inventory; a missing or disabled store does not revive the old static product list.
- Codes match by **store + code**; offers without a code match by **store + title**. Select **Update** to change matching rows or **Skip** to preserve them. CSV imports do not delete rows missing from the upload; disable those separately in Admin → Coupons.

Existing standard CSVs still work. When their optional festival columns are absent, existing template and card metadata are preserved during updates. All rows validate before writes, and a database failure rolls the complete upload back.

## Reusing this design

Choose **Festival** under **Admin → Stores → Store page design**, or use `page_template=festival` in `admin/templates/festival-store-template.csv`. Set the merchant button name, banner, start date and bank/member headlines. Categories and collection images come from that store's imported inventory.

New stores are available through `/stores/view/?slug=YOUR-SLUG`; a catalog refresh and frontend build exports `/store/YOUR-SLUG/`. The Amazon festival page already has a dedicated route. Other stores do not inherit Amazon's campaign dates, bank offers or membership claims.
