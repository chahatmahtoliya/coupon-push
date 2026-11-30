<?php
/** Shared validation and persistence for the optional festival CSV/form fields. */
const STORE_FESTIVAL_COLUMNS = ['page_template', 'banner_image', 'campaign_start_date', 'merchant_name', 'campaign_bank_offer', 'campaign_member_offer', 'campaign_source_url'];
const COUPON_FESTIVAL_COLUMNS = ['brand', 'coupon_label', 'includes_bank_offer', 'source_url', 'checked_at', 'verification_method'];

function festivalValidUrl($value, $relative = false)
{
    if ($value === '') return true;
    if ($relative && preg_match('~^/(?!/)~', $value)) return true;
    return filter_var($value, FILTER_VALIDATE_URL) && in_array(strtolower(parse_url($value, PHP_URL_SCHEME) ?: ''), ['http', 'https'], true);
}

function festivalValidDate($value)
{
    if ($value === '') return true;
    $date = DateTime::createFromFormat('!Y-m-d', $value);
    return $date && $date->format('Y-m-d') === $value;
}

function festivalFields($values, $table)
{
    $columns = $table === 'stores' ? STORE_FESTIVAL_COLUMNS : COUPON_FESTIVAL_COLUMNS;
    $result = [];
    foreach ($columns as $field) {
        $value = $values[$field] ?? '';
        if (!is_scalar($value) && $value !== null) throw new InvalidArgumentException("{$field} must be a single value.");
        $result[$field] = trim((string) $value);
    }
    if ($table === 'stores') {
        $result['page_template'] = $result['page_template'] ?: 'standard';
        if (!in_array($result['page_template'], ['standard', 'festival'], true)) throw new InvalidArgumentException('page_template must be standard or festival.');
        if (!festivalValidUrl($result['banner_image'], true)) throw new InvalidArgumentException('banner_image must be an http/https URL or root-relative image path.');
        if (!festivalValidUrl($result['campaign_source_url'])) throw new InvalidArgumentException('campaign_source_url must be an http/https URL.');
        if (!festivalValidDate($result['campaign_start_date'])) throw new InvalidArgumentException('campaign_start_date must use YYYY-MM-DD.');
        $limits = ['banner_image' => 500, 'merchant_name' => 100, 'campaign_bank_offer' => 255, 'campaign_member_offer' => 255, 'campaign_source_url' => 500];
        $result['campaign_start_date'] = $result['campaign_start_date'] ?: null;
    } else {
        $flag = strtolower($result['includes_bank_offer'] ?: '0');
        if (!in_array($flag, ['0','1','false','true','no','yes'], true)) throw new InvalidArgumentException('includes_bank_offer must be 0/1, true/false or yes/no.');
        $result['includes_bank_offer'] = in_array($flag, ['1','true','yes'], true) ? 1 : 0;
        if (!festivalValidUrl($result['source_url'])) throw new InvalidArgumentException('source_url must be an http/https URL.');
        if (!festivalValidDate($result['checked_at'])) throw new InvalidArgumentException('checked_at must use YYYY-MM-DD.');
        if ($result['checked_at'] && $result['checked_at'] > date('Y-m-d')) throw new InvalidArgumentException('checked_at cannot be a future review date.');
        if (!in_array($result['verification_method'], ['', 'merchant_advertised', 'checkout_tested'], true)) throw new InvalidArgumentException('verification_method must be merchant_advertised or checkout_tested.');
        $limits = ['brand' => 100, 'coupon_label' => 255, 'source_url' => 500];
        $result['checked_at'] = $result['checked_at'] ?: null;
        $result['verification_method'] = $result['verification_method'] ?: null;
    }
    foreach ($limits as $field => $limit) {
        if (strlen($result[$field]) > $limit) throw new InvalidArgumentException("{$field} must be {$limit} characters or fewer.");
    }
    return $result;
}

/** Only write fields actually present in a CSV, so legacy imports preserve template settings. */
function saveFestivalFields($pdo, $table, $id, $values, $providedColumns)
{
    if (!in_array($table, ['stores', 'coupons'], true)) throw new InvalidArgumentException('Unsupported festival table.');
    $fields = array_intersect_key(festivalFields($values, $table), array_flip($providedColumns));
    if (!$fields) return;
    $assignments = implode(', ', array_map(function ($name) { return "`{$name}` = ?"; }, array_keys($fields)));
    $statement = $pdo->prepare("UPDATE `{$table}` SET {$assignments} WHERE id = ?");
    $statement->execute(array_merge(array_values($fields), [(int) $id]));
}
