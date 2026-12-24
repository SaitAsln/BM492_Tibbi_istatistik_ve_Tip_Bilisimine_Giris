# BM 492 – EEG ile Epileptik Nöbet Tespiti (Dönem Projesi)

## Teslim dosyaları
| Dosya | Açıklama |
|---|---|
| `Epilepsi_Nobet_Tespiti_Proje_Raporu.docx` / `.pdf` | Proje raporu (kapak, özet/abstract, içindekiler, 6 bölüm, 38 kaynak, ekler) |
| `Epilepsi_Nobet_Tespiti_Sunum.pptx` / `.pdf` | Sunum: 17 ana + 3 yedek slayt, her slaytta konuşmacı notu ve süre |
| `Sunum_Konusma_Plani_ve_Soru_Cevap.docx` / `.pdf` | Zaman planı, sunum kontrol listesi, 18 olası soru ve yanıtı |

**Grup:** Muhammet Sait ASLAN (211001079), Muhammed İsa ERKAN (221001019), Furkan ALABAŞ (221001077).
Adlar `kod/ortak.py` içindeki `UYELER` listesinden gelir (rapor kapağı, Ek F, 1. slayt, konuşmacı notları, konuşma planı).
Sunum konuşmacıları bu sıradadır: K1 slayt 1–6, K2 slayt 7–11, K3 slayt 12–16.
Raporda değişiklik yaparsanız Word'de `Ctrl+A` → `F9` ile içindekiler ve şekil/tablo listelerini güncelleyin.

## Analizi yeniden üretmek
Veri: PhysioNet CHB-MIT (chb01, chb03, chb05, chb08 nöbetli kayıtları) → `C:\Users\muham\epilepsi_veri`
(başka bir klasör için `EPI_VERI` ortam değişkenini ayarlayın).

```
cd kod
python 01_oznitelik_cikarimi.py      # EDF -> sonuclar/oznitelikler.csv (~1 dk)
python 02_istatistik_analizi.py      # istatistikler, ROC, tanı testi, lojistik regresyon
python 03_siniflandirma.py           # hasta-dışarıda-bırak model karşılaştırması (~1 dk)
python 04_eeg_ve_akis_sekilleri.py   # örnek EEG ve iş akışı şekilleri
python 05_rapor_olustur.py           # rapor .docx
python 06_word_guncelle_pdf.py ..\Epilepsi_Nobet_Tespiti_Proje_Raporu.docx   # alanları güncelle + PDF (Word gerekir)
python 07_sunum_verisi.py            # sunum sayıları
node   08_sunum_olustur.js <apply_theme.js>   # sunum .pptx (pptxgenjs gerekir)
python 09_sunum_rehberi.py           # konuşma planı ve soru-cevap
```
Python 3.12: mne, numpy, scipy, pandas, statsmodels, scikit-learn, matplotlib, python-docx, pywin32.
