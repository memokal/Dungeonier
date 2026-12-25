import { balyozFazDenetle, canavarTurOyna } from './canavarAI';
import type { CanavarOrnek, DurumEtki, EsyaOrnek, MotorSonuc, OyunDurumu, OyunOlayi, OyuncuEylem, YuvaTur } from './durum';
import { cizgiAcikMi, gorusGuncelle, gorunuyorMu, kareAl, kareKoy, yurulebilirMi } from './gorus';
import { itmeUygula } from './itme';
import {
  VERI,
  baslikBul,
  katDengesi,
  silahBul,
  sinifBul,
  tuketimBul,
  yadigarBul,
  yanelBul,
  yetenekBul,
  zirhBul,
  type ElementTur,
} from './veri';
import { durumVarMi, oyuncuSayilari, vurusHesapla, yetenekDegeri } from './vurus';
import { mesafeChebyshev } from './yol';
import { zarOlasilik, zarOlustur, zarSec } from './zar';
import { bolgeRotasiUret, canavarYarat, katBolgesi, katUret } from './zindan';

function klonla<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

function esyaYap(uid: number, veriId: string, adet = 1): EsyaOrnek {
  const s = silahBul(veriId);
  if (s) return { uid, veriId, tur: 'silah', ad: s.kademe.ad, adet: 1, yukseltme: 0, nadirlik: 'siradan', element: s.aile.id === 'asa' ? 'ates' : undefined };
  const z = zirhBul(veriId);
  if (z) return { uid, veriId, tur: 'zirh', ad: z.kademe.ad, adet: 1, yukseltme: 0, nadirlik: 'siradan' };
  const b = baslikBul(veriId);
  if (b) return { uid, veriId, tur: 'baslik', ad: b.kademe.ad, adet: 1, yukseltme: 0, nadirlik: 'siradan' };
  const y = yanelBul(veriId);
  if (y) return { uid, veriId, tur: 'yanel', ad: y.veri.ad, adet: 1, yukseltme: 0, nadirlik: 'siradan' };
  const t = tuketimBul(veriId);
  return { uid, veriId, tur: 'tuketim', ad: t?.ad ?? veriId, adet, yukseltme: 0, nadirlik: 'siradan' };
}

export function yeniKosu(tohum: number, sinifId = 'cengaver', kokenId = 'insan'): OyunDurumu {
  const zar = zarOlustur(tohum);
  const sinif = sinifBul(sinifId) ?? VERI.siniflar[0];
  let uid = 1;

  const ekipman: Record<YuvaTur, EsyaOrnek | null> = { silah: null, yanel: null, baslik: null, zirh: null };
  const canta: EsyaOrnek[] = [];
  const hizliYuvalar: (number | null)[] = [null, null, null, null];
  let hizliIdx = 0;

  for (const b of sinif.baslangic) {
    const e = esyaYap(uid++, b.esya, b.adet);
    if (e.tur === 'silah' && !ekipman.silah) ekipman.silah = e;
    else if (e.tur === 'yanel' && !ekipman.yanel) ekipman.yanel = e;
    else if (e.tur === 'zirh' && !ekipman.zirh) ekipman.zirh = e;
    else if (e.tur === 'baslik' && !ekipman.baslik) ekipman.baslik = e;
    else {
      canta.push(e);
      if (e.tur === 'tuketim' && hizliIdx < 4) hizliYuvalar[hizliIdx++] = e.uid;
    }
  }

  const bolgeRotasi = bolgeRotasiUret(zar);
  const bolgeId = katBolgesi(1, bolgeRotasi);
  const katSonuc = katUret(1, zar, uid, bolgeId);
  uid = katSonuc.sonrakiUid;

  const basYetenekMap: Record<string, string> = {
    cengaver: 'kalkan_darbesi',
    golge: 'golge_adimi',
    avci: 'delici_ok',
    elementci: 'ates_topu',
    olucagiran: 'kemik_mizrak',
    runkar: 'isik_darbesi',
  };
  const basYetenek = basYetenekMap[sinif.id] ?? 'kalkan_darbesi';
  const durum: OyunDurumu = {
    surum: 1,
    tohum,
    zar,
    kat: 1,
    bolgeId,
    bolgeRotasi,
    tur: 0,
    kavgada: false,
    durulmaSayac: 0,
    kavgadaOzSayac: 0,
    kavgadaNefesSayac: 0,
    sonrakiUid: uid,
    sonuc: 'devam',
    olumNedeni: '',
    puan: 0,
    oldurulen: 0,
    sonTurlar: [],
    gunluk: [{ metin: `Eski Mahzen 1. kata (${sinif.ad}) indin. Merdiveni bul ve derinlere ilerle.`, ton: 'memory' }],
    oyuncu: {
      sinifId: sinif.id,
      kokenId,
      ad: sinif.ad,
      x: katSonuc.harita.girisX,
      y: katSonuc.harita.girisY,
      seviye: 1,
      tp: 0,
      sonrakiTp: VERI.denge.seviyeTP[0],
      can: 1,
      enCokCan: 1,
      kalkan: 0,
      oz: 1,
      enCokOz: 1,
      nefes: 1,
      enCokNefes: 1,
      ofke: 0,
      ruh: sinif.id === 'olucagiran' ? 2 : 0,
      yankiTur: 0,
      damgaTur: 0,
      zehirliAgizKalan: 0,
      runVurusSayac: 0,
      gorunmezTur: 0,
      oncekiTurYurudu: false,
      nitelik: {
        KUV: Math.max(1, sinif.nitelik.KUV - (kokenId === 'cin' ? 2 : 0)),
        CEV: sinif.nitelik.CEV,
        ZIH: sinif.nitelik.ZIH,
      },
      bekleyenNitelikPuani: kokenId === 'insan' ? 2 : 0,
      bekleyenYetenekPuani: 0,
      yetenekler: { [basYetenek]: 1 },
      beceriBekleme: {},
      etkinBeceriYuvalari: [basYetenek],
      ekipman,
      canta,
      hizliYuvalar,
      altin: 0,
      azik: 1,
      orsTasi: 0,
      zaman: 0,
      siperAktif: false,
      karsilamaAktif: false,
      nisanAktif: false,
      karsilikTur: 0,
      karsilikCarpan: 0,
      karsilikAzaltma: 0,
      hamleBuTurYapildi: false,
      sersemKorumaTur: 0,
      yadigarlar: [],
      bekleyenYadigarSecimi: [],
      durumlar: [],
    },
    harita: katSonuc.harita,
    canavarlar: katSonuc.canavarlar,
    yerEsyalari: katSonuc.yerEsyalari,
    ficilar: katSonuc.ficilar,
    zeminEfektleri: [],
    dukkan: katSonuc.dukkan,
    kazanKalan: 2,
  };

  const s = oyuncuSayilari(durum);
  durum.oyuncu.enCokCan = s.enCokCan;
  durum.oyuncu.can = s.enCokCan;
  durum.oyuncu.enCokOz = s.enCokOz;
  durum.oyuncu.oz = s.enCokOz;
  durum.oyuncu.enCokNefes = s.enCokNefes;
  durum.oyuncu.nefes = s.enCokNefes;
  gorusGuncelle(durum.harita, durum.oyuncu.x, durum.oyuncu.y, s.gorus);

  return durum;
}

function durumEkle(liste: DurumEtki[], id: string, sure: number, yigin = 1, guc = 0): void {
  const mevcut = liste.find((d) => d.id === id);
  if (mevcut) {
    mevcut.sure = Math.max(mevcut.sure, sure);
    if (id === 'zehir' || id === 'kanama' || id === 'usume') mevcut.yigin = Math.min(10, mevcut.yigin + yigin);
    mevcut.guc = Math.max(mevcut.guc, guc);
  } else {
    liste.push({ id, sure, yigin, guc });
  }
}

function sayilariTazele(durum: OyunDurumu): void {
  const s = oyuncuSayilari(durum);
  const o = durum.oyuncu;
  o.enCokCan = s.enCokCan;
  o.can = Math.min(o.can, o.enCokCan);
  o.enCokOz = s.enCokOz;
  o.oz = Math.min(o.oz, o.enCokOz);
  o.enCokNefes = s.enCokNefes;
  o.nefes = Math.min(o.nefes, o.enCokNefes);
}

function puanHesapla(durum: OyunDurumu): number {
  return (
    durum.kat * 100 +
    (durum.sonuc === 'zafer' ? 500 + 5000 : 0) +
    Math.floor(durum.oyuncu.altin / 5) +
    durum.oldurulen * 15
  );
}

export function kattaKalanlar(durum: OyunDurumu): { esya: number; canavar: number } {
  const esya = durum.yerEsyalari.filter((e) => durum.harita.goruluyor[e.y * durum.harita.genislik + e.x] > 0).length;
  const canavar = durum.canavarlar.filter((c) => c.can > 0).length;
  return { esya, canavar };
}

export function uygula(eskiDurum: OyunDurumu, eylem: OyuncuEylem): MotorSonuc {
  if (eskiDurum.sonuc !== 'devam') {
    return { ok: false, hata: 'Koşu bitti', durum: eskiDurum, olaylar: [] };
  }

  const durum = klonla(eskiDurum);
  const o = durum.oyuncu;
  const olaylar: OyunOlayi[] = [];

  const gunlukEkle = (metin: string, ton: 'normal' | 'good' | 'warn' | 'danger' | 'memory' = 'normal') => {
    durum.gunluk.push({ metin, ton });
    if (durum.gunluk.length > 40) durum.gunluk.shift();
    durum.sonTurlar.push(`T${durum.tur}: ${metin}`);
    if (durum.sonTurlar.length > 16) durum.sonTurlar.shift();
  };

  const tpVer = (miktar: number) => {
    if (miktar <= 0 || o.seviye >= VERI.denge.oyuncu.enCokSeviye) return;
    o.tp += miktar;
    while (o.seviye < VERI.denge.oyuncu.enCokSeviye && o.tp >= o.sonrakiTp) {
      o.tp -= o.sonrakiTp;
      o.seviye++;
      o.bekleyenNitelikPuani++;
      o.bekleyenYetenekPuani++;
      o.sonrakiTp = VERI.denge.seviyeTP[o.seviye - 1] ?? 999;
      sayilariTazele(durum);
      const iyiles = Math.max(1, Math.round(o.enCokCan * VERI.denge.oyuncu.seviyeAtlayincaIyilesme));
      o.can = Math.min(o.enCokCan, o.can + iyiles);
      const m = `Seviye ${o.seviye} oldun! (+${iyiles} Can, +1 Nitelik, +1 Yetenek)`;
      olaylar.push({ tur: 'seviye', x: o.x, y: o.y, metin: m, ton: 'good' });
      gunlukEkle(m, 'good');
    }
  };

  const canavarOldurDenetle = (c: CanavarOrnek) => {
    if (c.can > 0) {
      balyozFazDenetle(durum, c, olaylar);
      return;
    }
    c.can = 0;
    c.isaretli = undefined;
    durum.oldurulen++;
    olaylar.push({ tur: 'oldu', x: c.x, y: c.y, metin: `${c.ad} yere serildi!`, ton: 'good' });
    gunlukEkle(`${c.ad} yere serildi`, 'good');

    if (!c.bolunmusMu) {
      if (o.sinifId === 'olucagiran') o.ruh = Math.min(6, o.ruh + 1);
      const k = katDengesi(durum.kat);
      const tp = Math.round(k.tp * (c.bossMu ? VERI.denge.boss.tpCarpani : c.maliyet));
      tpVer(tp);
      if (zarOlasilik(durum.zar, 'esya', 35)) {
        const altin = VERI.denge.dusme.altinTaban + durum.kat * VERI.denge.dusme.altinKat;
        durum.yerEsyalari.push({ uid: durum.sonrakiUid++, x: c.x, y: c.y, altin });
      }
    }

    // Balçık ölünce yarı canlı 2 küçük balçığa bölünür!
    if (c.veriId === 'balcik' && !c.bolunmusMu) {
      let bol = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (bol >= 2) break;
        const nx = c.x + dx;
        const ny = c.y + dy;
        if (
          yurulebilirMi(kareAl(durum.harita, nx, ny)) &&
          !(o.x === nx && o.y === ny) &&
          !durum.canavarlar.some((d) => d.can > 0 && d.x === nx && d.y === ny)
        ) {
          durum.canavarlar.push(canavarYarat(durum.sonrakiUid++, 'balcik', durum.kat, nx, ny, durum.zar, true, true, o.zaman + 100));
          bol++;
        }
      }
      if (bol > 0) gunlukEkle(`Balçık ${bol} küçük parçaya bölündü!`, 'warn');
    }

    // Bölge Bossu yenildi: 20. katta ZAFER, 4/8/12/16. katlarda sonraki bölge merdiveni açılır!
    if (c.bossMu) {
      durum.oyuncu.altin += durum.kat * 15;
      if (durum.kat >= 20) {
        durum.sonuc = 'zafer';
        durum.puan = puanHesapla(durum);
        gunlukEkle('BOŞLUĞUN EFENDİSİ YENİLDİ! Zindan fetholundu — BÜYÜK ZAFER!', 'good');
      } else {
        kareKoy(durum.harita, durum.harita.merdivenX, durum.harita.merdivenY, 'merdiven');
        durum.yerEsyalari.push({ uid: durum.sonrakiUid++, x: c.x, y: c.y, orsTasi: 1 });
        // Bölge bossu ödülü: 3 Yadigârdan 1'ini seç!
        const hav = VERI.yadigarlar.filter((y) => !(o.yadigarlar ?? []).includes(y.id)).map((y) => y.id);
        const secenekler: string[] = [];
        for (let k = 0; k < 3 && hav.length > 0; k++) {
          const sec = zarSec(durum.zar, 'esya', hav);
          secenekler.push(sec);
          hav.splice(hav.indexOf(sec), 1);
        }
        o.bekleyenYadigarSecimi = secenekler;
        gunlukEkle(`${c.ad} yenildi! Bir Bölge Yadigârı seç ve kuzeydeki merdivenden in!`, 'good');
      }
    }
  };

  const canavaraHasarVer = (c: CanavarOrnek, miktar: number, sebep: string, element: ElementTur = 'fiziksel') => {
    if (c.can <= 0) return;
    let h = miktar;
    // Tepkime: Donmuş hedefe fiziksel darbe -> PARÇALAMA (×1.6)
    if (element === 'fiziksel' && durumVarMi(c.durumlar, 'donmus')) {
      h = Math.round(h * 1.6);
      c.durumlar = c.durumlar.filter((d) => d.id !== 'donmus');
      olaylar.push({ tur: 'beceri', x: c.x, y: c.y, efekt: 'buz_parcala', miktar: h, metin: `Tepkime: PARÇALAMA! (${h})`, ton: 'memory' });
      gunlukEkle(`Tepkime: PARÇALAMA! ${c.ad} ${h} hasar aldı`, 'memory');
    }
    // Tepkime: Zehirli hedefe ateş -> GAZ PATLAMASI
    if (element === 'ates' && durumVarMi(c.durumlar, 'zehir')) {
      h = Math.round(h * 1.5);
      c.durumlar = c.durumlar.filter((d) => d.id !== 'zehir');
      olaylar.push({ tur: 'beceri', x: c.x, y: c.y, efekt: 'gaz_patla', miktar: h, metin: `Tepkime: GAZ PATLAMASI! (${h})`, ton: 'danger' });
      gunlukEkle(`Tepkime: GAZ PATLAMASI! (${h})`, 'danger');
    }

    c.can -= h;
    c.durum = 'uyanik';
    c.sonBilinenX = o.x;
    c.sonBilinenY = o.y;
    olaylar.push({ tur: 'hasar', x: c.x, y: c.y, miktar: h, element, metin: `${c.ad} ${sebep} ile ${h} hasar aldı` });
    canavarOldurDenetle(c);
  };

  const ficiPatlat = (ficiId: number) => {
    const f = durum.ficilar.find((x) => x.id === ficiId && !x.patladi);
    if (!f) return;
    f.patladi = true;
    const hasar = Math.round(katDengesi(durum.kat).hasar * 2.2);
    olaylar.push({ tur: 'fici_patladi', ficiId: f.id, x: f.x, y: f.y, miktar: hasar, efekt: 'ates', metin: `Barut fıçısı patladı (${hasar} ateş hasarı)!`, ton: 'danger' });
    gunlukEkle(`Barut fıçısı patladı (${hasar} hasar)!`, 'danger');

    for (const c of durum.canavarlar) {
      if (c.can > 0 && mesafeChebyshev(c.x, c.y, f.x, f.y) <= 1) {
        durumEkle(c.durumlar, 'yanma', 3, 1, Math.max(2, Math.floor(katDengesi(durum.kat).hasar * 0.4)));
        canavaraHasarVer(c, hasar, 'Fıçı patlaması', 'ates');
      }
      // 10 karedeki canavarları uyandır
      if (c.can > 0 && mesafeChebyshev(c.x, c.y, f.x, f.y) <= 10) {
        c.durum = 'uyanik';
        c.sonBilinenX = o.x;
        c.sonBilinenY = o.y;
      }
    }
    if (mesafeChebyshev(o.x, o.y, f.x, f.y) <= 1) {
      oyuncuyaHasarVer(Math.floor(hasar * 0.6), 'Barut fıçısı', false, false);
    }
  };

  const oyuncuyaHasarVer = (miktar: number, kaynakAd: string, isaretliMi: boolean, yakinMi: boolean, saldiran?: CanavarOrnek) => {
    const s = oyuncuSayilari(durum);
    let h = miktar;

    // Kılıç tekniği Karşılama: ilk yakın saldırıyı tamamen boşa çıkar ve 1.5x karşılık ver!
    if (yakinMi && o.karsilamaAktif && saldiran) {
      o.karsilamaAktif = false;
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, hedefX: saldiran.x, hedefY: saldiran.y, efekt: 'kilic', metin: `Karşılama! ${saldiran.ad}'ın saldırısını savuşturup karşılık verdin!`, ton: 'good' });
      gunlukEkle(`Karşılama! ${saldiran.ad} boşa düştü`, 'good');
      const kars = vurusHesapla(durum.zar, {
        saldiranIsabet: s.isabet,
        hedefKacinma: saldiran.kacinma,
        kesinIsabet: true,
        zarEnAz: s.silahEnAz,
        zarEnCok: s.silahEnCok,
        artislar: s.silahArtis,
        beceriCarpani: 1.5,
        kritikOlasilik: s.kritikOlasilik,
        kritikCarpan: s.kritikCarpan,
        surprizMi: false,
        surprizCarpan: 1,
        element: s.silahElement,
        hedefDirenc: 0,
        hedefZirh: saldiran.zirh,
        zirhDelme: s.zirhDelme,
      });
      canavaraHasarVer(saldiran, kars.hasar, 'Karşılama', s.silahElement);
      return;
    }

    if (isaretliMi && s.isaretliAzaltma > 0) {
      h = Math.max(1, Math.floor(h * (1 - s.isaretliAzaltma)));
    }
    if (o.siperAktif) {
      o.siperAktif = false;
      h = Math.max(1, Math.floor(h * (1 - s.siperOrani)));
      olaylar.push({ tur: 'bilgi', x: o.x, y: o.y, metin: `Siper hasarı %${Math.round(s.siperOrani * 100)} azalttı!`, ton: 'memory' });
    }
    if (o.karsilikTur > 0 && yakinMi) {
      h = Math.max(1, Math.floor(h * (1 - o.karsilikAzaltma)));
    }

    // Önce Kalkandan düşer
    let kalan = h;
    if (o.kalkan > 0) {
      const emilen = Math.min(o.kalkan, kalan);
      o.kalkan -= emilen;
      kalan -= emilen;
    }
    if (kalan > 0) {
      o.can = Math.max(0, o.can - kalan);
      if (o.sinifId === 'cengaver') o.ofke = Math.min(10, o.ofke + 1);
      // Yaşayan Kale zirve: kaybın %40'ı kalkan olur
      const yk = yetenekDegeri(o, 'yasayan_kale', 'a');
      if (yk > 0) o.kalkan += Math.max(1, Math.floor((kalan * yk) / 100));
    }

    olaylar.push({ tur: 'hasar', x: o.x, y: o.y, miktar: h, metin: `${kaynakAd} sana ${h} vurdu`, ton: 'danger' });
    gunlukEkle(`${kaynakAd} sana ${h} vurdu (Can: ${o.can}/${o.enCokCan})`, 'danger');

    // Karşılık aktifse geri vur
    if (o.karsilikTur > 0 && yakinMi && saldiran && saldiran.can > 0 && o.can > 0) {
      const kv = vurusHesapla(durum.zar, {
        saldiranIsabet: s.isabet,
        hedefKacinma: saldiran.kacinma,
        kesinIsabet: true,
        zarEnAz: s.silahEnAz,
        zarEnCok: s.silahEnCok,
        artislar: s.silahArtis,
        beceriCarpani: o.karsilikCarpan,
        kritikOlasilik: s.kritikOlasilik,
        kritikCarpan: s.kritikCarpan,
        surprizMi: false,
        surprizCarpan: 1,
        element: s.silahElement,
        hedefDirenc: 0,
        hedefZirh: saldiran.zirh,
        zirhDelme: s.zirhDelme,
      });
      canavaraHasarVer(saldiran, kv.hasar, 'Karşılık', s.silahElement);
    }

    if (o.can <= 0) {
      durum.sonuc = 'oldu';
      durum.olumNedeni = `${durum.kat}. katta ${kaynakAd} tarafından öldürüldün`;
      durum.puan = puanHesapla(durum);
      gunlukEkle(durum.olumNedeni, 'danger');
    }
  };

  const silahlaVur = (hedef: CanavarOrnek, carpan = 1, zorlaElement?: ElementTur, vurusSayisi = 1): boolean => {
    const s = oyuncuSayilari(durum);
    const silahB = o.ekipman.silah ? silahBul(o.ekipman.silah.veriId) : undefined;
    const surpriz = o.gorunmezTur > 0 || hedef.durum === 'uyuyor' || hedef.durum !== 'uyanik' || hedef.acikKalanTur > 0;
    if (o.gorunmezTur > 0) o.gorunmezTur = 0;
    const kesin = surpriz || durumVarMi(hedef.durumlar, 'sersem') || durumVarMi(hedef.durumlar, 'donmus') || o.nisanAktif;
    let etkinCarpan = carpan;
    if (o.nisanAktif) {
      etkinCarpan *= 2;
      o.nisanAktif = false;
    }
    const mes = mesafeChebyshev(o.x, o.y, hedef.x, hedef.y);
    if (o.sinifId === 'avci' && silahB && silahB.aile.menzil > 1 && mes > 2) {
      etkinCarpan *= 1 + Math.min(0.16, (mes - 2) * 0.04);
    }
    let yankiKullanildi: ElementTur | undefined;
    if (o.sinifId === 'elementci' && o.yankiTur > 0 && o.yankiElement) {
      etkinCarpan *= 1.4;
      yankiKullanildi = o.yankiElement;
      o.yankiTur = 0;
    }
    if (silahB?.aile.id === 'yay' && mes === 1) {
      etkinCarpan *= 0.6;
    }

    let isabetOldu = false;
    for (let v = 0; v < vurusSayisi; v++) {
      if (hedef.can <= 0) break;
      const elem = zorlaElement ?? yankiKullanildi ?? s.silahElement;
      const res = vurusHesapla(durum.zar, {
        saldiranIsabet: s.isabet,
        hedefKacinma: hedef.kacinma,
        kesinIsabet: kesin,
        zarEnAz: s.silahEnAz,
        zarEnCok: s.silahEnCok,
        artislar: s.silahArtis,
        beceriCarpani: etkinCarpan,
        kritikOlasilik: s.kritikOlasilik,
        kritikCarpan: s.kritikCarpan,
        surprizMi: surpriz,
        surprizCarpan: s.surprizCarpan,
        element: elem,
        hedefDirenc: 0,
        hedefZirh: hedef.zirh,
        zirhDelme: s.zirhDelme,
      });

      if (!res.isabetEtti) {
        // Oyuncu ıskalasa bile savurma animasyonu görünsün diye kendi konumu ve hedef konumuyla birlikte işaretle!
        olaylar.push({ tur: 'iskaladi', x: o.x, y: o.y, hedefX: hedef.x, hedefY: hedef.y, efekt: 'oyuncu_iska', metin: `${hedef.ad} ıskalandı`, ton: 'warn' });
        gunlukEkle(`${hedef.ad} ıskalandı`, 'warn');
        continue;
      }
      isabetOldu = true;
      if (o.sinifId === 'cengaver') o.ofke = Math.min(10, o.ofke + 1);
      if (o.sinifId === 'runkar') o.runVurusSayac = (o.runVurusSayac + 1) % 4;
      if (o.zehirliAgizKalan > 0) {
        o.zehirliAgizKalan--;
        durumEkle(hedef.durumlar, 'zehir', 5, yetenekDegeri(o, 'zehirli_agiz', 'a') || 2);
      }
      // Silah efsunu tetiklenmesi
      const efs = o.ekipman.silah?.efsun;
      if (efs && hedef.can > 0) {
        if (efs === 'alevli' && zarOlasilik(durum.zar, 'savas', 25)) durumEkle(hedef.durumlar, 'yanma', 3, 1, Math.max(2, Math.round(res.hasar * 0.25)));
        else if (efs === 'dondurucu' && zarOlasilik(durum.zar, 'savas', 35)) durumEkle(hedef.durumlar, 'donmus', 1);
        else if (efs === 'zehirli' && zarOlasilik(durum.zar, 'savas', 30)) durumEkle(hedef.durumlar, 'zehir', 5, 3);
        else if (efs === 'vampir' && zarOlasilik(durum.zar, 'savas', 20)) o.can = Math.min(o.enCokCan, o.can + Math.max(1, Math.round(res.hasar * 0.25)));
        else if (efs === 'sersemleten' && zarOlasilik(durum.zar, 'savas', 15)) durumEkle(hedef.durumlar, 'sersem', 1);
        else if (efs === 'oz_ceken' && zarOlasilik(durum.zar, 'savas', 35)) o.oz = Math.min(o.enCokOz, o.oz + 1);
      }
      if (yankiKullanildi === 'ates') durumEkle(hedef.durumlar, 'yanma', 3, 1, Math.max(2, Math.round(s.beceriGucu * 0.3)));
      if (yankiKullanildi === 'buz') durumEkle(hedef.durumlar, 'usume', 4, 2);
      if (o.damgaTur > 0 && o.damgaElement) {
        const ekH = Math.max(2, Math.round(s.beceriGucu * (yetenekDegeri(o, 'element_damgasi', 'a') || 0.3)));
        canavaraHasarVer(hedef, ekH, 'Element Damgası', o.damgaElement);
        if (o.runVurusSayac === 0 || zarOlasilik(durum.zar, 'savas', 30)) {
          if (o.damgaElement === 'ates') durumEkle(hedef.durumlar, 'yanma', 3, 1, 3);
          else if (o.damgaElement === 'buz') durumEkle(hedef.durumlar, 'donmus', 1);
        }
      }
      const etiket = res.surpriz ? 'Sürpriz' : res.kritik ? 'Kritik' : '';
      olaylar.push({
        tur: 'vurdu',
        hedefCanavarId: hedef.id,
        x: o.x,
        y: o.y,
        hedefX: hedef.x,
        hedefY: hedef.y,
        miktar: res.hasar,
        kritik: res.kritik,
        surpriz: res.surpriz,
        element: elem,
        efekt: silahB?.aile.id ?? 'kilic',
        metin: `${hedef.ad}'a ${res.hasar} vurdun${etiket ? ` (${etiket}!)` : ''}`,
        ton: res.kritik || res.surpriz ? 'warn' : 'normal',
      });
      gunlukEkle(`${hedef.ad}'a ${res.hasar} vurdun${etiket ? ` · ${etiket}` : ''}`, res.kritik || res.surpriz ? 'warn' : 'normal');
      canavaraHasarVer(hedef, res.hasar, 'Saldırı', elem);
    }

    // Balta aile özelliği: hedefin iki yanındaki düşmanlara %50 hasar
    if (isabetOldu && silahB?.aile.id === 'balta') {
      for (const dig of durum.canavarlar) {
        if (dig.can > 0 && dig.id !== hedef.id && mesafeChebyshev(o.x, o.y, dig.x, dig.y) === 1 && mesafeChebyshev(hedef.x, hedef.y, dig.x, dig.y) === 1) {
          const yanHasar = Math.max(1, Math.floor(((s.silahEnAz + s.silahEnCok) / 2) * (1 + s.silahArtis) * 0.5));
          canavaraHasarVer(dig, yanHasar, 'Balta savuruşu', 'fiziksel');
        }
      }
    }
    return isabetOldu;
  };

  const yerdenTopla = () => {
    for (let i = durum.yerEsyalari.length - 1; i >= 0; i--) {
      const y = durum.yerEsyalari[i];
      if (y.x !== o.x || y.y !== o.y) continue;
      if (y.altin) {
        o.altin += y.altin;
        olaylar.push({ tur: 'esya_aldi', x: o.x, y: o.y, esyaId: 'altin', etiket: `+${y.altin} Altın`, metin: `+${y.altin} Altın aldın`, ton: 'warn' });
        gunlukEkle(`+${y.altin} Altın`, 'warn');
        durum.yerEsyalari.splice(i, 1);
      } else if (y.azik) {
        o.azik += y.azik;
        olaylar.push({ tur: 'esya_aldi', x: o.x, y: o.y, esyaId: 'azik', etiket: '+Azık', metin: `Azık aldın (${o.azik})`, ton: 'good' });
        gunlukEkle(`Azık aldın`, 'good');
        durum.yerEsyalari.splice(i, 1);
      } else if (y.orsTasi) {
        o.orsTasi += y.orsTasi;
        olaylar.push({ tur: 'esya_aldi', x: o.x, y: o.y, esyaId: 'ors', etiket: '+Örs Taşı', metin: `Örs Taşı aldın (${o.orsTasi})`, ton: 'memory' });
        gunlukEkle(`Örs Taşı aldın`, 'memory');
        durum.yerEsyalari.splice(i, 1);
      } else if (y.esya) {
        const istif = y.esya.tur === 'tuketim' ? o.canta.find((c) => c.veriId === y.esya!.veriId && c.adet < 10) : undefined;
        if (istif) {
          istif.adet = Math.min(10, istif.adet + y.esya.adet);
          olaylar.push({ tur: 'esya_aldi', x: o.x, y: o.y, esyaId: y.esya.veriId, etiket: `+${y.esya.ad}`, metin: `${y.esya.ad} aldın`, ton: 'memory' });
          gunlukEkle(`${y.esya.ad} aldın`, 'memory');
          durum.yerEsyalari.splice(i, 1);
        } else if (o.canta.length < VERI.denge.oyuncu.canta) {
          o.canta.push(y.esya);
          // Boş hızlı yuva varsa tüketimliği koy
          if (y.esya.tur === 'tuketim') {
            const bos = o.hizliYuvalar.indexOf(null);
            if (bos >= 0) o.hizliYuvalar[bos] = y.esya.uid;
          }
          olaylar.push({ tur: 'esya_aldi', x: o.x, y: o.y, esyaId: y.esya.veriId, etiket: `+${y.esya.ad}`, metin: `${y.esya.ad} aldın`, ton: 'memory' });
          gunlukEkle(`${y.esya.ad} aldın`, 'memory');
          durum.yerEsyalari.splice(i, 1);
        } else {
          gunlukEkle('Çanta dolu — yerdeki eşya alınamadı', 'warn');
        }
      }
    }
  };

  // Tur harcamayan eylemler (yükseltme, hızlı yuva atama, nitelik/yetenek verme)
  if (eylem.tur === 'hizli_ata') {
    if (eylem.yuva < 0 || eylem.yuva >= 4) return { ok: false, hata: 'Geçersiz yuva', durum: eskiDurum, olaylar: [] };
    o.hizliYuvalar[eylem.yuva] = eylem.uid;
    return { ok: true, durum, olaylar };
  }

  if (eylem.tur === 'esya_yukselt') {
    if (o.orsTasi <= 0) return { ok: false, hata: 'Örs Taşın yok', durum: eskiDurum, olaylar: [] };
    const tumu = [...Object.values(o.ekipman).filter(Boolean), ...o.canta] as EsyaOrnek[];
    const hedef = tumu.find((e) => e.uid === eylem.uid);
    if (!hedef || hedef.tur === 'tuketim') return { ok: false, hata: 'Bu eşya yükseltilemez', durum: eskiDurum, olaylar: [] };
    if (hedef.yukseltme >= VERI.denge.yukseltme.enCok) return { ok: false, hata: 'En yüksek seviyede (+10)', durum: eskiDurum, olaylar: [] };
    o.orsTasi--;
    hedef.yukseltme++;
    sayilariTazele(durum);
    gunlukEkle(`${hedef.ad} +${hedef.yukseltme} oldu!`, 'good');
    olaylar.push({ tur: 'bilgi', x: o.x, y: o.y, metin: `${hedef.ad} +${hedef.yukseltme} oldu!`, ton: 'good' });
    return { ok: true, durum, olaylar };
  }

  if (eylem.tur === 'nitelik_ver') {
    if (o.bekleyenNitelikPuani <= 0) return { ok: false, hata: 'Bekleyen nitelik puanı yok', durum: eskiDurum, olaylar: [] };
    o.bekleyenNitelikPuani--;
    o.nitelik[eylem.nitelik]++;
    sayilariTazele(durum);
    gunlukEkle(`${eylem.nitelik} +1 (${o.nitelik[eylem.nitelik]})`, 'good');
    return { ok: true, durum, olaylar };
  }

  if (eylem.tur === 'yetenek_ver') {
    if (o.bekleyenYetenekPuani <= 0) return { ok: false, hata: 'Bekleyen yetenek puanı yok', durum: eskiDurum, olaylar: [] };
    const yv = yetenekBul(eylem.yetenekId);
    if (!yv) return { ok: false, hata: 'Bilinmeyen yetenek', durum: eskiDurum, olaylar: [] };
    const simdi = o.yetenekler[yv.id] ?? 0;
    if (simdi >= yv.enCokSeviye) return { ok: false, hata: 'En yüksek seviyede', durum: eskiDurum, olaylar: [] };
    if (yv.dal !== 'ortak') {
      const dalPuan = Object.entries(o.yetenekler).reduce((top, [id, sev]) => top + (yetenekBul(id)?.dal === yv.dal ? sev : 0), 0);
      const gerekSev = VERI.denge.yetenekKapisi.seviye[yv.kademe - 1];
      const gerekDal = VERI.denge.yetenekKapisi.daldakiPuan[yv.kademe - 1];
      if (o.seviye < gerekSev) return { ok: false, hata: `Seviye ${gerekSev} gerekiyor`, durum: eskiDurum, olaylar: [] };
      if (dalPuan < gerekDal) return { ok: false, hata: `Dalda ${gerekDal} puan gerekiyor`, durum: eskiDurum, olaylar: [] };
    }
    o.bekleyenYetenekPuani--;
    o.yetenekler[yv.id] = simdi + 1;
    if (yv.tur === 'aktif' && !o.etkinBeceriYuvalari.includes(yv.id) && o.etkinBeceriYuvalari.length < VERI.denge.oyuncu.enCokBeceriYuvasi) {
      o.etkinBeceriYuvalari.push(yv.id);
    }
    sayilariTazele(durum);
    gunlukEkle(`${yv.ad} seviye ${simdi + 1} öğrenildi`, 'memory');
    return { ok: true, durum, olaylar };
  }

  if (eylem.tur === 'yadigar_sec') {
    if (!(o.bekleyenYadigarSecimi ?? []).includes(eylem.yadigarId)) return { ok: false, hata: 'Geçersiz yadigâr seçimi', durum: eskiDurum, olaylar: [] };
    o.yadigarlar = [...(o.yadigarlar ?? []), eylem.yadigarId];
    o.bekleyenYadigarSecimi = [];
    sayilariTazele(durum);
    const yv = yadigarBul(eylem.yadigarId);
    gunlukEkle(`Yadigâr kazanıldı: ${yv?.ad ?? eylem.yadigarId}!`, 'good');
    olaylar.push({ tur: 'bilgi', x: o.x, y: o.y, metin: `Yadigâr: ${yv?.ad ?? eylem.yadigarId}`, ton: 'good' });
    return { ok: true, durum, olaylar };
  }

  if (eylem.tur === 'satin_al') {
    const urun = (durum.dukkan ?? []).find((u) => u.id === eylem.urunId && !u.satildi);
    if (!urun) return { ok: false, hata: 'Ürün tükendi', durum: eskiDurum, olaylar: [] };
    const gercekFiyat = o.kokenId === 'insan' ? Math.max(1, Math.floor(urun.fiyat * 0.9)) : urun.fiyat;
    if (o.altin < gercekFiyat) return { ok: false, hata: `${gercekFiyat - o.altin} Altın eksik`, durum: eskiDurum, olaylar: [] };
    if (urun.esya && o.canta.length >= VERI.denge.oyuncu.canta) return { ok: false, hata: 'Çanta dolu', durum: eskiDurum, olaylar: [] };
    o.altin -= gercekFiyat;
    urun.satildi = true;
    if (urun.azik) o.azik += urun.azik;
    else if (urun.orsTasi) o.orsTasi += urun.orsTasi;
    else if (urun.esya) {
      const istif = urun.esya.tur === 'tuketim' ? o.canta.find((c) => c.veriId === urun.esya!.veriId && c.adet < 10) : undefined;
      if (istif) istif.adet = Math.min(10, istif.adet + urun.esya.adet);
      else {
        o.canta.push(urun.esya);
        if (urun.esya.tur === 'tuketim') {
          const bos = o.hizliYuvalar.indexOf(null);
          if (bos >= 0) o.hizliYuvalar[bos] = urun.esya.uid;
        }
      }
    }
    gunlukEkle(`${urun.ad} satın alındı (-${urun.fiyat} Altın)`, 'good');
    olaylar.push({ tur: 'esya_aldi', x: o.x, y: o.y, esyaId: urun.orsTasi ? 'ors' : urun.azik ? 'azik' : urun.esya?.veriId ?? 'altin', etiket: urun.ad, metin: `${urun.ad} alındı`, ton: 'good' });
    return { ok: true, durum, olaylar };
  }

  if (eylem.tur === 'kazan_birlestir') {
    if ((durum.kazanKalan ?? 0) <= 0) return { ok: false, hata: 'Bu kattaki kazan tükendi', durum: eskiDurum, olaylar: [] };
    const iksirIdler = ['sifa', 'oz_iksiri', 'ates_i', 'buz_i', 'gaz_i'];
    const esyaTuket = (filtre: (e: EsyaOrnek) => boolean): boolean => {
      const idx = o.canta.findIndex(filtre);
      if (idx < 0) return false;
      o.canta[idx].adet--;
      if (o.canta[idx].adet <= 0) {
        const uid = o.canta[idx].uid;
        o.canta.splice(idx, 1);
        o.hizliYuvalar = o.hizliYuvalar.map((u) => (u === uid ? null : u));
      }
      return true;
    };
    const urunVer = (veriId: string, adet = 1) => {
      const istif = o.canta.find((c) => c.veriId === veriId && c.adet < 10);
      if (istif) istif.adet = Math.min(10, istif.adet + adet);
      else if (o.canta.length < VERI.denge.oyuncu.canta) {
        const yeniE = esyaYap(durum.sonrakiUid++, veriId, adet);
        o.canta.push(yeniE);
        const bos = o.hizliYuvalar.indexOf(null);
        if (bos >= 0) o.hizliYuvalar[bos] = yeniE.uid;
      }
    };

    if (eylem.tarif === 'sifa_yap' || eylem.tarif === 'oz_yap') {
      const hedefId = eylem.tarif === 'sifa_yap' ? 'sifa' : 'oz_iksiri';
      const say = o.canta.filter((e) => iksirIdler.includes(e.veriId) && e.veriId !== hedefId).reduce((t, e) => t + e.adet, 0);
      if (say < 2) return { ok: false, hata: 'En az 2 başka iksir gerekiyor', durum: eskiDurum, olaylar: [] };
      esyaTuket((e) => iksirIdler.includes(e.veriId) && e.veriId !== hedefId);
      esyaTuket((e) => iksirIdler.includes(e.veriId) && e.veriId !== hedefId);
      urunVer(hedefId, 1);
      durum.kazanKalan--;
      gunlukEkle(`Kazanda ${hedefId === 'sifa' ? 'Şifa İksiri' : 'Öz İksiri'} kaynattın!`, 'good');
      return { ok: true, durum, olaylar };
    }
    if (eylem.tarif === 'bicak_yap') {
      if (!o.canta.some((e) => e.veriId === 'gaz_i')) return { ok: false, hata: '1 Zehirli Buhar şişesi gerekiyor', durum: eskiDurum, olaylar: [] };
      esyaTuket((e) => e.veriId === 'gaz_i');
      urunVer('firlatma_bicagi', 4);
      durum.kazanKalan--;
      gunlukEkle('Kazanda 4× Fırlatma Bıçağı ürettin!', 'good');
      return { ok: true, durum, olaylar };
    }
    if (eylem.tarif === 'ors_yap') {
      const nadirSay = o.canta.filter((e) => e.nadirlik === 'nadir').length;
      if (nadirSay < 2) return { ok: false, hata: 'Çantada 2 nadir eşya gerekiyor', durum: eskiDurum, olaylar: [] };
      esyaTuket((e) => e.nadirlik === 'nadir');
      esyaTuket((e) => e.nadirlik === 'nadir');
      o.orsTasi++;
      durum.kazanKalan--;
      gunlukEkle('2 nadir eşyayı eritip +1 Örs Taşı döktün!', 'memory');
      return { ok: true, durum, olaylar };
    }
    return { ok: false, hata: 'Bilinmeyen tarif', durum: eskiDurum, olaylar: [] };
  }

  if (eylem.tur === 'merdiven_in') {
    if (o.x !== durum.harita.merdivenX || o.y !== durum.harita.merdivenY) {
      return { ok: false, hata: 'Merdivenin üstünde değilsin', durum: eskiDurum, olaylar: [] };
    }
    if (durum.kat >= 20) return { ok: false, hata: '20. kat zindanın sonudur', durum: eskiDurum, olaylar: [] };
    if (durum.kat % 4 === 0 && durum.canavarlar.some((c) => c.can > 0 && c.bossMu)) {
      return { ok: false, hata: 'Önce bölge bossunu yenmelisin', durum: eskiDurum, olaylar: [] };
    }
    if (eylem.azikYe && o.azik > 0) {
      o.azik--;
      const iyiles = Math.round(o.enCokCan * VERI.denge.iyilesme.azik);
      o.can = Math.min(o.enCokCan, o.can + iyiles);
      gunlukEkle(`Azık yedin (+${iyiles} Can)`, 'good');
    }
    durum.kat++;
    durum.bolgeId = katBolgesi(durum.kat, durum.bolgeRotasi ?? ['mahzen', 'bataklik', 'dokumhane', 'buz', 'bosluk']);
    const yeni = katUret(durum.kat, durum.zar, durum.sonrakiUid, durum.bolgeId);
    durum.sonrakiUid = yeni.sonrakiUid;
    durum.harita = yeni.harita;
    durum.canavarlar = yeni.canavarlar;
    durum.yerEsyalari = yeni.yerEsyalari;
    durum.ficilar = yeni.ficilar;
    durum.zeminEfektleri = [];
    durum.dukkan = yeni.dukkan;
    durum.kazanKalan = 2;
    o.x = yeni.harita.girisX;
    o.y = yeni.harita.girisY;
    o.zaman = 0;
    o.oz = o.enCokOz;
    o.nefes = o.enCokNefes;
    o.ofke = 0;
    if (o.sinifId === 'olucagiran') o.ruh = Math.max(o.ruh, 2);
    o.beceriBekleme = {};
    durum.kavgada = false;
    durum.durulmaSayac = 0;
    gorusGuncelle(durum.harita, o.x, o.y, oyuncuSayilari(durum).gorus);
    const bolgeAd = VERI.bolgeler.find((b) => b.id === durum.bolgeId)?.ad ?? 'Zindan';
    const baslik = durum.kat % 4 === 0 ? `${durum.kat}. Kat: ${bolgeAd} Boss Arenası!` : `${bolgeAd} · ${durum.kat}. kata indin.`;
    olaylar.push({ tur: 'kat_degisti', x: o.x, y: o.y, metin: baslik, ton: 'memory' });
    gunlukEkle(baslik, 'memory');
    return { ok: true, durum, olaylar };
  }

  // Zaman harcayan / tur içi eylemler
  let harcananZaman = 0;

  if (eylem.tur === 'hamle') {
    if (o.nefes <= 0) return { ok: false, hata: 'Nefes kalmadı', durum: eskiDurum, olaylar: [] };
    if (o.hamleBuTurYapildi) return { ok: false, hata: 'Aynı turda en çok 1 Hamle', durum: eskiDurum, olaylar: [] };
    if (mesafeChebyshev(o.x, o.y, eylem.x, eylem.y) !== 1) return { ok: false, hata: 'Sadece komşu kareye Hamle yapılır', durum: eskiDurum, olaylar: [] };
    if (!yurulebilirMi(kareAl(durum.harita, eylem.x, eylem.y))) return { ok: false, hata: 'Orası kapalı', durum: eskiDurum, olaylar: [] };
    if (durum.canavarlar.some((c) => c.can > 0 && c.x === eylem.x && c.y === eylem.y)) return { ok: false, hata: 'Karede düşman var', durum: eskiDurum, olaylar: [] };
    if (durum.ficilar.some((f) => !f.patladi && f.x === eylem.x && f.y === eylem.y)) return { ok: false, hata: 'Karede fıçı var', durum: eskiDurum, olaylar: [] };

    const ex = o.x;
    const ey = o.y;
    o.nefes--;
    o.hamleBuTurYapildi = true;
    o.x = eylem.x;
    o.y = eylem.y;
    if (kareAl(durum.harita, o.x, o.y) === 'kapi_kapali') {
      kareKoy(durum.harita, o.x, o.y, 'kapi_acik');
      olaylar.push({ tur: 'bilgi', x: o.x, y: o.y, efekt: 'kapi_ac', metin: '' });
    }
    olaylar.push({ tur: 'hamle', x: ex, y: ey, hedefX: o.x, hedefY: o.y, metin: 'Hamle (tur harcamadı)', ton: 'memory' });
    yerdenTopla();
    gorusGuncelle(durum.harita, o.x, o.y, oyuncuSayilari(durum).gorus);
    return { ok: true, durum, olaylar };
  }

  if (eylem.tur === 'yuru') {
    if (mesafeChebyshev(o.x, o.y, eylem.x, eylem.y) !== 1) return { ok: false, hata: 'Sadece komşu kareye yürünebilir', durum: eskiDurum, olaylar: [] };
    // Fıçıya yürürsen patlat!
    const fici = durum.ficilar.find((f) => !f.patladi && f.x === eylem.x && f.y === eylem.y);
    if (fici) {
      ficiPatlat(fici.id);
      harcananZaman = 100;
    } else {
      const kTur = kareAl(durum.harita, eylem.x, eylem.y);
      if (!yurulebilirMi(kTur)) return { ok: false, hata: 'Yol kapalı', durum: eskiDurum, olaylar: [] };
      const dusman = durum.canavarlar.find((c) => c.can > 0 && c.x === eylem.x && c.y === eylem.y);
      if (dusman) {
        const sB = o.ekipman.silah ? silahBul(o.ekipman.silah.veriId) : undefined;
        silahlaVur(dusman, 1, undefined, sB?.aile.vurus ?? 1);
        harcananZaman = 100;
      } else {
        const ex = o.x;
        const ey = o.y;
        o.x = eylem.x;
        o.y = eylem.y;
        if (kTur === 'kapi_kapali') {
          kareKoy(durum.harita, o.x, o.y, 'kapi_acik');
          olaylar.push({ tur: 'bilgi', x: o.x, y: o.y, efekt: 'kapi_ac', metin: '' });
        }
        // Boss arena kapısı kapanır! (Kat 4, 8, 12, 16, 20)
        if (durum.kat % 4 === 0 && !durum.harita.arenayaGirildi && o.y <= 12) {
          durum.harita.arenayaGirildi = true;
          if (durum.harita.arenaKapiX !== undefined && durum.harita.arenaKapiY !== undefined) {
            kareKoy(durum.harita, durum.harita.arenaKapiX, durum.harita.arenaKapiY, 'duvar');
          }
          const boss = durum.canavarlar.find((c) => c.bossMu);
          for (const c of durum.canavarlar) if (c.bossMu) c.durum = 'uyanik';
          olaylar.push({ tur: 'boss_faz', x: o.x, y: o.y, efekt: 'deprem', metin: `Arena kapısı kapandı! ${boss?.ad ?? 'Bölge Bossu'} uyanıyor!`, ton: 'danger' });
          gunlukEkle(`Arena kapısı kapandı! ${boss?.ad ?? 'Boss'} savaşı başladı!`, 'danger');
        }
        olaylar.push({ tur: 'yurudu', x: ex, y: ey, hedefX: o.x, hedefY: o.y, metin: '' });
        if (kTur === 'tuzak_ok') {
          kareKoy(durum.harita, o.x, o.y, 'tuzak_sokuk');
          const th = Math.max(1, Math.floor(katDengesi(durum.kat).hasar));
          olaylar.push({ tur: 'tuzak', x: o.x, y: o.y, miktar: th, metin: `Ok tuzağına bastın (${th} hasar)!`, ton: 'danger' });
          oyuncuyaHasarVer(th, 'Ok tuzağı', false, false);
        }
        yerdenTopla();
        harcananZaman = 100;
      }
    }
  } else if (eylem.tur === 'fici_vur') {
    const fici = durum.ficilar.find((f) => !f.patladi && f.id === eylem.ficiId);
    if (!fici) return { ok: false, hata: 'Fıçı yok', durum: eskiDurum, olaylar: [] };
    const s = oyuncuSayilari(durum);
    if (mesafeChebyshev(o.x, o.y, fici.x, fici.y) > s.silahMenzil || !cizgiAcikMi(durum.harita, o.x, o.y, fici.x, fici.y)) {
      return { ok: false, hata: 'Fıçı menzil dışında', durum: eskiDurum, olaylar: [] };
    }
    const sB = o.ekipman.silah ? silahBul(o.ekipman.silah.veriId) : undefined;
    olaylar.push({
      tur: 'vurdu',
      ficiId: fici.id,
      x: o.x,
      y: o.y,
      hedefX: fici.x,
      hedefY: fici.y,
      element: s.silahElement,
      efekt: sB?.aile.id ?? 'kilic',
      metin: 'Barut fıçısına vurdun!',
    });
    ficiPatlat(fici.id);
    harcananZaman = 100;
  } else if (eylem.tur === 'vur') {
    const hedef = durum.canavarlar.find((c) => c.can > 0 && c.id === eylem.canavarId);
    if (!hedef) return { ok: false, hata: 'Hedef yok', durum: eskiDurum, olaylar: [] };
    const s = oyuncuSayilari(durum);
    if (mesafeChebyshev(o.x, o.y, hedef.x, hedef.y) > s.silahMenzil || !cizgiAcikMi(durum.harita, o.x, o.y, hedef.x, hedef.y)) {
      return { ok: false, hata: 'Menzil dışında', durum: eskiDurum, olaylar: [] };
    }
    const sB = o.ekipman.silah ? silahBul(o.ekipman.silah.veriId) : undefined;
    silahlaVur(hedef, 1, undefined, sB?.aile.vurus ?? 1);
    harcananZaman = 100;
  } else if (eylem.tur === 'bekle') {
    harcananZaman = 100;
  } else if (eylem.tur === 'durul_bekle') {
    if (durum.kavgada) return { ok: false, hata: 'Kavgadayken durulunmaz', durum: eskiDurum, olaylar: [] };
    o.oz = o.enCokOz;
    o.nefes = o.enCokNefes;
    o.ofke = 0;
    o.beceriBekleme = {};
    gunlukEkle('Duruldun: Öz, Nefes ve beklemeler doldu', 'memory');
    return { ok: true, durum, olaylar };
  } else if (eylem.tur === 'siper') {
    if (o.nefes <= 0) return { ok: false, hata: 'Nefes kalmadı', durum: eskiDurum, olaylar: [] };
    o.nefes--;
    o.siperAktif = true;
    olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'siper', metin: 'Siper aldın (sonraki darbe azalır)', ton: 'memory' });
    gunlukEkle('Siper aldın', 'memory');
    harcananZaman = 100;
  } else if (eylem.tur === 'teknik') {
    if (o.nefes <= 0) return { ok: false, hata: '1 Nefes gerekiyor', durum: eskiDurum, olaylar: [] };
    const sB = o.ekipman.silah ? silahBul(o.ekipman.silah.veriId) : undefined;
    if (!sB) return { ok: false, hata: 'Silah takılı değil', durum: eskiDurum, olaylar: [] };
    const aile = sB.aile.id;
    if (aile === 'kilic') {
      o.nefes--;
      o.karsilamaAktif = true;
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'siper', metin: 'Karşılama duruşu (ilk yakın saldırıya 1.5× karşılık)', ton: 'memory' });
      gunlukEkle('Karşılama duruşuna geçtin', 'memory');
      harcananZaman = 100;
    } else if (aile === 'yay') {
      o.nefes--;
      o.nisanAktif = true;
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'siper', metin: 'Nişan Aldın (sonraki atış kesin isabet ve 2× hasar)', ton: 'memory' });
      gunlukEkle('Nişan aldın (2× hasar)', 'memory');
      harcananZaman = 100;
    } else {
      const hedef =
        durum.canavarlar.find((c) => c.can > 0 && c.id === eylem.canavarId) ??
        durum.canavarlar.find((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= sB.aile.menzil && gorunuyorMu(durum.harita, c.x, c.y));
      if (!hedef) return { ok: false, hata: 'Menzilde hedef yok', durum: eskiDurum, olaylar: [] };
      o.nefes--;
      if (aile === 'topuz') {
        silahlaVur(hedef, 1);
        if (hedef.can > 0) {
          durumEkle(hedef.durumlar, 'sersem', 1);
          itmeUygula(durum, hedef, o.x, o.y, 1, olaylar, (c, m, sb) => canavaraHasarVer(c, m, sb), ficiPatlat);
        }
      } else if (aile === 'balta') {
        silahlaVur(hedef, 1.2);
        if (hedef.can > 0) durumEkle(hedef.durumlar, 'zirh_kirigi', 5);
      } else if (aile === 'mizrak') {
        silahlaVur(hedef, 1);
        if (hedef.can > 0) itmeUygula(durum, hedef, o.x, o.y, 2, olaylar, (c, m, sb) => canavaraHasarVer(c, m, sb), ficiPatlat);
      } else if (aile === 'hancer') {
        const ax = hedef.x + Math.sign(hedef.x - o.x);
        const ay = hedef.y + Math.sign(hedef.y - o.y);
        if (yurulebilirMi(kareAl(durum.harita, ax, ay)) && !durum.canavarlar.some((d) => d.can > 0 && d.x === ax && d.y === ay)) {
          o.x = ax;
          o.y = ay;
        }
        silahlaVur(hedef, 1.2);
      } else if (aile === 'pence') {
        silahlaVur(hedef, 0.8, undefined, 4);
      } else if (aile === 'asa') {
        for (const c of durum.canavarlar) {
          if (c.can > 0 && mesafeChebyshev(c.x, c.y, hedef.x, hedef.y) <= 1) silahlaVur(c, 1.3);
        }
      }
      harcananZaman = 100;
    }
  } else if (eylem.tur === 'beceri') {
    const yv = yetenekBul(eylem.yetenekId);
    const sev = o.yetenekler[eylem.yetenekId] ?? 0;
    if (!yv || sev <= 0) return { ok: false, hata: 'Bu beceri öğrenilmemiş', durum: eskiDurum, olaylar: [] };
    const bek = o.beceriBekleme[yv.id] ?? 0;
    if (bek > 0) return { ok: false, hata: `${bek} tur sonra hazır`, durum: eskiDurum, olaylar: [] };
    if (o.oz < (yv.oz ?? 0)) return { ok: false, hata: `${(yv.oz ?? 0) - o.oz} Öz eksik`, durum: eskiDurum, olaylar: [] };

    if (yv.id === 'kalkan_darbesi') {
      const hedefler = durum.canavarlar.filter((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 1);
      const tek = hedefler.find((c) => c.id === eylem.canavarId) ?? hedefler[0];
      if (!tek) return { ok: false, hata: 'Yanında düşman yok', durum: eskiDurum, olaylar: [] };
      const ykVar = (o.yetenekler['yasayan_kale'] ?? 0) > 0;
      const vurulacaklar = ykVar ? hedefler : [tek];
      const carpan = yetenekDegeri(o, 'kalkan_darbesi', 'a');
      const bonusYuzde = yetenekDegeri(o, 'kalkan_darbesi', 'b');
      o.oz -= yv.oz ?? 4;
      o.beceriBekleme[yv.id] = Math.max(1, (yv.bekleme ?? 5) - (ykVar ? 2 : 0));

      for (const h of vurulacaklar) {
        olaylar.push({ tur: 'beceri', x: o.x, y: o.y, hedefX: h.x, hedefY: h.y, efekt: 'kalkan_darbesi', metin: `Kalkan Darbesi → ${h.ad}!`, ton: 'warn' });
        const carpti = itmeUygula(durum, h, o.x, o.y, 1, olaylar, (c, m, sb) => canavaraHasarVer(c, m, sb), ficiPatlat);
        silahlaVur(h, carpan * (carpti ? 1 + bonusYuzde / 100 : 1));
        if (h.can > 0) durumEkle(h.durumlar, 'sersem', h.bossMu ? 1 : 1);
      }
      harcananZaman = 100;
    } else if (yv.id === 'karsilik') {
      o.oz -= yv.oz ?? 6;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 10;
      o.karsilikTur = 3;
      o.karsilikCarpan = yetenekDegeri(o, 'karsilik', 'a');
      o.karsilikAzaltma = yetenekDegeri(o, 'karsilik', 'b') / 100;
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'siper', metin: 'Karşılık (3 tur): gelen yakın darbelere karşılık verir!', ton: 'memory' });
      gunlukEkle('Karşılık etkin (3 tur)', 'memory');
      harcananZaman = 100;
    } else if (yv.id === 'savurus') {
      const hedefler = durum.canavarlar.filter((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 1);
      if (!hedefler.length) return { ok: false, hata: 'Yanında düşman yok', durum: eskiDurum, olaylar: [] };
      o.oz -= yv.oz ?? 5;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 4;
      const carpan = yetenekDegeri(o, 'savurus', 'a') || 0.85;
      for (const h of hedefler) silahlaVur(h, carpan);
      harcananZaman = 100;
    } else if (yv.id === 'kan_akitan') {
      const tek = durum.canavarlar.find((c) => c.can > 0 && (c.id === eylem.canavarId || mesafeChebyshev(o.x, o.y, c.x, c.y) <= 1));
      if (!tek || mesafeChebyshev(o.x, o.y, tek.x, tek.y) > 1) return { ok: false, hata: 'Yanında düşman yok', durum: eskiDurum, olaylar: [] };
      o.oz -= yv.oz ?? 3;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 3;
      silahlaVur(tek, yetenekDegeri(o, 'kan_akitan', 'a') || 1.15);
      if (tek.can > 0) durumEkle(tek.durumlar, 'zehir', 4, yetenekDegeri(o, 'kan_akitan', 'b') || 2);
      harcananZaman = 100;
    } else if (yv.id === 'golge_adimi') {
      const hedef = durum.canavarlar.find((c) => c.can > 0 && (c.id === eylem.canavarId || (mesafeChebyshev(o.x, o.y, c.x, c.y) <= 5 && gorunuyorMu(durum.harita, c.x, c.y))));
      if (!hedef) return { ok: false, hata: '5 karede görünen düşman yok', durum: eskiDurum, olaylar: [] };
      const ax = hedef.x + Math.sign(hedef.x - o.x);
      const ay = hedef.y + Math.sign(hedef.y - o.y);
      const adaylar: [number, number][] = [[ax, ay], [hedef.x + 1, hedef.y], [hedef.x - 1, hedef.y], [hedef.x, hedef.y + 1], [hedef.x, hedef.y - 1]];
      const inis = adaylar.find(([px, py]) => yurulebilirMi(kareAl(durum.harita, px, py)) && !durum.canavarlar.some((d) => d.can > 0 && d.x === px && d.y === py));
      if (inis) { o.x = inis[0]; o.y = inis[1]; }
      o.oz -= yv.oz ?? 5;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 7;
      silahlaVur(hedef, yetenekDegeri(o, 'golge_adimi', 'a') || 1.1);
      harcananZaman = 100;
    } else if (yv.id === 'zehirli_agiz') {
      o.oz -= yv.oz ?? 4;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 8;
      o.zehirliAgizKalan = 5;
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'sifa', metin: 'Zehirli Ağız: sonraki 5 isabet zehir ekler!', ton: 'good' });
      gunlukEkle('Zehirli Ağız etkin (5 vuruş)', 'good');
      harcananZaman = 100;
    } else if (yv.id === 'gozden_kaybol') {
      o.oz -= yv.oz ?? 7;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 14;
      o.gorunmezTur = yetenekDegeri(o, 'gozden_kaybol', 'a') || 4;
      gunlukEkle(`${o.gorunmezTur} tur Görünmez oldun!`, 'memory');
      harcananZaman = 100;
    } else if (yv.id === 'delici_ok') {
      const hedefler = durum.canavarlar.filter((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 7 && gorunuyorMu(durum.harita, c.x, c.y));
      if (!hedefler.length) return { ok: false, hata: 'Menzilde düşman yok', durum: eskiDurum, olaylar: [] };
      o.oz -= yv.oz ?? 4;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 4;
      const carpan = yetenekDegeri(o, 'delici_ok', 'a') || 1;
      for (const h of hedefler.slice(0, 3)) silahlaVur(h, carpan);
      harcananZaman = 100;
    } else if (yv.id === 'geri_sicrayis') {
      const hedef = durum.canavarlar.find((c) => c.can > 0 && gorunuyorMu(durum.harita, c.x, c.y));
      if (!hedef) return { ok: false, hata: 'Görünen düşman yok', durum: eskiDurum, olaylar: [] };
      o.oz -= yv.oz ?? 3;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 5;
      const dx = Math.sign(o.x - hedef.x);
      const dy = Math.sign(o.y - hedef.y);
      for (let st = 0; st < 2; st++) {
        const nx = o.x + dx;
        const ny = o.y + dy;
        if (yurulebilirMi(kareAl(durum.harita, nx, ny)) && !durum.canavarlar.some((d) => d.can > 0 && d.x === nx && d.y === ny)) {
          o.x = nx; o.y = ny;
        }
      }
      silahlaVur(hedef, yetenekDegeri(o, 'geri_sicrayis', 'a') || 0.85);
      harcananZaman = 100;
    } else if (yv.id === 'ates_topu') {
      const hedef =
        (eylem.x !== undefined && eylem.y !== undefined ? durum.canavarlar.find((c) => c.can > 0 && c.x === eylem.x && c.y === eylem.y) : undefined) ??
        durum.canavarlar.find((c) => c.can > 0 && c.id === eylem.canavarId) ??
        durum.canavarlar.find((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 6 && gorunuyorMu(durum.harita, c.x, c.y));
      const tx = eylem.x ?? hedef?.x;
      const ty = eylem.y ?? hedef?.y;
      if (tx === undefined || ty === undefined) return { ok: false, hata: 'Menzilde hedef yok', durum: eskiDurum, olaylar: [] };
      const bg = oyuncuSayilari(durum).beceriGucu;
      const h = Math.max(4, Math.round(bg * (yetenekDegeri(o, 'ates_topu', 'a') || 1.15)));
      o.oz -= yv.oz ?? 5;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 3;
      if (o.sinifId === 'elementci') { o.yankiElement = 'ates'; o.yankiTur = 3; }
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, hedefX: tx, hedefY: ty, efekt: 'ates', esyaId: 'ates_i', metin: 'Ateş Topu!', ton: 'warn' });
      for (const f of durum.ficilar) if (!f.patladi && mesafeChebyshev(f.x, f.y, tx, ty) <= 1) ficiPatlat(f.id);
      for (const c of durum.canavarlar) {
        if (c.can > 0 && mesafeChebyshev(c.x, c.y, tx, ty) <= 1) {
          durumEkle(c.durumlar, 'yanma', 3, 1, Math.max(2, Math.round(bg * 0.35)));
          canavaraHasarVer(c, h, 'Ateş Topu', 'ates');
        }
      }
      harcananZaman = 100;
    } else if (yv.id === 'buz_oku') {
      const hedef =
        (eylem.x !== undefined && eylem.y !== undefined ? durum.canavarlar.find((c) => c.can > 0 && c.x === eylem.x && c.y === eylem.y) : undefined) ??
        durum.canavarlar.find((c) => c.can > 0 && c.id === eylem.canavarId) ??
        durum.canavarlar.find((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 7 && gorunuyorMu(durum.harita, c.x, c.y));
      if (!hedef) return { ok: false, hata: 'Menzilde düşman yok', durum: eskiDurum, olaylar: [] };
      const bg = oyuncuSayilari(durum).beceriGucu;
      const h = Math.max(4, Math.round(bg * (yetenekDegeri(o, 'buz_oku', 'a') || 1.1)));
      o.oz -= yv.oz ?? 4;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 2;
      if (o.sinifId === 'elementci') { o.yankiElement = 'buz'; o.yankiTur = 3; }
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, hedefX: hedef.x, hedefY: hedef.y, efekt: 'buz', esyaId: 'buz_i', metin: `Buz Oku → ${hedef.ad}!`, ton: 'memory' });
      durumEkle(hedef.durumlar, 'donmus', hedef.bossMu ? 1 : 2);
      canavaraHasarVer(hedef, h, 'Buz Oku', 'buz');
      harcananZaman = 100;
    } else if (yv.id === 'zincir_yildirim') {
      const hedefler = durum.canavarlar.filter((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 6 && gorunuyorMu(durum.harita, c.x, c.y));
      if (!hedefler.length) return { ok: false, hata: 'Menzilde düşman yok', durum: eskiDurum, olaylar: [] };
      const bg = oyuncuSayilari(durum).beceriGucu;
      o.oz -= yv.oz ?? 5;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 3;
      if (o.sinifId === 'elementci') { o.yankiElement = 'yildirim'; o.yankiTur = 3; }
      const sekme = 1 + (yetenekDegeri(o, 'zincir_yildirim', 'b') || 2);
      let carpan = yetenekDegeri(o, 'zincir_yildirim', 'a') || 1.05;
      for (const h of hedefler.slice(0, sekme)) {
        canavaraHasarVer(h, Math.max(3, Math.round(bg * carpan)), 'Zincir Yıldırım', 'yildirim');
        carpan *= 0.8;
      }
      harcananZaman = 100;
    } else if (yv.id === 'buz_zirhi' || yv.id === 'kutsal_kalkan') {
      const bg = oyuncuSayilari(durum).beceriGucu;
      const kalk = Math.max(4, Math.round(bg * (yetenekDegeri(o, yv.id, 'a') || 2)));
      o.oz -= yv.oz ?? 6;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 10;
      o.kalkan += kalk;
      if (yv.id === 'kutsal_kalkan') o.durumlar = [];
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'sifa', metin: `${yv.ad}: +${kalk} Kalkan!`, ton: 'memory' });
      gunlukEkle(`${yv.ad} (+${kalk} Kalkan)`, 'memory');
      harcananZaman = 100;
    } else if (yv.id === 'kemik_mizrak') {
      const hedefler = durum.canavarlar.filter((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 6 && gorunuyorMu(durum.harita, c.x, c.y));
      if (!hedefler.length) return { ok: false, hata: 'Menzilde düşman yok', durum: eskiDurum, olaylar: [] };
      const bg = oyuncuSayilari(durum).beceriGucu;
      const h = Math.max(4, Math.round(bg * (yetenekDegeri(o, 'kemik_mizrak', 'a') || 1)));
      o.oz -= yv.oz ?? 4;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 3;
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, hedefX: hedefler[0].x, hedefY: hedefler[0].y, efekt: 'bicak', esyaId: 'mizrak_1', metin: 'Kemik Mızrak!', ton: 'memory' });
      for (const c of hedefler.slice(0, 2)) canavaraHasarVer(c, h, 'Kemik Mızrak', 'fiziksel');
      harcananZaman = 100;
    } else if (yv.id === 'can_emme') {
      const hedef = durum.canavarlar.find((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 5 && gorunuyorMu(durum.harita, c.x, c.y));
      if (!hedef) return { ok: false, hata: '5 karede düşman yok', durum: eskiDurum, olaylar: [] };
      const bg = oyuncuSayilari(durum).beceriGucu;
      const h = Math.max(4, Math.round(bg * (yetenekDegeri(o, 'can_emme', 'a') || 0.95)));
      o.oz -= yv.oz ?? 5;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 5;
      canavaraHasarVer(hedef, h, 'Can Emme', 'golge');
      const iyiles = Math.max(1, Math.round((h * (yetenekDegeri(o, 'can_emme', 'b') || 25)) / 100));
      o.can = Math.min(o.enCokCan, o.can + iyiles);
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'sifa', metin: `Can Emme (+${iyiles} Can)`, ton: 'good' });
      harcananZaman = 100;
    } else if (yv.id === 'isik_darbesi') {
      const tek = durum.canavarlar.find((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 1);
      if (!tek) return { ok: false, hata: 'Yanında düşman yok', durum: eskiDurum, olaylar: [] };
      o.oz -= yv.oz ?? 4;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 4;
      silahlaVur(tek, yetenekDegeri(o, 'isik_darbesi', 'a') || 1.15, 'isik');
      harcananZaman = 100;
    } else if (yv.id === 'element_damgasi') {
      o.oz -= yv.oz ?? 4;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 8;
      o.damgaElement = o.damgaElement === 'ates' ? 'buz' : o.damgaElement === 'buz' ? 'yildirim' : 'ates';
      o.damgaTur = 10;
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'sifa', metin: `Element Damgası (${o.damgaElement}) 10 tur etkin!`, ton: 'memory' });
      gunlukEkle(`Element Damgası: ${o.damgaElement} (10 tur)`, 'memory');
      harcananZaman = 100;
    } else {
      // Kalan aktif beceriler için güvenli BG saldırı/destek
      const hedef = durum.canavarlar.find((c) => c.can > 0 && gorunuyorMu(durum.harita, c.x, c.y));
      if (!hedef) return { ok: false, hata: 'Görünen hedef yok', durum: eskiDurum, olaylar: [] };
      o.oz -= yv.oz ?? 4;
      o.beceriBekleme[yv.id] = yv.bekleme ?? 5;
      canavaraHasarVer(hedef, Math.max(4, Math.round(oyuncuSayilari(durum).beceriGucu * 1.2)), yv.ad, 'fiziksel');
      harcananZaman = 100;
    }
  } else if (eylem.tur === 'esya_tak') {
    const idx = o.canta.findIndex((c) => c.uid === eylem.uid);
    if (idx < 0) return { ok: false, hata: 'Eşya çantada değil', durum: eskiDurum, olaylar: [] };
    const e = o.canta[idx];
    if (e.tur === 'tuketim') return { ok: false, hata: 'Tüketimlik takılamaz', durum: eskiDurum, olaylar: [] };
    const yuva = e.tur as YuvaTur;
    const eski = o.ekipman[yuva];
    o.canta.splice(idx, 1);
    if (eski) o.canta.push(eski);
    o.ekipman[yuva] = e;
    sayilariTazele(durum);
    gunlukEkle(`${e.ad} kuşanıldı`, 'good');
    harcananZaman = yuva === 'zirh' ? 300 : 100;
  } else if (eylem.tur === 'esya_cikar') {
    const e = o.ekipman[eylem.yuva];
    if (!e) return { ok: false, hata: 'Bu yuvada eşya yok', durum: eskiDurum, olaylar: [] };
    if (o.canta.length >= VERI.denge.oyuncu.canta) return { ok: false, hata: 'Çanta dolu', durum: eskiDurum, olaylar: [] };
    o.ekipman[eylem.yuva] = null;
    o.canta.push(e);
    sayilariTazele(durum);
    gunlukEkle(`${e.ad} çıkarıldı`, 'normal');
    harcananZaman = eylem.yuva === 'zirh' ? 300 : 100;
  } else if (eylem.tur === 'esya_birak') {
    const idx = o.canta.findIndex((c) => c.uid === eylem.uid);
    if (idx < 0) return { ok: false, hata: 'Eşya bulunamadı', durum: eskiDurum, olaylar: [] };
    const [e] = o.canta.splice(idx, 1);
    o.hizliYuvalar = o.hizliYuvalar.map((u) => (u === e.uid ? null : u));
    durum.yerEsyalari.push({ uid: durum.sonrakiUid++, x: o.x, y: o.y, esya: e });
    gunlukEkle(`${e.ad} yere bırakıldı`, 'normal');
    return { ok: true, durum, olaylar };
  } else if (eylem.tur === 'yerden_al') {
    const varMi = durum.yerEsyalari.some((y) => y.x === o.x && y.y === o.y);
    if (!varMi) return { ok: false, hata: 'Ayağının altında eşya yok', durum: eskiDurum, olaylar: [] };
    yerdenTopla();
    return { ok: true, durum, olaylar };
  } else if (eylem.tur === 'esya_kullan') {
    const idx = o.canta.findIndex((c) => c.uid === eylem.uid);
    if (idx < 0) return { ok: false, hata: 'Eşya bulunamadı', durum: eskiDurum, olaylar: [] };
    const e = o.canta[idx];
    if (e.tur !== 'tuketim') return { ok: false, hata: 'Bu eşya kullanılamaz', durum: eskiDurum, olaylar: [] };

    const bg = oyuncuSayilari(durum).beceriGucu;
    const hx = eylem.x ?? o.x;
    const hy = eylem.y ?? o.y;

    const zeminEkle = (cx: number, cy: number, yaricap: number, tur: 'zehir' | 'buz' | 'alev', sure: number) => {
      if (!durum.zeminEfektleri) durum.zeminEfektleri = [];
      for (let dy = -yaricap; dy <= yaricap; dy++) {
        for (let dx = -yaricap; dx <= yaricap; dx++) {
          const zx = cx + dx;
          const zy = cy + dy;
          const k = kareAl(durum.harita, zx, zy);
          if (k === 'duvar' || k === 'sutun') continue;
          const varOlan = durum.zeminEfektleri.find((z) => z.x === zx && z.y === zy && z.tur === tur);
          if (varOlan) varOlan.kalanTur = Math.max(varOlan.kalanTur, sure);
          else durum.zeminEfektleri.push({ x: zx, y: zy, tur, kalanTur: sure });
        }
      }
    };

    if (e.veriId === 'sifa') {
      const iyiles = Math.round(o.enCokCan * VERI.denge.iyilesme.sifa);
      o.can = Math.min(o.enCokCan, o.can + iyiles);
      o.durumlar = o.durumlar.filter((d) => d.id !== 'zehir' && d.id !== 'kanama');
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'sifa', miktar: iyiles, metin: `Şifa İksiri (+${iyiles} Can)`, ton: 'good' });
      gunlukEkle(`Şifa İksiri (+${iyiles} Can)`, 'good');
    } else if (e.veriId === 'oz_iksiri') {
      const eklenen = Math.max(0, o.enCokOz - o.oz);
      o.oz = o.enCokOz;
      for (const k of Object.keys(o.beceriBekleme)) o.beceriBekleme[k] = Math.max(0, o.beceriBekleme[k] - 5);
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'oz_iksir', miktar: eklenen, metin: 'Öz İksiri: Öz doldu, beklemeler 5 tur kısaldı', ton: 'memory' });
      gunlukEkle('Öz İksiri içildi', 'memory');
    } else if (e.veriId === 'firlatma_bicagi') {
      const seciliHedef = eylem.x !== undefined && eylem.y !== undefined;
      const tx = seciliHedef ? eylem.x! : (durum.canavarlar.find((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 6 && gorunuyorMu(durum.harita, c.x, c.y))?.x ?? -1);
      const ty = seciliHedef ? eylem.y! : (durum.canavarlar.find((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 6 && gorunuyorMu(durum.harita, c.x, c.y))?.y ?? -1);
      if (tx < 0 || ty < 0) return { ok: false, hata: 'Menzilde hedef yok', durum: eskiDurum, olaylar: [] };
      const hedef = durum.canavarlar.find((c) => c.can > 0 && c.x === tx && c.y === ty);
      const fici = durum.ficilar.find((f) => !f.patladi && f.x === tx && f.y === ty);
      const h = Math.max(2, Math.round(bg * 0.9));
      olaylar.push({ tur: 'beceri', hedefCanavarId: hedef?.id, ficiId: fici?.id, x: o.x, y: o.y, hedefX: tx, hedefY: ty, efekt: 'bicak', esyaId: e.veriId, miktar: hedef ? h : 0, metin: hedef ? `Fırlatma Bıçağı → ${hedef.ad} (${h})` : 'Fırlatma Bıçağı attın' });
      if (fici) ficiPatlat(fici.id);
      if (hedef) canavaraHasarVer(hedef, h, 'Fırlatma Bıçağı', 'fiziksel');
    } else if (e.veriId === 'ates_i') {
      const secili = eylem.x !== undefined && eylem.y !== undefined;
      const oto = !secili ? durum.canavarlar.find((c) => c.can > 0 && gorunuyorMu(durum.harita, c.x, c.y)) : undefined;
      const tx = secili ? eylem.x! : (oto?.x ?? hx);
      const ty = secili ? eylem.y! : (oto?.y ?? hy);
      const h = Math.max(4, Math.round(bg * 1.1));
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, hedefX: tx, hedefY: ty, efekt: 'ates', esyaId: e.veriId, metin: 'Sıvı Ateş fırlattın!', ton: 'warn' });
      zeminEkle(tx, ty, 1, 'alev', 3);
      for (const f of durum.ficilar) if (!f.patladi && mesafeChebyshev(f.x, f.y, tx, ty) <= 1) ficiPatlat(f.id);
      for (const c of durum.canavarlar) {
        if (c.can > 0 && mesafeChebyshev(c.x, c.y, tx, ty) <= 1) {
          durumEkle(c.durumlar, 'yanma', 4, 1, Math.max(2, Math.round(bg * 0.35)));
          canavaraHasarVer(c, h, 'Sıvı Ateş', 'ates');
        }
      }
    } else if (e.veriId === 'buz_i') {
      const secili = eylem.x !== undefined && eylem.y !== undefined;
      const oto = !secili ? durum.canavarlar.find((c) => c.can > 0 && gorunuyorMu(durum.harita, c.x, c.y)) : undefined;
      const tx = secili ? eylem.x! : (oto?.x ?? hx);
      const ty = secili ? eylem.y! : (oto?.y ?? hy);
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, hedefX: tx, hedefY: ty, efekt: 'buz', esyaId: e.veriId, metin: 'Sıvı Ayaz fırlattın — alan buzla kaplandı!', ton: 'memory' });
      zeminEkle(tx, ty, 1, 'buz', 4);
      for (const c of durum.canavarlar) {
        if (c.can > 0 && mesafeChebyshev(c.x, c.y, tx, ty) <= 1) {
          durumEkle(c.durumlar, 'donmus', c.bossMu ? 1 : 2);
          canavaraHasarVer(c, Math.max(3, Math.round(bg * 0.7)), 'Sıvı Ayaz', 'buz');
        }
      }
    } else if (e.veriId === 'gaz_i') {
      const secili = eylem.x !== undefined && eylem.y !== undefined;
      const oto = !secili ? durum.canavarlar.find((c) => c.can > 0 && gorunuyorMu(durum.harita, c.x, c.y)) : undefined;
      const tx = secili ? eylem.x! : (oto?.x ?? hx);
      const ty = secili ? eylem.y! : (oto?.y ?? hy);
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, hedefX: tx, hedefY: ty, efekt: 'gaz', esyaId: e.veriId, metin: 'Zehirli Buhar 5×5 alana yayıldı (5 tur)!', ton: 'good' });
      zeminEkle(tx, ty, 2, 'zehir', 5);
      for (const c of durum.canavarlar) {
        if (c.can > 0 && mesafeChebyshev(c.x, c.y, tx, ty) <= 2) {
          durumEkle(c.durumlar, 'zehir', 5, 2);
        }
      }
    } else if (e.veriId === 'duman_topu') {
      o.gorunmezTur = 3;
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, efekt: 'gaz', metin: 'Duman Topu: 3 tur gizlendin!', ton: 'memory' });
      gunlukEkle('Duman Topu: 3 tur görünmezsin', 'memory');
    } else if (e.veriId === 'ag') {
      const secili = eylem.x !== undefined && eylem.y !== undefined;
      const tx = secili ? eylem.x! : (durum.canavarlar.find((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 5 && gorunuyorMu(durum.harita, c.x, c.y))?.x ?? -1);
      const ty = secili ? eylem.y! : (durum.canavarlar.find((c) => c.can > 0 && mesafeChebyshev(o.x, o.y, c.x, c.y) <= 5 && gorunuyorMu(durum.harita, c.x, c.y))?.y ?? -1);
      if (tx < 0 || ty < 0) return { ok: false, hata: '5 karede hedef yok', durum: eskiDurum, olaylar: [] };
      const hedef = durum.canavarlar.find((c) => c.can > 0 && c.x === tx && c.y === ty);
      if (hedef) durumEkle(hedef.durumlar, 'kok', 5);
      olaylar.push({ tur: 'beceri', x: o.x, y: o.y, hedefX: tx, hedefY: ty, efekt: 'ag', esyaId: 'ag', metin: hedef ? `Ağ → ${hedef.ad} 5 tur Kök oldu (yerine sabitlendi)!` : 'Ağ fırlattın', ton: 'good' });
      if (hedef) gunlukEkle(`${hedef.ad} ağa yakalandı (5 tur Kök)`, 'good');
    }

    e.adet--;
    if (e.adet <= 0) {
      o.canta.splice(idx, 1);
      o.hizliYuvalar = o.hizliYuvalar.map((u) => (u === e.uid ? null : u));
    }
    harcananZaman = 100;
  } else if (eylem.tur === 'tuzak_sok') {
    if (mesafeChebyshev(o.x, o.y, eylem.x, eylem.y) > 1 || kareAl(durum.harita, eylem.x, eylem.y) !== 'tuzak_ok') {
      return { ok: false, hata: 'Yanında sökülecek tuzak yok', durum: eskiDurum, olaylar: [] };
    }
    kareKoy(durum.harita, eylem.x, eylem.y, 'tuzak_sokuk');
    olaylar.push({ tur: 'tuzak', x: o.x, y: o.y, hedefX: eylem.x, hedefY: eylem.y, efekt: 'tuzak_sok', metin: 'Ok tuzağı söküldü', ton: 'good' });
    gunlukEkle('Ok tuzağı güvenle söküldü', 'good');
    harcananZaman = 100;
  }

  // Zaman akışı ve canavar turları
  if (harcananZaman > 0 && durum.sonuc === 'devam') {
    durum.tur++;
    o.zaman += harcananZaman;
    o.hamleBuTurYapildi = false;
    o.oncekiTurYurudu = eylem.tur === 'yuru';
    if (o.karsilikTur > 0) o.karsilikTur--;
    if (o.yankiTur > 0) o.yankiTur--;
    if (o.damgaTur > 0) o.damgaTur--;
    if (o.gorunmezTur > 0) o.gorunmezTur--;
    for (const k of Object.keys(o.beceriBekleme)) {
      if (o.beceriBekleme[k] > 0) o.beceriBekleme[k]--;
    }

    gorusGuncelle(durum.harita, o.x, o.y, oyuncuSayilari(durum).gorus);

    // Oyuncu zamanına yetişene kadar sırası gelen bütün canavarlar oynar
    let guven = 0;
    while (durum.sonuc === 'devam' && guven++ < 250) {
      let enKucuk: CanavarOrnek | null = null;
      for (const c of durum.canavarlar) {
        if (c.can > 0 && c.zaman < o.zaman && (!enKucuk || c.zaman < enKucuk.zaman || (c.zaman === enKucuk.zaman && c.id < enKucuk.id))) {
          enKucuk = c;
        }
      }
      if (!enKucuk) break;
      canavarTurOyna(durum, enKucuk, olaylar, {
        oyuncuyaHasarVer,
        ficiPatlat,
        durumEkle,
      });
    }

    // Kavga ve durulma durumu (02-savas.md)
    const aktifDusmanVar = durum.canavarlar.some((c) => c.can > 0 && c.durum === 'uyanik');
    if (aktifDusmanVar) {
      durum.kavgada = true;
      durum.durulmaSayac = 0;
      durum.kavgadaOzSayac++;
      durum.kavgadaNefesSayac++;
      if (durum.kavgadaOzSayac >= VERI.denge.oyuncu.kavgadaOzTur) {
        durum.kavgadaOzSayac = 0;
        o.oz = Math.min(o.enCokOz, o.oz + 1);
      }
      if (durum.kavgadaNefesSayac >= VERI.denge.oyuncu.nefesDolmaTur) {
        durum.kavgadaNefesSayac = 0;
        o.nefes = Math.min(o.enCokNefes, o.nefes + 1);
      }
    } else if (durum.kavgada) {
      durum.durulmaSayac++;
      if (durum.durulmaSayac >= VERI.denge.oyuncu.durulmaTur) {
        durum.kavgada = false;
        durum.durulmaSayac = 0;
        o.oz = o.enCokOz;
        o.nefes = o.enCokNefes;
        o.ofke = 0;
        o.beceriBekleme = {};
        gunlukEkle('Kavga bitti: Öz, Nefes ve beklemeler doldu', 'memory');
      }
    }

    // Kalıcı zemin etkileri (zehirli buhar, buz tabakası, alev) her tur işler ve süresi bitince söner
    if (!durum.zeminEfektleri) durum.zeminEfektleri = [];
    for (let i = durum.zeminEfektleri.length - 1; i >= 0; i--) {
      const z = durum.zeminEfektleri[i];
      for (const c of durum.canavarlar) {
        if (c.can > 0 && c.x === z.x && c.y === z.y) {
          if (z.tur === 'zehir') durumEkle(c.durumlar, 'zehir', 4, 1);
          else if (z.tur === 'alev') durumEkle(c.durumlar, 'yanma', 2, 1, 2);
        }
      }
      z.kalanTur--;
      if (z.kalanTur <= 0) durum.zeminEfektleri.splice(i, 1);
    }

    // Ölen canavarları temizle
    durum.canavarlar = durum.canavarlar.filter((c) => c.can > 0);
    gorusGuncelle(durum.harita, o.x, o.y, oyuncuSayilari(durum).gorus);
    durum.puan = puanHesapla(durum);
  }

  return { ok: true, durum, olaylar };
}
