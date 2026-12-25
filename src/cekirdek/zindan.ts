import type { CanavarOrnek, DukkanUrun, EsyaOrnek, FiciVarlik, HaritaDurumu, KareTur, Nadirlik, YerEsyasi } from './durum';
import { kareAl, kareKoy } from './gorus';
import { VERI, bossBul, canavarBul, katDengesi, silahBul, baslikBul, zirhBul, tuketimBul } from './veri';
import { mesafeChebyshev, yolBul } from './yol';
import { zarOlasilik, zarSec, zarTam, type ZarDurumu } from './zar';

interface Oda {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

export interface KatUretimSonucu {
  harita: HaritaDurumu;
  canavarlar: CanavarOrnek[];
  yerEsyalari: YerEsyasi[];
  ficilar: FiciVarlik[];
  dukkan: DukkanUrun[];
  sonrakiUid: number;
}

function esyaOlustur(
  uid: number,
  veriId: string,
  zar: ZarDurumu,
  nadirlikZorla?: Nadirlik
): EsyaOrnek {
  const nadirlik: Nadirlik =
    nadirlikZorla ??
    (zarOlasilik(zar, 'esya', 28) ? 'nadir' : 'siradan');
  const yukseltme = nadirlik === 'nadir' && zarOlasilik(zar, 'esya', 45) ? 1 : 0;

  const efsunSec = (yer: 'silah' | 'zirh' | 'baslik'): string | undefined => {
    if (nadirlik !== 'nadir') return undefined;
    const hav = VERI.efsunlar.filter((ef) => ef.yer === yer);
    return hav.length ? zarSec(zar, 'esya', hav).id : undefined;
  };

  const s = silahBul(veriId);
  if (s) {
    const elem = s.aile.id === 'asa' ? zarSec(zar, 'esya', ['ates', 'buz', 'yildirim', 'golge'] as const) : undefined;
    return { uid, veriId, tur: 'silah', ad: s.kademe.ad, adet: 1, yukseltme, nadirlik, element: elem, efsun: efsunSec('silah') };
  }
  const z = zirhBul(veriId);
  if (z) return { uid, veriId, tur: 'zirh', ad: z.kademe.ad, adet: 1, yukseltme, nadirlik, efsun: efsunSec('zirh') };
  const b = baslikBul(veriId);
  if (b) return { uid, veriId, tur: 'baslik', ad: b.kademe.ad, adet: 1, yukseltme, nadirlik, efsun: efsunSec('baslik') };
  const t = tuketimBul(veriId);
  if (t) return { uid, veriId, tur: 'tuketim', ad: t.ad, adet: veriId === 'firlatma_bicagi' ? 3 : 1, yukseltme: 0, nadirlik: 'siradan' };
  return { uid, veriId, tur: 'yanel', ad: 'Tahta Kalkan', adet: 1, yukseltme, nadirlik };
}

export function canavarYarat(
  id: number,
  veriId: string,
  kat: number,
  x: number,
  y: number,
  zar: ZarDurumu,
  uyanikBasla = false,
  bolunmusMu = false,
  basZaman = 100
): CanavarOrnek {
  const k = katDengesi(kat);
  const v = canavarBul(veriId) ?? VERI.canavarlar[0];
  const enCokCan = Math.max(4, Math.round(k.can * v.can * (bolunmusMu ? 0.5 : 1)));
  const hasar = Math.max(1, Math.round(k.hasar * v.hasar * (bolunmusMu ? 0.75 : 1)));
  const zirh = Math.floor(k.zirh * (0.5 + v.zirh / 2));
  const durum = uyanikBasla ? 'uyanik' : zarOlasilik(zar, 'canavar', 50) ? 'uyuyor' : zarOlasilik(zar, 'canavar', 60) ? 'dolasiyor' : 'uyuyor';

  return {
    id,
    veriId: v.id,
    ad: bolunmusMu ? `Küçük ${v.ad}` : v.ad,
    x,
    y,
    can: enCokCan,
    enCokCan,
    hasar,
    zirh,
    isabet: k.isabet,
    kacinma: k.kacinma + v.kacinma,
    hiz: v.hiz,
    menzil: v.menzil,
    davranis: v.davranis,
    maliyet: v.maliyet,
    zaman: basZaman,
    durum,
    sonBilinenX: x,
    sonBilinenY: y,
    gorusKayipTur: 0,
    bossMu: false,
    faz: 1,
    hucumBekleme: 0,
    bolunmusMu,
    acikKalanTur: 0,
    durumlar: [],
  };
}

function koridorKaz(h: HaritaDurumu, x0: number, y0: number, x1: number, y1: number, yatayOnce: boolean): void {
  let x = x0;
  let y = y0;
  const kaz = (cx: number, cy: number) => {
    if (kareAl(h, cx, cy) === 'duvar') kareKoy(h, cx, cy, 'zemin');
  };
  if (yatayOnce) {
    while (x !== x1) { kaz(x, y); x += Math.sign(x1 - x); }
    while (y !== y1) { kaz(x, y); y += Math.sign(y1 - y); }
  } else {
    while (y !== y1) { kaz(x, y); y += Math.sign(y1 - y); }
    while (x !== x1) { kaz(x, y); x += Math.sign(x1 - x); }
  }
  kaz(x1, y1);
}

export function bolgeRotasiUret(zar: ZarDurumu): string[] {
  const b2 = zarOlasilik(zar, 'harita', 50) ? 'bataklik' : 'kript';
  const b4 = zarOlasilik(zar, 'harita', 50) ? 'buz' : 'kor';
  return ['mahzen', b2, 'dokumhane', b4, 'bosluk'];
}

export function katBolgesi(kat: number, rota: string[]): string {
  const idx = Math.max(0, Math.min(rota.length - 1, Math.floor((kat - 1) / 4)));
  return rota[idx] ?? 'mahzen';
}

function bolgeBossuId(bolgeId: string): string {
  switch (bolgeId) {
    case 'bataklik': return 'anac';
    case 'kript': return 'kral_iskelet';
    case 'dokumhane': return 'ocak_ustasi';
    case 'buz': return 'ayaz_ejder';
    case 'kor': return 'kor_lordu';
    case 'bosluk': return 'bosluk_efendisi';
    default: return 'balyoz';
  }
}

// Boss Arenası (Kat 4, 8, 12, 16, 20: 21x23, giriş + hazırlık + 11x11 4 sütunlu & 2 fıçılı salon)
function bossKatiUret(kat: number, bolgeId: string, zar: ZarDurumu, basUid: number): KatUretimSonucu {
  const W = 21;
  const H = 23;
  const kareler: KareTur[] = new Array(W * H).fill('duvar');
  const goruluyor: number[] = new Array(W * H).fill(0);
  const harita: HaritaDurumu = {
    genislik: W,
    yukseklik: H,
    kareler,
    goruluyor,
    girisX: 10,
    girisY: 20,
    merdivenX: 10,
    merdivenY: 2,
    arenayaGirildi: false,
    arenaKapiX: 10,
    arenaKapiY: 13,
  };

  const odaKaz = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) kareKoy(harita, x, y, 'zemin');
  };

  // Giriş odası (alt)
  odaKaz(8, 19, 12, 21);
  // Hazırlık odası (orta)
  odaKaz(8, 15, 12, 17);
  kareKoy(harita, 10, 18, 'kapi_kapali');
  // 11x11 Boss Arenası (x: 5..15, y: 2..12)
  odaKaz(5, 2, 15, 12);
  kareKoy(harita, 10, 14, 'zemin');
  kareKoy(harita, 10, 13, 'kapi_kapali');

  for (const [sx, sy] of [[7, 4], [13, 4], [7, 10], [13, 10]]) {
    kareKoy(harita, sx, sy, 'sutun');
  }
  kareKoy(harita, 5, 7, 'su');
  kareKoy(harita, 6, 7, 'su');

  let uid = basUid;
  const ficilar: FiciVarlik[] = [
    { id: uid++, x: 6, y: 3, patladi: false },
    { id: uid++, x: 14, y: 11, patladi: false },
  ];

  const yerEsyalari: YerEsyasi[] = [
    { uid: uid++, x: 9, y: 16, esya: esyaOlustur(uid++, 'sifa', zar, 'siradan') },
    { uid: uid++, x: 11, y: 16, esya: esyaOlustur(uid++, bolgeId === 'kor' ? 'buz_i' : 'ates_i', zar, 'siradan') },
  ];

  const k = katDengesi(kat);
  const bId = bolgeBossuId(bolgeId);
  const bv = bossBul(bId) ?? bossBul('balyoz')!;
  const bossCan = Math.round(k.can * bv.can * VERI.denge.boss.can);
  const bossHasar = Math.round(k.hasar * bv.hasar * VERI.denge.boss.hasar);
  const boss: CanavarOrnek = {
    id: uid++,
    veriId: bv.id,
    ad: bv.ad,
    x: 10,
    y: 5,
    can: bossCan,
    enCokCan: bossCan,
    hasar: bossHasar,
    zirh: Math.floor(k.zirh * (0.5 + bv.zirh / 2)),
    isabet: k.isabet,
    kacinma: k.kacinma,
    hiz: 100,
    menzil: 1,
    davranis: `boss_${bv.id}`,
    maliyet: 11,
    zaman: 100,
    durum: 'uyuyor',
    sonBilinenX: 10,
    sonBilinenY: 5,
    gorusKayipTur: 0,
    bossMu: true,
    faz: 1,
    hucumBekleme: 3,
    bolunmusMu: false,
    acikKalanTur: 0,
    durumlar: [],
  };

  return { harita, canavarlar: [boss], yerEsyalari, ficilar, dukkan: [], sonrakiUid: uid };
}

// 1-20. Katlar: 34x34 oda-koridor kat üretimi + ulaşılabilirlik denetimi (her 4. kat Boss Arenası)
export function katUret(kat: number, zar: ZarDurumu, basUid: number, bolgeId = 'mahzen'): KatUretimSonucu {
  if (kat % 4 === 0) return bossKatiUret(kat, bolgeId, zar, basUid);

  const W = VERI.denge.kat.boyut[0];
  const H = VERI.denge.kat.boyut[1];

  for (let deneme = 0; deneme < 30; deneme++) {
    const kareler: KareTur[] = new Array(W * H).fill('duvar');
    const goruluyor: number[] = new Array(W * H).fill(0);
    const harita: HaritaDurumu = {
      genislik: W,
      yukseklik: H,
      kareler,
      goruluyor,
      girisX: 5,
      girisY: 5,
      merdivenX: 25,
      merdivenY: 25,
      arenayaGirildi: false,
    };

    const odalar: Oda[] = [];
    const hedefOda = zarTam(zar, 'harita', 8, 10);
    for (let t = 0; t < 110 && odalar.length < hedefOda; t++) {
      const rw = zarTam(zar, 'harita', 5, 8);
      const rh = zarTam(zar, 'harita', 5, 7);
      const rx = zarTam(zar, 'harita', 2, W - rw - 3);
      const ry = zarTam(zar, 'harita', 2, H - rh - 3);
      // Odalar arası en az 2 kare duvar payı bırak (sırt sırta çift kapıyı önler)
      const cakisir = odalar.some(
        (o) => rx <= o.x + o.w + 2 && rx + rw + 2 >= o.x && ry <= o.y + o.h + 2 && ry + rh + 2 >= o.y
      );
      if (cakisir) continue;
      for (let y = ry; y < ry + rh; y++) for (let x = rx; x < rx + rw; x++) kareKoy(harita, x, y, 'zemin');
      odalar.push({ x: rx, y: ry, w: rw, h: rh, cx: Math.floor(rx + rw / 2), cy: Math.floor(ry + rh / 2) });
    }
    if (odalar.length < 6) continue;

    // En küçük kapsayan ağaç + en fazla 2 temiz döngü
    const bagli = new Set<number>([0]);
    while (bagli.size < odalar.length) {
      let enIyiA = 0, enIyiB = 0, enAz = Infinity;
      for (const a of bagli) {
        for (let b = 0; b < odalar.length; b++) {
          if (bagli.has(b)) continue;
          const d = Math.abs(odalar[a].cx - odalar[b].cx) + Math.abs(odalar[a].cy - odalar[b].cy);
          if (d < enAz) { enAz = d; enIyiA = a; enIyiB = b; }
        }
      }
      koridorKaz(harita, odalar[enIyiA].cx, odalar[enIyiA].cy, odalar[enIyiB].cx, odalar[enIyiB].cy, zarOlasilik(zar, 'harita', 50));
      bagli.add(enIyiB);
    }
    for (let i = 0; i < 2; i++) {
      const a = zarTam(zar, 'harita', 0, odalar.length - 1);
      const b = zarTam(zar, 'harita', 0, odalar.length - 1);
      if (a !== b && Math.abs(odalar[a].cx - odalar[b].cx) + Math.abs(odalar[a].cy - odalar[b].cy) > 10) {
        koridorKaz(harita, odalar[a].cx, odalar[a].cy, odalar[b].cx, odalar[b].cy, zarOlasilik(zar, 'harita', 50));
      }
    }

    // Kapılar: yalnız tek karelik dar geçitlere, hiçbir komşusunda başka kapı yokken ve iki yanı kesin duvar+zeminse konur
    const komsuKapiVarMi = (cx: number, cy: number): boolean => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (kareAl(harita, cx + dx, cy + dy) === 'kapi_kapali') return true;
        }
      }
      return false;
    };
    const kapiUygunMu = (cx: number, cy: number): boolean => {
      if (kareAl(harita, cx, cy) !== 'zemin') return false;
      if (komsuKapiVarMi(cx, cy)) return false;
      const l = kareAl(harita, cx - 1, cy);
      const r = kareAl(harita, cx + 1, cy);
      const u = kareAl(harita, cx, cy - 1);
      const d = kareAl(harita, cx, cy + 1);
      const yatayGecit = u === 'duvar' && d === 'duvar' && l === 'zemin' && r === 'zemin';
      const dikeyGecit = l === 'duvar' && r === 'duvar' && u === 'zemin' && d === 'zemin';
      return yatayGecit || dikeyGecit;
    };

    for (const o of odalar) {
      for (let x = o.x; x < o.x + o.w; x++) {
        for (const y of [o.y - 1, o.y + o.h]) {
          if (kapiUygunMu(x, y)) kareKoy(harita, x, y, 'kapi_kapali');
        }
      }
      for (let y = o.y; y < o.y + o.h; y++) {
        for (const x of [o.x - 1, o.x + o.w]) {
          if (kapiUygunMu(x, y)) kareKoy(harita, x, y, 'kapi_kapali');
        }
      }
    }

    // Giriş ve merdiven (birbirinden en uzak iki oda)
    const girisOda = odalar[0];
    let merdivenOda = odalar[odalar.length - 1];
    let enUzak = 0;
    for (let i = 1; i < odalar.length; i++) {
      const d = Math.hypot(odalar[i].cx - girisOda.cx, odalar[i].cy - girisOda.cy);
      if (d > enUzak) { enUzak = d; merdivenOda = odalar[i]; }
    }
    harita.girisX = girisOda.cx;
    harita.girisY = girisOda.cy;
    harita.merdivenX = merdivenOda.cx;
    harita.merdivenY = merdivenOda.cy;
    kareKoy(harita, harita.merdivenX, harita.merdivenY, 'merdiven');

    // Ulaşılabilirlik denetimi
    const yol = yolBul(harita, harita.girisX, harita.girisY, harita.merdivenX, harita.merdivenY);
    if (yol.length < 10) continue;

    let uid = basUid;
    const yerEsyalari: YerEsyasi[] = [];
    const ficilar: FiciVarlik[] = [];
    const canavarlar: CanavarOrnek[] = [];
    const dolu = new Set<string>([`${harita.girisX},${harita.girisY}`, `${harita.merdivenX},${harita.merdivenY}`]);

    const bosKareAl = (oda: Oda): [number, number] | null => {
      for (let k = 0; k < 20; k++) {
        const x = zarTam(zar, 'harita', oda.x, oda.x + oda.w - 1);
        const y = zarTam(zar, 'harita', oda.y, oda.y + oda.h - 1);
        const anahtar = `${x},${y}`;
        if (!dolu.has(anahtar) && kareAl(harita, x, y) === 'zemin') {
          dolu.add(anahtar);
          return [x, y];
        }
      }
      return null;
    };

    // Su öbekleri + fıçılar + 2. kattan itibaren ok tuzakları
    for (let i = 1; i < odalar.length; i++) {
      const o = odalar[i];
      if (zarOlasilik(zar, 'harita', 45)) {
        const sx = zarTam(zar, 'harita', o.x + 1, o.x + o.w - 2);
        const sy = zarTam(zar, 'harita', o.y + 1, o.y + o.h - 2);
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          if (kareAl(harita, sx + dx, sy + dy) === 'zemin' && !dolu.has(`${sx + dx},${sy + dy}`)) {
            kareKoy(harita, sx + dx, sy + dy, 'su');
          }
        }
      }
      if (zarOlasilik(zar, 'harita', 55)) {
        const p = bosKareAl(o);
        if (p) ficilar.push({ id: uid++, x: p[0], y: p[1], patladi: false });
      }
    }
    if (kat >= 2) {
      const tuzakSayi = zarTam(zar, 'harita', 2, 3);
      for (let t = 0; t < tuzakSayi; t++) {
        const o = zarSec(zar, 'harita', odalar.slice(1));
        const p = bosKareAl(o);
        if (p) kareKoy(harita, p[0], p[1], 'tuzak_ok');
      }
    }

    // Garantili eşyalar: Örs Taşı (her katta 1), Azık (kat 1 & 3), Şifa İksiri (kat 2 & 3), 1. kademe silah/zırh/başlık
    const esyaKoy = (ek: Omit<YerEsyasi, 'uid' | 'x' | 'y'>) => {
      const o = zarSec(zar, 'esya', odalar.slice(1));
      const p = bosKareAl(o);
      if (p) yerEsyalari.push({ uid: uid++, x: p[0], y: p[1], ...ek });
    };

    esyaKoy({ orsTasi: 1 });
    if (kat % 2 === 1) esyaKoy({ azik: 1 });
    if (kat % 4 === 2 || kat % 4 === 3) esyaKoy({ esya: esyaOlustur(uid++, 'sifa', zar, 'siradan') });

    const bolgeSira = Math.max(1, Math.min(5, Math.ceil(kat / 4)));
    const kad = zarOlasilik(zar, 'esya', 22) && bolgeSira < 5 ? bolgeSira + 1 : bolgeSira;
    const silahHavuz = ['kilic', 'balta', 'topuz', 'hancer', 'mizrak', 'yay', 'asa', 'pence'].map((a) => `${a}_${kad}`);
    const zirhHavuz = ['hafif', 'orta', 'agir', 'cuppe'].map((a) => `${a}_${kad}`);
    const baslikHavuz = ['hbaslik', 'migfer', 'kask', 'sapka'].map((a) => `${a}_${kad}`);
    const tuketimHavuz = ['firlatma_bicagi', 'ates_i', 'buz_i', 'gaz_i', 'oz_iksiri', 'duman_topu', 'ag'];

    if (kat % 4 === 1) {
      esyaKoy({ esya: esyaOlustur(uid++, zarSec(zar, 'esya', silahHavuz), zar) });
      esyaKoy({ esya: esyaOlustur(uid++, zarSec(zar, 'esya', tuketimHavuz), zar, 'siradan') });
    } else if (kat % 4 === 2) {
      esyaKoy({ esya: esyaOlustur(uid++, zarSec(zar, 'esya', baslikHavuz), zar) });
      esyaKoy({ esya: esyaOlustur(uid++, zarSec(zar, 'esya', silahHavuz), zar) });
    } else {
      esyaKoy({ esya: esyaOlustur(uid++, zarSec(zar, 'esya', zirhHavuz), zar) });
      esyaKoy({ esya: esyaOlustur(uid++, zarSec(zar, 'esya', tuketimHavuz), zar, 'siradan') });
    }
    for (let g = 0; g < 2; g++) {
      esyaKoy({ altin: 10 + 3 * kat + zarTam(zar, 'esya', 0, 6) });
    }
    esyaKoy({ esya: esyaOlustur(uid++, zarSec(zar, 'esya', tuketimHavuz), zar, 'siradan') });

    // Bölgeye özgü canavar havuzu (1. kat öğretici havuz)
    const bolgeCanavar = VERI.canavarlar.filter((c) => c.bolge === bolgeId).map((c) => c.id);
    const havuz =
      kat === 1
        ? ['fare', 'goblin', 'sis_yarasa', 'balcik']
        : bolgeCanavar.length > 0
          ? bolgeCanavar
          : ['fare', 'goblin', 'goblin_okcu', 'sis_yarasa', 'balcik', 'mahzen_haydut'];
    let kalanButce = katDengesi(kat).butce;
    const savasOdalari = odalar.filter((o) => mesafeChebyshev(o.cx, o.cy, harita.girisX, harita.girisY) >= 7);
    let den = 0;
    while (kalanButce >= 0.6 && den++ < 40 && savasOdalari.length > 0) {
      const oda = zarSec(zar, 'canavar', savasOdalari);
      const turId = zarSec(zar, 'canavar', havuz);
      const v = canavarBul(turId)!;
      if (v.maliyet > kalanButce + 0.3) continue;
      const p = bosKareAl(oda);
      if (!p) continue;
      canavarlar.push(canavarYarat(uid++, turId, kat, p[0], p[1], zar));
      kalanButce -= v.maliyet;
    }

    // Özel Odalar (Aşama 5): Kat 2/3'te Tüccar Dükkanı ve her katta Simya Kazanı (kapı önünü asla kapatmayacak iç karelere!)
    const icKareAl = (oda: Oda): [number, number] | null => {
      for (let k = 0; k < 20; k++) {
        const x = zarTam(zar, 'harita', oda.x + 1, Math.max(oda.x + 1, oda.x + oda.w - 2));
        const y = zarTam(zar, 'harita', oda.y + 1, Math.max(oda.y + 1, oda.y + oda.h - 2));
        const anahtar = `${x},${y}`;
        if (!dolu.has(anahtar) && kareAl(harita, x, y) === 'zemin') {
          dolu.add(anahtar);
          return [x, y];
        }
      }
      return null;
    };

    const dukkan: DukkanUrun[] = [];
    const bolgeSiraDuk = Math.max(1, Math.min(5, Math.ceil(kat / 4)));
    if (kat % 4 === 2 || kat % 4 === 3) {
      const tOda = zarSec(zar, 'harita', odalar.slice(1));
      const tp = icKareAl(tOda);
      if (tp) {
        kareKoy(harita, tp[0], tp[1], 'tuccar');
        if (yolBul(harita, harita.girisX, harita.girisY, harita.merdivenX, harita.merdivenY).length === 0) {
          kareKoy(harita, tp[0], tp[1], 'zemin');
        } else {
          const nadirSilah = esyaOlustur(uid++, `${zarSec(zar, 'esya', ['kilic', 'balta', 'topuz', 'hancer', 'yay', 'asa'])}_${bolgeSiraDuk}`, zar, 'nadir');
          dukkan.push(
            { id: uid++, esya: esyaOlustur(uid++, 'sifa', zar, 'siradan'), ad: 'Şifa İksiri', fiyat: 18 + kat * 2, satildi: false },
            { id: uid++, esya: esyaOlustur(uid++, 'ates_i', zar, 'siradan'), ad: 'Sıvı Ateş', fiyat: 15 + kat * 2, satildi: false },
            { id: uid++, azik: 1, ad: 'Azık (+%50 Can)', fiyat: 20 + kat * 2, satildi: false },
            { id: uid++, orsTasi: 1, ad: 'Örs Taşı (+1)', fiyat: 30 + kat * 3, satildi: false },
            { id: uid++, esya: nadirSilah, ad: `${nadirSilah.ad} (Nadir)`, fiyat: 40 + kat * 4, satildi: false }
          );
        }
      }
    }
    const kOda = zarSec(zar, 'harita', odalar.slice(1));
    const kp = icKareAl(kOda);
    if (kp) {
      kareKoy(harita, kp[0], kp[1], 'kazan');
      if (yolBul(harita, harita.girisX, harita.girisY, harita.merdivenX, harita.merdivenY).length === 0) {
        kareKoy(harita, kp[0], kp[1], 'zemin');
      }
    }

    return { harita, canavarlar, yerEsyalari, ficilar, dukkan, sonrakiUid: uid };
  }

  return bossKatiUret(kat, bolgeId, zar, basUid);
}
