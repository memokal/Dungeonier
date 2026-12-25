import './stil.css';
import { ZindanSahnesi, type EfektSahnesi, type SinifId } from './sahne';
import { ses } from '../ekran/ses';
import { GORSEL_VERI } from './kaynaklar';

const SINIFLAR: { id: SinifId; ad: string; unvan: string }[] = [
  { id: 'cengaver', ad: 'Cengâver', unvan: 'Yakın dövüş · Öfke' },
  { id: 'golge', ad: 'Gölge', unvan: 'Sürpriz · Zehir' },
  { id: 'avci', ad: 'Avcı', unvan: 'Menzil · Kurt' },
  { id: 'elementci', ad: 'Elementçi', unvan: 'Ateş · Buz · Yıldırım' },
  { id: 'olucagiran', ad: 'Ölüçağıran', unvan: 'Ordu · Lanet' },
  { id: 'runkar', ad: 'Rünkâr', unvan: 'Damga · Kutsal' },
];

const EFEKTLER: { id: EfektSahnesi; ad: string }[] = [
  { id: 'vurus', ad: 'Kalkan Darbesi' },
  { id: 'ates', ad: 'Ateş Topu' },
  { id: 'simsek', ad: 'Zincir Yıldırım' },
  { id: 'buz', ad: 'Dondur & Parçala' },
  { id: 'gaz', ad: 'Gaz Patlaması' },
  { id: 'deprem', ad: 'Deprem (Zirve)' },
];

const kok = document.getElementById('kok')!;
kok.innerHTML = `
<div class="duzen">
  <div class="tel-sar">
    <div id="tel" class="tel">
      <!-- TAM EKRAN CANLI PIXIJS 8 ZİNDAN SAHNESİ -->
      <main id="hrt" class="hrt-alan"></main>

      <!-- SOL ÜST YÜZER KARAKTER PORTRE + EĞİMLİ CAN/ÖZ BARI -->
      <div class="hud-top-left">
        <div class="hero-frame" id="btnHeroPortrait" title="Karakter Statları">
          <canvas id="hudHeroCanvas" width="80" height="80"></canvas>
          <div class="portrait-xp"><div class="portrait-xp-fill"></div></div>
          <div class="lvl-badge">3</div>
        </div>
        <div class="vital-stack">
          <div class="hp-shell">
            <div class="hp-fill" id="can-dol" style="width:75%"></div>
            <div class="shield-fill" id="kalk-dol" style="left:75%;width:14%"></div>
            <div class="bar-num" id="can-yazi">42 + 8 / 56</div>
          </div>
          <div class="mp-shell">
            <div class="mp-fill" id="oz-dol" style="width:75%"></div>
            <div class="bar-num" id="oz-yazi">9 / 12 Öz</div>
          </div>
          <div class="status-badges">
            <span class="s-chip shield">Kalkan 2</span>
            <span class="s-chip torch">Meşale</span>
          </div>
        </div>
      </div>

      <!-- SAĞ ÜST YÜZER ARAÇLAR & KAT GÖSTERGESİ -->
      <div class="hud-top-right">
        <div class="top-tools-row">
          <button class="top-tool bevel" id="btn-yenile-hud" title="Odayı yenile">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
          </button>
          <button class="top-tool bevel" id="btn-item-popup" title="Örnek Eşya Kartı">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>
          </button>
          <button class="top-tool bevel" id="btn-stat-hud" title="Karakter Statları">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
          </button>
        </div>
        <div class="floor-pill">
          <span>Eski Mahzen · K2</span>
          <span class="floor-pips"><i class="done"></i><i class="now"></i><i></i><i class="boss"></i></span>
        </div>
        <div id="fps" class="fps-chip">60 FPS</div>
      </div>

      <!-- YÜZER OLAY GÜNLÜĞÜ (HARİTAYI ÖRTMEZ) -->
      <div id="gunluk" class="floating-log">
        <div class="log-line old">Eski Mahzen 2. kata indin. Meşaleler yanıyor.</div>
        <div class="log-line memory">Kareye dokunup yürü · Gobline dokun · Alttan beceri dene</div>
      </div>

      <!-- ALT BAŞPARMAK YÜZER DOCK -->
      <div class="bottom-dock">
        <div class="dock-group dock-actions">
          <button class="tool-btn bevel" id="a-bekle" title="Bekle (1 tur)">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.17a2 2 0 0 0-.59-1.41L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22"/><path d="M7 2v4.17a2 2 0 0 0 .59 1.41L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/></svg>
          </button>
          <button class="tool-btn bevel" id="a-siper" title="Siper Al (1 Nefes)">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </button>
          <button class="tool-btn bevel nefes-btn" id="a-teknik" title="Silah Tekniği / Hamle (Nefes)">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            <span class="nefes-cnt" id="nefes-yazi">3</span>
          </button>
        </div>

        <div class="dock-group dock-bag-cluster">
          <button class="page-switch-btn" id="btn-mod" title="Beceri / Kemer Sekmesi">
            <span class="page-quad active" id="tab-beceri">BECERİ</span>
            <span class="page-quad kemer" id="tab-kemer">KEMER</span>
          </button>
          <button class="q-btn" id="q0"></button>
          <button class="q-btn" id="q1"></button>
          <button class="q-btn" id="q2"></button>
          <button class="q-btn" id="q3"></button>
          <button class="bag-btn" id="btn-canta" title="Çanta">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span class="bag-cnt">6</span>
          </button>
        </div>
      </div>

      <!-- ÇANTA MODALI (ÇİFT PAHLI PİRİNÇ ÇERÇEVE) -->
      <div class="overlay" id="canta-overlay">
        <div class="rpg-sheet">
          <div class="sheet-head">
            <div>
              <h2>ÇANTA · KAT 2</h2>
              <div class="sub-line">6 / 24 yuva · KUV 11 · ÇEV 8 · ZİH 6</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <span class="gold-inline">145 Altın</span>
              <button class="close-x" id="canta-kapat">✕</button>
            </div>
          </div>

          <div class="bag-hero-row">
            <div class="slot nadir" id="slot-silah"><span class="s-lbl">Silah</span><img src="./kaynaklar/gecici/kilic.png" alt=""><span class="s-tag">+1</span></div>
            <div class="slot"><span class="s-lbl">Yan</span><img src="./kaynaklar/gecici/kalkan.png" alt=""></div>
            <div class="bag-hero-stage"><canvas id="canta-kisi" width="80" height="80"></canvas></div>
            <div class="slot"><span class="s-lbl">Baş</span><img src="./kaynaklar/gecici/s_armor.png" alt=""></div>
            <div class="slot essiz"><span class="s-lbl">Zırh</span><img src="./kaynaklar/gecici/zirh2.png" alt=""><span class="s-tag">+2</span></div>
            <div class="slot"><span class="s-lbl">Tıls</span><img src="./kaynaklar/gecici/kolye.png" alt=""></div>
            <div class="slot nadir"><span class="s-lbl">Yad</span></div>
            <div class="slot"><span class="s-lbl">Yüz</span><img src="./kaynaklar/gecici/yuzuk.png" alt=""></div>
            <div class="slot"><span class="s-lbl">Yüz</span></div>
          </div>

          <div class="bag-tabs">
            <button class="tab-btn active">Tümü</button>
            <button class="tab-btn">Ekipman</button>
            <button class="tab-btn">Tüketim</button>
            <button class="tab-btn">Yadigâr</button>
          </div>

          <div class="inv-grid">
            <div class="slot nadir" id="inv-gurz" title="Detay için tıkla"><img src="./kaynaklar/gecici/topuz2.png" alt=""><span class="s-tag">+2</span></div>
            <div class="slot"><img src="./kaynaklar/gecici/sifa.png" alt=""><span class="s-tag">2</span></div>
            <div class="slot"><img src="./kaynaklar/gecici/tomar.png" alt=""><span class="s-tag">2</span></div>
            <div class="slot lanetli"><img src="./kaynaklar/gecici/bicak.png" alt=""><span class="s-tag">+2</span></div>
            <div class="slot"><img src="./kaynaklar/gecici/iksir2.png" alt=""><span class="s-tag">1</span></div>
            <div class="slot"></div><div class="slot"></div><div class="slot"></div><div class="slot"></div><div class="slot"></div>
          </div>
          <div class="sub-line" style="text-align:center">Detay kartını görmek için <strong>+2 Gürz</strong> eşyasına dokun</div>
        </div>
      </div>

      <!-- EŞYA DETAY POP-UP (DUNGEON MEMORIES BİREBİR ÇERÇEVE & KART!) -->
      <div class="overlay popup-layer" id="esya-overlay">
        <div class="rpg-sheet" style="max-width:308px">
          <div class="ins-head">
            <div class="ins-icon"><img src="./kaynaklar/gecici/topuz2.png" alt=""></div>
            <div>
              <div class="ins-title">İten Demir Gürz (+2)</div>
              <div class="ins-sub">Silah · Topuz · Nadir</div>
            </div>
          </div>
          <div class="ins-desc">Ağır başlıklı zırh delen topuz; vuruşta düşmanı geriye savurur.</div>
          <div class="item-stat-list">
            <div class="is-primary"><span>Hasar (Ezme)</span><span>11 – 15</span></div>
            <div class="is-row"><span class="lbl">Ölçekleme</span><span class="val">Kuvvet (KUV 8)</span></div>
            <div class="is-row"><span class="lbl">Zırh Delme</span><span class="val cyan">%50 Zırh Yok Sayar</span></div>
            <div class="is-row"><span class="lbl">Mevcut Silaha Fark</span><span class="val good">+3 Hasar · +%50 Delme</span></div>
            <div class="is-row"><span class="lbl">İsabet Farkı</span><span class="val warn">%95 → %90</span></div>
            <div class="is-passives">✦ Efsun (İten): İsabetli vuruşta hedefi 1 kare geri iter.</div>
          </div>
          <div class="act-grid">
            <button class="ibtn primary" id="esya-kusan">Kuşan</button>
            <button class="ibtn gold" id="esya-kemer">Kemere Ata</button>
            <button class="ibtn" id="esya-firlat">Fırlat</button>
            <button class="ibtn danger" id="esya-kapat">Kapat</button>
          </div>
        </div>
      </div>

      <!-- KARAKTER STATLARI MODALI -->
      <div class="overlay" id="stat-overlay">
        <div class="rpg-sheet" style="max-width:316px">
          <div class="sheet-head">
            <div>
              <h2>KARAKTER STATLARI</h2>
              <div class="sub-line" id="stat-sinif-alt">Cengâver · Seviye 3 · Eski Mahzen</div>
            </div>
            <button class="close-x" id="stat-kapat">✕</button>
          </div>
          <div class="item-stat-list">
            <div class="is-primary" style="color:var(--parchment)"><span>Temel Nitelikler</span><span style="color:var(--gold)">KUV 11 · ÇEV 8 · ZİH 6</span></div>
            <div class="is-row"><span class="lbl">Silah Hasarı</span><span class="val">8 – 11</span></div>
            <div class="is-row"><span class="lbl">Beceri Gücü (BG)</span><span class="val cyan">10.6</span></div>
            <div class="is-row"><span class="lbl">Zırh / Kaçınma</span><span class="val good">4 Zırh · %14 Kaçınma</span></div>
            <div class="is-row"><span class="lbl">İsabet / Kritik</span><span class="val">%98 · %9 (×1.5)</span></div>
            <div class="is-row"><span class="lbl">Nefes / Görüş</span><span class="val">3 Nefes · 8 Kare</span></div>
          </div>
          <button class="ibtn gold" id="stat-tamam">Tamam</button>
        </div>
      </div>

      <!-- CANAVAR BİLGİ KARTI (HARİTAYI AÇIK BIRAKAN ALT PİRİNÇ KART) -->
      <div class="overlay bottom-sheet" id="bilgi-overlay">
        <div class="rpg-sheet" style="max-width:356px">
          <div class="sheet-head" style="padding-bottom:6px">
            <div>
              <h2 id="bilgi-ad">Goblin Savaşçı</h2>
              <div class="sub-line" id="bilgi-durum" style="color:#ff99ab">Ağır vuruş hazırlıyor (6–10 hasar)</div>
            </div>
            <button class="close-x" id="bilgi-kapat">✕</button>
          </div>
          <div class="item-stat-list" style="padding:7px 10px">
            <div class="is-row"><span class="lbl">Can</span><span class="val" id="bilgi-can">28 / 28</span></div>
            <div class="is-row"><span class="lbl">Saldırı / Zırh</span><span class="val">4 – 6 · Zırh 0</span></div>
            <div class="is-row"><span class="lbl">Zayıf Yön</span><span class="val good">Ateş +%25</span></div>
          </div>
        </div>
      </div>
    </div>

    <div class="tus-grup">
      <button class="ibtn boy-btn" data-boy="320">340×680</button>
      <button class="ibtn boy-btn sec" data-boy="360">384×800</button>
      <button class="ibtn boy-btn" data-boy="430">420×840</button>
      <button id="btn-ses" class="ibtn sec">Ses: Açık</button>
      <button id="btn-az" class="ibtn">Hareketi Azalt: Kapalı</button>
    </div>
  </div>

  <aside class="panel-sag">
    <section class="kutu">
      <h1>Dungeonier · Yenilenen Arayüz &amp; Efektler</h1>
      <p>Arayüz <strong>Dungeon Memories</strong>'in dövme taş + çift pahlı pirinç + tam ekran yüzer HUD diline geçirildi. Çizicideki her kare bellek ayırması ve donma (hit-stop) kaldırıldı; 6 efektin her biri artık tamamen ayrı ve çok aşamalı çalışıyor.</p>
    </section>

    <section class="kutu">
      <h3>1. Canlı Sınıf &amp; 6 Ayrı Efekt Testi</h3>
      <p>Efektleri sırayla dene: Kalkan Darbesi (geri itme + sersem), Ateş Topu (uçan mermi + duman), Zincir Yıldırım (çatallı şimşek), Dondur &amp; Parçala (buz prizması + kıymık), Gaz Patlaması (9 kare bulut + domino patlama), Deprem (sıçrama + yarık + kaya).</p>
      <div id="sinif-tuslar" class="tus-grup"></div>
      <div id="efekt-tuslar" class="tus-grup"></div>
    </section>

    <section class="kutu">
      <h3>2. Arayüz Ekranlarını Hızlı İncele</h3>
      <div class="tus-grup">
        <button class="ibtn gold" id="pc-canta">Çanta Modalı</button>
        <button class="ibtn primary" id="pc-esya">Eşya Detay Kartı</button>
        <button class="ibtn" id="pc-stat">Karakter Statları</button>
        <button class="ibtn" id="pc-yenile">Odayı Yenile</button>
      </div>
    </section>

    <section class="kutu">
      <h3>3. Stil Adayı Seçimi (stil.png için)</h3>
      <p>Beğendiğin adayı söyle, kalan bütün görselleri ona göre üretelim.</p>
      <div class="stil-izgara">
        <div class="stil-kart" data-stil="1">
          <div class="ust-satir"><strong>Stil 1</strong><span class="rozet">Fitilli fıçı · keskin goblin</span></div>
          <img src="./kaynaklar/stil/stil-1.jpg" alt="Stil 1">
        </div>
        <div class="stil-kart secili" data-stil="2">
          <div class="ust-satir"><strong>Stil 2 (Denemede kullanılan)</strong><span class="rozet">Sağa bakan temiz duruşlar</span></div>
          <img src="./kaynaklar/stil/stil-2.jpg" alt="Stil 2">
        </div>
        <div class="stil-kart" data-stil="3">
          <div class="ust-satir"><strong>Stil 3</strong><span class="rozet">Büyük kalkan · parlak vurgu</span></div>
          <img src="./kaynaklar/stil/stil-3.jpg" alt="Stil 3">
        </div>
      </div>
    </section>
  </aside>
</div>
`;

const gunlukEl = document.getElementById('gunluk')!;
const fpsEl = document.getElementById('fps')!;
const canDol = document.getElementById('can-dol') as HTMLElement;
const kalkDol = document.getElementById('kalk-dol') as HTMLElement;
const canYazi = document.getElementById('can-yazi')!;
const ozDol = document.getElementById('oz-dol') as HTMLElement;
const ozYazi = document.getElementById('oz-yazi')!;
const nefesYazi = document.getElementById('nefes-yazi')!;

const cantaOverlay = document.getElementById('canta-overlay')!;
const esyaOverlay = document.getElementById('esya-overlay')!;
const statOverlay = document.getElementById('stat-overlay')!;
const bilgiOverlay = document.getElementById('bilgi-overlay')!;

let sonGunluk = 'Eski Mahzen 2. kata indin. Meşaleler yanıyor.';
function gunlukEkle(metin: string, tur: 'normal' | 'good' | 'warn' | 'danger' | 'memory' = 'normal') {
  gunlukEl.innerHTML = `<div class="log-line old">${sonGunluk}</div><div class="log-line ${tur}">${metin}</div>`;
  sonGunluk = metin;
}

const sahne = new ZindanSahnesi({
  gunlukYaz: gunlukEkle,
  fpsGuncelle(fps) {
    fpsEl.textContent = `${fps} FPS`;
  },
  canavarSecildi(b) {
    document.getElementById('bilgi-ad')!.textContent = b.ad;
    document.getElementById('bilgi-can')!.textContent = `${b.can} / ${b.enCokCan}`;
    document.getElementById('bilgi-durum')!.textContent = b.durum;
    bilgiOverlay.classList.add('show');
  },
  kaynakGuncelle(can, kalkan, oz, nefes) {
    const canYuzde = Math.round((can / 56) * 100);
    const kalkYuzde = Math.min(100 - canYuzde, Math.round((kalkan / 56) * 100));
    canDol.style.width = `${canYuzde}%`;
    kalkDol.style.left = `${canYuzde}%`;
    kalkDol.style.width = `${kalkYuzde}%`;
    canYazi.textContent = kalkan > 0 ? `${can} + ${kalkan} / 56` : `${can} / 56`;
    ozDol.style.width = `${Math.round((oz / 12) * 100)}%`;
    ozYazi.textContent = `${oz} / 12 Öz`;
    nefesYazi.textContent = String(nefes);
  },
});

void sahne.kur(document.getElementById('hrt')!);

// Portre & Çanta içindeki karakter önizlemelerini çiz
async function kahramanPortreCiz(sinif: SinifId) {
  const yukle = (src: string) =>
    new Promise<HTMLImageElement>((ok) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.src = src;
    });
  const [sirt, beden, kalkan, kafa, kilic, kol] = await Promise.all([
    yukle(GORSEL_VERI.sirt[sinif]),
    yukle(GORSEL_VERI.bedenAgir3),
    yukle(GORSEL_VERI.kalkan),
    yukle(GORSEL_VERI.kafa[sinif]),
    yukle(GORSEL_VERI.kilic),
    yukle(GORSEL_VERI.bedenAgir3Kol),
  ]);
  for (const id of ['hudHeroCanvas', 'canta-kisi']) {
    const cv = document.getElementById(id) as HTMLCanvasElement;
    const g = cv.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 80, 80);
    g.drawImage(sirt, 9, 30);
    g.drawImage(beden, 0, 0, 80, 80, 0, 0, 80, 80);
    g.drawImage(kalkan, 44, 37, 22, 22);
    g.drawImage(kafa, 27, 14);
    g.drawImage(kilic, 32, 28, 30, 30);
    g.drawImage(kol, 0, 0, 80, 80, 0, 0, 80, 80);
  }
}
void kahramanPortreCiz('cengaver');

// Alt kemer/beceri sekmesi (4 slot)
let dockMod: 'beceri' | 'kemer' = 'beceri';
const BECERI_SLOTLAR = [
  { img: './kaynaklar/gecici/s_shields.png', etiket: '2', oz: true, title: 'Kalkan Darbesi', is: () => sahne.efektOynat('vurus') },
  { img: './kaynaklar/gecici/s_fire_magic.png', etiket: '3', oz: true, title: 'Ateş Topu', is: () => sahne.efektOynat('ates') },
  { img: './kaynaklar/gecici/s_invocations.png', etiket: '3', oz: true, title: 'Zincir Yıldırım', is: () => sahne.efektOynat('simsek') },
  { img: './kaynaklar/gecici/s_earth_magic.png', etiket: '4', oz: true, zirve: true, title: 'Deprem (Zirve)', is: () => sahne.efektOynat('deprem') },
];
const KEMER_SLOTLAR = [
  { img: './kaynaklar/gecici/sifa.png', etiket: '2', oz: false, title: 'Şifa İksiri', is: () => sahne.sifaIc() },
  { img: './kaynaklar/gecici/iksir2.png', etiket: '1', oz: false, title: 'Gaz Patlaması', is: () => sahne.efektOynat('gaz') },
  { img: './kaynaklar/gecici/tomar.png', etiket: '2', oz: false, title: 'Dondur & Parçala', is: () => sahne.efektOynat('buz') },
  { img: './kaynaklar/gecici/bicak.png', etiket: '4', oz: false, title: 'Kalkan Darbesi', is: () => sahne.efektOynat('vurus') },
];

function dockCiz() {
  const liste = dockMod === 'beceri' ? BECERI_SLOTLAR : KEMER_SLOTLAR;
  document.getElementById('tab-beceri')!.classList.toggle('active', dockMod === 'beceri');
  document.getElementById('tab-kemer')!.classList.toggle('active', dockMod === 'kemer');
  liste.forEach((s, i) => {
    const el = document.getElementById(`q${i}`)!;
    el.className = `q-btn${'zirve' in s && s.zirve ? ' zirve' : ''}`;
    el.title = s.title;
    el.innerHTML = `<img src="${s.img}" alt="${s.title}"><span class="q-cnt${s.oz ? ' oz' : ''}">${s.etiket}</span>`;
    el.onclick = s.is;
  });
}
dockCiz();
document.getElementById('btn-mod')!.onclick = () => {
  dockMod = dockMod === 'beceri' ? 'kemer' : 'beceri';
  ses.cal('dugme', 1);
  dockCiz();
};

// Sınıf ve efekt PC düğmeleri
const sinifAlan = document.getElementById('sinif-tuslar')!;
SINIFLAR.forEach((s, i) => {
  const b = document.createElement('button');
  b.className = `ibtn${i === 0 ? ' sec' : ''}`;
  b.textContent = s.ad;
  b.title = s.unvan;
  b.onclick = () => {
    sinifAlan.querySelectorAll('button').forEach((x) => x.classList.remove('sec'));
    b.classList.add('sec');
    sahne.sinifDegistir(s.id);
    document.getElementById('stat-sinif-alt')!.textContent = `${s.ad} · Seviye 3 · Eski Mahzen`;
    void kahramanPortreCiz(s.id);
  };
  sinifAlan.appendChild(b);
});

const efektAlan = document.getElementById('efekt-tuslar')!;
EFEKTLER.forEach((e) => {
  const b = document.createElement('button');
  b.className = 'ibtn primary';
  b.textContent = e.ad;
  b.onclick = () => sahne.efektOynat(e.id);
  efektAlan.appendChild(b);
});

// HUD & Modal etkileşimleri
document.getElementById('a-siper')!.onclick = () => sahne.siperAl();
document.getElementById('a-teknik')!.onclick = () => sahne.efektOynat('vurus');
document.getElementById('a-bekle')!.onclick = () => {
  ses.cal('dugme', 1);
  sahne.oz = Math.min(12, sahne.oz + 2);
  sahne.nefes = Math.min(3, sahne.nefes + 1);
  ozDol.style.width = `${Math.round((sahne.oz / 12) * 100)}%`;
  ozYazi.textContent = `${sahne.oz} / 12 Öz`;
  nefesYazi.textContent = String(sahne.nefes);
  gunlukEkle('1 tur bekledin · Öz ve Nefes toparlandı', 'normal');
};

const acCanta = () => { ses.cal('dugme', 1); cantaOverlay.classList.add('show'); };
const acEsya = () => { ses.cal('dugme', 1); esyaOverlay.classList.add('show'); };
const acStat = () => { ses.cal('dugme', 1); statOverlay.classList.add('show'); };

document.getElementById('btn-canta')!.onclick = acCanta;
document.getElementById('pc-canta')!.onclick = acCanta;
document.getElementById('inv-gurz')!.onclick = acEsya;
document.getElementById('btn-item-popup')!.onclick = acEsya;
document.getElementById('pc-esya')!.onclick = acEsya;
document.getElementById('btnHeroPortrait')!.onclick = acStat;
document.getElementById('btn-stat-hud')!.onclick = acStat;
document.getElementById('pc-stat')!.onclick = acStat;
document.getElementById('btn-yenile-hud')!.onclick = () => sahne.canavarlariYenile();
document.getElementById('pc-yenile')!.onclick = () => sahne.canavarlariYenile();

document.getElementById('canta-kapat')!.onclick = () => cantaOverlay.classList.remove('show');
document.getElementById('esya-kapat')!.onclick = () => esyaOverlay.classList.remove('show');
document.getElementById('esya-kusan')!.onclick = () => {
  ses.cal('kilic', 2);
  esyaOverlay.classList.remove('show');
  cantaOverlay.classList.remove('show');
  gunlukEkle('İten Demir Gürz (+2) kuşanıldı · Hasar 11–15', 'good');
};
document.getElementById('esya-kemer')!.onclick = () => {
  ses.cal('dugme', 1);
  esyaOverlay.classList.remove('show');
  gunlukEkle('Kemer slotuna atandı', 'memory');
};
document.getElementById('esya-firlat')!.onclick = () => {
  esyaOverlay.classList.remove('show');
  cantaOverlay.classList.remove('show');
  sahne.efektOynat('vurus');
};
document.getElementById('stat-kapat')!.onclick = () => statOverlay.classList.remove('show');
document.getElementById('stat-tamam')!.onclick = () => statOverlay.classList.remove('show');
document.getElementById('bilgi-kapat')!.onclick = () => bilgiOverlay.classList.remove('show');

// Dışarı dokununca modalları kapat
for (const ov of [cantaOverlay, esyaOverlay, statOverlay, bilgiOverlay]) {
  ov.addEventListener('click', (e) => {
    if (e.target === ov) ov.classList.remove('show');
  });
}

const sesBtn = document.getElementById('btn-ses')!;
sesBtn.onclick = () => {
  ses.acik = !ses.acik;
  sesBtn.textContent = `Ses: ${ses.acik ? 'Açık' : 'Kapalı'}`;
  sesBtn.classList.toggle('sec', ses.acik);
};

const azBtn = document.getElementById('btn-az')!;
azBtn.onclick = () => {
  sahne.hareketAzalt = !sahne.hareketAzalt;
  azBtn.textContent = `Hareketi Azalt: ${sahne.hareketAzalt ? 'Açık' : 'Kapalı'}`;
  azBtn.classList.toggle('sec', sahne.hareketAzalt);
};

const tel = document.getElementById('tel')!;
document.querySelectorAll<HTMLButtonElement>('.boy-btn').forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll('.boy-btn').forEach((x) => x.classList.remove('sec'));
    btn.classList.add('sec');
    tel.classList.remove('boy-320', 'boy-430');
    if (btn.dataset.boy === '320') tel.classList.add('boy-320');
    if (btn.dataset.boy === '430') tel.classList.add('boy-430');
  };
});

document.querySelectorAll<HTMLElement>('.stil-kart').forEach((k) => {
  k.onclick = () => {
    document.querySelectorAll('.stil-kart').forEach((x) => x.classList.remove('secili'));
    k.classList.add('secili');
    ses.cal('dugme', 1);
  };
});
