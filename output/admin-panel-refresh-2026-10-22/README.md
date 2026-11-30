# CouponPush admin update

Prepared 22 October 2026. These changes are local and have not been installed on the hosted admin.

## Install

1. Back up the corresponding files on the PHP backend.
2. Extract `admin-panel-update.zip` into the document root for **api.couponpush.com**, preserving `admin/`, `assets/` and `includes/`. Merge folders; do not replace or delete the folders themselves. This update belongs on the PHP backend, not the Next.js/Cloudflare frontend.
3. Upload the complete set. The sidebar's Brand Submissions, Coupons and Bulk Import pages rely on their shared backend helpers; uploading the page files alone leaves an incomplete installation.
4. Open Brand Submissions, Coupons and Bulk Import after signing in. Verify the respective review list, coupon list and CSV form. On Bulk Import, use **Validate Only** for the power-bank CSV before importing.
5. Check desktop collapse, mobile open/close, Escape, navigation search and one edit form. CSS and JavaScript URLs use file modification times for cache invalidation.

No credentials, environment files, database configuration, migrations, uploads or test-authentication fixtures are included. The update does not change admin authentication, merchant approval rules, stored offers or affiliate destinations. Keep existing server configuration and private mail settings.

## Included improvements

- One shared stylesheet replaces conflicting embedded layout styles and activates consistent cards, forms, tables, buttons and feedback.
- The existing dark sidebar, indigo accent and Inter font are retained. Desktop navigation can collapse to a compact rail and remembers the preference.
- Navigation scrolls independently while branding and the website link remain reachable. On mobile, the drawer provides a backdrop, Escape dismissal, focus return and background interaction lock.
- Header search now filters actual admin sections. The former search destination did not exist. The account menu now links to the existing Settings page rather than a nonexistent profile page.
- Empty coupon/store tables explain the next action. Error, validation and success messages remain visible until dismissed instead of disappearing after five seconds.
- Missing dependencies show a 503 recovery page with the missing filenames. Uncaught section errors retain the authenticated shell, return 500 and log the technical error without exposing it in the page.
- Product import helpers, festival form helpers and partner/mail helpers are packaged together with the relevant pages to address partial backend uploads.

## Verification

- All 23 PHP files under `admin/` passed PHP 8.2 syntax checks.
- Five catalog/import sections rendered successfully with an isolated empty fixture catalog: Brand Submissions, Coupons, Bulk Import, Stores and Import Stores.
- Three missing-helper cases returned the recovery page; an injected runtime error returned the error page without exposing its private test detail.
- DOM interaction checks passed for desktop collapse and saved preference, section filtering and empty results, active-page labels, slash/Escape shortcuts, mobile open/close, background lock, focus return and responsive search placement.
- Shared CSS parsed successfully; admin JavaScript passed syntax checking.
- The actual PHP CSV parser/validator accepted all 1,697 prepared power-bank entries without a database write.

These render checks used an isolated SQLite fixture, not production data. No connected browser was available for visual desktop/mobile inspection, and authenticated hosted behavior has not been verified. The pre-existing backend-repair manifest also identifies its helper deployment as pending; live server logs/access are needed to confirm the original hosted blank-page cause conclusively.

The dependency check gives a readable installation error; it does not replace the missing files or apply the partner database migration automatically. Brand Submissions retains its existing migration-required message if that feature's database tables are not installed.
