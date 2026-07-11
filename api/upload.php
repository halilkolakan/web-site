<?php
declare(strict_types=1);

require __DIR__ . '/../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method_not_allowed'], 405);
}

require_auth();
require_csrf();

if (empty($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    json_response(['error' => 'upload_failed'], 422);
}

$file = $_FILES['image'];
$maxBytes = 5 * 1024 * 1024;

if ($file['size'] > $maxBytes) {
    json_response(['error' => 'file_too_large'], 422);
}

$allowedMimes = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
];

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);

if (!isset($allowedMimes[$mime])) {
    json_response(['error' => 'unsupported_type'], 422);
}

$extension = $allowedMimes[$mime];
$filename = bin2hex(random_bytes(8)) . '.' . $extension;
$destination = UPLOAD_DIR . '/' . $filename;

if (!move_uploaded_file($file['tmp_name'], $destination)) {
    json_response(['error' => 'save_failed'], 500);
}

json_response(['ok' => true, 'path' => 'img/uploads/' . $filename]);
