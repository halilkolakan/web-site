<?php
declare(strict_types=1);

require __DIR__ . '/../includes/bootstrap.php';

const CATEGORY_KEY_PATTERN = '/^[a-z][a-z0-9-]{1,29}$/';

function normalized_category_labels(array $input): array
{
    return [
        'fr' => trim((string)($input['fr'] ?? '')),
        'en' => trim((string)($input['en'] ?? '')),
        'pt' => trim((string)($input['pt'] ?? '')),
    ];
}

function labels_are_valid(array $labels): bool
{
    return $labels['fr'] !== '' && $labels['en'] !== '' && $labels['pt'] !== '';
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    json_response(read_json_file(CATEGORIES_FILE, default_categories()));
}

if ($method === 'POST') {
    require_auth();
    require_csrf();

    $input = json_input();
    $key = strtolower(trim((string)($input['key'] ?? '')));
    $labels = normalized_category_labels(is_array($input['labels'] ?? null) ? $input['labels'] : []);

    if (!preg_match(CATEGORY_KEY_PATTERN, $key) || !labels_are_valid($labels)) {
        json_response(['error' => 'invalid_payload'], 422);
    }

    $categories = read_json_file(CATEGORIES_FILE, default_categories());

    foreach ($categories as $category) {
        if (($category['key'] ?? '') === $key) {
            json_response(['error' => 'duplicate_key'], 409);
        }
    }

    $categories[] = ['key' => $key, 'labels' => $labels];
    write_json_file(CATEGORIES_FILE, $categories);
    json_response(['ok' => true, 'categories' => $categories]);
}

if ($method === 'PUT') {
    require_auth();
    require_csrf();

    $input = json_input();
    $key = (string)($input['key'] ?? '');
    $labels = normalized_category_labels(is_array($input['labels'] ?? null) ? $input['labels'] : []);

    if (!labels_are_valid($labels)) {
        json_response(['error' => 'invalid_payload'], 422);
    }

    $categories = read_json_file(CATEGORIES_FILE, default_categories());
    $found = false;

    foreach ($categories as $index => $category) {
        if (($category['key'] ?? '') === $key) {
            $categories[$index]['labels'] = $labels;
            $found = true;
            break;
        }
    }

    if (!$found) {
        json_response(['error' => 'not_found'], 404);
    }

    write_json_file(CATEGORIES_FILE, $categories);
    json_response(['ok' => true, 'categories' => $categories]);
}

if ($method === 'DELETE') {
    require_auth();
    require_csrf();

    $input = json_input();
    $key = (string)($input['key'] ?? '');

    $categories = read_json_file(CATEGORIES_FILE, default_categories());

    if (count($categories) <= 1) {
        json_response(['error' => 'last_category'], 409);
    }

    $products = read_json_file(PRODUCTS_FILE, default_products());
    foreach (CATALOG_LANGS as $lang) {
        foreach ($products[$lang] ?? [] as $item) {
            if (($item['categoryKey'] ?? '') === $key) {
                json_response(['error' => 'category_in_use'], 409);
            }
        }
    }

    $filtered = array_values(array_filter($categories, fn($category) => ($category['key'] ?? '') !== $key));

    if (count($filtered) === count($categories)) {
        json_response(['error' => 'not_found'], 404);
    }

    write_json_file(CATEGORIES_FILE, $filtered);
    json_response(['ok' => true, 'categories' => $filtered]);
}

json_response(['error' => 'method_not_allowed'], 405);
