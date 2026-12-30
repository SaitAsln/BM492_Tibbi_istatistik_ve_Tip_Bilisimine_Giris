
# Model Karşılaştırma Notları

Hazırlayan: Furkan Alabaş

## Nasıl test ettik?
Her seferinde bir hastayı tamamen ayırdık. Model o hastayı hiç görmeden eğitildi ve
yalnızca onun üzerinde test edildi. Bunu 10 hasta için tekrarladık.

## Sonuçlar

| Yöntem | AUC | Yakalanan nöbet | Yanlış alarm / gün |
|---|---|---|---|
| **SVM** | **0,931** | **53/55** | 338 |
| Rastgele orman | 0,917 | 53/55 | 326 |
| 1D-CNN (ham EEG) | 0,915 | 44/55 | 349 |
| Tek eşik (güç) | 0,914 | 45/55 | 259 |
| CNN topluluğu | 0,914 | 44/55 | 262 |
| Lojistik regresyon | 0,899 | 45/55 | 258 |
| Yapay sinir ağı | 0,896 | 46/55 | 307 |
| 2D-CNN (spektrogram) | 0,890 | 45/55 | **225** |

Klasik yöntemlerde her hasta kendi normaline göre ölçeklendi. AUC 0,5 ise rastgele,
1 ise kusursuz ayırma demektir.

## Yöntemler kısaca
- **SVM:** Nöbet ile nöbet dışını en geniş boşlukla ayıran sınırı bulur.
- **2D-CNN:** EEG'den üretilen zaman-frekans resminde desen arar.
- **1D-CNN:** Aynı işi doğrudan ham sinyal üzerinde yapar.

## Ne öğrendik?
- En iyi yöntem SVM oldu. Hazır 12 özelliği kullandığı için az veride avantajlı.
- Derin öğrenme SVM'yi geçemedi; 10 hasta bunun için az.
- Hasta bazında SVM ile CNN'ler arasındaki fark istatistiksel olarak anlamlı değil.
  Kesin konuşmak için daha çok hasta gerekiyor.
- En zor hasta chb14: tek eşik 0,08, 2D-CNN 0,67, SVM 0,90 AUC aldı.

## En büyük eksik
Günde 338 yanlış alarm çok fazla. Bu yüzden sistem tanı aracı değil, doktora önce
nereye bakacağını gösteren bir yardımcıdır.

İlgili kod: `kod/03_siniflandirma.py` ve `kod/11_derin_ogrenme.py`
