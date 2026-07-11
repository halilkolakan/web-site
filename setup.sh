#!/bin/bash
# La Mode Sabrina - Başlangıç Dosyası

# Klasör yapısını kontrol et
echo "✓ La Mode Sabrina Proje Yapısı Kontrol Ediliyorum..."

# Gerekli klasörlerin varlığını kontrol et
REQUIRED_DIRS=(
    "assets/css"
    "assets/js"
    "assets/images"
    "assets/fonts"
    "fr/produits"
    "en/products"
    "pt/produtos"
)

for dir in "${REQUIRED_DIRS[@]}"; do
    if [ -d "$dir" ]; then
        echo "✓ $dir var"
    else
        echo "✗ $dir YOK - oluşturuluyor..."
        mkdir -p "$dir"
    fi
done

# Gerekli dosyaları kontrol et
REQUIRED_FILES=(
    "index.html"
    "assets/css/style.css"
    "assets/js/language-switcher.js"
    "assets/js/main.js"
    "fr/contact.html"
    "en/contact.html"
    "pt/contact.html"
    "README.md"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✓ $file var"
    else
        echo "⚠ $file YOK"
    fi
done

echo ""
echo "✓ Hazır! Sitenizi tarayıcıda açın: open index.html"
