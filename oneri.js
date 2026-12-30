// Kart önerisi: Python'da eğitilen sinir ağını telefonda çalıştırır ve kullanıcıya uyarlar.
// (tahmin.py içindeki SinirAgi ile kisisel.py içindeki KisiselOneri'nin karşılığı)
import { KARTLAR } from "./dil.js";

const BENZER = { Yiyecekler: "elma", Eşyalar: "top", Yerler: "park", Kişiler: "arkadaş" };

export class Oneri {
  constructor(model, gecmis = []) {
    this.model = model;
    this.sira = new Map(model.adlar.map((ad, i) => [ad, i]));
    this.sayac = new Map();
    this.toplam = 0;
    gecmis.forEach((dizi) => this.ogren(dizi));
  }

  ogren(dizi) {
    for (const ad of dizi) this.sayac.set(ad, (this.sayac.get(ad) ?? 0) + 1);
    this.toplam += dizi.length;
  }

  /** Modelin tanımadığı özel kart yerine aynı gruptan tanıdık bir kart. */
  tanidik(ad) {
    return this.sira.has(ad) ? ad : BENZER[KARTLAR.get(ad).kategori];
  }

  /** Tek gizli katmanlı ağ: girdi -> ReLU -> softmax. */
  agPuani(onceki) {
    const { w1, b1, w2, b2, siniflar, adlar } = this.model;
    const n = adlar.length;
    const no = onceki.map((ad) => this.sira.get(this.tanidik(ad)));
    const girdiler = new Set(no.map((i) => 2 * n + i));
    if (no.length) girdiler.add(no[no.length - 1]);
    if (no.length > 1) girdiler.add(n + no[no.length - 2]);

    const gizli = b1.map((b, j) => {
      let t = b;
      for (const i of girdiler) t += w1[i][j];
      return Math.max(0, t);
    });
    const cikti = b2.map((b, k) => gizli.reduce((t, g, j) => t + g * w2[j][k], b));
    const enBuyuk = Math.max(...cikti);
    const us = cikti.map((c) => Math.exp(c - enBuyuk));
    const toplam = us.reduce((a, b) => a + b, 0);
    const puan = new Array(n).fill(0);
    siniflar.forEach((s, k) => { puan[s] = us[k] / toplam; });
    return puan;
  }

  oner(onceki, k = 6) {
    const ag = this.agPuani(onceki);
    const { genel, guven } = this.model;
    const puanlar = [];
    for (const ad of KARTLAR.keys()) {
      if (onceki.includes(ad)) continue;
      const i = this.sira.get(this.tanidik(ad));
      const kisisel = ((this.sayac.get(ad) ?? 0) + guven * genel[i]) / (this.toplam + guven);
      puanlar.push([ad, ag[i] * kisisel / genel[i]]);
    }
    return puanlar.sort((a, b) => b[1] - a[1]).slice(0, k).map(([ad]) => ad);
  }
}
