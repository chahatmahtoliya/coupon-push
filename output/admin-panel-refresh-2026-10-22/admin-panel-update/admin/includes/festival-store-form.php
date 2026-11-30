<div class="mb-4">
    <h3 class="h6">Store page design</h3>
    <label for="page_template" class="form-label">Page template</label>
    <select name="page_template" id="page_template" class="form-select">
        <option value="standard" <?php echo ($store['page_template'] ?? 'standard') === 'standard' ? 'selected' : ''; ?>>Standard store</option>
        <option value="festival" <?php echo ($store['page_template'] ?? '') === 'festival' ? 'selected' : ''; ?>>Festival — banner, product cards and collections</option>
    </select>
    <p class="form-text">Festival pages use the same design as the Great Indian Festival page. Upload deals and coupon codes through Bulk Import Coupons.</p>
    <?php foreach (['merchant_name' => 'Merchant button name (for example Amazon)', 'banner_image' => 'Campaign banner URL or image path', 'campaign_start_date' => 'Main festival start date', 'campaign_bank_offer' => 'Bank offer headline', 'campaign_member_offer' => 'Membership offer headline', 'campaign_source_url' => 'Campaign announcement URL'] as $field => $label): ?>
        <div class="mt-3"><label for="<?php echo $field; ?>" class="form-label"><?php echo $label; ?></label><input class="form-control" id="<?php echo $field; ?>" name="<?php echo $field; ?>" type="<?php echo $field === 'campaign_start_date' ? 'date' : ($field === 'campaign_source_url' ? 'url' : 'text'); ?>" value="<?php echo sanitize($store[$field] ?? ''); ?>"></div>
    <?php endforeach; ?>
</div>
