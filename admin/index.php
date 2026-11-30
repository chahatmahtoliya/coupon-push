<?php
/**
 * Admin Dashboard
 */

$pageTitle = 'Dashboard';
require_once 'includes/admin-header.php';

// Get statistics
$stats = [
    'coupons' => db()->count('coupons', 'status = 1'),
    'stores' => db()->count('stores', 'status = 1'),
    'categories' => db()->count('categories', 'status = 1'),
    'subscribers' => db()->count('subscribers', 'status = 1'),
    'clicks_today' => db()->count('click_tracking', 'DATE(clicked_at) = CURDATE()'),
    'messages_unread' => db()->count('contact_messages', 'is_read = 0')
];

// Get recent coupons
$recentCoupons = db()->fetchAll("
    SELECT c.*, s.name as store_name
    FROM coupons c
    LEFT JOIN stores s ON c.store_id = s.id
    ORDER BY c.created_at DESC
    LIMIT 5
");

// Get recent clicks
$recentClicks = db()->fetchAll("
    SELECT ct.*, c.title as coupon_title, s.name as store_name
    FROM click_tracking ct
    LEFT JOIN coupons c ON ct.coupon_id = c.id
    LEFT JOIN stores s ON ct.store_id = s.id
    ORDER BY ct.clicked_at DESC
    LIMIT 10
");

// Get expiring coupons
$expiringCoupons = db()->fetchAll("
    SELECT c.*, s.name as store_name
    FROM coupons c
    LEFT JOIN stores s ON c.store_id = s.id
    WHERE c.expiry_date IS NOT NULL 
    AND c.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
    AND c.status = 1
    ORDER BY c.expiry_date ASC
    LIMIT 5
");
?>

<?php
$dashboardMetrics = [
    ['label'=>'Active coupons','value'=>$stats['coupons'],'icon'=>'fa-ticket-alt','url'=>SITE_URL.'/admin/coupons.php','action'=>'Manage coupons'],
    ['label'=>'Active stores','value'=>$stats['stores'],'icon'=>'fa-store','url'=>SITE_URL.'/admin/stores.php','action'=>'Manage stores'],
    ['label'=>'Clicks today','value'=>$stats['clicks_today'],'icon'=>'fa-arrow-pointer','url'=>'#dashboardActivity','action'=>'See recent activity'],
    ['label'=>'Subscribers','value'=>$stats['subscribers'],'icon'=>'fa-users','url'=>SITE_URL.'/admin/subscribers.php','action'=>'View subscribers'],
    ['label'=>'Categories','value'=>$stats['categories'],'icon'=>'fa-layer-group','url'=>SITE_URL.'/admin/categories.php','action'=>'Manage categories'],
    ['label'=>'Unread messages','value'=>$stats['messages_unread'],'icon'=>'fa-envelope','url'=>SITE_URL.'/admin/messages.php','action'=>'Open inbox'],
];
?>
<div class="dashboard-page">
    <header class="dashboard-intro">
        <div>
            <div class="dashboard-heading"><h1 class="page-title">Dashboard</h1><span class="dashboard-date"><i class="far fa-calendar" aria-hidden="true"></i><?php echo date('d M Y'); ?></span></div>
            <p class="page-subtitle">Manage your catalog, review offers and keep everything up to date.</p>
        </div>
        <div class="dashboard-actions">
            <a href="<?php echo SITE_URL; ?>/admin/bulk-import.php" class="btn btn-outline-secondary"><i class="fas fa-arrow-up-from-bracket" aria-hidden="true"></i> Import CSV</a>
            <a href="<?php echo SITE_URL; ?>/admin/coupons.php?action=add" class="btn btn-primary"><i class="fas fa-plus" aria-hidden="true"></i> Add coupon</a>
        </div>
    </header>

    <section class="dashboard-summary" aria-label="Catalog overview">
        <?php foreach ($dashboardMetrics as $metric): ?>
        <a class="dashboard-stat<?php echo $metric['label']==='Unread messages' && $metric['value']>0 ? ' is-attention' : ''; ?>" href="<?php echo sanitize($metric['url']); ?>">
            <span class="dashboard-stat-label"><i class="fas <?php echo $metric['icon']; ?>" aria-hidden="true"></i><?php echo $metric['label']; ?></span>
            <strong class="dashboard-stat-value"><?php echo number_format($metric['value']); ?></strong>
            <span class="dashboard-stat-link"><?php echo $metric['action']; ?><i class="fas fa-arrow-right" aria-hidden="true"></i></span>
        </a>
        <?php endforeach; ?>
    </section>

    <div class="dashboard-columns">
        <div class="dashboard-main-stack">
            <section class="dashboard-panel" aria-labelledby="dashboardRecentTitle">
                <header class="dashboard-panel-head">
                    <div><h2 id="dashboardRecentTitle">Recent coupons</h2><p>The latest additions to your catalog.</p></div>
                    <a class="dashboard-text-link" href="<?php echo SITE_URL; ?>/admin/coupons.php">View all<i class="fas fa-arrow-right" aria-hidden="true"></i></a>
                </header>
                <?php if (!$recentCoupons): ?>
                <div class="dashboard-empty"><i class="fas fa-ticket-alt" aria-hidden="true"></i><strong>Your next offer starts here</strong><p>Add your first coupon or import your existing catalog from a CSV.</p><a class="dashboard-text-link" href="<?php echo SITE_URL; ?>/admin/coupons.php?action=add">Add a coupon<i class="fas fa-arrow-right" aria-hidden="true"></i></a></div>
                <?php else: ?>
                <div class="table-responsive">
                    <table class="table table-hover" aria-label="Five most recent coupons">
                        <thead><tr><th scope="col">Coupon</th><th scope="col">Code</th><th scope="col">Status</th><th scope="col"><span class="visually-hidden">Edit</span></th></tr></thead>
                        <tbody>
                        <?php foreach ($recentCoupons as $coupon): ?>
                            <tr>
                                <td><div class="dashboard-offer-cell"><span class="dashboard-offer-icon"><i class="fas fa-ticket-alt" aria-hidden="true"></i></span><div class="dashboard-offer-copy"><a class="dashboard-offer-title" href="<?php echo SITE_URL; ?>/admin/coupons.php?action=edit&amp;id=<?php echo (int)$coupon['id']; ?>" title="<?php echo sanitize($coupon['title']); ?>"><?php echo sanitize($coupon['title']); ?></a><span class="dashboard-offer-store"><?php echo sanitize($coupon['store_name'] ?? 'Store not available'); ?></span></div></div></td>
                                <td><?php if (!empty($coupon['code'])): ?><code class="dashboard-code"><?php echo sanitize($coupon['code']); ?></code><?php else: ?><span class="dashboard-no-code">No code</span><?php endif; ?></td>
                                <td><span class="dashboard-status<?php echo $coupon['status'] ? ' is-active' : ''; ?>"><?php echo $coupon['status'] ? 'Active' : 'Inactive'; ?></span></td>
                                <td><a class="dashboard-edit" href="<?php echo SITE_URL; ?>/admin/coupons.php?action=edit&amp;id=<?php echo (int)$coupon['id']; ?>" aria-label="Edit <?php echo sanitize($coupon['title']); ?>"><i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a></td>
                            </tr>
                        <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
                <footer class="dashboard-panel-foot"><span>Latest <?php echo count($recentCoupons); ?> catalog entries</span><span>Sorted by date added</span></footer>
                <?php endif; ?>
            </section>

            <section class="dashboard-panel" id="dashboardActivity" aria-labelledby="dashboardActivityTitle">
                <header class="dashboard-panel-head"><div><h2 id="dashboardActivityTitle">Recent activity</h2><p>Latest recorded coupon, store and deal clicks.</p></div><span class="dashboard-period">Click log</span></header>
                <?php if (!$recentClicks): ?>
                <div class="dashboard-empty"><i class="fas fa-arrow-pointer" aria-hidden="true"></i><strong>No clicks recorded yet</strong><p>Tracked interactions will appear here as visitors explore your offers.</p></div>
                <?php else: ?>
                <ol class="dashboard-activity">
                    <?php foreach ($recentClicks as $click):
                        $activityName = $click['coupon_title'] ?: ($click['store_name'] ?: 'Recorded interaction');
                        $activityType = !empty($click['coupon_id']) ? 'Coupon click' : (!empty($click['store_id']) ? 'Store click' : (!empty($click['deal_id']) ? 'Deal click' : 'Recorded click'));
                        $activityUrl = !empty($click['coupon_id']) && !empty($click['coupon_title']) ? SITE_URL.'/admin/coupons.php?action=edit&id='.(int)$click['coupon_id'] : (!empty($click['store_id']) && !empty($click['store_name']) ? SITE_URL.'/admin/stores.php?action=edit&id='.(int)$click['store_id'] : '');
                        $activityTime = !empty($click['clicked_at']) ? strtotime($click['clicked_at']) : false;
                    ?>
                    <li><span class="dashboard-activity-icon"><i class="fas fa-arrow-pointer" aria-hidden="true"></i></span><div class="dashboard-activity-copy"><strong><?php if ($activityUrl): ?><a href="<?php echo sanitize($activityUrl); ?>"><?php echo sanitize($activityName); ?></a><?php else: ?><?php echo sanitize($activityName); ?><?php endif; ?></strong><span><?php echo $activityType; ?></span></div><?php if ($activityTime !== false): ?><time datetime="<?php echo date('Y-m-d\TH:i:s', $activityTime); ?>"><?php echo date('d M, H:i', $activityTime); ?></time><?php endif; ?></li>
                    <?php endforeach; ?>
                </ol>
                <footer class="dashboard-panel-foot"><span>Latest <?php echo count($recentClicks); ?> recorded clicks</span><span>Recorded timestamps</span></footer>
                <?php endif; ?>
            </section>
        </div>

        <aside class="dashboard-side-stack" aria-label="Catalog maintenance">
            <section class="dashboard-panel" aria-labelledby="dashboardExpiryTitle">
                <header class="dashboard-panel-head"><div><h2 id="dashboardExpiryTitle">Expiring soon</h2><p>Offers to check before they end.</p></div><span class="dashboard-period">Next 7 days</span></header>
                <?php if (!$expiringCoupons): ?>
                <div class="dashboard-empty"><i class="far fa-circle-check" aria-hidden="true"></i><strong>Nothing expiring this week</strong><p>No active coupons are scheduled to expire in the next seven days.</p></div>
                <?php else: ?>
                <ul class="dashboard-expiry-list">
                    <?php foreach ($expiringCoupons as $coupon): $days=(int)daysUntilExpiry($coupon['expiry_date']); ?>
                    <li><a class="dashboard-expiry-item" href="<?php echo SITE_URL; ?>/admin/coupons.php?action=edit&amp;id=<?php echo (int)$coupon['id']; ?>"><span class="dashboard-offer-copy"><span class="dashboard-offer-title"><?php echo sanitize($coupon['title']); ?></span><span class="dashboard-offer-store"><?php echo sanitize($coupon['store_name'] ?? 'Store not available'); ?></span></span><span class="dashboard-expiry-badge<?php echo $days<=2 ? ' is-urgent' : ''; ?>"><?php echo $days===0 ? 'Today' : ($days===1 ? 'Tomorrow' : 'In '.$days.' days'); ?></span></a></li>
                    <?php endforeach; ?>
                </ul>
                <footer class="dashboard-panel-foot"><span>Next <?php echo count($expiringCoupons); ?> expiring offers</span><a class="dashboard-text-link" href="<?php echo SITE_URL; ?>/admin/coupons.php">Manage<i class="fas fa-arrow-right" aria-hidden="true"></i></a></footer>
                <?php endif; ?>
            </section>

            <section class="dashboard-panel" aria-labelledby="dashboardToolsTitle">
                <header class="dashboard-panel-head"><div><h2 id="dashboardToolsTitle">Catalog tools</h2><p>A shortcut to your next task.</p></div></header>
                <ul class="dashboard-tools">
                    <li><a class="dashboard-tool" href="<?php echo SITE_URL; ?>/admin/stores.php?action=add"><i class="fas fa-store" aria-hidden="true"></i><span><strong>Add a store</strong><small>Create a new merchant listing</small></span><i class="fas fa-chevron-right" aria-hidden="true"></i></a></li>
                    <li><a class="dashboard-tool" href="<?php echo SITE_URL; ?>/admin/categories.php?action=add"><i class="fas fa-layer-group" aria-hidden="true"></i><span><strong>Add a category</strong><small>Organize your catalog</small></span><i class="fas fa-chevron-right" aria-hidden="true"></i></a></li>
                    <li><a class="dashboard-tool" href="<?php echo SITE_URL; ?>/admin/deals.php?action=add"><i class="fas fa-tag" aria-hidden="true"></i><span><strong>Add a deal</strong><small>List a product or store offer</small></span><i class="fas fa-chevron-right" aria-hidden="true"></i></a></li>
                </ul>
            </section>

            <section class="dashboard-panel dashboard-inbox-panel" aria-label="Message inbox">
                <div class="dashboard-inbox"><i class="far fa-envelope" aria-hidden="true"></i><div><strong><?php echo $stats['messages_unread'] ? number_format($stats['messages_unread']).' unread '.($stats['messages_unread']==1 ? 'message' : 'messages') : 'Your inbox is up to date'; ?></strong><p><?php echo $stats['messages_unread'] ? 'Review your latest customer messages.' : 'No unread customer messages.'; ?></p></div><a href="<?php echo SITE_URL; ?>/admin/messages.php" aria-label="Open message inbox"><i class="fas fa-arrow-right" aria-hidden="true"></i></a></div>
            </section>
        </aside>
    </div>
</div>

<?php require_once 'includes/admin-footer.php'; ?>
