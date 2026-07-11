@echo off
REM La Mode Sabrina - Windows Başlangıç Dosyası

echo.
echo ====================================
echo La Mode Sabrina - Proje Hazırlama
echo ====================================
echo.

REM Klasör yapısını kontrol et
echo Klasor yapisi kontrol ediliyor...

if not exist "assets\css" mkdir assets\css
if not exist "assets\js" mkdir assets\js
if not exist "assets\images" mkdir assets\images
if not exist "assets\fonts" mkdir assets\fonts
if not exist "fr\produits" mkdir fr\produits
if not exist "en\products" mkdir en\products
if not exist "pt\produtos" mkdir pt\produtos

echo.
echo ✓ Klasorler olusturuldu!
echo.

REM Dosyaları kontrol et
if exist "index.html" (
    echo ✓ index.html bulundu
) else (
    echo ! index.html bulunamadi
)

if exist "assets\css\style.css" (
    echo ✓ style.css bulundu
) else (
    echo ! style.css bulunamadi
)

if exist "assets\js\language-switcher.js" (
    echo ✓ language-switcher.js bulundu
) else (
    echo ! language-switcher.js bulunamadi
)

if exist "assets\js\main.js" (
    echo ✓ main.js bulundu
) else (
    echo ! main.js bulunamadi
)

echo.
echo ====================================
echo Basarili! Siteniz hazir.
echo Tarayicinizda acmak icin:
echo http://localhost:8000 (veya)
echo file:///YolunuzuGirin/index.html
echo ====================================
echo.

pause
