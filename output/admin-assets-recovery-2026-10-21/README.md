# Admin and assets recovery

These two archives restore repository copies of the `admin` and `assets` files after a folder replacement. They are a fallback when no hosting backup is available, not an exact backup of the previous live files.

Source: committed revision `05952fed` from 16 October 2026. The only working-tree file included is `admin/search-console.php`, retaining the supplied OAuth client ID and the admin-host-relative JavaScript URL. Other pending workspace features and edits are excluded.

## Prefer an existing hosting backup

If File Manager Trash or a backup from before the upload is available, restore just the original `admin` and `assets` folders from it. This preserves any production-only customization. No database restore is needed for a file-only folder replacement.

Before another upload, download the current remaining folders or take a hosting snapshot so their current state can be inspected later.

## Use these fallback archives if no backup exists

Each ZIP contains the **contents of one directory**, not the enclosing directory itself. This avoids replacing the top-level `admin` or `assets` folder again.

1. In File Manager, open the document root for `api.couponpush.com`, containing the existing `api`, `admin`, `assets`, `config` and `includes` folders. Confirm this is the PHP backend document root, not the public frontend export.
2. Open **the `admin` folder**. Upload `admin-contents.zip` there and extract it **inside that same `admin` folder**. The resulting paths must include `admin/index.php`, `admin/login.php`, `admin/search-console.php` and `admin/includes/admin-header.php`. There must not be an extra `admin/admin/` level. Merge any existing subfolders and replace matching files; preserve other files.
3. Open **the `assets` folder**. Upload `assets-contents.zip` there and extract it **inside that same `assets` folder**. The resulting paths must include `assets/js/search-console.js`, `assets/css/admin.css` and `assets/images/logo.png`. There must not be an extra `assets/assets/` level. Merge existing subfolders and replace matching files; preserve other files.
4. If the File Manager offers only whole-folder replacement, extract to a temporary folder and copy the files into their matching directories instead. Do not delete existing folders to perform this restoration.
5. Open `https://api.couponpush.com/admin/login.php`, sign in, and check the dashboard before trying `https://api.couponpush.com/admin/search-console.php`.

Both archives exclude `config/`, root `includes/`, `api/`, `uploads/`, SQL, environment files and database credentials. Those existing server files remain necessary. Do not replace production configuration with local repository configuration or reinstall the database.

If login still returns 500, inspect the newest PHP error-log entry. The restored admin depends on the existing root `includes/functions.php` and `config/constants.php` / `config/database.php`. The partner review page also depends on the existing root partner includes. Report the missing file/function from the log rather than uploading configuration blindly.

If login or sidebar navigation redirects to the public frontend, inspect the production `SITE_URL` setting: admin navigation must use its actual PHP host. Do not overwrite the full production configuration file from this workspace.

## Verification

Every packaged PHP file passed PHP syntax validation. Every packaged JavaScript file passed Node syntax validation. Both archive CRCs and per-file SHA-256 hashes were verified. The file list and source revision are recorded in `manifest.json`.

No hosting files or database data were changed by preparing these archives. Runtime compatibility with production still requires checking the restored login and dashboard.
