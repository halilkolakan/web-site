<?php
declare(strict_types=1);

require __DIR__ . '/../includes/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    json_response(read_json_file(PRODUCTS_FILE, default_products()));
}

if ($method === 'POST' || $method === 'PUT') {
    require_auth();
    require_csrf();

    $input = json_input();

    if (($input['action'] ?? '') === 'reset') {
        write_json_file(PRODUCTS_FILE, default_products());
        json_response(['ok' => true, 'catalog' => default_products()]);
    }

    $categoryKey = trim((string)($input['categoryKey'] ?? ''));
    $image = trim((string)($input['image'] ?? ''));
    $translations = is_array($input['translations'] ?? null) ? $input['translations'] : [];

    if ($categoryKey === '' || $image === '' || empty($translations['fr'])) {
        json_response(['error' => 'invalid_payload'], 422);
    }

    $catalog = read_json_file(PRODUCTS_FILE, default_products());

    $requestedId = isset($input['id']) ? (int)$input['id'] : 0;
    $allIds = [0];
    foreach (CATALOG_LANGS as $lang) {
        foreach ($catalog[$lang] ?? [] as $item) {
            $allIds[] = (int)($item['id'] ?? 0);
        }
    }
    $nextId = $requestedId > 0 ? $requestedId : (max($allIds) + 1);

    foreach (CATALOG_LANGS as $lang) {
        $langInput = is_array($translations[$lang] ?? null) ? $translations[$lang] : [];
        $frInput = is_array($translations['fr']) ? $translations['fr'] : [];

        $name = trim((string)($langInput['name'] ?? ($frInput['name'] ?? '')));
        $description = trim((string)($langInput['description'] ?? ($frInput['description'] ?? '')));

        if ($name === '' || $description === '') {
            json_response(['error' => 'missing_fields', 'lang' => $lang], 422);
        }

        $product = [
            'id' => $nextId,
            'name' => $name,
            'description' => $description,
            'category' => category_label($categoryKey, $lang),
            'categoryKey' => $categoryKey,
            'image' => $image,
        ];

        $list = $catalog[$lang] ?? [];
        $existingIndex = null;
        foreach ($list as $index => $item) {
            if ((int)($item['id'] ?? 0) === $nextId) {
                $existingIndex = $index;
                break;
            }
        }

        if ($existingIndex !== null) {
            $list[$existingIndex] = $product;
        } else {
            array_unshift($list, $product);
        }

        $catalog[$lang] = $list;
    }

    write_json_file(PRODUCTS_FILE, $catalog);
    json_response(['ok' => true, 'catalog' => $catalog]);
}

if ($method === 'DELETE') {
    require_auth();
    require_csrf();

    $input = json_input();
    $id = isset($input['id']) ? (int)$input['id'] : 0;

    if ($id <= 0) {
        json_response(['error' => 'invalid_id'], 422);
    }

    $catalog = read_json_file(PRODUCTS_FILE, default_products());
    foreach (CATALOG_LANGS as $lang) {
        $catalog[$lang] = array_values(array_filter($catalog[$lang] ?? [], function ($item) use ($id) {
            return (int)($item['id'] ?? 0) !== $id;
        }));
    }

    write_json_file(PRODUCTS_FILE, $catalog);
    json_response(['ok' => true, 'catalog' => $catalog]);
}

json_response(['error' => 'method_not_allowed'], 405);
