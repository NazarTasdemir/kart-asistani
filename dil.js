// Cümle motoru: Python sürümündeki dil.py dosyasının birebir JavaScript karşılığı.

export const KARTLAR = new Map();

const UNLULER = "aeıioöuü";
const SERTLER = "fstkçşhp";
const BEN = 0, SEN = 1, O = 2, BIZ = 3;
const ZAMAN_ADI = { simdiki: "şimdiki zaman", gelecek: "gelecek zaman", gecmis: "geçmiş zaman" };
const HAL_ADI = { i: "belirtme eki", e: "yönelme eki", de: "bulunma eki",
                  den: "ayrılma eki", le: "birliktelik/araç eki" };
const ZAMIRLER = {
  ben: { "": "ben", i: "beni", e: "bana", de: "bende", den: "benden", le: "benimle" },
  sen: { "": "sen", i: "seni", e: "sana", de: "sende", den: "senden", le: "seninle" },
  biz: { "": "biz", i: "bizi", e: "bize", de: "bizde", den: "bizden", le: "bizimle" },
};
const zamirMi = (ad) => Object.hasOwn(ZAMIRLER, ad);

// ---------- Ses uyumu ----------
const son = (kelime) => kelime[kelime.length - 1];
const unluMu = (harf) => UNLULER.includes(harf);
const sonUnlu = (kelime) => [...kelime].reverse().find(unluMu) ?? "i";

/** Büyük ünlü uyumuna göre ı / i / u / ü. */
const dar = (kelime) =>
  ({ a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" })[sonUnlu(kelime)];

/** Küçük ünlü uyumuna göre a / e. */
const genis = (kelime) => ("aıou".includes(sonUnlu(kelime)) ? "a" : "e");

const buyut = (cumle) => cumle[0].toLocaleUpperCase("tr") + cumle.slice(1);
const kucult = (cumle) => cumle[0].toLocaleLowerCase("tr") + cumle.slice(1);

// ---------- İsimler ----------
function halEkle(kelime, hal, yumusak) {
  if (!hal) return kelime;
  const y = unluMu(son(kelime)) ? "y" : "";
  const d = SERTLER.includes(son(kelime)) ? "t" : "d";
  if (hal === "i") return (yumusak || kelime) + y + dar(kelime);
  if (hal === "e") return (yumusak || kelime) + y + genis(kelime);
  if (hal === "de") return kelime + d + genis(kelime);
  if (hal === "den") return kelime + d + genis(kelime) + "n";
  return kelime + y + "l" + genis(kelime);
}

function kisiHali(ad, hal) {
  if (zamirMi(ad)) return ZAMIRLER[ad][hal];
  const kart = KARTLAR.get(ad);
  const ekli = halEkle(kart.iyelik, hal);
  return hal && kart.ozel_ad                       // Ayşe'ye
    ? kart.iyelik + "'" + ekli.slice(kart.iyelik.length) : ekli;
}

/** annem -> annemin, Ayşe -> Ayşe'nin */
function tamlayan(ad) {
  const { iyelik, ozel_ad } = KARTLAR.get(ad);
  return iyelik + (ozel_ad ? "'" : "") + (unluMu(son(iyelik)) ? "n" : "") + dar(iyelik) + "n";
}

/** anne -> anne (seslenirken "annem" denmez), öğretmen -> öğretmenim */
const hitapEt = (ad) => (ad === "anne" || ad === "baba" ? ad : KARTLAR.get(ad).iyelik);

// ---------- Fiiller ----------
function fiilCek(fiil, zaman, kisi, olumsuz = false, soru = false) {
  const kok = fiil.kok;
  const yumusak = fiil.yumusak ?? kok;
  const unlu = unluMu(son(kok));
  let govde;

  if (zaman === "simdiki") {
    if (olumsuz) govde = kok + "m" + dar(kok) + "yor";
    else if (unlu) govde = kok.slice(0, -1) + dar(kok.slice(0, -1)) + "yor";   // istiyor
    else govde = yumusak + dar(kok) + "yor";
    return soru ? govde + " mu" + ["yum", "sun", "", "yuz"][kisi]
                : govde + ["um", "sun", "", "uz"][kisi];
  }

  const a = genis(kok);
  const i = dar(a);
  if (zaman === "gelecek") {
    if (olumsuz) govde = kok + "m" + a + "y";
    else if (kok === "ye") govde = "yiy";
    else govde = unlu ? kok + "y" : yumusak;
    govde += a + "c" + a;
    return soru ? govde + "k m" + i + ["y" + i + "m", "s" + i + "n", "", "y" + i + "z"][kisi]
                : govde + ["ğ" + i + "m", "ks" + i + "n", "k", "ğ" + i + "z"][kisi];
  }

  govde = olumsuz ? kok + "m" + a + "d" + i
                  : kok + (SERTLER.includes(son(kok)) ? "t" : "d") + dar(kok);
  return govde + ["m", "n", "", "k"][kisi] + (soru ? " m" + dar(govde) : "");
}

/** İsim cümlesi: mutlu -> mutluyum, mutlu değilim, mutlu musun, mutluydum. */
function yuklemYap(kelime, zaman, kisi, olumsuz, soru) {
  if (zaman === "gelecek") return kelime + " " + fiilCek({ kok: "ol" }, "gelecek", kisi, olumsuz, soru);
  if (olumsuz) kelime += " değil";
  if (soru) kelime += " m" + dar(kelime);
  const y = unluMu(son(kelime)) ? "y" : "";
  const i = dar(kelime);
  if (zaman === "gecmis") {
    const d = SERTLER.includes(son(kelime)) ? "t" : "d";
    return kelime + y + d + i + ["m", "n", "", "k"][kisi];
  }
  return kelime + [y + i + "m", "s" + i + "n", "", y + i + "z"][kisi];
}

// ---------- Cümle ----------
/** [peynir, ekmek, su] -> peynir, ekmek ve su */
const ve = (kelimeler) =>
  [kelimeler.slice(0, -1).join(", "), ...kelimeler.slice(-1)].filter(Boolean).join(" ve ");

/** Kişi kartı hem özne hem hitap olabilir, iki okunuşu da döndürür. */
export function secenekler(adlar) {
  const sonuc = [cumleKur(adlar).cumle];
  const kisi = adlar.find((a) => KARTLAR.get(a).tur === "kisi");
  const yuklemVar = adlar.some((a) => ["fiil", "sifat"].includes(KARTLAR.get(a).tur));
  if (kisi && !zamirMi(kisi) && yuklemVar && !adlar.includes("lütfen") && !adlar.includes("nerede")) {
    const kalan = adlar.filter((a) => a !== kisi);
    let { cumle } = cumleKur(kalan);
    if (!kalan.some((a) => KARTLAR.get(a).ozel_ad && cumle.startsWith(a))) cumle = kucult(cumle);
    sonuc.push(buyut(hitapEt(kisi)) + ", " + cumle);
  }
  return sonuc;
}

/** Kart adlarından cümleyi, açıklama adımlarını ve uyarıları üretir. */
export function cumleKur(adlar) {
  if (!adlar.length) return { cumle: "", adimlar: [], uyarilar: [] };

  const adimlar = [], uyarilar = [];
  const sec = (tur) => [...new Set(adlar.filter((a) => KARTLAR.get(a).tur === tur))];

  const kisiler = sec("kisi"), fiiller = sec("fiil"), sifatlar = sec("sifat");
  const vucut = sec("vucut"), sozler = sec("soz");
  let nesneler = sec("nesne"), yerler = sec("yer");
  const var_ = (soz) => sozler.includes(soz);
  const olumsuz = var_("değil"), soru = var_("soru"), lutfen = var_("lütfen");
  const daha = var_("biraz daha");
  let cok = var_("çok");
  const girisler = sozler.filter((s) => ["evet", "hayır", "teşekkürler"].includes(s));
  const zamanlar = sozler.filter((s) => ["dün", "bugün", "şimdi", "sonra", "yarın"].includes(s));
  let zaman = zamanlar.includes("dün") ? "gecmis"
    : zamanlar.includes("yarın") || zamanlar.includes("sonra") ? "gelecek" : "simdiki";

  function bitir(parcalar, lutfenSonda = false) {
    const govde = parcalar.filter(Boolean).join(" ");
    let metin = [...girisler, ...(govde ? [govde] : [])].join(", ");
    if (lutfenSonda) metin = metin ? metin + ", lütfen" : "lütfen";
    if (!metin) return { cumle: "", adimlar: [], uyarilar: ["Bir kart daha seç."] };
    return { cumle: buyut(metin) + (soru || var_("nerede") ? "?" : "."), adimlar, uyarilar };
  }

  /** Bir isim kartına hâl eki takar ve yapılanı açıklar. */
  function ekle(ad, hal) {
    const kart = KARTLAR.get(ad);
    const sonuc = kart.tur === "kisi" ? kisiHali(ad, hal)
      : kart.tur === "vucut" ? halEkle(kart.iyelik[0], hal)
      : halEkle(ad, hal, kart.yumusak);
    if (hal) adimlar.push(`${ad} → ${sonuc} (${HAL_ADI[hal]})`);
    return sonuc;
  }

  // Özne: söylenmemişse soruda "sen", diğer cümlelerde "ben"
  const varsayilan = soru ? "sen" : "ben";
  function ozneBul() {
    const ad = kisiler[0] ?? varsayilan;
    if (!kisiler.length) adimlar.push(`Kişi kartı yok, özne “${ad}” kabul edildi`);
    const no = { ben: BEN, sen: SEN, biz: BIZ }[ad] ?? O;
    return [no, no === O ? kisiHali(ad, "") : ""];
  }

  // ----- Fiilsiz cümleler -----
  if (!fiiller.length) {
    if (var_("nerede")) {
      if (kisiler.length && zamirMi(kisiler[0]))
        return bitir([yuklemYap("nerede", "simdiki", ozneBul()[0], false, false)]);
      return bitir([ve([...kisiler.map((k) => kisiHali(k, "")), ...nesneler, ...yerler]), "nerede"]);
    }
    if (sifatlar.length || (kisiler.length && yerler.length)) {
      const [no, ozne] = ozneBul();
      const yerli = ve(yerler.map((y) => ekle(y, "de")));
      const yuklem = sifatlar.length ? ve(sifatlar) : yerli;
      const yer = sifatlar.length ? yerli : "";
      const sonuc = yuklemYap(yuklem, zaman, no, olumsuz, soru);
      adimlar.push(`${yuklem} → ${sonuc} (kişi eki)`);
      if (nesneler.length || vucut.length) uyarilar.push("Bazı kartlar cümleye yerleştirilemedi.");
      return bitir([ve(zamanlar), ozne, yer, cok ? "çok" : "", sonuc], lutfen);
    }
    const isimler = [...kisiler, ...nesneler, ...yerler, ...vucut.map((v) => KARTLAR.get(v).iyelik[0])];
    if (isimler.length) uyarilar.push("Eylem kartı ekleyince tam cümle kurulur.");
    return bitir([ve(zamanlar), daha ? "biraz daha" : "", cok ? "çok" : "", ve(isimler),
                  olumsuz ? "değil" : ""], lutfen);
  }

  // ----- Fiilli cümleler -----
  /** Eylemden önce söylenen duygu: yorgunum, (uyumak istiyorum) */
  function duyguCumlesi(no) {
    let kelime = ve(sifatlar);
    if (cok && adlar.indexOf("çok") + 1 === adlar.indexOf(sifatlar[0])) {
      kelime = "çok " + kelime;                    // çok, yanındaki duyguya ait
      cok = false;
    }
    const sonuc = yuklemYap(kelime, zaman === "gecmis" ? "gecmis" : "simdiki", no, false, false);
    adimlar.push(`${kelime} → ${sonuc} (duygu ayrı bir cümle oldu)`);
    return sonuc + ",";
  }

  const digerleri = fiiller.filter((f) => f !== "istemek");
  if (digerleri.length > 1) uyarilar.push("Bu sürüm tek eylemle çalışır, son eylem kullanıldı.");
  let ana = son(fiiller), yan = null;
  if (fiiller.includes("istemek")) {
    ana = "istemek";
    yan = son(digerleri) ?? null;
  }

  if (ana === "ağrımak") {
    const sahip = kisiler[0] ?? varsayilan;
    const no = { ben: 0, sen: 1 }[sahip] ?? 2;
    const parca = ve(vucut.map((v) => KARTLAR.get(v).iyelik[no]));
    if (vucut.length) adimlar.push(`${ve(vucut)} → ${parca} (iyelik eki)`);
    let ozne = no === 2 && !zamirMi(sahip) ? tamlayan(sahip) : "";
    let duygu = "";
    if (sifatlar.length && no === 0 && !soru) duygu = duyguCumlesi(BEN);
    else if (sifatlar.length) uyarilar.push("Duygu kartı bu cümlede kullanılamadı.");
    ozne = `${duygu} ${ozne}`.trim();
    const sonuc = fiilCek(KARTLAR.get(ana), zaman, O, olumsuz, soru);
    adimlar.push(`${ana} → ${sonuc} (${ZAMAN_ADI[zaman]})`);
    return bitir([ve(zamanlar), ozne, parca, cok ? "çok" : "", sonuc], lutfen);
  }

  const benBiz = (ad) => ad === "ben" || ad === "biz";
  const yardimli = ["vermek", "bakmak", "yardım etmek"].includes(ana);
  const emir = lutfen && !soru && ana !== "istemek"
    && (!kisiler.length || !benBiz(kisiler[0]) || yardimli);
  if (lutfen && !emir && !soru && ana !== "istemek") {
    [ana, yan] = ["istemek", ana];
    adimlar.push("“lütfen” olduğu için istek cümlesi kuruldu");
  }
  if (ana === "istemek" && !yan && yerler.length && !nesneler.length) {
    yan = "gitmek";
    adimlar.push("Yer istendiği için “gitmek” eklendi");
  }

  const hedef = KARTLAR.get(yan ?? ana);           // hâl eklerini belirleyen fiil
  nesneler = [...nesneler, ...vucut];
  if ((["i", "e", "den"].includes(hedef.nesne) || hedef.ad === "çizmek") && !nesneler.length)
    [nesneler, yerler] = [yerler, []];             // parkı seviyorum, ev çiziyorum

  // Özne ve hitap
  let hitap = "", ozne = "", no = BEN, kalan;
  if (emir) {
    kalan = [...kisiler];
    if (kalan.length && !benBiz(kalan[0])) {
      const ilk = kalan.shift();
      if (ilk !== "sen") hitap = hitapEt(ilk) + ",";
    }
  } else if (!kisiler.length && nesneler.length && KARTLAR.get(nesneler[0]).ozne
             && ["gelmek", "gitmek", "uyumak", "durmak"].includes(ana)) {
    [ozne, no, kalan] = [nesneler[0], O, []];
    nesneler = nesneler.slice(1);
  } else {
    [no, ozne] = ozneBul();
    kalan = kisiler.slice(1);
  }

  if (sifatlar.length && (emir || soru)) uyarilar.push("Duygu kartı bu cümlede kullanılamadı.");
  else if (sifatlar.length) ozne = `${ozne} ${duyguCumlesi(no)}`.trim();

  // İkinci kişi
  let kHal = hedef.kisi ?? "le";
  if (hedef.yer && yerler.length) kHal = "le";     // annemle parka gidiyorum
  else if (kHal === "i" && nesneler.length) kHal = hedef.ad === "istemek" ? "den" : "le";
  const kisi = ve(kalan.map((k) => ekle(k, kHal)));

  const yer = ve(yerler.map((y) => ekle(y, hedef.yer ?? "de")));
  const nHal = hedef.nesne ?? "";
  let nesne = ve(nesneler.map((n) => ekle(n, nHal)));
  if (!nesne && hedef.ad === "yemek" && !yan) nesne = "yemek";      // yemek yiyorum

  const miktar = [daha && "biraz daha", cok && "çok"].filter(Boolean).join(" ");
  const nesneGrubu = nHal ? nesne : `${miktar} ${nesne}`.trim();    // çok su istiyorum
  const fiilOncesi = nHal ? miktar : "";                            // annemi çok seviyorum

  // Yüklem
  let yuklem;
  if (emir) {
    const { kok } = KARTLAR.get(ana);
    yuklem = kok + (olumsuz ? "m" + genis(kok) : "");
    adimlar.push(`${ana} → ${yuklem} (rica)`);
  } else {
    if (ana === "istemek" && zaman === "gelecek") zaman = "simdiki"; // yarın gitmek istiyorum
    yuklem = fiilCek(KARTLAR.get(ana), zaman, no, olumsuz, soru);
    adimlar.push(`${ana} → ${yuklem} (${ZAMAN_ADI[zaman]}${olumsuz ? ", olumsuz" : ""})`);
  }

  const orta = hedef.yer === "e" && nHal === "le" ? [kisi, nesneGrubu, yer]   // arabayla okula
    : kHal === "le" ? [kisi, yer, nesneGrubu]                                 // annemle parkta topla
    : [yer, kisi, nesneGrubu];
  return bitir([hitap, emir ? "lütfen" : "", ve(zamanlar), ozne, ...orta, fiilOncesi, yan ?? "", yuklem],
               lutfen && !emir);
}
