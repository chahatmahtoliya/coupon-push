-- Run once before deploying the festival admin/API changes. Safe to rerun.
-- Existing stores keep their standard template; no store or coupon is created.
DELIMITER $$
DROP PROCEDURE IF EXISTS couponpush_add_festival_column$$
CREATE PROCEDURE couponpush_add_festival_column(IN table_name_value VARCHAR(64), IN column_name_value VARCHAR(64), IN definition_value TEXT)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = table_name_value AND COLUMN_NAME = column_name_value) THEN
        SET @festival_ddl = CONCAT('ALTER TABLE `', table_name_value, '` ADD COLUMN `', column_name_value, '` ', definition_value);
        PREPARE festival_statement FROM @festival_ddl;
        EXECUTE festival_statement;
        DEALLOCATE PREPARE festival_statement;
    END IF;
END$$
CALL couponpush_add_festival_column('stores', 'page_template', 'VARCHAR(20) NOT NULL DEFAULT ''standard''')$$
CALL couponpush_add_festival_column('stores', 'banner_image', 'VARCHAR(500) DEFAULT NULL')$$
CALL couponpush_add_festival_column('stores', 'campaign_start_date', 'DATE DEFAULT NULL')$$
CALL couponpush_add_festival_column('stores', 'merchant_name', 'VARCHAR(100) DEFAULT NULL')$$
CALL couponpush_add_festival_column('stores', 'campaign_bank_offer', 'VARCHAR(255) DEFAULT NULL')$$
CALL couponpush_add_festival_column('stores', 'campaign_member_offer', 'VARCHAR(255) DEFAULT NULL')$$
CALL couponpush_add_festival_column('stores', 'campaign_source_url', 'VARCHAR(500) DEFAULT NULL')$$
CALL couponpush_add_festival_column('coupons', 'brand', 'VARCHAR(100) DEFAULT NULL')$$
CALL couponpush_add_festival_column('coupons', 'coupon_label', 'VARCHAR(255) DEFAULT NULL')$$
CALL couponpush_add_festival_column('coupons', 'includes_bank_offer', 'TINYINT(1) NOT NULL DEFAULT 0')$$
CALL couponpush_add_festival_column('coupons', 'source_url', 'VARCHAR(500) DEFAULT NULL')$$
CALL couponpush_add_festival_column('coupons', 'checked_at', 'DATE DEFAULT NULL')$$
CALL couponpush_add_festival_column('coupons', 'verification_method', 'VARCHAR(32) DEFAULT NULL')$$
DROP PROCEDURE couponpush_add_festival_column$$
DELIMITER ;
