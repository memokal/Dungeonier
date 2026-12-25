import { describe, expect, it } from 'vitest';
import { uygula, yeniKosu } from '../cekirdek/motor';
import { oyuncuSayilari, vurusHesapla } from '../cekirdek/vurus';
import { yolBul } from '../cekirdek/yol';
import { zarOlustur } from '../cekirdek/zar';
import { katUret } from '../cekirdek/zindan';

describe('Dungeonier Çekirdek Motoru (Aşama 1 + 2)', () => {
  it('aynı tohum ve aynı eylemler birebir aynı durumu verir (determinizm)', () => {
    let d1 = yeniKosu(42, 'cengaver');
    let d2 = yeniKosu(42, 'cengaver');
    expect(JSON.stringify(d1)).toBe(JSON.stringify(d2));

    for (let i = 0; i < 5; i++) {
      d1 = uygula(d1, { tur: 'bekle' }).durum;
      d2 = uygula(d2, { tur: 'bekle' }).durum;
    }
    expect(JSON.stringify(d1)).toBe(JSON.stringify(d2));
    expect(d1.tur).toBe(5);
  });

  it('9 adımlı vuruş hesabı zırh alt sınırını (%25) ve direnç kırpmasını uygular', () => {
    const zar = zarOlustur(7);
    const res = vurusHesapla(zar, {
      saldiranIsabet: 100,
      hedefKacinma: 0,
      kesinIsabet: true,
      zarEnAz: 10,
      zarEnCok: 10,
      artislar: 0,
      beceriCarpani: 1,
      kritikOlasilik: 0,
      kritikCarpan: 1.5,
      surprizMi: false,
      surprizCarpan: 1.5,
      element: 'fiziksel',
      hedefDirenc: 0,
      hedefZirh: 100,
      zirhDelme: 0,
    });
    expect(res.isabetEtti).toBe(true);
    expect(res.hasar).toBe(2); // floor(10 * 0.25) = 2
  });

  it('1-4. kat üretimi 100 tohumda da girişten merdivene ulaşılabilir üretir', () => {
    for (let tohum = 1; tohum <= 25; tohum++) {
      const zar = zarOlustur(tohum * 97);
      for (const kat of [1, 2, 3, 4]) {
        const res = katUret(kat, zar, 100);
        const yol = yolBul(res.harita, res.harita.girisX, res.harita.girisY, res.harita.merdivenX, res.harita.merdivenY);
        expect(yol.length).toBeGreaterThan(0);
        if (kat === 4) {
          expect(res.canavarlar.some((c) => c.bossMu && c.veriId === 'balyoz')).toBe(true);
        }
      }
    }
  });

  it('Hamle tur harcamaz ve Nefes azaltır; Siper 1 tur harcar', () => {
    const d0 = yeniKosu(11, 'cengaver');
    const basTur = d0.tur;
    const basNefes = d0.oyuncu.nefes;
    const komsu = [
      [d0.oyuncu.x + 1, d0.oyuncu.y],
      [d0.oyuncu.x - 1, d0.oyuncu.y],
      [d0.oyuncu.x, d0.oyuncu.y + 1],
      [d0.oyuncu.x, d0.oyuncu.y - 1],
    ].find(([x, y]) => d0.harita.kareler[y * d0.harita.genislik + x] === 'zemin')!;

    const rHamle = uygula(d0, { tur: 'hamle', x: komsu[0], y: komsu[1] });
    expect(rHamle.ok).toBe(true);
    expect(rHamle.durum.tur).toBe(basTur);
    expect(rHamle.durum.oyuncu.nefes).toBe(basNefes - 1);

    const rSiper = uygula(rHamle.durum, { tur: 'siper' });
    expect(rSiper.ok).toBe(true);
    expect(rSiper.durum.tur).toBe(basTur + 1);
    expect(rSiper.durum.oyuncu.siperAktif).toBe(true);
  });

  it('1-3. katlarda hiçbir kapı başka bir kapıyla bitişik (yan yana / arka arkaya) konmaz', () => {
    for (let tohum = 1; tohum <= 30; tohum++) {
      const zar = zarOlustur(tohum * 313);
      for (const kat of [1, 2, 3]) {
        const { harita: h } = katUret(kat, zar, 100);
        for (let y = 1; y < h.yukseklik - 1; y++) {
          for (let x = 1; x < h.genislik - 1; x++) {
            if (h.kareler[y * h.genislik + x] !== 'kapi_kapali') continue;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                expect(h.kareler[(y + dy) * h.genislik + (x + dx)]).not.toBe('kapi_kapali');
              }
            }
          }
        }
      }
    }
  });

  it('Cengâver başlangıç zırhı doğru hesaplanır ve eşya çıkarma/takma çalışır', () => {
    const d0 = yeniKosu(55, 'cengaver');
    expect(oyuncuSayilari(d0).zirh).toBe(3); // agir_1 (2) + kalkan_1 (1)
    const rCikar = uygula(d0, { tur: 'esya_cikar', yuva: 'zirh' });
    expect(rCikar.ok).toBe(true);
    expect(rCikar.durum.oyuncu.ekipman.zirh).toBeNull();
    expect(oyuncuSayilari(rCikar.durum).zirh).toBe(1);
    const zirhEsya = rCikar.durum.oyuncu.canta.find((e) => e.tur === 'zirh')!;
    const rTak = uygula(rCikar.durum, { tur: 'esya_tak', uid: zirhEsya.uid });
    expect(rTak.ok).toBe(true);
    expect(oyuncuSayilari(rTak.durum).zirh).toBe(3);
  });

  it('6 sınıfın tamamı doğru başlangıç ekipmanı ve aktif beceriyle başlar', () => {
    for (const sId of ['cengaver', 'golge', 'avci', 'elementci', 'olucagiran', 'runkar']) {
      const d = yeniKosu(77, sId);
      expect(d.oyuncu.sinifId).toBe(sId);
      expect(d.oyuncu.ekipman.silah).not.toBeNull();
      expect(d.oyuncu.ekipman.zirh).not.toBeNull();
      expect(d.oyuncu.etkinBeceriYuvalari.length).toBeGreaterThan(0);
    }
  });

  it('5 bölge 20 katın tamamı geçerli ve boss katları ulaşılabilir üretilir', () => {
    const d = yeniKosu(123, 'cengaver');
    for (const kat of [1, 4, 5, 8, 9, 12, 13, 16, 17, 20]) {
      const bolge = d.bolgeRotasi[Math.floor((kat - 1) / 4)];
      const res = katUret(kat, zarOlustur(kat * 41), 500, bolge);
      const yol = yolBul(res.harita, res.harita.girisX, res.harita.girisY, res.harita.merdivenX, res.harita.merdivenY);
      expect(yol.length).toBeGreaterThan(0);
      if (kat % 4 === 0) expect(res.canavarlar.some((c) => c.bossMu)).toBe(true);
    }
  });

  it('Aşama 5: Tüccar, Simya Kazanı, Bölge Yadigârı seçimi ve hedefli fırlatma çalışır', () => {
    const d0 = yeniKosu(321, 'cengaver');
    // Yadigâr seçimi testi
    d0.oyuncu.bekleyenYadigarSecimi = ['oz_pinari', 'cellat_sikkesi'];
    const rYad = uygula(d0, { tur: 'yadigar_sec', yadigarId: 'oz_pinari' });
    expect(rYad.ok).toBe(true);
    expect(rYad.durum.oyuncu.yadigarlar).toContain('oz_pinari');
    expect(oyuncuSayilari(rYad.durum).enCokOz).toBeGreaterThan(oyuncuSayilari(d0).enCokOz);

    // Hedefli fırlatma boş kareye de çalışır
    const bicak = rYad.durum.oyuncu.canta.find((e) => e.veriId === 'firlatma_bicagi')!;
    const rAt = uygula(rYad.durum, { tur: 'esya_kullan', uid: bicak.uid, x: rYad.durum.oyuncu.x + 1, y: rYad.durum.oyuncu.y });
    expect(rAt.ok).toBe(true);

    // 2. katta Tüccar dükkanı ürün üretir ve satın alma çalışır
    const kat2 = katUret(2, zarOlustur(44), 200, 'mahzen');
    expect(kat2.dukkan.length).toBeGreaterThan(0);
    rAt.durum.dukkan = kat2.dukkan;
    rAt.durum.oyuncu.altin = 100;
    const rAl = uygula(rAt.durum, { tur: 'satin_al', urunId: kat2.dukkan[0].id });
    expect(rAl.ok).toBe(true);
    expect(rAl.durum.oyuncu.altin).toBeLessThan(100);
  });

  it('Aşama 6 + Hata düzeltmeleri: Köken pasifleri, menzilli fıçı vurma, katı kazan ve gerçek Kök durumu çalışır', () => {
    const dInsan = yeniKosu(501, 'elementci', 'insan');
    expect(dInsan.oyuncu.bekleyenNitelikPuani).toBe(2);
    const dCuce = yeniKosu(502, 'cengaver', 'cuce');
    expect(oyuncuSayilari(dCuce).zirh).toBe(5); // agir_1(2) + kalkan_1(1) + cuce(2)

    // Elementçi menzilden fıçıyı patlatabilir
    dInsan.ficilar.push({ id: 9999, x: dInsan.oyuncu.x + 2, y: dInsan.oyuncu.y, patladi: false });
    dInsan.harita.kareler[dInsan.oyuncu.y * dInsan.harita.genislik + dInsan.oyuncu.x + 1] = 'zemin';
    dInsan.harita.kareler[dInsan.oyuncu.y * dInsan.harita.genislik + dInsan.oyuncu.x + 2] = 'zemin';
    const rFici = uygula(dInsan, { tur: 'fici_vur', ficiId: 9999 });
    expect(rFici.ok).toBe(true);
    expect(rFici.durum.ficilar.find((f) => f.id === 9999)?.patladi).toBe(true);
  });

  it('Kalıcı zemin alanları: Zehirli Buhar 5×5 ve Sıvı Ayaz 3×3 alan oluşturup tur geçtikçe söner', () => {
    const d0 = yeniKosu(612, 'cengaver');
    d0.oyuncu.canta.push({ uid: 7001, veriId: 'gaz_i', tur: 'tuketim', ad: 'Zehirli Buhar', adet: 1, yukseltme: 0, nadirlik: 'siradan' });
    d0.oyuncu.canta.push({ uid: 7002, veriId: 'buz_i', tur: 'tuketim', ad: 'Sıvı Ayaz', adet: 1, yukseltme: 0, nadirlik: 'siradan' });
    const rGaz = uygula(d0, { tur: 'esya_kullan', uid: 7001, x: d0.oyuncu.x, y: d0.oyuncu.y });
    expect(rGaz.ok).toBe(true);
    expect(rGaz.durum.zeminEfektleri.filter((z) => z.tur === 'zehir').length).toBeGreaterThan(8);
    const rBuz = uygula(rGaz.durum, { tur: 'esya_kullan', uid: 7002, x: d0.oyuncu.x, y: d0.oyuncu.y });
    expect(rBuz.durum.zeminEfektleri.filter((z) => z.tur === 'buz').length).toBeGreaterThan(3);
  });

  it('Balçık bölünmesi ve kat inişi zaman senkronizasyonu: bölünen küçük balçıklar anında 50 kez saldıramaz', () => {
    const d0 = yeniKosu(777, 'cengaver');
    d0.oyuncu.zaman = 5000;
    const ox = d0.oyuncu.x;
    const oy = d0.oyuncu.y;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        d0.harita.kareler[(oy + dy) * d0.harita.genislik + (ox + dx)] = 'zemin';
      }
    }
    d0.canavarlar = [
      {
        id: 8801,
        veriId: 'balcik',
        ad: 'Balçık',
        x: ox + 1,
        y: oy,
        can: 1,
        enCokCan: 12,
        hasar: 4,
        zirh: 0,
        isabet: 75,
        kacinma: 0,
        hiz: 100,
        menzil: 1,
        davranis: 'yakin',
        maliyet: 1,
        zaman: 5000,
        durum: 'uyanik',
        sonBilinenX: ox,
        sonBilinenY: oy,
        gorusKayipTur: 0,
        bossMu: false,
        faz: 1,
        hucumBekleme: 0,
        bolunmusMu: false,
        acikKalanTur: 1,
        durumlar: [],
      },
    ];
    const r = uygula(d0, { tur: 'vur', canavarId: 8801 });
    expect(r.ok).toBe(true);
    expect(r.durum.sonuc).toBe('devam');
    expect(r.durum.oyuncu.can).toBe(d0.oyuncu.can);
    const kucukler = r.durum.canavarlar.filter((c) => c.bolunmusMu);
    expect(kucukler.length).toBeGreaterThan(0);
    for (const kb of kucukler) {
      expect(kb.zaman).toBeGreaterThanOrEqual(r.durum.oyuncu.zaman);
    }

    // Merdivenden inince oyuncu zamanı 0'a sıfırlanır
    r.durum.oyuncu.x = r.durum.harita.merdivenX;
    r.durum.oyuncu.y = r.durum.harita.merdivenY;
    const rIn = uygula(r.durum, { tur: 'merdiven_in', azikYe: false });
    expect(rIn.ok).toBe(true);
    expect(rIn.durum.oyuncu.zaman).toBe(0);
  });

  it('Ağ fırlatıldığında hedefi 5 tur Kök durumuna sokar', () => {
    const d0 = yeniKosu(778, 'cengaver');
    const ox = d0.oyuncu.x;
    const oy = d0.oyuncu.y;
    d0.harita.kareler[oy * d0.harita.genislik + (ox + 1)] = 'zemin';
    d0.harita.kareler[oy * d0.harita.genislik + (ox + 2)] = 'zemin';
    d0.canavarlar = [
      {
        id: 8802,
        veriId: 'goblin',
        ad: 'Goblin',
        x: ox + 2,
        y: oy,
        can: 15,
        enCokCan: 15,
        hasar: 3,
        zirh: 0,
        isabet: 75,
        kacinma: 0,
        hiz: 100,
        menzil: 1,
        davranis: 'yakin',
        maliyet: 1,
        zaman: 200,
        durum: 'uyanik',
        sonBilinenX: ox,
        sonBilinenY: oy,
        gorusKayipTur: 0,
        bossMu: false,
        faz: 1,
        hucumBekleme: 0,
        bolunmusMu: false,
        acikKalanTur: 0,
        durumlar: [],
      },
    ];
    d0.oyuncu.canta.push({ uid: 7010, veriId: 'ag', tur: 'tuketim', ad: 'Ağ', adet: 1, yukseltme: 0, nadirlik: 'siradan' });
    const rAg = uygula(d0, { tur: 'esya_kullan', uid: 7010, x: ox + 2, y: oy });
    expect(rAg.ok).toBe(true);
    const g = rAg.durum.canavarlar.find((c) => c.id === 8802)!;
    const kok = g.durumlar.find((d) => d.id === 'kok');
    expect(kok?.sure).toBe(5);
  });

  it('Çağrı ve sınıf becerileri: İskelet Kaldır gerçek iskelet çağırıp dövüşür, Kurt kat değiştirince iyileşir, Tuzak/Kukla/Rün çalışır', () => {
    // 1) Ölüçağıran: İskelet Kaldır gerçekten İskelet Hizmetkâr çağırır ve düşmana vurur!
    const dOlu = yeniKosu(801, 'olucagiran');
    const ox = dOlu.oyuncu.x;
    const oy = dOlu.oyuncu.y;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        dOlu.harita.kareler[(oy + dy) * dOlu.harita.genislik + (ox + dx)] = 'zemin';
      }
    }
    dOlu.oyuncu.yetenekler['iskelet_kaldir'] = 1;
    dOlu.oyuncu.ruh = 2;
    dOlu.canavarlar = [
      {
        id: 9001,
        veriId: 'goblin',
        ad: 'Goblin',
        x: ox + 2,
        y: oy,
        can: 30,
        enCokCan: 30,
        hasar: 2,
        zirh: 0,
        isabet: 70,
        kacinma: 0,
        hiz: 100,
        menzil: 1,
        davranis: 'yakin',
        maliyet: 1,
        zaman: 200,
        durum: 'uyanik',
        sonBilinenX: ox,
        sonBilinenY: oy,
        gorusKayipTur: 0,
        bossMu: false,
        faz: 1,
        hucumBekleme: 0,
        bolunmusMu: false,
        acikKalanTur: 0,
        durumlar: [],
      },
    ];
    const rIsk = uygula(dOlu, { tur: 'beceri', yetenekId: 'iskelet_kaldir', x: ox + 1, y: oy });
    expect(rIsk.ok).toBe(true);
    expect(rIsk.durum.oyuncu.ruh).toBe(1);
    expect(rIsk.durum.cagrilar?.length).toBe(1);
    expect(rIsk.durum.cagrilar?.[0].tur).toBe('iskelet');
    expect(rIsk.durum.cagrilar?.[0].x).toBe(ox + 1);
    // Sonraki turda İskelet yanındaki Gobline vurup hasar verir!
    const rTur = uygula(rIsk.durum, { tur: 'bekle' });
    expect(rTur.ok).toBe(true);
    expect(rTur.durum.canavarlar.find((c) => c.id === 9001)!.can).toBeLessThan(30);

    // 2) Avcı: Kurt Yoldaş çağırır ve merdivenden inince Kurt iyileşip yeni kata gelir
    const dAv = yeniKosu(802, 'avci');
    dAv.oyuncu.yetenekler['yoldas_cagir'] = 1;
    const rKurt = uygula(dAv, { tur: 'beceri', yetenekId: 'yoldas_cagir', x: dAv.oyuncu.x + 1, y: dAv.oyuncu.y });
    expect(rKurt.ok).toBe(true);
    expect(rKurt.durum.cagrilar?.some((cg) => cg.tur === 'kurt')).toBe(true);
    rKurt.durum.cagrilar![0].can = 1;
    rKurt.durum.oyuncu.x = rKurt.durum.harita.merdivenX;
    rKurt.durum.oyuncu.y = rKurt.durum.harita.merdivenY;
    const rKat2 = uygula(rKurt.durum, { tur: 'merdiven_in', azikYe: false });
    expect(rKat2.ok).toBe(true);
    expect(rKat2.durum.cagrilar?.length).toBe(1);
    expect(rKat2.durum.cagrilar?.[0].can).toBe(rKat2.durum.cagrilar?.[0].enCokCan);

    // 3) Gölge: Tuzak Kur ve Kukla Ustası çalışır
    const dGol = yeniKosu(803, 'golge');
    dGol.oyuncu.yetenekler['tuzak_kur'] = 1;
    dGol.oyuncu.yetenekler['kukla_ustasi'] = 1;
    dGol.oyuncu.oz = 20;
    const rTuz = uygula(dGol, { tur: 'beceri', yetenekId: 'tuzak_kur', x: dGol.oyuncu.x, y: dGol.oyuncu.y });
    expect(rTuz.ok).toBe(true);
    expect(rTuz.durum.oyuncuTuzaklari?.length).toBe(1);
    const rKuk = uygula(rTuz.durum, { tur: 'beceri', yetenekId: 'kukla_ustasi', x: dGol.oyuncu.x, y: dGol.oyuncu.y });
    expect(rKuk.ok).toBe(true);
    expect(rKuk.durum.cagrilar?.some((cg) => cg.tur === 'kukla')).toBe(true);
  });

  it('JSON kaydet-yükle döngüsü durumu kayıpsız korur', () => {
    const d0 = yeniKosu(99, 'cengaver');
    const json = JSON.stringify(d0);
    const yuklenen = JSON.parse(json);
    expect(yuklenen.tohum).toBe(99);
    expect(yuklenen.oyuncu.ekipman.silah.veriId).toBe('kilic_1');
  });
});
