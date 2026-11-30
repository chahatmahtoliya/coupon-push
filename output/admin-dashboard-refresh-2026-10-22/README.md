# CouponPush dashboard update

The dashboard keeps the existing Inter font and indigo admin palette. It adds a six-metric overview, clearer coupon rows, an expiry queue, catalog shortcuts, inbox summary and the existing recent-click records.

The original dashboard database queries and metric definitions are unchanged. No trend percentages, forecast figures or chart data are invented. Recent coupons, five upcoming expiries and ten recent clicks retain their source limits. Coupon codes and other displayed source fields are escaped.

## Install

Back up matching files, then extract admin-dashboard-update.zip into the PHP document root for api.couponpush.com. Merge the admin/, assets/ and includes/ folders. Keep server configuration, private environment files, database settings and uploads untouched. This package includes the prior shared admin update and required backend helpers, so the dashboard stylesheet is not deployed against an older shell.

This is a prepared local update; it has not been deployed. No database change is required for this dashboard layout. The existing partner feature still requires its previously documented migration if not already installed.

## Review

The labeled HTML previews show empty and illustrative populated fixture data, not production data. They reference the workspace stylesheets and existing font/icon/Bootstrap CDNs. No test authentication bypass is included in the ZIP.

PHP render checks passed for empty and populated catalogs, all six metric links, valid route destinations, activity types, today/tomorrow expiry labels, long and escaped fields, and retaining the existing Inter font. CSS parses successfully. No connected browser was available for visual viewport inspection; verify the hosted dashboard at desktop and mobile sizes after installation.

The detector's font warning is intentionally retained because the user explicitly requested the same font.
