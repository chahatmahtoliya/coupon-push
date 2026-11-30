<?php
/** Shared admin dependency checks and recoverable page errors. */
function adminPageMissingFiles($page, $root)
{
    $dependencies = [
        'partners' => ['includes/partners.php', 'includes/partner-mail.php'],
        'coupons' => ['includes/festival-store-fields.php', 'admin/includes/festival-coupon-form.php'],
        'bulk-import' => ['includes/festival-store-fields.php', 'admin/includes/coupon-import.php'],
        'stores' => ['includes/festival-store-fields.php', 'admin/includes/festival-store-form.php'],
        'bulk-import-stores' => ['includes/festival-store-fields.php', 'admin/includes/store-import.php'],
    ];
    return array_values(array_filter($dependencies[$page] ?? [], function ($file) use ($root) {
        return !is_readable($root . '/' . $file);
    }));
}

function adminAssetVersion($path)
{
    return is_file($path) ? (string) filemtime($path) : '20261022';
}

function adminRenderPageError($missing = [])
{
    $title = $missing ? 'This section needs a backend update' : 'This section could not be loaded';
    $message = $missing
        ? 'Some required files are missing from this installation. Upload the complete admin update, then reload this page.'
        : 'The request could not be completed. Reload this page to try again. If the problem continues, check the server error log.';
    echo '<section class="admin-error-state" role="alert"><span class="admin-error-icon"><i class="fas fa-wrench" aria-hidden="true"></i></span>';
    echo '<h1 class="page-title">' . $title . '</h1><p>' . $message . '</p>';
    if ($missing) {
        echo '<details><summary>Missing installation files</summary><ul>';
        foreach ($missing as $file) echo '<li><code>' . htmlspecialchars($file, ENT_QUOTES, 'UTF-8') . '</code></li>';
        echo '</ul></details>';
    }
    echo '<a class="btn btn-primary" href="' . htmlspecialchars(SITE_URL . '/admin/', ENT_QUOTES, 'UTF-8') . '">Back to dashboard</a></section>';
}
