<div class="mb-4">
    <h3 class="h6">Festival card details</h3>
    <?php foreach (['brand' => 'Product brand', 'coupon_label' => 'Coupon label (for example Extra 5% Prime coupon)', 'source_url' => 'Offer source URL', 'checked_at' => 'Source review date'] as $field => $label): ?>
        <div class="mb-3"><label for="<?php echo $field; ?>" class="form-label"><?php echo $label; ?></label><input class="form-control" name="<?php echo $field; ?>" id="<?php echo $field; ?>" type="<?php echo $field === 'checked_at' ? 'date' : ($field === 'source_url' ? 'url' : 'text'); ?>" value="<?php echo sanitize($coupon[$field] ?? ''); ?>"></div>
    <?php endforeach; ?>
    <div class="mb-3"><label for="verification_method" class="form-label">Offer verification</label><select name="verification_method" id="verification_method" class="form-select"><option value="">Unspecified</option><option value="merchant_advertised" <?php echo ($coupon['verification_method'] ?? '') === 'merchant_advertised' ? 'selected' : ''; ?>>Merchant advertised</option><option value="checkout_tested" <?php echo ($coupon['verification_method'] ?? '') === 'checkout_tested' ? 'selected' : ''; ?>>Checkout tested</option></select></div>
    <div class="form-check"><input class="form-check-input" type="checkbox" name="includes_bank_offer" value="1" id="includes_bank_offer" <?php echo !empty($coupon['includes_bank_offer']) ? 'checked' : ''; ?>><label class="form-check-label" for="includes_bank_offer">Displayed price already includes a bank offer</label></div>
</div>
