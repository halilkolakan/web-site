const API_BASE = 'api';

const authScreen = document.getElementById('admin-auth-screen');
const adminApp = document.getElementById('admin-app');
const loginForm = document.getElementById('admin-login-form');
const loginMessage = document.getElementById('admin-login-message');
const logoutBtn = document.getElementById('admin-logout-btn');
const passwordForm = document.getElementById('admin-password-form');
const passwordMessage = document.getElementById('admin-password-message');
const form = document.getElementById('admin-product-form');
const productList = document.getElementById('admin-product-list');
const imageFileInput = document.getElementById('product-image-file');
const imageUrlInput = document.getElementById('image-url');
const imagePreview = document.getElementById('image-preview');
const clearFormBtn = document.getElementById('clear-form-btn');
const resetProductsBtn = document.getElementById('reset-products-btn');
const productCategorySelect = document.getElementById('category-key');
const categoryListEl = document.getElementById('admin-category-list');
const categoryForm = document.getElementById('admin-category-form');
const categoryMessage = document.getElementById('admin-category-message');
const categoryKeyInput = document.getElementById('category-new-key');
const categoryFrInput = document.getElementById('category-new-fr');
const categoryEnInput = document.getElementById('category-new-en');
const categoryPtInput = document.getElementById('category-new-pt');
const categoryEditKeyInput = document.getElementById('category-edit-key');
const categorySubmitBtn = document.getElementById('category-submit-btn');
const categoryCancelBtn = document.getElementById('category-cancel-btn');

let currentImageValue = '';
let csrfToken = '';
let isAuthenticated = false;
let catalogCache = { fr: [], en: [], pt: [] };
let categoriesCache = [];

async function apiRequest(path, options = {}) {
    const headers = Object.assign({}, options.headers || {});
    if (options.body && !(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }
    if (csrfToken) {
        headers['X-CSRF-Token'] = csrfToken;
    }

    const response = await fetch(`${API_BASE}/${path}`, Object.assign({}, options, {
        headers,
        credentials: 'same-origin'
    }));

    let data = null;
    try {
        data = await response.json();
    } catch (error) {
        data = null;
    }

    return { ok: response.ok, status: response.status, data: data || {} };
}

function setInfoMessage(element, text, isError = false) {
    if (!element) return;
    element.textContent = text;
    element.classList.toggle('is-error', isError);
    element.classList.toggle('is-success', !isError && Boolean(text));
}

function updateAccessView() {
    if (authScreen) authScreen.hidden = isAuthenticated;
    if (adminApp) adminApp.hidden = !isAuthenticated;
    if (logoutBtn) logoutBtn.hidden = !isAuthenticated;
}

async function refreshAuthStatus() {
    const { data } = await apiRequest('auth.php?action=status', { method: 'GET' });
    isAuthenticated = Boolean(data.authenticated);
    csrfToken = data.csrfToken || csrfToken;
    return isAuthenticated;
}

async function fetchCatalog() {
    const { data } = await apiRequest('products.php', { method: 'GET' });
    catalogCache = {
        fr: Array.isArray(data.fr) ? data.fr : [],
        en: Array.isArray(data.en) ? data.en : [],
        pt: Array.isArray(data.pt) ? data.pt : []
    };
    return catalogCache;
}

async function fetchCategories() {
    const { data } = await apiRequest('categories.php', { method: 'GET' });
    categoriesCache = Array.isArray(data) ? data : [];
    return categoriesCache;
}

function getCategoryLabel(key) {
    const category = categoriesCache.find(item => item.key === key);
    return category?.labels?.fr || key;
}

function populateCategorySelect() {
    if (!productCategorySelect) return;

    const previousValue = productCategorySelect.value;
    productCategorySelect.innerHTML = categoriesCache
        .map(category => `<option value="${escapeHtml(category.key)}">${escapeHtml(category.labels?.fr || category.key)}</option>`)
        .join('');

    if (categoriesCache.some(category => category.key === previousValue)) {
        productCategorySelect.value = previousValue;
    }
}

function renderCategoryList() {
    if (!categoryListEl) return;

    if (!categoriesCache.length) {
        categoryListEl.innerHTML = '<p class="admin-empty-state">Aucune catégorie pour le moment.</p>';
        return;
    }

    categoryListEl.innerHTML = categoriesCache.map(category => `
        <div class="admin-category-item">
            <div class="admin-category-info">
                <strong>${escapeHtml(category.labels?.fr || category.key)}</strong>
                <span class="admin-category-key">${escapeHtml(category.key)}</span>
                <span class="admin-category-langs">EN : ${escapeHtml(category.labels?.en || '-')} · PT : ${escapeHtml(category.labels?.pt || '-')}</span>
            </div>
            <div class="admin-product-actions">
                <button type="button" class="admin-secondary-btn" data-cat-action="edit" data-key="${escapeHtml(category.key)}">Modifier</button>
                <button type="button" class="admin-danger-btn" data-cat-action="delete" data-key="${escapeHtml(category.key)}">Supprimer</button>
            </div>
        </div>
    `).join('');
}

function resetCategoryForm() {
    if (!categoryForm) return;

    categoryForm.reset();
    categoryEditKeyInput.value = '';
    categoryKeyInput.disabled = false;
    categorySubmitBtn.textContent = 'Ajouter la catégorie';
    categoryCancelBtn.hidden = true;
    setInfoMessage(categoryMessage, '', false);
}

function startEditCategory(key) {
    const category = categoriesCache.find(item => item.key === key);
    if (!category) return;

    categoryEditKeyInput.value = key;
    categoryKeyInput.value = key;
    categoryKeyInput.disabled = true;
    categoryFrInput.value = category.labels?.fr || '';
    categoryEnInput.value = category.labels?.en || '';
    categoryPtInput.value = category.labels?.pt || '';
    categorySubmitBtn.textContent = 'Mettre à jour la catégorie';
    categoryCancelBtn.hidden = false;
    setInfoMessage(categoryMessage, '', false);
    categoryForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function deleteCategory(key) {
    if (!isAuthenticated) {
        updateAccessView();
        alert('Veuillez d’abord vous connecter.');
        return;
    }

    if (!window.confirm('Voulez-vous vraiment supprimer cette catégorie ?')) {
        return;
    }

    const { ok, data } = await apiRequest('categories.php', {
        method: 'DELETE',
        body: JSON.stringify({ key })
    });

    if (!ok) {
        const messages = {
            category_in_use: 'Impossible de supprimer : des produits utilisent encore cette catégorie.',
            last_category: 'Impossible de supprimer la dernière catégorie restante.',
            unauthorized: 'La session a expiré. Veuillez vous reconnecter.'
        };
        alert(messages[data.error] || 'Suppression impossible.');
        if (data.error === 'unauthorized') {
            isAuthenticated = false;
            updateAccessView();
        }
        return;
    }

    categoriesCache = data.categories;
    renderCategoryList();
    populateCategorySelect();
}

if (categoryListEl) {
    categoryListEl.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-cat-action]');
        if (!button) return;

        const { catAction, key } = button.dataset;
        if (catAction === 'edit') startEditCategory(key);
        if (catAction === 'delete') deleteCategory(key);
    });
}

if (categoryCancelBtn) {
    categoryCancelBtn.addEventListener('click', resetCategoryForm);
}

if (categoryForm) {
    categoryForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (!isAuthenticated) {
            updateAccessView();
            alert('Veuillez d’abord vous connecter.');
            return;
        }

        const editingKey = categoryEditKeyInput.value;
        const payload = {
            key: editingKey || categoryKeyInput.value.trim().toLowerCase(),
            labels: {
                fr: categoryFrInput.value.trim(),
                en: categoryEnInput.value.trim(),
                pt: categoryPtInput.value.trim()
            }
        };

        const { ok, data } = await apiRequest('categories.php', {
            method: editingKey ? 'PUT' : 'POST',
            body: JSON.stringify(payload)
        });

        if (!ok) {
            const messages = {
                invalid_payload: 'Merci de remplir tous les champs. L’identifiant doit être en minuscules, sans espace (ex : sport).',
                duplicate_key: 'Cet identifiant existe déjà.',
                not_found: 'Catégorie introuvable.',
                unauthorized: 'La session a expiré. Veuillez vous reconnecter.'
            };
            setInfoMessage(categoryMessage, messages[data.error] || 'Une erreur est survenue.', true);
            if (data.error === 'unauthorized') {
                isAuthenticated = false;
                updateAccessView();
            }
            return;
        }

        categoriesCache = data.categories;
        renderCategoryList();
        populateCategorySelect();
        setInfoMessage(categoryMessage, editingKey ? 'Catégorie mise à jour.' : 'Catégorie ajoutée.', false);
        resetCategoryForm();
    });
}

function setPreview(imageValue) {
    currentImageValue = imageValue || '';

    if (!imagePreview) return;

    if (!currentImageValue) {
        imagePreview.textContent = 'L’aperçu s’affichera ici';
        return;
    }

    const resolvedValue = /^(data:|https?:|blob:)/i.test(currentImageValue)
        ? currentImageValue
        : currentImageValue.replace(/^\.\//, '');

    imagePreview.innerHTML = `<img src="${escapeHtml(resolvedValue)}" alt="Aperçu">`;
}

function getFieldValue(id) {
    return document.getElementById(id)?.value.trim() || '';
}

function setFieldValue(id, value = '') {
    const field = document.getElementById(id);
    if (field) {
        field.value = value;
    }
}

function resetForm() {
    if (!form) return;

    form.reset();
    setFieldValue('product-id', '');
    if (productCategorySelect && categoriesCache.length) {
        productCategorySelect.value = categoriesCache[0].key;
    }
    setPreview('');
}

function renderProductList() {
    if (!productList) return;

    const frenchProducts = catalogCache.fr || [];

    if (!frenchProducts.length) {
        productList.innerHTML = '<p class="admin-empty-state">Aucun produit pour le moment.</p>';
        return;
    }

    productList.innerHTML = frenchProducts.map(product => `
        <div class="admin-product-item">
            <div class="admin-product-thumb">
                ${buildProductImageMarkup(product.image, product.name)}
            </div>
            <div class="admin-product-content">
                <span class="admin-category-tag">${escapeHtml(getCategoryLabel(product.categoryKey))}</span>
                <strong>${escapeHtml(product.name)}</strong>
                <p>${escapeHtml(product.description)}</p>
            </div>
            <div class="admin-product-actions">
                <button type="button" class="admin-secondary-btn" data-action="edit" data-id="${escapeHtml(product.id)}">Modifier</button>
                <button type="button" class="admin-danger-btn" data-action="delete" data-id="${escapeHtml(product.id)}">Supprimer</button>
            </div>
        </div>
    `).join('');
}

function populateForm(productId) {
    const fr = (catalogCache.fr || []).find(item => String(item.id) === String(productId));
    const en = (catalogCache.en || []).find(item => String(item.id) === String(productId));
    const pt = (catalogCache.pt || []).find(item => String(item.id) === String(productId));

    if (!fr || !form) return;

    setFieldValue('product-id', fr.id);
    setFieldValue('category-key', fr.categoryKey || 'women');
    setFieldValue('image-url', fr.image || '');
    setFieldValue('name-fr', fr.name || '');
    setFieldValue('description-fr', fr.description || '');
    setFieldValue('name-en', en?.name || '');
    setFieldValue('description-en', en?.description || '');
    setFieldValue('name-pt', pt?.name || '');
    setFieldValue('description-pt', pt?.description || '');

    setPreview(fr.image || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deleteProduct(productId) {
    if (!isAuthenticated) {
        updateAccessView();
        alert('Veuillez d’abord vous connecter.');
        return;
    }

    if (!window.confirm('Voulez-vous vraiment supprimer ce produit ?')) {
        return;
    }

    const { ok, data } = await apiRequest('products.php', {
        method: 'DELETE',
        body: JSON.stringify({ id: productId })
    });

    if (!ok) {
        alert(data.error === 'unauthorized' ? 'La session a expiré. Veuillez vous reconnecter.' : 'Suppression impossible.');
        if (data.error === 'unauthorized') {
            isAuthenticated = false;
            updateAccessView();
        }
        return;
    }

    catalogCache = data.catalog;
    renderProductList();
    resetForm();
}

if (imageFileInput) {
    imageFileInput.addEventListener('change', async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!isAuthenticated) {
            updateAccessView();
            alert('Veuillez d’abord vous connecter.');
            return;
        }

        imagePreview.textContent = 'Téléchargement en cours…';

        const formData = new FormData();
        formData.append('image', file);

        const { ok, data } = await apiRequest('upload.php', {
            method: 'POST',
            body: formData
        });

        if (!ok) {
            alert('Le téléchargement de l’image a échoué. Vérifiez le format (jpg, png, webp) et la taille (max 5 Mo).');
            setPreview('');
            return;
        }

        imageUrlInput.value = '';
        setPreview(data.path);
    });
}

if (imageUrlInput) {
    imageUrlInput.addEventListener('input', () => {
        const rawValue = imageUrlInput.value.trim();
        if (!rawValue) {
            setPreview('');
            return;
        }

        const normalizedValue = /^(data:|https?:|blob:)/i.test(rawValue) || rawValue.startsWith('img/') || rawValue.startsWith('assets/')
            ? rawValue
            : `img/${rawValue.replace(/^\/+/, '')}`;

        setPreview(normalizedValue);
    });
}

if (form) {
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (!isAuthenticated) {
            updateAccessView();
            alert('La session a expiré. Veuillez vous reconnecter.');
            return;
        }

        const existingId = getFieldValue('product-id');
        const imageValue = currentImageValue || imageUrlInput.value.trim() || 'img/foto-1.jpeg';

        const payload = {
            id: existingId ? Number(existingId) : undefined,
            categoryKey: document.getElementById('category-key').value,
            image: imageValue,
            translations: {
                fr: {
                    name: getFieldValue('name-fr'),
                    description: getFieldValue('description-fr')
                },
                en: {
                    name: getFieldValue('name-en'),
                    description: getFieldValue('description-en')
                },
                pt: {
                    name: getFieldValue('name-pt'),
                    description: getFieldValue('description-pt')
                }
            }
        };

        const { ok, data } = await apiRequest('products.php', {
            method: existingId ? 'PUT' : 'POST',
            body: JSON.stringify(payload)
        });

        if (!ok) {
            if (data.error === 'unauthorized') {
                isAuthenticated = false;
                updateAccessView();
                alert('La session a expiré. Veuillez vous reconnecter.');
            } else {
                alert('Impossible d’enregistrer le produit. Vérifiez que tous les champs obligatoires sont remplis.');
            }
            return;
        }

        catalogCache = data.catalog;
        renderProductList();
        resetForm();
        alert('Produit enregistré avec succès. Il est désormais visible par tous les visiteurs du site.');
    });
}

if (productList) {
    productList.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const { action, id } = button.dataset;

        if (action === 'edit') {
            populateForm(id);
        }

        if (action === 'delete') {
            deleteProduct(id);
        }
    });
}

if (clearFormBtn) {
    clearFormBtn.addEventListener('click', resetForm);
}

if (resetProductsBtn) {
    resetProductsBtn.addEventListener('click', async () => {
        if (!window.confirm('Tous les produits personnalisés seront supprimés et la liste par défaut sera restaurée. Continuer ?')) {
            return;
        }

        const { ok, data } = await apiRequest('products.php', {
            method: 'POST',
            body: JSON.stringify({ action: 'reset' })
        });

        if (!ok) {
            alert('La réinitialisation a échoué.');
            return;
        }

        catalogCache = data.catalog;
        renderProductList();
        resetForm();
    });
}

if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const username = document.getElementById('admin-username').value.trim();
        const password = document.getElementById('admin-password').value;

        const { ok, status, data } = await apiRequest('auth.php', {
            method: 'POST',
            body: JSON.stringify({ action: 'login', username, password })
        });

        if (!ok) {
            const message = status === 429
                ? 'Trop de tentatives. Réessayez dans une minute.'
                : 'Nom d’utilisateur ou mot de passe incorrect.';
            setInfoMessage(loginMessage, message, true);
            return;
        }

        isAuthenticated = true;
        csrfToken = data.csrfToken || csrfToken;
        setInfoMessage(loginMessage, 'Connexion réussie.', false);
        updateAccessView();
        await fetchCategories();
        populateCategorySelect();
        renderCategoryList();
        await fetchCatalog();
        renderProductList();
        resetForm();
    });
}

if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        await apiRequest('auth.php', {
            method: 'POST',
            body: JSON.stringify({ action: 'logout' })
        });
        isAuthenticated = false;
        updateAccessView();
        setInfoMessage(loginMessage, 'Déconnexion effectuée.', false);
    });
}

if (passwordForm) {
    passwordForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        const strongPasswordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{10,}$/;
        if (!strongPasswordPattern.test(newPassword)) {
            setInfoMessage(passwordMessage, 'Le nouveau mot de passe doit contenir au moins 10 caractères, avec majuscule, minuscule, chiffre et symbole.', true);
            return;
        }

        if (newPassword !== confirmPassword) {
            setInfoMessage(passwordMessage, 'Les nouveaux mots de passe ne correspondent pas.', true);
            return;
        }

        const { ok, data } = await apiRequest('auth.php', {
            method: 'POST',
            body: JSON.stringify({ action: 'change-password', currentPassword, newPassword })
        });

        if (!ok) {
            const message = data.error === 'invalid_current_password'
                ? 'Le mot de passe actuel est incorrect.'
                : 'La mise à jour du mot de passe a échoué.';
            setInfoMessage(passwordMessage, message, true);
            return;
        }

        passwordForm.reset();
        setInfoMessage(passwordMessage, 'Mot de passe mis à jour avec succès.', false);
    });
}

function pingSession() {
    if (!isAuthenticated) return;
    apiRequest('auth.php', { method: 'POST', body: JSON.stringify({ action: 'ping' }) });
}

document.addEventListener('DOMContentLoaded', async () => {
    await refreshAuthStatus();
    updateAccessView();

    if (isAuthenticated) {
        await fetchCategories();
        populateCategorySelect();
        renderCategoryList();
        await fetchCatalog();
        renderProductList();
        resetForm();
    }

    let lastPing = Date.now();
    ['click', 'keydown'].forEach(eventName => {
        document.addEventListener(eventName, () => {
            if (Date.now() - lastPing < 60000) return;
            lastPing = Date.now();
            pingSession();
        });
    });
});
