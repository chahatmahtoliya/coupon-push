# Server and Hosting consolidation

## Applied in CouponPush admin

- Renamed the existing Hosting category (ID 9) to **Server and Hosting**, slug `server-and-hosting`, preserving its existing links.
- Updated Hostinger (ID 10) to category 9 using the store importer; its existing content and referral destination were retained. The importer required adding the subtitle “Domains and hosting”.
- Created GoDaddy (ID 68) in category 9, with its official website and explanatory text. No coupon or deal was invented.
- Verified both assignments in the store manager. Hostinger shows 65 active-status records, including expired records; the public API currently returns 37 unexpired offers. GoDaddy has no offers.

## Still pending

- Move all 71 Hostinger coupon records, including inactive/expired records, to category 9.
- Reassign any other store/coupon/deal references from the 12 remaining hosting categories before removing them.
- Remove Agency Hosting, AI Website Builder, Business Email, Cloud Hosting, Domain Registration, eCommerce Hosting, Email Marketing, Game Server Hosting, VPS Hosting, Web Hosting, Website Builder and WordPress Hosting.
- Deploy the import normalization and directory refresh changes, refresh the catalog, and verify the public directory.

The regular store form failed to save. The coupon form displayed success, but fresh reads of IDs 783 and 543 still showed category 61, and category counts did not change. Do not count these attempts as successful moves. Do not remove referenced categories through this broken route.

## Prepared implementation

- `scripts/merge-hosting-categories.php`: CLI-only dry run by default; requires `--apply` plus a new private backup file to mutate. It locks the affected rows, backs them up before catalog writes, reassigns stores/coupons/deals in a transaction, verifies no old references remain, then removes only the old hosting categories. Reuses category 9 and GoDaddy if they already exist.
- `includes/hosting-categories.php`: maps the 13 legacy hosting category labels and recognized hosting merchants to the canonical category.
- CSV readers use that normalization; hosting coupon imports also set the existing store category.
- The frontend category directory uses the complete fresh active-category response so removed categories are not reintroduced from an old build snapshot.

Checks: PHP syntax for all five PHP files passed; category/merchant normalization and existing Hostinger store/coupon CSV fixtures passed; frontend TypeScript check passed. The migration has not been executed against production and these code changes are not deployed.

## Access status

CouponPush admin is signed in in browser 2, tab 2. The old tab 1 contains the heavy coupon list and should not be opened through a full accessibility snapshot. The signed-in session was not exported or reused outside browser tooling.

Automatic approval review rejected the private Hostinger account website lookup as outside the initial account-access authorization. A new explicit account-access request is pending. Do not bypass that rejection.

Local records: `tmp/hostinger-before-category-merge.json`, `tmp/hosting-coupon-form-backups.json` (18 captured form states), and `tmp/hosting-category-assignments.jpg`. These temporary records are not a complete database backup. The backend merge requires its own durable private backup.
