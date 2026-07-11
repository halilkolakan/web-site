// =========================================
// SECURITY HELPERS
// =========================================
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

// =========================================
// NAVIGATION & HAMBURGER
// =========================================
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const mobileMenuQuery = window.matchMedia('(max-width: 960px)');

const setMobileMenuState = (isOpen) => {
    if (!menuToggle || !navMenu) return;

    menuToggle.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Toggle navigation');
    navMenu.classList.toggle('active', isOpen);
    navMenu.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('menu-open', isOpen);
};

const closeMobileMenu = () => {
    setMobileMenuState(false);
};

if (menuToggle && navMenu) {
    navMenu.setAttribute('aria-hidden', 'true');

    menuToggle.addEventListener('click', (event) => {
        event.stopPropagation();

        if (!mobileMenuQuery.matches) {
            return;
        }

        const isOpen = !navMenu.classList.contains('active');
        setMobileMenuState(isOpen);
    });

    navMenu.querySelectorAll('a, .lang-btn').forEach(item => {
        item.addEventListener('click', () => {
            if (mobileMenuQuery.matches) {
                closeMobileMenu();
            }
        });
    });

    document.addEventListener('click', (event) => {
        if (
            mobileMenuQuery.matches &&
            navMenu.classList.contains('active') &&
            !event.target.closest('#navMenu') &&
            !event.target.closest('#menuToggle')
        ) {
            closeMobileMenu();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navMenu.classList.contains('active')) {
            closeMobileMenu();
            menuToggle.focus();
        }
    });

    const handleViewportChange = (event) => {
        if (!event.matches) {
            closeMobileMenu();
        }
    };

    if (typeof mobileMenuQuery.addEventListener === 'function') {
        mobileMenuQuery.addEventListener('change', handleViewportChange);
    } else {
        window.addEventListener('resize', () => {
            if (!mobileMenuQuery.matches) {
                closeMobileMenu();
            }
        });
    }
}

// =========================================
// PRODUCTS DATA
// =========================================
const PRODUCT_STORAGE_KEY = 'lms-products-v1';

function isLanguageSubpage() {
    const normalizedPath = window.location.pathname.replace(/\\/g, '/');
    return /\/(en|fr|pt)\//.test(normalizedPath);
}

function resolveProductImage(imageValue) {
    if (!imageValue) {
        return `${isLanguageSubpage() ? '../' : ''}img/foto-1.jpeg`;
    }

    if (/^(data:|https?:|blob:)/i.test(imageValue)) {
        return imageValue;
    }

    const cleanValue = String(imageValue).replace(/^\.\//, '');
    if (cleanValue.startsWith('img/') || cleanValue.startsWith('assets/')) {
        return `${isLanguageSubpage() ? '../' : ''}${cleanValue}`;
    }

    return cleanValue;
}

function getWebpVariant(imagePath) {
    const match = /^((?:\.\.\/)?img\/foto-\d+)\.jpe?g$/i.exec(imagePath);
    return match ? `${match[1]}.webp` : null;
}

const IMAGE_PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f5f1e7'/%3E%3Cg fill='none' stroke='%23c9a86a' stroke-width='2.5'%3E%3Cpath d='M200 118c-11 0-20 9-20 20 0 8 5 15 12 18l-46 20-16 92h140l-16-92-46-20c7-3 12-10 12-18 0-11-9-20-20-20z'/%3E%3Ccircle cx='200' cy='106' r='10'/%3E%3C/g%3E%3Ctext x='200' y='298' font-family='Georgia, serif' font-size='15' letter-spacing='2' fill='%23a68a4a' text-anchor='middle'%3ELA MODE SABRINA%3C/text%3E%3C/svg%3E";

function buildProductImageMarkup(imagePath, altText) {
    const webpSrc = getWebpVariant(imagePath);
    const safeFallback = escapeHtml(IMAGE_PLACEHOLDER);
    const imgTag = `<img src="${escapeHtml(imagePath)}" alt="${escapeHtml(altText)}" loading="lazy" onerror="this.onerror=null;this.src='${safeFallback}';this.classList.add('is-placeholder');">`;

    if (!webpSrc) {
        return imgTag;
    }

    return `<picture><source srcset="${escapeHtml(webpSrc)}" type="image/webp">${imgTag}</picture>`;
}

const defaultProducts = {
    fr: [
        { id: 1, name: 'Robe Sirène Fuchsia Emperlée', description: 'Robe de soirée bustier en fuchsia intense, bodice orné de perles fines et ceinture strassée qui souligne la taille. Une silhouette sirène élégante pour vos événements les plus raffinés.', category: 'Femmes', categoryKey: 'women', image: 'img/foto-3.jpeg' },
        { id: 2, name: 'Robe Asymétrique Nœud Fuchsia', description: 'Robe de soirée fuchsia à bodice pailleté et large pan de satin drapé sur l’épaule, noué avec élégance. Une pièce spectaculaire pensée pour les galas et cérémonies.', category: 'Femmes', categoryKey: 'women', image: 'img/foto-7.jpeg' },
        { id: 3, name: 'Robe de Gala Fuchsia Drapée', description: 'Robe une épaule en fuchsia scintillant, nœud satiné XXL et jeu de drapés qui accompagnent chaque mouvement. Une allure de tapis rouge pour les soirées d’exception.', category: 'Femmes', categoryKey: 'women', image: 'img/foto-9.jpeg' },
        { id: 4, name: 'Costume Trois-Pièces Bordeaux', description: 'Costume trois pièces bordeaux à revers satinés noirs, gilet assorti et nœud papillon. Une allure de gentleman impeccable pour mariages, galas et grandes occasions.', category: 'Hommes', categoryKey: 'men', image: 'img/foto-5.jpeg' },
        { id: 5, name: 'Ensemble Escarpins & Sac Blanc Chic', description: 'Escarpins pointus blancs et sac assorti à anse ornée d’un foulard imprimé léopard. Un duo lumineux qui complète toutes vos tenues avec élégance.', category: 'Chaussures', categoryKey: 'shoes', image: 'img/foto-1.jpeg' },
        { id: 6, name: 'Ensemble Escarpins & Sac Léopard', description: 'Escarpins slingback et sac à main assortis, tous deux parés d’un imprimé léopard rehaussé de cuir noir. Un accord audacieux pour une silhouette affirmée.', category: 'Chaussures', categoryKey: 'shoes', image: 'img/foto-2.jpeg' },
        { id: 7, name: 'Ensemble Sandales & Pochette Fleurie', description: 'Sandales à talon et pochette assortie à imprimé fleuri délicat, pour une touche romantique et estivale à twist raffiné.', category: 'Chaussures', categoryKey: 'shoes', image: 'img/foto-11.jpeg' }
    ],
    en: [
        { id: 1, name: 'Beaded Fuchsia Mermaid Gown', description: 'Strapless fuchsia evening gown with a delicately beaded bodice and a rhinestone waist belt. A refined mermaid silhouette designed for your most elegant occasions.', category: 'Women', categoryKey: 'women', image: 'img/foto-3.jpeg' },
        { id: 2, name: 'Fuchsia Asymmetric Bow Gown', description: 'Fuchsia evening gown with a sequined bodice and a dramatic draped satin fold tied elegantly at the shoulder. A statement piece made for galas and ceremonies.', category: 'Women', categoryKey: 'women', image: 'img/foto-7.jpeg' },
        { id: 3, name: 'Draped Fuchsia Gala Gown', description: 'One-shoulder shimmering fuchsia gown with an oversized satin bow and graceful draping that moves with you. Red-carpet glamour for exceptional evenings.', category: 'Women', categoryKey: 'women', image: 'img/foto-9.jpeg' },
        { id: 4, name: 'Burgundy Three-Piece Suit', description: 'Burgundy three-piece suit with black satin lapels, matching waistcoat and bow tie. An impeccably tailored look for weddings, galas and black-tie occasions.', category: 'Men', categoryKey: 'men', image: 'img/foto-5.jpeg' },
        { id: 5, name: 'White Heels & Bag Duo', description: 'Pointed white pumps paired with a matching handbag, its handle wrapped in a leopard-print scarf. A luminous duo that elevates any outfit.', category: 'Shoes', categoryKey: 'shoes', image: 'img/foto-1.jpeg' },
        { id: 6, name: 'Leopard Print Heels & Bag Set', description: 'Matching slingback heels and handbag in bold leopard print, accented with black leather trim. A confident pairing for a statement look.', category: 'Shoes', categoryKey: 'shoes', image: 'img/foto-2.jpeg' },
        { id: 7, name: 'Floral Sandals & Clutch Set', description: 'Heeled sandals and a matching clutch in a delicate floral print, adding a romantic, summery touch with a refined twist.', category: 'Shoes', categoryKey: 'shoes', image: 'img/foto-11.jpeg' }
    ],
    pt: [
        { id: 1, name: 'Vestido Sereia Fúcsia Bordado', description: 'Vestido de festa tomara-que-caia em fúcsia intenso, com bodice bordado em pérolas finas e cinto de strass que realça a cintura. Silhueta sereia elegante para ocasiões especiais.', category: 'Mulheres', categoryKey: 'women', image: 'img/foto-3.jpeg' },
        { id: 2, name: 'Vestido Fúcsia Assimétrico com Laço', description: 'Vestido de festa fúcsia com bodice em paetês e um amplo drapeado de cetim laçado no ombro com elegância. Uma peça marcante para galas e cerimónias.', category: 'Mulheres', categoryKey: 'women', image: 'img/foto-7.jpeg' },
        { id: 3, name: 'Vestido de Gala Fúcsia Drapeado', description: 'Vestido um ombro só em fúcsia brilhante, laço de cetim XXL e drapeados que acompanham cada movimento. Um visual de tapete vermelho para noites especiais.', category: 'Mulheres', categoryKey: 'women', image: 'img/foto-9.jpeg' },
        { id: 4, name: 'Terno Três Peças Bordô', description: 'Terno três peças em bordô com lapelas em cetim preto, colete combinando e gravata-borboleta. Um visual impecável para casamentos, gala e grandes ocasiões.', category: 'Homens', categoryKey: 'men', image: 'img/foto-5.jpeg' },
        { id: 5, name: 'Conjunto Escarpim & Bolsa Branca', description: 'Scarpin branco de bico fino e bolsa a condizer, com alça decorada por um lenço estampado em leopardo. Uma dupla luminosa que completa qualquer look.', category: 'Sapatos', categoryKey: 'shoes', image: 'img/foto-1.jpeg' },
        { id: 6, name: 'Conjunto Scarpin & Bolsa Animal Print', description: 'Scarpin slingback e bolsa a condizer em estampa animal print, com acabamento em couro preto. Uma combinação marcante para um visual confiante.', category: 'Sapatos', categoryKey: 'shoes', image: 'img/foto-2.jpeg' },
        { id: 7, name: 'Conjunto Sandália & Clutch Floral', description: 'Sandália de salto e clutch a condizer com estampa floral delicada, trazendo um toque romântico e verão com um twist refinado.', category: 'Sapatos', categoryKey: 'shoes', image: 'img/foto-11.jpeg' }
    ]
};

function cloneDefaultProducts() {
    return JSON.parse(JSON.stringify(defaultProducts));
}

function normalizeCategoryKey(categoryKey, categoryLabel = '') {
    const rawValue = `${categoryKey || categoryLabel || ''}`.trim().toLowerCase();

    if (!rawValue) return 'women';
    if (/(women|woman|femme|femmes|kadin|kadın|mulher|mulheres)/i.test(rawValue)) return 'women';
    if (/(men|man|homme|hommes|erkek|homens)/i.test(rawValue)) return 'men';
    if (/(kids|kid|children|child|enfant|enfants|cocuk|çocuk|criancas|crianças)/i.test(rawValue)) return 'kids';
    if (/(shoe|shoes|chaussure|chaussures|ayakkabi|ayakkabı|sapato|sapatos)/i.test(rawValue)) return 'shoes';
    if (/(bag|bags|sac|sacs|canta|çanta|bolsa|bolsas)/i.test(rawValue)) return 'bags';
    if (/(accessoire|accessoires|accessory|accessories)/i.test(rawValue)) return 'accessories';

    return rawValue;
}

function normalizeCatalog(catalog) {
    const fallbackCatalog = cloneDefaultProducts();
    const nextCatalog = { fr: [], en: [], pt: [] };

    ['fr', 'en', 'pt'].forEach(lang => {
        const sourceList = Array.isArray(catalog?.[lang]) ? catalog[lang] : fallbackCatalog[lang];
        nextCatalog[lang] = sourceList.map((product, index) => ({
            id: Number(product?.id) || Date.now() + index,
            name: product?.name || fallbackCatalog[lang][index % fallbackCatalog[lang].length].name,
            description: product?.description || fallbackCatalog[lang][index % fallbackCatalog[lang].length].description,
            category: product?.category || fallbackCatalog[lang][index % fallbackCatalog[lang].length].category,
            categoryKey: normalizeCategoryKey(product?.categoryKey, product?.category),
            image: product?.image || fallbackCatalog[lang][index % fallbackCatalog[lang].length].image
        }));
    });

    return nextCatalog;
}

function loadCachedProducts() {
    try {
        const rawProducts = localStorage.getItem(PRODUCT_STORAGE_KEY);
        if (!rawProducts) {
            return cloneDefaultProducts();
        }

        return normalizeCatalog(JSON.parse(rawProducts));
    } catch (error) {
        console.warn('Unable to load cached products:', error);
        return cloneDefaultProducts();
    }
}

function resolveApiUrl(path) {
    return `${isLanguageSubpage() ? '../' : ''}${path}`;
}

async function fetchCatalogFromServer() {
    try {
        const response = await fetch(resolveApiUrl('api/products.php'), { credentials: 'same-origin' });
        if (!response.ok) {
            throw new Error(`Unexpected response status: ${response.status}`);
        }

        const normalized = normalizeCatalog(await response.json());
        productCatalog = normalized;

        try {
            localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(normalized));
        } catch (error) {
            // Storage may be unavailable (private browsing, quota) - safe to ignore.
        }

        return normalized;
    } catch (error) {
        console.warn('Unable to fetch product catalog from server, using cached data:', error);
        return null;
    }
}

let productCatalog = loadCachedProducts();
let currentFilter = 'all';

const FILTER_GROUPS = {
    all: ['women', 'men', 'kids', 'shoes', 'bags', 'accessories'],
    women: ['women'],
    men: ['men'],
    kids: ['kids'],
    shoes: ['shoes'],
    bags: ['bags'],
    accessories: ['bags', 'shoes', 'accessories']
};

function getFilterKeys(filterKey) {
    const normalizedFilterKey = normalizeCategoryKey(filterKey);
    return FILTER_GROUPS[normalizedFilterKey] || [normalizedFilterKey];
}

function productMatchesFilter(product, filterKey) {
    if (filterKey === 'all') {
        return true;
    }

    const normalizedProductKey = normalizeCategoryKey(product?.categoryKey, product?.category);
    return getFilterKeys(filterKey).includes(normalizedProductKey);
}

function updateCollectionCardState() {
    document.querySelectorAll('.collection-card').forEach(card => {
        const categoryKey = card.getAttribute('data-category-key') || 'all';
        const isActive = currentFilter !== 'all' && normalizeCategoryKey(categoryKey) === normalizeCategoryKey(currentFilter);
        card.classList.toggle('active', isActive);
    });
}

function getActiveLanguage() {
    return typeof currentLanguage !== 'undefined' ? currentLanguage : 'fr';
}

function getProductButtonText() {
    const activeLanguage = getActiveLanguage();

    if (window.translations && translations[activeLanguage] && translations[activeLanguage].contact_product_btn) {
        return translations[activeLanguage].contact_product_btn;
    }

    return activeLanguage === 'en'
        ? 'Contact'
        : activeLanguage === 'pt'
            ? 'Contactar'
            : 'Contactez-nous';
}

function getPriceOnRequestText() {
    const activeLanguage = getActiveLanguage();

    return activeLanguage === 'en'
        ? 'Price on request'
        : activeLanguage === 'pt'
            ? 'Preço sob consulta'
            : 'Prix sur demande';
}

const FILTER_ORDER = ['women', 'men', 'kids', 'shoes', 'bags', 'accessories'];

function getFilterAllLabel() {
    const activeLanguage = getActiveLanguage();

    if (window.translations && translations[activeLanguage] && translations[activeLanguage].filter_all) {
        return translations[activeLanguage].filter_all;
    }

    return activeLanguage === 'en' ? 'All' : activeLanguage === 'pt' ? 'Todos' : 'Tous';
}

function renderProductFilters(langProducts) {
    const filtersBar = document.getElementById('product-filters');
    if (!filtersBar) return;

    const categoryLabels = new Map();
    langProducts.forEach(product => {
        const key = normalizeCategoryKey(product.categoryKey, product.category);
        if (!categoryLabels.has(key)) {
            categoryLabels.set(key, product.category || key);
        }
    });

    if (categoryLabels.size < 2) {
        filtersBar.innerHTML = '';
        filtersBar.hidden = true;
        return;
    }

    filtersBar.hidden = false;

    const orderedKeys = [
        ...FILTER_ORDER.filter(key => categoryLabels.has(key)),
        ...[...categoryLabels.keys()].filter(key => !FILTER_ORDER.includes(key))
    ];

    const normalizedCurrentFilter = normalizeCategoryKey(currentFilter);
    const chips = [
        `<button type="button" class="filter-chip${currentFilter === 'all' ? ' active' : ''}" data-filter="all">${escapeHtml(getFilterAllLabel())}</button>`
    ].concat(orderedKeys.map(key => {
        const isActive = normalizedCurrentFilter === key;
        return `<button type="button" class="filter-chip${isActive ? ' active' : ''}" data-filter="${escapeHtml(key)}">${escapeHtml(categoryLabels.get(key))}</button>`;
    }));

    filtersBar.innerHTML = chips.join('');
}

function displayProducts(language) {
    const productsGrid = document.getElementById('products-grid');
    if (!productsGrid) return;

    const activeLanguage = language || getActiveLanguage();
    const langProducts = productCatalog[activeLanguage] || productCatalog.fr || [];
    const filteredProducts = langProducts.filter(product => productMatchesFilter(product, currentFilter));

    renderProductFilters(langProducts);

    productsGrid.innerHTML = '';

    if (!filteredProducts.length) {
        productsGrid.innerHTML = '<div class="products-empty-state">Aucun produit n’est disponible dans cette sélection pour le moment.</div>';
        return;
    }

    filteredProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.dataset.productId = String(product.id);
        productCard.innerHTML = `
            <div class="product-image">
                ${buildProductImageMarkup(resolveProductImage(product.image), product.name)}
            </div>
            <div class="product-info">
                <h3 class="product-name">${escapeHtml(product.name)}</h3>
                <p class="product-description">${escapeHtml(product.description)}</p>
                <div class="product-footer">
                    <span class="product-price-note">${escapeHtml(getPriceOnRequestText())}</span>
                    <button class="add-to-cart-btn" type="button" data-product-id="${escapeHtml(product.id)}">
                        ${escapeHtml(getProductButtonText())}
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

const WHATSAPP_NUMBER = '33769534409';

function buildWhatsappUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function buildProductShareUrl(productId) {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('product', String(productId));
    url.hash = 'produits';
    return url.toString();
}

function focusSharedProductFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const sharedProductId = params.get('product');

    if (!sharedProductId) {
        return;
    }

    let sharedCard = document.querySelector(`.product-card[data-product-id="${sharedProductId}"]`);
    if (!sharedCard && currentFilter !== 'all') {
        currentFilter = 'all';
        updateCollectionCardState();
        displayProducts(getActiveLanguage());
        sharedCard = document.querySelector(`.product-card[data-product-id="${sharedProductId}"]`);
    }

    if (!sharedCard) {
        return;
    }

    document.querySelectorAll('.product-card.product-highlight').forEach(card => {
        card.classList.remove('product-highlight');
    });

    sharedCard.classList.add('product-highlight');
    sharedCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function handleProductClick(productId) {
    const activeLanguage = getActiveLanguage();
    const langProducts = productCatalog[activeLanguage] || productCatalog.fr || [];
    const product = langProducts.find(item => String(item.id) === String(productId));

    if (!product) {
        return;
    }

    const shareUrl = buildProductShareUrl(product.id);
    const message = activeLanguage === 'fr'
        ? `Bonjour La Mode Sabrina, je souhaite obtenir plus d'informations et le prix de ce produit.\n\nProduit : ${product.name}\nDescription : ${product.description}\nLien du produit : ${shareUrl}`
        : activeLanguage === 'pt'
            ? `Olá La Mode Sabrina, gostaria de receber mais informações e o preço deste produto.\n\nProduto : ${product.name}\nDescrição : ${product.description}\nLink do produto : ${shareUrl}`
            : `Hello La Mode Sabrina, I would like more information and the price for this product.\n\nProduct: ${product.name}\nDescription: ${product.description}\nProduct link: ${shareUrl}`;

    window.open(buildWhatsappUrl(message), '_blank', 'noopener,noreferrer');
}

function refreshProductDisplay(language = getActiveLanguage()) {
    updateCollectionCardState();
    displayProducts(language);
    focusSharedProductFromUrl();

    fetchCatalogFromServer().then(updated => {
        if (!updated) return;
        updateCollectionCardState();
        displayProducts(getActiveLanguage());
        focusSharedProductFromUrl();
    });
}

document.addEventListener('click', (event) => {
    const addToCartBtn = event.target.closest('.add-to-cart-btn');
    if (addToCartBtn) {
        handleProductClick(addToCartBtn.dataset.productId);
    }

    const filterChip = event.target.closest('.filter-chip');
    if (filterChip) {
        currentFilter = filterChip.dataset.filter || 'all';
        refreshProductDisplay(getActiveLanguage());
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const categoryCards = document.querySelectorAll('.collection-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const categoryKey = card.getAttribute('data-category-key') || 'all';
            currentFilter = currentFilter === categoryKey ? 'all' : categoryKey;
            refreshProductDisplay(getActiveLanguage());

            const productsSection = document.getElementById('produits');
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    refreshProductDisplay(getActiveLanguage());
});

window.addEventListener('storage', (event) => {
    if (event.key === PRODUCT_STORAGE_KEY) {
        refreshProductDisplay(getActiveLanguage());
    }
});

window.addEventListener('focus', () => {
    refreshProductDisplay(getActiveLanguage());
});

window.addEventListener('pageshow', () => {
    refreshProductDisplay(getActiveLanguage());
});

document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        refreshProductDisplay(getActiveLanguage());
    }
});

function apiPath(path) {
    return `${isLanguageSubpage() ? '../' : ''}api/${path}`;
}

async function sendContactEmail(payload) {
    try {
        await fetch(apiPath('contact.php'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (error) {
        // WhatsApp reste le canal principal ; l'email est un envoi secondaire silencieux.
    }
}

function getContactFormNote(form) {
    let note = form.querySelector('.contact-form-note');
    if (!note) {
        note = document.createElement('p');
        note.className = 'contact-form-note';
        form.appendChild(note);
    }
    return note;
}

document.addEventListener('submit', function(e) {
    if (!e.target.matches('#contact-form')) return;
    e.preventDefault();

    const form = e.target;
    const activeLanguage = getActiveLanguage();
    const note = getContactFormNote(form);

    const honeypot = form.querySelector('input[name="website"]')?.value.trim() || '';
    if (honeypot) {
        form.reset();
        return;
    }

    const name = form.querySelector('input[type="text"]')?.value.trim() || '';
    const email = form.querySelector('input[type="email"]')?.value.trim() || '';
    const phone = form.querySelector('input[type="tel"]')?.value.trim() || '';
    const message = form.querySelector('textarea')?.value.trim() || '';

    if (!name || !email || !message) {
        const errorMsg = activeLanguage === 'fr'
            ? 'Veuillez remplir tous les champs obligatoires.'
            : activeLanguage === 'pt'
                ? 'Por favor, preencha todos os campos obrigatórios.'
                : 'Please fill in all required fields.';
        note.textContent = errorMsg;
        note.classList.add('is-error');
        return;
    }

    const phoneLine = phone
        ? (activeLanguage === 'fr' ? `Téléphone : ${phone}\n` : activeLanguage === 'pt' ? `Telefone : ${phone}\n` : `Phone: ${phone}\n`)
        : '';

    const whatsappMessage = activeLanguage === 'fr'
        ? `Bonjour La Mode Sabrina, je vous contacte via le formulaire du site.\n\nNom : ${name}\nEmail : ${email}\n${phoneLine}Message : ${message}`
        : activeLanguage === 'pt'
            ? `Olá La Mode Sabrina, estou entrando em contacto através do formulário do site.\n\nNome : ${name}\nE-mail : ${email}\n${phoneLine}Mensagem : ${message}`
            : `Hello La Mode Sabrina, I'm reaching out via the website contact form.\n\nName: ${name}\nEmail: ${email}\n${phoneLine}Message: ${message}`;

    window.open(buildWhatsappUrl(whatsappMessage), '_blank', 'noopener,noreferrer');

    const successMsg = activeLanguage === 'fr'
        ? 'WhatsApp va s’ouvrir avec votre message pré-rempli : il ne vous reste plus qu’à l’envoyer.'
        : activeLanguage === 'pt'
            ? 'O WhatsApp vai abrir com a sua mensagem pré-preenchida: basta enviá-la.'
            : 'WhatsApp will open with your message pre-filled — just hit send.';
    note.textContent = successMsg;
    note.classList.remove('is-error');

    sendContactEmail({ name, email, phone, message, language: activeLanguage });

    form.reset();
});

document.addEventListener('click', function(e) {
    if (e.target.tagName === 'A' && e.target.hash) {
        const target = document.querySelector(e.target.hash);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    }
});
