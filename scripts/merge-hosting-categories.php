<?php

/**
 * Preview: php scripts/merge-hosting-categories.php
 * Apply on the backend: php scripts/merge-hosting-categories.php --apply --backup=/private/path/hosting-backup.json
 * Uses the backend's existing database config; never upload this as a public endpoint.
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/includes/hosting-categories.php';

$options = getopt('', ['apply', 'backup:']);
$apply = array_key_exists('apply', $options);
$pdo = null;

try {
    if ($apply && empty($options['backup'])) {
        throw new RuntimeException('Applying requires an explicit private backup file path.');
    }
    $pdo = db()->getConnection();
    $pdo->beginTransaction();
    $suffix = $apply ? ' FOR UPDATE' : '';
    $slugs = hostingCategorySlugs();
    $merchantSlugs = hostingMerchantSlugs();
    $marks = function ($values) { return implode(',', array_fill(0, count($values), '?')); };
    $select = function ($sql, $params = []) use ($pdo) {
        $statement = $pdo->prepare($sql);
        $statement->execute($params);
        return $statement->fetchAll(PDO::FETCH_ASSOC);
    };
    $categories = $select('SELECT * FROM categories WHERE slug IN (' . $marks($slugs) . ") OR slug = 'server-and-hosting'" . $suffix, $slugs);
    $oldIds = array_map(function ($row) { return (int) $row['id']; }, array_filter($categories, function ($row) {
        return $row['slug'] !== 'server-and-hosting';
    }));
    $canonical = null;
    foreach ($categories as $category) {
        if ($category['slug'] === 'server-and-hosting') $canonical = $category;
    }
    $oldCondition = $oldIds ? 'category_id IN (' . $marks($oldIds) . ')' : '1 = 0';
    $stores = $select('SELECT * FROM stores WHERE ' . $oldCondition . ' OR slug IN (' . $marks($merchantSlugs) . ')' . $suffix, array_merge($oldIds, $merchantSlugs));
    $storeIds = array_map(function ($row) { return (int) $row['id']; }, $stores);
    $storeCondition = $storeIds ? 'store_id IN (' . $marks($storeIds) . ')' : '1 = 0';
    $affected = [];
    foreach (['coupons', 'deals'] as $table) {
        $affected[$table] = $select('SELECT * FROM ' . $table . ' WHERE ' . $oldCondition . ' OR ' . $storeCondition . $suffix, array_merge($oldIds, $storeIds));
    }
    $plan = [
        'category' => 'Server and Hosting',
        'slug' => 'server-and-hosting',
        'old_categories' => array_values(array_map(function ($row) { return $row['name']; }, array_filter($categories, function ($row) { return $row['slug'] !== 'server-and-hosting'; }))),
        'stores' => array_column($stores, 'name'),
        'coupons_to_reassign' => count($affected['coupons']),
        'deals_to_reassign' => count($affected['deals']),
        'create_godaddy_store' => !array_filter($stores, function ($row) {
            return in_array($row['slug'], ['godaddy', 'godaddy-india', 'go-daddy'], true);
        }),
    ];
    if (!$apply) {
        $pdo->rollBack();
        echo json_encode(['mode' => 'preview', 'plan' => $plan], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . PHP_EOL;
        exit;
    }

    // The backup is durable before any catalog change and is never overwritten.
    $backup = json_encode([
        'created_at' => gmdate('c'), 'plan' => $plan,
        'canonical_existed' => $canonical !== null,
        'categories' => $categories, 'stores' => $stores,
        'coupons' => $affected['coupons'], 'deals' => $affected['deals'],
    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    $backupFile = fopen($options['backup'], 'x');
    if (!$backupFile) throw new RuntimeException('Cannot create a new backup file; no changes made.');
    try {
        if (!chmod($options['backup'], 0600)) throw new RuntimeException('Cannot restrict backup permissions.');
        $written = 0;
        while ($written < strlen($backup)) {
            $bytes = fwrite($backupFile, substr($backup, $written));
            if ($bytes === false || $bytes === 0) throw new RuntimeException('Backup write failed.');
            $written += $bytes;
        }
        if (!fflush($backupFile)) throw new RuntimeException('Backup flush failed.');
        if (function_exists('fsync') && !fsync($backupFile)) throw new RuntimeException('Backup sync failed.');
    } finally {
        fclose($backupFile);
    }

    $statement = $pdo->prepare("INSERT INTO categories (name, slug, icon, description, meta_title, meta_description, display_order, status) VALUES ('Server and Hosting', 'server-and-hosting', 'fas fa-server', 'Domain registration, servers, web hosting, website builders and business email offers.', 'Server and Hosting Deals | CouponPush', 'Compare domain, server and hosting deals from Hostinger, GoDaddy and other providers. Check plan terms and renewal prices.', 9, 1) ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), meta_title = VALUES(meta_title), meta_description = VALUES(meta_description), icon = VALUES(icon), status = 1");
    $statement->execute();
    $canonicalId = (int) $select("SELECT id FROM categories WHERE slug = 'server-and-hosting'")[0]['id'];
    if ($plan['create_godaddy_store']) {
        // The user requested GoDaddy in this category. Do not invent any offers.
        $statement = $pdo->prepare("INSERT INTO stores (name, slug, website_url, short_description, category_id, status) VALUES ('GoDaddy', 'godaddy', 'https://www.godaddy.com/', 'Domains, websites and hosting. Check the provider for current prices and terms.', ?, 1)");
        $statement->execute([$canonicalId]);
    }
    foreach (['stores' => $stores, 'coupons' => $affected['coupons'], 'deals' => $affected['deals']] as $table => $rows) {
        $ids = array_map(function ($row) { return (int) $row['id']; }, $rows);
        if (!$ids) continue;
        $statement = $pdo->prepare('UPDATE ' . $table . ' SET category_id = ? WHERE id IN (' . $marks($ids) . ')');
        $statement->execute(array_merge([$canonicalId], $ids));
    }
    if ($oldIds) {
        foreach (['stores', 'coupons', 'deals'] as $table) {
            if ($select('SELECT id FROM ' . $table . ' WHERE category_id IN (' . $marks($oldIds) . ') LIMIT 1', $oldIds)) {
                throw new RuntimeException('Old category references remain; rolling back.');
            }
        }
        $statement = $pdo->prepare('DELETE FROM categories WHERE id IN (' . $marks($oldIds) . ')');
        $statement->execute($oldIds);
    }
    $pdo->commit();
    echo json_encode(['mode' => 'applied', 'category_id' => $canonicalId, 'plan' => $plan], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . PHP_EOL;
} catch (Throwable $error) {
    if ($pdo && $pdo->inTransaction()) $pdo->rollBack();
    fwrite(STDERR, $error->getMessage() . PHP_EOL);
    exit(1);
}
