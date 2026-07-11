<?php
declare(strict_types=1);

require __DIR__ . '/../includes/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = $method === 'POST' ? json_input() : [];
$action = $method === 'GET' ? ($_GET['action'] ?? 'status') : (string)($input['action'] ?? '');

if ($method === 'GET' && $action === 'status') {
    json_response([
        'authenticated' => is_authenticated(),
        'csrfToken' => issue_csrf_token(),
    ]);
}

if ($method !== 'POST') {
    json_response(['error' => 'method_not_allowed'], 405);
}

if ($action === 'ping') {
    if (is_authenticated()) {
        refresh_session();
    }
    json_response(['authenticated' => is_authenticated()]);
}

if ($action === 'login') {
    if (is_login_locked()) {
        json_response(['error' => 'locked'], 429);
    }

    $username = trim((string)($input['username'] ?? ''));
    $password = (string)($input['password'] ?? '');
    $credentials = current_credentials();

    if ($username === '' || $password === '' || $username !== $credentials['username'] || !password_verify($password, $credentials['passwordHash'])) {
        register_failed_login();
        json_response(['error' => 'invalid_credentials'], 401);
    }

    reset_login_attempts();
    session_regenerate_id(true);
    $_SESSION['admin_logged_in'] = true;
    refresh_session();

    json_response(['ok' => true, 'csrfToken' => issue_csrf_token()]);
}

if ($action === 'logout') {
    session_unset();
    session_destroy();
    json_response(['ok' => true]);
}

if ($action === 'change-password') {
    require_auth();
    require_csrf();

    $currentPassword = (string)($input['currentPassword'] ?? '');
    $newPassword = (string)($input['newPassword'] ?? '');
    $credentials = current_credentials();

    if (!password_verify($currentPassword, $credentials['passwordHash'])) {
        json_response(['error' => 'invalid_current_password'], 401);
    }

    $strongPasswordPattern = '/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{10,}$/u';
    if (!preg_match($strongPasswordPattern, $newPassword)) {
        json_response(['error' => 'weak_password'], 422);
    }

    $credentials['passwordHash'] = password_hash($newPassword, PASSWORD_BCRYPT);
    write_json_file(CREDENTIALS_FILE, $credentials);

    json_response(['ok' => true]);
}

json_response(['error' => 'unknown_action'], 400);
