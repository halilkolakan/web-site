# Dil Değiştirme Sistemi Rehberi

## Nasıl Çalışır?

Site, JavaScript kullanarak **localStorage**'de kullanıcının dil tercihini kaydeder. Sayfa yüklendiğinde, kaydedilen dil otomatik olarak uygulanır.

### Tercüme Ekleme

`assets/js/language-switcher.js` dosyasında bulunan `translations` nesnesine yeni çeviriler ekleyin:

```javascript
const translations = {
    fr: {
        key_name: "Fransızca metin",
        ...
    },
    en: {
        key_name: "English text",
        ...
    },
    pt: {
        key_name: "Texto em português",
        ...
    }
};
```

### HTML'de Kullanım

```html
<!-- Metin için -->
<h1 data-i18n="key_name">Varsayılan Metin</h1>

<!-- Placeholder için -->
<input data-i18n-placeholder="key_name" placeholder="Varsayılan">

<!-- Düğme metni -->
<button data-i18n="key_name">Varsayılan</button>
```

### Dil Değiştirme

`language-switcher.js` tarafından otomatik olarak işlenir. Kullanıcı bir dil düğmesine tıkladığında:

1. `currentLanguage` değişkeni güncellenir
2. `localStorage`'de kaydedilir
3. Sayfadaki tüm `data-i18n` ve `data-i18n-placeholder` öğeleri güncellenir

---

## Ürün Ekleme Rehberi

`assets/js/main.js` dosyasında `products` nesnesini düzenleyin:

### Örnek

```javascript
const products = {
    fr: [
        {
            id: 1,
            name: "Robe Élégante",
            description: "Açıklama...",
            price: "89,99€",
            category: "Robes"
        }
    ],
    en: [
        {
            id: 1,
            name: "Elegant Dress",
            description: "Description...",
            price: "$89.99",
            category: "Dresses"
        }
    ],
    pt: [
        {
            id: 1,
            name: "Vestido Elegante",
            description: "Descrição...",
            price: "R$ 89,99",
            category: "Vestidos"
        }
    ]
};
```

---

## Resim Ekleme

Ürün resimlerini `assets/images/` klasörüne koyun ve `main.js`'de dosya yolunu güncelleyin:

```javascript
// main.js içinde
const productImage = `assets/images/product-${product.id}.jpg`;
```

---

## CSS Özelleştirme

`assets/css/style.css`'de renkler ve tasarım değişkenleri:

```css
:root {
    --primary-color: #2c3e50;      /* Ana renk */
    --secondary-color: #e74c3c;    /* İkincil renk */
    --accent-color: #f39c12;       /* Vurgu rengi */
    --light-gray: #ecf0f1;
    --dark-gray: #34495e;
    --text-color: #333;
}
```

---

## İletişim Formu Gönderimi

Şu an form, JavaScript ile doğrulama yaparak mesaj gösterir. 

**Backend entegrasyonu için**:
1. `main.js`'de `handleContactForm` fonksiyonunu güncelleyin
2. Bir PHP, Node.js veya başka bir backend hizmetine POST isteği gönderin

Örnek:
```javascript
fetch('/api/contact', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name, email, message })
})
.then(response => response.json())
.then(data => console.log('Başarı:', data));
```

---

## Hızlı Başlangıç

1. **Yerel Test**: `index.html` dosyasını tarayıcıda açın
2. **Dil Değiştirme**: Sağ üstteki dil düğmelerine tıklayın
3. **Ürün Düzenleme**: `main.js`'de ürünleri değiştirin
4. **Çeviri Ekleme**: `language-switcher.js`'de metin ekleyin

---

## Sorun Giderme

**Çeviriler Görmüyorum**:
- Tarayıcının cache'sini temizleyin
- localStorage'ı kontrol edin: `localStorage.getItem('language')`

**Ürünler Görünmüyor**:
- Browser console'da hata olup olmadığını kontrol edin (F12)
- `main.js`'de `displayProducts()` fonksiyonunu kontrol edin

**Stil Uygulanmıyor**:
- `style.css` yolunun doğru olduğunu kontrol edin
- CSS dosyasında sözdizimi hatası olup olmadığını kontrol edin

---

Sorularınız için iletişim sayfasını ziyaret edin!
