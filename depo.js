// Geçmişi ve özel kartları telefonun içinde saklar. Hiçbir veri internete gönderilmez.
import { KARTLAR } from "./dil.js";

const ONEK = "kart-asistani:";
const EN_COK_GECMIS = 500;
const TURLER = { Yiyecekler: "nesne", Eşyalar: "nesne", Yerler: "yer", Kişiler: "kisi" };
export const YUMUSAMA = { p: "b", ç: "c", t: "d", k: "ğ" };

function oku(ad) {
  try {
    const veri = JSON.parse(localStorage.getItem(ONEK + ad));
    return Array.isArray(veri) ? veri : [];
  } catch {
    return [];
  }
}

function yaz(ad, veri) {
  try {
    localStorage.setItem(ONEK + ad, JSON.stringify(veri));
  } catch {
    throw new Error("Telefonda kayıt için yer kalmadı.");
  }
}

// ---------- Geçmiş ----------
export const gecmisOku = () => oku("gecmis").filter((dizi) => dizi.every((ad) => KARTLAR.has(ad)));
export const gecmiseEkle = (dizi) => yaz("gecmis", [...oku("gecmis"), dizi].slice(-EN_COK_GECMIS));
export const gecmisiSil = () => localStorage.removeItem(ONEK + "gecmis");

// ---------- Özel kartlar ----------
export const kucuk = (metin) => metin.toLocaleLowerCase("tr");
const ozeller = () => [...KARTLAR.values()].filter((k) => k.ozel);

export function ozelleriYukle() {
  for (const kart of oku("ozel")) if (!KARTLAR.has(kart.ad)) KARTLAR.set(kart.ad, kart);
}

/** Kartı doğrular ve ekler. Sorun varsa kullanıcıya gösterilecek hatayı verir. */
export function ozelEkle(ad, kategori, yumusar, gorsel) {
  ad = kucuk(ad).trim().split(/\s+/).join(" ");
  if (!/^[a-zçğıöşü]+( [a-zçğıöşü]+)*$/.test(ad) || ad.length > 20)
    throw new Error("Kart adı yalnızca harflerden oluşmalı ve en çok 20 karakter olmalı.");
  if (!/[aeıioöuü]/.test(ad)) throw new Error("Kart adında en az bir ünlü harf olmalı.");
  if ([...KARTLAR.keys()].some((k) => kucuk(k) === ad)) throw new Error("Bu adda bir kart zaten var.");

  const kisi = kategori === "Kişiler";
  if (kisi) ad = ad.split(" ").map((p) => p[0].toLocaleUpperCase("tr") + p.slice(1)).join(" ");
  const kart = { ad, resim: "🖼️", gorsel, kategori, tur: TURLER[kategori], ozel: true };
  if (kisi) Object.assign(kart, { iyelik: ad, ozel_ad: true });
  else if (yumusar && YUMUSAMA[ad.at(-1)]) kart.yumusak = ad.slice(0, -1) + YUMUSAMA[ad.at(-1)];

  yaz("ozel", [...ozeller(), kart]);       // önce kaydet: yer yoksa kart hiç eklenmez
  KARTLAR.set(ad, kart);
  return kart;
}

export function ozelSil(ad) {
  yaz("ozel", ozeller().filter((k) => k.ad !== ad));
  KARTLAR.delete(ad);
}
