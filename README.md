# La Mode Sabrina - Web Sitesi Proje Belgeleri

## 📋 Proje Özeti
**La Mode Sabrina**, üç dilde (Fransızca, İngilizce, Portekizce) hizmet veren, ürün kataloğu ve iletişim bilgileri içeren bir moda/tekstil web sitesidir. Bu proje statik HTML/CSS/JavaScript ile inşa edilmiştir ve herhangi bir backend'e ihtiyaç duymamaktadır.

---

## 📁 Klasör Yapısı

```
la-mode-sabrina/
├── index.html                    # Ana sayfa (başlangıç noktası)
├── assets/                       # Tüm kaynaklar
│   ├── css/
│   │   └── style.css            # Global stil ve responsive tasarım
│   ├── js/
│   │   ├── language-switcher.js # Dil değiştirme sistemi
│   │   └── main.js              # Ürün ve form işlemleri
│   ├── images/                  # Ürün görselleri (boş)
│   └── fonts/                   # Özel fontlar (boş)
├── fr/                          # Fransızca versiyonu
│   ├── index.html               # Fransızca ana sayfa
│   ├── contact.html             # İletişim sayfası
│   └── produits/                # Ürün sayfaları (opsiyonel)
├── en/                          # İngilizce versiyonu
│   ├── index.html               # İngilizce ana sayfa
│   ├── contact.html             # İletişim sayfası
│   └── products/                # Ürün sayfaları (opsiyonel)
├── pt/                          # Portekizce versiyonu
│   ├── index.html               # Portekizce ana sayfa
│   ├── contact.html             # İletişim sayfası
│   └── produtos/                # Ürün sayfaları (opsiyonel)
└── README.md                    # Bu dosya
```

---

## 🌍 Çok Dilli Destek

Sitede **otomatik dil değiştirme** sistemi mevcuttur:
- **FR** - Fransızca (Varsayılan)
- **EN** - İngilizce
- **PT** - Portekizce

Dil seçimi **localStorage**'de kaydedilir ve sayfa yüklendiğinde otomatik olarak uygulanır.

---

## 📱 Ana Bölümler

### 1. **Başlık (Header)**
- Logo / Site Adı
- Navigasyon Menüsü
- Dil Değiştirme Butonları

### 2. **Kahraman Bölümü (Hero)**
- Sitenin hoş geldin metni
- "Ürünleri Keşfet" düğmesi

### 3. **Ürünler Bölümü**
- 4 örnek ürün kartı
- Her ürün: Ad, Açıklama, Fiyat, "Daha Fazla Bilgi" Düğmesi
- Dinamik olarak dillendirilir

### 4. **İletişim Bölümü**
- E-posta, Telefon, Adres bilgileri
- İletişim Formu (Ad, E-posta, Telefon, Mesaj)
- Form gönderimi onay mesajı

### 5. **Altbilgi (Footer)**
- Telif Hakkı Metni

---

## 🎨 Tasarım Özellikleri

- **Responsive Tasarım**: Mobil, tablet ve masaüstü cihazlarda uyumlu
- **Modern Renkler**: Profesyonel ve çekici renk şeması
- **Kullanıcı Dostu**: Kolay navigasyon ve anlaşılır arayüz
- **Hızlı Yükleme**: Hafif dosya boyutu

---

## 🔧 Teknik Detaylar

### Kullanılan Teknolojiler
- **HTML5**: Semantik yapı
- **CSS3**: Modern stil ve grid sistemi
- **JavaScript (Vanilla)**: Herhangi bir framework olmadan

### Önemli Dosyalar

#### `language-switcher.js`
```javascript
// Özellikler:
- Üç dilde tam çeviri sistemi
- localStorage ile dil ayarlarını kaydetme
- Otomatik sayfa dilini güncelleme
- data-i18n attributes kullanarak metinleri değiştirme
```

#### `main.js`
```javascript
// Özellikler:
- Ürünleri dinamik olarak yükleme
- İletişim formu gönderimi işleme
- Smooth scroll efektleri
- Ürün filtreleme (opsiyonel)
```

#### `style.css`
```css
// Özellikler:
- Mobile-first tasarım
- CSS Grid ve Flexbox kullanımı
- Hover efektleri ve geçişler
- Media queries ile responsive tasarım
```

---

## 📝 Ürün Ekleme Rehberi

Yeni ürün eklemek için `main.js` dosyasında `products` nesnesini güncelleyin:

```javascript
const products = {
    fr: [
        {
            id: 1,
            name: "Ürün Adı",
            description: "Ürün açıklaması",
            price: "Fiyat",
            category: "Kategori"
        },
        // Diğer ürünler...
    ],
    en: [
        // İngilizce versiyonları...
    ],
    pt: [
        // Portekizce versiyonları...
    ]
};
```

---

## 📧 İletişim Bilgileri Güncelleme

`index.html` ve `contact.html` dosyalarında iletişim bilgilerini güncelleyin:
- Email: `info@lamodesabrina.com`
- Telefon: `+33 1 23 45 67 89`
- Adres: `123 Rue de la Mode, 75001 Paris, France`

---

## 🚀 Sitenin Başlatılması

1. **Local olarak**: Herhangi bir web tarayıcısında `index.html` dosyasını açın
2. **Server üzerinde**: Dosyaları bir web sunucusuna yükleyin

---

## ✅ Özellikler Kontrol Listesi

- [x] Çok dilli destek (FR, EN, PT)
- [x] Responsive tasarım
- [x] Ürün kataloğu
- [x] İletişim formu
- [x] Dinamik dil değiştirme
- [x] localStorage desteği
- [x] Smooth scroll
- [x] Modern UI/UX

---

## 🔮 Gelecek Geliştirmeler (Opsiyonel)

- [ ] Ürün detay sayfaları
- [ ] Dinamik ürün resim galerisi
- [ ] Backend API entegrasyonu
- [ ] E-posta gönderme sistemine bağlama
- [ ] Admin paneli
- [ ] Kullanıcı yorum sistemi
- [ ] SEO optimizasyonu
- [ ] Veritabanı entegrasyonu

---

## 📞 Destek & İletişim

Herhangi bir sorunuz varsa, iletişim sayfasındaki bilgileri kullanarak bize ulaşabilirsiniz.

---

**Son Güncelleme**: 2024  
**Versiyon**: 1.0  
**Durum**: Aktif Geliştirme
