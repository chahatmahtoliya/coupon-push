<?php

/**
 * Admin - Bulk coupon CSV import
 */

$pageTitle = 'Bulk Import Coupons';
require_once 'includes/admin-header.php';

require_once __DIR__ . '/includes/coupon-import.php';

$importResult = null;
$importErrors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifyCSRFToken($_POST[CSRF_TOKEN_NAME] ?? '')) {
        $importErrors[] = 'Your session token expired. Refresh the page and try again.';
    }

    $upload = $_FILES['coupon_csv'] ?? null;
    if (!$upload || ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        $importErrors[] = 'Choose a CSV file to upload.';
    } elseif (($upload['size'] ?? 0) > COUPON_IMPORT_MAX_BYTES) {
        $importErrors[] = 'The CSV is larger than the 2 MB upload limit.';
    } elseif (strtolower(pathinfo($upload['name'] ?? '', PATHINFO_EXTENSION)) !== 'csv') {
        $importErrors[] = 'Only .csv files are accepted.';
    } elseif (!is_uploaded_file($upload['tmp_name'])) {
        $importErrors[] = 'The uploaded file could not be verified.';
    } elseif (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime = $finfo ? finfo_file($finfo, $upload['tmp_name']) : false;
        if ($finfo) finfo_close($finfo);
        $allowedMimes = ['text/csv', 'text/plain', 'text/x-csv', 'text/comma-separated-values', 'application/csv', 'application/vnd.ms-excel', 'application/octet-stream'];
        if ($mime && !in_array($mime, $allowedMimes, true)) $importErrors[] = 'The uploaded file does not appear to be a CSV.';
    }

    $rows = [];
    if (!$importErrors) {
        $parsed = readCouponImportCsv($upload['tmp_name']);
        $rows = $parsed['rows'];
        $importErrors = array_merge($importErrors, $parsed['errors'], validateCouponImportRows($rows));
    }

    $mode = ($_POST['import_mode'] ?? 'import') === 'validate' ? 'validate' : 'import';
    $duplicateMode = ($_POST['duplicate_mode'] ?? 'skip') === 'update' ? 'update' : 'skip';

    if (!$importErrors && $mode === 'validate') {
        $importResult = ['validated' => count($rows), 'inserted' => 0, 'updated' => 0, 'skipped' => 0, 'stores' => 0, 'categories' => 0];
    } elseif (!$importErrors) {
        $pdo = db()->getConnection();
        $counts = ['validated' => count($rows), 'inserted' => 0, 'updated' => 0, 'skipped' => 0, 'stores' => 0, 'categories' => 0];
        $storeCache = [];
        $categoryCache = [];
        $affectedStores = [];

        try {
            $pdo->beginTransaction();
            $findStore = $pdo->prepare('SELECT id FROM stores WHERE slug = ? LIMIT 1');
            $findCategory = $pdo->prepare('SELECT id FROM categories WHERE slug = ? LIMIT 1');
            $insertStore = $pdo->prepare('INSERT INTO stores (name, slug, website_url, affiliate_url, short_description, category_id, is_featured, status) VALUES (?, ?, ?, NULL, NULL, ?, 0, 1)');
            $insertCategory = $pdo->prepare('INSERT INTO categories (name, slug, description, status) VALUES (?, ?, NULL, 1)');
            $findByCode = $pdo->prepare("SELECT id FROM coupons WHERE store_id = ? AND code = ? AND code <> '' LIMIT 1");
            $findByTitle = $pdo->prepare('SELECT id FROM coupons WHERE store_id = ? AND title = ? LIMIT 1');
            $insertCoupon = $pdo->prepare('INSERT INTO coupons (title, description, code, coupon_type, discount_type, discount_value, original_price, sale_price, store_id, category_id, affiliate_link, image, terms_conditions, start_date, expiry_date, is_featured, is_verified, is_exclusive, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $updateCoupon = $pdo->prepare('UPDATE coupons SET title = ?, description = ?, code = ?, coupon_type = ?, discount_type = ?, discount_value = ?, original_price = ?, sale_price = ?, category_id = ?, affiliate_link = ?, image = ?, terms_conditions = ?, start_date = ?, expiry_date = ?, is_featured = ?, is_verified = ?, is_exclusive = ?, status = ? WHERE id = ?');
            $updateStoreCount = $pdo->prepare('UPDATE stores SET total_coupons = (SELECT COUNT(*) FROM coupons WHERE store_id = ? AND status = 1) WHERE id = ?');
            $updateHostingStoreCategory = $pdo->prepare('UPDATE stores SET category_id = ? WHERE id = ?');

            foreach ($rows as $row) {
                $categoryId = null;
                $categorySlug = createSlug($row['category']);
                if ($categorySlug !== '') {
                    if (!array_key_exists($categorySlug, $categoryCache)) {
                        $findCategory->execute([$categorySlug]);
                        $categoryId = $findCategory->fetchColumn();
                        if (!$categoryId) {
                            $insertCategory->execute([$row['category'], $categorySlug]);
                            $categoryId = (int) $pdo->lastInsertId();
                            $counts['categories']++;
                        }
                        $categoryCache[$categorySlug] = (int) $categoryId;
                    }
                    $categoryId = $categoryCache[$categorySlug];
                }

                $storeSlug = createSlug($row['store']);
                if (!array_key_exists($storeSlug, $storeCache)) {
                    $findStore->execute([$storeSlug]);
                    $storeId = $findStore->fetchColumn();
                    if (!$storeId) {
                        if ($row['store_url'] === '') throw new RuntimeException("Row {$row['_line']}: store_url is required to create the new store {$row['store']}.");
                        $insertStore->execute([$row['store'], $storeSlug, $row['store_url'], $categoryId]);
                        $storeId = (int) $pdo->lastInsertId();
                        $counts['stores']++;
                    }
                    $storeCache[$storeSlug] = (int) $storeId;
                }
                $storeId = $storeCache[$storeSlug];
                if ($categorySlug === 'server-and-hosting') {
                    $updateHostingStoreCategory->execute([$categoryId, $storeId]);
                }
                $affectedStores[$storeId] = true;

                $code = $row['coupon_type'] === 'deal' ? null : ($row['code'] ?: null);
                if ($code) {
                    $findByCode->execute([$storeId, $code]);
                    $existingId = $findByCode->fetchColumn();
                } else {
                    $findByTitle->execute([$storeId, $row['title']]);
                    $existingId = $findByTitle->fetchColumn();
                }

                $couponValues = [
                    $row['title'], $row['description'] ?: null, $code, $row['coupon_type'], $row['discount_type'],
                    $row['discount_value'] === '' ? null : $row['discount_value'],
                    $row['original_price'] === '' ? null : (float) $row['original_price'],
                    $row['sale_price'] === '' ? null : (float) $row['sale_price'],
                ];

                if ($existingId && $duplicateMode === 'skip') {
                    $counts['skipped']++;
                    continue;
                }

                if ($existingId) {
                    $updateCoupon->execute(array_merge($couponValues, [
                        $categoryId, $row['affiliate_link'] ?: null, $row['image'] ?: null, $row['terms_conditions'] ?: null,
                        $row['start_date'] ?: null, $row['expiry_date'] ?: null, importBooleanValue($row['is_featured']),
                        importBooleanValue($row['is_verified']), importBooleanValue($row['is_exclusive']), importBooleanValue($row['status']), (int) $existingId
                    ]));
                    saveFestivalFields($pdo, 'coupons', (int) $existingId, $row, $row['_festival_columns']);
                    $counts['updated']++;
                } else {
                    $insertCoupon->execute(array_merge($couponValues, [
                        $storeId, $categoryId, $row['affiliate_link'] ?: null, $row['image'] ?: null, $row['terms_conditions'] ?: null,
                        $row['start_date'] ?: null, $row['expiry_date'] ?: null, importBooleanValue($row['is_featured']),
                        importBooleanValue($row['is_verified']), importBooleanValue($row['is_exclusive']), importBooleanValue($row['status'])
                    ]));
                    saveFestivalFields($pdo, 'coupons', (int) $pdo->lastInsertId(), $row, $row['_festival_columns']);
                    $counts['inserted']++;
                }
            }

            foreach (array_keys($affectedStores) as $storeId) $updateStoreCount->execute([$storeId, $storeId]);
            $pdo->commit();
            $importResult = $counts;
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error_log('Coupon bulk import failed: ' . $error->getMessage());
            $importErrors[] = 'Nothing was imported. ' . $error->getMessage();
        }
    }
}
?>

<div class="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
    <div>
        <h1 class="page-title">Bulk Import Coupons</h1>
        <p class="page-subtitle">Upload up to <?php echo number_format(COUPON_IMPORT_MAX_ROWS); ?> coupons from the CouponPush CSV template.</p>
    </div>
    <div class="d-flex gap-2">
        <a href="templates/coupon-import-template.csv" class="btn btn-outline-primary" download>
            <i class="fas fa-download me-2"></i> Download Template
        </a>
        <a href="templates/festival-offers-template.csv" class="btn btn-outline-primary" download>Festival CSV</a>
        <a href="coupons.php" class="btn btn-outline-secondary">Back to Coupons</a>
    </div>
</div>

<?php if ($importErrors): ?>
    <div class="alert alert-danger" role="alert">
        <strong>The file was not imported.</strong>
        <ul class="mb-0 mt-2">
            <?php foreach (array_slice($importErrors, 0, 25) as $error): ?>
                <li><?php echo sanitize($error); ?></li>
            <?php endforeach; ?>
        </ul>
        <?php if (count($importErrors) > 25): ?><p class="mb-0 mt-2">Fix the first 25 errors, then validate the file again.</p><?php endif; ?>
    </div>
<?php endif; ?>

<?php if ($importResult): ?>
    <div class="alert alert-success" role="status">
        <?php if ($importResult['inserted'] === 0 && $importResult['updated'] === 0 && $importResult['skipped'] === 0): ?>
            <strong>Validation passed.</strong> <?php echo number_format($importResult['validated']); ?> rows are ready to import.
        <?php else: ?>
            <strong>Import complete.</strong>
            <?php echo number_format($importResult['inserted']); ?> inserted,
            <?php echo number_format($importResult['updated']); ?> updated,
            <?php echo number_format($importResult['skipped']); ?> duplicates skipped.
            <?php if ($importResult['stores'] || $importResult['categories']): ?>Created <?php echo number_format($importResult['stores']); ?> stores and <?php echo number_format($importResult['categories']); ?> categories.<?php endif; ?>
        <?php endif; ?>
    </div>
<?php endif; ?>

<div class="row g-4">
    <div class="col-lg-8">
        <div class="card">
            <div class="card-body p-4">
                <form method="post" enctype="multipart/form-data">
                    <?php echo csrfField(); ?>
                    <div class="mb-4">
                        <label for="coupon_csv" class="form-label fw-semibold">Coupon CSV</label>
                        <input class="form-control" type="file" id="coupon_csv" name="coupon_csv" accept=".csv,text/csv" required>
                        <div class="form-text">Maximum 2 MB and <?php echo number_format(COUPON_IMPORT_MAX_ROWS); ?> data rows. Keep the header row unchanged.</div>
                    </div>

                    <div class="mb-4">
                        <label for="duplicate_mode" class="form-label fw-semibold">When a matching coupon already exists</label>
                        <select class="form-select" id="duplicate_mode" name="duplicate_mode">
                            <option value="skip" <?php echo ($_POST['duplicate_mode'] ?? 'skip') === 'skip' ? 'selected' : ''; ?>>Skip it (recommended)</option>
                            <option value="update" <?php echo ($_POST['duplicate_mode'] ?? '') === 'update' ? 'selected' : ''; ?>>Update it with the CSV row</option>
                        </select>
                        <div class="form-text">Codes match by store + code. Deals without a code match by store + title.</div>
                    </div>

                    <div class="d-flex flex-wrap gap-2">
                        <button class="btn btn-primary" type="submit" name="import_mode" value="import"><i class="fas fa-file-import me-2"></i> Import CSV</button>
                        <button class="btn btn-outline-primary" type="submit" name="import_mode" value="validate"><i class="fas fa-check-circle me-2"></i> Validate Only</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <div class="col-lg-4">
        <div class="card">
            <div class="card-body p-4">
                <h2 class="h5">Import behavior</h2>
                <ul class="text-secondary ps-3 mb-0">
                    <li class="mb-2">All rows are checked before database changes begin.</li>
                    <li class="mb-2">Missing categories are created from the category column.</li>
                    <li class="mb-2">Missing stores require a valid store_url and are created automatically.</li>
                    <li>The entire upload rolls back if any database write fails.</li>
                </ul>
            </div>
        </div>
    </div>
</div>

<?php require_once 'includes/admin-footer.php'; ?>
