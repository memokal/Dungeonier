import type { CagriOrnek, CanavarOrnek, DurumEtki, OyunDurumu, OyunOlayi } from './durum';
import { cizgiAcikMi, gorunuyorMu, kareAl, yurulebilirMi } from './gorus';
import { VERI } from './veri';
import { durumVarMi, oyuncuSayilari, vurusHesapla, yetenekDegeri } from './vurus';
import { mesafeChebyshev, yolBul } from './yol';
import { zarOlasilik, zarTam } from './zar';
import { canavarYarat } from './zindan';

export interface CanavarYardimci {
  oyuncuyaHasarVer: (miktar: number, kaynakAd: string, isaretliMi: boolean, yakinMi: boolean, saldiran?: CanavarOrnek) => void;
  canavaraHasarVer: (c: CanavarOrnek, miktar: number, sebep: string, element?: 'fiziksel' | 'ates' | 'buz' | 'yildirim' | 'zehir' | 'golge' | 'isik') => void;
  ficiPatlat: (ficiId: number) => void;
  durumEkle: (liste: DurumEtki[], id: string, sure: number, yigin?: number, guc?: number) => void;
  kuklaPatlat: (cagri: CagriOrnek) => void;
  oyuncuTuzakTetikle: (c: CanavarOrnek) => void;
  itmeYap?: (hedef: CanavarOrnek, kaynakX: number, kaynakY: number, mesafe: number) => void;
}

function kareBostaMi(durum: OyunDurumu, x: number, y: number, haricId = -1, haricCagriId = -1): boolean {
  if (!yurulebilirMi(kareAl(durum.harita, x, y))) return false;
  if (durum.oyuncu.x === x && durum.oyuncu.y === y) return false;
  if (durum.canavarlar.some((c) => c.can > 0 && c.id !== haricId && c.x === x && c.y === y)) return false;
  if ((durum.cagrilar ?? []).some((cg) => cg.can > 0 && cg.id !== haricCagriId && cg.x === x && cg.y === y)) return false;
  if (durum.ficilar.some((f) => !f.patladi && f.x === x && f.y === y)) return false;
  return true;
}

export function canavarTurOyna(
  durum: OyunDurumu,
  c: CanavarOrnek,
  olaylar: OyunOlayi[],
  y: CanavarYardimci
): void {
  const o = durum.oyuncu;

  // Tur başı: Yanma / Zehir / Kanama / Ecel tikleri ve süre azaltma
  for (let i = c.durumlar.length - 1; i >= 0; i--) {
    const d = c.durumlar[i];
    if (d.id === 'yanma') {
      const h = Math.max(2, Math.floor(d.guc || 3));
      c.can -= h;
      olaylar.push({ tur: 'hasar', x: c.x, y: c.y, miktar: h, element: 'ates', efekt: 'yanma_tik', metin: `${c.ad} yanıyor (${h})`, ton: 'warn' });
    } else if (d.id === 'zehir') {
      const h = Math.max(1, d.yigin * 2);
      c.can -= h;
      olaylar.push({ tur: 'hasar', x: c.x, y: c.y, miktar: h, element: 'zehir', efekt: 'zehir_tik', metin: `${c.ad} zehirden ${h} aldı`, ton: 'good' });
    } else if (d.id === 'kanama') {
      const h = Math.max(1, d.yigin);
      c.can -= h;
      olaylar.push({ tur: 'hasar', x: c.x, y: c.y, miktar: h, element: 'fiziksel', efekt: 'kanama_tik', metin: `${c.ad} kanıyor (${h})`, ton: 'warn' });
      d.yigin = Math.max(0, d.yigin - 1);
    } else if (d.id === 'ecel' && d.sure <= 1) {
      const h = Math.max(6, Math.round(d.guc || 12));
      c.can -= h;
      olaylar.push({ tur: 'beceri', x: c.x, y: c.y, hedefX: c.x, hedefY: c.y, efekt: 'ecel_patla', miktar: h, metin: `ECEL patladı: ${c.ad} ${h} gölge hasarı aldı!`, ton: 'memory' });
    }
    d.sure--;
    if (d.sure <= 0 || (d.id === 'kanama' && d.yigin <= 0)) c.durumlar.splice(i, 1);
  }
  if (c.can <= 0) return;

  if (c.acikKalanTur > 0) c.acikKalanTur--;

  const yavasCarpan = durumVarMi(c.durumlar, 'yavas') || durumVarMi(c.durumlar, 'usume') ? 1.45 : 1;
  const hizAdim = Math.round(c.hiz * yavasCarpan);
  const eylemAdim = Math.round(100 * yavasCarpan);

  // Sersem / Donmuş kontrolü (hiçbir şey yapamaz); Kök kontrolü (hareket edemez ama yakındaysa vurabilir!)
  const donmusMu = durumVarMi(c.durumlar, 'donmus');
  if (durumVarMi(c.durumlar, 'sersem') || donmusMu) {
    c.isaretli = undefined;
    if (gorunuyorMu(durum.harita, c.x, c.y)) {
      olaylar.push({ tur: 'durum', x: c.x, y: c.y, efekt: donmusMu ? 'donmus' : 'sersem', metin: '' });
    }
    c.zaman += eylemAdim;
    return;
  }
  const kokluMu = durumVarMi(c.durumlar, 'kok');

  // Korku: canavar oyuncudan uzağa kaçar!
  if (durumVarMi(c.durumlar, 'korku') && !kokluMu) {
    const rx = c.x + Math.sign(c.x - o.x);
    const ry = c.y + Math.sign(c.y - o.y);
    const adaylar: [number, number][] = [
      [rx, ry],
      [rx, c.y],
      [c.x, ry],
    ];
    for (const [nx, ny] of adaylar) {
      if ((nx !== c.x || ny !== c.y) && kareBostaMi(durum, nx, ny, c.id)) {
        const ex = c.x;
        const ey = c.y;
        c.x = nx;
        c.y = ny;
        if (gorunuyorMu(durum.harita, c.x, c.y)) {
          olaylar.push({ tur: 'canavar_yuru', canavarId: c.id, x: ex, y: ey, hedefX: c.x, hedefY: c.y, metin: '' });
        }
        y.oyuncuTuzakTetikle(c);
        break;
      }
    }
    c.zaman += hizAdim;
    return;
  }

  // Dost çağrı (Kukla / Golem / İskelet / Kurt) hedefleme: kışkırtan çağrı yakındaysa veya bir çağrı bitişikse ona saldır!
  const canliCagrilar = (durum.cagrilar ?? []).filter((cg) => cg.can > 0);
  const kiskirtan = canliCagrilar
    .filter((cg) => cg.kiskirtirMi && mesafeChebyshev(c.x, c.y, cg.x, cg.y) <= 6)
    .sort((a, b) => mesafeChebyshev(c.x, c.y, a.x, a.y) - mesafeChebyshev(c.x, c.y, b.x, b.y))[0];
  const bitisikCagri = canliCagrilar.find((cg) => mesafeChebyshev(c.x, c.y, cg.x, cg.y) === 1);
  const hedefCagri =
    kiskirtan ??
    (bitisikCagri && (mesafeChebyshev(c.x, c.y, o.x, o.y) > 1 || c.durum === 'uyanik') ? bitisikCagri : undefined);

  if (hedefCagri && (c.durum === 'uyanik' || mesafeChebyshev(c.x, c.y, hedefCagri.x, hedefCagri.y) <= 5)) {
    c.durum = 'uyanik';
    const dCagri = mesafeChebyshev(c.x, c.y, hedefCagri.x, hedefCagri.y);
    if (dCagri === 1) {
      const zayifCarp = durumVarMi(c.durumlar, 'zayif') ? 0.75 : 1;
      const vurH = Math.max(1, Math.round(c.hasar * zayifCarp));
      hedefCagri.can = Math.max(0, hedefCagri.can - vurH);
      olaylar.push({ tur: 'canavar_vur', canavarId: c.id, x: c.x, y: c.y, hedefX: hedefCagri.x, hedefY: hedefCagri.y, metin: '' });
      olaylar.push({ tur: 'hasar', x: hedefCagri.x, y: hedefCagri.y, miktar: vurH, metin: `${c.ad}, ${hedefCagri.ad}'a ${vurH} vurdu`, ton: 'warn' });
      if (hedefCagri.can <= 0) {
        olaylar.push({ tur: 'cagri_oldu', cagriId: hedefCagri.id, x: hedefCagri.x, y: hedefCagri.y, metin: `${hedefCagri.ad} yıkıldı!`, ton: 'warn' });
        if (hedefCagri.tur === 'kukla') y.kuklaPatlat(hedefCagri);
      }
      c.zaman += eylemAdim;
      return;
    } else if (!kokluMu && kiskirtan) {
      const yol = yolBul(durum.harita, c.x, c.y, kiskirtan.x, kiskirtan.y, (x, y2) => !kareBostaMi(durum, x, y2, c.id, kiskirtan.id));
      if (yol.length > 0 && kareBostaMi(durum, yol[0][0], yol[0][1], c.id)) {
        const ex = c.x;
        const ey = c.y;
        c.x = yol[0][0];
        c.y = yol[0][1];
        if (gorunuyorMu(durum.harita, c.x, c.y)) {
          olaylar.push({ tur: 'canavar_yuru', canavarId: c.id, x: ex, y: ey, hedefX: c.x, hedefY: c.y, metin: '' });
        }
        y.oyuncuTuzakTetikle(c);
      }
      c.zaman += hizAdim;
      return;
    }
  }

  // Fark etme kontrolü (02-savas.md — Görünmezlik ve Gölge Sinsi dahil)
  const mesafe = mesafeChebyshev(c.x, c.y, o.x, o.y);
  const gorusVar = o.gorunmezTur <= 0 && mesafe <= 8 && cizgiAcikMi(durum.harita, c.x, c.y, o.x, o.y);
  if (c.durum !== 'uyanik') {
    const sinsiAzalt = o.sinifId === 'golge' ? 2 : 0;
    const farkMesafe = Math.max(
      2,
      (c.durum === 'uyuyor' ? Math.floor(VERI.denge.farkEtme.kesinMesafe * 0.85) : VERI.denge.oyuncu.farkEdilme) - sinsiAzalt
    );
    if (gorusVar && mesafe <= farkMesafe) {
      if (mesafe <= 4 || zarOlasilik(durum.zar, 'canavar', 50)) {
        c.durum = 'uyanik';
        c.sonBilinenX = o.x;
        c.sonBilinenY = o.y;
        c.gorusKayipTur = 0;
        // 5 karedeki yoldaşlarını uyandır
        for (const dig of durum.canavarlar) {
          if (dig.can > 0 && dig.durum !== 'uyanik' && mesafeChebyshev(c.x, c.y, dig.x, dig.y) <= 5) {
            dig.durum = 'uyanik';
            dig.sonBilinenX = o.x;
            dig.sonBilinenY = o.y;
          }
        }
        olaylar.push({ tur: 'bilgi', x: c.x, y: c.y, metin: `${c.ad} seni fark etti!`, ton: 'warn' });
      }
    }
    if (c.durum !== 'uyanik') {
      // Dolaşan canavar ara sıra 1 kare gezer
      if (c.durum === 'dolasiyor' && zarOlasilik(durum.zar, 'canavar', 40)) {
        const dx = zarTam(durum.zar, 'canavar', -1, 1);
        const dy = zarTam(durum.zar, 'canavar', -1, 1);
        if ((dx !== 0 || dy !== 0) && kareBostaMi(durum, c.x + dx, c.y + dy, c.id)) {
          c.x += dx;
          c.y += dy;
        }
      }
      c.zaman += c.hiz;
      return;
    }
  }

  if (gorusVar) {
    c.sonBilinenX = o.x;
    c.sonBilinenY = o.y;
    c.gorusKayipTur = 0;
  } else {
    c.gorusKayipTur++;
    if (c.gorusKayipTur >= VERI.denge.oyuncu.durulmaTur) {
      c.durum = 'dolasiyor';
      c.can = c.enCokCan;
      c.isaretli = undefined;
      c.zaman += c.hiz;
      return;
    }
  }

  // 1) İşaretli ağır saldırı ya da Hücum zamanı geldiyse uygula!
  if (c.isaretli) {
    c.isaretli.kalanTur--;
    if (c.isaretli.kalanTur <= 0) {
      const isr = c.isaretli;
      c.isaretli = undefined;

      if (isr.tur === 'hucum') {
        if (kokluMu) {
          c.zaman += 100;
          return;
        }
        const dx = Math.sign((isr.hedefX ?? o.x) - c.x);
        const dy = Math.sign((isr.hedefY ?? o.y) - c.y);
        let carptiEngel = false;
        for (let step = 0; step < 3; step++) {
          const nx = c.x + dx;
          const ny = c.y + dy;
          if (o.x === nx && o.y === ny) {
            const hasar = Math.round(c.hasar * isr.carpan);
            olaylar.push({ tur: 'beceri', x: c.x, y: c.y, hedefX: o.x, hedefY: o.y, efekt: 'topuz', metin: `${c.ad} Hücumla çarptı!` });
            y.oyuncuyaHasarVer(hasar, `${c.ad} (Hücum)`, true, true, c);
            break;
          }
          const fici = durum.ficilar.find((f) => !f.patladi && f.x === nx && f.y === ny);
          if (fici) {
            y.ficiPatlat(fici.id);
            carptiEngel = true;
            break;
          }
          if (!yurulebilirMi(kareAl(durum.harita, nx, ny))) {
            carptiEngel = true;
            break;
          }
          if (durum.canavarlar.some((d) => d.can > 0 && d.id !== c.id && d.x === nx && d.y === ny)) break;
          c.x = nx;
          c.y = ny;
        }
        if (carptiEngel) {
          y.durumEkle(c.durumlar, 'sersem', 2);
          olaylar.push({ tur: 'durum', x: c.x, y: c.y, efekt: 'sersem', metin: `${c.ad} sütuna/duvara çarptı ve 2 tur SERSEMLEDİ!`, ton: 'good' });
        }
        c.zaman += 100;
        return;
      }

      // Ağır darbe alanı
      const vurduMu = isr.kareler.some(([kx, ky]) => kx === o.x && ky === o.y);
      olaylar.push({ tur: 'canavar_vur', canavarId: c.id, x: c.x, y: c.y, hedefX: o.x, hedefY: o.y, efekt: 'topuz', metin: `${c.ad} ${isr.etiket} savurdu!` });
      if (vurduMu) {
        const hasar = Math.round(c.hasar * isr.carpan);
        y.oyuncuyaHasarVer(hasar, `${c.ad} (${isr.etiket})`, true, true, c);
      } else {
        c.acikKalanTur = 1;
        olaylar.push({ tur: 'bilgi', x: c.x, y: c.y, metin: `${c.ad}'ın ağır darbesi boşa gitti — 1 tur açık kaldı!`, ton: 'good' });
      }
      c.zaman += 100;
      return;
    }
    c.zaman += 100;
    return;
  }

  // 2) Bölge Boss kararları (Balyoz + 2–5. Bölge Bossları)
  if (c.bossMu) {
    if (c.hucumBekleme > 0) c.hucumBekleme--;
    // 3 karelik düz çizgi Hücum fırsatı
    const ayniHiza = c.x === o.x || c.y === o.y;
    if (c.hucumBekleme <= 0 && gorusVar && mesafe >= 2 && mesafe <= 4 && ayniHiza) {
      const dx = Math.sign(o.x - c.x);
      const dy = Math.sign(o.y - c.y);
      const kareler: [number, number][] = [];
      for (let i = 1; i <= 3; i++) {
        const nx = c.x + dx * i;
        const ny = c.y + dy * i;
        if (!yurulebilirMi(kareAl(durum.harita, nx, ny))) break;
        kareler.push([nx, ny]);
      }
      if (kareler.length > 0) {
        c.isaretli = { kareler, kalanTur: 1, carpan: 1.8, tur: 'hucum', hedefX: o.x, hedefY: o.y, etiket: 'Hücum' };
        c.hucumBekleme = c.faz >= 2 ? 4 : 5;
        olaylar.push({ tur: 'bilgi', x: c.x, y: c.y, metin: `Balyoz hücuma hazırlanıyor — kenara çekil!`, ton: 'danger' });
        c.zaman += 100;
        return;
      }
    }
    // Yakındaysa önündeki 3 karelik Ağır Darbe işaretle
    if (mesafe === 1 && zarOlasilik(durum.zar, 'canavar', 60)) {
      const dx = Math.sign(o.x - c.x);
      const dy = Math.sign(o.y - c.y);
      const kareler: [number, number][] = [[c.x + dx, c.y + dy]];
      if (dx !== 0 && dy === 0) {
        kareler.push([c.x + dx, c.y - 1], [c.x + dx, c.y + 1]);
      } else if (dy !== 0 && dx === 0) {
        kareler.push([c.x - 1, c.y + dy], [c.x + 1, c.y + dy]);
      } else {
        kareler.push([c.x + dx, c.y], [c.x, c.y + dy]);
      }
      c.isaretli = {
        kareler: kareler.filter(([kx, ky]) => yurulebilirMi(kareAl(durum.harita, kx, ky))),
        kalanTur: 1,
        carpan: 2,
        tur: 'agir_darbe',
        etiket: 'Ağır Darbe',
      };
      olaylar.push({ tur: 'bilgi', x: c.x, y: c.y, metin: `Balyoz dev balyozunu kaldırdı — kırmızı kareden çık!`, ton: 'danger' });
      c.zaman += 100;
      return;
    }
  }

  // 3) Haydut (agirvuran): yakındayken 1 tur önce işaretli ağır darbe
  if (c.davranis === 'agirvuran' && mesafe === 1 && zarOlasilik(durum.zar, 'canavar', 55)) {
    c.isaretli = { kareler: [[o.x, o.y]], kalanTur: 1, carpan: 2, tur: 'agir_darbe', etiket: 'Ağır Darbe' };
    olaylar.push({ tur: 'bilgi', x: c.x, y: c.y, metin: `${c.ad} ağır darbe kaldırıyor — çık!`, ton: 'danger' });
    c.zaman += 100;
    return;
  }

  // 4) Goblin Okçu (menzilli): yakındaysa 1 kare çekil (köklü değilse), 2-6 karede ateş et
  if (c.davranis === 'menzilli' && gorusVar) {
    if (mesafe === 1 && !kokluMu) {
      const rx = c.x - Math.sign(o.x - c.x);
      const ry = c.y - Math.sign(o.y - c.y);
      if (kareBostaMi(durum, rx, ry, c.id)) {
        c.x = rx;
        c.y = ry;
        c.zaman += c.hiz;
        return;
      }
    }
    if (mesafe <= c.menzil) {
      const s = oyuncuSayilari(durum);
      const res = vurusHesapla(durum.zar, {
        saldiranIsabet: c.isabet,
        hedefKacinma: s.kacinma,
        kesinIsabet: false,
        zarEnAz: Math.max(1, Math.floor(c.hasar * 0.8 * (mesafe === 1 ? 0.6 : 1))),
        zarEnCok: Math.max(1, Math.ceil(c.hasar * 1.2 * (mesafe === 1 ? 0.6 : 1))),
        artislar: 0,
        beceriCarpani: 1,
        kritikOlasilik: 0,
        kritikCarpan: 1.5,
        surprizMi: false,
        surprizCarpan: 1,
        element: 'fiziksel',
        hedefDirenc: 0,
        hedefZirh: s.zirh,
        zirhDelme: 0,
      });
      if (res.isabetEtti) {
        olaylar.push({ tur: 'canavar_vur', canavarId: c.id, x: c.x, y: c.y, hedefX: o.x, hedefY: o.y, miktar: res.hasar, efekt: 'ok', metin: `${c.ad} ok attı` });
        y.oyuncuyaHasarVer(res.hasar, c.ad, false, false, c);
      } else {
        olaylar.push({ tur: 'canavar_vur', canavarId: c.id, x: c.x, y: c.y, hedefX: o.x, hedefY: o.y, efekt: 'ok', metin: '' });
        olaylar.push({ tur: 'iskaladi', x: o.x, y: o.y, metin: `${c.ad}'ın oku ıskaladı!`, ton: 'good' });
      }
      c.zaman += 100;
      return;
    }
  }

  // 5) Goblin %25 can altı kaçış davranışı (köklüyse kaçamaz)
  if (!kokluMu && c.veriId === 'goblin' && c.can / c.enCokCan < 0.25 && mesafe <= 3) {
    const rx = c.x - Math.sign(o.x - c.x);
    const ry = c.y - Math.sign(o.y - c.y);
    if (kareBostaMi(durum, rx, ry, c.id)) {
      c.x = rx;
      c.y = ry;
      c.zaman += c.hiz;
      return;
    }
  }

  // 6) Yakın saldırı
  if (mesafe === 1) {
    const s = oyuncuSayilari(durum);
    const korCeza = durumVarMi(c.durumlar, 'korluk') ? 40 : 0;
    const zayifCarp = durumVarMi(c.durumlar, 'zayif') ? 0.75 : 1;
    const dumanBonus = durum.zeminEfektleri?.some((z) => z.tur === 'duman' && z.x === o.x && z.y === o.y)
      ? yetenekDegeri(o, 'duman_perdesi', 'b') || 15
      : 0;
    olaylar.push({ tur: 'canavar_vur', canavarId: c.id, x: c.x, y: c.y, hedefX: o.x, hedefY: o.y, metin: '' });
    const res = vurusHesapla(durum.zar, {
      saldiranIsabet: Math.max(15, c.isabet - korCeza),
      hedefKacinma: Math.min(75, s.kacinma + dumanBonus),
      kesinIsabet: false,
      zarEnAz: Math.max(1, Math.floor(c.hasar * 0.8 * zayifCarp)),
      zarEnCok: Math.max(1, Math.ceil(c.hasar * 1.2 * zayifCarp)),
      artislar: 0,
      beceriCarpani: 1,
      kritikOlasilik: 0,
      kritikCarpan: 1.5,
      surprizMi: false,
      surprizCarpan: 1,
      element: 'fiziksel',
      hedefDirenc: 0,
      hedefZirh: s.zirh,
      zirhDelme: 0,
    });
    if (res.isabetEtti) {
      y.oyuncuyaHasarVer(res.hasar, c.ad, false, true, c);
    } else {
      olaylar.push({ tur: 'iskaladi', x: o.x, y: o.y, metin: `${c.ad}'ın vuruşundan sıyrıldın!`, ton: 'good' });
    }
    // Yarasa (vurkac): vurduktan sonra 1 kare uzaklaşır (köklüyse kaçamaz!)
    if (!kokluMu && c.davranis === 'vurkac') {
      const rx = c.x - Math.sign(o.x - c.x);
      const ry = c.y - Math.sign(o.y - c.y);
      if (kareBostaMi(durum, rx, ry, c.id)) {
        c.x = rx;
        c.y = ry;
      }
    }
    c.zaman += eylemAdim;
    return;
  }

  // 7) A* ile hedefe yaklaş (köklüyse yerine sabitlenmiştir, yürüyemez!)
  if (kokluMu) {
    c.zaman += hizAdim;
    return;
  }
  const yol = yolBul(
    durum.harita,
    c.x,
    c.y,
    c.sonBilinenX,
    c.sonBilinenY,
    (x, y2) =>
      durum.canavarlar.some((d) => d.can > 0 && d.id !== c.id && d.x === x && d.y === y2) ||
      (durum.cagrilar ?? []).some((cg) => cg.can > 0 && cg.x === x && cg.y === y2) ||
      durum.ficilar.some((f) => !f.patladi && f.x === x && f.y === y2)
  );
  if (yol.length > 0 && kareBostaMi(durum, yol[0][0], yol[0][1], c.id)) {
    const ex = c.x;
    const ey = c.y;
    c.x = yol[0][0];
    c.y = yol[0][1];
    if (gorunuyorMu(durum.harita, c.x, c.y)) {
      olaylar.push({ tur: 'canavar_yuru', canavarId: c.id, x: ex, y: ey, hedefX: c.x, hedefY: c.y, metin: '' });
    }
    if (kareAl(durum.harita, c.x, c.y) === 'kapi_kapali') {
      durum.harita.kareler[c.y * durum.harita.genislik + c.x] = 'kapi_acik';
    }
    y.oyuncuTuzakTetikle(c);
  }
  c.zaman += hizAdim;
}

// DOST ÇAĞRI YAPAY ZEKÂSI (İskelet Hizmetkâr, Kemik Golem, Kurt, Kukla)
export function cagriTurOyna(
  durum: OyunDurumu,
  cg: CagriOrnek,
  olaylar: OyunOlayi[],
  y: CanavarYardimci
): void {
  const o = durum.oyuncu;
  if (cg.can <= 0) return;

  if (cg.kalanTur > 0) {
    cg.kalanTur--;
    if (cg.kalanTur <= 0) {
      cg.can = 0;
      olaylar.push({ tur: 'cagri_oldu', cagriId: cg.id, x: cg.x, y: cg.y, metin: `${cg.ad} dağıldı`, ton: 'memory' });
      if (cg.tur === 'kukla') y.kuklaPatlat(cg);
      return;
    }
  }

  // Kukla hareket etmez, düşmanları üstüne çeker
  if (cg.tur === 'kukla' || cg.hiz <= 0) {
    cg.zaman += 100;
    return;
  }

  // Hedef seçimi: önce oyuncunun son vurduğu (Ölüm Emri), sonra en yakın canlı görünür düşman
  const canlilar = durum.canavarlar.filter((c) => c.can > 0 && (gorunuyorMu(durum.harita, c.x, c.y) || mesafeChebyshev(cg.x, cg.y, c.x, c.y) <= 5));
  let hedef: CanavarOrnek | undefined =
    o.sonVurulanCanavarId !== undefined
      ? canlilar.find((c) => c.id === o.sonVurulanCanavarId && mesafeChebyshev(cg.x, cg.y, c.x, c.y) <= 8)
      : undefined;
  if (!hedef && canlilar.length > 0) {
    hedef = [...canlilar].sort((a, b) => mesafeChebyshev(cg.x, cg.y, a.x, a.y) - mesafeChebyshev(cg.x, cg.y, b.x, b.y))[0];
  }

  // Kurt %25 can altında yanındaki düşmandan oyuncuya çekilir
  if (cg.tur === 'kurt' && cg.can / cg.enCokCan < 0.25 && hedef && mesafeChebyshev(cg.x, cg.y, hedef.x, hedef.y) === 1) {
    const rx = cg.x + Math.sign(o.x - cg.x);
    const ry = cg.y + Math.sign(o.y - cg.y);
    if (kareBostaMi(durum, rx, ry, -1, cg.id)) {
      const ex = cg.x;
      const ey = cg.y;
      cg.x = rx;
      cg.y = ry;
      olaylar.push({ tur: 'cagri_yuru', cagriId: cg.id, x: ex, y: ey, hedefX: cg.x, hedefY: cg.y, metin: '' });
      cg.zaman += cg.hiz;
      return;
    }
  }

  // Hedef yanındaysa saldır!
  if (hedef && mesafeChebyshev(cg.x, cg.y, hedef.x, hedef.y) === 1) {
    let carp = 1;
    if (o.sonVurulanCanavarId === hedef.id) {
      carp += (yetenekDegeri(o, 'olum_emri', 'a') || 0) / 100;
      carp += (yetenekDegeri(o, 'av_isareti', 'a') || 0) / 100;
    }
    if (cg.tur === 'kurt') carp += (yetenekDegeri(o, 'suru_bagi', 'a') || 0) / 100;
    const h = Math.max(2, Math.round(cg.hasar * carp));
    olaylar.push({
      tur: 'cagri_vur',
      cagriId: cg.id,
      hedefCanavarId: hedef.id,
      x: cg.x,
      y: cg.y,
      hedefX: hedef.x,
      hedefY: hedef.y,
      miktar: h,
      efekt: cg.tur === 'golem' ? 'topuz' : 'kilic',
      metin: `${cg.ad} → ${hedef.ad} (${h})`,
      ton: 'good',
    });
    y.canavaraHasarVer(hedef, h, cg.ad, 'fiziksel');
    if (cg.itmeMi && hedef.can > 0 && y.itmeYap) {
      y.itmeYap(hedef, cg.x, cg.y, 1);
    }
    cg.zaman += cg.hiz;
    return;
  }

  // Hedefe veya oyuncuya doğru 1 adım yürü
  const gitX = hedef ? hedef.x : o.x;
  const gitY = hedef ? hedef.y : o.y;
  if (!hedef && mesafeChebyshev(cg.x, cg.y, o.x, o.y) <= 2) {
    cg.zaman += cg.hiz;
    return;
  }
  const yol = yolBul(
    durum.harita,
    cg.x,
    cg.y,
    gitX,
    gitY,
    (x, y2) => !kareBostaMi(durum, x, y2, hedef?.id ?? -1, cg.id)
  );
  if (yol.length > 0 && kareBostaMi(durum, yol[0][0], yol[0][1], -1, cg.id)) {
    const ex = cg.x;
    const ey = cg.y;
    cg.x = yol[0][0];
    cg.y = yol[0][1];
    if (kareAl(durum.harita, cg.x, cg.y) === 'kapi_kapali') {
      durum.harita.kareler[cg.y * durum.harita.genislik + cg.x] = 'kapi_acik';
    }
    olaylar.push({ tur: 'cagri_yuru', cagriId: cg.id, x: ex, y: ey, hedefX: cg.x, hedefY: cg.y, metin: '' });
  }
  cg.zaman += cg.hiz;
}

export function balyozFazDenetle(durum: OyunDurumu, boss: CanavarOrnek, olaylar: OyunOlayi[]): void {
  if (!boss.bossMu || boss.faz >= 2) return;
  const esik = Math.ceil(boss.enCokCan * 0.5);
  if (boss.can <= esik && boss.can > 0) {
    boss.can = esik;
    boss.faz = 2;
    boss.hucumBekleme = 1;
    const yanciId =
      boss.veriId === 'anac' ? 'suluk' :
      boss.veriId === 'kral_iskelet' ? 'iskelet_e' :
      boss.veriId === 'ocak_ustasi' ? 'kor_koopegi' :
      boss.veriId === 'ayaz_ejder' ? 'buz_kurdu' :
      boss.veriId === 'kor_lordu' ? 'kor_seytan' :
      boss.veriId === 'bosluk_efendisi' ? 'bosluk_suru' : 'goblin';
    let eklenen = 0;
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, 2], [0, -2]]) {
      if (eklenen >= 2) break;
      const nx = boss.x + dx;
      const ny = boss.y + dy;
      if (kareBostaMi(durum, nx, ny)) {
        durum.canavarlar.push(canavarYarat(durum.sonrakiUid++, yanciId, durum.kat, nx, ny, durum.zar, true, true, durum.oyuncu.zaman + 100));
        eklenen++;
      }
    }
    olaylar.push({
      tur: 'boss_faz',
      x: boss.x,
      y: boss.y,
      efekt: 'deprem',
      metin: `${boss.ad.toUpperCase()} ÖFKELENDİ (Faz 2): 2 yardımcı çağırdı!`,
      ton: 'danger',
    });
  }
}

export function canavarGorusundeMi(durum: OyunDurumu, c: CanavarOrnek): boolean {
  return c.can > 0 && gorunuyorMu(durum.harita, c.x, c.y);
}
