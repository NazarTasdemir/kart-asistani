# Kart Asistanı (mobil sürüm)

Telefona yüklenebilen, internetsiz çalışan web uygulaması (PWA). Sunucu gerektirmez:
cümle motoru ve sinir ağı telefonun içinde çalışır.

## Yayımlama

Bu klasörün içindekiler HTTPS destekleyen herhangi bir statik siteye (örneğin GitHub Pages) yüklenir.

## iPhone'a kurma

1. Adresi Safari'de aç.
2. Paylaş → Ana Ekrana Ekle.
3. Özel kartları ana ekrandaki uygulamayı açtıktan sonra ekle.

## Dosyalar

| Dosya | Görevi | Python karşılığı |
|---|---|---|
| `dil.js` | Cümle motoru | `dil.py` |
| `oneri.js` | Sinir ağı ve kişiselleştirme | `tahmin.py`, `kisisel.py` |
| `depo.js` | Geçmiş ve özel kartlar (telefonda) | `depo.py` |
| `uygulama.js`, `index.html`, `stil.css` | Ekran | `static/` |
| `veriler.json` | Kartlar ve eğitilmiş model | `mobil_aktar.py` üretir |
| `sw.js` | İnternetsiz çalışma | `mobil_aktar.py` üretir |

Model Python'da eğitilir. Bu klasörde veya Python sürümünde bir şey değişince `kart-asistani`
klasöründe `python mobil_aktar.py` çalıştırılır, yoksa telefonlar eski sürümü göstermeye devam eder.

## Python sürümüyle karşılaştırma

7.840 kart dizisinde cümleler, açıklamalar, ikinci anlamlar ve öneriler birebir aynı çıktı.
Tekrarlamak için: `kart-asistani/testler/mobil_beklenen.py` dosyasının başındaki adımlar.

## Kaynak

Piktogramlar: Sergio Palao. Kaynak: ARASAAC (https://arasaac.org), Aragon Hükümeti. Lisans: CC BY-NC-SA.
