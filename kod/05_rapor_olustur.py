"""5. adım: Dönem projesi rehberine uygun kısa rapor (5–10 sayfa). Sayılar sonuclar/ klasöründen okunur."""
import json
import sys
from pathlib import Path

import pandas as pd
from docx.enum.text import WD_ALIGN_PARAGRAPH as HZ
from docx.shared import Cm

sys.path.insert(0, str(Path(__file__).parent))
from kaynakca import KAYNAKLAR as KUNYE  # noqa: E402
from ortak import PROJE, SEKIL, SONUC, UYELER  # noqa: E402
from rapor_yardimci import (MAVI, Kaynaklar, Sayac, akademik_tablo, baslik, belge_olustur, madde,  # noqa: E402
                            paragraf, sayfa_no_altbilgi, sayfa_sonu, sekil, tablo_basligi)

V = json.loads((SONUC / "sunum_verisi.json").read_text(encoding="utf-8"))
D = V["dl"]
M = {m["ad"].split(" (")[0].split(" –")[0]: m for m in D["modeller"]}
SVM, C2, C1 = M["SVM"], M["2D-CNN"], M["1D-CNN"]
T14 = pd.read_csv(SONUC / "T14_model_karsilastirma.csv")
sv = T14[(T14.model == "SVM (RBF)") & (T14.oznitelik_olcekleme != "Ham")].iloc[0]
tam = lambda x: f"{int(x):,}".replace(",", ".")  # noqa: E731
K, S, d = Kaynaklar(KUNYE), Sayac(), belge_olustur()
sayfa_no_altbilgi(d.sections[0], ilk_sayfa_farkli=True)


def P(t):
    q = paragraf(d, t, kaynak=K, boyut=11, sonra=6, satir_tek=True)
    q.paragraph_format.line_spacing = 1.12


def H(t, s=1):
    q = baslik(d, t, s)
    q.paragraph_format.space_before = Cm(0.35 if s == 1 else 0.2)
    q.paragraph_format.space_after = Cm(0.12)


def L(liste):
    for m in liste:
        q = madde(d, m, kaynak=K)
        q.paragraph_format.line_spacing = 1.05
        for r in q.runs:
            r.font.size = 139700  # 11 pt


def T(baslikyazi, b, r, g, **kw):
    tablo_basligi(d, baslikyazi, S, kaynak=K)
    n = len(d.tables)
    akademik_tablo(d, b, r, g, kaynak=K, boyut=9.5, **kw)
    for satir in d.tables[n].rows[:-1]:      # tablo sayfaya bölünmesin
        for h in satir.cells:
            for q in h.paragraphs:
                q.paragraph_format.keep_with_next = True


def F(ad, yazi, gen):
    sekil(d, SEKIL / f"{ad}.png", yazi, S, genislik_cm=gen, kaynak=K)


# ------------------------------------------------------------------ kapak
for m, b, k, o in [("T.C.", 13, 1, 30), ("DÜZCE ÜNİVERSİTESİ", 14, 1, 0), ("BİLGİSAYAR MÜHENDİSLİĞİ BÖLÜMÜ", 13, 1, 0),
                   ("BM 492 – Tıbbi İstatistik ve Tıp Bilişimine Giriş", 12, 0, 40), ("2026–2027 Güz Dönem Projesi Raporu", 12, 0, 0)]:
    paragraf(d, m, hiza=HZ.CENTER, boyut=b, kalin=bool(k), once=o, sonra=3, satir_tek=True)
paragraf(d, "EEG SİNYALLERİNDEN EPİLEPTİK NÖBET TESPİTİ", hiza=HZ.CENTER, boyut=19, kalin=True, once=80, sonra=6, satir_tek=True, renk=MAVI)
paragraf(d, "Tanı testi değerlendirmesi, makine öğrenmesi ve web tabanlı karar destek prototipi", hiza=HZ.CENTER, boyut=13, sonra=80,
         satir_tek=True, renk=MAVI)
for a, n in UYELER:
    paragraf(d, f"{a} – {n}", hiza=HZ.CENTER, sonra=3, satir_tek=True)
paragraf(d, "Ders Sorumlusu: Dr. Öğr. Üyesi Tuba KARAGÜL YILDIZ", hiza=HZ.CENTER, once=40, sonra=50, satir_tek=True)
paragraf(d, f"**Özet.** Uzun EEG kayıtlarında nöbetleri otomatik işaretlemek için {V['n_hasta']} hastanın {V['kayit_saat']} saatlik açık erişimli kaydı "
         f"({V['nobet_n']} nöbet) incelendi. EEG'den hesaplanan ölçüler bir tanı testi gibi değerlendirildi; beş klasik yöntem ile derin öğrenme "
         f"modelleri, hiç görmedikleri hastalarda karşılaştırıldı. En iyi yöntem hastaya göre normalize edilmiş özniteliklerle çalışan destek vektör makinesi oldu "
         f"(AUC {SVM['auc']}; {SVM['olay']} nöbet). Yanlış alarm sayısı yüksek kaldığı için sistem tanı aracı değil, inceleme önceliği "
         f"öneren bir karar destek prototipidir.", boyut=11, sonra=4, satir_tek=True)
paragraf(d, "**Anahtar kelimeler:** epilepsi, EEG, ROC analizi, destek vektör makinesi, derin öğrenme, karar destek", boyut=11, satir_tek=True)
sayfa_sonu(d)

H("1. Problem Tanımı")
P("Epilepsi, tekrarlayan nöbetlerle seyreden kronik bir beyin hastalığıdır [@fisher2014]. Dünyada yaklaşık 50 milyon kişiyi etkiler [@who2024]; "
  "aktif epilepsi prevalansı bir meta-analizde binde 6,38, Bursa'da yapılan bir çalışmada binde 8,5 bulunmuştur [@fiest2017, @calisir2006]. "
  "Nöbetler elektroensefalografi (EEG) ile belgelenir, ancak kayıtlar günlerce sürebilir: 20 kanallı, 24 saatlik tek bir kayıt 400 milyondan fazla "
  "veri noktası içerir. Bunu uzmanın gözle taraması hem uzun sürer hem de yorum farklarına açıktır. Mevcut otomatik sistemlerin duyarlılığı "
  "%75–90, yanlış alarmı saatte 0,1–5 arasındadır [@baumgartner2018]; yani problem çözülmüş değildir.")
H("2. Projenin Amacı")
P("Amaç, EEG'den nöbet dönemlerini otomatik bulan yöntemlerin ne kadar güvenilir olduğunu istatistiksel olarak ölçmek ve sonucu hekime sunan bir "
  "prototip geliştirmektir. Şu sorulara yanıt arandı:")
L(["EEG öznitelikleri nöbet sırasında ve nöbet dışında farklı mı? Fark aynı nöbet içinde de görülüyor mu?",
   "Tek bir öznitelik tanı testi olarak nöbeti ayırt edebilir mi?",
   "Makine öğrenmesi, hiç görülmemiş hastada tek bir eşikten daha mı iyi?",
   "EEG'yi görüntüye çevirip derin öğrenme kullanmak ek yarar sağlıyor mu?"])
P("Literatürde Shoeb ve Guttag, aynı veri tabanında **her hasta için ayrı eğitilen** destek vektör makinesiyle (SVM) nöbetlerin %96'sını yakalamıştır "
  "[@shoeb2010]. Bu yaklaşım hastadan önceden nöbet kaydı ister. Ali ve arkadaşları, görülmemiş hastalarda ve sürekli kayıtta duyarlılığın %75,3'e "
  "düştüğünü göstermiştir [@ali2024]. Truong ve arkadaşları spektrogram görüntülerini evrişimli ağlarla işlemiştir [@truong2018]. "
  "Bu projede görülmemiş hasta senaryosu seçildi.")

H("3. Kullanılan Veri")
P("Veri, PhysioNet'te açık erişimle yayımlanan **CHB-MIT** kafa derisi EEG veri tabanından alındı [@goldberger2000, @shoeb2009]. "
  "Kayıtlar gerçek hastalara aittir, kimliksizleştirilmiştir ve ODC-By lisansıyla paylaşılmaktadır. Sentetik veri kullanılmadı.")
T("Kullanılan verinin özeti", ["Özellik", "Değer"],
  [["Hastalar", f"{V['n_hasta']} hasta ({V['n_kiz']} kız, {V['n_erkek']} erkek), {V['yas_min']}–{V['yas_max']} yaş; en az 3 nöbeti olanlardan amaçlı seçim"],
   ["Kayıtlar", f"Nöbet içeren {V['n_dosya']} dosya, {V['kayit_saat']} saat; 18 kanal, 256 Hz"],
   ["Nöbetler", f"{V['nobet_n']} nöbet; süre medyanı {V['sure_medyan']} sn (en kısa {V['sure_min']}, en uzun {V['sure_max']} sn)"],
   ["Analiz birimi", f"{V['n_epok']} adet 4 saniyelik parça (epok); {V['n_iktal']} tanesi nöbet ({V['orn_prev']})"],
   ["Hedef değişken", "Uzmanın nöbet işareti (nöbet / nöbet dışı) – altın standart"],
   ["Bağımsız değişkenler", "12 öznitelik: güç, çizgi uzunluğu, 5 göreli bant gücü (δ, θ, α, β, γ), spektral entropi, 2 Hjorth ölçüsü, basıklık, çarpıklık"]],
  [3.6, 12.4], hiza=["L", "L"])
P(f"Bu hastaların veri tabanındaki **tüm** kayıtlarında nöbetler sürenin yalnızca {V['nobet_yuku']}'sini oluşturur (saatte {V['nobet_hizi']} nöbet). "
  f"Nöbet içeren dosyalar seçildiği için örneklemde bu oran yaklaşık {V['orn_kat']} kat yüksektir; etkisi Bölüm 5.3'te ele alındı.")

F("sekil_eeg_ornek", "Örnek kayıt (chb01_03): nöbet başlangıcındaki EEG ve bir saat boyunca log güç; turuncu alan nöbet", 12.5)
H("4. Yöntem")
P("Sistem **Girdi → İşleme/Analiz → Çıktı → Kullanıcıya Sunum** akışıyla kuruldu:")
T("Sistemin akışı", ["Girdi", "İşleme / analiz", "Çıktı", "Kullanıcıya sunum"],
  [["EEG kaydı (EDF dosyası), uzman işaretleri", "Filtre (0,5–40 Hz), 4 sn epok, 12 öznitelik veya spektrogram, model", "Her epok için nöbet olasılığı, alarm, performans ölçütleri",
    "Web paneli: zaman çizelgesi, ROC, 2×2 tablo, açıklama görüntüleri"]], [3.7, 4.6, 3.9, 3.8], hiza=["L"] * 4)
H("4.1. İstatistiksel analiz", 2)
L(["**Tanımlayıcı istatistik ve normallik:** Shapiro-Wilk ve Lilliefors testleri tüm dağılımlarda normalliği reddettiği için parametrik olmayan testler seçildi.",
   "**Grup karşılaştırması:** Nöbet ile nöbet dışı epoklar için Mann-Whitney U; dört nöbet fazı için Kruskal-Wallis ve ANOVA. Çoklu testlerde Holm düzeltmesi yapıldı [@holm1979].",
   "**Nöbet düzeyinde Wilcoxon testi:** Komşu epoklar birbirinden bağımsız değildir. Bu yüzden her nöbet kendi öncesindeki 5 dakikayla karşılaştırıldı.",
   "**Tanı testi analizi:** ROC eğrisi, AUC (DeLong güven aralığı) [@delong1988], Youden kesim noktası [@youden1950], duyarlılık, özgüllük, pozitif ve negatif kestirim değeri (PKD, NKD).",
   "**Lojistik regresyon:** Çoklu doğrusallık varyans şişirme faktörüyle (VIF) giderildi."])
H("4.2. Makine öğrenmesi ve derin öğrenme", 2)
P("Beş klasik yöntem denendi: tek eşik (log güç), lojistik regresyon, rastgele orman, SVM ve yapay sinir ağı (YSA). Öznitelikler hem ham hem de "
  "**hasta-içi normalize** hâliyle kullanıldı: her değer, hastanın kendi medyanı ve çeyrekler arası aralığıyla ölçeklendi; nöbet etiketi kullanılmadı.")
P(f"Derin öğrenme için her epok, kısa zamanlı Fourier dönüşümüyle bir zaman-frekans **görüntüsüne** çevrildi (Şekil 2). Bu görüntüler 2 boyutlu, ham EEG ise "
  f"1 boyutlu bir evrişimli sinir ağına (2D-CNN, 1D-CNN) verildi. Veri az olduğu için ağlar küçük tutuldu ({D['param_2d']} ve {D['param_1d']} parametre) ve rastgele maskelemeyle "
  "veri artırma yapıldı [@park2019]. Modelin baktığı bölgeler Grad-CAM ile görselleştirildi [@selvaraju2017].")
F("sekil_goruntu_isleme", "Görüntü işleme adımları. Üst: nöbet dışı, alt: nöbet epoğu", 14.2)
P("**Eğitim/test ayrımı:** Hasta-dışarıda-bırak doğrulaması kullanıldı. Her seferinde bir hasta tamamen test için ayrıldı ve bu 10 kez tekrarlandı. Karar eşiği "
  "test hastasına bakılmadan seçildi. Rastgele bölme yapılsaydı aynı hastanın komşu epokları hem eğitimde hem testte yer alır, sonuç olduğundan iyi görünürdü.")
T("Kullanılan yöntemlerin avantajları ve sınırlılıkları", ["Yöntem", "Avantajı", "Sınırlılığı"],
  [["Tek eşik", "Çok basit, yorumlanabilir", "Gücün artmadığı nöbetlerde çalışmaz"],
   ["Lojistik regresyon", "Odds oranı verir, yorumlanabilir", "Doğrusal sınır; çoklu doğrusallığa duyarlı"],
   ["SVM, rastgele orman, YSA", "Doğrusal olmayan ilişkileri yakalar", "Kararı açıklamak daha zor"],
   ["CNN (2D ve 1D)", "Öznitelikleri veriden öğrenir", "Çok hasta verisi ister; ekran kartı gerekir"]], [4.0, 5.8, 6.2], hiza=["L"] * 3)
P("Uygulama Python ile yazıldı (MNE, SciPy, statsmodels, scikit-learn, PyTorch) [@gramfort2013, @pedregosa2011, @paszke2019]. Web paneli FastAPI ile geliştirildi.")

H("5. Sonuçlar")
H("5.1. İstatistiksel bulgular", 2)
P(f"Epok düzeyinde 12 öznitelikten {V['anlamli_epok']}'i nöbet sırasında anlamlı biçimde farklıdır; ancak yalnızca güç ve çizgi uzunluğunda etki büyüktür (|Cliff δ| ≥ 0,474). "
  f"Bağımsız birim olan nöbetlerle yapılan testte anlamlı öznitelik sayısı {V['anlamli_nobet']}'e iner. Çizgi uzunluğu {V['ll_artan']}, güç {V['g_artan']} nöbette artmıştır (p < 0,001). "
  f"Yani büyük örneklemde istatistiksel anlamlılık tek başına yeterli değildir. Çizgi uzunluğu dört faz arasında da farklıdır (Friedman χ²(3) = {V['friedman']}, p < 0,001). Güç ile çizgi uzunluğu "
  f"yüksek korelasyonludur (r = {V['r_ll_g']}). Lojistik regresyonda güçteki 1 standart sapmalık artış nöbet odds'unu {V['lr_or_g']} kat artırır.")
H("5.2. Güç özniteliğinin tanı testi olarak başarısı", 2)
P(f"En iyi tek öznitelik log güçtür: AUC = {V['auc_g']} (%95 GA {V['auc_g_ga']}). Youden kesiminde duyarlılık {V['se']}, özgüllük {V['sp']}, PKD {V['pkd']}, NKD {V['nkd']} bulundu "
  f"(a = {V['a']}, b = {V['b']}, c = {V['c']}, d = {V['d']}). Hastalar arasında fark büyüktür: {V['g_iyi_n']} hastada AUC 0,9'un üzerindeyken "
  f"{V['g_kotu_hasta']} hastasında {V['g_kotu_auc']}'dir. Bu hastada nöbet sırasında güç artmaz, azalır; test ters yönde çalışır.")
H("5.3. Prevalansın etkisi", 2)
P(f"PKD, nöbetin ne kadar sık görüldüğüne bağlıdır. Bayes teoremine göre gerçek nöbet oranında ({V['nobet_yuku']}) PKD {V['pkd_gercek']}'e düşer; pozitif çıkan yaklaşık her "
  f"{V['alarm_her']} epoktan biri gerçekten nöbettir. NKD ise {V['nkd_gercek']}'dir. Dolayısıyla test, nöbeti kanıtlamaktan çok nöbet olmayan bölümleri elemeye uygundur.")
H("5.4. Modellerin karşılaştırılması", 2)
T("Görülmemiş hastalarda performans (10 katlı hasta-dışarıda-bırak)", ["Yöntem", "AUC", "Accuracy", "Recall", "Özgüllük", "Precision", "F1", "Nöbet", "YA/gün"],
  [[m["ad"].replace(" – normalize", "").replace(" görüntüsü", ""), m["auc"], m["dogruluk"], m["se"], m["sp"], m["pkd"], m["f1"], m["olay"], m["ya24"]] for m in D["modeller"]],
  [3.9, 1.2, 1.8, 1.5, 1.8, 1.8, 1.1, 1.4, 1.5], kalin_satirlar=(3,),
  not_metni="Klasik yöntemler normalize özniteliklerle. Recall = duyarlılık, precision = PKD. Nöbet: yakalanan/toplam. YA/gün: 24 saatteki yanlış alarm. Kalın: en yüksek AUC.")
T("En iyi yöntemin (normalize SVM) karışıklık matrisi", ["", "Gerçek: nöbet", "Gerçek: nöbet dışı"],
  [["Tahmin: nöbet", f"{tam(sv.GP)} (GP)", f"{tam(sv.YP)} (YP)"], ["Tahmin: nöbet dışı", f"{tam(sv.YN)} (YN)", f"{tam(sv.GN)} (GN)"]], [4.5, 4.5, 4.5])
L([f"**En iyi yöntem SVM oldu:** {SVM['olay']} nöbeti medyan {SVM['gecikme']} saniye gecikmeyle yakaladı. Hasta-içi normalizasyon beş klasik yöntemin hepsinde AUC'yi artırdı.",
   "**Accuracy yanıltıcıdır:** Epokların yalnızca %2,4'ü nöbettir. Her epoğa “nöbet değil” diyen bir model bile %97,6 doğruluk alır ama hiçbir nöbeti yakalamaz. Bu yüzden AUC, recall ve F1'e bakılmalıdır.",
   f"**Derin öğrenme SVM'yi geçemedi.** Epok düzeyinde SVM'nin AUC'si daha yüksektir (DeLong, p ≤ 0,001). Hasta bazında yöntemler arasında genel bir fark vardır (Friedman χ²({D['fr_sd']}) = {D['fr_ki2']}, "
   f"p {D['fr_p']}) [@demsar2006], ancak SVM ile CNN'ler arasındaki ikili farklar anlamlı değildir. 2D-CNN en az yanlış alarmı verdi ({C2['ya24']}/gün), ama 8 nöbet daha az yakaladı.",
   f"**Eşik seçimi önemlidir:** SVM'de eşik yükseltildiğinde aynı sayıda nöbet {V['pareto_ya24']} yanlış alarmla yakalanabilmektedir. Bu eşik sonuçlara bakılarak bulunduğu için iyimser bir tahmindir."])
F("sekil_derin_roc", "Görülmemiş hastalarda ROC eğrileri", 8.6)
F("sekil_hasta_auc", "Yöntemlerin her test hastasındaki AUC değeri. Fark en çok chb14 hastasında görülüyor", 15.2)
H("5.5. Web paneli", 2)
P("Panelde kullanıcı modeli ve test hastasını seçer, model canlı olarak eğitilir. Kayıp eğrisi, ROC, 2×2 tablo ve güven aralıklı ölçütler her turda güncellenir. "
  "Eğitim bitince nöbet olasılığının zaman çizelgesi, alarmlar ve Grad-CAM görüntüleri gösterilir.")
F("sekil_web_panel", "Web panelinde tamamlanmış bir eğitim (2D-CNN, test hastası chb01). Bu hasta kolay bir örnektir; genel başarı Tablo 4'tedir", 13.2)

H("6. Tıbbi ve Bilişimsel Değerlendirme")
P(f"**Sonuç ne ifade ediyor?** Görülmemiş hastalarda nöbetlerin çoğu yakalanabiliyor, ancak günde {SVM['ya24']} yanlış alarm (saatte yaklaşık 14) literatürde bildirilen saatte 0,1–5 aralığının çok üzerindedir "
  "[@baumgartner2018]. Bu düzeyde alarm yorgunluğu oluşur; sistem gerçek zamanlı uyarı için hazır değildir.")
P("**Gerçek hayatta nasıl kullanılabilir?** En gerçekçi kullanım, kayıt bittikten sonra nörologa önce bakması gereken bölümleri göstermektir. Bu, klinik karar destek yaklaşımıyla "
  "uyumludur [@sutton2020]. Girdi standart EDF dosyası olduğu için EEG cihazlarından veri almak kolaydır; hastane sistemine HL7/FHIR ile bağlanması sonraki adım olabilir.")
P("**Sınırlılıklar.** (1) Yalnızca 10 hasta ve nöbet içeren kayıtlar kullanıldı; sürekli kayıtta sonuç daha kötü olabilir. (2) Kas ve hareket kaynaklı bozulmalar ayıklanmadı. "
  "(3) Hasta-içi normalizasyon kaydın tamamını kullanır; canlı izlemde başlangıçta bir ölçüm süresi gerekir. (4) Derin modellerde kapsamlı ayar araması yapılmadı. "
  "(5) 4 hastayla yaptığımız ilk denemede en iyi yöntem tek eşikti; 10 hastada sonuç değişti. Bu, küçük örneklemden genelleme yapmanın riskini gösterir.")

H("7. Etik ve Veri Güvenliği")
L(["**Hasta mahremiyeti ve anonimleştirme:** Yalnızca kimliksizleştirilmiş açık veri kullanıldı. Veride ad veya kimlik numarası yoktur; hastalar “chb01” gibi kodlarla gösterilir. Yeniden kimliklendirme girişiminde bulunulmadı, hiçbir hastadan veri toplanmadı.",
   "**KVKK:** Sağlık verisi, 6698 sayılı Kanun'un 6. maddesine göre özel nitelikli kişisel veridir [@kvkk]. Sistem gerçek hastalarla kullanılırsa kanuni bir işleme şartı, aydınlatma metni ve veri minimizasyonu gerekir.",
   "**Veri güvenliği:** Panel yalnızca yerel bilgisayarda (127.0.0.1) çalışır, veriyi dışarı göndermez. Ham veri GitHub deposuna konmadı. Klinik bir sürümde şifreleme, kullanıcı girişi, yetkilendirme ve erişim kaydı gerekir; prototipte bunlar yoktur.",
   "**Sorumluluk ve adalet:** Sistem nöbet kaçırabilir ve yanlış alarm verebilir; tanıyı hekim koyar. Örneklem çocuk ağırlıklı ve çoğunluğu kız olduğundan sonuçlar yetişkinlere genellenemez."])
H("8. Sonuç")
P(f"EEG gücü ve çizgi uzunluğu nöbetlerin çoğunda artar, ama tek bir ölçü her hastada çalışmaz. Görülmemiş hastalarda en iyi sonucu normalize SVM verdi (AUC {SVM['auc']}, {SVM['olay']} nöbet). "
  "10 hastalık veride derin öğrenme ek yarar sağlamadı. Sistem nöbet olmayan bölümleri eleyen bir tarama aracı olarak değerlidir; klinik kullanım için yanlış alarmların azaltılması ve sürekli kayıtlarda doğrulama gerekir.")

H("Kaynaklar")
for i, k in enumerate(K.sira, 1):
    q = paragraf(d, f"[{i}]  {KUNYE[k]}", hiza=HZ.LEFT, boyut=9, sonra=1, satir_tek=True)
    q.paragraph_format.left_indent, q.paragraph_format.first_line_indent = Cm(0.8), Cm(-0.8)
yol = PROJE / "Epilepsi_Nobet_Tespiti_Proje_Raporu.docx"
d.save(yol)
print(yol, len(K.sira), "kaynak")
