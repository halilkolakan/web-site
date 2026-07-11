<?php
declare(strict_types=1);

const APP_ROOT = __DIR__ . '/..';
const DATA_DIR = APP_ROOT . '/data';
const PRODUCTS_FILE = DATA_DIR . '/products.json';
const CATEGORIES_FILE = DATA_DIR . '/categories.json';
const CREDENTIALS_FILE = DATA_DIR . '/admin-credentials.json';
const UPLOAD_DIR = APP_ROOT . '/img/uploads';
const CATALOG_LANGS = ['fr', 'en', 'pt'];

const DEFAULT_ADMIN_USERNAME = 'admin';
const INITIAL_PASSWORD_NOTICE_FILE = DATA_DIR . '/INITIAL_ADMIN_PASSWORD.txt';

function generate_secure_password(): string
{
    $lower = 'abcdefghijkmnopqrstuvwxyz';
    $upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    $digits = '23456789';
    $symbols = '!@#$%^&*-_+=';
    $all = $lower . $upper . $digits . $symbols;

    $password = $lower[random_int(0, strlen($lower) - 1)]
        . $upper[random_int(0, strlen($upper) - 1)]
        . $digits[random_int(0, strlen($digits) - 1)]
        . $symbols[random_int(0, strlen($symbols) - 1)];

    for ($i = 0; $i < 12; $i++) {
        $password .= $all[random_int(0, strlen($all) - 1)];
    }

    return str_shuffle($password);
}

const SESSION_TIMEOUT_SECONDS = 30 * 60;
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_SECONDS = 60;

function default_categories(): array
{
    return [
        ['key' => 'women', 'labels' => ['fr' => 'Femmes', 'en' => 'Women', 'pt' => 'Mulheres']],
        ['key' => 'men', 'labels' => ['fr' => 'Hommes', 'en' => 'Men', 'pt' => 'Homens']],
        ['key' => 'kids', 'labels' => ['fr' => 'Enfants', 'en' => 'Kids', 'pt' => 'Crianças']],
        ['key' => 'shoes', 'labels' => ['fr' => 'Chaussures', 'en' => 'Shoes', 'pt' => 'Sapatos']],
        ['key' => 'bags', 'labels' => ['fr' => 'Sacs', 'en' => 'Bags', 'pt' => 'Bolsas']],
    ];
}

function category_label(string $categoryKey, string $lang): string
{
    $categories = read_json_file(CATEGORIES_FILE, default_categories());

    foreach ($categories as $category) {
        if (($category['key'] ?? '') === $categoryKey) {
            return $category['labels'][$lang] ?? $categoryKey;
        }
    }

    return $categoryKey;
}

function configure_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Strict',
    ]);

    session_start();
}

function json_response($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function read_json_file(string $path, $fallback = [])
{
    if (!file_exists($path)) {
        return $fallback;
    }

    $handle = fopen($path, 'r');
    if ($handle === false) {
        return $fallback;
    }

    flock($handle, LOCK_SH);
    $contents = stream_get_contents($handle);
    flock($handle, LOCK_UN);
    fclose($handle);

    $decoded = json_decode((string)$contents, true);
    return is_array($decoded) ? $decoded : $fallback;
}

function write_json_file(string $path, $data): void
{
    $handle = fopen($path, 'c+');
    if ($handle === false) {
        throw new RuntimeException('Unable to open file for writing: ' . $path);
    }

    flock($handle, LOCK_EX);
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
}

function default_products(): array
{
    return [
        'fr' => [
            ['id' => 1, 'name' => 'Robe Sirène Fuchsia Emperlée', 'description' => 'Robe de soirée bustier en fuchsia intense, bodice orné de perles fines et ceinture strassée qui souligne la taille. Une silhouette sirène élégante pour vos événements les plus raffinés.', 'category' => 'Femmes', 'categoryKey' => 'women', 'image' => 'img/foto-3.jpeg'],
            ['id' => 2, 'name' => 'Robe Asymétrique Nœud Fuchsia', 'description' => 'Robe de soirée fuchsia à bodice pailleté et large pan de satin drapé sur l’épaule, noué avec élégance. Une pièce spectaculaire pensée pour les galas et cérémonies.', 'category' => 'Femmes', 'categoryKey' => 'women', 'image' => 'img/foto-7.jpeg'],
            ['id' => 3, 'name' => 'Robe de Gala Fuchsia Drapée', 'description' => 'Robe une épaule en fuchsia scintillant, nœud satiné XXL et jeu de drapés qui accompagnent chaque mouvement. Une allure de tapis rouge pour les soirées d’exception.', 'category' => 'Femmes', 'categoryKey' => 'women', 'image' => 'img/foto-9.jpeg'],
            ['id' => 4, 'name' => 'Costume Trois-Pièces Bordeaux', 'description' => 'Costume trois pièces bordeaux à revers satinés noirs, gilet assorti et nœud papillon. Une allure de gentleman impeccable pour mariages, galas et grandes occasions.', 'category' => 'Hommes', 'categoryKey' => 'men', 'image' => 'img/foto-5.jpeg'],
            ['id' => 5, 'name' => 'Ensemble Escarpins & Sac Blanc Chic', 'description' => 'Escarpins pointus blancs et sac assorti à anse ornée d’un foulard imprimé léopard. Un duo lumineux qui complète toutes vos tenues avec élégance.', 'category' => 'Chaussures', 'categoryKey' => 'shoes', 'image' => 'img/foto-1.jpeg'],
            ['id' => 6, 'name' => 'Ensemble Escarpins & Sac Léopard', 'description' => 'Escarpins slingback et sac à main assortis, tous deux parés d’un imprimé léopard rehaussé de cuir noir. Un accord audacieux pour une silhouette affirmée.', 'category' => 'Chaussures', 'categoryKey' => 'shoes', 'image' => 'img/foto-2.jpeg'],
            ['id' => 7, 'name' => 'Ensemble Sandales & Pochette Fleurie', 'description' => 'Sandales à talon et pochette assortie à imprimé fleuri délicat, pour une touche romantique et estivale à twist raffiné.', 'category' => 'Chaussures', 'categoryKey' => 'shoes', 'image' => 'img/foto-11.jpeg'],
        ],
        'en' => [
            ['id' => 1, 'name' => 'Beaded Fuchsia Mermaid Gown', 'description' => 'Strapless fuchsia evening gown with a delicately beaded bodice and a rhinestone waist belt. A refined mermaid silhouette designed for your most elegant occasions.', 'category' => 'Women', 'categoryKey' => 'women', 'image' => 'img/foto-3.jpeg'],
            ['id' => 2, 'name' => 'Fuchsia Asymmetric Bow Gown', 'description' => 'Fuchsia evening gown with a sequined bodice and a dramatic draped satin fold tied elegantly at the shoulder. A statement piece made for galas and ceremonies.', 'category' => 'Women', 'categoryKey' => 'women', 'image' => 'img/foto-7.jpeg'],
            ['id' => 3, 'name' => 'Draped Fuchsia Gala Gown', 'description' => 'One-shoulder shimmering fuchsia gown with an oversized satin bow and graceful draping that moves with you. Red-carpet glamour for exceptional evenings.', 'category' => 'Women', 'categoryKey' => 'women', 'image' => 'img/foto-9.jpeg'],
            ['id' => 4, 'name' => 'Burgundy Three-Piece Suit', 'description' => 'Burgundy three-piece suit with black satin lapels, matching waistcoat and bow tie. An impeccably tailored look for weddings, galas and black-tie occasions.', 'category' => 'Men', 'categoryKey' => 'men', 'image' => 'img/foto-5.jpeg'],
            ['id' => 5, 'name' => 'White Heels & Bag Duo', 'description' => 'Pointed white pumps paired with a matching handbag, its handle wrapped in a leopard-print scarf. A luminous duo that elevates any outfit.', 'category' => 'Shoes', 'categoryKey' => 'shoes', 'image' => 'img/foto-1.jpeg'],
            ['id' => 6, 'name' => 'Leopard Print Heels & Bag Set', 'description' => 'Matching slingback heels and handbag in bold leopard print, accented with black leather trim. A confident pairing for a statement look.', 'category' => 'Shoes', 'categoryKey' => 'shoes', 'image' => 'img/foto-2.jpeg'],
            ['id' => 7, 'name' => 'Floral Sandals & Clutch Set', 'description' => 'Heeled sandals and a matching clutch in a delicate floral print, adding a romantic, summery touch with a refined twist.', 'category' => 'Shoes', 'categoryKey' => 'shoes', 'image' => 'img/foto-11.jpeg'],
        ],
        'pt' => [
            ['id' => 1, 'name' => 'Vestido Sereia Fúcsia Bordado', 'description' => 'Vestido de festa tomara-que-caia em fúcsia intenso, com bodice bordado em pérolas finas e cinto de strass que realça a cintura. Silhueta sereia elegante para ocasiões especiais.', 'category' => 'Mulheres', 'categoryKey' => 'women', 'image' => 'img/foto-3.jpeg'],
            ['id' => 2, 'name' => 'Vestido Fúcsia Assimétrico com Laço', 'description' => 'Vestido de festa fúcsia com bodice em paetês e um amplo drapeado de cetim laçado no ombro com elegância. Uma peça marcante para galas e cerimónias.', 'category' => 'Mulheres', 'categoryKey' => 'women', 'image' => 'img/foto-7.jpeg'],
            ['id' => 3, 'name' => 'Vestido de Gala Fúcsia Drapeado', 'description' => 'Vestido um ombro só em fúcsia brilhante, laço de cetim XXL e drapeados que acompanham cada movimento. Um visual de tapete vermelho para noites especiais.', 'category' => 'Mulheres', 'categoryKey' => 'women', 'image' => 'img/foto-9.jpeg'],
            ['id' => 4, 'name' => 'Terno Três Peças Bordô', 'description' => 'Terno três peças em bordô com lapelas em cetim preto, colete combinando e gravata-borboleta. Um visual impecável para casamentos, gala e grandes ocasiões.', 'category' => 'Homens', 'categoryKey' => 'men', 'image' => 'img/foto-5.jpeg'],
            ['id' => 5, 'name' => 'Conjunto Escarpim & Bolsa Branca', 'description' => 'Scarpin branco de bico fino e bolsa a condizer, com alça decorada por um lenço estampado em leopardo. Uma dupla luminosa que completa qualquer look.', 'category' => 'Sapatos', 'categoryKey' => 'shoes', 'image' => 'img/foto-1.jpeg'],
            ['id' => 6, 'name' => 'Conjunto Scarpin & Bolsa Animal Print', 'description' => 'Scarpin slingback e bolsa a condizer em estampa animal print, com acabamento em couro preto. Uma combinação marcante para um visual confiante.', 'category' => 'Sapatos', 'categoryKey' => 'shoes', 'image' => 'img/foto-2.jpeg'],
            ['id' => 7, 'name' => 'Conjunto Sandália & Clutch Floral', 'description' => 'Sandália de salto e clutch a condizer com estampa floral delicada, trazendo um toque romântico e verão com um twist refinado.', 'category' => 'Sapatos', 'categoryKey' => 'shoes', 'image' => 'img/foto-11.jpeg'],
        ],
    ];
}

function ensure_data_files(): void
{
    if (!is_dir(DATA_DIR)) {
        mkdir(DATA_DIR, 0775, true);
    }
    if (!is_dir(UPLOAD_DIR)) {
        mkdir(UPLOAD_DIR, 0775, true);
    }

    if (!file_exists(CREDENTIALS_FILE)) {
        $initialPassword = generate_secure_password();

        write_json_file(CREDENTIALS_FILE, [
            'username' => DEFAULT_ADMIN_USERNAME,
            'passwordHash' => password_hash($initialPassword, PASSWORD_BCRYPT),
        ]);

        file_put_contents(
            INITIAL_PASSWORD_NOTICE_FILE,
            "Identifiants admin initiaux (a usage unique)\n"
            . "Nom d'utilisateur : " . DEFAULT_ADMIN_USERNAME . "\n"
            . "Mot de passe : " . $initialPassword . "\n\n"
            . "Connectez-vous sur /admin.html, changez ce mot de passe depuis le panneau,\n"
            . "puis supprimez ce fichier (data/INITIAL_ADMIN_PASSWORD.txt).\n"
        );
    }

    if (!file_exists(PRODUCTS_FILE)) {
        write_json_file(PRODUCTS_FILE, default_products());
    }

    if (!file_exists(CATEGORIES_FILE)) {
        write_json_file(CATEGORIES_FILE, default_categories());
    }
}

function current_credentials(): array
{
    return read_json_file(CREDENTIALS_FILE, [
        'username' => DEFAULT_ADMIN_USERNAME,
        'passwordHash' => password_hash(generate_secure_password(), PASSWORD_BCRYPT),
    ]);
}

function is_authenticated(): bool
{
    if (empty($_SESSION['admin_logged_in'])) {
        return false;
    }

    $expiresAt = $_SESSION['admin_expires_at'] ?? 0;
    if ($expiresAt < time()) {
        session_unset();
        session_destroy();
        return false;
    }

    return true;
}

function refresh_session(): void
{
    $_SESSION['admin_expires_at'] = time() + SESSION_TIMEOUT_SECONDS;
}

function require_auth(): void
{
    if (!is_authenticated()) {
        json_response(['error' => 'unauthorized'], 401);
    }

    refresh_session();
}

function issue_csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['csrf_token'];
}

function require_csrf(): void
{
    $headerToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $headerToken)) {
        json_response(['error' => 'invalid_csrf'], 403);
    }
}

function register_failed_login(): void
{
    $_SESSION['login_fail_count'] = ($_SESSION['login_fail_count'] ?? 0) + 1;

    if ($_SESSION['login_fail_count'] >= MAX_LOGIN_ATTEMPTS) {
        $_SESSION['login_locked_until'] = time() + LOGIN_LOCKOUT_SECONDS;
    }
}

function reset_login_attempts(): void
{
    unset($_SESSION['login_fail_count'], $_SESSION['login_locked_until']);
}

function is_login_locked(): bool
{
    return !empty($_SESSION['login_locked_until']) && $_SESSION['login_locked_until'] > time();
}

configure_session();
ensure_data_files();
