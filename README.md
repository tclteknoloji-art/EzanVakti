# Ezan Vakti (PWA)

Sade, reklamsız, yalnızca namaz vakitlerine odaklanan **Güneş Yayı (Kronograf)** tasarımlı Progressive Web App (PWA).

## Özellikler
- **Güneş Yayı (Kronograf):** OLED koyu tema üzerinde mevcut vaktin başlangıçtan bitişe ilerleyişi, kalan dakika ve `SS:DD:SN` geri sayımı.
- **Dinamik Renk Geçişi:**
  - Normal vakit: **Turkuaz**
  - Vakit azaldıkça: **Turuncu → Kırmızı** (son 5 dakikada hafif uyarı nabzı)
  - Kerahat vakti (Güneş doğuşu, Öğle öncesi, Gün batımı): **Tam Bordo**
- **Başlangıç – Bitiş Tablosu:** Tüm 6 vakit (`İmsak`, `Güneş`, `Öğle`, `İkindi`, `Akşam`, `Yatsı`) için net başlangıç ve bitiş saatleri.
- **Otomatik Konum (GPS) & İl/İlçe Arama:** Konum izniyle bulunduğunuz il/ilçeyi otomatik eşleştirir; izin yoksa Türkiye'nin 81 ili ve tüm ilçelerinde Türkçe uyumlu arama sunar.
- **Diyanet Verisi & Çevrimdışı Destek:** Aylık Diyanet vakitlerini önbelleğe alır ve Service Worker ile internetsiz çalışır.
- **Ana Ekrana Ekle (PWA):** iOS Safari ve Android Chrome'dan ana ekrana eklenip tam ekran uygulama gibi kullanılabilir.

## Geliştirme

```bash
npm install
npm run dev
```

## Üretim Derlemesi

```bash
npm run build
npm run preview
```