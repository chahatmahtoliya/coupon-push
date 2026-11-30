<?php
if (isset($adminContentBufferLevel) && ob_get_level() > $adminContentBufferLevel) ob_end_flush();
if (!empty($adminPageErrorHandlerRegistered)) restore_exception_handler();
?>
            </main>
        </div>
    </div>
    
    <!-- Bootstrap JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    
    <!-- Admin JS -->
    <script src="<?php echo ASSETS_URL; ?>js/admin.js?v=<?php echo adminAssetVersion(dirname(__DIR__, 2) . '/assets/js/admin.js'); ?>"></script>
    
    <?php if (isset($extraJS)) echo $extraJS; ?>
</body>
</html>
