<?php
require_once dirname(__DIR__, 2) . '/includes/festival-store-fields.php';
require_once dirname(__DIR__, 2) . '/includes/hosting-categories.php';

const STORE_IMPORT_MAX_BYTES = 2097152;
const STORE_IMPORT_MAX_ROWS = 200;
const STORE_IMPORT_COLUMNS = [
    'name', 'slug', 'website_url', 'affiliate_url', 'category',
    'short_description', 'description', 'h1_suffix', 'meta_title',
    'meta_description', 'about_content', 'howto_content', 'terms_content',
    'rating', 'is_featured', 'is_popular', 'status'
];

function storeImportUrlIsValid($value)
{
    if ($value === '') return true;
    if (!filter_var($value, FILTER_VALIDATE_URL)) return false;
    $scheme = strtolower(parse_url($value, PHP_URL_SCHEME) ?: '');
    return in_array($scheme, ['http', 'https'], true);
}

function storeImportBooleanIsValid($value)
{
    return in_array(strtolower(trim((string) $value)), ['0', '1', 'true', 'false', 'yes', 'no'], true);
}

function storeImportBooleanValue($value)
{
    return in_array(strtolower(trim((string) $value)), ['1', 'true', 'yes'], true) ? 1 : 0;
}

function readStoreImportCsv($filePath)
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

    if (array_slice($header, 0, count(STORE_IMPORT_COLUMNS)) !== STORE_IMPORT_COLUMNS || count(array_unique($header)) !== count($header) || array_diff(array_slice($header, count(STORE_IMPORT_COLUMNS)), STORE_FESTIVAL_COLUMNS)) {
        fclose($handle);
        return ['rows' => [], 'errors' => ['The CSV columns do not match the store template. Download the current template and keep its header unchanged.']];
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
        $row['category'] = canonicalImportCategory($row['category'], $row['slug'] ?: $row['name']);
        $row['_line'] = $lineNumber;
        $row['_festival_columns'] = array_slice($header, count(STORE_IMPORT_COLUMNS));
        $rows[] = $row;
        if (count($rows) > STORE_IMPORT_MAX_ROWS) {
            $errors[] = 'The CSV contains more than ' . STORE_IMPORT_MAX_ROWS . ' data rows. Split it into smaller files.';
            break;
        }
    }
    fclose($handle);

    if (!$rows && !$errors) $errors[] = 'The CSV does not contain any store rows.';
    return ['rows' => $rows, 'errors' => $errors];
}

function validateStoreImportRows($rows)
{
    $errors = [];
    $seenSlugs = [];

    foreach ($rows as $row) {
        $line = $row['_line'];
        try { festivalFields($row, 'stores'); } catch (InvalidArgumentException $error) { $errors[] = "Row {$line}: " . $error->getMessage(); }
        $slug = createSlug($row['slug'] !== '' ? $row['slug'] : $row['name']);

        if ($row['name'] === '') $errors[] = "Row {$line}: name is required.";
        if (strlen($row['name']) > 100) $errors[] = "Row {$line}: name must be 100 characters or fewer.";
        if ($slug === '') $errors[] = "Row {$line}: name or slug must contain letters or numbers that can form a URL slug.";
        if (strlen($slug) > 100) $errors[] = "Row {$line}: slug must be 100 characters or fewer.";
        if ($slug !== '' && isset($seenSlugs[$slug])) $errors[] = "Rows {$seenSlugs[$slug]} and {$line}: duplicate slug {$slug}.";
        if ($slug !== '') $seenSlugs[$slug] = $line;

        if ($row['website_url'] === '') $errors[] = "Row {$line}: website_url is required.";
        elseif (!storeImportUrlIsValid($row['website_url'])) $errors[] = "Row {$line}: website_url must be a valid http or https URL.";
        if (!storeImportUrlIsValid($row['affiliate_url'])) $errors[] = "Row {$line}: affiliate_url must be a valid http or https URL.";
        if (strlen($row['website_url']) > 255) $errors[] = "Row {$line}: website_url must be 255 characters or fewer.";
        if (strlen($row['affiliate_url']) > 500) $errors[] = "Row {$line}: affiliate_url must be 500 characters or fewer.";

        if ($row['category'] === '') $errors[] = "Row {$line}: category is required.";
        if (strlen($row['category']) > 100) $errors[] = "Row {$line}: category must be 100 characters or fewer.";

        foreach ([
            'short_description' => 255,
            'h1_suffix' => 150,
            'meta_title' => 255,
            'meta_description' => 320
        ] as $field => $maximum) {
            if ($row[$field] === '') $errors[] = "Row {$line}: {$field} is required for a complete SEO store page.";
            if (strlen($row[$field]) > $maximum) $errors[] = "Row {$line}: {$field} must be {$maximum} characters or fewer.";
        }

        foreach (['description', 'about_content', 'howto_content', 'terms_content'] as $field) {
            if ($row[$field] === '') $errors[] = "Row {$line}: {$field} is required for a complete SEO store page.";
        }

        if (!is_numeric($row['rating']) || (float) $row['rating'] < 1 || (float) $row['rating'] > 5) {
            $errors[] = "Row {$line}: rating must be a number from 1 to 5.";
        }
        foreach (['is_featured', 'is_popular', 'status'] as $field) {
            if (!storeImportBooleanIsValid($row[$field])) $errors[] = "Row {$line}: {$field} must be 0/1, true/false, or yes/no.";
        }
    }

    return $errors;
}

