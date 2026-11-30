<?php

/**
 * Admin Header
 */

// Start output buffering to prevent "headers already sent" errors
ob_start();

require_once dirname(dirname(__DIR__)) . '/includes/functions.php';
requireLogin();
adminRequestGuard();
require_once __DIR__ . '/page-health.php';

$currentUser = getCurrentUser();
$currentPage = basename($_SERVER['PHP_SELF'], '.php');
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <meta name="csrf-token" content="<?php echo htmlspecialchars(generateCSRFToken(), ENT_QUOTES, 'UTF-8'); ?>">
    <title><?php echo htmlspecialchars($pageTitle ?? 'Admin Panel', ENT_QUOTES, 'UTF-8'); ?> - <?php echo SITE_NAME; ?></title>

    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">

    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css">

    <!-- Bootstrap CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">

    <!-- One shared stylesheet for every admin section. -->
    <link rel="stylesheet" href="<?php echo ASSETS_URL; ?>css/admin.css?v=<?php echo adminAssetVersion(dirname(__DIR__, 2) . '/assets/css/admin.css'); ?>">
    <?php if ($currentPage === 'index'): ?>
    <link rel="stylesheet" href="<?php echo ASSETS_URL; ?>css/admin-dashboard.css?v=<?php echo adminAssetVersion(dirname(__DIR__, 2) . '/assets/css/admin-dashboard.css'); ?>">
    <?php endif; ?>
</head>

<body>
    <a class="admin-skip-link" href="#adminContent">Skip to content</a>
    <div class="admin-wrapper">
        <!-- Sidebar -->
        <aside class="admin-sidebar" id="adminSidebar" aria-label="Admin navigation">
            <div class="sidebar-header">
                <a href="<?php echo SITE_URL; ?>/admin/" class="sidebar-brand" aria-label="<?php echo htmlspecialchars(SITE_NAME, ENT_QUOTES, 'UTF-8'); ?> dashboard">
                    <i class="fas fa-percentage"></i>
                    <span><?php echo SITE_NAME; ?></span>
                </a>
                <button type="button" class="sidebar-close d-lg-none" id="sidebarClose" aria-label="Close navigation"><i class="fas fa-xmark" aria-hidden="true"></i></button>
            </div>

            <div class="sidebar-search-slot d-lg-none" id="sidebarSearchSlot"></div>
            <nav class="sidebar-nav" aria-label="Admin sections">
                <ul class="nav flex-column">
                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'index' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/">
                            <i class="fas fa-tachometer-alt"></i>
                            <span>Dashboard</span>
                        </a>
                    </li>

                    <li class="nav-section">Manage</li>

                    <?php if (($currentUser['role'] ?? '') === 'admin'): ?>
                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'partners' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/partners.php">
                            <i class="fas fa-store" aria-hidden="true"></i>
                            <span>Brand Submissions</span>
                        </a>
                    </li>
                    <?php endif; ?>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'coupons' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/coupons.php">
                            <i class="fas fa-ticket-alt"></i>
                            <span>Coupons</span>
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'bulk-import' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/bulk-import.php">
                            <i class="fas fa-file-import"></i>
                            <span>Bulk Import</span>
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'bulk-import-stores' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/bulk-import-stores.php">
                            <i class="fas fa-file-import"></i>
                            <span>Import Stores</span>
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'stores' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/stores.php">
                            <i class="fas fa-store"></i>
                            <span>Stores</span>
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'categories' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/categories.php">
                            <i class="fas fa-folder"></i>
                            <span>Categories</span>
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'deals' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/deals.php">
                            <i class="fas fa-fire"></i>
                            <span>Deals</span>
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'seasonal-offers' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/seasonal-offers.php">
                            <i class="fas fa-gift"></i>
                            <span>Seasonal Offers</span>
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'hero-slides' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/hero-slides.php">
                            <i class="fas fa-images"></i>
                            <span>Hero Slider</span>
                        </a>
                    </li>

                    <li class="nav-section">Communication</li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'subscribers' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/subscribers.php">
                            <i class="fas fa-users"></i>
                            <span>Subscribers</span>
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'messages' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/messages.php">
                            <i class="fas fa-envelope"></i>
                            <span>Messages</span>
                        </a>
                    </li>

                    <li class="nav-section">Settings</li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'search-console' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/search-console.php">
                            <i class="fab fa-google"></i>
                            <span>Search Console</span>
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link <?php echo $currentPage === 'settings' ? 'active' : ''; ?>" href="<?php echo SITE_URL; ?>/admin/settings.php">
                            <i class="fas fa-cog"></i>
                            <span>Settings</span>
                        </a>
                    </li>
                </ul>
                <p class="nav-empty" id="adminNavigationEmpty" role="status" hidden>No matching sections.</p>
            </nav>

            <div class="sidebar-footer">
                <a href="https://couponpush.com/" target="_blank" rel="noopener noreferrer" class="btn btn-outline-light btn-sm w-100">
                    <i class="fas fa-external-link-alt me-2"></i> View Site
                </a>
            </div>
        </aside>
        <button type="button" class="sidebar-backdrop" id="sidebarBackdrop" aria-label="Close navigation" tabindex="-1" hidden></button>

        <!-- Main Content -->
        <div class="admin-main">
            <!-- Top Bar -->
            <header class="admin-header">
                <button type="button" class="sidebar-toggle" id="sidebarToggle" aria-controls="adminSidebar" aria-expanded="true" aria-label="Collapse navigation">
                    <i class="fas fa-bars" aria-hidden="true"></i>
                </button>
                <span class="admin-location d-lg-none"><?php echo htmlspecialchars($pageTitle ?? 'Dashboard', ENT_QUOTES, 'UTF-8'); ?></span>

                <div class="header-search" role="search">
                    <i class="fas fa-search" aria-hidden="true"></i>
                    <label class="visually-hidden" for="adminNavigationSearch">Find an admin section</label>
                    <input type="search" id="adminNavigationSearch" placeholder="Find a section..." class="form-control" autocomplete="off" aria-controls="adminSidebar" aria-describedby="adminNavigationEmpty">
                    <kbd aria-hidden="true">/</kbd>
                </div>

                <div class="header-actions">
                    <div class="dropdown">
                        <button class="btn btn-link dropdown-toggle account-button" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Account menu">
                            <span class="avatar">
                                <i class="fas fa-user"></i>
                            </span>
                            <span class="d-none d-md-inline ms-2"><?php echo sanitize($currentUser['full_name'] ?? $currentUser['username']); ?></span>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            <li>
                                <a class="dropdown-item" href="<?php echo SITE_URL; ?>/admin/settings.php">
                                    <i class="fas fa-cog me-2" aria-hidden="true"></i> Settings
                                </a>
                            </li>
                            <li>
                                <hr class="dropdown-divider">
                            </li>
                            <li>
                                <a class="dropdown-item text-danger" href="<?php echo SITE_URL; ?>/admin/logout.php">
                                    <i class="fas fa-sign-out-alt me-2"></i> Logout
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </header>

            <!-- Page Content -->
            <main class="admin-content" id="adminContent" tabindex="-1">
                <?php echo displayFlash(); ?>
                <?php
                $missingAdminFiles = adminPageMissingFiles($currentPage, dirname(__DIR__, 2));
                if ($missingAdminFiles) {
                    http_response_code(503);
                    error_log('Admin dependency missing for ' . $currentPage . ': ' . implode(', ', $missingAdminFiles));
                    adminRenderPageError($missingAdminFiles);
                    require __DIR__ . '/admin-footer.php';
                    exit;
                }
                // Keep the shell usable if a section fails after authentication.
                $adminContentBufferLevel = ob_get_level();
                ob_start();
                set_exception_handler(function (Throwable $error) use ($adminContentBufferLevel) {
                    while (ob_get_level() > $adminContentBufferLevel) ob_end_clean();
                    http_response_code(500);
                    error_log('Admin section failed: ' . (string) $error);
                    adminRenderPageError();
                    require __DIR__ . '/admin-footer.php';
                });
                $adminPageErrorHandlerRegistered = true;
                ?>
