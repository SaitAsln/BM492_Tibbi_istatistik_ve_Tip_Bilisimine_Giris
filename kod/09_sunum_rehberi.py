"""9. adım: Sunum konuşma planı ve soru-cevap hazırlık belgesi (.docx)."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from docx.enum.text import WD_ALIGN_PARAGRAPH

sys.path.insert(0, str(Path(__file__).parent))
from ortak import PROJE, SONUC, UYELER  # noqa: E402
from rapor_yardimci import akademik_tablo, baslik, belge_olustur, madde, paragraf, sayfa_no_altbilgi  # noqa: E402

V = json.loads((SONUC / "sunum_verisi.json").read_text(encoding="utf-8"))
doc = belge_olustur()
sayfa_no_altbilgi(doc.sections[0], ilk_sayfa_farkli=False)

paragraf(doc, "BM 492 – Epilepsi Nöbet Tespiti Projesi", kalin=True, boyut=16, hiza=WD_ALIGN_PARAGRAPH.LEFT, sonra=2, satir_tek=True)
paragraf(doc, "Sunum Konuşma Planı ve Soru-Cevap Hazırlığı", boyut=13, hiza=WD_ALIGN_PARAGRAPH.LEFT, sonra=12, satir_tek=True)
paragraf(doc, "Bu belge sunumun “Zaman yönetimi”, “Sunum becerisi” ve “Soru–Cevap performansı” ölçütlerine hazırlık içindir. "
              "Her slaydın ayrıntılı konuşma metni PowerPoint dosyasındaki **konuşmacı notlarında** yer almaktadır "
              "(Görünüm → Not Sayfası veya Sunucu Görünümü).")

baslik(doc, "1. Zaman Planı (hedef: 19–20 dakika + soru-cevap)", 1)
plan = [
    (1, "Kapak", "K1", "0:30", "0:30"),
    (2, "Problem", "K1", "1:00", "1:30"),
    (3, "Amaç ve araştırma soruları", "K1", "1:00", "2:30"),
    (4, "Veri ve yöntem", "K1", "1:15", "3:45"),
    (5, "Örnek EEG", "K1", "0:45", "4:30"),
    (6, "Tanımlayıcı istatistikler", "K1", "1:00", "5:30"),
    (7, "Hipotez testleri (AS1, AS2)", "K2", "1:15", "6:45"),
    (8, "Fazlar arası karşılaştırma (AS3)", "K2", "1:00", "7:45"),
    (9, "ROC analizi (AS4)", "K2", "1:00", "8:45"),
    (10, "Tanı testi 2×2 tablo", "K2", "1:15", "10:00"),
    (11, "Prevalans ve Bayes", "K2", "1:00", "11:00"),
    (12, "Lojistik regresyon", "K3", "0:45", "11:45"),
    (13, "Klasik yöntemler (AS5)", "K3", "1:00", "12:45"),
    (14, "Görüntü işleme (AS6)", "K3", "0:35", "13:20"),
    (15, "Derin öğrenme modelleri", "K3", "0:40", "14:00"),
    (16, "Derin öğrenme sonuçları", "K3", "1:00", "15:00"),
    (17, "Olay düzeyi", "K3", "0:45", "15:45"),
    (18, "Canlı panel gösterimi", "K1", "1:30", "17:15"),
    (19, "Klinik kullanım, etik ve KVKK", "K2", "0:45", "18:00"),
    (20, "Tartışma", "K2", "0:45", "18:45"),
    (21, "Sonuç ve öneriler", "K3", "0:45", "19:30"),
    (22, "Teşekkürler / Sorular", "Tüm grup", "–", "–"),
    ("23–27", "Yedek slaytlar (yalnızca soru gelirse)", "–", "–", "–"),
]
akademik_tablo(doc, ["Slayt", "İçerik", "Konuşmacı", "Süre", "Toplam"], [[str(a), b, c, d, e] for a, b, c, d, e in plan],
               [1.6, 7.6, 2.4, 2.0, 2.4], hiza=["C", "L", "C", "C", "C"], boyut=10,
               not_metni=", ".join(f"K{i}: {ad}" for i, (ad, _) in enumerate(UYELER, 1)) + ". Hoca süre sınırı verirse (ör. 15 dk), slayt 5, 8, 12 ve 15 birer cümleyle geçilir; "
                         "önemli mesajlar slayt 7, 11, 13, 16 ve 19'dadır.")

baslik(doc, "2. Sunum Becerisi İçin Kontrol Listesi", 1)
for m in ["**Prova:** Sunumu en az iki kez kronometre ile, üç konuşmacı birlikte prova edin; konuşmacı slayt 7, 12, 18, 19 ve 21'de değişir. Geçiş cümleleri konuşmacı notlarının sonunda yazılıdır.",
          "**Soru paylaşımı:** Soruyu, ilgili bölümü sunan üye yanıtlasın: veri, ön işleme ve tanımlayıcı istatistik → K1; "
          "hipotez testleri, ROC, tanı testi ve prevalans → K2; lojistik regresyon, modeller ve derin öğrenme → K3.",
          "**Slaydı okumayın:** Başlıklar zaten mesajı veriyor; siz “neden önemli?” sorusunu yanıtlayın.",
          "**Göz teması:** Hocaya ve sınıfa bakın; ekrana yalnızca bir grafiği gösterirken dönün.",
          "**Beden dili:** Ellerinizi serbest bırakın, sabit durmayın ama sürekli de yürümeyin; konuşmayan üyeler aktif dinlesin.",
          "**Ses tonu:** Sayıları vurgulayın (“55 nöbetin 53'ü”), cümle sonlarında duraksayın.",
          "**Renk dili:** Sunumun başında belirtin: turuncu = nöbet, mavi = nöbet-dışı. Tüm grafikler bu kurala uyar.",
          "**Teknik hazırlık:** Sunumu PDF olarak da yanınızda bulundurun (yazı tipi/sürüm sorunlarına karşı)."]:
    madde(doc, m)

baslik(doc, "3. Olası Sorular ve Yanıtlar", 1)
SC = [
    ("Neden yalnızca 10 hasta kullandınız?",
     f"İndirme boyutu ve hesaplama süresi nedeniyle. Epok sayısı yeterli: Buderer formülüne göre 139 nöbet epoğu gerekirken {V['n_iktal']} var. Ama hasta sayısı genellenebilirliği sınırlıyor; bunu sınırlılık olarak yazdık. İlk denememiz 4 hastaylaydı ve en iyi yöntem tek eşik çıkmıştı; 10 hastada bu değişti."),
    ("Neden parametrik olmayan testler seçtiniz?",
     "Shapiro-Wilk ve Lilliefors testlerine göre 24 dağılımın hepsinde normallik reddedildi. Yine de log dönüşüm sonrası ANOVA, Welch ANOVA ve "
     "Tukey de uyguladık; parametrik ve parametrik olmayan testler aynı sonucu verdi."),
    ("Epoklar bağımsız mı? p değerleri güvenilir mi?",
     f"Değil; komşu epoklar birbirine bağımlı. Bu yüzden her nöbeti kendi öncesiyle karşılaştırıp {V['nobet_n']} nöbetle Wilcoxon testi yaptık. Epok düzeyinde {V['anlamli_epok']}/12, nöbet düzeyinde {V['anlamli_nobet']}/12 öznitelik anlamlı."),
    ("AUC = 0,885 ne anlama geliyor?",
     f"Rastgele bir nöbet epoğunun gücünün, rastgele bir nöbet-dışı epoktan yüksek olma olasılığı yaklaşık %88. Bu aynı zamanda Mann-Whitney U'nun n₁·n₂'ye bölümüdür. Ancak bu havuzlanmış değer; {V['g_kotu_hasta']} hastasında AUC {V['g_kotu_auc']}, yani güç nöbette azalıyor."),
    ("Youden indeksi nedir, neden onu kullandınız?",
     "J = duyarlılık + özgüllük − 1; iki ölçüte eşit ağırlık veren kesim noktasını seçer. Klinikte yanlış alarm ve kaçırılan nöbetin maliyeti farklı "
     "olduğu için ikinci bir çalışma noktası (özgüllük ≥ %99) ve olay düzeyi ödünleşim eğrisi de sunduk."),
    ("Duyarlılık ve özgüllük yüksekken PKD neden bu kadar düşük?",
     f"PKD prevalansa bağlıdır (Bayes teoremi). Örneklemde nöbet oranı {V['orn_prev']} iken PKD {V['pkd']}; gerçek nöbet yükü {V['nobet_yuku']} "
     f"olduğunda PKD {V['pkd_gercek']}'a düşer. Buna karşın NKD {V['nkd_gercek']}; bu yüzden test bir tarama aracıdır."),
    ("Ders notundaki yalancı pozitiflik oranı ile sizin FPR'niz neden farklı?",
     f"Ders notunda P(YP) = b/(a+b), yani test pozitifler içindeki yanlışların oranı ({V['ypders']}). Uluslararası literatürde FPR = b/(b+d) = "
     f"1 − özgüllük ({V['fpr']}). Karışmaması için ikisini de ayrı ayrı raporladık."),
    ("DeLong testi nedir?",
     "Aynı örneklem üzerinde hesaplanan iki ROC eğrisinin AUC'leri arasındaki farkı, eğriler arasındaki korelasyonu hesaba katarak test eden "
     f"parametrik olmayan bir yöntemdir. Log güç ile çizgi uzunluğu arasındaki fark anlamlıydı (z = {V['delong_z']}, p < 0,001)."),
    ("Lojistik regresyondaki OR = 9,4 nasıl yorumlanır?",
     f"Değişkenler standartlaştırıldı. Log güç 1 standart sapma artınca, diğer değişkenler sabitken nöbet odds'u {V['lr_or_g']} kat artar. Bu olasılık değil, odds artışıdır."),
    ("Hosmer-Lemeshow testi anlamlı çıktı; model kötü mü?",
     f"Kalibrasyon kusursuz değil, bunu kabul ediyoruz. Ama 44 binden fazla gözlemde bu test küçük sapmaları da anlamlı bulur. Modeli olasılık vermek için değil, hangi değişkenlerin etkili olduğunu görmek için kullandık."),
    ("SVM neden tek eşikten ve derin öğrenmeden iyi çıktı?",
     f"Tek eşik nöbette gücün arttığını varsayar; bu her hastada doğru değil. SVM 12 özniteliği birlikte kullandığı için chb14 gibi hastalarda da çalışıyor (AUC 0,90'a karşı 0,08). Derin ağlar ise öznitelikleri kendileri öğreniyor ve bunun için 10 hasta az."),
    ("Hasta-içi normalizasyon için nöbet etiketi gerekiyor mu?",
     "Hayır. Her hastanın tüm epoklarının medyanı ve çeyrekler arası açıklığı kullanılır; etiket gerekmez. Klinikte hastanın ilk saatlik taban kaydıyla yapılabilir."),
    ("Veri sızıntısı var mı?",
     "Test hastası eğitimde ve eşik seçiminde kullanılmadı. İki noktayı açıkça yazdık: normalizasyon test hastasının kendi kaydını etiketsiz kullanıyor, olay düzeyindeki yüksek eşikler ise sonuçlara bakılarak bulundu, yani iyimser."),
    ("24 saatte 338 yanlış alarm kabul edilebilir mi?",
     f"Hayır. Saatte yaklaşık 14 eder; literatürde saatte 0,1–5 bildiriliyor. Eşiği yükseltince aynı sayıda nöbetle {V['pareto_ya24']}'e iniyor, bu da hâlâ yüksek. Sistem canlı alarm için değil, kaydı sonradan incelerken öncelik vermek için uygun."),
    ("Neden 4 saniyelik epok?",
     f"Zaman ve frekans çözünürlüğü arasında bir denge. En kısa nöbet {V['sure_min']} saniye; daha uzun epok seçseydik kısa nöbetleri kaçırabilirdik."),
    ("Neden Bonn değil de CHB-MIT?",
     "Bonn veri seti seçilmiş, artefaktsız, kısa tek kanallı segmentlerden oluşur ve çok yüksek ama gerçekçi olmayan doğruluklar verir. CHB-MIT sürekli, çok kanallı "
     "ve klinik koşullara daha yakındır."),
    ("Etik ve KVKK açısından sorun var mı?",
     "Kullandığımız veri açık erişimli ve kimliksizleştirilmiş; hiçbir hastadan veri toplamadık. Gerçek hastayla kullanılsa sağlık verisi özel nitelikli kişisel veri olur (KVKK m. 6): işleme şartı, aydınlatma, şifreleme ve erişim kaydı gerekir. Prototipte bunlar yok."),
    ("Derin öğrenme neden geçemedi, fark anlamlı mı?",
     f"10 hasta derin öğrenme için küçük. Epok düzeyinde SVM'nin AUC'si anlamlı biçimde yüksek (DeLong). Hasta bazında genel fark var (Friedman p {V['dl']['fr_p']}) ama SVM–CNN ikili farkları anlamlı değil. Bağımsız birim hasta olduğu için ikincisine daha çok güveniyoruz."),
    ("Doğruluk (accuracy) %90'ın üzerinde, bu iyi değil mi?",
     "Yanıltıcı. Epokların %2,4'ü nöbet; hep 'nöbet yok' diyen bir model %97,6 doğruluk alır ama hiçbir nöbeti yakalamaz. Bu yüzden recall, precision, F1 ve AUC'ye bakıyoruz."),
    ("Bu sistem hastanede nasıl kullanılabilir?",
     "Tanı koyan değil, uzun EEG kayıtlarında nöbet olmayan bölümleri eleyen ve şüpheli bölümleri önceliklendiren bir karar destek modülü olarak; "
     "HL7/FHIR ile hastane bilgi sistemine entegre edilip son kararı nörolog verir."),
]
for i, (s_, c_) in enumerate(SC, 1):
    soru = paragraf(doc, f"**S{i}. {s_}**", sonra=2, satir_tek=True, hiza=WD_ALIGN_PARAGRAPH.LEFT)
    soru.paragraph_format.keep_with_next = True  # soru, cevabından ayrı sayfaya düşmesin
    paragraf(doc, c_, sonra=8)

cikti = PROJE / "Sunum_Konusma_Plani_ve_Soru_Cevap.docx"
doc.save(cikti)
print("Kaydedildi:", cikti)
