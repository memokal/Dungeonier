import type { CanavarOrnek, EsyaOrnek, OyunDurumu, OyuncuDurumu } from './durum';
import {
  VERI,
  baslikBul,
  katDengesi,
  nitelikGeregi,
  silahBul,
  sinifBul,
  yanelBul,
  yetenekBul,
  zirhBul,
  type ElementTur,
  type NitelikAnahtar,
} from './veri';
import { zarOlasilik, zarTam, type ZarDurumu } from './zar';

export interface OyuncuSayilar {
  isabet: number;
  kacinma: number;
  zirh: number;
  kritikOlasilik: number;
  kritikCarpan: number;
  surprizCarpan: number;
  beceriGucu: number;
  enCokCan: number;
  enCokOz: number;
  enCokNefes: number;
  gorus: number;
  silahMenzil: number;
  silahElement: ElementTur;
  zirhDelme: number;
  siperOrani: number;
  isaretliAzaltma: number;
  silahEnAz: number;
  silahEnCok: number;
  silahArtis: number;
}

export function durumVarMi(durumlar: { id: string; sure: number }[], id: string): boolean {
  return durumlar.some((d) => d.id === id && d.sure > 0);
}

export function yetenekDegeri(o: OyuncuDurumu, id: string, anahtar: string): number {
  const sev = o.yetenekler[id] ?? 0;
  if (sev <= 0) return 0;
  const v = yetenekBul(id);
  if (!v?.d) return 0;
  const val = (v.d as Record<string, number | number[]>)[anahtar];
  if (Array.isArray(val)) return val[Math.min(val.length - 1, sev - 1)] ?? 0;
  return val ?? 0;
}

export function silahGerekEksik(o: OyuncuDurumu, silah: EsyaOrnek | null): number {
  if (!silah) return 0;
  const b = silahBul(silah.veriId);
  if (!b) return 0;
  const gerek = nitelikGeregi(b.kademe.kademe);
  const nit = b.aile.nitelik as NitelikAnahtar;
  const etkinNit = o.sinifId === 'runkar' ? Math.max(o.nitelik[nit], o.nitelik.ZIH) : o.nitelik[nit];
  return Math.max(0, gerek - etkinNit);
}

export function zirhGerekEksik(o: OyuncuDurumu, esya: EsyaOrnek | null, baslikMi = false): number {
  if (!esya) return 0;
  if (baslikMi) {
    const b = baslikBul(esya.veriId);
    if (!b) return 0;
    const gerek = nitelikGeregi(b.kademe.kademe, b.aile.id === 'migfer');
    return Math.max(0, gerek - o.nitelik[b.aile.nitelik as NitelikAnahtar]);
  }
  const z = zirhBul(esya.veriId);
  if (!z) return 0;
  const gerek = nitelikGeregi(z.kademe.kademe, z.aile.id === 'orta');
  return Math.max(0, gerek - o.nitelik[z.aile.nitelik as NitelikAnahtar]);
}

export function oyuncuSayilari(durum: OyunDurumu): OyuncuSayilar {
  const o = durum.oyuncu;
  const D = VERI.denge;
  const sinif = sinifBul(o.sinifId) ?? VERI.siniflar[0];

  const silahEsya = o.ekipman.silah;
  const silahB = silahEsya ? silahBul(silahEsya.veriId) : undefined;
  const zirhEsya = o.ekipman.zirh;
  const zirhB = zirhEsya ? zirhBul(zirhEsya.veriId) : undefined;
  const baslikEsya = o.ekipman.baslik;
  const baslikB = baslikEsya ? baslikBul(baslikEsya.veriId) : undefined;
  const yanelEsya = o.ekipman.yanel;
  const yanelB = yanelEsya ? yanelBul(yanelEsya.veriId) : undefined;

  let zirhHam = 0;
  let kacinma = o.nitelik.CEV * D.oyuncu.kacinmaCev;
  let isabet = D.oyuncu.isabet + o.nitelik.CEV * D.oyuncu.isabetCev;
  let kritikOlasilik = D.oyuncu.kritik + o.nitelik.CEV * D.oyuncu.kritikCev;
  let kritikCarpan = D.oyuncu.kritikCarpan;
  let surprizCarpan = D.oyuncu.surprizCarpan + (o.sinifId === 'golge' ? 0.5 : 0);
  let gorus = D.oyuncu.gorus + (o.sinifId === 'avci' ? 2 : 0);
  let enCokNefes = D.oyuncu.nefes;
  let zirhDelme = 0;
  let siperOrani = D.oyuncu.siperAzaltma;
  let isaretliAzaltma = 0;
  let bgArtis = 0;
  let canYuzdeArtis = 0;
  let ekOz = 0;

  // Zırh + zırh efsunları
  if (zirhB && zirhEsya) {
    const eksik = zirhGerekEksik(o, zirhEsya, false);
    zirhHam += zirhB.kademe.zirh + zirhEsya.yukseltme * D.yukseltme.zirhArti - eksik * D.kademe.eksikNitelikZirh;
    kacinma += zirhB.aile.kacinma - eksik * 2;
    if (zirhB.aile.id === 'agir') enCokNefes -= 1;
    if (zirhB.aile.id === 'cuppe') ekOz += zirhB.kademe.kademe + 1;
    if (zirhEsya.efsun === 'nefesli') enCokNefes += 1;
    if (zirhEsya.efsun === 'hayat') canYuzdeArtis += 8;
    if (zirhEsya.efsun === 'buyulu') bgArtis += 0.1;
    if (zirhEsya.efsun === 'kacak' && o.can < o.enCokCan * 0.5) kacinma += 15;
  }

  // Başlık + başlık efsunları
  if (baslikB && baslikEsya) {
    const eksik = zirhGerekEksik(o, baslikEsya, true);
    zirhHam += baslikB.kademe.zirh + baslikEsya.yukseltme * D.yukseltme.baslikArti - eksik * D.kademe.eksikNitelikZirh;
    kacinma += baslikB.aile.kacinma - eksik * 2;
    const ozVal = (baslikB.aile.d.a[baslikB.kademe.kademe - 1] ?? 0) + baslikEsya.yukseltme * D.yukseltme.baslikOzellikArti;
    if (baslikB.aile.id === 'hbaslik') kritikOlasilik += ozVal;
    if (baslikB.aile.id === 'migfer') canYuzdeArtis += ozVal;
    if (baslikB.aile.id === 'kask') {
      isaretliAzaltma += ozVal / 100;
      gorus -= 1;
    }
    if (baslikB.aile.id === 'sapka') bgArtis += ozVal / 100;
    if (baslikEsya.efsun === 'sahin_gozlu') gorus += 1;
  }

  // Yan el
  if (yanelB && yanelEsya) {
    if (yanelB.veri.id === 'kalkan') {
      const aArr = yanelB.veri.d.a as number[];
      const bArr = yanelB.veri.d.b as number[];
      zirhHam += (aArr[yanelB.kademe - 1] ?? 1) + yanelEsya.yukseltme * D.yukseltme.kalkanArti;
      siperOrani = (bArr[yanelB.kademe - 1] ?? 60) / 100;
    }
  }

  // Silah aile özellikleri
  let silahEnAz = 3;
  let silahEnCok = 5;
  let silahArtis = 0;
  let silahMenzil = 1;
  let silahElement: ElementTur = 'fiziksel';
  if (silahB && silahEsya) {
    silahEnAz = silahB.kademe.hasar[0];
    silahEnCok = silahB.kademe.hasar[1];
    silahMenzil = silahB.aile.menzil;
    const nit = silahB.aile.nitelik as NitelikAnahtar;
    const etkinNit = o.sinifId === 'runkar' ? Math.max(o.nitelik[nit], o.nitelik.ZIH) : o.nitelik[nit];
    silahArtis += etkinNit * D.oyuncu.nitelikHasar + silahEsya.yukseltme * D.yukseltme.silahHasar;
    isabet -= silahGerekEksik(o, silahEsya) * D.kademe.eksikNitelikIsabet;
    if (silahB.aile.id === 'kilic') isabet += 5;
    if (silahB.aile.id === 'topuz' || silahB.aile.id === 'pence') zirhDelme += 0.5;
    if (['kilic', 'balta', 'topuz'].includes(silahB.aile.id)) {
      kritikCarpan += yetenekDegeri(o, 'agir_el', 'a');
      zirhDelme += yetenekDegeri(o, 'agir_el', 'b') / 100;
    }
    if (silahB.aile.id === 'hancer') {
      surprizCarpan += 0.75;
      kritikOlasilik += 8;
    }
    if (silahB.aile.id === 'asa') {
      silahElement = silahEsya.element ?? 'ates';
      bgArtis += silahEsya.yukseltme * D.yukseltme.asaBG;
    }
    if (silahEsya.efsun === 'keskin') kritikOlasilik += 10;
  }

  // Yadigâr etkileri
  const yad = o.yadigarlar ?? [];
  if (yad.includes('cellat_sikkesi')) kritikCarpan += 0.5;
  if (yad.includes('oz_pinari')) ekOz += 6;
  if (yad.includes('sahin_tuyu')) {
    if (silahMenzil > 1) {
      silahMenzil += 2;
      silahArtis += 0.12;
    }
  }
  if (yad.includes('kirik_tac')) silahArtis += 0.4;

  // Sınıf doğuştan + pasif yetenekler
  if (o.sinifId === 'cengaver' && o.ofke > 0) {
    silahArtis += (o.ofke * (sinif.dogustan.d.b ?? 2)) / 100;
  }
  if (o.can < o.enCokCan * 0.5) {
    silahArtis += yetenekDegeri(o, 'aci_esigi', 'a') / 100;
  }
  if (!o.oncekiTurYurudu && silahB && silahB.aile.menzil > 1) {
    silahArtis += yetenekDegeri(o, 'sabit_durus', 'a') / 100;
  }
  if (o.oncekiTurYurudu) {
    kacinma += yetenekDegeri(o, 'hafif_adim', 'a');
  }
  kritikOlasilik += yetenekDegeri(o, 'zayif_nokta', 'a');
  if (o.damgaTur > 0) kritikOlasilik += yetenekDegeri(o, 'keskin_run', 'a');

  const kemikZirh = yetenekDegeri(o, 'kemik_zirh', 'a');
  if (kemikZirh > 0 && o.ruh > 0) {
    zirhHam += Math.min(kemikZirh, o.ruh);
  }

  const demirDurus = yetenekDegeri(o, 'demir_durus', 'a');
  if (demirDurus > 0) {
    const yandaDusman = durum.canavarlar.some((c) => c.can > 0 && Math.max(Math.abs(c.x - o.x), Math.abs(c.y - o.y)) <= 1);
    if (yandaDusman) {
      const kalkanVar = yanelB?.veri.id === 'kalkan';
      zirhHam += kalkanVar ? Math.ceil(demirDurus * 1.5) : demirDurus;
    }
  }

  // Köken pasifleri (Aşama 6)
  const koken = o.kokenId ?? 'insan';
  if (koken === 'cuce') {
    zirhHam += 2;
    enCokNefes -= 1;
  } else if (koken === 'elf') {
    enCokNefes += 1;
    kacinma += 5;
    gorus += 1;
    canYuzdeArtis -= 10;
  } else if (koken === 'ork') {
    canYuzdeArtis += 10;
    ekOz -= 3;
    if (o.can < o.enCokCan * 0.5) silahArtis += 0.1;
  } else if (koken === 'cin') {
    ekOz += 5;
  }

  canYuzdeArtis += yetenekDegeri(o, 'dayanikli', 'a');
  ekOz += yetenekDegeri(o, 'derin_oz', 'a');
  enCokNefes += yetenekDegeri(o, 'genis_ciger', 'a');
  isabet += yetenekDegeri(o, 'nisanci', 'a');
  kritikOlasilik += yetenekDegeri(o, 'nisanci', 'b');

  const anaNit = sinif.anaNitelik as NitelikAnahtar;
  const beceriGucu = (D.oyuncu.bgTaban + o.seviye * D.oyuncu.bgSeviye) * (1 + o.nitelik[anaNit] * D.oyuncu.nitelikHasar + bgArtis);

  const tabanCan = sinif.can + (o.seviye - 1) * sinif.canSeviye + o.nitelik.KUV * D.oyuncu.canKuvBasina;
  const enCokCan = Math.floor(tabanCan * (1 + canYuzdeArtis / 100));
  const enCokOz = Math.floor(sinif.oz + (o.seviye - 1) * sinif.ozSeviye + o.nitelik.ZIH * D.oyuncu.ozZihBasina + ekOz);

  return {
    isabet,
    kacinma: Math.max(0, Math.min(D.oyuncu.kacinmaEnCok, kacinma)),
    zirh: Math.max(0, Math.floor(zirhHam)),
    kritikOlasilik,
    kritikCarpan,
    surprizCarpan,
    beceriGucu,
    enCokCan,
    enCokOz,
    enCokNefes: Math.max(1, enCokNefes),
    gorus: Math.max(3, gorus),
    silahMenzil,
    silahElement,
    zirhDelme: Math.min(1, zirhDelme),
    siperOrani,
    isaretliAzaltma,
    silahEnAz,
    silahEnCok,
    silahArtis,
  };
}

export interface VurusGirdi {
  saldiranIsabet: number;
  hedefKacinma: number;
  kesinIsabet: boolean;
  zarEnAz: number;
  zarEnCok: number;
  artislar: number;
  beceriCarpani: number;
  kritikOlasilik: number;
  kritikCarpan: number;
  surprizMi: boolean;
  surprizCarpan: number;
  hedefAlinanArtis?: number;
  element: ElementTur;
  hedefDirenc: number;
  hedefZirh: number;
  zirhDelme: number;
  siperAzaltma?: number;
}

export interface VurusSonucu {
  isabetYuzde: number;
  isabetEtti: boolean;
  kritik: boolean;
  surpriz: boolean;
  hasar: number;
}

// 02-savas.md 9 adımlı kesin vuruş hesabı
export function vurusHesapla(zar: ZarDurumu, g: VurusGirdi): VurusSonucu {
  const V = VERI.denge.vurus;
  const isabetYuzde = g.kesinIsabet ? 100 : Math.max(V.enAz, Math.min(V.enCok, Math.round(g.saldiranIsabet - g.hedefKacinma)));
  if (!g.kesinIsabet && !zarOlasilik(zar, 'savas', isabetYuzde)) {
    return { isabetYuzde, isabetEtti: false, kritik: false, surpriz: g.surprizMi, hasar: 0 };
  }

  const hamZar = zarTam(zar, 'savas', Math.round(g.zarEnAz), Math.round(g.zarEnCok));
  const kritik = zarOlasilik(zar, 'savas', g.kritikOlasilik);

  let val = hamZar * (1 + g.artislar);
  val *= g.beceriCarpani * (kritik ? g.kritikCarpan : 1) * (g.surprizMi ? g.surprizCarpan : 1);
  if (g.hedefAlinanArtis) val *= 1 + g.hedefAlinanArtis;

  // 6. Direnç
  if (g.hedefDirenc >= 100) {
    return { isabetYuzde, isabetEtti: true, kritik, surpriz: g.surprizMi, hasar: 0 };
  }
  const direnc = Math.max(V.direncEnAz, Math.min(V.direncEnCok, g.hedefDirenc));
  val *= 1 - direnc / 100;

  // 7. Zırh (yalnız fiziksel)
  if (g.element === 'fiziksel' && g.hedefZirh > 0) {
    const etkinZirh = g.hedefZirh * (1 - Math.min(1, g.zirhDelme));
    val = Math.max(val * V.zirhEnAzHasar, val - etkinZirh);
  }

  if (g.siperAzaltma && g.siperAzaltma > 0) {
    val *= 1 - g.siperAzaltma;
  }

  return {
    isabetYuzde,
    isabetEtti: true,
    kritik,
    surpriz: g.surprizMi,
    hasar: Math.max(1, Math.floor(val)),
  };
}

export function vurusOnizle(durum: OyunDurumu, hedef: CanavarOrnek): { isabet: number; enAz: number; enCok: number; oldurebilir: boolean; surpriz: boolean } {
  const s = oyuncuSayilari(durum);
  const sersem = durumVarMi(hedef.durumlar, 'sersem') || durumVarMi(hedef.durumlar, 'donmus');
  const surpriz = hedef.durum === 'uyuyor' || hedef.durum !== 'uyanik' || hedef.acikKalanTur > 0;
  const kesin = sersem || surpriz || durum.oyuncu.nisanAktif;
  const V = VERI.denge.vurus;
  const isabet = kesin ? 100 : Math.max(V.enAz, Math.min(V.enCok, Math.round(s.isabet - hedef.kacinma)));

  const hesap = (zarVal: number) => {
    let val = zarVal * (1 + s.silahArtis);
    if (durum.oyuncu.nisanAktif) val *= 2;
    if (surpriz) val *= s.surprizCarpan;
    if (s.silahElement === 'fiziksel' && hedef.zirh > 0) {
      const etkinZirh = hedef.zirh * (1 - s.zirhDelme);
      val = Math.max(val * V.zirhEnAzHasar, val - etkinZirh);
    }
    return Math.max(1, Math.floor(val));
  };

  const enAz = hesap(s.silahEnAz);
  const enCok = hesap(s.silahEnCok);
  return { isabet, enAz, enCok, oldurebilir: enCok >= hedef.can, surpriz };
}

export function katHasariAl(kat: number): number {
  return katDengesi(kat).hasar;
}
