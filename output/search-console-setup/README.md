# CouponPush Search Console authentication

Prepared for the PHP admin at https://api.couponpush.com/admin/.

## Google configuration

1. Enable Google Search Console API in the project that owns the supplied OAuth client.
2. Confirm the OAuth client type is **Web application**.
3. Add exactly `https://api.couponpush.com` under **Authorized JavaScript origins**. Do not include `/admin/`. This page uses Google's browser popup token flow; no redirect callback URL is needed for it.
4. Configure the consent screen with `https://www.googleapis.com/auth/webmasters.readonly`. If the app is External and in Testing, add the Google email you use for Search Console as a test user.

The public client ID configured in the PHP page is:

`154357290344-u3cu0t1bqn67g05u7dmej2jemvgbaem1.apps.googleusercontent.com`

`GOOGLE_SEARCH_CONSOLE_CLIENT_ID` on the PHP server overrides it. No client secret is required by this browser token flow. Access tokens stay in browser memory and go directly to Google.

## Deploy these two files

The archive `search-console-setup.zip` contains only:

| Archive path | Destination relative to the api.couponpush.com document root |
| --- | --- |
| `admin/search-console.php` | `admin/search-console.php` |
| `assets/js/search-console.js` | `assets/js/search-console.js` |

Upload/extract into the document root containing the existing `admin/` and `assets/` directories. Preserve the folders and existing production configuration. This package includes no database settings, credentials, or unrelated frontend changes. Back up an existing destination file before replacing it.

Open https://api.couponpush.com/admin/search-console.php while signed into CouponPush admin. Click **Connect Google**, choose the Google account that has access to the property, grant read-only access, and select `sc-domain:couponpush.com` if available (otherwise the exact verified URL-prefix property).

This authenticates the admin dashboard. It does not automatically authenticate this coding session. Reports can subsequently be shared for analysis without sharing access tokens.

## Validation and current state

- PHP syntax and JavaScript syntax checks pass locally.
- The page loads its JavaScript relative to the admin host, so it does not depend on the public frontend serving this asset.
- The live Search Console route returned HTTP 404 before deployment.
- No live deployment or Google account authorization has been performed.

If Google reports `origin_mismatch`, check the exact admin origin in the client settings. If access is denied while in Testing, check that your login email is a test user. If no properties appear, use the Google account that can access the property in Search Console. Sign in again when the temporary access token expires.

References: [Google browser token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model), [Search Console authorization](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing).
