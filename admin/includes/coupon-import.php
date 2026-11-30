<?php
require_once dirname(__DIR__, 2) . '/includes/festival-store-fields.php';
require_once dirname(__DIR__, 2) . '/includes/hosting-categories.php';

const COUPON_IMPORT_MAX_BYTES = 2097152;
const COUPON_IMPORT_MAX_ROWS = 2000;
const COUPON_IMPORT_COLUMNS = [
    'title', 'description', 'code', 'coupon_type', 'discount_type', 'discount_value',
    'store', 'store_url', 'category', 'start_date', 'expiry_date', 'original_price',
    'sale_price', 'affiliate_link', 'image', 'terms_conditions', 'is_featured',
    'is_verified', 'is_exclusive', 'status'
];

function importDateIsValid($value)
{
    if ($value === '') return true;
    $date = DateTime::createFromFormat('!Y-m-d', $value);
    return $date && $date->format('Y-m-d') === $value;
}

function importUrlIsValid($value, $allowRelative = false)
{
    if ($value === '') return true;
    if ($allowRelative && substr($value, 0, 1) === '/') return true;
    if (!filter_var($value, FILTER_VALIDATE_URL)) return false;
    $scheme = strtolower(parse_url($value, PHP_URL_SCHEME) ?: '');
    return in_array($scheme, ['http', 'https'], true);
}

function importBooleanIsValid($value)
{
    return in_array(strtolower(trim((string) $value)), ['0', '1', 'true', 'false', 'yes', 'no'], true);
}

function importBooleanValue($value)
{
    return in_array(strtolower(trim((string) $value)), ['1', 'true', 'yes'], true) ? 1 : 0;
}

function readCouponImportCsv($filePath)
{
    $handle = fopen($filePath, 'rb');
    if (!$handle) return ['rows' => [], 'errors' => ['The uploaded CSV could not be opened.']];

    $header = fgetcsv($handle, 0, ',', '"', '\\');
    if (!$header) {
        fclose($handle);
        return ['rows' => [], 'errors' => ['The CSV is empty.']];
    }

    $header[0] = preg_replace('/^\xEF\xBB\xBF/', '', (string) $header[0]);
    $header = array_map(function ($column) {
        return strtolower(trim((string) $column));
    }, $header);

    if (array_slice($header, 0, count(COUPON_IMPORT_COLUMNS)) !== COUPON_IMPORT_COLUMNS || count(array_unique($header)) !== count($header) || array_diff(array_slice($header, count(COUPON_IMPORT_COLUMNS)), COUPON_FESTIVAL_COLUMNS)) {
        fclose($handle);
        return ['rows' => [], 'errors' => ['The CSV columns do not match the CouponPush template. Download the current template and keep its header unchanged.']];
    }

    $rows = [];
    $errors = [];
    $lineNumber = 1;
    while (($values = fgetcsv($handle, 0, ',', '"', '\\')) !== false) {
        $lineNumber++;
        if (count(array_filter($values, function ($value) { return trim((string) $value) !== ''; })) === 0) continue;
        if (count($values) !== count($header)) {
            $errors[] = "Row {$lineNumber}: expected " . count($header) . ' columns, found ' . count($values) . '.';
            continue;
        }
        $row = array_combine($header, $values);
        $row = array_map(function ($value) { return trim((string) $value); }, $row);
        $row['category'] = canonicalImportCategory($row['category'], $row['store']);
        $row['_line'] = $lineNumber;
        $row['_festival_columns'] = array_slice($header, count(COUPON_IMPORT_COLUMNS));
        $rows[] = $row;
        if (count($rows) > COUPON_IMPORT_MAX_ROWS) {
            $errors[] = 'The CSV contains more than ' . COUPON_IMPORT_MAX_ROWS . ' data rows. Split it into smaller files.';
            break;
        }
    }
    fclose($handle);

    if (!$rows && !$errors) $errors[] = 'The CSV does not contain any coupon rows.';
    return ['rows' => $rows, 'errors' => $errors];
}

function validateCouponImportRows($rows)
{
    $errors = [];
    foreach ($rows as $row) {
        $line = $row['_line'];
        try { festivalFields($row, 'coupons'); } catch (InvalidArgumentException $error) { $errors[] = "Row {$line}: " . $error->getMessage(); }
        if ($row['title'] === '') $errors[] = "Row {$line}: title is required.";
        if (strlen($row['title']) > 255) $errors[] = "Row {$line}: title must be 255 characters or fewer.";
        if ($row['store'] === '') $errors[] = "Row {$line}: store is required.";
        if (strlen($row['store']) > 100) $errors[] = "Row {$line}: store must be 100 characters or fewer.";
        if ($row['store'] !== '' && createSlug($row['store']) === '') $errors[] = "Row {$line}: store must contain letters or numbers that can form a URL slug.";
        if ($row['category'] !== '' && strlen($row['category']) > 100) $errors[] = "Row {$line}: category must be 100 characters or fewer.";
        if (!in_array($row['coupon_type'], ['code', 'deal', 'offer'], true)) $errors[] = "Row {$line}: coupon_type must be code, deal, or offer.";
        if (!in_array($row['discount_type'], ['percentage', 'flat', 'cashback', 'freebie'], true)) $errors[] = "Row {$line}: discount_type must be percentage, flat, cashback, or freebie.";
        if ($row['coupon_type'] === 'code' && $row['code'] === '') $errors[] = "Row {$line}: code is required when coupon_type is code.";
        if (strlen($row['code']) > 50) $errors[] = "Row {$line}: code must be 50 characters or fewer.";
        if ($row['discount_value'] !== '' && (!is_numeric($row['discount_value']) || (float) $row['discount_value'] < 0)) $errors[] = "Row {$line}: discount_value must be a non-negative number.";
        if ($row['discount_type'] === 'percentage' && $row['discount_value'] !== '' && (float) $row['discount_value'] > 100) $errors[] = "Row {$line}: a percentage discount cannot exceed 100.";
        foreach (['original_price', 'sale_price'] as $field) {
            if ($row[$field] !== '' && (!is_numeric($row[$field]) || (float) $row[$field] < 0)) $errors[] = "Row {$line}: {$field} must be a non-negative number.";
        }
        foreach (['start_date', 'expiry_date'] as $field) {
            if (!importDateIsValid($row[$field])) $errors[] = "Row {$line}: {$field} must use YYYY-MM-DD.";
        }
        if ($row['start_date'] && $row['expiry_date'] && $row['expiry_date'] < $row['start_date']) $errors[] = "Row {$line}: expiry_date cannot be earlier than start_date.";
        if ($row['store_url'] === '') $errors[] = "Row {$line}: store_url is required.";
        elseif (!importUrlIsValid($row['store_url'])) $errors[] = "Row {$line}: store_url must be a valid http or https URL.";
        if (!importUrlIsValid($row['affiliate_link'])) $errors[] = "Row {$line}: affiliate_link must be a valid http or https URL.";
        if (!importUrlIsValid($row['image'], true)) $errors[] = "Row {$line}: image must be a valid http/https URL or a root-relative path.";
        if (strlen($row['affiliate_link']) > 500) $errors[] = "Row {$line}: affiliate_link must be 500 characters or fewer.";
        foreach (['is_featured', 'is_verified', 'is_exclusive', 'status'] as $field) {
            if (!importBooleanIsValid($row[$field])) $errors[] = "Row {$line}: {$field} must be 0/1, true/false, or yes/no.";
        }
    }
    return $errors;
}

