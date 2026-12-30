// 8. adım: Sunumu (PowerPoint .pptx) oluşturur.
// Çalıştırma: NODE_PATH=<pptxgenjs node_modules> node 08_sunum_olustur.js <apply_theme.js yolu>
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");

const PROJE = path.resolve(__dirname, "..");
const SEK = (ad) => path.join(PROJE, "sekiller", ad + ".png");
const V = JSON.parse(fs.readFileSync(path.join(PROJE, "sonuclar", "sunum_verisi.json"), "utf8"));
const ORAN = V.oran;
const D = V.dl;
const dm = (ad) => D.modeller.find((m) => m.ad.startsWith(ad));
const SVM = dm("SVM"), CNN2 = dm("2D-CNN"), CNN1 = dm("1D-CNN"), TOP = dm("CNN toplu");
const U = V.uyeler; // grup üyeleri; konuşmacı sırası
const { applyTheme } = require(process.argv[2]);

const THEME = {
  name: "Epilepsi EEG",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "161A33", lt1: "FFFFFF", dk2: "3A4061", lt2: "EEF1F7",
    accent1: "EB6834", accent2: "2A78D6", accent3: "1BAF7A", accent4: "EDA100",
    accent5: "6250D6", accent6: "6B6A66", hlink: "2A78D6", folHlink: "6250D6",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13,333" x 7,5"
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "EEG Sinyallerinden Epileptik Nöbet Tespiti";
pres.subject = "BM 492 Tıbbi İstatistik ve Tıp Bilişimine Giriş - Dönem Projesi";
pres.author = U.map((u) => u.ad).join(", ");
const C = pres.SchemeColor;
const W = 13.333, H = 7.5, MX = 0.6;

// ---------------------------------------------------------------------------
// Yerleşimler (layouts)
// ---------------------------------------------------------------------------
pres.defineSlideMaster({
  title: "KAPAK",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 1.35, w: 12.1, h: 1.6, fontSize: 44, bold: true,
      color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "ICERIK",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.62, w: 12.1, h: 0.78, fontSize: 28, bold: true,
      color: C.text1, valign: "top", align: "left", margin: 0 }, text: "" } },
    { text: { text: "BM 492 · EEG ile Epileptik Nöbet Tespiti", options: { x: MX, y: 7.02, w: 6, h: 0.3, fontSize: 10,
      color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.02, w: 0.55, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "KAPANIS",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.62, w: 12.1, h: 1.3, fontSize: 30, bold: true,
      color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 7.02, w: 0.55, h: 0.3, fontSize: 10, color: "9AA0B8", align: "right" },
});

// ---------------------------------------------------------------------------
// Yardımcılar
// ---------------------------------------------------------------------------
let n = 0;
function yeni(layout, bolum, baslik, ust) {
  const s = pres.addSlide({ masterName: layout, sectionTitle: bolum });
  s.addText(baslik, { placeholder: "title" });
  if (ust) {
    s.addText(ust, { x: MX, y: 0.3, w: 9, h: 0.3, fontSize: 12, bold: true, charSpacing: 3,
      color: C.accent1, margin: 0, isTextBox: true, objectName: "ust_etiket" });
  }
  n += 1;
  return s;
}
function resim(s, ad, x, y, { w, h } = {}) {
  const r = ORAN[ad];
  if (w && !h) h = w / r;
  if (h && !w) w = h * r;
  s.addImage({ path: SEK(ad), x, y, w, h, objectName: ad, altText: ad.replace("sekil_", "Şekil: ").replace(/_/g, " ") });
  return { x, y, w, h };
}
function kart(s, x, y, w, h, { dolgu = C.background2, golge = false } = {}) {
  const o = { x, y, w, h, fill: { color: dolgu }, line: { color: dolgu, width: 0 }, rectRadius: 0.12, objectName: "kart" };
  if (golge) o.shadow = { type: "outer", color: "000000", opacity: 0.12, blur: 6, offset: 2, angle: 90 };
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, o);
}
function stat(s, x, y, w, sayi, etiket, { renk = C.accent1, boy = 34, koyu = false, h = 1.55, kaynak = null } = {}) {
  kart(s, x, y, w, h, { dolgu: koyu ? C.text2 : C.background2 });
  s.addText(sayi, { x: x + 0.22, y: y + 0.14, w: w - 0.44, h: 0.72, fontSize: boy, bold: true, color: renk,
    fontFace: THEME.headFontFace, margin: 0, valign: "middle", isTextBox: true, objectName: "stat_sayi" });
  const satirlar = [{ text: etiket, options: { fontSize: 14, color: koyu ? C.background1 : C.text1 } }];
  if (kaynak) satirlar.push({ text: kaynak, options: { breakLine: false, fontSize: 10, color: koyu ? "C9CEDD" : C.accent6 } });
  if (kaynak) satirlar[0].options.breakLine = true;
  s.addText(satirlar, { x: x + 0.22, y: y + 0.86, w: w - 0.44, h: h - 0.95, margin: 0, valign: "top",
    isTextBox: true, objectName: "stat_etiket" });
}
function maddeler(s, liste, x, y, w, h, { boy = 15, renk = C.text1, aralik = 8 } = {}) {
  const runs = [];
  liste.forEach((m, i) => {
    const son = i === liste.length - 1;
    if (Array.isArray(m)) {
      m.forEach((r, j) => runs.push({ text: r.text, options: { ...r.options, bullet: j === 0 ? { indent: 16 } : undefined,
        breakLine: j === m.length - 1 && !son, paraSpaceAfter: aralik } }));
    } else {
      runs.push({ text: m, options: { bullet: { indent: 16 }, breakLine: !son, paraSpaceAfter: aralik } });
    }
  });
  s.addText(runs, { x, y, w, h, fontSize: boy, color: renk, valign: "top", margin: 0, isTextBox: true, objectName: "maddeler" });
}
function kalin(t, renk) { return { text: t, options: { bold: true, color: renk } }; }
function duz(t) { return { text: t, options: {} }; }
function not(s, metin) {
  // "[Konuşmacı k ·" etiketine konuşmacının adını ekle
  s.addNotes(metin.replace(/^\[Konuşmacı (\d)/, (m, k) => `[Konuşmacı ${k} – ${U[k - 1].kisa}`));
}
function yuvarlak(s, x, y, d, metin, renk) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: renk }, line: { color: renk, width: 0 }, objectName: "rozet" });
  s.addText(metin, { x, y, w: d, h: d, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle",
    margin: 0, isTextBox: true, objectName: "rozet_metin" });
}

// ===========================================================================
// 1. KAPAK
// ===========================================================================
pres.addSection({ title: "Giriş" });
let s = pres.addSlide({ masterName: "KAPAK", sectionTitle: "Giriş" });
n += 1;
s.addText("BM 492 · TIBBİ İSTATİSTİK VE TIP BİLİŞİMİNE GİRİŞ · DÖNEM PROJESİ", { x: MX, y: 0.75, w: 12, h: 0.35,
  fontSize: 13, bold: true, charSpacing: 3, color: C.accent1, margin: 0, isTextBox: true });
s.addText("EEG Sinyallerinden Epileptik Nöbet Tespiti", { placeholder: "title" });
s.addText("Tanı testi ölçütleri, ROC analizi, makine öğrenmesi ve derin öğrenmenin istatistiksel karşılaştırması",
  { x: MX, y: 2.55, w: 11.5, h: 0.6, fontSize: 20, color: "C9CEDD", margin: 0, isTextBox: true });
s.addImage({ path: SEK("eeg_serit"), x: 0, y: 3.55, w: W, h: W / ORAN.eeg_serit, objectName: "eeg_serit",
  altText: "Nöbet başlangıcında bir EEG kanalı: beyaz kısım nöbet öncesi, turuncu kısım nöbet" });
s.addText([
  { text: U.map((u) => u.ad).join("  ·  "), options: { fontSize: 18, bold: true, color: C.background1, breakLine: true } },
  { text: "Ders sorumlusu: Dr. Öğr. Üyesi Tuba KARAGÜL YILDIZ  ·  Düzce Üniversitesi Bilgisayar Mühendisliği  ·  2026–2027 Güz",
    options: { fontSize: 13, color: "C9CEDD" } },
], { x: MX, y: 5.95, w: 12, h: 0.85, margin: 0, isTextBox: true, paraSpaceAfter: 4 });
not(s, "[Konuşmacı 1 · ~0:30 · toplam 0:30]\nHocam merhaba, ben " + U[0].kisa + "; ekip arkadaşlarım " + U[1].kisa + " ve " + U[2].kisa + ". Projemizde, EEG sinyallerinden epileptik nöbetlerin tespitini tıbbi istatistik açısından, yani bir TANI TESTİ olarak değerlendirdik. Arka planda gördüğünüz çizgi gerçek bir hastanın EEG kaydı: beyaz kısım nöbet öncesi, turuncu kısım nöbetin başladığı an. Sunum boyunca turuncu renk hep 'nöbet', mavi renk 'nöbet-dışı' anlamına gelecek.");

// ===========================================================================
// 2. PROBLEM
// ===========================================================================
s = yeni("ICERIK", "Giriş", "Epilepsi yaygın, EEG'yi gözle taramak ise saatler sürüyor", "PROBLEM");
const kw = 2.85, kg = 0.25;
[["50 milyon", "dünyada epilepsi ile yaşayan kişi", "DSÖ, 2024"],
 ["6,38 / 1000", "aktif epilepsi prevalansı (meta-analiz, 222 çalışma)", "Fiest vd., 2017"],
 ["8,5 / 1000", "Bursa kent merkezinde aktif epilepsi prevalansı", "Çalışır vd., 2006"],
 ["400 milyon", "veri noktası: tek bir 24 saatlik, 20 kanallı EEG", "256 Hz × 20 kanal × 86.400 sn"]]
  .forEach((k, i) => stat(s, MX + i * (kw + kg), 1.75, kw, k[0], k[1], { boy: 28, h: 1.95, kaynak: k[2],
    renk: i === 3 ? C.accent2 : C.accent1 }));
kart(s, MX, 4.1, 12.1, 2.55, { dolgu: C.text1 });
s.addText([
  { text: "Araştırma problemi", options: { fontSize: 14, bold: true, color: C.accent1, breakLine: true, charSpacing: 2 } },
  { text: "Uzmanın nöbet işaretini “altın standart” kabul edersek, EEG'den hesaplanan sayısal bir ölçü ", options: { fontSize: 22, color: C.background1 } },
  { text: "bir tanı testi gibi", options: { fontSize: 22, color: C.background1, bold: true } },
  { text: " nöbeti ne kadar iyi yakalar ve bu test klinikte işe yarar mı?", options: { fontSize: 22, color: C.background1, breakLine: true } },
  { text: "Mevcut sistemler: duyarlılık %75–90, saatte 0,1–5 yanlış alarm (Baumgartner ve Koren, 2018)", options: { fontSize: 13, color: "C9CEDD" } },
], { x: MX + 0.4, y: 4.3, w: 11.3, h: 2.2, margin: 0, valign: "middle", isTextBox: true, paraSpaceAfter: 8 });
not(s, "[Konuşmacı 1 · ~1:00 · toplam 1:30]\nEpilepsi dünyada yaklaşık 50 milyon kişiyi etkiliyor. Meta-analizlere göre aktif epilepsi prevalansı binde 6,4; Türkiye'de Bursa'da yapılan toplum taramasında binde 8,5 bulunmuş. Tanıda EEG altın standart; ancak 24 saatlik 20 kanallı bir kayıt yaklaşık 400 milyon veri noktası demek. Bunu nörologların gözle taraması saatler sürüyor. Literatürdeki otomatik sistemler yüzde 75–90 duyarlılığa ulaşıyor ama saatte 5'e kadar yanlış alarm verebiliyor. Bizim sorumuz: EEG'den hesaplanan sayısal bir ölçü, uzmanın işaretini bir tanı testi gibi ne kadar iyi yakalar ve klinikte işe yarar mı?");

// ===========================================================================
// 3. AMAÇ VE HİPOTEZLER
// ===========================================================================
s = yeni("ICERIK", "Giriş", "Nöbet tespitini bir tanı testi olarak değerlendirdik", "AMAÇ VE ARAŞTIRMA SORULARI");
kart(s, MX, 1.7, 4.6, 4.95, { dolgu: C.background2 });
s.addText("Tanı testi çerçevesi", { x: MX + 0.3, y: 1.85, w: 4, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
[["Altın standart", "Uzman nörofizyoloğun nöbet başlangıç/bitiş işareti", C.text2],
 ["Değerlendirilen test", "4 sn'lik EEG epokundan hesaplanan öznitelik veya model", C.accent2],
 ["Ölçütler", "P(D), P(Ö), PKD, NKD, PBO, NBO, ROC–AUC", C.accent1]].forEach((k, i) => {
  const y = 2.4 + i * 1.38;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX + 0.3, y, w: 4.0, h: 1.12, fill: { color: C.background1 },
    line: { color: k[2], width: 1.5 }, rectRadius: 0.1, objectName: "cerceve_kutu" });
  s.addText([{ text: k[0], options: { bold: true, fontSize: 15, color: k[2], breakLine: true } },
    { text: k[1], options: { fontSize: 13, color: C.text1 } }], { x: MX + 0.45, y: y + 0.08, w: 3.7, h: 0.96, margin: 0,
    valign: "middle", isTextBox: true });
});
const AS = [["AS1", "İktal ve nöbet-dışı epoklar farklı mı?", "Mann-Whitney U + Holm"],
  ["AS2", "Aynı nöbette, nöbet öncesine göre değişim var mı?", `Wilcoxon işaretli sıralar (n = ${V.nobet_n} nöbet)`],
  ["AS3", "Dört nöbet fazı arasında fark var mı?", "Kruskal-Wallis + Dunn · ANOVA + Tukey · Friedman"],
  ["AS4", "Tek bir öznitelik tanı testi olabilir mi? (H₀: AUC = 0,5)", "ROC, DeLong, Youden J"],
  ["AS5", "Karmaşık modeller tek eşikten iyi mi?", "Hasta-dışarıda-bırak · DeLong · McNemar"],
  ["AS6", "Spektrogram görüntüsüyle derin öğrenme daha mı iyi?", "2D-CNN, 1D-CNN · Friedman · Wilcoxon + Holm"]];
AS.forEach((a, i) => {
  const y = 1.7 + i * 0.85;
  yuvarlak(s, 5.65, y + 0.08, 0.62, a[0], C.accent1);
  s.addText([{ text: a[1], options: { fontSize: 16, bold: true, color: C.text1, breakLine: true } },
    { text: a[2], options: { fontSize: 13, color: C.accent6 } }], { x: 6.45, y, w: 6.25, h: 0.82, margin: 0, valign: "middle", isTextBox: true });
});
not(s, `[Konuşmacı 1 · ~1:00 · toplam 2:30]\nProblemi dersteki sağlık istatistikleri ve ROC konularıyla eşleştirdik: uzman işareti altın standart, EEG'den hesapladığımız ölçü ise değerlendirilen test. Böylece duyarlılık, özgüllük, kestirim değerleri ve benzerlik oranlarını hesaplayabildik. Altı araştırma sorumuz var, yanlarında kullandığımız testler yazıyor. Son ikisi makine öğrenmesi ve derin öğrenmeyle ilgili. Anlamlılık düzeyi 0,05; çoklu karşılaştırmalarda Holm düzeltmesi kullandık.`);

// ===========================================================================
// 4. VERİ VE YÖNTEM
// ===========================================================================
pres.addSection({ title: "Yöntem" });
s = yeni("ICERIK", "Yöntem", `CHB-MIT veri tabanı: ${V.n_hasta} hasta, ${V.nobet_n} nöbet, ${V.kayit_saat} saat EEG`, "MATERYAL VE YÖNTEM");
resim(s, "sekil_akis", MX, 1.65, { w: 8.4 });
const sag = [[`${V.n_hasta} hasta`, `${V.n_kiz} kız, ${V.n_erkek} erkek · ${V.yas_min}–${V.yas_max} yaş · amaçlı örnekleme`],
  [`${V.n_epok} epok`, `4 sn, örtüşmesiz · ${V.n_iktal} iktal (${V.orn_prev})`],
  ["12 öznitelik + görüntü", "Güç, çizgi uzunluğu, bant güçleri… ve spektrogram"],
  ["Hasta-dışarıda-bırak", "Model hiç görmediği hastada test edildi"]];
sag.forEach((k, i) => {
  const y = 1.65 + i * 1.02;
  s.addText([{ text: k[0], options: { fontSize: 20, bold: true, color: C.accent2, fontFace: THEME.headFontFace, breakLine: true } },
    { text: k[1], options: { fontSize: 13, color: C.text1 } }], { x: 9.35, y, w: 3.4, h: 0.92, margin: 0, valign: "top", isTextBox: true });
});
s.addText("Açık erişim (PhysioNet, ODC-By) ve anonim veri · Python: MNE, SciPy, statsmodels, scikit-learn, PyTorch, OpenCV",
  { x: MX, y: 6.45, w: 12.1, h: 0.35, fontSize: 12, color: C.accent6, margin: 0, isTextBox: true });
not(s, `[Konuşmacı 1 · ~1:15 · toplam 3:45]\nBoston Çocuk Hastanesi ile MIT'nin açık erişimli CHB-MIT veri tabanını kullandık. En az 3 nöbeti olan ${V.n_hasta} hastayı amaçlı örneklemeyle seçtik: ${V.kayit_saat} saat kayıt, ${V.nobet_n} nöbet. Sinyali 0,5–40 Hz filtreledik, 4 saniyelik ${V.n_epok} epoğa böldük. Her epoktan hem 12 öznitelik hem de bir spektrogram görüntüsü çıkardık. Modelleri hep hiç görmedikleri bir hastada test ettik. Veri anonim ve açık erişimli.`);

// ===========================================================================
// 5. ÖRNEK EEG
// ===========================================================================
s = yeni("ICERIK", "Yöntem", "Nöbet başlayınca EEG genliği ve gücü belirgin artıyor", "VERİYİ TANIYALIM");
resim(s, "sekil_eeg_ornek", MX, 1.6, { h: 5.25 });
kart(s, 9.25, 1.6, 3.5, 5.25);
maddeler(s, [
  [kalin("Üstte: ", C.accent1), duz("10 kanal, nöbetin uzmanca işaretlendiği 2996. saniyenin çevresi")],
  [kalin("Altta: ", C.accent2), duz("1 saatlik kaydın tamamında epok bazında log₁₀ güç")],
  [kalin("Gözlem: ", C.text1), duz("Nöbetle birlikte güç yaklaşık 10 kat artıyor, nöbet bitince yavaşça düşüyor (postiktal dönem)")],
], 9.5, 1.85, 3.05, 4.8, { boy: 15, aralik: 12 });
not(s, `[Konuşmacı 1 · ~0:45 · toplam 4:30]\nBir örnek: 11 yaşındaki bir kız hastanın kaydı. Uzman nöbet başlangıcını turuncu çizgiyle işaretlemiş; hemen ardından kanallarda genlik artıyor. Alttaki grafikte bir saat boyunca log güç var: nöbette yaklaşık 10 kat artış görülüyor. Gücün neden iyi bir test olduğunu bu şekil sezdiriyor; ama her hastada böyle olmadığını birazdan göreceğiz.`);

// ===========================================================================
// 6. TANIMLAYICI
// ===========================================================================
pres.addSection({ title: "Bulgular" });
pres.addSection({ title: "Derin öğrenme" });
pres.addSection({ title: "Tartışma ve Sonuç" });
pres.addSection({ title: "Yedek slaytlar" });
s = yeni("ICERIK", "Bulgular", `Nöbetler kısa, heterojen ve kaydın yalnızca ${V.nobet_yuku}'si`, "TANIMLAYICI İSTATİSTİKLER");
resim(s, "sekil_nobet_sureleri", MX, 1.7, { w: 7.6 });
stat(s, 8.6, 1.65, 4.15, `${V.sure_ort} ± ${V.sure_ss} sn`, `Ortalama nöbet süresi · medyan ${V.sure_medyan} sn (${V.sure_min}–${V.sure_max})`, { boy: 28 });
stat(s, 8.6, 3.35, 4.15, `${V.nobet_hizi} / saat`, `Nöbet insidans hızı (≈ ${V.nobet_hizi_gun} nöbet/gün; Poisson %95 GA)`, { boy: 28, renk: C.accent2 });
stat(s, 8.6, 5.05, 4.15, V.nobet_yuku, `Nöbet yükü = prevalans (örneklemde ${V.orn_prev})`, { boy: 28 });
s.addText(`Nöbet süreleri hastalar arasında farklı (Kruskal-Wallis p ${V.kw_sure_p}); medyanı en uzun hasta ${V.uzun_hasta} (${V.uzun_yas} yaş, ${V.uzun_medyan} sn).`,
  { x: MX, y: 6.0, w: 7.6, h: 0.6, fontSize: 13, color: C.accent6, margin: 0, isTextBox: true });
not(s, `[Konuşmacı 1 · ~1:00 · toplam 5:30]\nNöbetler ortalama ${V.sure_ort} saniye, medyan ${V.sure_medyan} saniye; en kısası ${V.sure_min}, en uzunu ${V.sure_max} saniye. Dağılım sağa çarpık, o yüzden medyan daha temsilî. Nöbet sıklığını insidans hızı olarak hesapladık: saatte ${V.nobet_hizi}, günde yaklaşık ${V.nobet_hizi_gun}. Nöbetler toplam kaydın yalnızca ${V.nobet_yuku}'si; bu bizim gerçek prevalansımız. Örneklemimizde bu oran ${V.orn_prev}, yaklaşık ${V.orn_kat} kat fazla. Hipotez testlerini ve tanı testi analizini ${U[1].kisa} anlatacak.`);

// ===========================================================================
// 7. HİPOTEZ TESTLERİ
// ===========================================================================
s = yeni("ICERIK", "Bulgular", "İstatistiksel anlamlılık, klinik anlamlılık demek değil", "HİPOTEZ TESTLERİ (AS1, AS2)");
stat(s, MX, 1.7, 3.6, `${V.anlamli_epok} / 12`, `öznitelik epok düzeyinde anlamlı (n = ${V.n_epok}, MWU + Holm)`, { boy: 40, renk: C.accent2, h: 1.6 });
stat(s, MX + 3.85, 1.7, 3.3, `${V.buyuk_etki} / 12`, "öznitelikte büyük etki (|Cliff δ| ≥ 0,474)", { boy: 40, h: 1.6 });
stat(s, MX, 3.55, 7.15, `${V.anlamli_nobet} / 12`, `öznitelik nöbet düzeyinde anlamlı (n = ${V.nobet_n} bağımsız nöbet, Wilcoxon + Holm)`, { boy: 40, renk: C.accent1, h: 1.6 });
maddeler(s, [
  [kalin("Normallik ", C.text1), duz(`${V.normal_red} dağılımda reddedildi → parametrik olmayan testler`)],
  [kalin("Sözde tekrarlama: ", C.text1), duz("komşu epoklar bağımsız değil; büyük n küçük farkları da anlamlı yapar")],
  [kalin(`Çizgi uzunluğu ${V.ll_artan}, güç ${V.g_artan} nöbette arttı `, C.accent1), duz("(Wilcoxon p < 0,001)")],
], MX, 5.35, 7.15, 1.5, { boy: 14, aralik: 6 });
resim(s, "sekil_eslesmis", 8.0, 1.7, { h: 4.1 });
not(s, `[Konuşmacı 2 · ~1:15 · toplam 6:45]\nÖnce normalliği test ettik; ${V.normal_red} dağılımda reddedildi, bu yüzden parametrik olmayan testleri seçtik. Epok düzeyinde 12 öznitelikten ${V.anlamli_epok}'i anlamlı. Ama n yaklaşık 45 bin olunca küçücük farklar da anlamlı çıkar; büyük etki yalnızca ${V.buyuk_etki} öznitelikte var. Ayrıca komşu epoklar bağımsız değil. Bu yüzden her nöbeti kendi öncesiyle karşılaştırdık: ${V.nobet_n} nöbette sadece ${V.anlamli_nobet} öznitelik anlamlı kaldı. Çizgi uzunluğu ${V.ll_artan} nöbette arttı. Mesaj: istatistiksel anlamlılık ile klinik anlamlılık aynı şey değil.`);

// ===========================================================================
// 8. FAZLAR
// ===========================================================================
s = yeni("ICERIK", "Bulgular", "İktalde genlik artıyor, postiktalde δ yavaşlaması görülüyor", "FAZLAR ARASI KARŞILAŞTIRMA (AS3)");
resim(s, "sekil_faz_kutu", MX, 1.6, { h: 5.25 });
kart(s, 8.35, 1.6, 4.4, 5.25);
maddeler(s, [
  [kalin("Kruskal-Wallis: ", C.text1), duz("12 özniteliğin tümü fazlar arasında farklı (p < 0,001)")],
  [kalin("Tek yönlü ANOVA (log LL): ", C.text1), duz(`F(3; ${V.anova_sd2}) = ${V.anova_F}, η² = ${V.anova_eta2}; Levene anlamlı → Welch ANOVA aynı sonuç`)],
  [kalin("Tukey HSD: ", C.text1), duz("yalnızca iktal faz diğerlerinden ayrışıyor (çizgi uzunluğu)")],
  [kalin(`Friedman (${V.nobet_n} nöbet): `, C.text1), duz(`χ²(3) = ${V.friedman}, Kendall W = ${V.kendall}`)],
  [kalin("Fizyoloji: ", C.accent1), duz("postiktalde δ gücü ↑, spektral entropi ↓")],
], 8.6, 1.85, 3.95, 4.85, { boy: 14, aralik: 10 });
not(s, `[Konuşmacı 2 · ~1:00 · toplam 7:45]\nDört fazı karşılaştırdık. Kruskal-Wallis'e göre tüm öznitelikler fazlar arasında farklı. Log çizgi uzunluğunda ANOVA da anlamlı: F ${V.anova_F}, eta-kare ${V.anova_eta2}. Varyanslar eşit olmadığı için Welch ANOVA da yaptık, sonuç aynı. Tukey'ye göre yalnızca nöbet fazı diğerlerinden ayrışıyor. ${V.nobet_n} nöbetle yaptığımız Friedman testi de farkı doğruladı. Nöbet sonrasında delta gücü artıyor, entropi azalıyor; buna postiktal yavaşlama deniyor.`);

// ===========================================================================
// 9. ROC
// ===========================================================================
s = yeni("ICERIK", "Bulgular", `En iyi tek test EEG gücü (AUC ${V.auc_g}), ama her hastada değil`, "ROC ANALİZİ (AS4)");
resim(s, "sekil_auc_orman", MX, 1.6, { h: 4.6 });
stat(s, 8.6, 1.6, 4.15, V.auc_g, `log₁₀ güç · %95 GA ${V.auc_g_ga} (DeLong)`, { boy: 36, h: 1.5 });
stat(s, 8.6, 3.25, 4.15, V.auc_ll, `Çizgi uzunluğu · DeLong farkı z = ${V.delong_z}, p < 0,001`, { boy: 36, renk: C.accent2, h: 1.5 });
stat(s, 8.6, 4.9, 4.15, V.g_kotu_auc, `Gücün ${V.g_kotu_hasta} hastasındaki AUC'si: bu hastada test ters çalışıyor`, { boy: 36, renk: C.accent6, h: 1.5 });
s.addText(`12 özniteliğin ${V.n_h0_red}'inde H₀: AUC = 0,5 reddedildi; yalnızca ${V.n_auc08} öznitelikte AUC ≥ 0,8.`,
  { x: MX, y: 6.4, w: 7.6, h: 0.4, fontSize: 13, color: C.accent6, margin: 0, isTextBox: true });
not(s, `[Konuşmacı 2 · ~1:00 · toplam 8:45]\nHer özniteliği tek başına bir tanı testi gibi değerlendirdik. En iyisi log güç: AUC ${V.auc_g}. İkinci çizgi uzunluğu: ${V.auc_ll}; fark DeLong testine göre anlamlı. Diğerleri 0,6'nın altında. Asıl ilginç bulgu ${V.g_kotu_hasta}: bu hastada gücün AUC'si ${V.g_kotu_auc}. Yani nöbet sırasında güç artmıyor, azalıyor ve test ters çalışıyor. Hastalar birbirinden çok farklı; tek bir ölçüye güvenemeyiz.`);

// ===========================================================================
// 10. 2x2 TANI TESTİ
// ===========================================================================
s = yeni("ICERIK", "Bulgular", `Youden kesiminde duyarlılık ${V.se}, özgüllük ${V.sp}`, "TANI TESTİ PERFORMANSI");
s.addText(`Test: log₁₀ güç ≥ ${V.kesim_y}  (n = ${V.n_epok} epok)`, { x: MX, y: 1.65, w: 6, h: 0.4, fontSize: 16, bold: true,
  color: C.text1, margin: 0, isTextBox: true });
const gx = MX + 1.35, gy = 2.55, cw = 2.25, ch = 1.45;
s.addText("Gerçek: Nöbet var (H+)", { x: gx, y: gy - 0.45, w: cw, h: 0.4, fontSize: 13, bold: true, align: "center", color: C.text1, margin: 0, isTextBox: true });
s.addText("Gerçek: Nöbet yok (H−)", { x: gx + cw + 0.1, y: gy - 0.45, w: cw, h: 0.4, fontSize: 13, bold: true, align: "center", color: C.text1, margin: 0, isTextBox: true });
s.addText("Test (+)", { x: MX, y: gy, w: 1.25, h: ch, fontSize: 14, bold: true, valign: "middle", color: C.text1, margin: 0, isTextBox: true });
s.addText("Test (−)", { x: MX, y: gy + ch + 0.1, w: 1.25, h: ch, fontSize: 14, bold: true, valign: "middle", color: C.text1, margin: 0, isTextBox: true });
[[0, 0, `a = ${V.a}`, "Gerçek pozitif (GP)", "D6E6F9", C.accent2],
 [1, 0, `b = ${V.b}`, "Yalancı pozitif (YP)", "FBE1D6", C.accent1],
 [0, 1, `c = ${V.c}`, "Yalancı negatif (YN)", "FBE1D6", C.accent1],
 [1, 1, `d = ${V.d}`, "Gerçek negatif (GN)", "D6E6F9", C.accent2]].forEach(([i, j, sayi, et, dolgu, renk]) => {
  const x = gx + i * (cw + 0.1), y = gy + j * (ch + 0.1);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h: ch, fill: { color: dolgu }, line: { color: dolgu, width: 0 }, rectRadius: 0.08, objectName: "hucre" });
  s.addText([{ text: sayi, options: { fontSize: 24, bold: true, color: renk, fontFace: THEME.headFontFace, breakLine: true } },
    { text: et, options: { fontSize: 12, color: C.text1 } }], { x, y, w: cw, h: ch, align: "center", valign: "middle", margin: 0, isTextBox: true });
});
s.addText(`Ders tanımı P(YP) = b/(a+b) = ${V.ypders}  ·  Literatür FPR = 1 − P(Ö) = ${V.fpr}`,
  { x: MX, y: 5.75, w: 6.3, h: 0.7, fontSize: 12, color: C.accent6, margin: 0, isTextBox: true });
const M = [["Duyarlılık P(D)", V.se, C.accent2], ["Özgüllük P(Ö)", V.sp, C.accent2], ["PKD", V.pkd, C.accent1], ["NKD", V.nkd, C.accent2],
  ["PBO (LR+)", V.pbo, C.text1], ["NBO (LR−)", V.nbo, C.text1], ["Tanısal OR", V.dor, C.text1], ["Cohen κ", V.kappa, C.text1]];
M.forEach((m, k) => {
  const x = 7.35 + (k % 2) * 2.75, y = 1.65 + Math.floor(k / 2) * 1.2;
  kart(s, x, y, 2.6, 1.05);
  s.addText([{ text: m[1], options: { fontSize: 24, bold: true, color: m[2], fontFace: THEME.headFontFace, breakLine: true } },
    { text: m[0], options: { fontSize: 12, color: C.text1 } }], { x: x + 0.18, y: y + 0.05, w: 2.3, h: 0.95, margin: 0, valign: "middle", isTextBox: true });
});
s.addText(`Özgüllük ≥ %99 kesiminde (≥ ${V.kesim_99}): duyarlılık ${V.se99}, PKD ${V.pkd99}, PBO ${V.pbo99}`,
  { x: 7.35, y: 6.5, w: 5.4, h: 0.4, fontSize: 12, color: C.accent6, margin: 0, isTextBox: true });
not(s, `[Konuşmacı 2 · ~1:15 · toplam 10:00]\nLog gücü Youden indeksinin seçtiği ${V.kesim_y} kesiminde 2'ye 2 tabloya döktük; a, b, c, d dersteki gösterim. Duyarlılık ${V.se}, özgüllük ${V.sp}. Pozitif benzerlik oranı ${V.pbo}: test pozitifse nöbet odds'u ${V.pbo_kat} kat artıyor. Ama pozitif kestirim değeri yalnızca ${V.pkd}: pozitif çıkan her ${V.pkd_her} epoktan biri gerçekten nöbet. Ders tanımıyla yalancı pozitiflik ${V.ypders}, literatürdeki tanımla ${V.fpr}; karışmasın diye ikisini de verdik. Özgüllüğü yüzde 99'a çıkarınca duyarlılık ${V.se99}'ye düşüyor.`);

// ===========================================================================
// 11. PREVALANS
// ===========================================================================
s = yeni("ICERIK", "Bulgular", `Gerçek prevalansta her ${V.alarm_her} pozitif epoktan yalnızca 1'i nöbet`, "PREVALANS VE BAYES TEOREMİ");
resim(s, "sekil_prevalans", MX, 1.65, { w: 7.7 });
kart(s, 8.65, 1.65, 4.1, 1.35, { dolgu: C.text1 });
s.addText("PKD =", { x: 8.8, y: 1.65, w: 0.85, h: 1.35, fontSize: 15, bold: true, color: C.background1, fontFace: "Cambria Math",
  valign: "middle", margin: 0, isTextBox: true });
s.addText("P(D) · π", { x: 9.65, y: 1.78, w: 3.0, h: 0.45, fontSize: 15, color: C.background1, fontFace: "Cambria Math",
  align: "center", valign: "middle", margin: 0, isTextBox: true });
s.addShape(pres.shapes.LINE, { x: 9.7, y: 2.3, w: 2.9, h: 0, line: { color: C.background1, width: 1.25 }, objectName: "kesir_cizgisi" });
s.addText("P(D)·π + (1 − P(Ö))·(1 − π)", { x: 9.65, y: 2.38, w: 3.0, h: 0.45, fontSize: 14, color: C.background1,
  fontFace: "Cambria Math", align: "center", valign: "middle", margin: 0, isTextBox: true });
[[`Örneklem (π = ${V.orn_prev})`, V.pkd, C.accent2], [`Gerçek (π = ${V.nobet_yuku})`, V.pkd_gercek, C.accent1],
 ["Gerçek π, özgüllük %99", V.pkd99_gercek, C.accent1]].forEach((r, i) => {
  const y = 3.2 + i * 0.95;
  kart(s, 8.65, y, 4.1, 0.82);
  s.addText(r[0], { x: 8.85, y, w: 2.6, h: 0.82, fontSize: 13, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  s.addText(`PKD ${r[1]}`, { x: 10.95, y, w: 1.65, h: 0.82, fontSize: 17, bold: true, color: r[2], align: "right", valign: "middle", margin: 0, isTextBox: true });
});
s.addText([kalin(`NKD ${V.nkd_gercek}: `, C.accent2), duz("negatif sonuç çok güvenilir → test, nöbet olmayan bölümleri eleyen bir tarama aracı olarak kullanılmalı")],
  { x: 8.65, y: 6.05, w: 4.1, h: 0.85, fontSize: 13, color: C.text1, margin: 0, valign: "top", isTextBox: true });
not(s, `[Konuşmacı 2 · ~1:00 · toplam 11:00]\nPKD neden düşük? Çünkü prevalansa bağlı. Bayes teoremiyle hesapladık: örneklemde PKD ${V.pkd}, ama gerçek prevalans olan ${V.nobet_yuku}'de ${V.pkd_gercek}'e iniyor. Yani her ${V.alarm_her} pozitif epoktan yalnızca biri nöbet. Özgüllük yüzde 99 olsa bile ${V.pkd99_gercek}. Buna karşılık NKD ${V.nkd_gercek}: test negatifse nöbet olmadığından neredeyse eminiz. Bu yüzden tanı koyan değil, eleme yapan bir tarama aracı. Modelleri ${U[2].kisa} anlatacak.`);

// ===========================================================================
// 12. LOJİSTİK REGRESYON
// ===========================================================================
s = yeni("ICERIK", "Bulgular", "Çok değişkenli model, tek başına güçten az farkla iyi", "LOJİSTİK REGRESYON");
resim(s, "sekil_lojistik_or", MX, 1.75, { w: 7.4 });
maddeler(s, [
  [kalin("Çoklu doğrusallık: ", C.text1), duz(`${V.vif_n0} aday değişkende VIF ${V.vif_max}'ya kadar → VIF ≤ 5 kuralıyla ${V.vif_n} değişken kaldı`)],
  [kalin("Model: ", C.text1), duz(`LR χ² testi p < 0,001 · McFadden R² = ${V.lr_r2}`)],
  [kalin("Güç: ", C.accent1), duz(`1 SS artış iktal odds'unu ${V.lr_or_g} kat artırıyor; basıklık azaltıyor (OR = ${V.lr_or_k})`)],
  [kalin("Ayırt edicilik: ", C.text1), duz(`AUC = ${V.lr_auc} · tek başına güç ${V.auc_g} (ikisi de örneklem içi)`)],
  [kalin("Hasta etkisi: ", C.accent1), duz(`hasta değişkeni eklenince χ²(${V.lr_hasta_sd}) = ${V.lr_hasta_ki2}, p < 0,001 → hasta-içi normalizasyon gerekli`)],
], 8.4, 1.7, 4.35, 5.1, { boy: 14, aralik: 10 });
not(s, `[Konuşmacı 3 · ~0:45 · toplam 11:45]\nLojistik regresyonda önce çoklu doğrusallığı VIF ile temizledik; ${V.vif_n} değişken kaldı. Güçteki bir standart sapmalık artış nöbet odds'unu ${V.lr_or_g} kat artırıyor. Modelin AUC'si ${V.lr_auc}, tek başına güç ${V.auc_g}; kazanç küçük. Asıl önemli bulgu: hastayı modele ekleyince uyum çok iyileşiyor. Her hastanın taban EEG'si farklı. Bu bizi hastaya göre normalizasyona götürdü.`);

// ===========================================================================
// 13. MODEL KARŞILAŞTIRMA (yerel grafik)
// ===========================================================================
s = yeni("ICERIK", "Bulgular", "Görülmemiş hastada en iyi klasik yöntem normalize SVM", "ALTERNATİF YÖNTEMLER (AS5)");
const etik = V.modeller.map((m) => m.model);
s.addChart(pres.charts.BAR, [
  { name: "Ham öznitelikler", labels: etik, values: V.modeller.map((m) => m.ham) },
  { name: "Hasta-içi normalize", labels: etik, values: V.modeller.map((m) => m.norm) },
], {
  x: MX, y: 1.6, w: 7.7, h: 5.2, barDir: "col", barGrouping: "clustered", barGapWidthPct: 60,
  chartColors: ["9EC5F4", HEX.accent2], valAxisMinVal: 0.8, valAxisMaxVal: 1.0, valAxisMajorUnit: 0.05,
  valAxisLabelFormatCode: "0.00", dataLabelFormatCode: "0.000", showValue: true, dataLabelPosition: "outEnd",
  dataLabelFontSize: 10, dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
  catAxisLabelFontSize: 12, catAxisLabelColor: HEX.dk1, catAxisLabelFontFace: "+mn-lt",
  valAxisLabelFontSize: 11, valAxisLabelColor: "6B6A66", valAxisLabelFontFace: "+mn-lt",
  valGridLine: { color: "E1E0D9", size: 0.75 }, catGridLine: { style: "none" },
  showLegend: true, legendPos: "t", legendFontSize: 12, legendFontFace: "+mn-lt", legendColor: HEX.dk1,
  showTitle: true, title: "Hasta-dışarıda-bırak AUC (10 test hastası)", titleFontSize: 14, titleColor: HEX.dk1, titleFontFace: "+mn-lt",
  valAxisTitle: "AUC", showValAxisTitle: false,
});
kart(s, 8.6, 1.6, 4.15, 5.2);
maddeler(s, [
  [kalin("En iyi: ", C.accent1), duz(`normalize SVM · AUC ${V.en_auc} · duyarlılık ${V.en_se} · özgüllük ${V.en_sp}`)],
  [kalin("Normalizasyon: ", C.accent2), duz("hastanın kendi tabanına göre ölçekleme beş yöntemin hepsinde AUC'yi artırdı")],
  [kalin("Ham veride: ", C.text1), duz("karmaşık modeller tek eşiği geçemedi")],
  [kalin("Normalize tek eşik: ", C.text1), duz(`AUC ${dm("Tek eşik").auc}; basit yöntem hâlâ güçlü bir referans`)],
  [kalin("Veri sızıntısı yok: ", C.text1), duz("eşik, iç LOPO döngüsünde yalnızca eğitim hastalarıyla seçildi")],
], 8.85, 1.85, 3.7, 4.8, { boy: 14, aralik: 9 });
not(s, `[Konuşmacı 3 · ~1:00 · toplam 12:45]\nBeş klasik yöntemi, hiç görmedikleri bir hastada test ettik ve bunu 10 hasta için tekrarladık. Hasta-içi normalizasyon her yöntemde AUC'yi artırdı. En iyisi normalize SVM: AUC ${V.en_auc}. Şunu da söyleyelim: çalışmanın ilk aşamasında 4 hastayla en iyi yöntem basit eşikti. Hasta sayısı 10'a çıkınca sonuç değişti. Küçük örneklemden genelleme yapmanın riskini kendi verimizde gördük.`);

// ===========================================================================
// 14a. GÖRÜNTÜ İŞLEME
// ===========================================================================
s = yeni("ICERIK", "Derin öğrenme", "EEG'yi görüntüye çevirip evrişimli ağa verdik", "GÖRÜNTÜ İŞLEME (AS6)");
resim(s, "sekil_goruntu_isleme", MX, 1.6, { w: 8.6 });
s.addText("Üst sıra: nöbet dışı epok · Alt sıra: nöbet epoğu (chb01, F3-C3 kanalı)", { x: MX, y: 5.8, w: 8.6, h: 0.35, fontSize: 12, color: C.accent6, margin: 0, isTextBox: true });
kart(s, 9.45, 1.6, 3.3, 5.2);
maddeler(s, [
  [kalin("a → b  ", C.accent1), duz("STFT: 4 sn'lik sinyal, 40 × 13'lük zaman-frekans görüntüsü olur")],
  [kalin("b → c  ", C.accent1), duz("Kontrast normalizasyonu: hastanın kendi medyanı ve çeyrek aralığı")],
  [kalin("c → d  ", C.accent1), duz("Veri artırma: rastgele maskeler, yalnızca eğitimde")],
  [kalin("Girdi: ", C.text1), duz("18 kanal × 40 frekans × 13 zaman")],
], 9.65, 1.85, 2.95, 4.7, { boy: 15, aralik: 12 });
not(s, `[Konuşmacı 3 · ~0:35 · toplam 13:20]\nSon sorumuz derin öğrenme. Önce EEG'yi görüntüye çevirdik. Soldaki 4 saniyelik sinyal, kısa zamanlı Fourier dönüşümüyle zaman-frekans görüntüsü oluyor. Sonra hastanın kendi tabanına göre normalize ediyoruz; alt sıradaki nöbet epoğunda turuncu alanlar belirginleşiyor. Eğitimde rastgele maskeler ekliyoruz ki model ezberlemesin.`);
// ===========================================================================
// 14b. MİMARİ
// ===========================================================================
s = yeni("ICERIK", "Derin öğrenme", "Küçük veri için küçük ağ: 100 binden az parametre", "DERİN ÖĞRENME MODELLERİ (AS6)");
resim(s, "sekil_derin_mimari", MX, 1.5, { w: 12.1 });
[["2D-CNN", `spektrogram görüntüsü · ${D.param_2d} parametre`, C.accent1], ["1D-CNN", `ham EEG · ${D.param_1d} parametre`, C.accent2],
 ["Topluluk", "iki modelin olasılık ortalaması", C.text1]].forEach((k, i) => {
  kart(s, MX + i * 4.1, 4.5, 3.9, 0.95);
  s.addText([{ text: k[0], options: { fontSize: 16, bold: true, color: k[2], breakLine: true } }, { text: k[1], options: { fontSize: 13, color: C.text1 } }],
    { x: MX + 0.2 + i * 4.1, y: 4.5, w: 3.5, h: 0.95, margin: 0, valign: "middle", isTextBox: true });
});
maddeler(s, [
  [kalin("Doğrulama: ", C.text1), duz("her katmanda 8 hasta eğitim, 1 hasta doğrulama, 1 hasta test")],
  [kalin("Eşik ve erken durdurma: ", C.text1), duz("yalnızca doğrulama hastasından; test hastası hiçbir seçimde yok")],
  [kalin("Dengesiz sınıf: ", C.text1), duz(`her turda 1 nöbet epoğuna 5 nöbet-dışı epok · toplam ${D.toplam_dk} dk eğitim (${D.cihaz})`)],
], MX, 5.65, 12.1, 1.25, { boy: 14, aralik: 4 });
not(s, `[Konuşmacı 3 · ~0:40 · toplam 14:00]\nVerimiz az olduğu için bilerek küçük ağlar kurduk. Her kanal aynı evrişimli ağdan geçiyor, sonra dikkat katmanı hangi kanalın önemli olduğunu öğreniyor. Bir model görüntüyü, diğeri ham EEG'yi kullanıyor. Her katmanda 8 hasta eğitim, 1 hasta doğrulama, 1 hasta test için. Karar eşiği yalnızca doğrulama hastasından seçiliyor.`);
// ===========================================================================
// 14c. DERİN SONUÇ
// ===========================================================================
s = yeni("ICERIK", "Derin öğrenme", "Derin öğrenme en iyi klasik yöntemi geçemedi", "DERİN ÖĞRENME SONUÇLARI (AS6)");
const dh = { fill: { color: HEX.lt2 }, bold: true, color: HEX.dk1, fontSize: 12, align: "center", valign: "middle" };
const dr = [["Yöntem (görülmemiş hasta)", "AUC", "Doğruluk (accuracy)", "Duyarlılık (recall)", "PKD (precision)", "F1", "Nöbet", "YA/gün"].map((x) => ({ text: x, options: dh }))];
D.modeller.forEach((m) => {
  const der = m.aile === "Derin öğrenme", eni = m === SVM;
  dr.push([m.ad, m.auc, m.dogruluk, m.se, m.pkd, m.f1, m.olay, m.ya24].map((x, i) => ({ text: x, options: { fontSize: 12, bold: eni, color: HEX.dk1,
    align: i ? "center" : "left", valign: "middle", fill: { color: der ? "FBE1D6" : "FFFFFF" } } })));
});
s.addTable(dr, { x: MX, y: 1.65, w: 8.2, colW: [2.6, 0.7, 0.95, 1.0, 1.0, 0.5, 0.7, 0.75], rowH: 0.47, border: { type: "solid", pt: 0.75, color: "D5D9E3" }, fontFace: THEME.bodyFontFace });
s.addText("Kalın: en iyi klasik yöntem · Turuncu: derin öğrenme · YA/gün: 24 saatteki yanlış alarm", { x: MX, y: 6.2, w: 8.2, h: 0.35, fontSize: 12, color: C.accent6, margin: 0, isTextBox: true });
kart(s, 9.1, 1.65, 3.65, 5.15);
maddeler(s, [
  [kalin("Epok düzeyi: ", C.text1), duz("SVM'nin AUC'si üç derin modelden de yüksek (DeLong, p ≤ 0,001)")],
  [kalin("Hasta düzeyi: ", C.accent1), duz(`Friedman χ²(${D.fr_sd}) = ${D.fr_ki2}, p ${D.fr_p}; ama SVM ile CNN'ler arasındaki ikili farklar anlamlı değil (Wilcoxon + Holm)`)],
  [kalin("2D-CNN'in artısı: ", C.accent2), duz(`en az yanlış alarm (${CNN2.ya24}); bedeli 8 nöbet daha az yakalamak`)],
  [kalin("En zor hasta chb14: ", C.text1), duz("tek eşik 0,08 · 2D-CNN 0,67 · SVM 0,90")],
], 9.3, 1.9, 3.3, 4.75, { boy: 14, aralik: 10 });
not(s, `[Konuşmacı 3 · ~1:00 · toplam 15:00]\nSonuç: derin öğrenme en iyi klasik yöntemi geçemedi. SVM'nin AUC'si ${SVM.auc}; 1D-CNN ${CNN1.auc}, 2D-CNN ${CNN2.auc}. Epok düzeyinde bu fark anlamlı. Ama epoklar bağımsız değil, bu yüzden hasta bazında da test ettik: genel fark var, fakat SVM ile CNN'ler arasındaki ikili farklar anlamlı değil. 2D-CNN en az yanlış alarmı verdi, 24 saatte ${CNN2.ya24}; bedeli ise 8 nöbet daha az yakalamak. 10 hasta derin öğrenme için küçük bir veri; bu sonucu bekliyorduk diyemeyiz ama açıklayabiliyoruz.`);
// ===========================================================================
// 14. OLAY DÜZEYİ
// ===========================================================================
s = yeni("ICERIK", "Bulgular", `${V.en_olay} nöbet yakalandı, ama yanlış alarm çok`, "OLAY (NÖBET) DÜZEYİ");
stat(s, MX, 1.6, 2.6, V.en_olay, "nöbet yakalandı (SVM, görülmemiş hastalar)", { boy: 32, h: 1.4 });
stat(s, MX + 2.8, 1.6, 2.6, `${V.en_gecikme} sn`, "medyan tespit gecikmesi", { boy: 32, renk: C.accent2, h: 1.4 });
stat(s, MX + 5.6, 1.6, 2.6, V.en_ya24, "yanlış alarm / 24 saat (Youden eşiği)", { boy: 32, renk: C.accent6, h: 1.4 });
resim(s, "sekil_zaman_cizgisi", MX, 3.2, { w: 8.2 });
kart(s, 9.05, 1.6, 3.7, 5.2, { dolgu: C.text1 });
s.addText("Eşik seçimi kritik", { x: 9.3, y: 1.75, w: 3.2, h: 0.4, fontSize: 17, bold: true, color: C.accent1, margin: 0, isTextBox: true });
[["Youden eşiği", `${V.en_olay} nöbet · ${V.en_ya24} YA/24 sa · ${V.en_gecikme} sn`],
 ["Daha yüksek eşik", `${V.en_olay} nöbet · ${V.pareto_ya24} YA/24 sa · ${V.pareto_gecikme} sn`],
 ["Çok yüksek eşik", `${V.p80_duy} nöbet · ${V.p80_ya24} YA/24 sa · ${V.p80_gecikme} sn`]].forEach((r, i) => {
  const y = 2.3 + i * 1.12;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 9.25, y, w: 3.3, h: 0.98, fill: { color: C.text2 }, line: { color: C.text2, width: 0 },
    rectRadius: 0.08, objectName: "calisma_noktasi" });
  s.addText([{ text: r[0], options: { bold: true, fontSize: 14, color: C.background1, breakLine: true } },
    { text: r[1], options: { fontSize: 13, color: "C9CEDD" } }], { x: 9.4, y, w: 3.05, h: 0.98, margin: 0, valign: "middle", isTextBox: true });
});
s.addText("Epok düzeyinde en iyi eşik, klinik kullanım için en iyi eşik değil.", { x: 9.3, y: 5.75, w: 3.2, h: 0.9, fontSize: 13,
  color: C.background1, margin: 0, valign: "top", isTextBox: true });
not(s, `[Konuşmacı 3 · ~0:45 · toplam 15:45]\nKlinik açıdan önemli olan nöbeti yakalamak. İki ardışık pozitif epoğu bir alarm saydık. SVM ${V.en_olay} nöbeti medyan ${V.en_gecikme} saniye gecikmeyle yakaladı. Ama 24 saatte ${V.en_ya24} yanlış alarm var, bu çok fazla. Eşiği yükseltince aynı sayıda nöbeti yakalayıp ${V.pareto_ya24} alarma inebiliyoruz; daha da yükseltince nöbet kaçırmaya başlıyoruz. Şimdi ${U[0].kisa} paneli canlı gösterecek.`);

// ===========================================================================
// CANLI GÖSTERİM
// ===========================================================================
s = yeni("ICERIK", "Derin öğrenme", "Canlı gösterim: model hiç görmediği hastayı test ediyor", "WEB PANELİ");
resim(s, "sekil_web_panel", MX, 1.6, { w: 8.2 });
kart(s, 9.05, 1.6, 3.7, 5.13, { dolgu: C.text1 });
s.addText("Panelde izleyin", { x: 9.3, y: 1.75, w: 3.2, h: 0.4, fontSize: 17, bold: true, color: C.accent1, margin: 0, isTextBox: true });
maddeler(s, ["Eğitim kaybı adım adım düşüyor", "ROC eğrisi ve 2×2 tablo her epokta yenileniyor", "Zaman çizelgesi: gerçek nöbet ve alarmlar",
  "Grad-CAM: modelin baktığı zaman ve frekans", "Karar destek prototipi; tanı aracı değil"], 9.3, 2.3, 3.25, 4.2, { boy: 15, renk: C.background1, aralik: 11 });
not(s, `[Konuşmacı 1 · ~1:30 · toplam 17:15]\n[Panele geçin: 2D-CNN, chb01, 5 epok, Eğitimi başlat.] Model şu an 8 hastayla sıfırdan eğitiliyor ve chb01'i hiç görmüyor. Kayıp düşüyor, ROC ve 2'ye 2 tablo her turda yenileniyor. [Bitince zaman çizelgesine inin.] Turuncu alan uzmanın işareti, üçgenler modelin alarmı. chb01 kolay bir hasta; genel başarımız az önceki tabloda. [Panel açılmazsa slayttaki görüntüyle anlatın.] Klinik kullanımı ve etik boyutu ${U[1].kisa} anlatacak.`);
// ===========================================================================
// ETİK
// ===========================================================================
s = yeni("ICERIK", "Tartışma ve Sonuç", "Karar desteği verir, kararı uzman verir", "KLİNİK KULLANIM, ETİK VE KVKK");
[["Girdi", "EEG kaydı (EDF)\n18 kanal, 256 Hz"], ["İşleme / analiz", "Filtre, 4 sn epok,\nöznitelik ve model"], ["Çıktı", "Nöbet olasılığı,\nalarm, güven aralığı"], ["Kullanıcıya sunum", "Web paneli: zaman\nçizelgesi, Grad-CAM"]].forEach((k, i) => {
  const x = MX + i * 3.1;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.65, w: 2.8, h: 1.5, fill: { color: i === 3 ? C.accent1 : C.text1 }, line: { color: C.text1, width: 0 }, rectRadius: 0.1, objectName: "akis" });
  s.addText([{ text: k[0], options: { fontSize: 17, bold: true, breakLine: true } }, { text: k[1], options: { fontSize: 13 } }],
    { x: x + 0.1, y: 1.65, w: 2.6, h: 1.5, align: "center", valign: "middle", color: C.background1, margin: 0, isTextBox: true });
  if (i < 3) s.addShape(pres.shapes.LINE, { x: x + 2.83, y: 2.4, w: 0.24, h: 0, line: { color: C.accent6, width: 2, endArrowType: "triangle" }, objectName: "ok" });
});
[["Hasta mahremiyeti", "Yalnızca açık erişimli ve kimliksizleştirilmiş CHB-MIT verisi kullanıldı; gerçek bir hastadan veri toplanmadı."],
 ["KVKK", "Sağlık verisi özel nitelikli kişisel veridir (m. 6). Gerçek kullanımda hukuki dayanak, aydınlatma ve yetki sınırı gerekir."],
 ["Veri güvenliği", "Panel yalnızca bu bilgisayarda çalışır; veri dışarı gönderilmez. Klinik sürümde şifreleme, giriş ve erişim kaydı şart."],
 ["Sorumluluk", "Yanlış alarm ve kaçan nöbet riski var. Sistem inceleme önceliği önerir; tanıyı nörolog koyar."]].forEach((k, i) => {
  const x = MX + (i % 2) * 6.1, y = 3.5 + Math.floor(i / 2) * 1.68;
  kart(s, x, y, 5.95, 1.53);
  s.addText([{ text: k[0], options: { fontSize: 16, bold: true, color: C.accent1, breakLine: true } }, { text: k[1], options: { fontSize: 14, color: C.text1 } }],
    { x: x + 0.25, y: y + 0.1, w: 5.45, h: 1.33, margin: 0, valign: "middle", isTextBox: true });
});
not(s, `[Konuşmacı 2 · ~0:45 · toplam 18:00]\nSistemin akışı şöyle: girdi EEG kaydı, işleme kısmında filtreleme, öznitelik ve model var; çıktı nöbet olasılığı ve alarm, bunu da hekime web panelinde sunuyoruz. Hastanede kullanılsa, saatler süren kayıtta önce bakılacak bölümleri işaretler. Etik açıdan yalnızca açık ve kimliksizleştirilmiş veri kullandık. Gerçek hastada kullanılsaydı KVKK'ya göre özel nitelikli veri işlemiş olurduk; hukuki dayanak, aydınlatma, şifreleme ve erişim kaydı gerekirdi. Tanıyı her zaman nörolog koyar.`);

// ===========================================================================
// 15. TARTIŞMA
// ===========================================================================

s = yeni("ICERIK", "Tartışma ve Sonuç", "Farklı görüşler ve çalışmanın sınırlılıkları", "TARTIŞMA");
const TG = [["Basit mi, karmaşık mı?", "10 hastada öznitelik + SVM derin öğrenmeyi geçti. Derin öğrenme büyük ve etiketli veri istiyor (Shoeibi vd., 2021)."],
  ["Hastaya özgü mü, genel mi?", "Hastaya özgü SVM: %96 duyarlılık, 24 saatte ≈2 yanlış alarm (Shoeb ve Guttag, 2010). Hasta-içi normalizasyon etiketsiz bir orta yol."],
  ["Hangi eşik?", "Youden duyarlılık ile özgüllüğe eşit ağırlık verir; kaçırılan nöbet ile yanlış alarmın maliyeti farklı."],
  ["Hangi ölçüt?", "AUC ve nöbet yakalamada SVM, yanlış alarmda 2D-CNN önde → ölçütler birlikte raporlanmalı."]];
TG.forEach((t, k) => {
  const x = MX + (k % 2) * 6.1, y = 1.65 + Math.floor(k / 2) * 1.85;
  kart(s, x, y, 5.95, 1.7);
  s.addText([{ text: t[0], options: { fontSize: 17, bold: true, color: C.accent1, breakLine: true } },
    { text: t[1], options: { fontSize: 14, color: C.text1 } }], { x: x + 0.25, y: y + 0.12, w: 5.45, h: 1.48, margin: 0, valign: "top", isTextBox: true, paraSpaceAfter: 4 });
});
kart(s, MX, 5.45, 12.1, 1.35, { dolgu: C.text1 });
s.addText([kalin("Sınırlılıklar  ", C.accent1),
  { text: `${V.n_hasta} hasta · yalnızca nöbet içeren kayıtlar (prevalans ≈ ${V.orn_kat} kat yüksek) · artefakt ayıklama yok · derin modellerde sınırlı ayar araması, tek doğrulama hastası`,
    options: { color: C.background1 } }],
  { x: MX + 0.3, y: 5.55, w: 11.5, h: 1.15, fontSize: 15, margin: 0, valign: "middle", isTextBox: true });
not(s, `[Konuşmacı 2 · ~0:45 · toplam 18:45]\nDört tartışma noktası var. Basit mi karmaşık mı: 10 hastada öznitelik artı SVM kazandı; derin öğrenme daha büyük veri istiyor. Hastaya özgü mü genel mi: Shoeb ve Guttag'ın hastaya özgü modeli çok az yanlış alarm veriyor ama her hastadan önceden nöbet kaydı istiyor. Hangi eşik ve hangi ölçüt: cevap kullanım amacına bağlı. En önemli sınırlılığımız 10 hasta ve yalnızca nöbet içeren kayıtlar. Sonucu ${U[2].kisa} özetleyecek.`);

// ===========================================================================
// 16. SONUÇ
// ===========================================================================
s = yeni("KAPANIS", "Tartışma ve Sonuç", "Nöbetlerin çoğu yakalanıyor; klinik kullanım için yanlış alarmlar azaltılmalı", "SONUÇ VE ÖNERİLER");
const SN = [["Çizgi uzunluğu ve güç", `nöbetlerin çoğunda arttı (${V.ll_artan} ve ${V.g_artan}); en iyi tek test log güç (AUC ${V.auc_g})`],
  ["Anlamlılık ≠ etki", `epok düzeyinde ${V.anlamli_epok}/12, nöbet düzeyinde ${V.anlamli_nobet}/12 öznitelik anlamlı`],
  ["Prevalans belirleyici", `gerçek prevalansta PKD ${V.pkd_gercek}, NKD ${V.nkd_gercek} → tarama aracı`],
  ["En iyi yöntem normalize SVM", `${V.en_olay} nöbet, ${V.en_gecikme} sn gecikme; derin öğrenme 10 hastada onu geçemedi`]];
SN.forEach((t, k) => {
  const y = 2.25 + k * 1.1;
  yuvarlak(s, MX, y + 0.1, 0.6, String(k + 1), C.accent1);
  s.addText([{ text: t[0], options: { fontSize: 17, bold: true, color: C.background1, breakLine: true } },
    { text: t[1], options: { fontSize: 14, color: "C9CEDD" } }], { x: MX + 0.85, y, w: 6.1, h: 0.95, margin: 0, valign: "middle", isTextBox: true });
});
kart(s, 7.75, 2.2, 5.0, 4.55, { dolgu: C.text2 });
s.addText("Gelecek çalışmalar", { x: 8.0, y: 2.35, w: 4.5, h: 0.4, fontSize: 17, bold: true, color: C.accent1, margin: 0, isTextBox: true });
maddeler(s, ["23 hastanın tamamı ve sürekli (nöbetsiz) kayıtlarla gerçek prevalansta doğrulama",
  "ICA ile artefakt ayıklama; daha çok hastayla derin öğrenme",
  "Maliyet duyarlı eşik seçimi (karar eğrisi analizi)",
  "Hastanın ilk nöbetleriyle Bayesçi kalibrasyon",
  "HBYS'ye HL7/FHIR ile entegre karar destek modülü"], 8.0, 2.85, 4.5, 3.8, { boy: 14, renk: C.background1, aralik: 8 });
not(s, `[Konuşmacı 3 · ~0:45 · toplam 19:30]\nÖzetle: çizgi uzunluğu ve güç nöbetlerin çoğunda artıyor, ama her hastada değil. Anlamlılığı etki büyüklüğü ve bağımsız birimle birlikte yorumlamak gerekiyor. Gerçek prevalansta PKD ${V.pkd_gercek}, NKD ${V.nkd_gercek}; bu bir tarama aracı. En iyi yöntem normalize SVM oldu, ${V.en_olay} nöbeti yakaladı. Sırada daha çok hasta, sürekli kayıtlar ve artefakt ayıklama var.`);

// ===========================================================================
// 17. TEŞEKKÜRLER
// ===========================================================================
s = pres.addSlide({ masterName: "KAPANIS", sectionTitle: "Tartışma ve Sonuç" });
n += 1;
s.addText("Teşekkürler", { placeholder: "title" });
s.addText("Sorularınız?", { x: MX, y: 1.75, w: 12, h: 0.8, fontSize: 30, color: C.accent1, bold: true, margin: 0, isTextBox: true,
  fontFace: THEME.headFontFace });
s.addImage({ path: SEK("eeg_serit"), x: 0, y: 3.0, w: W, h: W / ORAN.eeg_serit, objectName: "eeg_serit",
  altText: "Nöbet başlangıcında bir EEG kanalı" });
s.addText([
  { text: "Temel kaynaklar", options: { bold: true, color: C.background1, breakLine: true } },
  { text: "Goldberger vd., Circulation 2000 (PhysioNet) · Shoeb ve Guttag, ICML 2010 · Fiest vd., Neurology 2017 · DeLong vd., Biometrics 1988 · Youden, Cancer 1950 · Ali vd., R Soc Open Sci 2024",
    options: { color: "C9CEDD" } },
], { x: MX, y: 5.55, w: 12.1, h: 1.1, fontSize: 12, margin: 0, isTextBox: true, paraSpaceAfter: 4 });
not(s, "[Tüm grup · soru-cevap]\nDinlediğiniz için teşekkür ederiz. Sorularınızı alabiliriz. (Yedek slaytlar: hasta bazında sonuçlar, Grad-CAM, korelasyon ve yöntem gerekçeleri.)");

// ===========================================================================
// YEDEK SLAYTLAR (soru-cevap için)
// ===========================================================================

s = yeni("ICERIK", "Yedek slaytlar", "Yedek: En iyi yöntemin hasta bazında sonuçları", "YEDEK · SORU-CEVAP");
const hb = { fill: { color: HEX.lt2 }, bold: true, color: HEX.dk1, fontSize: 14, align: "center", valign: "middle" };
const rows = [[["Test hastası", "AUC", "Duyarlılık", "Özgüllük", "PKD", "Nöbet", "Gecikme (sn)", "YA / saat"].map((t) => ({ text: t, options: hb }))]];
V.hasta.forEach((r) => rows[0].push([r.hasta, r.AUC.toFixed(3).replace(".", ","), "%" + (100 * r.duyarlilik).toFixed(1).replace(".", ","),
  "%" + (100 * r.ozgulluk).toFixed(1).replace(".", ","), "%" + (100 * r.pkd).toFixed(1).replace(".", ","), `${r.tespit}/${r.nobet}`,
  r.medyan_gecikme_sn.toFixed(1).replace(".", ","), r.yanlis_alarm_saat.toFixed(1).replace(".", ",")].map((t) => ({ text: String(t),
  options: { fontSize: 14, color: HEX.dk1, align: "center", valign: "middle" } }))));
s.addTable(rows[0], { x: MX, y: 1.55, w: 12.1, colW: [1.9, 1.3, 1.5, 1.5, 1.3, 1.3, 1.8, 1.5], rowH: 0.38,
  border: { type: "solid", pt: 0.75, color: "D5D9E3" }, fontFace: THEME.bodyFontFace });
s.addText([kalin("Yorum: ", C.accent1), duz("Yöntem normalize SVM. En düşük AUC chb18'de; kaçırılan iki nöbet chb14 ve chb18'de. Her hasta için eşik yalnızca diğer dokuz hastadan seçildi.")],
  { x: MX, y: 5.95, w: 12.1, h: 0.8, fontSize: 14, color: C.text1, margin: 0, valign: "middle", isTextBox: true });
not(s, "Soru gelirse: Hasta bazında sonuçlar. Yöntem normalize SVM. En zor hasta chb18: AUC 0,776. Kaçırılan iki nöbetten biri chb14'te, biri chb18'de.");

s = yeni("ICERIK", "Yedek slaytlar", "Yedek: Yöntemlerin hasta bazında AUC'si", "YEDEK · SORU-CEVAP");
resim(s, "sekil_hasta_auc", MX, 1.7, { w: 12.1 });
not(s, "Soru gelirse: Hangi hastada hangi yöntem iyi? Hastaların çoğunda tüm yöntemler 0,9'un üzerinde; fark chb14 ve chb18 gibi zor hastalarda ortaya çıkıyor. Bu yüzden hasta bazında test yaptık.");

s = yeni("ICERIK", "Yedek slaytlar", "Yedek: Model nöbeti nerede görüyor? (Grad-CAM)", "YEDEK · SORU-CEVAP");
resim(s, "sekil_gradcam", MX, 1.6, { w: 10.6 });
s.addText("Üstte normalize spektrogram, altta modelin baktığı bölge. chb14'te model nöbeti tanımıyor (P = 0,02).", { x: MX, y: 6.4, w: 12.1, h: 0.4, fontSize: 13, color: C.accent6, margin: 0, isTextBox: true });
not(s, "Soru gelirse: Modelin kararını nasıl açıklıyorsunuz? Grad-CAM, kararı en çok etkileyen zaman ve frekans bölgesini gösterir. Bu örneklerde ağırlık çoğunlukla 10 Hz'in altında. Dört örnek olduğu için genelleme yapmıyoruz.");

s = yeni("ICERIK", "Yedek slaytlar", "Yedek: Öznitelikler arası korelasyon ve VIF", "YEDEK · SORU-CEVAP");
resim(s, "sekil_korelasyon", MX, 1.55, { h: 5.3 });
maddeler(s, [
  [kalin("log LL – log güç: ", C.text1), duz(`Pearson r = ${V.r_ll_g}`)],
  [kalin("Bant güçleri: ", C.text1), duz("toplamları 1 (bileşimsel veri) → α bandı referans alındı")],
  [kalin("VIF elemesi: ", C.text1), duz("VIF > 5 olanlardan tek değişkenli AUC'si en düşük olan çıkarıldı")],
  [kalin("Dengesiz sınıf: ", C.accent1), duz(`güç–etiket nokta-iki serili r = ${V.r_g_etiket} iken AUC = ${V.auc_g} → ayırt edicilik için korelasyon yanıltıcı`)],
], 7.2, 1.8, 5.5, 4.8, { boy: 15, aralik: 12 });
not(s, "Soru gelirse: Neden bazı değişkenleri modelden çıkardınız? Çünkü yüksek korelasyon çoklu doğrusallık yaratıyor; VIF ile kontrol ettik.");

s = yeni("ICERIK", "Yedek slaytlar", "Yedek: Kullanılan istatistiksel yöntemler ve gerekçeleri", "YEDEK · SORU-CEVAP");
const yg = [["Mann-Whitney U, Kruskal-Wallis, Wilcoxon", "Normallik tüm dağılımlarda reddedildi; aykırı değerlere dayanıklı"],
  ["Nöbet düzeyi eşleştirilmiş testler", "Epoklar bağımsız değil; nöbet bağımsız birim"],
  ["ROC + DeLong + Youden", "Sürekli test değişkeni; iki korelasyonlu AUC karşılaştırması"],
  ["Wilson GA, log-yöntemi GA", "Oranlar ve benzerlik oranları için doğru kapsama"],
  ["Bayes ile PKD/NKD", "Örneklem prevalansı gerçek prevalanstan farklı"],
  ["Lojistik regresyon + VIF + Hosmer-Lemeshow", "Yorumlanabilir OR; uyum ve çoklu doğrusallık denetimi"],
  ["Hasta-dışarıda-bırak + McNemar", "Gerçek kullanım senaryosu; aynı örneklerde iki sınıflandırıcı"],
  ["Friedman + Wilcoxon (hasta bazında)", "Epoklar hasta içinde kümelenir; bağımsız birim hastadır"]];
const ygRows = [[{ text: "Yöntem", options: hb }, { text: "Neden?", options: hb }]];
yg.forEach((r) => ygRows.push([{ text: r[0], options: { fontSize: 14, bold: true, color: HEX.dk1, valign: "middle" } },
  { text: r[1], options: { fontSize: 14, color: HEX.dk1, valign: "middle" } }]));
s.addTable(ygRows, { x: MX, y: 1.65, w: 12.1, colW: [5.0, 7.1], rowH: 0.56, border: { type: "solid", pt: 0.75, color: "D5D9E3" },
  fontFace: THEME.bodyFontFace });
not(s, "Soru gelirse: Neden bu testleri seçtiniz? Bu tablo her yöntemin gerekçesini özetliyor.");

// ---------------------------------------------------------------------------
(async () => {
  const cikti = path.join(PROJE, "Epilepsi_Nobet_Tespiti_Sunum.pptx");
  await pres.writeFile({ fileName: cikti });
  await applyTheme(cikti, THEME);
  console.log("Kaydedildi:", cikti, "slayt:", n);
})();
