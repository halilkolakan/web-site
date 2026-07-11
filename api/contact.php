<?php
declare(strict_types=1);

require __DIR__ . '/../includes/bootstrap.php';

const CONTACT_RECIPIENT = 'contact@lamodesabrina.fr';
const CONTACT_SENDER_DOMAIN = 'lamodesabrina.fr';
const CONTACT_RATE_LIMIT = 5;
const CONTACT_RATE_WINDOW_SECONDS = 15 * 60;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method_not_allowed'], 405);
}

$input = json_input();

if (!empty($input['website'])) {
    json_response(['ok' => true]);
}

$now = time();
$_SESSION['contact_attempts'] = array_values(array_filter(
    $_SESSION['contact_attempts'] ?? [],
    fn($timestamp) => $timestamp > $now - CONTACT_RATE_WINDOW_SECONDS
));

if (count($_SESSION['contact_attempts']) >= CONTACT_RATE_LIMIT) {
    json_response(['error' => 'rate_limited'], 429);
}

$stripNewlines = fn(string $value): string => trim(str_replace(["\r", "\n"], ' ', $value));

$name = $stripNewlines((string)($input['name'] ?? ''));
$email = $stripNewlines((string)($input['email'] ?? ''));
$phone = $stripNewlines((string)($input['phone'] ?? ''));
$message = trim((string)($input['message'] ?? ''));
$language = in_array($input['language'] ?? '', ['fr', 'en', 'pt'], true) ? $input['language'] : 'fr';

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(['error' => 'invalid_payload'], 422);
}

if (mb_strlen($name) > 200 || mb_strlen($phone) > 50 || mb_strlen($message) > 5000) {
    json_response(['error' => 'invalid_payload'], 422);
}

$subject = '=?UTF-8?B?' . base64_encode('Nouveau message - La Mode Sabrina') . '?=';
$body = "Nom : {$name}\n"
    . "Email : {$email}\n"
    . "Téléphone : " . ($phone !== '' ? $phone : '-') . "\n"
    . "Langue : {$language}\n\n"
    . "Message :\n{$message}\n";

$headers = "From: La Mode Sabrina <no-reply@" . CONTACT_SENDER_DOMAIN . ">\r\n"
    . "Reply-To: {$email}\r\n"
    . "Content-Type: text/plain; charset=UTF-8\r\n";

$_SESSION['contact_attempts'][] = $now;

$sent = @mail(CONTACT_RECIPIENT, $subject, $body, $headers);

if (!$sent) {
    json_response(['error' => 'mail_failed'], 502);
}

json_response(['ok' => true]);
