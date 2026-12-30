# EEG Sinyallerinden Epileptik Nöbet Tespiti

BM 492 Tıbbi İstatistik ve Tıp Bilişimine Giriş – Dönem Projesi (Düzce Üniversitesi, Bilgisayar Mühendisliği)

**Grup:** Muhammet Sait ASLAN · Muhammed İsa ERKAN · Furkan ALABAŞ  
**Ders sorumlusu:** Dr. Öğr. Üyesi Tuba KARAGÜL YILDIZ

<p align="center">
  <img src="sekiller/sekil_web_panel.png" alt="Canlı eğitim paneli" width="850"><br>
  <em>Canlı eğitim paneli: model, hiç görmediği bir hastada (chb01) test ediliyor. Bu hasta kolay bir örnektir; genel başarı sonuç tablosundadır.</em>
</p>

Otomatik nöbet tespiti bir **tanı testi** olarak ele alınmış; uzmanın nöbet işareti altın standart kabul edilmiştir.
Kullanılan yöntemler:
- duyarlılık, özgüllük, PKD/NKD, benzerlik oranları, ROC/DeLong ve Bayes (prevalans) analizi,
- klasik yöntemler: eşik, lojistik regresyon, rastgele orman, SVM, YSA,
- spektrogram görüntüleriyle eğitilen derin öğrenme modelleri (2D-CNN, 1D-CNN).

Tüm modeller, bir hastayı tamamen dışarıda bırakan doğrulamayla (LOPO) karşılaştırılmıştır.

## Veri
CHB-MIT Scalp EEG Database (PhysioNet, ODC-By). Projede 10 pediatrik hasta (chb01, 02, 03, 05, 08, 11, 14, 18, 20, 22) kullanıldı: 52 kayıt, 55 nöbet, 44.822 adet 4 saniyelik epok.
Ham veri (~2,1 GB) depoya **dahil değildir**. Aynı klasör yapısıyla indirilip ortam değişkeniyle gösterilmelidir:

```
set EPI_VERI=C:\yol\epilepsi_veri      # chbXX\chbXX-summary.txt, chbXX\*.edf, SUBJECT-INFO
```

<p align="center">
  <img src="sekiller/sekil_eeg_ornek.png" alt="Örnek EEG kaydı" width="700"><br>
  <em>Gerçek bir kayıttan örnek: üstte nöbet başlangıcı, altta bir saat boyunca sinyal gücü. Turuncu alan nöbettir.</em>
</p>

## Nasıl çalışıyor?
<p align="center">
  <img src="sekiller/sekil_akis.png" alt="İş akışı" width="850"><br>
  <em>Verinin alınmasından sonuçların değerlendirilmesine kadar on adım.</em>
</p>

Derin öğrenme için her EEG parçası bir zaman-frekans görüntüsüne çevrilir:

<p align="center">
  <img src="sekiller/sekil_goruntu_isleme.png" alt="Görüntü işleme adımları" width="850"><br>
  <em>Üst sıra nöbet dışı, alt sıra nöbet: ham sinyal, spektrogram, hastaya göre normalize görüntü ve eğitimde kullanılan veri artırma.</em>
</p>

<p align="center">
  <img src="sekiller/sekil_derin_mimari.png" alt="Derin öğrenme mimarisi" width="800"><br>
  <em>Derin öğrenme modelinin yapısı.</em>
</p>

## Etik ve veri
Yalnızca açık erişimli, kimliksizleştirilmiş veri kullanıldı. Sistem bir tanı aracı değil, karar destek prototipidir.

## Klasörler
| Klasör | İçerik |
|---|---|
| `kod/` | Analiz hattı (01–11), ortak modüller (`ortak.py`, `istatistik_araclari.py`, `derin_model.py`, `olay_degerlendirme.py`, `rapor_yardimci.py`) |
| `web/` | Canlı eğitim ve karar destek paneli (FastAPI + WebSocket; grafik kütüphanesi yerel, internetsiz çalışır) |
| `sonuclar/` | 10 hastalık analizin tüm tabloları (CSV/JSON) ve model skorları |
| `sekiller/` | Rapor ve sunum şekilleri (PNG) |

## İki sürüm
| Sürüm | Yer | Panel adresi |
|---|---|---|
| Python betikleri (`.py`) | depo kökü | `http://127.0.0.1:8000` |
| Jupyter not defterleri (`.ipynb`) | `notebook_surumu/` | `http://127.0.0.1:8010` |

İki sürümün kodu aynıdır. Portları ve model önbellekleri ayrı olduğu için aynı anda çalışabilirler.

## Çalıştırma
```
cd kod
python 01_oznitelik_cikarimi.py    # EDF -> öznitelikler
python 10_goruntu_veri.py          # STFT spektrogram görüntüleri (EPI_VERI\onbellek)
python 02_istatistik_analizi.py    # hipotez testleri, ROC, tanı testi, lojistik regresyon
python 03_siniflandirma.py         # klasik modeller, LOPO (~30 dk)
python 11_derin_ogrenme.py         # 2D/1D-CNN, LOPO (GPU ile ~25 dk), DeLong/McNemar/Friedman
python 04_eeg_ve_akis_sekilleri.py
cd ..
python web/sunucu.py               # http://127.0.0.1:8000 – canlı eğitim paneli
```
Belgeler: `07` (sayılar) → `05` (rapor) · `08` (sunum, Node.js `pptxgenjs`) · `09` (soru-cevap) → `06` (PDF; Word ve PowerPoint gerekir).

## Başlıca sonuçlar (10 hasta, LOPO)
| Yöntem | AUC (%95 GA) | Yakalanan nöbet | Yanlış alarm / 24 sa |
|---|---|---|---|
| SVM – hasta-içi normalize (en iyi klasik) | 0,931 (0,919–0,942) | 53/55 | 338 |
| 1D-CNN (ham EEG) | 0,915 | 44/55 | 349 |
| CNN topluluğu (2D + 1D) | 0,914 | 44/55 | 262 |
| Tek eşik (log güç) – normalize | 0,914 | 45/55 | 259 |
| 2D-CNN (spektrogram) | 0,890 | 45/55 | 225 |

<p align="center">
  <img src="sekiller/sekil_derin_roc.png" alt="ROC eğrileri" width="520"><br>
  <em>Görülmemiş hastalarda ROC eğrileri. Eğri sol üst köşeye ne kadar yakınsa yöntem o kadar iyidir.</em>
</p>

- Hasta bazında yöntemler arasında anlamlı fark var: Friedman χ²(7) = 18,37, p = 0,010.
- Ancak derin modellerle en iyi klasik model arasındaki ikili farklar, Holm düzeltmesinden sonra anlamlı değil (Wilcoxon).
- 2D-CNN en az yanlış alarmı veriyor.
- En zor hasta chb14: tek güç eşiği tersine çalışıyor (AUC 0,08). 2D-CNN 0,67'ye, normalize SVM 0,90'a ulaşıyor.

<p align="center">
  <img src="sekiller/sekil_hasta_auc.png" alt="Hasta bazında AUC" width="850"><br>
  <em>Yöntemlerin her hastadaki başarısı. Hastaların çoğunda yöntemler yakın, zor hastalarda ayrışıyor.</em>
</p>

Yöntemlerin kısa açıklaması: [modeller.md](modeller.md)

## Canlı panel
`PANELI_BASLAT.bat` dosyasına çift tıklayın. Model ve test hastası seçilip eğitim başlatılır; eğitim bitince zaman çizelgesi, alarmlar ve modelin baktığı bölgeler (Grad-CAM) gösterilir.

<p align="center">
  <img src="sekiller/sekil_web_panel_sonuc.png" alt="Panelde sonuç ekranı" width="850"><br>
  <em>Eğitim sonrası: turuncu alan uzmanın işaretlediği nöbet, üçgenler modelin alarmları.</em>
</p>
