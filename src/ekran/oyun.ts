import './oyunStil.css';
import type { CanavarOrnek, EsyaOrnek, OyunDurumu, OyuncuEylem, YuvaTur } from '../cekirdek/durum';
import { gorunuyorMu, kareAl } from '../cekirdek/gorus';
import { kattaKalanlar, uygula, yeniKosu } from '../cekirdek/motor';
import { VERI, baslikBul, efsunBul, kokenBul, silahBul, tuketimBul, yadigarBul, yanelBul, yetenekBul, zirhBul, type YetenekVeri } from '../cekirdek/veri';
import { oyuncuSayilari, vurusOnizle } from '../cekirdek/vurus';
import { kesfetHedefiBul, mesafeChebyshev, yolBul } from '../cekirdek/yol';
import { basarimAc, kosuGecmiseEkle, kosuKaydet, kosuSil, kosuYukle, profilYukle } from '../kayit/kayit';
import { OYUN_GORSEL, esyaSimgeYolu } from './gorselVeri';
import { HaritaCizici } from './haritaCizici';
import { iksirKoseSembolu, pikselBaslik, pikselCagri, pikselCanavar, pikselOyuncuTuzak, pikselOzelKare, zirhKatmanUret, type ZirhGorunumTur } from './pikselCiz';
import { ses } from './ses';

const kok = document.getElementById('kok')!;
kok.innerHTML = `
<div id="kabuk">
  <div id="app">
    <div id="harita-alan"></div>

    <!-- SOL ÜST YÜZER KARAKTER HUD (Karakter & Yetenek sayfası yalnız buradan açılır) -->
    <div class="hud-top-left">
      <div class="hero-frame" id="btn-portre" title="Karakter, Statlar &amp; Yetenekler (P / K)">
        <canvas id="hudHeroCanvas" width="80" height="80"></canvas>
        <div class="portrait-xp"><div class="portrait-xp-fill" id="xp-dol"></div></div>
        <div class="portre-nokta" id="portre-nokta" style="display:none">1</div>
        <div class="lvl-badge" id="sev-yazi">1</div>
      </div>
      <div class="vital-stack">
        <div class="hp-shell">
          <div class="hp-fill" id="can-dol"></div>
          <div class="shield-fill" id="kalk-dol"></div>
          <div class="bar-num" id="can-yazi">36 / 36</div>
        </div>
        <div class="mp-shell">
          <div class="mp-fill" id="oz-dol"></div>
          <div class="bar-num" id="oz-yazi">9 / 9 Öz</div>
        </div>
        <div class="status-badges" id="durum-cipler"></div>
      </div>
    </div>

    <!-- SAĞ ÜST YÜZER ARAÇLAR & KAT ÇENTİKLERİ -->
    <div class="hud-top-right">
      <div class="top-tools-row">
        <button class="top-tool bevel" id="btn-harita" title="Kat Haritası (M)">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>
        </button>
        <button class="top-tool bevel" id="btn-menu" title="Menü">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
        </button>
      </div>
      <div class="floor-pill">
        <span id="kat-yazi">Eski Mahzen · K1</span>
        <span class="floor-pips" id="kat-pips"></span>
      </div>
      <div id="fps" class="fps-chip">60 FPS</div>
    </div>

    <button class="context-pill-btn" id="btn-merdiven">▼ Merdivenden İn</button>
    <button class="context-pill-btn cyan" id="btn-hamle-iptal">Hamle: Komşu kareye dokun · İptal</button>
    <button class="context-pill-btn" id="btn-nisan-iptal"></button>

    <!-- YÜZER OLAY GÜNLÜĞÜ -->
    <div id="gunluk" class="floating-log"></div>

    <!-- YÜZER İPUCU BALONU (PC hover + Mobil basılı tut) -->
    <div id="ipucu-balon" class="ipucu-balon">
      <div class="ipucu-baslik" id="ipucu-baslik"></div>
      <div class="ipucu-metin" id="ipucu-metin"></div>
    </div>

    <!-- ALT BAŞPARMAK YÜZER DOCK -->
    <div class="bottom-dock">
      <div class="dock-group dock-actions" id="sol-eylemler"></div>
      <div class="dock-group dock-bag-cluster">
        <button class="page-switch-btn" id="btn-dock-mod" title="Beceri / Kemer (Tab)">
          <span class="page-quad active" id="tab-beceri">BECERİ</span>
          <span class="page-quad kemer" id="tab-kemer">KEMER</span>
        </button>
        <button class="q-btn" id="q0"></button>
        <button class="q-btn" id="q1"></button>
        <button class="q-btn" id="q2"></button>
        <button class="q-btn" id="q3"></button>
        <div class="bag-wrap">
          <button class="yer-esya-btn" id="btn-yer-al" title="Bulunduğun karedeki eşyayı al"></button>
          <button class="bag-btn" id="btn-canta" title="Çanta (I)">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span class="bag-cnt" id="canta-sayi">0</span>
          </button>
        </div>
      </div>
    </div>

    <!-- SÜRÜKLE-BIRAK HAYALETİ -->
    <div id="surukle-hayalet"></div>

    <!-- ÇANTA MODALI -->
    <div class="overlay" id="ov-canta">
      <div class="rpg-sheet">
        <div class="sheet-head">
          <div><h2 id="canta-baslik">ÇANTA</h2><div class="sub-line" id="canta-alt"></div></div>
          <button class="close-x" data-kapat="ov-canta">✕</button>
        </div>
        <div class="kaynak-serit" id="kaynak-serit"></div>
        <div class="bag-hero-row">
          <div class="bag-col">
            <div class="slot" id="eq-silah" data-yuva="silah"></div>
            <div class="slot" id="eq-yanel" data-yuva="yanel"></div>
          </div>
          <div class="bag-hero-stage"><canvas id="cantaHeroCanvas" width="80" height="80"></canvas></div>
          <div class="bag-col">
            <div class="slot" id="eq-baslik" data-yuva="baslik"></div>
            <div class="slot" id="eq-zirh" data-yuva="zirh"></div>
          </div>
        </div>
        <div class="inv-grid" id="canta-izgara"></div>
      </div>
    </div>

    <!-- EŞYA DETAY POP-UP -->
    <div class="overlay popup-layer" id="ov-esya">
      <div class="rpg-sheet" style="max-width:312px" id="esya-detay-icerik"></div>
    </div>

    <!-- 2-SEKMELİ KARAKTER & YETENEK MODALI -->
    <div class="overlay" id="ov-yetenek">
      <div class="rpg-sheet">
        <div class="sheet-head">
          <div><h2 id="kar-baslik">KARAKTER</h2><div class="sub-line" id="yet-alt"></div></div>
          <button class="close-x" data-kapat="ov-yetenek">✕</button>
        </div>
        <div class="sekme-bar" id="kar-sekme-bar"></div>
        <div id="yet-icerik" style="display:flex;flex-direction:column;gap:7px"></div>
      </div>
    </div>

    <!-- NİTELİK / STAT AÇIKLAMA POP-UP -->
    <div class="overlay popup-layer" id="ov-ipucu">
      <div class="rpg-sheet" style="max-width:296px" id="stat-ipucu-icerik"></div>
    </div>

    <!-- KAT HARİTASI MODALI -->
    <div class="overlay" id="ov-harita">
      <div class="rpg-sheet" style="max-width:320px">
        <div class="sheet-head">
          <div><h2 id="harita-baslik">KAT HARİTASI</h2><div class="sub-line">Keşfedilen bir kareye dokunarak oraya yürü</div></div>
          <button class="close-x" data-kapat="ov-harita">✕</button>
        </div>
        <canvas id="mini-harita" class="mini-harita" width="272" height="272"></canvas>
        <div class="harita-legend" id="harita-legend"></div>
      </div>
    </div>

    <!-- MERDİVEN ONAYI MODALI -->
    <div class="overlay" id="ov-merdiven">
      <div class="rpg-sheet" style="max-width:310px" id="merdiven-icerik"></div>
    </div>

    <!-- CANAVAR BİLGİ KARTI -->
    <div class="overlay bottom-sheet" id="ov-bilgi">
      <div class="rpg-sheet" style="max-width:356px" id="bilgi-icerik"></div>
    </div>

    <!-- MENÜ MODALI -->
    <div class="overlay" id="ov-menu">
      <div class="rpg-sheet" style="max-width:296px">
        <div class="sheet-head"><h2>MENÜ</h2><button class="close-x" data-kapat="ov-menu">✕</button></div>
        <button class="ibtn gold" id="m-ses">Ses: Açık</button>
        <button class="ibtn" id="m-az">Hareketi Azalt: Kapalı</button>
        <button class="ibtn" id="m-durul">Durulana Kadar Bekle</button>
        <button class="ibtn" id="m-profil">Başarımlar &amp; Geçmiş</button>
        <div id="dev-bolum" style="display:none;flex-direction:column;gap:7px;padding-top:6px;border-top:1px dashed #485269"></div>
        <button class="ibtn gold" id="m-hizli-yeni">Aynı Sınıfla Hızlı Başlat</button>
        <button class="ibtn danger" id="m-menu-don">Ana Menüye Dön (Sınıf Seç)</button>
      </div>
    </div>

    <!-- BAŞARIMLAR & KOŞU GEÇMİŞİ MODALI (AŞAMA 6) -->
    <div class="overlay" id="ov-profil">
      <div class="rpg-sheet" style="max-width:332px" id="profil-icerik"></div>
    </div>

    <!-- TÜCCAR DÜKKANI MODALI -->
    <div class="overlay" id="ov-dukkan">
      <div class="rpg-sheet" style="max-width:326px" id="dukkan-icerik"></div>
    </div>

    <!-- SİMYA KAZANI MODALI -->
    <div class="overlay" id="ov-kazan">
      <div class="rpg-sheet" style="max-width:320px" id="kazan-icerik"></div>
    </div>

    <!-- BÖLGE YADİGÂRI SEÇİM MODALI -->
    <div class="overlay popup-layer" id="ov-yadigar">
      <div class="rpg-sheet" style="max-width:326px" id="yadigar-icerik"></div>
    </div>

    <!-- ÖLÜM / ZAFER MODALI -->
    <div class="overlay popup-layer" id="ov-son">
      <div class="rpg-sheet" id="son-icerik" style="max-width:324px;text-align:center"></div>
    </div>

    <!-- ANA EKRAN (SABİT DÜZENLİ 6 SINIF SEÇİMİ + GÖRSEL İKONLAR) -->
    <div class="ana-kapak show" id="ana-ekran">
      <div class="ana-logo">DUNGEONIER</div>
      <div class="ana-alt">5 Bölge · 20 Kat · 6 Sınıf · Her tur karar, her vuruş sayıyla ölçülü.</div>
      <div class="ana-hero-kutu">
        <div class="ana-barlar" id="ana-barlar"></div>
        <div class="bag-hero-stage" style="width:94px;height:94px"><canvas id="anaHeroCanvas" width="80" height="80"></canvas></div>
        <div class="ana-stat-serit" id="ana-stat-serit"></div>
      </div>
      <div class="sinif-izgara" id="sinif-izgara"></div>
      <div class="koken-bar" id="koken-bar"></div>
      <div class="sinif-ozet" id="sinif-ozet"></div>
      <div class="ana-tuslar">
        <button class="ibtn gold" id="ana-devam" style="display:none">Devam Et</button>
        <button class="ibtn primary" id="ana-yeni">Zindana İn (Cengâver)</button>
        <button class="ibtn" id="ana-profil" style="padding:6px 10px;font-size:11px">Başarımlar &amp; Koşu Geçmişi</button>
      </div>
      <div class="sub-line">PC: Tıkla/WASD · Shift: Hamle · 1-4: Beceri/Kemer · Tab: Sekme · Karaktere Dokun: Bekle</div>
    </div>

    <!-- KAT GEÇİŞ FADE PERDESİ -->
    <div id="kat-gecis">
      <div class="kat-gecis-baslik" id="kat-gecis-baslik"></div>
      <div class="kat-gecis-alt" id="kat-gecis-alt"></div>
    </div>
  </div>
</div>
`;

let seciliSinifId = 'cengaver';
let seciliKokenId = 'insan';
let durum: OyunDurumu = yeniKosu(Math.floor(Date.now() % 100000), seciliSinifId, seciliKokenId);
let dockMod: 'beceri' | 'kemer' = 'beceri';
let karSekme: 'stat' | 'yet' = 'stat';
let seciliDalId = 'ilk';
let acikYetenekId: string | null = null;
let hamleModu = false;
let shiftBasili = false;
type NisanHedefDurum =
  | { tur: 'esya'; uid: number; veriId: string; ad: string; otoX: number; otoY: number; otoAd: string; yaricap: number; renk: number }
  | { tur: 'beceri'; yetenekId: string; ad: string; otoX: number; otoY: number; otoAd: string; yaricap: number; renk: number };
let nisanModu: NisanHedefDurum | null = null;
let yuruyusKuyruk: [number, number][] = [];
let yuruyusZamanlayici = 0;

function nisanIptal(): void {
  if (!nisanModu) return;
  nisanModu = null;
  cizici.nisanAyarla(null);
  document.getElementById('btn-nisan-iptal')!.classList.remove('show');
  arayuzGuncelle();
}

function otomatikHedefBul(menzil: number): { x: number; y: number; ad: string } {
  const o = durum.oyuncu;
  let enYakin: CanavarOrnek | null = null;
  let enAz = Infinity;
  for (const c of durum.canavarlar) {
    if (c.can <= 0 || !gorunuyorMu(durum.harita, c.x, c.y)) continue;
    const d = mesafeChebyshev(o.x, o.y, c.x, c.y);
    if (d <= menzil && d < enAz) {
      enAz = d;
      enYakin = c;
    }
  }
  if (enYakin) return { x: enYakin.x, y: enYakin.y, ad: enYakin.ad };
  // Görünür düşman yoksa en yakın patlamamış fıçıyı veya önündeki kareyi göster
  const fici = durum.ficilar.find((f) => !f.patladi && gorunuyorMu(durum.harita, f.x, f.y) && mesafeChebyshev(o.x, o.y, f.x, f.y) <= menzil);
  if (fici) return { x: fici.x, y: fici.y, ad: 'Barut Fıçısı' };
  return { x: o.x + 1, y: o.y, ad: 'Seçili Kare' };
}

function firlatilabilirEsyaMi(veriId: string): boolean {
  return ['firlatma_bicagi', 'ates_i', 'buz_i', 'gaz_i', 'ag'].includes(veriId);
}

function hedefliBeceriMi(yetenekId: string): boolean {
  return [
    'ates_topu',
    'buz_oku',
    'zincir_yildirim',
    'delici_ok',
    'bacak_atisi',
    'ok_yagmuru',
    'golge_adimi',
    'kemik_mizrak',
    'can_emme',
    'hucum',
    'zehir_bulutu',
    'tuzak_kur',
    'kukla_ustasi',
    'yoldas_cagir',
    'saldir',
    'alev_duvari',
    'meteor',
    'simsek_adimi',
    'iskelet_kaldir',
    'kemik_golem',
    'kemik_hapis',
    'ceset_patlat',
    'zayiflatma',
    'ecel',
    'patlama_runu',
    'tas_duvar',
  ].includes(yetenekId);
}

function nisanBaslatVeyaAtEsya(e: EsyaOrnek): void {
  if (!firlatilabilirEsyaMi(e.veriId)) {
    nisanIptal();
    eylemUygula({ tur: 'esya_kullan', uid: e.uid });
    return;
  }
  // Aynı eşyaya 2. kez basılınca otomatik seçili hedefe anında fırlat (spamlanabilir!)
  if (nisanModu && nisanModu.tur === 'esya' && nisanModu.uid === e.uid) {
    const { otoX, otoY } = nisanModu;
    nisanIptal();
    eylemUygula({ tur: 'esya_kullan', uid: e.uid, x: otoX, y: otoY });
    return;
  }
  const oto = otomatikHedefBul(6);
  const yaricap = e.veriId === 'gaz_i' ? 2 : e.veriId === 'ates_i' || e.veriId === 'buz_i' ? 1 : 0;
  const renk = e.veriId === 'ates_i' ? 0xff8b2e : e.veriId === 'buz_i' ? 0x6be4ff : e.veriId === 'gaz_i' ? 0x9de03b : 0xffdf70;
  nisanModu = { tur: 'esya', uid: e.uid, veriId: e.veriId, ad: e.ad, otoX: oto.x, otoY: oto.y, otoAd: oto.ad, yaricap, renk };
  cizici.nisanAyarla({ x: oto.x, y: oto.y, yaricap, renk, mobildeOto: true });
  const btn = document.getElementById('btn-nisan-iptal')!;
  btn.textContent = `İptal Et ( ✕ ) · (${e.ad})`;
  btn.classList.add('show');
  arayuzGuncelle();
}

function nisanBaslatVeyaAtBeceri(yId: string): void {
  const o = durum.oyuncu;
  const yv = yetenekBul(yId);
  if (!yv) return;
  // CD veya Öz yetersizse nişan göstergesini HİÇ AÇMA — karakterin üstünde net uyarı çıkar!
  const bek = o.beceriBekleme[yId] ?? 0;
  if (bek > 0) {
    ses.cal('dugme', 1);
    cizici.kahramanUyarisi(`Beklemede (${bek} tur)`, 0xffdf70);
    return;
  }
  if (o.oz < (yv.oz ?? 0)) {
    ses.cal('dugme', 1);
    cizici.kahramanUyarisi('Öz Yetersiz!', 0x6be4ff);
    return;
  }
  if (yId === 'iskelet_kaldir' && o.ruh < 1) {
    ses.cal('dugme', 1);
    cizici.kahramanUyarisi('1 Ruh Gerekli!', 0xd89eff);
    return;
  }
  if (yId === 'kemik_golem' && o.ruh < 3) {
    ses.cal('dugme', 1);
    cizici.kahramanUyarisi('3 Ruh Gerekli!', 0xd89eff);
    return;
  }
  if (!hedefliBeceriMi(yId)) {
    nisanIptal();
    eylemUygula({ tur: 'beceri', yetenekId: yId });
    return;
  }
  if (nisanModu && nisanModu.tur === 'beceri' && nisanModu.yetenekId === yId) {
    const { otoX, otoY } = nisanModu;
    nisanIptal();
    eylemUygula({ tur: 'beceri', yetenekId: yId, x: otoX, y: otoY });
    return;
  }
  const cagriBec = ['iskelet_kaldir', 'kemik_golem', 'yoldas_cagir', 'kukla_ustasi', 'tuzak_kur', 'patlama_runu', 'simsek_adimi', 'tas_duvar'].includes(yId);
  const oto = cagriBec
    ? { x: Math.min(durum.harita.genislik - 2, o.x + 1), y: o.y, ad: 'Yakın Kare' }
    : otomatikHedefBul(yv.menzil ?? 6);
  const yaricap =
    ['zehir_bulutu', 'ok_yagmuru', 'meteor', 'ceset_patlat', 'zayiflatma'].includes(yId)
      ? 2
      : ['ates_topu', 'patlama_runu'].includes(yId)
        ? 1
        : 0;
  const renk =
    ['ates_topu', 'alev_duvari', 'meteor', 'patlama_runu'].includes(yId)
      ? 0xff8b2e
      : ['buz_oku', 'simsek_adimi'].includes(yId)
        ? 0x6be4ff
        : ['zehir_bulutu'].includes(yId)
          ? 0x9de03b
          : ['iskelet_kaldir', 'kemik_golem', 'kemik_hapis', 'zayiflatma', 'ecel', 'can_emme'].includes(yId)
            ? 0xd89eff
            : 0xffdf70;
  nisanModu = { tur: 'beceri', yetenekId: yId, ad: yv.ad, otoX: oto.x, otoY: oto.y, otoAd: oto.ad, yaricap, renk };
  cizici.nisanAyarla({ x: oto.x, y: oto.y, yaricap, renk, mobildeOto: true });
  const btn = document.getElementById('btn-nisan-iptal')!;
  btn.textContent = `İptal Et ( ✕ ) · (${yv.ad})`;
  btn.classList.add('show');
  arayuzGuncelle();
}

// YÜZER İPUCU BALONU (PC hover + Mobil 360ms basılı tutma)
const ipucuEl = document.getElementById('ipucu-balon')!;
const ipucuBaslikEl = document.getElementById('ipucu-baslik')!;
const ipucuMetinEl = document.getElementById('ipucu-metin')!;
let ipucuKapatTimer = 0;

function ipucuGoster(hedef: HTMLElement, baslik: string, metin: string): void {
  window.clearTimeout(ipucuKapatTimer);
  const appRect = document.getElementById('app')!.getBoundingClientRect();
  const r = hedef.getBoundingClientRect();
  ipucuBaslikEl.textContent = baslik;
  ipucuMetinEl.textContent = metin;
  ipucuEl.classList.add('show');
  const bw = ipucuEl.offsetWidth || 220;
  const bh = ipucuEl.offsetHeight || 60;
  let sol = r.left - appRect.left + r.width / 2 - bw / 2;
  sol = Math.max(8, Math.min(appRect.width - bw - 8, sol));
  let ust = r.top - appRect.top - bh - 8;
  if (ust < 8) ust = r.bottom - appRect.top + 8;
  ipucuEl.style.left = `${sol}px`;
  ipucuEl.style.top = `${ust}px`;
}

function ipucuGizle(): void {
  ipucuEl.classList.remove('show');
}

function ipucuBagla(el: HTMLElement, baslik: string, metin: string): void {
  let uzunTimer = 0;
  let uzunGosterildi = false;
  el.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') ipucuGoster(el, baslik, metin);
  });
  el.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') ipucuGizle();
  });
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    uzunGosterildi = false;
    window.clearTimeout(uzunTimer);
    uzunTimer = window.setTimeout(() => {
      uzunGosterildi = true;
      ipucuGoster(el, baslik, metin);
    }, 360);
  });
  const temizle = () => {
    window.clearTimeout(uzunTimer);
    if (uzunGosterildi) {
      ipucuKapatTimer = window.setTimeout(ipucuGizle, 2200);
    }
  };
  el.addEventListener('pointerup', temizle);
  el.addEventListener('pointercancel', temizle);
  el.addEventListener(
    'click',
    (e) => {
      if (uzunGosterildi) {
        uzunGosterildi = false;
        e.stopImmediatePropagation();
        e.preventDefault();
      } else {
        ipucuGizle();
      }
    },
    true
  );
}

const cizici = new HaritaCizici(
  (gx, gy) => haritaKareTiklandi(gx, gy),
  (c) => canavarBilgiAc(c),
  (fps) => {
    document.getElementById('fps')!.textContent = `${fps} FPS`;
  }
);

function eylemUygula(eylem: OyuncuEylem): boolean {
  const sonuc = uygula(durum, eylem);
  if (!sonuc.ok) {
    if (sonuc.hata) {
      // Aynı hata mesajını üst üste günlükte spamlama
      const son = durum.gunluk[durum.gunluk.length - 1];
      if (!son || son.metin !== sonuc.hata) {
        durum.gunluk.push({ metin: sonuc.hata, ton: 'warn' });
        if (durum.gunluk.length > 40) durum.gunluk.shift();
      }
      arayuzGuncelle();
    }
    return false;
  }
  durum = sonuc.durum;
  // Başarım kontrolleri (Aşama 6)
  if (durum.kat >= 5 && basarimAc('kat5')) durum.gunluk.push({ metin: '🏆 Başarım Açıldı: İlk İnişler (5. Kat)!', ton: 'good' });
  if (durum.kat >= 8 && basarimAc('kat8')) durum.gunluk.push({ metin: '🏆 Başarım Açıldı: Yarı Yol (8. Kat)!', ton: 'good' });
  if (durum.kat >= 9 && basarimAc('boss2')) durum.gunluk.push({ metin: '🏆 Başarım Açıldı: 2. Bölge Bossu Yenildi!', ton: 'good' });
  if (durum.kat >= 13 && basarimAc('boss3')) durum.gunluk.push({ metin: '🏆 Başarım Açıldı: Demirin Sonu!', ton: 'good' });
  if (durum.sonuc === 'zafer') basarimAc('zafer');

  if (durum.sonuc === 'devam') kosuKaydet(durum);
  else {
    kosuSil();
    kosuGecmiseEkle({
      tarih: new Date().toLocaleDateString('tr-TR'),
      sinifAd: durum.oyuncu.ad,
      kokenAd: kokenBul(durum.oyuncu.kokenId)?.ad ?? 'İnsan',
      kat: durum.kat,
      puan: durum.puan,
      sonuc: durum.sonuc,
      tur: durum.tur,
    });
  }

  cizici.durumEsitle(durum, sonuc.olaylar);
  arayuzGuncelle();
  if (durum.sonuc !== 'devam') {
    yuruyusDurdur();
    sonEkranGoster();
  } else if ((durum.oyuncu.bekleyenYadigarSecimi?.length ?? 0) > 0) {
    yadigarModalAc();
  }
  return true;
}

function yuruyusDurdur(): void {
  yuruyusKuyruk = [];
  window.clearInterval(yuruyusZamanlayici);
  yuruyusZamanlayici = 0;
}

function guvenliEngelMi(x: number, y: number, haricCanavarId = -1): boolean {
  const h = durum.harita;
  if (durum.canavarlar.some((c) => c.can > 0 && c.id !== haricCanavarId && c.x === x && c.y === y)) return true;
  if (durum.ficilar.some((f) => !f.patladi && f.x === x && f.y === y)) return true;
  const k = kareAl(h, x, y);
  if (k === 'tuzak_ok' && h.goruluyor[y * h.genislik + x] > 0) return true;
  if (durum.zeminEfektleri?.some((z) => z.x === x && z.y === y && (z.tur === 'zehir' || z.tur === 'alev'))) return true;
  return false;
}

function guvenliYolBul(hedefX: number, hedefY: number, haricCanavarId = -1): [number, number][] {
  const o = durum.oyuncu;
  // Hedef karenin kendisi fıçı/tuzak/tehlike ise otomatik yürüme o kareye basmasın
  if (haricCanavarId < 0 && guvenliEngelMi(hedefX, hedefY)) return [];
  return yolBul(durum.harita, o.x, o.y, hedefX, hedefY, (x, y) => guvenliEngelMi(x, y, haricCanavarId));
}

function yuruyusBaslat(yol: [number, number][]): void {
  yuruyusDurdur();
  if (!yol.length) return;
  yuruyusKuyruk = [...yol];
  const adimAt = () => {
    if (!yuruyusKuyruk.length || durum.sonuc !== 'devam') {
      yuruyusDurdur();
      return;
    }
    const [nx, ny] = yuruyusKuyruk.shift()!;
    // Adım atmadan hemen önce hedef karede fıçı, görünür tuzak veya zararlı zemin varsa dur!
    if (guvenliEngelMi(nx, ny)) {
      yuruyusDurdur();
      return;
    }
    const oncekiCan = durum.oyuncu.can;
    const oncekiGorunen = durum.canavarlar.filter((c) => c.can > 0 && gorunuyorMu(durum.harita, c.x, c.y)).length;
    const ok = eylemUygula({ tur: 'yuru', x: nx, y: ny });
    const yeniGorunen = durum.canavarlar.filter((c) => c.can > 0 && gorunuyorMu(durum.harita, c.x, c.y)).length;
    if (!ok || durum.oyuncu.can < oncekiCan || yeniGorunen > oncekiGorunen) {
      yuruyusDurdur();
    }
  };
  adimAt();
  if (yuruyusKuyruk.length > 0) {
    yuruyusZamanlayici = window.setInterval(adimAt, 130);
  }
}

function haritaKareTiklandi(gx: number, gy: number): void {
  if (durum.sonuc !== 'devam') return;
  ipucuGizle();
  yuruyusDurdur();
  const o = durum.oyuncu;

  if (nisanModu) {
    const n = nisanModu;
    nisanIptal();
    if (n.tur === 'esya') eylemUygula({ tur: 'esya_kullan', uid: n.uid, x: gx, y: gy });
    else eylemUygula({ tur: 'beceri', yetenekId: n.yetenekId, x: gx, y: gy });
    return;
  }

  if (hamleModu || shiftBasili) {
    if (!shiftBasili) {
      hamleModu = false;
      cizici.hamleModuAyarla(false);
      document.getElementById('btn-hamle-iptal')!.classList.remove('show');
    }
    eylemUygula({ tur: 'hamle', x: gx, y: gy });
    return;
  }

  // Tüccar veya Simya Kazanı etkileşimi (bitişiğindeysen aç; uzaktaysan yanına güvenli yürü!)
  const basilanTur = kareAl(durum.harita, gx, gy);
  if (basilanTur === 'tuccar' || basilanTur === 'kazan') {
    if (mesafeChebyshev(o.x, o.y, gx, gy) <= 1) {
      if (basilanTur === 'tuccar') dukkanModalAc();
      else kazanModalAc();
    } else {
      const komsu = [[1, 0], [-1, 0], [0, 1], [0, -1]]
        .map(([dx, dy]) => [gx + dx, gy + dy] as [number, number])
        .find(([nx, ny]) => !guvenliEngelMi(nx, ny) && kareAl(durum.harita, nx, ny) !== 'duvar');
      if (komsu) {
        const yol = guvenliYolBul(komsu[0], komsu[1]);
        if (yol.length > 0) yuruyusBaslat(yol);
      }
    }
    return;
  }

  // Barut fıçısına doğrudan tıklama: menzildeyse (Asa 5, Yay 6, yakın 1) doğrudan saldırıp patlat!
  const tiklananFici = durum.ficilar.find((f) => !f.patladi && f.x === gx && f.y === gy && gorunuyorMu(durum.harita, gx, gy));
  if (tiklananFici) {
    const s = oyuncuSayilari(durum);
    if (mesafeChebyshev(o.x, o.y, gx, gy) <= s.silahMenzil) {
      eylemUygula({ tur: 'fici_vur', ficiId: tiklananFici.id });
    } else {
      const yol = yolBul(durum.harita, o.x, o.y, gx, gy, (x, y) => guvenliEngelMi(x, y));
      if (yol.length > 1) eylemUygula({ tur: 'yuru', x: yol[0][0], y: yol[0][1] });
    }
    return;
  }

  if (gx === o.x && gy === o.y) {
    const bossCanli = durum.kat % 4 === 0 && durum.canavarlar.some((c) => c.can > 0 && c.bossMu);
    if (gx === durum.harita.merdivenX && gy === durum.harita.merdivenY && durum.kat < 20 && !bossCanli) {
      merdivenModalAc();
    } else {
      ses.cal('adim', 1);
      eylemUygula({ tur: 'bekle' });
    }
    return;
  }

  if (mesafeChebyshev(o.x, o.y, gx, gy) === 1 && kareAl(durum.harita, gx, gy) === 'tuzak_ok') {
    eylemUygula({ tur: 'tuzak_sok', x: gx, y: gy });
    return;
  }

  const hedef = durum.canavarlar.find((c) => c.can > 0 && c.x === gx && c.y === gy && gorunuyorMu(durum.harita, gx, gy));
  if (hedef) {
    const s = oyuncuSayilari(durum);
    if (mesafeChebyshev(o.x, o.y, gx, gy) <= s.silahMenzil) {
      eylemUygula({ tur: 'vur', canavarId: hedef.id });
    } else {
      const yol = guvenliYolBul(gx, gy, hedef.id);
      if (yol.length > 0) eylemUygula({ tur: 'yuru', x: yol[0][0], y: yol[0][1] });
    }
    return;
  }

  if (mesafeChebyshev(o.x, o.y, gx, gy) === 1) {
    eylemUygula({ tur: 'yuru', x: gx, y: gy });
    return;
  }

  // Uzak kareye yürürken fıçılar, bilinen tuzaklar ve zehir/alev alanlarının etrafından dolaş!
  const yol = guvenliYolBul(gx, gy);
  if (yol.length > 0) {
    const gorunenDusmanVar = durum.canavarlar.some((c) => c.can > 0 && gorunuyorMu(durum.harita, c.x, c.y));
    if (gorunenDusmanVar) eylemUygula({ tur: 'yuru', x: yol[0][0], y: yol[0][1] });
    else yuruyusBaslat(yol);
  }
}

interface PortreKatmanlar {
  sirt: HTMLImageElement;
  beden: HTMLCanvasElement;
  kalkan: HTMLImageElement;
  kafa: HTMLImageElement;
  silahImg: HTMLImageElement | null;
  kol: HTMLCanvasElement;
  baslikImg: HTMLImageElement | null;
  baslikGorunus: string | null;
  yanelVar: boolean;
}
const portreOnbellek = new Map<string, PortreKatmanlar>();
let portreNefesFaz = 0;

function portreKareCiz(cv: HTMLCanvasElement, k: PortreKatmanlar, nefes: number): void {
  const g = cv.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, 80, 80);
  // Canlı nefes alma hareketi: göğüs/kafa/silah hafif yükselip iner, pelerin yumuşak sallanır
  const dy = nefes; // 0 veya -1.2 px
  const pelerinDx = nefes < -0.4 ? -1 : 0;
  g.drawImage(k.sirt, 9 + pelerinDx, 30 + dy * 0.5);
  g.drawImage(k.beden, 0, 0, 80, 80, 0, dy * 0.5, 80, 80 - dy * 0.5);
  if (k.yanelVar) g.drawImage(k.kalkan, 44, 37 + dy, 22, 22);
  if (k.baslikGorunus !== 'tam') g.drawImage(k.kafa, 27, 14 + dy);
  if (k.baslikImg) {
    const by = k.baslikGorunus === 'tam' ? 14 : k.baslikGorunus === 'tac' ? 6 : 8;
    g.drawImage(k.baslikImg, 27, by + dy, 28, 28);
  }
  if (k.silahImg) g.drawImage(k.silahImg, 32, 28 + dy * 1.15, 30, 30);
  g.drawImage(k.kol, 0, 0, 80, 80, 0, dy * 0.85, 80, 80);
}

async function portreCizTek(
  cvId: string,
  sinif: string,
  zirhTur: ZirhGorunumTur,
  silahVeriId: string | null,
  yanelVar: boolean,
  baslikVeriId: string | null
): Promise<void> {
  const cv = document.getElementById(cvId) as HTMLCanvasElement | null;
  if (!cv) return;
  const yukle = (src: string) =>
    new Promise<HTMLImageElement>((ok) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.src = src;
    });
  const baslikGorunus = baslikVeriId ? baslikBul(baslikVeriId)?.kademe.gorunus ?? 'ust' : null;
  const [sirt, bedenImg, kalkan, kafa, silahImg, kolImg, baslikImg] = await Promise.all([
    yukle(OYUN_GORSEL.sirt[sinif] ?? OYUN_GORSEL.sirt.cengaver),
    yukle(OYUN_GORSEL.bedenAgir3),
    yukle(OYUN_GORSEL.kalkan),
    yukle(OYUN_GORSEL.kafa[sinif] ?? OYUN_GORSEL.kafa.cengaver),
    silahVeriId ? yukle(esyaSimgeYolu(silahVeriId)) : Promise.resolve(null),
    yukle(OYUN_GORSEL.bedenAgir3Kol),
    baslikVeriId ? yukle(pikselBaslik(baslikVeriId)) : Promise.resolve(null),
  ]);
  const kat: PortreKatmanlar = {
    sirt,
    beden: zirhKatmanUret(bedenImg, zirhTur),
    kalkan,
    kafa,
    silahImg,
    kol: zirhKatmanUret(kolImg, zirhTur),
    baslikImg,
    baslikGorunus,
    yanelVar,
  };
  portreOnbellek.set(cvId, kat);
  portreKareCiz(cv, kat, 0);
}

// Çanta ve Ana Ekran avatarlarını canlı nefes alıp verir şekilde oynat
window.setInterval(() => {
  portreNefesFaz += 0.28;
  const nefes = Math.sin(portreNefesFaz) > 0.15 ? -1.4 : 0;
  if (document.getElementById('ov-canta')?.classList.contains('show')) {
    const cv = document.getElementById('cantaHeroCanvas') as HTMLCanvasElement | null;
    const kat = portreOnbellek.get('cantaHeroCanvas');
    if (cv && kat) portreKareCiz(cv, kat, nefes);
  }
  if (document.getElementById('ana-ekran')?.classList.contains('show')) {
    const cv = document.getElementById('anaHeroCanvas') as HTMLCanvasElement | null;
    const kat = portreOnbellek.get('anaHeroCanvas');
    if (cv && kat) portreKareCiz(cv, kat, nefes);
  }
}, 140);

async function portreleriCiz(): Promise<void> {
  const o = durum.oyuncu;
  const zAile = o.ekipman.zirh ? zirhBul(o.ekipman.zirh.veriId)?.aile.id : undefined;
  const zTur: ZirhGorunumTur = zAile === 'agir' || zAile === 'orta' || zAile === 'hafif' || zAile === 'cuppe' ? zAile : 'yok';
  await Promise.all([
    portreCizTek('hudHeroCanvas', o.sinifId, zTur, o.ekipman.silah?.veriId ?? null, Boolean(o.ekipman.yanel), o.ekipman.baslik?.veriId ?? null),
    portreCizTek('cantaHeroCanvas', o.sinifId, zTur, o.ekipman.silah?.veriId ?? null, Boolean(o.ekipman.yanel), o.ekipman.baslik?.veriId ?? null),
  ]);
}

function sinifSecimCiz(): void {
  const izg = document.getElementById('sinif-izgara');
  const oz = document.getElementById('sinif-ozet');
  const btn = document.getElementById('ana-yeni');
  const barlar = document.getElementById('ana-barlar');
  const statSerit = document.getElementById('ana-stat-serit');
  if (!izg || !oz || !btn || !barlar || !statSerit) return;

  const sinifIkon = (sId: string) => {
    const sf = VERI.siniflar.find((x) => x.id === sId);
    const ilkSilah = sf?.baslangic.find((b) => silahBul(b.esya))?.esya ?? 'kilic_1';
    return esyaSimgeYolu(ilkSilah);
  };

  izg.innerHTML = VERI.siniflar
    .map(
      (sf) => `
      <button class="sinif-btn${sf.id === seciliSinifId ? ' secili' : ''}" data-sinif="${sf.id}">
        <img src="${sinifIkon(sf.id)}" alt="">
        <span>${sf.ad}</span>
      </button>
    `
    )
    .join('');
  izg.querySelectorAll<HTMLButtonElement>('[data-sinif]').forEach((b) => {
    b.onclick = () => {
      seciliSinifId = b.dataset.sinif!;
      ses.cal('dugme', 1);
      sinifSecimCiz();
    };
  });

  const kokenBar = document.getElementById('koken-bar');
  if (kokenBar) {
    kokenBar.innerHTML = VERI.kokenler
      .map((k) => `<button class="koken-btn${k.id === seciliKokenId ? ' secili' : ''}" data-koken="${k.id}">${k.ad}</button>`)
      .join('');
    kokenBar.querySelectorAll<HTMLButtonElement>('[data-koken]').forEach((b) => {
      b.onclick = () => {
        seciliKokenId = b.dataset.koken!;
        ses.cal('dugme', 1);
        sinifSecimCiz();
      };
    });
  }

  const sf = VERI.siniflar.find((x) => x.id === seciliSinifId) ?? VERI.siniflar[0];
  const kk = kokenBul(seciliKokenId) ?? VERI.kokenler[0];
  const gCan = Math.floor(sf.can * (kk.id === 'ork' ? 1.1 : kk.id === 'elf' ? 0.9 : 1));
  const gOz = Math.max(1, sf.oz + (kk.id === 'cin' ? 5 : kk.id === 'ork' ? -3 : 0));
  const canOran = Math.min(100, Math.round((gCan / 40) * 100));
  const ozOran = Math.min(100, Math.round((gOz / 21) * 100));
  barlar.innerHTML = `
    <div class="ana-bar can"><i style="width:${canOran}%"></i><span>${gCan} Can</span></div>
    <div class="ana-bar oz"><i style="width:${ozOran}%"></i><span>${gOz} Öz</span></div>
  `;

  const nitEtiket: Record<string, string> = { KUV: 'Kuvvet', CEV: 'Çeviklik', ZIH: 'Zihin' };
  const gNit = {
    KUV: Math.max(1, sf.nitelik.KUV - (kk.id === 'cin' ? 2 : 0)),
    CEV: sf.nitelik.CEV,
    ZIH: sf.nitelik.ZIH,
  };
  statSerit.innerHTML = (['KUV', 'CEV', 'ZIH'] as const)
    .map(
      (k) => `<span class="ana-stat-cip${sf.anaNitelik === k ? ' ana' : ''}" title="${sf.anaNitelik === k ? 'Ana Nitelik' : nitEtiket[k]}">${k === 'CEV' ? 'ÇEV' : k === 'ZIH' ? 'ZİH' : 'KUV'} ${gNit[k]}${sf.anaNitelik === k ? ' ★' : ''}</span>`
    )
    .join('');

  let pasifAcik = sf.dogustan.aciklama;
  for (const [k, v] of Object.entries(sf.dogustan.d as Record<string, number>)) {
    pasifAcik = pasifAcik.replace(`{${k}}`, String(v));
  }
  let kokenAcik = kk.aciklama;
  for (const [k, v] of Object.entries(kk.d as Record<string, number>)) {
    kokenAcik = kokenAcik.replace(`{${k}}`, String(v));
  }
  oz.innerHTML = `<div><strong style="color:var(--parchment)">${sf.ad} (${sf.dogustan.ad}):</strong> ${pasifAcik}</div><div style="color:#9eb6e0;font-size:9.5px;margin-top:2px"><strong>${kk.ad}:</strong> ${kokenAcik}</div>`;
  btn.textContent = `Zindana İn (${kk.ad} ${sf.ad})`;

  const basSilah = sf.baslangic.find((b) => silahBul(b.esya))?.esya ?? 'kilic_1';
  const basYanel = sf.baslangic.some((b) => yanelBul(b.esya));
  const basZirhId = sf.baslangic.find((b) => zirhBul(b.esya))?.esya;
  const zAile = basZirhId ? zirhBul(basZirhId)?.aile.id : undefined;
  const zTur: ZirhGorunumTur = zAile === 'agir' || zAile === 'orta' || zAile === 'hafif' || zAile === 'cuppe' ? zAile : 'yok';
  void portreCizTek('anaHeroCanvas', sf.id, zTur, basSilah, basYanel, null);
}

function yetenekIkonu(id: string): string {
  switch (id) {
    case 'iskelet_kaldir':
      return pikselCagri('iskelet');
    case 'kemik_golem':
      return pikselCagri('golem');
    case 'yoldas_cagir':
    case 'saldir':
      return pikselCagri('kurt');
    case 'kukla_ustasi':
      return pikselCagri('kukla');
    case 'tuzak_kur':
      return pikselOyuncuTuzak('tuzak');
    case 'patlama_runu':
      return pikselOyuncuTuzak('run');
    case 'kalkan_darbesi': return OYUN_GORSEL.sShields;
    case 'demir_durus': return OYUN_GORSEL.sArmor;
    case 'karsilik':
    case 'savurus': return OYUN_GORSEL.kilic;
    case 'sarsilmaz': return OYUN_GORSEL.sEarth;
    case 'yasayan_kale':
    case 'kutsal_kalkan': return OYUN_GORSEL.kalkan;
    case 'golge_adimi':
    case 'kan_akitan':
    case 'nisanci': return OYUN_GORSEL.bicak;
    case 'zehirli_agiz':
    case 'zehir_bulutu': return OYUN_GORSEL.iksir2;
    case 'delici_ok':
    case 'geri_sicrayis':
    case 'bacak_atisi': return OYUN_GORSEL.yay;
    case 'ates_topu':
    case 'meteor': return OYUN_GORSEL.sFire;
    case 'buz_oku':
    case 'buz_zirhi':
    case 'derin_oz': return OYUN_GORSEL.iksir3;
    case 'zincir_yildirim':
    case 'element_damgasi':
    case 'isik_darbesi': return OYUN_GORSEL.sInvoc;
    case 'kemik_mizrak':
    case 'can_emme': return OYUN_GORSEL.degnek;
    case 'dayanikli': return OYUN_GORSEL.sifa;
    case 'genis_ciger': return OYUN_GORSEL.sInvoc;
    default: return OYUN_GORSEL.sEarth;
  }
}

// {a} ve {b} yer tutucularını gerçek sayılarla değiştirir — ham {a}/{b} ASLA gösterilmez!
function yetenekAciklamaDoldur(y: YetenekVeri, sev: number): string {
  const gosterSev = Math.max(1, sev);
  return y.aciklama.replace(/\{([a-z])\}/g, (_m, k: string) => {
    const raw = (y.d as Record<string, number | number[]> | undefined)?.[k];
    if (raw === undefined) return '';
    if (!Array.isArray(raw)) return String(raw);
    const cur = raw[Math.min(raw.length - 1, gosterSev - 1)];
    if (sev > 0 && sev < y.enCokSeviye) {
      const nxt = raw[Math.min(raw.length - 1, sev)];
      return `${cur}→${nxt}`;
    }
    return String(cur);
  });
}

function yetenekKisaOzet(y: YetenekVeri, sev: number): string {
  const tam = yetenekAciklamaDoldur(y, sev);
  const ilkCumle = tam.split('.')[0];
  return ilkCumle.length > 54 ? `${ilkCumle.slice(0, 52)}…` : ilkCumle;
}

function tuketimAciklamaDoldur(veriId: string): string {
  const tB = tuketimBul(veriId);
  if (!tB) return '';
  let metin = tB.aciklama;
  if (tB.d) {
    for (const [k, v] of Object.entries(tB.d as Record<string, number>)) {
      metin = metin.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  // Oyuncu için net durum açıklamaları (ham terim bırakma!)
  if (veriId === 'ag') {
    return 'Hedefi 5 tur Kök yapar (yerine sabitler, hareket edemez; ancak yanındaki hedeflere vurmaya devam edebilir).';
  }
  if (veriId === 'duman_topu') {
    return 'Etrafına duman yayar ve seni 3 tur görünmez kılar; sonraki saldırın sürpriz vuruş sayılır.';
  }
  if (veriId === 'ates_i') {
    return 'Fırlatılır: 1 kare yarıçapta ateş hasarı verir, fıçıları patlatır ve düşmanları 4 tur yakar.';
  }
  if (veriId === 'buz_i') {
    return 'Fırlatılır: 1 kare yarıçaptaki düşmanları 2 tur Dondurur (hareket ve saldırı yapamaz, fiziksel darbeyle parçalanır).';
  }
  if (veriId === 'gaz_i') {
    return 'Fırlatılır: 2 kare yarıçapta zehirli buhar yayarak düşmanlara 5 tur Zehir yığını ekler (ateşle patlar).';
  }
  return metin;
}

function iksirSembolHtml(veriId: string): string {
  const sem = iksirKoseSembolu(veriId);
  return sem ? `<span class="iksir-sembol" style="color:${sem.renk}">${sem.sembol}</span>` : '';
}

function arayuzGuncelle(): void {
  const o = durum.oyuncu;
  const s = oyuncuSayilari(durum);
  const canYuzde = Math.round((o.can / o.enCokCan) * 100);
  const kalkYuzde = Math.min(100 - canYuzde, Math.round((o.kalkan / o.enCokCan) * 100));
  (document.getElementById('can-dol') as HTMLElement).style.width = `${canYuzde}%`;
  const kEl = document.getElementById('kalk-dol') as HTMLElement;
  kEl.style.left = `${canYuzde}%`;
  kEl.style.width = `${kalkYuzde}%`;
  document.getElementById('can-yazi')!.textContent = o.kalkan > 0 ? `${o.can} + ${o.kalkan} / ${o.enCokCan}` : `${o.can} / ${o.enCokCan}`;
  (document.getElementById('oz-dol') as HTMLElement).style.width = `${Math.round((o.oz / o.enCokOz) * 100)}%`;
  document.getElementById('oz-yazi')!.textContent = `${o.oz} / ${o.enCokOz} Öz`;
  (document.getElementById('xp-dol') as HTMLElement).style.width = `${Math.min(100, Math.round((o.tp / o.sonrakiTp) * 100))}%`;
  document.getElementById('sev-yazi')!.textContent = String(o.seviye);

  const bekleyenPuan = o.bekleyenNitelikPuani + o.bekleyenYetenekPuani;
  document.getElementById('btn-portre')!.classList.toggle('puan-var', bekleyenPuan > 0);
  const portreNokta = document.getElementById('portre-nokta') as HTMLElement;
  portreNokta.style.display = bekleyenPuan > 0 ? 'flex' : 'none';
  portreNokta.textContent = `+${bekleyenPuan}`;

  const cipler: string[] = [];
  if (o.ofke > 0) cipler.push(`<span class="s-chip ofke">Öfke ${o.ofke}</span>`);
  if (o.sinifId === 'olucagiran') cipler.push(`<span class="s-chip etki">Ruh ${o.ruh}</span>`);
  const cagriSay = (durum.cagrilar ?? []).filter((cg) => cg.can > 0).length;
  if (cagriSay > 0) cipler.push(`<span class="s-chip etki">Çağrı ${cagriSay}</span>`);
  if ((o.hizliTur ?? 0) > 0) cipler.push(`<span class="s-chip etki">Hızlı ${o.hizliTur}</span>`);
  if ((o.firtinaTur ?? 0) > 0) cipler.push(`<span class="s-chip etki">Fırtına ${o.firtinaTur}</span>`);
  if (o.yankiTur > 0) cipler.push(`<span class="s-chip etki">Yankı ${o.yankiTur}</span>`);
  if (o.damgaTur > 0) cipler.push(`<span class="s-chip etki">Damga ${o.damgaTur}</span>`);
  if (o.gorunmezTur > 0) cipler.push(`<span class="s-chip etki">Görünmez ${o.gorunmezTur}</span>`);
  if (o.zehirliAgizKalan > 0) cipler.push(`<span class="s-chip etki">Zehir ×${o.zehirliAgizKalan}</span>`);
  if (o.siperAktif) cipler.push(`<span class="s-chip siper">Siper</span>`);
  if (o.karsilamaAktif) cipler.push(`<span class="s-chip etki">Karşılama</span>`);
  if (o.nisanAktif) cipler.push(`<span class="s-chip etki">Nişan ×2</span>`);
  if (o.karsilikTur > 0) cipler.push(`<span class="s-chip siper">Karşılık ${o.karsilikTur}</span>`);
  document.getElementById('durum-cipler')!.innerHTML = cipler.join('');

  const bolgeAd = VERI.bolgeler.find((b) => b.id === durum.bolgeId)?.ad ?? 'Eski Mahzen';
  const bolgeIciKat = ((durum.kat - 1) % 4) + 1;
  document.getElementById('kat-yazi')!.textContent = `${bolgeAd} · K${durum.kat}`;
  document.getElementById('kat-pips')!.innerHTML = [1, 2, 3, 4]
    .map((k) => `<i class="${k < bolgeIciKat ? 'done' : k === bolgeIciKat ? 'now' : ''}${k === 4 ? ' boss' : ''}"></i>`)
    .join('');

  const bossCanli = durum.kat % 4 === 0 && durum.canavarlar.some((c) => c.can > 0 && c.bossMu);
  const merdUstunde = o.x === durum.harita.merdivenX && o.y === durum.harita.merdivenY && durum.kat < 20 && !bossCanli;
  document.getElementById('btn-merdiven')!.classList.toggle('show', merdUstunde);

  const son = durum.gunluk.slice(-2);
  document.getElementById('gunluk')!.innerHTML = son
    .map((g, i) => `<div class="log-line ${i === 0 && son.length > 1 ? 'old' : g.ton}">${g.metin}</div>`)
    .join('');

  // Sol alt eylemler: Savaş dışı [Bekle | Keşfet], Savaşta 4 taşmasız ikon buton [Bekle | Hamle | Siper | Teknik]
  const sol = document.getElementById('sol-eylemler')!;
  const bekleSvg = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.17a2 2 0 0 0-.59-1.41L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22"/><path d="M7 2v4.17a2 2 0 0 0 .59 1.41L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/></svg>`;
  const hamleSvg = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4l6 8-6 8"/><path d="M4 12h14"/><path d="M3 7h6"/><path d="M3 17h6"/></svg>`;
  const siperSvg = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
  const teknikSvg = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/></svg>`;

  if (!durum.kavgada) {
    const hedef = kesfetHedefiBul(durum);
    const etiket = hedef?.merdivenMi ? 'Merdivene' : 'Keşfet';
    sol.innerHTML = `
      <button class="tool-btn bevel" id="act-bekle">${bekleSvg}<span class="t-lbl">Bekle</span></button>
      <button class="tool-btn bevel kesfet" id="act-kesfet">🧭 ${etiket}</button>
    `;
    const bBekle = document.getElementById('act-bekle')!;
    const bKesfet = document.getElementById('act-kesfet')!;
    bBekle.onclick = () => eylemUygula({ tur: 'bekle' });
    bKesfet.onclick = () => {
      const h = kesfetHedefiBul(durum);
      if (!h) {
        durum.gunluk.push({ metin: 'Katta keşfedilecek yer kalmadı', ton: 'memory' });
        arayuzGuncelle();
        return;
      }
      const yol = guvenliYolBul(h.hedef[0], h.hedef[1]);
      if (yol.length > 0) yuruyusBaslat(yol);
    };
    ipucuBagla(bBekle, 'Bekle (Boşluk veya Karaktere Dokun)', '1 tur yerinde bekler; düşmanlar hamlesini yapar.');
    ipucuBagla(bKesfet, `${etiket} (E)`, 'Keşfedilmemiş odaya veya merdivene otomatik yürür. Düşman görünce durur.');
  } else {
    const silahB = o.ekipman.silah ? silahBul(o.ekipman.silah.veriId) : undefined;
    const tekAd = silahB?.aile.teknik.ad ?? 'Silah Tekniği';
    const tekKisa = tekAd.length > 6 ? tekAd.slice(0, 6) : tekAd;
    const tekAcik = silahB?.aile.teknik.aciklama ?? 'Takılı silahın özel 1 Nefeslik tekniğini uygular.';
    // Hamle artık sol savaş düğmeleri arasında EN SAĞDA! (Bekle | Siper | Teknik | Hamle)
    sol.innerHTML = `
      <button class="tool-btn bevel" id="act-bekle">${bekleSvg}<span class="t-lbl">Bekle</span></button>
      <button class="tool-btn bevel${o.siperAktif ? ' hazir-etki' : ''}" id="act-siper">${siperSvg}<span class="t-lbl">Siper</span></button>
      <button class="tool-btn bevel${o.karsilamaAktif || o.nisanAktif ? ' hazir-etki' : ''}" id="act-teknik">${teknikSvg}<span class="t-lbl">${tekKisa}</span></button>
      <button class="tool-btn bevel${hamleModu || shiftBasili ? ' aktif' : ''}" id="act-hamle">${hamleSvg}<span class="t-lbl">Hamle</span><span class="nefes-cnt">${o.nefes}</span></button>
    `;
    const bBekle = document.getElementById('act-bekle')!;
    const bHamle = document.getElementById('act-hamle')!;
    const bSiper = document.getElementById('act-siper')!;
    const bTeknik = document.getElementById('act-teknik')!;
    bBekle.onclick = () => eylemUygula({ tur: 'bekle' });
    bHamle.onclick = () => {
      hamleModu = !hamleModu;
      cizici.hamleModuAyarla(hamleModu);
      document.getElementById('btn-hamle-iptal')!.classList.toggle('show', hamleModu);
      arayuzGuncelle();
    };
    bSiper.onclick = () => eylemUygula({ tur: 'siper' });
    bTeknik.onclick = () => eylemUygula({ tur: 'teknik' });

    ipucuBagla(bBekle, 'Bekle (Boşluk veya Karaktere Dokun)', '1 tur yerinde bekler; düşmanlar sırasını oynar.');
    ipucuBagla(
      bHamle,
      `Hamle · 1 Nefes (${o.nefes}/${o.enCokNefes}) [Shift]`,
      'Tur harcamadan komşu boş kareye sıçrar! PC’de Shift’e basılı tutup WASD veya tıklama ile anında kullanabilirsin.'
    );
    ipucuBagla(bSiper, 'Siper · 1 Nefes', `1 tur boyunca savunma duruşu alır: gelen sonraki darbenin hasarını %${Math.round(s.siperOrani * 100)} azaltır.`);
    ipucuBagla(bTeknik, `${tekAd} · 1 Nefes`, tekAcik);
  }

  // Sağ alt BECERİ / KEMER 4 slot (1-2-3-4 kısayollu + iksir köşe sembollü)
  document.getElementById('tab-beceri')!.classList.toggle('active', dockMod === 'beceri');
  document.getElementById('tab-kemer')!.classList.toggle('active', dockMod === 'kemer');
  document.getElementById('canta-sayi')!.textContent = String(o.canta.length);

  // Bulunduğumuz karenin üstünde yer eşyası varsa, çanta ikonunun hemen üstünde zemin bloğu + eşya göster!
  const yerBtn = document.getElementById('btn-yer-al') as HTMLButtonElement | null;
  if (yerBtn) {
    const yerdekiler = durum.yerEsyalari.filter((y) => y.x === o.x && y.y === o.y);
    if (yerdekiler.length > 0) {
      const ilk = yerdekiler[yerdekiler.length - 1];
      const img = ilk.altin
        ? OYUN_GORSEL.altin
        : ilk.orsTasi
          ? OYUN_GORSEL.tas
          : ilk.azik
            ? OYUN_GORSEL.sifa
            : esyaSimgeYolu(ilk.esya?.veriId ?? 'sifa');
      const sem = ilk.esya ? iksirSembolHtml(ilk.esya.veriId) : '';
      const adet = yerdekiler.length > 1 ? `×${yerdekiler.length}` : ilk.esya && ilk.esya.adet > 1 ? String(ilk.esya.adet) : '';
      yerBtn.style.backgroundImage = `url(${OYUN_GORSEL.mahzenZemin})`;
      yerBtn.style.backgroundSize = '400% 400%';
      yerBtn.style.backgroundPosition = '0% 0%';
      yerBtn.innerHTML = `<img src="${img}" alt="">${adet ? `<span class="ye-adet">${adet}</span>` : ''}${sem}`;
      yerBtn.classList.add('show');
    } else {
      yerBtn.classList.remove('show');
      yerBtn.innerHTML = '';
    }
  }

  for (let i = 0; i < 4; i++) {
    const eski = document.getElementById(`q${i}`)!;
    const btn = eski.cloneNode(false) as HTMLButtonElement;
    eski.replaceWith(btn);
    if (dockMod === 'beceri') {
      const yId = o.etkinBeceriYuvalari[i];
      if (!yId) {
        btn.className = 'q-btn bos';
        btn.innerHTML = `<span class="q-key">${i + 1}</span>`;
      } else {
        const yv = yetenekBul(yId)!;
        const sev = o.yetenekler[yId] ?? 1;
        const bek = o.beceriBekleme[yId] ?? 0;
        const nisanli = nisanModu?.tur === 'beceri' && nisanModu.yetenekId === yId;
        btn.className = `q-btn${bek > 0 ? ' beklemede' : ''}${nisanli ? ' nisan-aktif' : ''}`;
        btn.innerHTML = `<span class="q-key">${i + 1}</span><img src="${yetenekIkonu(yId)}" alt=""><span class="q-cnt oz">${yv.oz ?? 0}</span>${bek > 0 ? `<span class="q-bek">${bek}</span>` : ''}`;
        btn.onclick = () => nisanBaslatVeyaAtBeceri(yId);
        ipucuBagla(btn, `[${i + 1}] ${yv.ad} (${yv.oz ?? 0} Öz)`, yetenekAciklamaDoldur(yv, sev));
      }
    } else {
      const uid = o.hizliYuvalar[i];
      const esya = uid ? o.canta.find((c) => c.uid === uid) : undefined;
      if (!esya) {
        btn.className = 'q-btn bos';
        btn.innerHTML = `<span class="q-key">${i + 1}</span>`;
        btn.onclick = () => {
          ses.cal('dugme', 1);
          cantaAc(i);
        };
        ipucuBagla(btn, `[${i + 1}] Boş Kemer Yuvası`, 'Dokunarak envanterden bu yuvaya tüketimlik eşya koy.');
      } else {
        const iksirSem = iksirSembolHtml(esya.veriId);
        const nisanli = nisanModu?.tur === 'esya' && nisanModu.uid === esya.uid;
        btn.className = `q-btn${nisanli ? ' nisan-aktif' : ''}`;
        btn.innerHTML = `<span class="q-key">${i + 1}</span><img src="${esyaSimgeYolu(esya.veriId)}" alt=""><span class="q-cnt${iksirSem ? ' ust' : ''}">${esya.adet}</span>${iksirSem}`;
        let uzunKemer = false;
        let kZaman = 0;
        btn.onpointerdown = () => {
          uzunKemer = false;
          kZaman = window.setTimeout(() => {
            uzunKemer = true;
            ipucuGizle();
            ses.cal('dugme', 1);
            cantaAc(i);
          }, 420);
        };
        btn.onpointerup = () => window.clearTimeout(kZaman);
        btn.onpointercancel = () => window.clearTimeout(kZaman);
        btn.oncontextmenu = (ev) => {
          ev.preventDefault();
          cantaAc(i);
        };
        btn.onclick = () => {
          if (uzunKemer) {
            uzunKemer = false;
            return;
          }
          nisanBaslatVeyaAtEsya(esya);
        };
        ipucuBagla(btn, `[${i + 1}] ${esya.ad} (×${esya.adet})`, `${tuketimAciklamaDoldur(esya.veriId)} · Basılı tut / sağ tık: yuvayı değiştir`);
      }
    }
  }
}

let sonSuruklemeZamani = 0;
let sonModalAcilis = 0;

// ÇANTA SÜRÜKLE-BIRAK (PC fare + Mobil basılı tutunca ele yapışır, dokunmada hayalet tıklama olmaz!)
function surukleBagla(
  el: HTMLElement,
  esya: EsyaOrnek,
  takiliYuva: YuvaTur | null,
  tiklama: () => void
): void {
  el.onclick = (ev) => {
    ev.stopPropagation();
    if (performance.now() - sonSuruklemeZamani < 380) return;
    tiklama();
  };

  el.onpointerdown = (ev) => {
    if (ev.button === 2) return;
    const basX = ev.clientX;
    const basY = ev.clientY;
    let sonX = basX;
    let sonY = basY;
    const dokunmatik = ev.pointerType === 'touch';
    const suruklenebilir = Boolean(takiliYuva) || esya.tur !== 'tuketim';
    let surukleniyor = false;
    const hayalet = document.getElementById('surukle-hayalet')!;
    const hedefYuvaEl = !takiliYuva && esya.tur !== 'tuketim' ? document.getElementById(`eq-${esya.tur}`) : null;
    const cantaIzgara = document.getElementById('canta-izgara')!;

    const hayaletKonum = (x: number, y: number) => {
      hayalet.style.left = `${x}px`;
      hayalet.style.top = `${dokunmatik ? y - 26 : y}px`;
    };

    const suruklemeyiBaslat = () => {
      if (surukleniyor || !suruklenebilir) return;
      surukleniyor = true;
      el.classList.add('surukleniyor');
      hayalet.innerHTML = `<img src="${esyaSimgeYolu(esya.veriId)}" alt="">`;
      hayalet.style.display = 'flex';
      hayaletKonum(sonX, sonY);
      if (hedefYuvaEl) hedefYuvaEl.classList.add('drop-uygun');
      if (takiliYuva) cantaIzgara.classList.add('drop-uygun');
      ses.cal('dugme', 1);
    };

    const basiliZaman = suruklenebilir ? window.setTimeout(suruklemeyiBaslat, 185) : 0;

    const hareket = (mv: PointerEvent) => {
      sonX = mv.clientX;
      sonY = mv.clientY;
      if (!surukleniyor && Math.hypot(sonX - basX, sonY - basY) > 9) {
        window.clearTimeout(basiliZaman);
        if (!suruklenebilir) return;
        suruklemeyiBaslat();
      }
      if (surukleniyor) {
        hayaletKonum(sonX, sonY);
      }
    };

    const birak = (up: PointerEvent) => {
      window.clearTimeout(basiliZaman);
      window.removeEventListener('pointermove', hareket);
      window.removeEventListener('pointerup', birak);
      window.removeEventListener('pointercancel', birak);
      el.classList.remove('surukleniyor');
      hayalet.style.display = 'none';
      hedefYuvaEl?.classList.remove('drop-uygun');
      cantaIzgara.classList.remove('drop-uygun');

      if (!surukleniyor) return;

      sonSuruklemeZamani = performance.now();
      const alt = document.elementFromPoint(up.clientX, up.clientY) as HTMLElement | null;
      if (!takiliYuva && esya.tur !== 'tuketim') {
        const yuvaKutusu = alt?.closest('[data-yuva]') as HTMLElement | null;
        if (yuvaKutusu && yuvaKutusu.dataset.yuva === esya.tur) {
          if (eylemUygula({ tur: 'esya_tak', uid: esya.uid })) {
            void portreleriCiz();
            cantaAc();
          }
        }
      } else if (takiliYuva) {
        if (alt?.closest('#canta-izgara')) {
          if (eylemUygula({ tur: 'esya_cikar', yuva: takiliYuva })) {
            void portreleriCiz();
            cantaAc();
          }
        }
      }
    };

    window.addEventListener('pointermove', hareket);
    window.addEventListener('pointerup', birak);
    window.addEventListener('pointercancel', birak);
  };
}

let kemerAtamaYuva: number | null = null;

function cantaAc(kemerYuva?: number): void {
  kemerAtamaYuva = typeof kemerYuva === 'number' ? kemerYuva : null;
  const atamaModu = kemerAtamaYuva !== null;
  const o = durum.oyuncu;
  document.getElementById('canta-baslik')!.textContent = atamaModu
    ? `KEMER YUVA ${kemerAtamaYuva! + 1} · EŞYA SEÇ`
    : `ÇANTA · KAT ${durum.kat}`;
  document.getElementById('canta-alt')!.textContent = atamaModu
    ? 'Kemere koymak istediğin eşyaya dokun'
    : `${o.canta.length} / 24 yuva`;
  const kaynakEl = document.getElementById('kaynak-serit')!;
  if (atamaModu) {
    const mevcutUid = o.hizliYuvalar[kemerAtamaYuva!];
    kaynakEl.innerHTML = `
      <span style="color:var(--cyan)">Kemer Yuvası ${kemerAtamaYuva! + 1}</span>
      ${mevcutUid ? `<button type="button" class="ibtn danger" id="km-bosalt" style="padding:2px 8px;font-size:10px">Yuvayı Boşalt</button>` : `<span style="color:var(--muted)">Tüketimlik seç</span>`}
    `;
    document.getElementById('km-bosalt')?.addEventListener('click', () => {
      eylemUygula({ tur: 'hizli_ata', yuva: kemerAtamaYuva!, uid: null });
      kemerAtamaYuva = null;
      document.getElementById('ov-canta')!.classList.remove('show');
    });
  } else {
    kaynakEl.innerHTML = `
      <span style="color:var(--gold)">Altın: ${o.altin}</span>
      <span style="color:var(--cyan)">Örs Taşı: ${o.orsTasi}</span>
      <span style="color:var(--good)">Azık: ${o.azik}</span>
    `;
  }

  const yuvaDoldur = (elId: string, yuva: YuvaTur, etiket: string, e: EsyaOrnek | null) => {
    const el = document.getElementById(elId)!;
    el.className = `slot${e && e.nadirlik === 'nadir' ? ' nadir' : ''}${atamaModu ? ' kemer-soluk' : ''}`;
    el.innerHTML = `<span class="s-lbl">${etiket}</span>${e ? `<img src="${esyaSimgeYolu(e.veriId)}" alt="">${e.yukseltme > 0 ? `<span class="s-tag">+${e.yukseltme}</span>` : ''}` : ''}`;
    el.onpointerdown = null;
    el.onclick = null;
    if (e && !atamaModu) surukleBagla(el, e, yuva, () => esyaDetayAc(e, yuva));
  };
  yuvaDoldur('eq-silah', 'silah', 'Silah', o.ekipman.silah);
  yuvaDoldur('eq-yanel', 'yanel', 'Yan', o.ekipman.yanel);
  yuvaDoldur('eq-baslik', 'baslik', 'Baş', o.ekipman.baslik);
  yuvaDoldur('eq-zirh', 'zirh', 'Zırh', o.ekipman.zirh);

  const izg = document.getElementById('canta-izgara')!;
  izg.innerHTML = '';
  for (let i = 0; i < 15; i++) {
    const e = o.canta[i];
    const div = document.createElement('div');
    const kemereUygun = Boolean(e && e.tur === 'tuketim');
    div.className = `slot${e?.nadirlik === 'nadir' ? ' nadir' : ''}${atamaModu ? (kemereUygun ? ' kemer-secilebilir' : ' kemer-soluk') : ''}`;
    if (e) {
      const iksirSem = iksirSembolHtml(e.veriId);
      const etiket = e.yukseltme > 0 ? `+${e.yukseltme}` : e.adet > 1 ? String(e.adet) : '';
      div.innerHTML = `<img src="${esyaSimgeYolu(e.veriId)}" alt="">${etiket ? `<span class="s-tag${iksirSem ? ' ust' : ''}">${etiket}</span>` : ''}${iksirSem}`;
      if (atamaModu) {
        if (kemereUygun) {
          div.onclick = (ev) => {
            ev.stopPropagation();
            const yuva = kemerAtamaYuva!;
            kemerAtamaYuva = null;
            ses.cal('dugme', 1);
            eylemUygula({ tur: 'hizli_ata', yuva, uid: e.uid });
            document.getElementById('ov-canta')!.classList.remove('show');
          };
        }
      } else {
        surukleBagla(div, e, null, () => esyaDetayAc(e, null));
      }
    }
    izg.appendChild(div);
  }
  void portreleriCiz();
  sonModalAcilis = performance.now();
  document.getElementById('ov-canta')!.classList.add('show');
}

function esyaDetayAc(e: EsyaOrnek, takiliYuva: YuvaTur | null): void {
  const sB = e.tur === 'silah' ? silahBul(e.veriId) : undefined;
  const zB = e.tur === 'zirh' ? zirhBul(e.veriId) : undefined;
  const bB = e.tur === 'baslik' ? baslikBul(e.veriId) : undefined;
  const yB = e.tur === 'yanel' ? yanelBul(e.veriId) : undefined;
  const tB = e.tur === 'tuketim' ? tuketimBul(e.veriId) : undefined;

  const alt = sB
    ? `Silah · ${sB.aile.ad} · ${sB.aile.nitelik}`
    : zB
      ? `Zırh · ${zB.aile.ad}`
      : bB
        ? `Başlık · ${bB.aile.ad}`
        : yB
          ? `Yan el · ${yB.veri.ad}`
          : 'Tüketimlik';
  let acik = sB?.aile.ozellik ?? zB?.aile.ozellik ?? bB?.aile.aciklama ?? yB?.veri.aciklama ?? (tB ? tuketimAciklamaDoldur(e.veriId) : '');
  if (bB) {
    const val = (bB.aile.d.a[bB.kademe.kademe - 1] ?? 0) + e.yukseltme * VERI.denge.yukseltme.baslikOzellikArti;
    acik = acik.replace('{a}', String(val));
  } else if (yB && yB.veri.d) {
    const aArr = yB.veri.d.a as number[] | undefined;
    const bArr = yB.veri.d.b as number[] | undefined;
    if (aArr) acik = acik.replace('{a}', String(aArr[yB.kademe - 1] ?? aArr[0]));
    if (bArr) acik = acik.replace('{b}', String(bArr[yB.kademe - 1] ?? bArr[0]));
  }

  const statSatirlar: string[] = [];
  if (sB) {
    statSatirlar.push(`<div class="is-primary"><span>Taban Hasar</span><span>${sB.kademe.hasar[0]} – ${sB.kademe.hasar[1]} (+%${e.yukseltme * 10})</span></div>`);
    statSatirlar.push(`<div class="is-row"><span class="lbl">Menzil / Teknik</span><span class="val cyan">${sB.aile.menzil} Kare · ${sB.aile.teknik.ad}</span></div>`);
  } else if (zB) {
    statSatirlar.push(`<div class="is-primary" style="color:var(--good)"><span>Zırh</span><span>+${zB.kademe.zirh + e.yukseltme}</span></div>`);
  } else if (bB) {
    statSatirlar.push(`<div class="is-primary" style="color:var(--good)"><span>Başlık Zırhı</span><span>+${bB.kademe.zirh + e.yukseltme * 0.5}</span></div>`);
  }

  const dugmeler: string[] = [];
  if (e.tur === 'tuketim') {
    dugmeler.push(`<button class="ibtn primary" id="ed-kullan">Kullan</button>`);
    dugmeler.push(`<button class="ibtn gold" id="ed-kemer">Kemere Ata</button>`);
    dugmeler.push(`<button class="ibtn" id="ed-birak">Yere Bırak</button>`);
    dugmeler.push(`<button class="ibtn danger" id="ed-kapat">Kapat</button>`);
  } else {
    if (!takiliYuva) dugmeler.push(`<button class="ibtn primary" id="ed-tak">Kuşan</button>`);
    else dugmeler.push(`<button class="ibtn" id="ed-cikar">Çıkar</button>`);
    dugmeler.push(`<button class="ibtn gold" id="ed-yukselt" ${durum.oyuncu.orsTasi <= 0 ? 'disabled' : ''}>Örs (+1) [${durum.oyuncu.orsTasi}]</button>`);
    if (!takiliYuva) dugmeler.push(`<button class="ibtn" id="ed-birak">Yere Bırak</button>`);
    dugmeler.push(`<button class="ibtn danger" id="ed-kapat">Kapat</button>`);
  }

  const efsunV = e.efsun ? efsunBul(e.efsun) : undefined;
  const efsunAcik = efsunV
    ? efsunV.aciklama.replace('{a}', String((efsunV.d as Record<string, number> | undefined)?.a ?? ''))
    : '';
  const kutu = document.getElementById('esya-detay-icerik')!;
  kutu.innerHTML = `
    <div class="ins-head">
      <div class="ins-icon" style="position:relative"><img src="${esyaSimgeYolu(e.veriId)}" alt="">${iksirSembolHtml(e.veriId)}</div>
      <div>
        <div class="ins-title">${e.ad}${e.yukseltme > 0 ? ` (+${e.yukseltme})` : ''}</div>
        <div class="ins-sub">${alt}</div>
        ${efsunV ? `<div class="efsun-rozet">✦ Efsun: ${efsunV.ad}</div>` : ''}
      </div>
    </div>
    <div class="ins-desc">${acik}${efsunV ? `<br><span style="color:#d6b8ff;font-style:normal">✦ ${efsunAcik}</span>` : ''}</div>
    ${statSatirlar.length ? `<div class="item-stat-list">${statSatirlar.join('')}</div>` : ''}
    <div class="act-grid">${dugmeler.join('')}</div>
  `;

  document.getElementById('ed-kapat')!.onclick = () => document.getElementById('ov-esya')!.classList.remove('show');
  document.getElementById('ed-tak')?.addEventListener('click', () => {
    document.getElementById('ov-esya')!.classList.remove('show');
    if (eylemUygula({ tur: 'esya_tak', uid: e.uid })) {
      void portreleriCiz();
      cantaAc();
    }
  });
  document.getElementById('ed-cikar')?.addEventListener('click', () => {
    if (!takiliYuva) return;
    document.getElementById('ov-esya')!.classList.remove('show');
    if (eylemUygula({ tur: 'esya_cikar', yuva: takiliYuva })) {
      void portreleriCiz();
      cantaAc();
    }
  });
  document.getElementById('ed-yukselt')?.addEventListener('click', () => {
    if (eylemUygula({ tur: 'esya_yukselt', uid: e.uid })) {
      document.getElementById('ov-esya')!.classList.remove('show');
      cantaAc();
    }
  });
  document.getElementById('ed-kullan')?.addEventListener('click', () => {
    document.getElementById('ov-esya')!.classList.remove('show');
    document.getElementById('ov-canta')!.classList.remove('show');
    nisanBaslatVeyaAtEsya(e);
  });
  document.getElementById('ed-kemer')?.addEventListener('click', () => {
    const bos = durum.oyuncu.hizliYuvalar.indexOf(null);
    eylemUygula({ tur: 'hizli_ata', yuva: bos >= 0 ? bos : 0, uid: e.uid });
    dockMod = 'kemer';
    document.getElementById('ov-esya')!.classList.remove('show');
    arayuzGuncelle();
  });
  document.getElementById('ed-birak')?.addEventListener('click', () => {
    document.getElementById('ov-esya')!.classList.remove('show');
    eylemUygula({ tur: 'esya_birak', uid: e.uid });
    cantaAc();
  });

  sonModalAcilis = performance.now();
  document.getElementById('ov-esya')!.classList.add('show');
}

interface StatTabloSatir {
  ad: string;
  simdi: string;
  sonra: string;
  artis: string;
  ana?: boolean;
}

function statTabloAc(baslik: string, aciklama: string, satirlar: StatTabloSatir[]): void {
  const kutu = document.getElementById('stat-ipucu-icerik')!;
  kutu.innerHTML = `
    <div class="sheet-head"><h2>${baslik}</h2><button class="close-x" id="si-kapat">✕</button></div>
    <div class="ins-desc" style="font-style:normal;color:#dce5f7">${aciklama}</div>
    <table class="stat-tablo">
      <thead><tr><th>Özellik</th><th>Mevcut</th><th>Artış</th></tr></thead>
      <tbody>
        ${satirlar
          .map(
            (r) => `<tr${r.ana ? ' class="ana-satir"' : ''}>
              <td>${r.ad}</td>
              <td>${r.simdi}</td>
              <td><span class="st-artis-kutu"><span class="st-artis">${r.artis}</span><span class="st-sonra">(${r.sonra})</span></span></td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;
  sonModalAcilis = performance.now();
  document.getElementById('si-kapat')!.onclick = () => document.getElementById('ov-ipucu')!.classList.remove('show');
  document.getElementById('ov-ipucu')!.classList.add('show');
}

function statIpucuAc(baslik: string, aciklama: string, detaylar: [string, string][]): void {
  const kutu = document.getElementById('stat-ipucu-icerik')!;
  kutu.innerHTML = `
    <div class="sheet-head"><h2>${baslik}</h2><button class="close-x" id="si-kapat">✕</button></div>
    <div class="ins-desc" style="font-style:normal;color:#dce5f7">${aciklama}</div>
    <div class="item-stat-list">
      ${detaylar.map(([l, v]) => `<div class="is-row"><span class="lbl">${l}</span><span class="val cyan">${v}</span></div>`).join('')}
    </div>
  `;
  sonModalAcilis = performance.now();
  document.getElementById('si-kapat')!.onclick = () => document.getElementById('ov-ipucu')!.classList.remove('show');
  document.getElementById('ov-ipucu')!.classList.add('show');
}

function karakterModalAc(sekme?: 'stat' | 'yet'): void {
  if (sekme) karSekme = sekme;
  const o = durum.oyuncu;
  const s = oyuncuSayilari(durum);

  document.getElementById('kar-baslik')!.textContent = `${o.ad.toUpperCase()} · SV.${o.seviye}`;
  document.getElementById('yet-alt')!.textContent = `Nitelik: ${o.bekleyenNitelikPuani} puan · Yetenek: ${o.bekleyenYetenekPuani} puan`;

  const sekBar = document.getElementById('kar-sekme-bar')!;
  sekBar.innerHTML = `
    <button class="sekme-btn${karSekme === 'stat' ? ' aktif' : ''}" id="sk-stat">
      Statlar${o.bekleyenNitelikPuani > 0 ? `<span class="sekme-rozet">+${o.bekleyenNitelikPuani}</span>` : ''}
    </button>
    <button class="sekme-btn${karSekme === 'yet' ? ' aktif' : ''}" id="sk-yet">
      Yetenekler${o.bekleyenYetenekPuani > 0 ? `<span class="sekme-rozet">+${o.bekleyenYetenekPuani}</span>` : ''}
    </button>
  `;
  document.getElementById('sk-stat')!.onclick = () => karakterModalAc('stat');
  document.getElementById('sk-yet')!.onclick = () => karakterModalAc('yet');

  const ic = document.getElementById('yet-icerik')!;

  if (karSekme === 'stat') {
    const nitKartlar: { key: 'KUV' | 'CEV' | 'ZIH'; ad: string; sim: string; bg: string; ozet: string }[] = [
      { key: 'KUV', ad: 'Kuvvet (KUV)', sim: '⚔', bg: 'linear-gradient(180deg,#5c2329,#2b1014)', ozet: 'Can, Kuvvet hasarı ve eşya gereksinimi' },
      { key: 'CEV', ad: 'Çeviklik (ÇEV)', sim: '✦', bg: 'linear-gradient(180deg,#1d4a3a,#0e241c)', ozet: 'İsabet, kaçınma, kritik ve Çeviklik hasarı' },
      { key: 'ZIH', ad: 'Zihin (ZİH)', sim: '◈', bg: 'linear-gradient(180deg,#1d3d5e,#0f1e30)', ozet: 'Öz kapasitesi, Zihin hasarı ve eşya gereksinimi' },
    ];

    ic.innerHTML = `
      <div class="sub-line" style="margin-top:-2px">Herhangi bir statın üstüne dokunarak ne işe yaradığını oku</div>
      ${nitKartlar
        .map(
          (n) => `
        <div class="nit-kart" data-stat-info="${n.key}">
          <div class="nit-simge" style="background:${n.bg}">${n.sim}</div>
          <div class="nit-bilgi">
            <div class="nit-ad-satir">${n.ad} <span class="soru-isaret">?</span></div>
            <div class="nit-ozet">${n.ozet}</div>
          </div>
          <div class="nit-deger">${o.nitelik[n.key]}</div>
          ${o.bekleyenNitelikPuani > 0 ? `<button class="ibtn gold" style="padding:5px 9px;font-size:11px" data-nit="${n.key}">+1</button>` : ''}
        </div>
      `
        )
        .join('')}
      <div class="stat-mini-grid">
        <div class="stat-kutu" data-stat-info="zirh"><span class="sk-lbl">Zırh ?</span><span class="sk-val" style="color:var(--good)">${s.zirh}</span></div>
        <div class="stat-kutu" data-stat-info="kacinma"><span class="sk-lbl">Kaçınma ?</span><span class="sk-val">%${s.kacinma}</span></div>
        <div class="stat-kutu" data-stat-info="isabet"><span class="sk-lbl">İsabet ?</span><span class="sk-val">%${s.isabet}</span></div>
        <div class="stat-kutu" data-stat-info="kritik"><span class="sk-lbl">Kritik ?</span><span class="sk-val" style="color:var(--gold)">%${s.kritikOlasilik.toFixed(1)}</span></div>
        <div class="stat-kutu" data-stat-info="bg"><span class="sk-lbl">Beceri Gücü ?</span><span class="sk-val" style="color:var(--cyan)">${s.beceriGucu.toFixed(1)}</span></div>
        <div class="stat-kutu" data-stat-info="nefes"><span class="sk-lbl">Nefes ?</span><span class="sk-val" style="color:var(--cyan)">${o.nefes} / ${o.enCokNefes}</span></div>
      </div>
      ${
        (o.yadigarlar?.length ?? 0) > 0
          ? `<div class="yet-bolum-baslik">Bölge Yadigârları</div>${o.yadigarlar
              .map((yid) => {
                const yv = yadigarBul(yid);
                return `<div class="yet-kart"><div class="yet-ad" style="color:var(--gold)">✦ ${yv?.ad ?? yid}</div><div class="yet-kisa" style="white-space:normal">${yv?.aciklama ?? ''}</div></div>`;
              })
              .join('')}`
          : ''
      }
    `;

    ic.querySelectorAll<HTMLButtonElement>('[data-nit]').forEach((b) => {
      b.onclick = (ev) => {
        ev.stopPropagation();
        if (eylemUygula({ tur: 'nitelik_ver', nitelik: b.dataset.nit as 'KUV' | 'CEV' | 'ZIH' })) karakterModalAc('stat');
      };
    });

    const artiBirSimule = (key: 'KUV' | 'CEV' | 'ZIH') =>
      oyuncuSayilari({
        ...durum,
        oyuncu: { ...o, nitelik: { ...o.nitelik, [key]: o.nitelik[key] + 1 } },
      });

    const statAciklamalar: Record<string, () => void> = {
      KUV: () => {
        const s1 = artiBirSimule('KUV');
        const bgFark = s1.beceriGucu - s.beceriGucu;
        const satirlar: StatTabloSatir[] = [
          { ad: 'Kuvvet (KUV)', simdi: String(o.nitelik.KUV), sonra: String(o.nitelik.KUV + 1), artis: '+1', ana: true },
          { ad: 'En Çok Can', simdi: String(s.enCokCan), sonra: String(s1.enCokCan), artis: `+${s1.enCokCan - s.enCokCan}` },
          { ad: 'Kuvvet Hasarı', simdi: `+%${o.nitelik.KUV * 3}`, sonra: `+%${(o.nitelik.KUV + 1) * 3}`, artis: '+%3' },
        ];
        if (bgFark > 0.05) {
          satirlar.push({ ad: 'Beceri Gücü', simdi: s.beceriGucu.toFixed(1), sonra: s1.beceriGucu.toFixed(1), artis: `+${bgFark.toFixed(1)}` });
        }
        statTabloAc('Kuvvet (KUV)', 'Kuvvet eşyalarının gereksinimini karşılar ve Kuvvet tabanlı saldırıların hasarını artırır.', satirlar);
      },
      CEV: () => {
        const s1 = artiBirSimule('CEV');
        const bgFark = s1.beceriGucu - s.beceriGucu;
        const satirlar: StatTabloSatir[] = [
          { ad: 'Çeviklik (ÇEV)', simdi: String(o.nitelik.CEV), sonra: String(o.nitelik.CEV + 1), artis: '+1', ana: true },
          { ad: 'İsabet', simdi: `%${s.isabet}`, sonra: `%${s1.isabet}`, artis: `+${s1.isabet - s.isabet}` },
          { ad: 'Kaçınma', simdi: `%${s.kacinma}`, sonra: `%${s1.kacinma}`, artis: `+%${s1.kacinma - s.kacinma}` },
          { ad: 'Kritik', simdi: `%${s.kritikOlasilik.toFixed(1)}`, sonra: `%${s1.kritikOlasilik.toFixed(1)}`, artis: `+%${(s1.kritikOlasilik - s.kritikOlasilik).toFixed(1)}` },
          { ad: 'Çeviklik Hasarı', simdi: `+%${o.nitelik.CEV * 3}`, sonra: `+%${(o.nitelik.CEV + 1) * 3}`, artis: '+%3' },
        ];
        if (bgFark > 0.05) {
          satirlar.push({ ad: 'Beceri Gücü', simdi: s.beceriGucu.toFixed(1), sonra: s1.beceriGucu.toFixed(1), artis: `+${bgFark.toFixed(1)}` });
        }
        statTabloAc('Çeviklik (ÇEV)', 'Çeviklik eşyalarının gereksinimini karşılar ve Çeviklik tabanlı saldırıların hasarını artırır.', satirlar);
      },
      ZIH: () => {
        const s1 = artiBirSimule('ZIH');
        const ozFark = s1.enCokOz - s.enCokOz;
        const bgFark = s1.beceriGucu - s.beceriGucu;
        const satirlar: StatTabloSatir[] = [
          { ad: 'Zihin (ZİH)', simdi: String(o.nitelik.ZIH), sonra: String(o.nitelik.ZIH + 1), artis: '+1', ana: true },
          { ad: 'En Çok Öz', simdi: String(s.enCokOz), sonra: String(s1.enCokOz), artis: ozFark > 0 ? `+${ozFark}` : '+0.5' },
          { ad: 'Zihin Hasarı', simdi: `+%${o.nitelik.ZIH * 3}`, sonra: `+%${(o.nitelik.ZIH + 1) * 3}`, artis: '+%3' },
        ];
        if (bgFark > 0.05) {
          satirlar.push({ ad: 'Beceri Gücü', simdi: s.beceriGucu.toFixed(1), sonra: s1.beceriGucu.toFixed(1), artis: `+${bgFark.toFixed(1)}` });
        }
        statTabloAc('Zihin (ZİH)', 'Zihin eşyalarının gereksinimini karşılar ve Zihin tabanlı saldırıların hasarını artırır.', satirlar);
      },
      zirh: () =>
        statIpucuAc('Zırh', 'Gelen fiziksel saldırı hasarını doğrudan azaltır (hasar en az %25 vurur). Zırh, Başlık ve Kalkan toplamından gelir; nitelik gereği eksikse ceza kesilir.', [
          ['Toplam Zırh', String(s.zirh)],
          ['Siper Azaltması', `%${Math.round(s.siperOrani * 100)}`],
        ]),
      kacinma: () =>
        statIpucuAc('Kaçınma', 'Düşman vuruşlarını tamamen boşa çıkarma şansın. ÇEV ve hafif zırhlarla yükselir (en çok %50).', [
          ['Toplam Kaçınma', `%${s.kacinma}`],
        ]),
      isabet: () =>
        statIpucuAc('İsabet', 'Saldırılarının hedefi tutturma şansı (İsabet − Düşman Kaçınması). Sürpriz ve Sersem hedeflerde %100 tutar.', [
          ['Toplam İsabet', `%${s.isabet}`],
        ]),
      kritik: () =>
        statIpucuAc('Kritik Vuruş', 'Saldırıların kritik vurma olasılığı. Kritik vuruşlar normal hasarın 1.5 katını vurur.', [
          ['Kritik Şansı', `%${s.kritikOlasilik.toFixed(1)}`],
          ['Kritik Çarpanı', `×${s.kritikCarpan}`],
        ]),
      bg: () =>
        statIpucuAc('Beceri Gücü', 'İksir fırlatmaları, büyüler ve birçok sınıf becerisinin gücünü belirler. Seviye ve sınıf ana niteliğinle büyür.', [
          ['Beceri Gücü', s.beceriGucu.toFixed(1)],
        ]),
      nefes: () =>
        statIpucuAc('Nefes', 'Savaşta Hamle (tur harcamadan sıçra), Siper ve Silah Tekniği için kullanılır. Kavgada her 8 turda 1 dolar; kavga bitince tamamen yenilenir.', [
          ['Mevcut Nefes', `${o.nefes} / ${o.enCokNefes}`],
        ]),
    };

    ic.querySelectorAll<HTMLElement>('[data-stat-info]').forEach((el) => {
      el.onclick = () => statAciklamalar[el.dataset.statInfo!]?.();
    });
  } else {
    // YETENEKLER SEKMESİ — Sınıfın 3 dalı + Ortak pasifler sekme çipleriyle (6 sınıfın hepsi destekli!)
    const sinifDallari = VERI.yetenekler
      .map((y) => y.dal)
      .filter((d, i, arr) => d.startsWith(`${o.sinifId}.`) && arr.indexOf(d) === i);
    const tumSecenekler = [...sinifDallari, 'ortak'];
    if (!tumSecenekler.includes(seciliDalId)) seciliDalId = sinifDallari[0] ?? 'ortak';

    const dalAdVer = (dId: string) => {
      if (dId === 'ortak') return 'Ortak';
      const parca = dId.split('.')[1] ?? dId;
      return parca.charAt(0).toUpperCase() + parca.slice(1);
    };

    const dalPuan = Object.entries(o.yetenekler).reduce((top, [id, sev]) => top + (yetenekBul(id)?.dal === seciliDalId ? sev : 0), 0);
    const liste = VERI.yetenekler.filter((y) => y.dal === seciliDalId);

    const kartYap = (y: YetenekVeri) => {
      const sev = o.yetenekler[y.id] ?? 0;
      const tam = sev >= y.enCokSeviye;
      let kilitMetin = '';
      if (y.dal !== 'ortak') {
        const gSev = VERI.denge.yetenekKapisi.seviye[y.kademe - 1];
        const gDal = VERI.denge.yetenekKapisi.daldakiPuan[y.kademe - 1];
        if (o.seviye < gSev) kilitMetin = `Sv.${gSev}`;
        else if (dalPuan < gDal) kilitMetin = `Dal ${gDal}`;
      }
      const kilitli = Boolean(kilitMetin) && sev === 0;
      const pips = Array.from({ length: y.enCokSeviye }, (_, i) => `<i class="${i < sev ? 'dolu' : ''}"></i>`).join('');
      const sag = tam
        ? `<span class="yet-tur pasif">Tam</span>`
        : kilitli
          ? `<span class="yet-kilit-etiket">🔒 ${kilitMetin}</span>`
          : o.bekleyenYetenekPuani > 0
            ? `<button class="ibtn primary" style="padding:4px 9px;font-size:10.5px" data-yet="${y.id}">+1</button>`
            : '';
      const turEtiket = y.tur === 'aktif' ? `Aktif · ${y.oz ?? 0} Öz` : y.tur === 'zirve' ? 'Zirve' : 'Pasif';
      const acik = acikYetenekId === y.id;
      return `
        <div class="yet-kart${kilitli ? ' kilitli' : ''}${acik ? ' acik' : ''}" data-yet-kart="${y.id}">
          <div class="yet-kart-ust">
            <div class="yet-ikon${y.tur === 'aktif' ? ' aktif-bec' : ''}"><img src="${yetenekIkonu(y.id)}" alt=""></div>
            <div class="yet-orta">
              <div class="yet-ad-row"><span class="yet-ad">${y.ad}</span><span class="yet-tur${y.tur === 'pasif' ? ' pasif' : ''}">${turEtiket}</span></div>
              <div class="yet-pips">${pips}</div>
              <div class="yet-kisa">${yetenekKisaOzet(y, sev)}</div>
            </div>
            ${sag}
          </div>
          <div class="yet-detay">${yetenekAciklamaDoldur(y, sev)}${y.bekleme ? ` · Bekleme: ${y.bekleme} tur` : ''}</div>
        </div>
      `;
    };

    ic.innerHTML = `
      <div class="dal-bar">
        ${tumSecenekler.map((d) => `<button class="dal-chip${d === seciliDalId ? ' aktif' : ''}" data-dal="${d}">${dalAdVer(d)}</button>`).join('')}
      </div>
      <div class="sub-line" style="margin-top:-2px">${dalAdVer(seciliDalId)} (${dalPuan} puan) · Ayrıntı için yeteneğe dokun</div>
      ${liste.map(kartYap).join('')}
    `;

    ic.querySelectorAll<HTMLButtonElement>('[data-dal]').forEach((b) => {
      b.onclick = () => {
        seciliDalId = b.dataset.dal!;
        karakterModalAc('yet');
      };
    });
    ic.querySelectorAll<HTMLButtonElement>('[data-yet]').forEach((b) => {
      b.onclick = (ev) => {
        ev.stopPropagation();
        if (eylemUygula({ tur: 'yetenek_ver', yetenekId: b.dataset.yet! })) karakterModalAc('yet');
      };
    });
    ic.querySelectorAll<HTMLElement>('[data-yet-kart]').forEach((k) => {
      k.onclick = () => {
        acikYetenekId = acikYetenekId === k.dataset.yetKart ? null : k.dataset.yetKart!;
        karakterModalAc('yet');
      };
    });
  }

  document.getElementById('ov-yetenek')!.classList.add('show');
}

const haritaImgOnbellek = new Map<string, HTMLImageElement>();
function haritaImgYukle(src: string): Promise<HTMLImageElement> {
  const varOlan = haritaImgOnbellek.get(src);
  if (varOlan && varOlan.complete) return Promise.resolve(varOlan);
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      haritaImgOnbellek.set(src, im);
      ok(im);
    };
    im.onerror = () => ok(im);
    im.src = src;
  });
}

function canavarMinimapIkonu(c: CanavarOrnek): { src: string; kirp?: [number, number, number, number] } {
  const ozel = pikselCanavar(c.veriId);
  if (ozel) return { src: ozel };
  if (c.veriId === 'fare') return { src: OYUN_GORSEL.fare };
  if (c.veriId === 'mahzen_haydut') return { src: OYUN_GORSEL.haydut };
  return { src: OYUN_GORSEL.goblinSheet, kirp: [0, 0, 96, 80] };
}

function haritaModalAc(): void {
  const h = durum.harita;
  document.getElementById('harita-baslik')!.textContent = `KAT ${durum.kat} HARİTASI`;
  const cv = document.getElementById('mini-harita') as HTMLCanvasElement;
  const g = cv.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#05070e';
  g.fillRect(0, 0, cv.width, cv.height);
  const b = Math.floor(Math.min(cv.width / h.genislik, cv.height / h.yukseklik));
  const ox = Math.floor((cv.width - h.genislik * b) / 2);
  const oy = Math.floor((cv.height - h.yukseklik * b) / 2);

  // 1) Zemin, duvar, su, giriş ve çıkış kareleri
  const ozelNoktalar: { x: number; y: number; src: string; boyut: number; halka?: string; kirp?: [number, number, number, number] }[] = [];
  for (let y = 0; y < h.yukseklik; y++) {
    for (let x = 0; x < h.genislik; x++) {
      const gor = h.goruluyor[y * h.genislik + x];
      if (gor === 0) continue;
      const t = kareAl(h, x, y);
      g.fillStyle =
        t === 'duvar' || t === 'sutun'
          ? '#322c26'
          : t === 'su'
            ? '#245880'
            : t === 'kapi_kapali' || t === 'kapi_acik'
              ? '#7a5c3a'
              : gor === 2
                ? '#786d5f'
                : '#4a433b';
      g.fillRect(ox + x * b, oy + y * b, b, b);

      if (x === h.girisX && y === h.girisY) {
        g.fillStyle = '#2a8060';
        g.fillRect(ox + x * b, oy + y * b, b, b);
        g.strokeStyle = '#6ee7a8';
        g.lineWidth = 1;
        g.strokeRect(ox + x * b + 0.5, oy + y * b + 0.5, b - 1, b - 1);
      }
      if (t === 'merdiven') {
        g.fillStyle = '#9e7724';
        g.fillRect(ox + x * b, oy + y * b, b, b);
        ozelNoktalar.push({ x, y, src: OYUN_GORSEL.merdiven, boyut: 14, halka: '#ffe28a' });
      } else if (t === 'tuccar') {
        ozelNoktalar.push({ x, y, src: pikselOzelKare('tuccar'), boyut: 16, halka: '#ff9d42' });
      } else if (t === 'kazan') {
        ozelNoktalar.push({ x, y, src: pikselOzelKare('kazan'), boyut: 16, halka: '#6ee7a8' });
      } else if (t === 'tuzak_ok') {
        ozelNoktalar.push({ x, y, src: pikselOzelKare('tuzak_ok'), boyut: 13 });
      }
    }
  }

  for (const f of durum.ficilar) {
    if (!f.patladi && h.goruluyor[f.y * h.genislik + f.x] > 0) {
      ozelNoktalar.push({ x: f.x, y: f.y, src: OYUN_GORSEL.fici, boyut: 13 });
    }
  }
  for (const e of durum.yerEsyalari) {
    if (h.goruluyor[e.y * h.genislik + e.x] > 0) {
      const src = e.altin ? OYUN_GORSEL.altin : e.orsTasi ? OYUN_GORSEL.tas : e.azik ? OYUN_GORSEL.sifa : esyaSimgeYolu(e.esya?.veriId ?? 'sifa');
      ozelNoktalar.push({ x: e.x, y: e.y, src, boyut: 13 });
    }
  }
  for (const c of durum.canavarlar) {
    if (c.can > 0 && gorunuyorMu(h, c.x, c.y)) {
      const cm = canavarMinimapIkonu(c);
      ozelNoktalar.push({ x: c.x, y: c.y, src: cm.src, kirp: cm.kirp, boyut: c.bossMu ? 19 : 15, halka: c.bossMu ? '#ffd470' : '#ff5c78' });
    }
  }
  const kahramanSrc = OYUN_GORSEL.kafa[durum.oyuncu.sinifId] ?? OYUN_GORSEL.kafa.cengaver;
  ozelNoktalar.push({ x: durum.oyuncu.x, y: durum.oyuncu.y, src: kahramanSrc, boyut: 16, halka: '#ffffff' });

  // 2) Gerçek ikonları piksel keskinliğiyle çiz
  void Promise.all(
    ozelNoktalar.map(async (n) => ({ n, im: await haritaImgYukle(n.src) }))
  ).then((yuklu) => {
    g.imageSmoothingEnabled = false;
    for (const { n, im } of yuklu) {
      const cx = ox + n.x * b + b / 2;
      const cy = oy + n.y * b + b / 2;
      if (n.halka) {
        g.beginPath();
        g.arc(cx, cy, n.boyut * 0.56, 0, Math.PI * 2);
        g.fillStyle = 'rgba(5, 7, 14, 0.72)';
        g.fill();
        g.strokeStyle = n.halka;
        g.lineWidth = 1.4;
        g.stroke();
      }
      if (im.naturalWidth > 0) {
        if (n.kirp) {
          g.drawImage(im, n.kirp[0], n.kirp[1], n.kirp[2], n.kirp[3], cx - n.boyut / 2, cy - n.boyut / 2, n.boyut, n.boyut);
        } else {
          g.drawImage(im, cx - n.boyut / 2, cy - n.boyut / 2, n.boyut, n.boyut);
        }
      }
    }
  });

  // 3) Harita altı görsel ikonlu açıklama (Legend)
  const legendOgeler: { ad: string; ikon?: string; renk?: string }[] = [
    { ad: 'Sen', ikon: kahramanSrc },
    { ad: 'Düşman', ikon: OYUN_GORSEL.fare },
    { ad: 'Boss', ikon: pikselCanavar('balyoz') ?? OYUN_GORSEL.haydut },
    { ad: 'Çıkış', ikon: OYUN_GORSEL.merdiven },
    { ad: 'Giriş', renk: '#2a8060' },
    { ad: 'Eşya', ikon: OYUN_GORSEL.sifa },
    { ad: 'Tüccar', ikon: pikselOzelKare('tuccar') },
    { ad: 'Kazan', ikon: pikselOzelKare('kazan') },
    { ad: 'Fıçı', ikon: OYUN_GORSEL.fici },
    { ad: 'Tuzak', ikon: pikselOzelKare('tuzak_ok') },
    { ad: 'Su', renk: '#245880' },
    { ad: 'Duvar', renk: '#322c26' },
  ];
  const legEl = document.getElementById('harita-legend');
  if (legEl) {
    legEl.innerHTML = legendOgeler
      .map((o) =>
        o.ikon
          ? `<div class="hl-oge"><img class="hl-ikon" src="${o.ikon}" alt=""><span>${o.ad}</span></div>`
          : `<div class="hl-oge"><span class="hl-renk" style="background:${o.renk}"></span><span>${o.ad}</span></div>`
      )
      .join('');
  }

  cv.onclick = (ev) => {
    const r = cv.getBoundingClientRect();
    const cx = ((ev.clientX - r.left) / r.width) * cv.width;
    const cy = ((ev.clientY - r.top) / r.height) * cv.height;
    const gx = Math.floor((cx - ox) / b);
    const gy = Math.floor((cy - oy) / b);
    if (gx >= 0 && gy >= 0 && gx < h.genislik && gy < h.yukseklik && h.goruluyor[gy * h.genislik + gx] > 0) {
      document.getElementById('ov-harita')!.classList.remove('show');
      const yol = guvenliYolBul(gx, gy);
      if (yol.length > 0) yuruyusBaslat(yol);
    }
  };
  document.getElementById('ov-harita')!.classList.add('show');
}

function merdivenInAnimasyonlu(azikYe: boolean): void {
  const perde = document.getElementById('kat-gecis')!;
  const baslikEl = document.getElementById('kat-gecis-baslik')!;
  const altEl = document.getElementById('kat-gecis-alt')!;
  const hedefKat = durum.kat + 1;
  baslikEl.textContent = `${hedefKat}. KATA İNİLİYOR`;
  altEl.textContent = azikYe ? 'Azık yenildi · Merdivenden iniliyor…' : 'Merdivenden iniliyor…';
  ses.cal('merdiven', 2);
  perde.classList.add('aktif');

  window.setTimeout(() => {
    eylemUygula({ tur: 'merdiven_in', azikYe });
    const bolgeAd = VERI.bolgeler.find((b) => b.id === durum.bolgeId)?.ad ?? 'Zindan';
    baslikEl.textContent = `${bolgeAd.toUpperCase()} · KAT ${durum.kat}`;
    altEl.textContent = durum.kat % 4 === 0 ? 'Bölge Boss Arenası' : 'Yeni kat hazır';
    window.setTimeout(() => {
      perde.classList.remove('aktif');
    }, 340);
  }, 300);
}

function merdivenModalAc(): void {
  const kalan = kattaKalanlar(durum);
  const o = durum.oyuncu;
  const azikUygun = o.azik > 0 && o.can < o.enCokCan;
  const kutu = document.getElementById('merdiven-icerik')!;
  kutu.innerHTML = `
    <div class="sheet-head"><h2>${durum.kat + 1}. KATA İN</h2><button class="close-x" id="md-iptal">✕</button></div>
    <div class="ins-desc">Merdiven tek yönlüdür; geri dönülemez.</div>
    <div class="item-stat-list">
      <div class="is-row"><span class="lbl">Görülüp alınmamış eşya</span><span class="val">${kalan.esya}</span></div>
      <div class="is-row"><span class="lbl">Kalan canlı düşman</span><span class="val">${kalan.canavar}</span></div>
      <div class="is-row"><span class="lbl">Can / Azık</span><span class="val good">${o.can} / ${o.enCokCan} · ${o.azik} Azık</span></div>
    </div>
    ${azikUygun ? `<button class="ibtn gold" id="md-azik">Azık Ye (+%50 Can) ve İn</button>` : ''}
    <button class="ibtn primary" id="md-in">${durum.kat + 1}. Kata İn</button>
  `;
  document.getElementById('md-iptal')!.onclick = () => document.getElementById('ov-merdiven')!.classList.remove('show');
  document.getElementById('md-in')!.onclick = () => {
    document.getElementById('ov-merdiven')!.classList.remove('show');
    merdivenInAnimasyonlu(false);
  };
  document.getElementById('md-azik')?.addEventListener('click', () => {
    document.getElementById('ov-merdiven')!.classList.remove('show');
    merdivenInAnimasyonlu(true);
  });
  document.getElementById('ov-merdiven')!.classList.add('show');
}

function dukkanModalAc(): void {
  const o = durum.oyuncu;
  const urunler = durum.dukkan ?? [];
  const kutu = document.getElementById('dukkan-icerik')!;
  kutu.innerHTML = `
    <div class="sheet-head">
      <div><h2>TÜCCAR DÜKKANI</h2><div class="sub-line" style="color:var(--gold)">Altın: ${o.altin}</div></div>
      <button class="close-x" id="dk-kapat">✕</button>
    </div>
    ${urunler
      .map((u) => {
        const img = u.orsTasi ? OYUN_GORSEL.tas : u.azik ? OYUN_GORSEL.sifa : esyaSimgeYolu(u.esya?.veriId ?? 'sifa');
        const efs = u.esya?.efsun ? efsunBul(u.esya.efsun)?.ad : null;
        return `
        <div class="dukkan-satir${u.satildi ? ' satildi' : ''}">
          <img src="${img}" alt="">
          <div style="flex:1;min-width:0">
            <div style="font-size:12px;font-weight:800;color:var(--parchment)">${u.ad}</div>
            ${efs ? `<div style="font-size:9.5px;color:#d6b8ff">✦ Efsunlu: ${efs}</div>` : ''}
          </div>
          <button class="ibtn gold" style="padding:5px 9px;font-size:10.5px" data-al="${u.id}" ${u.satildi || o.altin < u.fiyat ? 'disabled' : ''}>${u.satildi ? 'Alındı' : `${u.fiyat} 🪙`}</button>
        </div>`;
      })
      .join('')}
  `;
  document.getElementById('dk-kapat')!.onclick = () => document.getElementById('ov-dukkan')!.classList.remove('show');
  kutu.querySelectorAll<HTMLButtonElement>('[data-al]').forEach((b) => {
    b.onclick = () => {
      if (eylemUygula({ tur: 'satin_al', urunId: Number(b.dataset.al) })) dukkanModalAc();
    };
  });
  document.getElementById('ov-dukkan')!.classList.add('show');
}

function kazanModalAc(): void {
  const o = durum.oyuncu;
  const kalan = durum.kazanKalan ?? 0;
  const iksirIdler = ['sifa', 'oz_iksiri', 'ates_i', 'buz_i', 'gaz_i'];

  // Çantadaki uyumlu iksirleri tek tek yuva dizisine aç (örn. 2× Sıvı Ateş -> 2 yuva doldurur!)
  const iksirHavuz = (haric: string): { veriId: string; ad: string }[] => {
    const out: { veriId: string; ad: string }[] = [];
    for (const e of o.canta) {
      if (!iksirIdler.includes(e.veriId) || e.veriId === haric) continue;
      for (let k = 0; k < e.adet; k++) out.push({ veriId: e.veriId, ad: e.ad });
    }
    return out;
  };
  const nadirHavuz = o.canta.filter((e) => e.nadirlik === 'nadir').map((e) => ({ veriId: e.veriId, ad: e.ad }));
  const gazVar = o.canta.find((e) => e.veriId === 'gaz_i');

  interface KazanYuva {
    tur: 'var' | 'gri' | 'siluet' | 'sonuc';
    img: string;
    veriId?: string;
    ad: string;
    durumYazi: string;
  }

  const slotHtml = (y: KazanYuva) => {
    const sem = y.veriId ? iksirSembolHtml(y.veriId) : '';
    const sinif = y.tur === 'var' ? 'var' : y.tur === 'gri' ? 'gri' : y.tur === 'siluet' ? 'siluet' : '';
    const extraStil = y.tur === 'sonuc' ? ' style="border-color:var(--brass-hi)"' : '';
    return `<button type="button" class="kf-slot ${sinif}"${extraStil} data-kbilgi="${y.ad} — ${y.durumYazi}"><img src="${y.img}" alt="">${sem}${y.tur === 'siluet' ? '<span class="kf-soru">?</span>' : ''}</button>`;
  };

  const sifaHav = iksirHavuz('sifa');
  const ozHav = iksirHavuz('oz_iksiri');

  const tarifler: {
    id: 'sifa_yap' | 'oz_yap' | 'bicak_yap' | 'ors_yap';
    ad: string;
    girdiler: KazanYuva[];
    cikti: KazanYuva;
    yeter: boolean;
  }[] = [
    {
      id: 'sifa_yap',
      ad: 'Şifa İksiri',
      girdiler: [0, 1].map((i) =>
        sifaHav[i]
          ? { tur: 'var', img: esyaSimgeYolu(sifaHav[i].veriId), veriId: sifaHav[i].veriId, ad: sifaHav[i].ad, durumYazi: 'Çantanda var ✓' }
          : { tur: 'siluet', img: OYUN_GORSEL.iksir2, ad: 'Herhangi bir iksir', durumYazi: 'Çantanda eksik' }
      ),
      cikti: { tur: 'sonuc', img: OYUN_GORSEL.sifa, veriId: 'sifa', ad: 'Şifa İksiri', durumYazi: 'Sonuç: +45% Can, zehir/kanama siler' },
      yeter: sifaHav.length >= 2,
    },
    {
      id: 'oz_yap',
      ad: 'Öz İksiri',
      girdiler: [0, 1].map((i) =>
        ozHav[i]
          ? { tur: 'var', img: esyaSimgeYolu(ozHav[i].veriId), veriId: ozHav[i].veriId, ad: ozHav[i].ad, durumYazi: 'Çantanda var ✓' }
          : { tur: 'siluet', img: OYUN_GORSEL.iksir3, ad: 'Herhangi bir iksir', durumYazi: 'Çantanda eksik' }
      ),
      cikti: { tur: 'sonuc', img: OYUN_GORSEL.iksir3, veriId: 'oz_iksiri', ad: 'Öz İksiri', durumYazi: 'Sonuç: Özü doldurur, CD -5 tur' },
      yeter: ozHav.length >= 2,
    },
    {
      id: 'bicak_yap',
      ad: '4× Fırlatma Bıçağı',
      girdiler: [
        gazVar
          ? { tur: 'var', img: esyaSimgeYolu('gaz_i'), veriId: 'gaz_i', ad: 'Zehirli Buhar', durumYazi: `Çantanda var (×${gazVar.adet}) ✓` }
          : { tur: 'gri', img: esyaSimgeYolu('gaz_i'), veriId: 'gaz_i', ad: 'Zehirli Buhar', durumYazi: 'Tam olarak bu iksir gerekli (yok)' },
      ],
      cikti: { tur: 'sonuc', img: OYUN_GORSEL.bicak, ad: '4× Fırlatma Bıçağı', durumYazi: 'Sonuç: 4 adet fırlatma bıçağı' },
      yeter: Boolean(gazVar),
    },
    {
      id: 'ors_yap',
      ad: '+1 Örs Taşı',
      girdiler: [0, 1].map((i) =>
        nadirHavuz[i]
          ? { tur: 'var', img: esyaSimgeYolu(nadirHavuz[i].veriId), veriId: nadirHavuz[i].veriId, ad: nadirHavuz[i].ad, durumYazi: 'Çantanda var ✓' }
          : { tur: 'siluet', img: OYUN_GORSEL.kilic, ad: 'Herhangi nadir eşya', durumYazi: 'Çantanda eksik' }
      ),
      cikti: { tur: 'sonuc', img: OYUN_GORSEL.tas, ad: 'Örs Taşı', durumYazi: 'Sonuç: Bir ekipmanı +1 yükseltir' },
      yeter: nadirHavuz.length >= 2,
    },
  ];

  // Envanter ve Olmayanlar küçük görsel şeritleri
  const simyaMalzemeler: { veriId: string; ad: string; img: string; adet: number }[] = [
    ...iksirIdler.map((id) => {
      const tb = tuketimBul(id);
      const adet = o.canta.filter((e) => e.veriId === id).reduce((t, e) => t + e.adet, 0);
      return { veriId: id, ad: tb?.ad ?? id, img: esyaSimgeYolu(id), adet };
    }),
    {
      veriId: '__nadir__',
      ad: 'Nadir Ekipman',
      img: nadirHavuz[0] ? esyaSimgeYolu(nadirHavuz[0].veriId) : OYUN_GORSEL.kilic,
      adet: nadirHavuz.length,
    },
  ];
  const varOlanlar = simyaMalzemeler.filter((m) => m.adet > 0);
  const olmayanlar = simyaMalzemeler.filter((m) => m.adet === 0);

  const miniSlotHtml = (m: { veriId: string; ad: string; img: string; adet: number }, yokMu: boolean) => {
    const sem = m.veriId !== '__nadir__' ? iksirSembolHtml(m.veriId) : '';
    const bilgi = yokMu ? `${m.ad} — Çantanda yok` : `${m.ad} — Çantanda ×${m.adet}`;
    return `<button type="button" class="kazan-mini-slot${yokMu ? ' yok' : ''}" data-kbilgi="${bilgi}"><img src="${m.img}" alt="">${!yokMu ? `<span class="km-adet">${m.adet}</span>` : ''}${sem}</button>`;
  };

  const kutu = document.getElementById('kazan-icerik')!;
  kutu.innerHTML = `
    <div class="sheet-head">
      <div><h2>SİMYA KAZANI</h2><div class="sub-line">Kalan Kullanım Hakkı: ${kalan}</div></div>
      <button class="close-x" id="kz-kapat">✕</button>
    </div>
    <div class="kazan-envanter-kutu">
      <div class="kazan-env-satir">
        <span class="kazan-env-etiket">Envanter:</span>
        <div class="kazan-env-ikonlar">${varOlanlar.length ? varOlanlar.map((m) => miniSlotHtml(m, false)).join('') : '<span class="sub-line" style="margin:0">Malzeme yok</span>'}</div>
      </div>
      ${
        olmayanlar.length
          ? `<div class="kazan-env-satir">
              <span class="kazan-env-etiket eksik">Olmayanlar:</span>
              <div class="kazan-env-ikonlar">${olmayanlar.map((m) => miniSlotHtml(m, true)).join('')}</div>
            </div>`
          : ''
      }
    </div>
    <div class="kazan-secili-bilgi" id="kazan-secili-bilgi">Herhangi bir simgeye dokunarak adını gör</div>
    ${tarifler
      .map((t) => {
        const hazir = kalan > 0 && t.yeter;
        return `
      <div class="kazan-kart${hazir ? ' uygun' : ''}">
        <div class="kazan-formul">
          <div class="kazan-gorsel">
            ${slotHtml(t.cikti)}
            <span class="kf-ok">=</span>
            ${t.girdiler.map((g, idx) => `${idx > 0 ? '<span class="kf-ok">+</span>' : ''}${slotHtml(g)}`).join('')}
          </div>
          <button class="ibtn primary" style="padding:5px 10px;font-size:10.5px" data-tarif="${t.id}" ${!hazir ? 'disabled' : ''}>Kaynat</button>
        </div>
      </div>`;
      })
      .join('')}
  `;
  document.getElementById('kz-kapat')!.onclick = () => document.getElementById('ov-kazan')!.classList.remove('show');
  const bilgiEl = document.getElementById('kazan-secili-bilgi')!;
  kutu.querySelectorAll<HTMLButtonElement>('[data-kbilgi]').forEach((b) => {
    const goster = () => {
      bilgiEl.textContent = b.dataset.kbilgi!;
    };
    b.onclick = goster;
    b.onmouseenter = goster;
  });
  kutu.querySelectorAll<HTMLButtonElement>('[data-tarif]').forEach((b) => {
    b.onclick = () => {
      if (eylemUygula({ tur: 'kazan_birlestir', tarif: b.dataset.tarif as 'sifa_yap' | 'oz_yap' | 'bicak_yap' | 'ors_yap' })) kazanModalAc();
    };
  });
  document.getElementById('ov-kazan')!.classList.add('show');
}

function profilModalAc(): void {
  const p = profilYukle();
  const kutu = document.getElementById('profil-icerik')!;
  const basListe = VERI.basarimlar.slice(0, 10);
  kutu.innerHTML = `
    <div class="sheet-head">
      <div><h2>BAŞARIMLAR &amp; GEÇMİŞ</h2><div class="sub-line">${p.basarimlar.length} / ${VERI.basarimlar.length} başarım açıldı</div></div>
      <button class="close-x" id="pr-kapat">✕</button>
    </div>
    <div class="yet-bolum-baslik">Son Koşular (${p.gecmis.length})</div>
    <div class="item-stat-list" style="max-height:110px;overflow-y:auto">
      ${
        p.gecmis.length
          ? p.gecmis
              .map(
                (k) => `<div class="is-row"><span class="lbl">${k.kokenAd} ${k.sinifAd} · K${k.kat}</span><span class="val ${k.sonuc === 'zafer' ? 'good' : 'warn'}">${k.sonuc === 'zafer' ? 'ZAFER' : 'Öldü'} · ${k.puan}p</span></div>`
              )
              .join('')
          : `<div class="sub-line">Henüz tamamlanan koşu yok</div>`
      }
    </div>
    <div class="yet-bolum-baslik">Başarımlar</div>
    <div style="display:flex;flex-direction:column;gap:5px;max-height:170px;overflow-y:auto">
      ${basListe
        .map((b) => {
          const acik = p.basarimlar.includes(b.id);
          return `<div class="yet-kart${acik ? '' : ' kilitli'}" style="padding:6px 8px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="yet-ad" style="color:${acik ? 'var(--gold)' : 'var(--muted)'}">${acik ? '🏆 ' : '🔒 '}${b.ad}</span>
              <span class="yet-tur${acik ? ' pasif' : ''}">${acik ? 'Açık' : 'Kilitli'}</span>
            </div>
            <div class="yet-kisa" style="white-space:normal">${b.kosul}</div>
          </div>`;
        })
        .join('')}
    </div>
  `;
  document.getElementById('pr-kapat')!.onclick = () => document.getElementById('ov-profil')!.classList.remove('show');
  document.getElementById('ov-profil')!.classList.add('show');
}

function yadigarModalAc(): void {
  const secenekler = durum.oyuncu.bekleyenYadigarSecimi ?? [];
  if (!secenekler.length) return;
  const kutu = document.getElementById('yadigar-icerik')!;
  kutu.innerHTML = `
    <div class="sheet-head">
      <div><h2 style="color:var(--gold)">BÖLGE YADİGÂRI SEÇ</h2><div class="sub-line">Koşu boyunca kalıcı güç (3 seçenekten 1'i)</div></div>
    </div>
    ${secenekler
      .map((id) => {
        const yv = yadigarBul(id);
        return `
        <button class="yadigar-kart" data-yad="${id}">
          <div style="font-size:13px;font-weight:900;color:var(--gold)">✦ ${yv?.ad ?? id}</div>
          <div style="font-size:11px;color:#d3ddf2;line-height:1.35">${yv?.aciklama ?? ''}</div>
        </button>`;
      })
      .join('')}
  `;
  kutu.querySelectorAll<HTMLButtonElement>('[data-yad]').forEach((b) => {
    b.onclick = () => {
      document.getElementById('ov-yadigar')!.classList.remove('show');
      eylemUygula({ tur: 'yadigar_sec', yadigarId: b.dataset.yad! });
    };
  });
  document.getElementById('ov-yadigar')!.classList.add('show');
}

function canavarBilgiAc(c: CanavarOrnek): void {
  const on = vurusOnizle(durum, c);
  document.getElementById('bilgi-icerik')!.innerHTML = `
    <div class="sheet-head">
      <div><h2>${c.ad}</h2><div class="sub-line" style="color:${c.isaretli ? '#ff99ab' : 'var(--muted)'}">${c.isaretli ? `1 tur sonra ${c.isaretli.etiket}!` : c.durum === 'uyuyor' ? 'Uyuyor (Sürpriz vuruş!)' : 'Seni kovalıyor'}</div></div>
      <button class="close-x" id="bi-kapat">✕</button>
    </div>
    <div class="item-stat-list">
      <div class="is-row"><span class="lbl">Can / Zırh</span><span class="val">${c.can} / ${c.enCokCan} · Zırh ${c.zirh}</span></div>
      <div class="is-row"><span class="lbl">Saldırı Hasarı</span><span class="val warn">${Math.floor(c.hasar * 0.8)} – ${Math.ceil(c.hasar * 1.2)}</span></div>
      <div class="is-row"><span class="lbl">Senin Vuruşun</span><span class="val cyan">%${on.isabet} isabet · ${on.enAz} – ${on.enCok} hasar</span></div>
    </div>
  `;
  document.getElementById('bi-kapat')!.onclick = () => document.getElementById('ov-bilgi')!.classList.remove('show');
  document.getElementById('ov-bilgi')!.classList.add('show');
}

function anaMenuyeDon(): void {
  yuruyusDurdur();
  nisanIptal();
  document.querySelectorAll<HTMLElement>('.overlay.show').forEach((ov) => ov.classList.remove('show'));
  sinifSecimCiz();
  const devamBtn = document.getElementById('ana-devam') as HTMLButtonElement;
  if (durum.sonuc === 'devam') {
    devamBtn.style.display = 'block';
    devamBtn.textContent = `Devam Et · ${durum.oyuncu.ad} · Kat ${durum.kat} (${durum.oyuncu.can}/${durum.oyuncu.enCokCan})`;
    devamBtn.onclick = () => {
      document.getElementById('ana-ekran')!.classList.remove('show');
    };
  } else {
    devamBtn.style.display = 'none';
  }
  document.getElementById('ana-ekran')!.classList.add('show');
}

function sonEkranGoster(): void {
  const zafer = durum.sonuc === 'zafer';
  const kutu = document.getElementById('son-icerik')!;
  kutu.className = `rpg-sheet ${zafer ? 'zafer' : 'olum'}`;
  kutu.innerHTML = `
    <h2 style="font-family:Georgia,serif;font-size:20px;color:${zafer ? 'var(--gold)' : 'var(--danger)'}">${zafer ? 'ZAFER · ZİNDAN FETHEDİLDİ' : `${durum.kat}. KATTA ÖLDÜN`}</h2>
    <div class="ins-desc">${zafer ? 'Bütün bölgeler aşıldı ve zindanın sonuna ulaşıldı!' : durum.olumNedeni}</div>
    <div class="item-stat-list">
      <div class="is-row"><span class="lbl">Puan / Tur</span><span class="val" style="color:var(--gold)">${durum.puan} · ${durum.tur} tur</span></div>
      <div class="is-row"><span class="lbl">Öldürülen / Seviye</span><span class="val">${durum.oldurulen} · Seviye ${durum.oyuncu.seviye}</span></div>
    </div>
    <div class="son-turlar">${durum.sonTurlar.slice(-12).map((s) => `<div>${s}</div>`).join('')}</div>
    <button class="ibtn gold" id="son-yeniden">Aynı Sınıfla Yeniden</button>
    <button class="ibtn" id="son-menu">Ana Menüye Dön (Sınıf Seç)</button>
  `;
  document.getElementById('son-yeniden')!.onclick = () => {
    document.getElementById('ov-son')!.classList.remove('show');
    yeniOyunBaslat();
  };
  document.getElementById('son-menu')!.onclick = () => {
    document.getElementById('ov-son')!.classList.remove('show');
    anaMenuyeDon();
  };
  document.getElementById('ov-son')!.classList.add('show');
}

function yeniOyunBaslat(): void {
  yuruyusDurdur();
  nisanIptal();
  durum = yeniKosu(Math.floor(Date.now() % 1000000), seciliSinifId, seciliKokenId);
  seciliDalId = 'ilk';
  kosuKaydet(durum);
  cizici.durumEsitle(durum, []);
  arayuzGuncelle();
  void portreleriCiz();
  document.getElementById('ana-ekran')!.classList.remove('show');
}

// Bağlantılar
document.getElementById('btn-canta')!.onclick = () => cantaAc();
document.getElementById('btn-yer-al')!.onclick = () => eylemUygula({ tur: 'yerden_al' });
document.getElementById('btn-portre')!.onclick = () => karakterModalAc();
document.getElementById('btn-harita')!.onclick = haritaModalAc;
document.getElementById('btn-merdiven')!.onclick = merdivenModalAc;
document.getElementById('btn-hamle-iptal')!.onclick = () => {
  hamleModu = false;
  cizici.hamleModuAyarla(false);
  document.getElementById('btn-hamle-iptal')!.classList.remove('show');
  arayuzGuncelle();
};
document.getElementById('btn-nisan-iptal')!.onclick = nisanIptal;
document.getElementById('btn-dock-mod')!.onclick = () => {
  dockMod = dockMod === 'beceri' ? 'kemer' : 'beceri';
  ses.cal('dugme', 1);
  arayuzGuncelle();
};
document.getElementById('btn-menu')!.onclick = () => document.getElementById('ov-menu')!.classList.add('show');
document.getElementById('m-ses')!.onclick = (e) => {
  ses.acik = !ses.acik;
  (e.target as HTMLElement).textContent = `Ses: ${ses.acik ? 'Açık' : 'Kapalı'}`;
};
document.getElementById('m-az')!.onclick = (e) => {
  cizici.hareketAzalt = !cizici.hareketAzalt;
  (e.target as HTMLElement).textContent = `Hareketi Azalt: ${cizici.hareketAzalt ? 'Açık' : 'Kapalı'}`;
};
document.getElementById('m-durul')!.onclick = () => {
  document.getElementById('ov-menu')!.classList.remove('show');
  eylemUygula({ tur: 'durul_bekle' });
};
document.getElementById('m-profil')!.onclick = () => {
  document.getElementById('ov-menu')!.classList.remove('show');
  profilModalAc();
};
document.getElementById('ana-profil')!.onclick = profilModalAc;
document.getElementById('m-hizli-yeni')!.onclick = () => {
  document.getElementById('ov-menu')!.classList.remove('show');
  yeniOyunBaslat();
};
document.getElementById('m-menu-don')!.onclick = () => {
  anaMenuyeDon();
};

if (import.meta.env.DEV) {
  const dev = document.getElementById('dev-bolum')!;
  dev.style.display = 'flex';
  dev.innerHTML = `
    <div class="sub-line" style="color:var(--cyan)">Geliştirici Test Araçları (yalnız PC)</div>
    <button class="ibtn primary" id="dev-boss">4. Kata (Balyoz) Atla</button>
    <button class="ibtn primary" id="dev-ors">+3 Örs Taşı &amp; Seviye +2</button>
  `;
  document.getElementById('dev-boss')!.onclick = () => {
    document.getElementById('ov-menu')!.classList.remove('show');
    durum.kat = 3;
    durum.oyuncu.x = durum.harita.merdivenX;
    durum.oyuncu.y = durum.harita.merdivenY;
    eylemUygula({ tur: 'merdiven_in', azikYe: false });
  };
  document.getElementById('dev-ors')!.onclick = () => {
    durum.oyuncu.orsTasi += 3;
    durum.oyuncu.bekleyenNitelikPuani += 2;
    durum.oyuncu.bekleyenYetenekPuani += 2;
    arayuzGuncelle();
  };
}

document.querySelectorAll<HTMLElement>('[data-kapat]').forEach((b) => {
  b.onclick = () => document.getElementById(b.dataset.kapat!)!.classList.remove('show');
});
document.querySelectorAll<HTMLElement>('.overlay').forEach((ov) => {
  ov.addEventListener('click', (e) => {
    if (performance.now() - sonModalAcilis < 260) return;
    if (e.target === ov && ov.id !== 'ov-son') ov.classList.remove('show');
  });
});

// Klavye kısayolları (WASD/Oklar, Shift basılı tut = Hamle, 1-2-3-4 Beceri/Kemer, Tab sekme değiştir, Boşluk/E/I/K/P/M/Esc)
window.addEventListener('keydown', (e) => {
  if (document.getElementById('ana-ekran')!.classList.contains('show')) return;
  if (e.key === 'Escape') {
    if (nisanModu) {
      nisanIptal();
      return;
    }
    const aciklar = Array.from(document.querySelectorAll<HTMLElement>('.overlay.show')).filter((el) => el.id !== 'ov-son' && el.id !== 'ov-yadigar');
    if (aciklar.length) aciklar[aciklar.length - 1].classList.remove('show');
    return;
  }
  if (document.querySelector('.overlay.show')) return;

  if (e.key === 'Shift' && !shiftBasili) {
    shiftBasili = true;
    cizici.hamleModuAyarla(true);
    arayuzGuncelle();
    return;
  }

  if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
    document.getElementById(`q${Number(e.key) - 1}`)?.click();
    return;
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    dockMod = dockMod === 'beceri' ? 'kemer' : 'beceri';
    ses.cal('dugme', 1);
    arayuzGuncelle();
    return;
  }

  const yonTur = shiftBasili || hamleModu ? 'hamle' : 'yuru';
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') eylemUygula({ tur: yonTur, x: durum.oyuncu.x, y: durum.oyuncu.y - 1 });
  else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') eylemUygula({ tur: yonTur, x: durum.oyuncu.x, y: durum.oyuncu.y + 1 });
  else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') eylemUygula({ tur: yonTur, x: durum.oyuncu.x - 1, y: durum.oyuncu.y });
  else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') eylemUygula({ tur: yonTur, x: durum.oyuncu.x + 1, y: durum.oyuncu.y });
  else if (e.key === ' ') { e.preventDefault(); eylemUygula({ tur: 'bekle' }); }
  else if (e.key === 'e' || e.key === 'E') document.getElementById('act-kesfet')?.click();
  else if (e.key === 'i' || e.key === 'I') cantaAc();
  else if (e.key === 'k' || e.key === 'K') karakterModalAc('yet');
  else if (e.key === 'p' || e.key === 'P') karakterModalAc('stat');
  else if (e.key === 'm' || e.key === 'M') haritaModalAc();
});

const shiftBirak = () => {
  if (!shiftBasili) return;
  shiftBasili = false;
  if (!hamleModu) cizici.hamleModuAyarla(false);
  arayuzGuncelle();
};
window.addEventListener('keyup', (e) => {
  if (e.key === 'Shift') shiftBirak();
});
window.addEventListener('blur', shiftBirak);

// Başlat
sinifSecimCiz();
void cizici
  .kur(document.getElementById('harita-alan')!)
  .then(() => {
    sinifSecimCiz();
    const kayit = kosuYukle();
    const devamBtn = document.getElementById('ana-devam') as HTMLButtonElement;
    if (kayit.durum && kayit.durum.sonuc === 'devam') {
      durum = kayit.durum;
      if (!durum.bolgeId) durum.bolgeId = 'mahzen';
      if (!durum.bolgeRotasi) durum.bolgeRotasi = ['mahzen', 'bataklik', 'dokumhane', 'buz', 'bosluk'];
      devamBtn.style.display = 'block';
      devamBtn.textContent = `Devam Et · ${durum.oyuncu.ad} · Kat ${durum.kat} (${durum.oyuncu.can}/${durum.oyuncu.enCokCan})`;
      devamBtn.onclick = () => {
        cizici.durumEsitle(durum, []);
        arayuzGuncelle();
        void portreleriCiz();
        document.getElementById('ana-ekran')!.classList.remove('show');
      };
    }
    document.getElementById('ana-yeni')!.onclick = yeniOyunBaslat;
    cizici.durumEsitle(durum, []);
    arayuzGuncelle();
    void portreleriCiz();
  })
  .catch((hata) => {
    const ozet = document.getElementById('sinif-ozet');
    if (ozet) ozet.textContent = `Başlatma hatası: ${hata instanceof Error ? hata.message : String(hata)}`;
  });

// Çevrimdışı PWA desteği (yalnız HTTPS / GitHub Pages üzerinde etkinleşir)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
