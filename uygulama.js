import { KARTLAR, cumleKur, secenekler } from "./dil.js";
import { Oneri } from "./oneri.js";
import * as depo from "./depo.js";

const $ = (id) => document.getElementById(id);
let secilen = [];        // seçilen kart adları, sırayla
let kategori = "";
let model, acil, oneri;

// ---------- Yardımcılar ----------
function yap(etiket, metin, sinif) {
  const e = document.createElement(etiket);
  if (metin) e.textContent = metin;
  if (sinif) e.className = sinif;
  return e;
}

function dugme(metin, tiklaninca, sinif) {
  const d = yap("button", metin, sinif);
  d.type = "button";
  d.onclick = tiklaninca;
  return d;
}

function kartDugmesi(kart, tiklaninca, etiket) {
  const d = dugme("", tiklaninca, "kart");
  if (kart.gorsel) {
    const resim = yap("img");
    resim.src = kart.gorsel;
    resim.alt = "";
    d.append(resim);
  } else {
    const emoji = yap("span", kart.resim);
    emoji.setAttribute("aria-hidden", "true");
    d.append(emoji);
  }
  d.append(kart.ad);
  if (etiket) d.setAttribute("aria-label", etiket);
  return d;
}

function seslendir(metin) {
  if (!("speechSynthesis" in window)) {
    $("uyari").textContent = "Bu tarayıcı sesli okumayı desteklemiyor.";
    return;
  }
  const sesler = speechSynthesis.getVoices();
  const turkce = sesler.find((s) => s.lang.toLowerCase().startsWith("tr"));
  // Ses listesi bazı telefonlarda geç yüklenir, boş liste "ses yok" demek değildir.
  if (sesler.length && !turkce) $("uyari").textContent = "Bu cihazda Türkçe ses bulunamadı, okuma bozuk olabilir.";
  const soz = new SpeechSynthesisUtterance(metin);
  soz.lang = "tr-TR";
  if (turkce) soz.voice = turkce;
  soz.rate = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(soz);
}

// ---------- Kart seçimi ----------
const ekle = (ad) => { if (secilen.length < 12) { secilen.push(ad); guncelle(); } };

function kategorileriCiz() {
  const kartlar = [...KARTLAR.values()];
  const adlar = [...new Set(kartlar.map((k) => k.kategori))];
  kategori ||= adlar[0];
  $("kategoriler").replaceChildren(...adlar.map((ad) => {
    const d = dugme(ad, () => { kategori = ad; kategorileriCiz(); });
    d.setAttribute("aria-pressed", ad === kategori);
    return d;
  }));
  $("kartlar").replaceChildren(...kartlar
    .filter((k) => k.kategori === kategori)
    .map((k) => kartDugmesi(k, () => ekle(k.ad))));
}

function secenekleriCiz(cumleler) {
  $("secenekler").hidden = cumleler.length < 2;
  $("secenek-dugmeleri").replaceChildren(...cumleler
    .filter((c) => c !== $("cumle").textContent)
    .map((c) => dugme(c, () => { $("cumle").textContent = c; secenekleriCiz(cumleler); })));
}

function guncelle() {
  const serit = secilen.map((ad, i) =>
    kartDugmesi(KARTLAR.get(ad), () => { secilen.splice(i, 1); guncelle(); }, `${ad} kartını çıkar`));
  if (!serit.length) serit.push(yap("span", "Başlamak için bir karta dokun.", "bos"));
  $("secilenler").replaceChildren(...serit);
  $("sil").disabled = $("temizle").disabled = !secilen.length;

  const { cumle, adimlar, uyarilar } = cumleKur(secilen);
  $("cumle").textContent = cumle;
  $("konus").disabled = !cumle;
  $("uyari").textContent = uyarilar.join(" ");
  secenekleriCiz(secenekler(secilen));
  $("adimlar").replaceChildren(...adimlar.map((a) => yap("li", a)));
  $("oneriler").replaceChildren(...oneri.oner(secilen)
    .map((ad) => kartDugmesi(KARTLAR.get(ad), () => ekle(ad))));
}

$("konus").onclick = () => {
  seslendir($("cumle").textContent);
  oneri.ogren(secilen);
  try {
    depo.gecmiseEkle([...secilen]);
  } catch (hata) {
    $("uyari").textContent = hata.message;
  }
};
$("sil").onclick = () => { secilen.pop(); guncelle(); };
$("temizle").onclick = () => { secilen = []; guncelle(); };

// ---------- Yetişkin ayarları ----------
function yumusamaSor() {
  const ad = depo.kucuk($("ozel-ad").value.trim());
  const yeni = depo.YUMUSAMA[ad.at(-1)];
  const sor = Boolean(yeni) && $("ozel-kategori").value !== "Kişiler";
  $("yumusar-satiri").hidden = !sor;
  if (!sor) return;
  const unlu = [...ad].reverse().find((h) => "aeıioöuü".includes(h)) || "i";
  const ek = { a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" }[unlu];
  $("ozel-yumusar").replaceChildren(
    new Option(`${ad}${ek} seviyorum`, ""), new Option(`${ad.slice(0, -1)}${yeni}${ek} seviyorum`, "evet"));
}
$("ozel-ad").oninput = $("ozel-kategori").onchange = yumusamaSor;

/** Fotoğrafı 300 piksele küçültür. Yeniden çizildiği için konum gibi gizli bilgiler de silinir. */
async function kucult(dosya) {
  const resim = await createImageBitmap(dosya);
  const oran = Math.min(1, 300 / Math.max(resim.width, resim.height));
  const tuval = yap("canvas");
  tuval.width = Math.max(1, Math.round(resim.width * oran));
  tuval.height = Math.max(1, Math.round(resim.height * oran));
  const kalem = tuval.getContext("2d");
  kalem.fillStyle = "#fff";
  kalem.fillRect(0, 0, tuval.width, tuval.height);
  kalem.drawImage(resim, 0, 0, tuval.width, tuval.height);
  return tuval.toDataURL("image/jpeg", 0.8);
}

$("ozel-form").onsubmit = async (olay) => {
  olay.preventDefault();
  const durum = $("ozel-durum");
  let resim;
  try {
    resim = await kucult($("ozel-resim").files[0]);
  } catch {
    durum.textContent = "Bu fotoğraf açılamadı, başka bir fotoğraf dene.";
    return;
  }
  try {
    const yumusar = !$("yumusar-satiri").hidden && $("ozel-yumusar").value === "evet";
    const kart = depo.ozelEkle($("ozel-ad").value, $("ozel-kategori").value, yumusar, resim);
    $("ozel-form").reset();
    yumusamaSor();
    kategori = kart.kategori;
    kategorileriCiz();
    ozelleriCiz();
    guncelle();
    durum.textContent = `“${kart.ad}” kartı ${kategori} grubuna eklendi.`;
  } catch (hata) {
    durum.textContent = hata.message;
  }
};

function ozelleriCiz() {
  const ozeller = [...KARTLAR.values()].filter((k) => k.ozel);
  $("ozel-liste").replaceChildren(...ozeller.map((k) => {
    const satir = yap("li", k.ad + " ");
    const sil = dugme("Sil", () => {
      if (!confirm(`“${k.ad}” kartı ve fotoğrafı silinsin mi?`)) return;
      depo.ozelSil(k.ad);
      secilen = secilen.filter((ad) => ad !== k.ad);
      oneri = new Oneri(model, depo.gecmisOku());
      kategorileriCiz();
      ozelleriCiz();
      guncelle();
    });
    sil.setAttribute("aria-label", `${k.ad} kartını sil`);
    satir.append(sil);
    return satir;
  }));
  if (!ozeller.length) $("ozel-liste").append(yap("li", "Henüz kart eklenmedi."));
}

$("gecmisi-sil").onclick = () => {
  if (!confirm("Öğrenilen tüm seçimler silinsin mi? Bu geri alınamaz.")) return;
  depo.gecmisiSil();
  oneri = new Oneri(model);
  $("gecmis-durum").textContent = "Geçmiş silindi.";
  guncelle();
};

// ---------- Başlangıç ----------
async function basla() {
  const yanit = await fetch("veriler.json");
  if (!yanit.ok) throw new Error(yanit.status);
  const veri = await yanit.json();
  veri.kartlar.forEach((k) => KARTLAR.set(k.ad, k));
  ({ model, acil } = veri);
  depo.ozelleriYukle();
  oneri = new Oneri(model, depo.gecmisOku());
  $("acil").replaceChildren(...acil.map((a) => kartDugmesi(a, () => seslendir(a.cumle), a.cumle)));
  kategorileriCiz();
  ozelleriCiz();
  guncelle();
}

window.speechSynthesis?.getVoices();     // ses listesini önceden yükletir
basla().catch(() => {
  $("uyari").textContent = "Uygulama açılamadı. İnternete bağlanıp sayfayı yenile.";
});
navigator.serviceWorker?.register("sw.js").catch(() => {});   // internetsiz çalışma
navigator.storage?.persist?.();          // kayıtların kendiliğinden silinmemesi için
