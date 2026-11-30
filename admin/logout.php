<?php
/**
 * Admin Logout
 */

require_once dirname(__DIR__) . '/includes/functions.php';

// Clear session data and the session cookie, then destroy the session.
$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires' => time() - 42000,
        'path' => $params['path'],
        'domain' => $params['domain'],
        'secure' => $params['secure'],
        'httponly' => $params['httponly'],
        'samesite' => $params['samesite'] ?? 'Lax',
    ]);
}
session_destroy();

// Redirect to login
header('Location: ' . SITE_URL . '/admin/login.php');
exit;
