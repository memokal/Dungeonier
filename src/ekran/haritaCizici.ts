import {
  Application,
  Container,
  Graphics,
  Rectangle,
  RenderTexture,
  Sprite,
  Text,
  Texture,
  TextureSource,
} from 'pixi.js';
import type { CanavarOrnek, OyunDurumu, OyunOlayi } from '../cekirdek/durum';
import { gorunuyorMu, kareAl } from '../cekirdek/gorus';
import { baslikBul, zirhBul } from '../cekirdek/veri';
import { durumVarMi, vurusOnizle } from '../cekirdek/vurus';
import { ISKELET_NOKTALARI, OYUN_GORSEL, esyaSimgeYolu } from './gorselVeri';
import { pikselBaslik, pikselCagri, pikselCanavar, pikselOyuncuTuzak, pikselOzelKare, pikselSilah, zirhKatmanUret, type ZirhGorunumTur } from './pikselCiz';
import { ses, type SesTuru } from './ses';

interface IskeletNokta {
  ad: string;
  el: [number, number];
  arkaEl: [number, number];
  silah: number;
  silahEli: 'on' | 'arka';
  kafa: [number, number];
  ust: [number, number];
  tac: [number, number];
  tam: [number, number];
  sirt: [number, number];
}

type ParcacikBicim = 'kare' | 'parilti' | 'duman' | 'buz' | 'tas';

interface Parcacik {
  aktif: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ay: number;
  sur: number;
  yerY: number;
  aci: number;
  vAci: number;
  yas: number;
  omur: number;
  b: number;
  b2: number;
  alfa: number;
  renkler: number[];
  sprite: Sprite;
}

interface UcanYazi {
  aktif: boolean;
  x: number;
  y: number;
  yas: number;
  omur: number;
  metin: Text;
}

interface KoniEfekt {
  tur: 'koni' | 'yay';
  x: number;
  y: number;
  aci: number;
  r: number;
  renk: number;
  yas: number;
  omur: number;
  kal: number;
}

interface DinamikIsik {
  aktif: boolean;
  x: number;
  y: number;
  r: number;
  renk: number;
  guc: number;
  yas: number;
  omur: number;
}

interface MermiEfekt {
  sp: Sprite;
  tur: 'bicak' | 'ates' | 'buz' | 'gaz' | 'ok' | 'ag' | 'buyu';
  element?: string;
  basX: number;
  basY: number;
  hedefX: number;
  hedefY: number;
  hazirlikSure: number;
  ucusSure: number;
  yas: number;
  firlatildi: boolean;
  donus: number;
  yayYukseklik: number;
  izSayac: number;
  carpisma: () => void;
}

interface ToplananEfekt {
  sp: Sprite;
  basX: number;
  basY: number;
  yas: number;
  omur: number;
}

interface ZeminGorsel {
  kat: Container;
  x: number;
  y: number;
  tur: 'zehir' | 'buz' | 'alev' | 'duman' | 'ok_yagmuru' | 'cember';
  aktif: boolean;
  alfa: number;
  faz: number;
  parcacikSayac: number;
}

interface SimsekEfekt {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  renk: number;
  yas: number;
  omur: number;
}

const T = 40;

const PALET: Record<string, number[]> = {
  ates: [0xfff8d6, 0xffb83d, 0xf2521b, 0x701a0e],
  buz: [0xffffff, 0xc9f4ff, 0x62c4f5, 0x2362a6],
  zehir: [0xeaff9a, 0x9de03b, 0x438c26, 0x1d3f18],
  altin: [0xffffff, 0xffe89c, 0xd4ae62, 0x7a5920],
  kivilcim: [0xffffff, 0xffe494, 0xffa03d, 0x853b16],
  toz: [0xc7bfb0, 0x91897c, 0x5d5850, 0x34312d],
  duman: [0x544f4c, 0x3b3836, 0x252322, 0x161515],
  kan: [0xff8a78, 0xd23a34, 0x8a1f22, 0x3f1013],
  tas: [0xd9cbb4, 0x9e8b72, 0x695948, 0x382f27],
};

function dokuYukle(src: string): Promise<Texture> {
  return new Promise((ok, red) => {
    const img = new Image();
    img.onload = () => ok(Texture.from(img));
    img.onerror = () => red(new Error('Görsel yüklenemedi'));
    img.src = src;
  });
}

function haleYap(hex: string): Texture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, hex);
  r.addColorStop(0.35, hex + 'aa');
  r.addColorStop(1, hex + '00');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return Texture.from(c);
}

function buzKiyimYap(): Texture {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(8, 1);
  g.lineTo(13, 8);
  g.lineTo(8, 15);
  g.lineTo(3, 8);
  g.closePath();
  g.fill();
  return Texture.from(c);
}

function dumanYap(): Texture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(16, 16, 2, 16, 16, 15);
  r.addColorStop(0, 'rgba(255,255,255,0.92)');
  r.addColorStop(0.55, 'rgba(255,255,255,0.52)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 32, 32);
  return Texture.from(c);
}

export class HaritaCizici {
  private app!: Application;
  private kamera!: Container;
  private zeminKat!: Container;
  private sisCizim!: Graphics;
  private izCizim!: Graphics;
  private zeminEfektKat!: Container;
  private tehlikeCizim!: Graphics;
  private esyaKat!: Container;
  private varlikKat!: Container;
  private mermiKat!: Container;
  private altParcacikKat!: Container;
  private isiyanKat!: Container;
  private efektCizim!: Graphics;
  private yaziKat!: Container;
  private isikKat!: Container;
  private isikDoku!: RenderTexture;
  private isikSprite!: Sprite;
  private isikHavuzu: Sprite[] = [];

  private haleDoku!: Texture;
  private golgeDoku!: Texture;
  private buzDoku!: Texture;
  private dumanDoku!: Texture;
  private zeminKareler: Texture[] = [];
  private duvarKareler: Texture[] = [];
  private dokular: Record<string, Texture> = {};
  private bedenKarelerByZirh: Record<ZirhGorunumTur, Texture[]> = { agir: [], orta: [], hafif: [], cuppe: [], yok: [] };
  private kolKarelerByZirh: Record<ZirhGorunumTur, Texture[]> = { agir: [], orta: [], hafif: [], cuppe: [], yok: [] };
  private goblinKareler: Texture[] = [];
  private noktalar: IskeletNokta[] = ISKELET_NOKTALARI as unknown as IskeletNokta[];

  private kahramanKat!: Container;
  private khSirt!: Sprite;
  private khBeden!: Sprite;
  private khKalkan!: Sprite;
  private khKafa!: Sprite;
  private khBaslik!: Sprite;
  private khBaslikGorunus = 'ust';
  private khZirhTur: ZirhGorunumTur = 'agir';
  private khSilah!: Sprite;
  private khFirlat!: Sprite;
  private khKol!: Sprite;
  private khGolge!: Sprite;
  private khGorselX = 0;
  private khGorselY = 0;
  private khYon = 1;
  private khKip: 'dur' | 'yuru' | 'savur' | 'firlat' | 'buyu' | 'nisan' | 'siper' = 'dur';
  private khKareZaman = 0;
  private khKareIdx = 0;
  private khAtilmaX = 0;
  private khAtilmaY = 0;
  private khCokmeSure = 0;
  private khTuzakX = 0;
  private khTuzakY = 0;
  private khEfektSure = 0;
  private khEfektTint = 0xffffff;
  private hareketKilit = false;
  private gecikmisFicilar: Sprite[] = [];
  private zeminGorseller = new Map<string, ZeminGorsel>();

  private canavarGorunum = new Map<
    number,
    {
      kat: Container;
      sp: Sprite;
      canCizim: Graphics;
      efk: Graphics;
      adEtiket: Text;
      etiket: Text;
      veriId: string;
      x: number;
      y: number;
      olc: number;
      yon: number;
      atlamaX: number;
      atlamaY: number;
      saldiriSure: number;
      yaralanmaSure: number;
      adimSure: number;
      durumSayac: number;
    }
  >();
  private cagriGorunum = new Map<
    number,
    {
      kat: Container;
      sp: Sprite;
      canCizim: Graphics;
      adEtiket: Text;
      tur: string;
      x: number;
      y: number;
      olc: number;
      yon: number;
      atlamaX: number;
      atlamaY: number;
      saldiriSure: number;
      adimSure: number;
    }
  >();
  private simsekler: SimsekEfekt[] = [];
  private parcacikHavuzu: Parcacik[] = [];
  private yaziHavuzu: UcanYazi[] = [];
  private dinamikIsiklar: DinamikIsik[] = [];
  private koniler: KoniEfekt[] = [];
  private mermiler: MermiEfekt[] = [];
  private toplananlar: ToplananEfekt[] = [];
  private gecikmisOluler: Container[] = [];

  private sonHaritaKat = -1;
  private sonTohum = -1;
  private sonDurum: OyunDurumu | null = null;
  private hamleModu = false;
  private nisanHedef: { x: number; y: number; yaricap: number; renk: number; mobildeOto: boolean } | null = null;
  private hoverKare: [number, number] | null = null;
  private dokunmatikSurukle = false;
  private kamX = 0;
  private kamY = 0;
  private zaman = 0;
  private sarsinti = 0;
  private fpsSayac = 0;
  private fpsZaman = 0;
  public hareketAzalt = false;

  constructor(
    private kareTiklandi: (gx: number, gy: number) => void,
    private canavarUzunBasildi: (c: CanavarOrnek) => void,
    private fpsGuncelle: (fps: number) => void
  ) {}

  public async kur(konteyner: HTMLElement): Promise<void> {
    TextureSource.defaultOptions.scaleMode = 'nearest';
    this.app = new Application();
    const w = Math.max(320, konteyner.clientWidth || 400);
    const h = Math.max(480, konteyner.clientHeight || 800);
    await this.app.init({
      width: w,
      height: h,
      backgroundColor: 0x05070e,
      antialias: false,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });
    konteyner.appendChild(this.app.canvas);
    const boyutGuncelle = () => {
      const nw = konteyner.clientWidth;
      const nh = konteyner.clientHeight;
      if (nw >= 200 && nh >= 200) this.app.renderer.resize(nw, nh);
    };
    window.addEventListener('resize', boyutGuncelle);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(boyutGuncelle).observe(konteyner);
    }

    this.haleDoku = haleYap('#ffffff');
    this.golgeDoku = haleYap('#000000');
    this.buzDoku = buzKiyimYap();
    this.dumanDoku = dumanYap();

    const imgYukle = (src: string) =>
      new Promise<HTMLImageElement>((ok, red) => {
        const im = new Image();
        im.onload = () => ok(im);
        im.onerror = () => red(new Error('Görsel yüklenemedi'));
        im.src = src;
      });

    const [zeminTex, duvarTex, bedenImg, kolImg, goblinTex] = await Promise.all([
      dokuYukle(OYUN_GORSEL.mahzenZemin),
      dokuYukle(OYUN_GORSEL.mahzenDuvar),
      imgYukle(OYUN_GORSEL.bedenAgir3),
      imgYukle(OYUN_GORSEL.bedenAgir3Kol),
      dokuYukle(OYUN_GORSEL.goblinSheet),
    ]);

    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        this.zeminKareler.push(new Texture({ source: zeminTex.source, frame: new Rectangle(x * 64, y * 64, 64, 64) }));
        this.duvarKareler.push(new Texture({ source: duvarTex.source, frame: new Rectangle(x * 64, y * 64, 64, 64) }));
      }
    }
    const zirhTurleri: ZirhGorunumTur[] = ['agir', 'orta', 'hafif', 'cuppe', 'yok'];
    for (const zt of zirhTurleri) {
      const bTex = Texture.from(zirhKatmanUret(bedenImg, zt));
      const kTex = Texture.from(zirhKatmanUret(kolImg, zt));
      for (let i = 0; i < 22; i++) {
        this.bedenKarelerByZirh[zt].push(new Texture({ source: bTex.source, frame: new Rectangle(i * 80, 0, 80, 80) }));
        this.kolKarelerByZirh[zt].push(new Texture({ source: kTex.source, frame: new Rectangle(i * 80, 0, 80, 80) }));
      }
    }
    for (let i = 0; i < 6; i++) {
      this.goblinKareler.push(new Texture({ source: goblinTex.source, frame: new Rectangle(i * 96, 0, 96, 80) }));
    }

    const anahtarlar: [string, string][] = [
      ['kilic', OYUN_GORSEL.kilic],
      ['topuz1', OYUN_GORSEL.topuz1],
      ['topuz2', OYUN_GORSEL.topuz2],
      ['yay', OYUN_GORSEL.yay],
      ['degnek', OYUN_GORSEL.degnek],
      ['bicak', OYUN_GORSEL.bicak],
      ['kalkan', OYUN_GORSEL.kalkan],
      ['fici', OYUN_GORSEL.fici],
      ['su', OYUN_GORSEL.su],
      ['kapi', OYUN_GORSEL.kapi],
      ['acikKapi', OYUN_GORSEL.acikKapi],
      ['merdiven', OYUN_GORSEL.merdiven],
      ['altin', OYUN_GORSEL.altin],
      ['tas', OYUN_GORSEL.tas],
      ['sifa', OYUN_GORSEL.sifa],
      ['iksir2', OYUN_GORSEL.iksir2],
      ['iksir3', OYUN_GORSEL.iksir3],
      ['tomar', OYUN_GORSEL.tomar],
      ['fare', OYUN_GORSEL.fare],
      ['haydut', OYUN_GORSEL.haydut],
      ['zirh', OYUN_GORSEL.zirh],
      ['zirh2', OYUN_GORSEL.zirh2],
      ['sArmor', OYUN_GORSEL.sArmor],
      ['silah_pence', pikselSilah('pence_1')!],
      ['silah_balta', pikselSilah('balta_1')!],
      ['silah_mizrak', pikselSilah('mizrak_1')!],
      ['duman_topu', pikselSilah('duman_topu')!],
      ['ag', pikselSilah('ag')!],
      ['bas_hbaslik', pikselBaslik('hbaslik_1')],
      ['bas_migfer', pikselBaslik('migfer_1')],
      ['bas_kask', pikselBaslik('kask_1')],
      ['bas_sapka', pikselBaslik('sapka_1')],
      ['can_sis_yarasa', pikselCanavar('sis_yarasa')!],
      ['can_balcik', pikselCanavar('balcik')!],
      ['can_balyoz', pikselCanavar('balyoz')!],
      ['can_iskelet', pikselCanavar('iskelet_e')!],
      ['can_batak', pikselCanavar('orumcek')!],
      ['can_dokum', pikselCanavar('otomat')!],
      ['can_buz', pikselCanavar('yeti')!],
      ['can_kor', pikselCanavar('iblis_savasci')!],
      ['can_bosluk', pikselCanavar('bosluk_sovalye')!],
      ['boss_anac', pikselCanavar('anac')!],
      ['boss_kral_iskelet', pikselCanavar('kral_iskelet')!],
      ['boss_ocak_ustasi', pikselCanavar('ocak_ustasi')!],
      ['boss_ayaz_ejder', pikselCanavar('ayaz_ejder')!],
      ['boss_kor_lordu', pikselCanavar('kor_lordu')!],
      ['boss_bosluk_efendisi', pikselCanavar('bosluk_efendisi')!],
      ['ozel_tuccar', pikselOzelKare('tuccar')],
      ['ozel_kazan', pikselOzelKare('kazan')],
      ['ozel_tuzak_ok', pikselOzelKare('tuzak_ok')],
      ['ozel_tuzak_sokuk', pikselOzelKare('tuzak_sokuk')],
      ['cagri_iskelet', pikselCagri('iskelet')],
      ['cagri_golem', pikselCagri('golem')],
      ['cagri_kurt', pikselCagri('kurt')],
      ['cagri_kukla', pikselCagri('kukla')],
      ['oyuncu_tuzak', pikselOyuncuTuzak('tuzak')],
      ['oyuncu_run', pikselOyuncuTuzak('run')],
    ];
    for (const s of Object.keys(OYUN_GORSEL.kafa)) {
      anahtarlar.push([`kafa_${s}`, OYUN_GORSEL.kafa[s]]);
      anahtarlar.push([`sirt_${s}`, OYUN_GORSEL.sirt[s]]);
    }
    await Promise.all(
      anahtarlar.map(async ([k, src]) => {
        this.dokular[k] = await dokuYukle(src);
      })
    );

    // Katmanlar
    this.kamera = new Container();
    this.zeminKat = new Container();
    this.izCizim = new Graphics();
    this.zeminEfektKat = new Container();
    this.tehlikeCizim = new Graphics();
    this.esyaKat = new Container();
    this.varlikKat = new Container();
    this.varlikKat.sortableChildren = true;
    this.mermiKat = new Container();
    this.altParcacikKat = new Container();
    this.sisCizim = new Graphics();
    this.isiyanKat = new Container();
    this.efektCizim = new Graphics();
    this.yaziKat = new Container();

    this.kamera.addChild(
      this.zeminKat,
      this.izCizim,
      this.zeminEfektKat,
      this.tehlikeCizim,
      this.esyaKat,
      this.varlikKat,
      this.altParcacikKat,
      this.sisCizim,
      this.mermiKat,
      this.isiyanKat,
      this.efektCizim,
      this.yaziKat
    );

    // Ekran-uzayı ön-ayrılmış dinamik ışık çarpımı (sıfır kare-başı bellek ayırması)
    this.isikKat = new Container();
    const ortam = new Graphics().rect(0, 0, 220, 440).fill(0x8890b5);
    this.isikKat.addChild(ortam);
    for (let i = 0; i < 12; i++) {
      const sp = new Sprite(this.haleDoku);
      sp.anchor.set(0.5);
      sp.blendMode = 'add';
      sp.visible = false;
      this.isikKat.addChild(sp);
      this.isikHavuzu.push(sp);
    }
    for (let i = 0; i < 10; i++) {
      this.dinamikIsiklar.push({ aktif: false, x: 0, y: 0, r: 100, renk: 0xffffff, guc: 1, yas: 0, omur: 0.4 });
    }
    this.isikDoku = RenderTexture.create({ width: 220, height: 440, resolution: 1 });
    this.isikSprite = new Sprite(this.isikDoku);
    this.isikSprite.blendMode = 'multiply';

    this.app.stage.addChild(this.kamera, this.isikSprite);

    this.kahramanKur();
    this.havuzKur();
    this.girdiKur();

    this.app.ticker.add((tk) => this.guncelle(Math.min(0.05, tk.deltaMS / 1000)));
  }

  private kahramanKur(): void {
    this.khGolge = new Sprite(this.golgeDoku);
    this.khGolge.anchor.set(0.5);
    this.khGolge.width = 30;
    this.khGolge.height = 12;
    this.khGolge.alpha = 0.5;
    this.varlikKat.addChild(this.khGolge);

    this.kahramanKat = new Container();
    this.khSirt = new Sprite(this.dokular.sirt_cengaver);
    this.khBeden = new Sprite(this.bedenKarelerByZirh.agir[0]);
    this.khKalkan = new Sprite(this.dokular.kalkan);
    this.khKalkan.width = 22;
    this.khKalkan.height = 22;
    this.khKafa = new Sprite(this.dokular.kafa_cengaver);
    this.khBaslik = new Sprite(this.dokular.bas_migfer);
    this.khBaslik.width = 28;
    this.khBaslik.height = 28;
    this.khBaslik.visible = false;
    this.khSilah = new Sprite(this.dokular.kilic);
    this.khSilah.width = 30;
    this.khSilah.height = 30;
    this.khSilah.anchor.set(0.22, 0.78);
    this.khFirlat = new Sprite(this.dokular.bicak);
    this.khFirlat.width = 24;
    this.khFirlat.height = 24;
    this.khFirlat.anchor.set(0.5);
    this.khFirlat.visible = false;
    this.khKol = new Sprite(this.kolKarelerByZirh.agir[0]);
    this.kahramanKat.addChild(this.khSirt, this.khBeden, this.khKalkan, this.khKafa, this.khBaslik, this.khSilah, this.khFirlat, this.khKol);
    this.varlikKat.addChild(this.kahramanKat);
  }

  private havuzKur(): void {
    for (let i = 0; i < 320; i++) {
      const sp = new Sprite(Texture.WHITE);
      sp.anchor.set(0.5);
      sp.visible = false;
      this.isiyanKat.addChild(sp);
      this.parcacikHavuzu.push({
        aktif: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        ay: 0,
        sur: 0.93,
        yerY: 0,
        aci: 0,
        vAci: 0,
        yas: 0,
        omur: 0.5,
        b: 4,
        b2: 0,
        alfa: 1,
        renkler: PALET.ates,
        sprite: sp,
      });
    }
    for (let i = 0; i < 16; i++) {
      const metin = new Text({
        text: '',
        style: {
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          fontWeight: '900',
          fontSize: 17,
          fill: 0xffffff,
          stroke: { color: 0x05070e, width: 4, join: 'round' },
        },
      });
      metin.anchor.set(0.5);
      metin.visible = false;
      this.yaziKat.addChild(metin);
      this.yaziHavuzu.push({ aktif: false, x: 0, y: 0, yas: 0, omur: 0.85, metin });
    }
  }

  private girdiKur(): void {
    let basmaZaman = 0;
    let uzunZamanlayici = 0;
    let basilanKare: [number, number] | null = null;
    let uzunOldu = false;

    const canvas = this.app.canvas;
    const kareBul = (clientX: number, clientY: number): [number, number] => {
      const r = canvas.getBoundingClientRect();
      const sx = clientX - r.left;
      const sy = clientY - r.top;
      const wx = sx - this.kamera.x;
      const wy = sy - this.kamera.y;
      return [Math.floor(wx / T), Math.floor(wy / T)];
    };

    const canavarBulNoktadan = (gx: number, gy: number): CanavarOrnek | undefined => {
      if (!this.sonDurum) return undefined;
      return (
        this.sonDurum.canavarlar.find((m) => m.can > 0 && m.x === gx && m.y === gy && gorunuyorMu(this.sonDurum!.harita, m.x, m.y)) ??
        this.sonDurum.canavarlar.find((m) => m.can > 0 && m.x === gx && m.y === gy + 1 && gorunuyorMu(this.sonDurum!.harita, m.x, m.y))
      );
    };

    canvas.addEventListener('pointerdown', (e) => {
      basmaZaman = performance.now();
      uzunOldu = false;
      basilanKare = kareBul(e.clientX, e.clientY);
      // Mobilde nişan kipindeyken basılı tutup sürükleyerek hedef seç, parmağı bırakınca oraya at!
      if (this.nisanHedef && e.pointerType !== 'mouse') {
        this.dokunmatikSurukle = true;
        this.nisanHedef.x = basilanKare[0];
        this.nisanHedef.y = basilanKare[1];
        if (this.sonDurum) this.tehlikeCiz(this.sonDurum);
        return;
      }
      window.clearTimeout(uzunZamanlayici);
      uzunZamanlayici = window.setTimeout(() => {
        if (!basilanKare) return;
        const [gx, gy] = basilanKare;
        const c = canavarBulNoktadan(gx, gy);
        if (c) {
          uzunOldu = true;
          this.canavarUzunBasildi(c);
        }
      }, 330);
    });

    canvas.addEventListener('pointermove', (e) => {
      const [gx, gy] = kareBul(e.clientX, e.clientY);
      if (e.pointerType === 'mouse') {
        const degisti = !this.hoverKare || this.hoverKare[0] !== gx || this.hoverKare[1] !== gy;
        this.hoverKare = [gx, gy];
        if (degisti && this.sonDurum) {
          if (this.nisanHedef) {
            this.nisanHedef.x = gx;
            this.nisanHedef.y = gy;
            this.nisanHedef.mobildeOto = false;
          }
          this.tehlikeCiz(this.sonDurum);
        }
      } else if (this.dokunmatikSurukle && this.nisanHedef) {
        if (this.nisanHedef.x !== gx || this.nisanHedef.y !== gy) {
          this.nisanHedef.x = gx;
          this.nisanHedef.y = gy;
          if (this.sonDurum) this.tehlikeCiz(this.sonDurum);
        }
      }
    });

    canvas.addEventListener('pointerleave', () => {
      if (this.hoverKare) {
        this.hoverKare = null;
        if (this.sonDurum) this.tehlikeCiz(this.sonDurum);
      }
    });

    canvas.addEventListener('pointerup', (e) => {
      window.clearTimeout(uzunZamanlayici);
      const [gx, gy] = kareBul(e.clientX, e.clientY);
      if (this.dokunmatikSurukle) {
        this.dokunmatikSurukle = false;
        this.kareTiklandi(gx, gy);
        return;
      }
      if (uzunOldu || !basilanKare) return;
      if (e.button === 2) {
        const c = canavarBulNoktadan(gx, gy);
        if (c) this.canavarUzunBasildi(c);
        return;
      }
      if (performance.now() - basmaZaman < 500) {
        this.kareTiklandi(gx, gy);
      }
    });

    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const [gx, gy] = kareBul(e.clientX, e.clientY);
      const c = canavarBulNoktadan(gx, gy);
      if (c) this.canavarUzunBasildi(c);
    });
  }

  public hamleModuAyarla(acik: boolean): void {
    this.hamleModu = acik;
    if (this.sonDurum) this.tehlikeCiz(this.sonDurum);
  }

  public nisanAyarla(hedef: { x: number; y: number; yaricap: number; renk: number; mobildeOto?: boolean } | null): void {
    if (!hedef) {
      this.nisanHedef = null;
    } else {
      const pcHover = this.hoverKare;
      this.nisanHedef = {
        x: pcHover ? pcHover[0] : hedef.x,
        y: pcHover ? pcHover[1] : hedef.y,
        yaricap: hedef.yaricap,
        renk: hedef.renk,
        mobildeOto: !pcHover && Boolean(hedef.mobildeOto),
      };
    }
    if (this.sonDurum) this.tehlikeCiz(this.sonDurum);
  }

  public kahramanUyarisi(metin: string, renk = 0xff7a92): void {
    this.sayiCikar(this.khGorselX, this.khGorselY - 26, metin, renk, false);
  }

  public durumEsitle(durum: OyunDurumu, olaylar: OyunOlayi[]): void {
    this.sonDurum = durum;

    // Yeni koşuya veya yeni kata geçildiyse tüm eski canavar/iz nesnelerini temizle (asla eski koşu sprite'ı kalmaz!)
    if (this.sonTohum !== durum.tohum || this.sonHaritaKat !== durum.kat || this.zeminKat.children.length === 0) {
      this.sonTohum = durum.tohum;
      this.sonHaritaKat = durum.kat;
      this.izCizim.clear();
      for (const [, g] of this.canavarGorunum) {
        this.varlikKat.removeChild(g.kat);
        g.kat.destroy({ children: true });
      }
      this.canavarGorunum.clear();
      for (const [, cgG] of this.cagriGorunum) {
        this.varlikKat.removeChild(cgG.kat);
        cgG.kat.destroy({ children: true });
      }
      this.cagriGorunum.clear();
      for (const [, zg] of this.zeminGorseller) {
        this.zeminEfektKat.removeChild(zg.kat);
        zg.kat.destroy({ children: true });
      }
      this.zeminGorseller.clear();
      this.zeminYenidenKur(durum);
      this.khGorselX = durum.oyuncu.x * T + 20;
      this.khGorselY = durum.oyuncu.y * T + 34;
      this.kamX = this.app.screen.width / 2 - this.khGorselX;
      this.kamY = this.app.screen.height / 2 - this.khGorselY;
    } else {
      // Kapı/tuzak değişikliklerini anında yansıt
      this.zeminYenidenKur(durum);
    }

    // Kahraman görünümü (ekipman + zırh + başlık + sınıf)
    const o = durum.oyuncu;
    const zAile = o.ekipman.zirh ? zirhBul(o.ekipman.zirh.veriId)?.aile.id : undefined;
    this.khZirhTur = (zAile === 'agir' || zAile === 'orta' || zAile === 'hafif' || zAile === 'cuppe') ? zAile : 'yok';
    this.khKafa.texture = this.dokular[`kafa_${o.sinifId}`] ?? this.dokular.kafa_cengaver;
    this.khSirt.texture = this.dokular[`sirt_${o.sinifId}`] ?? this.dokular.sirt_cengaver;
    this.khKalkan.visible = Boolean(o.ekipman.yanel);
    if (o.ekipman.baslik) {
      const bInfo = baslikBul(o.ekipman.baslik.veriId);
      const bKey = bInfo ? `bas_${bInfo.aile.id}` : 'bas_migfer';
      this.khBaslik.texture = this.dokular[bKey] ?? this.dokular.bas_migfer;
      this.khBaslik.visible = true;
      this.khBaslikGorunus = bInfo?.kademe.gorunus ?? 'ust';
      this.khKafa.visible = this.khBaslikGorunus !== 'tam';
    } else {
      this.khBaslik.visible = false;
      this.khKafa.visible = true;
    }
    if (o.ekipman.silah) {
      this.khSilah.visible = true;
      this.khSilah.texture = this.esyaDokusu(o.ekipman.silah.veriId);
    } else {
      this.khSilah.visible = false;
    }

    // Yer eşyaları + fıçılar (kareye dolgun oturan 36×36 boyut + hafif zemin gölgesi)
    this.esyaKat.removeChildren().forEach((c) => c.destroy());
    for (const e of durum.yerEsyalari) {
      if (durum.harita.goruluyor[e.y * durum.harita.genislik + e.x] === 0) continue;
      const gor = gorunuyorMu(durum.harita, e.x, e.y);
      const doku = e.altin
        ? this.dokular.altin
        : e.orsTasi
          ? this.dokular.tas
          : e.azik
            ? this.dokular.sifa
            : e.esya
              ? this.esyaDokusu(e.esya.veriId)
              : this.dokular.tomar;
      const gol = new Sprite(this.golgeDoku);
      gol.anchor.set(0.5);
      gol.x = e.x * T + 20;
      gol.y = e.y * T + 33;
      gol.width = 30;
      gol.height = 10;
      gol.alpha = gor ? 0.45 : 0.2;
      this.esyaKat.addChild(gol);

      const sp = new Sprite(doku);
      sp.x = e.x * T + 2;
      sp.y = e.y * T + 2;
      sp.width = 36;
      sp.height = 36;
      sp.alpha = gor ? 1 : 0.45;
      this.esyaKat.addChild(sp);
    }
    // Oyuncu mermisi / asa büyüsü / fırlatma varsa fıçı & ölü canavarlar çarpışma anına kadar sahnede kalır!
    const firlatVar = olaylar.some(
      (ol) =>
        (ol.tur === 'beceri' && (ol.efekt === 'bicak' || ol.efekt === 'ates' || ol.efekt === 'buz' || ol.efekt === 'gaz' || ol.efekt === 'ag')) ||
        (ol.tur === 'vurdu' && (ol.efekt === 'asa' || ol.efekt === 'yay'))
    );
    const patlayanFiciIdler = new Set(olaylar.filter((ol) => ol.tur === 'fici_patladi' && ol.ficiId !== undefined).map((ol) => ol.ficiId!));

    for (const f of durum.ficilar) {
      const gecikmeliFici = firlatVar && f.patladi && patlayanFiciIdler.has(f.id);
      if ((f.patladi && !gecikmeliFici) || durum.harita.goruluyor[f.y * durum.harita.genislik + f.x] === 0) continue;
      const sp = new Sprite(this.dokular.fici);
      sp.x = f.x * T + 2;
      sp.y = f.y * T + 2;
      sp.width = 36;
      sp.height = 36;
      sp.alpha = gorunuyorMu(durum.harita, f.x, f.y) ? 1 : 0.45;
      if (gecikmeliFici) {
        this.mermiKat.addChild(sp);
        this.gecikmisFicilar.push(sp);
      } else {
        this.esyaKat.addChild(sp);
      }
    }
    // Oyuncu tuzakları ve Patlama Rünleri
    for (const tz of durum.oyuncuTuzaklari ?? []) {
      if (durum.harita.goruluyor[tz.y * durum.harita.genislik + tz.x] === 0) continue;
      const sp = new Sprite(tz.tur === 'run' ? this.dokular.oyuncu_run : this.dokular.oyuncu_tuzak);
      sp.anchor.set(0.5);
      sp.x = tz.x * T + 20;
      sp.y = tz.y * T + 22;
      sp.width = 28;
      sp.height = 28;
      this.esyaKat.addChild(sp);
    }

    // Dost Çağrılar (İskelet Hizmetkâr, Kemik Golem, Kurt Yoldaş, Kukla)
    const canliCagriId = new Set((durum.cagrilar ?? []).filter((cg) => cg.can > 0).map((cg) => cg.id));
    for (const [id, cgG] of this.cagriGorunum) {
      if (!canliCagriId.has(id)) {
        this.varlikKat.removeChild(cgG.kat);
        cgG.kat.destroy({ children: true });
        this.cagriGorunum.delete(id);
      }
    }
    for (const cg of durum.cagrilar ?? []) {
      if (cg.can <= 0) continue;
      let cgG = this.cagriGorunum.get(cg.id);
      if (!cgG) {
        const kat = new Container();
        const halka = new Graphics();
        halka.ellipse(0, 0, cg.tur === 'golem' ? 18 : 13, 6).fill({ color: 0x6be4ff, alpha: 0.28 }).stroke({ color: 0x6be4ff, width: 1.2, alpha: 0.8 });
        const dokuKey = `cagri_${cg.tur}`;
        const sp = new Sprite(this.dokular[dokuKey] ?? this.dokular.cagri_iskelet);
        sp.anchor.set(0.5, 0.96);
        const olc = cg.tur === 'golem' ? 1.22 : 1.08;
        sp.scale.set(olc);
        const canCizim = new Graphics();
        const tepeY = cg.tur === 'golem' ? -56 : -44;
        const adEtiket = new Text({
          text: cg.ad,
          style: {
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontWeight: '800',
            fontSize: 9,
            fill: 0x7ef4ff,
            stroke: { color: 0x05070e, width: 3 },
          },
        });
        adEtiket.anchor.set(0.5, 1);
        adEtiket.y = tepeY - 7;
        kat.addChild(halka, sp, canCizim, adEtiket);
        this.varlikKat.addChild(kat);
        cgG = {
          kat,
          sp,
          canCizim,
          adEtiket,
          tur: cg.tur,
          x: cg.x * T + 20,
          y: cg.y * T + 34,
          olc,
          yon: 1,
          atlamaX: 0,
          atlamaY: 0,
          saldiriSure: 0,
          adimSure: 0,
        };
        kat.x = cgG.x;
        kat.y = cgG.y;
        kat.zIndex = cgG.y;
        this.cagriGorunum.set(cg.id, cgG);
      }
      const gorC = gorunuyorMu(durum.harita, cg.x, cg.y);
      cgG.kat.visible = gorC;
      if (!gorC) {
        cgG.x = cg.x * T + 20;
        cgG.y = cg.y * T + 34;
        cgG.kat.x = cgG.x;
        cgG.kat.y = cgG.y;
      } else {
        cgG.adEtiket.text = cg.kalanTur > 0 ? `${cg.ad} (${cg.kalanTur})` : cg.ad;
        const barY = (cg.tur === 'golem' ? -56 : -44) - 5;
        const w = cg.tur === 'golem' ? 42 : 32;
        const oran = Math.max(0, Math.min(1, cg.can / Math.max(1, cg.enCokCan)));
        cgG.canCizim.clear();
        cgG.canCizim.rect(-w / 2 - 1, barY - 1, w + 2, 7).fill(0x06080f);
        cgG.canCizim.rect(-w / 2, barY, w, 5).fill(0x20354a);
        if (oran > 0) cgG.canCizim.rect(-w / 2, barY, Math.round(w * oran), 5).fill(0x4be8b0);
      }
    }

    // Canavarlar (oyuncu mermi/asa attıysa ölen canavarlar mermi çarpana kadar sahnede kalır!)
    const canliIdler = new Set(durum.canavarlar.filter((c) => c.can > 0).map((c) => c.id));
    for (const [id, g] of this.canavarGorunum) {
      if (!canliIdler.has(id)) {
        if (firlatVar && g.kat.visible) {
          this.gecikmisOluler.push(g.kat);
        } else {
          this.varlikKat.removeChild(g.kat);
          g.kat.destroy({ children: true });
        }
        this.canavarGorunum.delete(id);
      }
    }
    for (const c of durum.canavarlar) {
      if (c.can <= 0) continue;
      let g = this.canavarGorunum.get(c.id);
      // Aynı id farklı canavar türüyle denk gelirse eski görseli imha et (Yarasa asla Goblin görünmez!)
      if (g && g.veriId !== c.veriId) {
        this.varlikKat.removeChild(g.kat);
        g.kat.destroy({ children: true });
        this.canavarGorunum.delete(c.id);
        g = undefined;
      }
      if (!g) {
        const kat = new Container();
        const golge = new Sprite(this.golgeDoku);
        golge.anchor.set(0.5);
        golge.width = c.bossMu ? 46 : 28;
        golge.height = c.bossMu ? 16 : 11;
        golge.alpha = 0.48;
        const sp = new Sprite(this.canavarDokusu(c));
        sp.anchor.set(0.5, 0.96);
        const olc = c.bossMu
          ? 1.48
          : c.veriId === 'mahzen_haydut'
            ? 1.52
            : c.veriId === 'goblin' || c.veriId === 'goblin_okcu'
              ? 0.74
              : c.veriId === 'balcik'
                ? c.bolunmusMu ? 0.82 : 1.15
                : c.veriId === 'sis_yarasa'
                  ? 1.12
                  : 0.95;
        sp.scale.set(olc);
        const canCizim = new Graphics();
        const efk = new Graphics();
        const tepeY = c.bossMu ? -76 : c.veriId === 'fare' ? -36 : c.veriId === 'mahzen_haydut' ? -56 : -50;
        const adEtiket = new Text({
          text: c.ad,
          style: {
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontWeight: '800',
            fontSize: c.bossMu ? 11 : 9.5,
            fill: c.bossMu ? 0xffdf70 : 0xf2dfb3,
            stroke: { color: 0x05070e, width: 3 },
          },
        });
        adEtiket.anchor.set(0.5, 1);
        adEtiket.y = tepeY - 7;
        const etiket = new Text({
          text: '',
          style: {
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontWeight: '800',
            fontSize: 9,
            fill: 0x98a6c4,
            stroke: { color: 0x05070e, width: 2.5 },
          },
        });
        etiket.anchor.set(0.5, 1);
        etiket.y = tepeY - 19;
        kat.addChild(golge, sp, efk, canCizim, adEtiket, etiket);
        kat.visible = false;
        this.varlikKat.addChild(kat);
        g = {
          kat,
          sp,
          canCizim,
          efk,
          adEtiket,
          etiket,
          veriId: c.veriId,
          x: c.x * T + 20,
          y: c.y * T + 34,
          olc,
          yon: 1,
          atlamaX: 0,
          atlamaY: 0,
          saldiriSure: 0,
          yaralanmaSure: 0,
          adimSure: 0,
          durumSayac: Math.random() * 0.25,
        };
        this.canavarGorunum.set(c.id, g);
      }
      const onceGor = g.kat.visible;
      const gor = gorunuyorMu(durum.harita, c.x, c.y);
      g.kat.visible = gor;
      // Görüşe yeni giren veya sisteki canavarların konumunu anında eşitle — asla odalar arası uçmasın!
      if (!gor || !onceGor) {
        g.x = c.x * T + 20;
        g.y = c.y * T + 34;
        g.kat.x = g.x;
        g.kat.y = g.y;
        g.kat.zIndex = g.y;
      }
      if (gor) {
        const on = vurusOnizle(durum, c);
        g.adEtiket.text = c.durum === 'uyuyor' ? `${c.ad} (Zzz)` : c.ad;
        g.etiket.text = `%${on.isabet} · ${on.enAz}-${on.enCok}${on.oldurebilir ? ' ☠' : ''}`;
        g.etiket.style.fill = on.surpriz ? 0x6be4ff : on.oldurebilir ? 0xff7a92 : 0xd5e0f5;
        // Canavarın üstünde: Kırmızı arka plan üzerinde yeşil can barı!
        const barY = (c.bossMu ? -76 : c.veriId === 'fare' ? -36 : c.veriId === 'mahzen_haydut' ? -56 : -50) - 5;
        const w = c.bossMu ? 54 : 36;
        const hBar = c.bossMu ? 6 : 5;
        const oran = Math.max(0, Math.min(1, c.can / Math.max(1, c.enCokCan)));
        g.canCizim.clear();
        g.canCizim.rect(-w / 2 - 1, barY - 1, w + 2, hBar + 2).fill(0x06080f);
        g.canCizim.rect(-w / 2, barY, w, hBar).fill(0xb82538); // Eksilen can (kırmızı arka plan)
        if (oran > 0) g.canCizim.rect(-w / 2, barY, Math.round(w * oran), hBar).fill(0x3fd46c); // Kalan can (yeşil bar)
      }
    }

    this.sisVeTehlikeCiz(durum);
    if (!firlatVar) this.zeminEfektleriniEsitle(durum);
    this.olaylariOynat(durum, olaylar);
  }

  private zeminEfektleriniEsitle(durum: OyunDurumu): void {
    const aktifAnahtarlar = new Set<string>();
    for (const z of durum.zeminEfektleri ?? []) {
      const k = `${z.x},${z.y},${z.tur}`;
      aktifAnahtarlar.add(k);
      let g = this.zeminGorseller.get(k);
      if (!g) {
        const kat = new Container();
        kat.x = z.x * T;
        kat.y = z.y * T;
        if (z.tur === 'zehir') {
          // 5×5 tam kareyi dolduran katmanlı yeşil zehir sisi bulutları
          const bg = new Graphics().rect(0, 0, T, T).fill({ color: 0x3b8c26, alpha: 0.28 });
          const sis1 = new Sprite(this.dumanDoku);
          sis1.anchor.set(0.5);
          sis1.x = 18;
          sis1.y = 20;
          sis1.width = 48;
          sis1.height = 48;
          sis1.tint = 0x7de042;
          sis1.alpha = 0.65;
          const sis2 = new Sprite(this.dumanDoku);
          sis2.anchor.set(0.5);
          sis2.x = 24;
          sis2.y = 14;
          sis2.width = 36;
          sis2.height = 36;
          sis2.tint = 0xc8ff6b;
          sis2.alpha = 0.45;
          kat.addChild(bg, sis1, sis2);
        } else if (z.tur === 'buz') {
          // Parlayan kristal buz tabakası + çatlak çizgileri
          const bg = new Graphics()
            .rect(1, 1, T - 2, T - 2)
            .fill({ color: 0x6be4ff, alpha: 0.34 })
            .stroke({ color: 0xd9fbff, width: 1.5, alpha: 0.72 })
            .moveTo(6, 12).lineTo(18, 8).lineTo(28, 16)
            .moveTo(10, 28).lineTo(22, 22).lineTo(34, 30)
            .stroke({ color: 0xffffff, width: 1.2, alpha: 0.65 });
          kat.addChild(bg);
        } else if (z.tur === 'duman') {
          const sis = new Sprite(this.dumanDoku);
          sis.anchor.set(0.5);
          sis.x = 20;
          sis.y = 20;
          sis.width = 48;
          sis.height = 48;
          sis.tint = 0x8ea0bd;
          sis.alpha = 0.52;
          kat.addChild(sis);
        } else if (z.tur === 'ok_yagmuru') {
          const bg = new Graphics()
            .rect(2, 2, T - 4, T - 4)
            .fill({ color: 0xf2be54, alpha: 0.16 })
            .stroke({ color: 0xffe28a, width: 1.2, alpha: 0.65 });
          kat.addChild(bg);
        } else if (z.tur === 'cember') {
          const bg = new Graphics()
            .rect(1, 1, T - 2, T - 2)
            .fill({ color: 0x6be4ff, alpha: 0.16 })
            .stroke({ color: 0xf2be54, width: 1.4, alpha: 0.72 });
          kat.addChild(bg);
        } else {
          // Alev / kor tabakası
          const bg = new Graphics()
            .rect(2, 2, T - 4, T - 4)
            .fill({ color: 0xff6b1a, alpha: 0.28 })
            .rect(8, 10, 8, 6).fill({ color: 0xffb83d, alpha: 0.45 })
            .rect(22, 22, 10, 6).fill({ color: 0xff8a24, alpha: 0.4 });
          kat.addChild(bg);
        }
        kat.alpha = 0;
        this.zeminEfektKat.addChild(kat);
        g = { kat, x: z.x, y: z.y, tur: z.tur, aktif: true, alfa: 0, faz: Math.random() * 6.28, parcacikSayac: Math.random() * 0.4 };
        this.zeminGorseller.set(k, g);
      } else {
        g.aktif = true;
      }
    }
    // Süresi dolan alanları anında silmek yerine yumuşakça sönüp dağılacak (aktif = false) şekilde işaretle!
    for (const [k, g] of this.zeminGorseller) {
      if (!aktifAnahtarlar.has(k)) g.aktif = false;
    }
  }

  private esyaDokusu(veriId: string): Texture {
    if (veriId.startsWith('pence')) return this.dokular.silah_pence;
    if (veriId.startsWith('balta')) return this.dokular.silah_balta;
    if (veriId.startsWith('mizrak')) return this.dokular.silah_mizrak;
    if (veriId === 'duman_topu') return this.dokular.duman_topu;
    if (veriId === 'ag') return this.dokular.ag;
    if (veriId.startsWith('hbaslik')) return this.dokular.bas_hbaslik;
    if (veriId.startsWith('migfer')) return this.dokular.bas_migfer;
    if (veriId.startsWith('kask')) return this.dokular.bas_kask;
    if (veriId.startsWith('sapka')) return this.dokular.bas_sapka;
    const yol = esyaSimgeYolu(veriId);
    for (const k of Object.keys(this.dokular)) {
      if ((OYUN_GORSEL as unknown as Record<string, string>)[k] === yol) return this.dokular[k];
    }
    return this.dokular.tomar;
  }

  private canavarDokusu(c: CanavarOrnek): Texture {
    if (c.veriId === 'goblin' || c.veriId === 'goblin_okcu') return this.goblinKareler[0];
    if (c.veriId === 'sis_yarasa') return this.dokular.can_sis_yarasa;
    if (c.veriId === 'balcik') return this.dokular.can_balcik;
    if (c.veriId === 'balyoz') return this.dokular.can_balyoz;
    if (c.veriId === 'fare') return this.dokular.fare;
    if (c.veriId === 'mahzen_haydut') return this.dokular.haydut;
    if (this.dokular[`boss_${c.veriId}`]) return this.dokular[`boss_${c.veriId}`];
    if (['iskelet_e', 'iskelet_okcu', 'hortlak', 'mezar_bekcisi', 'kript_rahibi'].includes(c.veriId)) return this.dokular.can_iskelet;
    if (['orumcek', 'zehir_kurbaga', 'sazan_adam', 'suluk', 'mantar_adam', 'batak_cadisi'].includes(c.veriId)) return this.dokular.can_batak;
    if (['cuce_muhafiz', 'cuce_tufekci', 'otomat', 'demirci', 'bombaci', 'kor_koopegi'].includes(c.veriId)) return this.dokular.can_dokum;
    if (['yeti', 'buz_kurdu', 'buz_buyucusu', 'kristal', 'buz_hayaleti', 'gol_yilani'].includes(c.veriId)) return this.dokular.can_buz;
    if (['iblis_savasci', 'kor_seytan', 'ates_ruhu', 'lav_yengeci', 'kul_buyucu', 'patlayan_kafa'].includes(c.veriId)) return this.dokular.can_kor;
    if (['bosluk_sovalye', 'goz', 'yansima', 'bosluk_suru', 'kahin', 'ezici', 'golge_ruh'].includes(c.veriId)) return this.dokular.can_bosluk;
    return this.dokular.haydut;
  }

  private bolgeRenkleri(bolgeId: string): { zemin: number; duvar: number; sutun: number } {
    switch (bolgeId) {
      case 'bataklik': return { zemin: 0xb7cfa6, duvar: 0x7c8f73, sutun: 0x62735c };
      case 'kript': return { zemin: 0xc2b8d4, duvar: 0x8d82a6, sutun: 0x6c6382 };
      case 'dokumhane': return { zemin: 0xdcc0a8, duvar: 0xa87e68, sutun: 0x7e6456 };
      case 'buz': return { zemin: 0xc8e4f5, duvar: 0x8bb4d4, sutun: 0x6891b8 };
      case 'kor': return { zemin: 0xdba89a, duvar: 0x9e594c, sutun: 0x6e3a32 };
      case 'bosluk': return { zemin: 0x9b8bb8, duvar: 0x5c4c7a, sutun: 0x42355c };
      default: return { zemin: 0xeae4da, duvar: 0xc8c0b8, sutun: 0x9aa4b8 };
    }
  }

  private zeminYenidenKur(durum: OyunDurumu): void {
    this.zeminKat.removeChildren().forEach((c) => c.destroy());
    const h = durum.harita;
    const golge = new Graphics();

    const renk = this.bolgeRenkleri(durum.bolgeId);
    for (let y = 0; y < h.yukseklik; y++) {
      for (let x = 0; x < h.genislik; x++) {
        const gor = h.goruluyor[y * h.genislik + x];
        if (gor === 0) continue;
        const tur = kareAl(h, x, y);
        const idx = (y % 4) * 4 + (x % 4);
        const sp = new Sprite(tur === 'duvar' || tur === 'sutun' ? this.duvarKareler[idx] : this.zeminKareler[idx]);
        sp.x = x * T;
        sp.y = y * T;
        sp.width = T;
        sp.height = T;
        sp.tint = tur === 'sutun' ? renk.sutun : tur === 'duvar' ? renk.duvar : renk.zemin;
        this.zeminKat.addChild(sp);

        if (tur === 'kapi_kapali' || tur === 'kapi_acik') {
          const k = new Sprite(tur === 'kapi_kapali' ? this.dokular.kapi : this.dokular.acikKapi);
          k.x = x * T;
          k.y = y * T;
          k.width = T;
          k.height = T;
          this.zeminKat.addChild(k);
        } else if (tur === 'merdiven') {
          const m = new Sprite(this.dokular.merdiven);
          m.x = x * T;
          m.y = y * T;
          m.width = T;
          m.height = T;
          this.zeminKat.addChild(m);
        } else if (tur === 'su') {
          const s = new Sprite(this.dokular.su);
          s.x = x * T;
          s.y = y * T;
          s.width = T;
          s.height = T;
          s.alpha = 0.85;
          this.zeminKat.addChild(s);
        } else if (tur === 'tuccar' || tur === 'kazan') {
          const oz = new Sprite(tur === 'tuccar' ? this.dokular.ozel_tuccar : this.dokular.ozel_kazan);
          oz.x = x * T - 3;
          oz.y = y * T - 6;
          oz.width = 46;
          oz.height = 46;
          this.zeminKat.addChild(oz);
        } else if (tur === 'tuzak_ok' || tur === 'tuzak_sokuk') {
          const tz = new Sprite(tur === 'tuzak_ok' ? this.dokular.ozel_tuzak_ok : this.dokular.ozel_tuzak_sokuk);
          tz.x = x * T + 3;
          tz.y = y * T + 3;
          tz.width = 34;
          tz.height = 34;
          this.zeminKat.addChild(tz);
        }

        if (tur === 'duvar' && y + 1 < h.yukseklik && kareAl(h, x, y + 1) !== 'duvar') {
          golge.rect(x * T, (y + 1) * T, T, 9).fill({ color: 0x07080d, alpha: 0.45 });
        }
      }
    }
    this.zeminKat.addChild(golge);
  }

  private sisVeTehlikeCiz(durum: OyunDurumu): void {
    const h = durum.harita;
    this.sisCizim.clear();
    for (let y = 0; y < h.yukseklik; y++) {
      for (let x = 0; x < h.genislik; x++) {
        const g = h.goruluyor[y * h.genislik + x];
        if (g === 1) {
          this.sisCizim.rect(x * T, y * T, T, T).fill({ color: 0x070912, alpha: 0.58 });
        }
      }
    }
    this.tehlikeCiz(durum);
  }

  private tehlikeCiz(durum: OyunDurumu): void {
    this.tehlikeCizim.clear();
    // Hamle modunda gidilebilecek komşu kareleri camgöbeği boya
    if (this.hamleModu) {
      const o = durum.oyuncu;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = o.x + dx;
          const ny = o.y + dy;
          if (kareAl(durum.harita, nx, ny) !== 'duvar' && kareAl(durum.harita, nx, ny) !== 'sutun') {
            this.tehlikeCizim.rect(nx * T + 2, ny * T + 2, T - 4, T - 4).fill({ color: 0x6be4ff, alpha: 0.22 }).stroke({ color: 0x6be4ff, width: 1.5 });
          }
        }
      }
    }

    // Fare barut fıçısının üstündeyse etki alanını (3x3) canlı göster!
    if (!this.nisanHedef && this.hoverKare) {
      const [fx, fy] = this.hoverKare;
      const ustundeFici = durum.ficilar.find((f) => !f.patladi && f.x === fx && f.y === fy && gorunuyorMu(durum.harita, fx, fy));
      if (ustundeFici) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ax = fx + dx;
            const ay = fy + dy;
            if (kareAl(durum.harita, ax, ay) !== 'duvar') {
              this.tehlikeCizim.rect(ax * T + 2, ay * T + 2, T - 4, T - 4).fill({ color: 0xff7b24, alpha: 0.24 }).stroke({ color: 0xff9d42, width: 1.5, alpha: 0.8 });
            }
          }
        }
      }
    }

    // Nişan alma hedef göstergesi + alan önizlemesi (PC'de fareyi takip eder; mobilde dokun-sürükle-bırak!)
    if (this.nisanHedef) {
      const hx = this.hoverKare ? this.hoverKare[0] : this.nisanHedef.x;
      const hy = this.hoverKare ? this.hoverKare[1] : this.nisanHedef.y;
      const { yaricap, renk } = this.nisanHedef;
      const ox = durum.oyuncu.x * T + 20;
      const oy = durum.oyuncu.y * T + 20;
      const tx = hx * T + 20;
      const ty = hy * T + 20;
      // Nişan çizgisi
      const adim = Math.max(4, Math.ceil(Math.hypot(tx - ox, ty - oy) / 10));
      for (let i = 1; i < adim; i++) {
        const t = i / adim;
        this.tehlikeCizim.circle(ox + (tx - ox) * t, oy + (ty - oy) * t, 2).fill({ color: renk, alpha: 0.75 });
      }
      // Alan etkisi önizlemesi (Ateş / Ayaz / Gaz)
      if (yaricap > 0) {
        for (let dy = -yaricap; dy <= yaricap; dy++) {
          for (let dx = -yaricap; dx <= yaricap; dx++) {
            const ax = hx + dx;
            const ay = hy + dy;
            if (kareAl(durum.harita, ax, ay) !== 'duvar') {
              this.tehlikeCizim.rect(ax * T + 2, ay * T + 2, T - 4, T - 4).fill({ color: renk, alpha: 0.22 }).stroke({ color: renk, width: 1, alpha: 0.6 });
            }
          }
        }
      }
      // Hedef nişangâh çerçevesi
      this.tehlikeCizim.rect(hx * T + 1, hy * T + 1, T - 2, T - 2).stroke({ color: renk, width: 2.5 });
      this.tehlikeCizim.circle(tx, ty, 6).stroke({ color: 0xffffff, width: 1.5, alpha: 0.85 });
    }

    // Bekleyen Meteor çarpma bölgesi (2 kare yarıçap uyarı!)
    for (const m of durum.bekleyenMeteorlar ?? []) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ax = m.x + dx;
          const ay = m.y + dy;
          if (kareAl(durum.harita, ax, ay) !== 'duvar') {
            this.tehlikeCizim.rect(ax * T + 2, ay * T + 2, T - 4, T - 4).fill({ color: 0xff521b, alpha: 0.26 }).stroke({ color: 0xffb83d, width: 1.2, alpha: 0.8 });
          }
        }
      }
      this.tehlikeCizim.circle(m.x * T + 20, m.y * T + 20, 14).stroke({ color: 0xffe478, width: 2.5 });
    }

    // İşaretli tehlike kareleri (çapraz kırmızı tarama)
    for (const c of durum.canavarlar) {
      if (c.can <= 0 || !c.isaretli) continue;
      for (const [kx, ky] of c.isaretli.kareler) {
        if (!gorunuyorMu(durum.harita, kx, ky)) continue;
        const tx = kx * T;
        const ty = ky * T;
        this.tehlikeCizim.rect(tx, ty, T, T).fill({ color: 0xff5c78, alpha: 0.28 });
        for (let d = -T; d < T; d += 8) {
          this.tehlikeCizim.moveTo(tx + Math.max(0, d), ty + Math.max(0, -d)).lineTo(tx + Math.min(T, d + T), ty + Math.min(T, T - d));
        }
        this.tehlikeCizim.stroke({ color: 0xff5c78, width: 1.5, alpha: 0.65 });
        this.tehlikeCizim.rect(tx + 1, ty + 1, T - 2, T - 2).stroke({ color: 0xff5c78, width: 2 });
      }
    }
  }

  private parcacikCikar(opts: {
    bicim: ParcacikBicim;
    x: number;
    y: number;
    vx?: number;
    vy?: number;
    ay?: number;
    yerY?: number;
    vAci?: number;
    omur: number;
    b: number;
    b2?: number;
    alfa?: number;
    renkler: number[];
    isiyan?: boolean;
  }): void {
    const p = this.parcacikHavuzu.find((q) => !q.aktif);
    if (!p) return;
    p.aktif = true;
    p.x = opts.x;
    p.y = opts.y;
    p.vx = opts.vx ?? 0;
    p.vy = opts.vy ?? 0;
    p.ay = opts.ay ?? 0;
    p.sur = 0.93;
    p.yerY = opts.yerY ?? 0;
    p.aci = Math.random() * 6.28;
    p.vAci = opts.vAci ?? 0;
    p.yas = 0;
    p.omur = opts.omur;
    p.b = opts.b;
    p.b2 = opts.b2 ?? 0;
    p.alfa = opts.alfa ?? 1;
    p.renkler = opts.renkler;

    const isiyan = opts.isiyan ?? (opts.bicim !== 'duman' && opts.bicim !== 'tas');
    p.sprite.texture =
      opts.bicim === 'buz' ? this.buzDoku : opts.bicim === 'duman' ? this.dumanDoku : opts.bicim === 'parilti' ? this.haleDoku : Texture.WHITE;
    p.sprite.blendMode = isiyan ? 'add' : 'normal';
    const kat = isiyan ? this.isiyanKat : this.altParcacikKat;
    if (p.sprite.parent !== kat) kat.addChild(p.sprite);
    p.sprite.visible = true;
    p.sprite.x = p.x;
    p.sprite.y = p.y;
  }

  private sayiCikar(x: number, y: number, metin: string, renk = 0xffffff, buyuk = false): void {
    const yz = this.yaziHavuzu.find((q) => !q.aktif);
    if (!yz) return;
    yz.aktif = true;
    yz.x = x + (Math.random() - 0.5) * 14;
    yz.y = y - 24;
    yz.yas = 0;
    yz.omur = buyuk ? 1.0 : 0.82;
    yz.metin.text = metin;
    yz.metin.style.fontSize = buyuk ? 22 : 16;
    yz.metin.style.fill = renk;
    yz.metin.x = yz.x;
    yz.metin.y = yz.y;
    yz.metin.alpha = 1;
    yz.metin.visible = true;
  }

  private isikEkle(x: number, y: number, r: number, renk: number, guc: number, omur: number): void {
    const l = this.dinamikIsiklar.find((q) => !q.aktif);
    if (!l) return;
    l.aktif = true;
    l.x = x;
    l.y = y;
    l.r = r;
    l.renk = renk;
    l.guc = guc;
    l.yas = 0;
    l.omur = omur;
  }

  // Piksel-sanatı düzensiz is/kül kalıntısı ve kırık fıçı kıymıkları (düz yuvarlak elips YOK!)
  private pixelYanikIziCiz(wx: number, wy: number, ficiMi: boolean): void {
    const px = (x: number, y: number, w: number, h: number, col: number, alpha: number) => {
      this.izCizim.rect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h).fill({ color: col, alpha });
    };
    // Düzensiz kollar halinde yayılan piksel kurum ve kül öbekleri
    const kolSayisi = 7;
    for (let k = 0; k < kolSayisi; k++) {
      const aci = (k / kolSayisi) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const erim = 14 + Math.random() * 20;
      for (let d = 2; d < erim; d += 4) {
        const jx = (Math.random() - 0.5) * 6;
        const jy = (Math.random() - 0.5) * 5;
        const b = d < erim * 0.55 ? 6 : 4;
        px(wx + Math.cos(aci) * d + jx - b / 2, wy + 4 + Math.sin(aci) * d * 0.72 + jy - b / 2, b, b, 0x0b0807, d < erim * 0.5 ? 0.55 : 0.34);
      }
    }
    // Merkezde birkaç kül parçası (açık gri-kahve piksel lekeleri)
    for (let i = 0; i < 8; i++) {
      px(wx + (Math.random() - 0.5) * 24, wy + 2 + (Math.random() - 0.5) * 16, 4, 2, 0x3b3532, 0.52);
    }
    // Fıçı patlamasıysa dağılmış kırık tahta çıtaları + bükülmüş demir çember parçaları
    if (ficiMi) {
      for (let i = 0; i < 7; i++) {
        const a = Math.random() * 6.28;
        const dist = 10 + Math.random() * 20;
        const sx = wx + Math.cos(a) * dist;
        const sy = wy + 4 + Math.sin(a) * dist * 0.7;
        const yatay = Math.random() > 0.45;
        px(sx, sy, yatay ? 8 : 3, yatay ? 3 : 7, i % 2 === 0 ? 0x57331a : 0x7a4b28, 0.9);
        px(sx, sy, yatay ? 8 : 3, 1, 0x1a100a, 0.7);
      }
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * 6.28;
        px(wx + Math.cos(a) * (12 + Math.random() * 14), wy + 4 + Math.sin(a) * 10, 6, 2, 0x5d687d, 0.85);
      }
    }
    // Sönmekte olan küçük kor pikselleri
    for (let i = 0; i < 5; i++) {
      px(wx + (Math.random() - 0.5) * 18, wy + 3 + (Math.random() - 0.5) * 12, 2, 2, i % 2 === 0 ? 0xff7b24 : 0xffbe42, 0.68);
    }
  }

  // ORGANİK EFEKTLER — düz geometrik daire patlaması YOK!
  private organikAtesPatlamasi(wx: number, wy: number, ficiMi = false): void {
    ses.cal('ates', 4);
    this.isikEkle(wx, wy, 200, 0xff7b24, 1.5, 0.52);
    // Düzensiz çok loblu alev dilleri
    for (let i = 0; i < 32; i++) {
      const a = Math.random() * 6.28;
      const h = 35 + Math.random() * 145;
      this.parcacikCikar({
        bicim: i % 2 === 0 ? 'parilti' : 'kare',
        x: wx + (Math.random() - 0.5) * 16,
        y: wy + (Math.random() - 0.5) * 14,
        vx: Math.cos(a) * h,
        vy: Math.sin(a) * h - 38,
        ay: 110,
        omur: 0.4 + Math.random() * 0.28,
        b: i % 2 === 0 ? 18 : 5,
        b2: 2,
        renkler: PALET.ates,
      });
    }
    // Yükselen kara duman sütunu
    for (let i = 0; i < 12; i++) {
      this.parcacikCikar({
        bicim: 'duman',
        x: wx + (Math.random() - 0.5) * 28,
        y: wy,
        vx: (Math.random() - 0.5) * 32,
        vy: -26 - Math.random() * 30,
        omur: 1.0,
        b: 14,
        b2: 34,
        alfa: 0.52,
        renkler: PALET.duman,
        isiyan: false,
      });
    }
    this.pixelYanikIziCiz(wx, wy, ficiMi);
  }

  private zehirBulutu(wx: number, wy: number): void {
    ses.cal('zehir', 2);
    this.isikEkle(wx, wy, 190, 0x8ef23b, 1.1, 0.55);
    // Tam 5×5 alana (200×200 px) yoğun yayılan yeşil zehir bulutu patlaması!
    for (let i = 0; i < 48; i++) {
      this.parcacikCikar({
        bicim: 'duman',
        x: wx + (Math.random() - 0.5) * 185,
        y: wy + (Math.random() - 0.5) * 185,
        vx: (Math.random() - 0.5) * 24,
        vy: -12 - Math.random() * 14,
        omur: 1.15,
        b: 28,
        b2: 46,
        alfa: 0.62,
        renkler: PALET.zehir,
        isiyan: false,
      });
    }
  }

  private organikBuzParcalama(wx: number, wy: number): void {
    ses.cal('buz', 4);
    this.isikEkle(wx, wy, 200, 0x9cf7ff, 1.6, 0.5);
    // 3×3 alan boyunca don sisi + 34 keskin dönen buz kıymığı!
    for (let i = 0; i < 18; i++) {
      this.parcacikCikar({
        bicim: 'duman',
        x: wx + (Math.random() - 0.5) * 105,
        y: wy + (Math.random() - 0.5) * 105,
        vx: (Math.random() - 0.5) * 22,
        vy: -14 - Math.random() * 16,
        omur: 0.9,
        b: 22,
        b2: 38,
        alfa: 0.58,
        renkler: PALET.buz,
        isiyan: true,
      });
    }
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * 6.28;
      const h = 75 + Math.random() * 165;
      this.parcacikCikar({
        bicim: 'buz',
        x: wx + (Math.random() - 0.5) * 28,
        y: wy + (Math.random() - 0.5) * 28,
        vx: Math.cos(a) * h,
        vy: Math.sin(a) * h - 85,
        ay: 440,
        yerY: wy + 18,
        vAci: (Math.random() - 0.5) * 16,
        omur: 0.72,
        b: 11 + Math.random() * 5,
        b2: 4,
        renkler: PALET.buz,
      });
    }
  }

  private esyaToplamaSesi(esyaId: string | undefined): SesTuru {
    if (!esyaId || esyaId === 'altin') return 'esya_altin';
    if (esyaId === 'sifa' || esyaId === 'oz_iksiri' || esyaId === 'ates_i' || esyaId === 'buz_i' || esyaId === 'gaz_i') return 'esya_sise';
    if (
      esyaId.startsWith('hancer') ||
      esyaId.startsWith('pence') ||
      esyaId.startsWith('yay') ||
      esyaId === 'firlatma_bicagi' ||
      esyaId === 'ag' ||
      esyaId === 'duman_topu'
    ) {
      return 'esya_hafif';
    }
    if (
      esyaId.startsWith('kilic') ||
      esyaId.startsWith('balta') ||
      esyaId.startsWith('topuz') ||
      esyaId.startsWith('mizrak') ||
      esyaId.startsWith('agir') ||
      esyaId.startsWith('orta') ||
      esyaId.startsWith('kalkan') ||
      esyaId.startsWith('kask') ||
      esyaId.startsWith('migfer') ||
      esyaId === 'ors'
    ) {
      return 'esya_agir';
    }
    return 'esya_kumas';
  }

  private esyaToplamaEfekti(ox: number, oy: number, esyaId: string | undefined, etiket: string | undefined): void {
    ses.cal(this.esyaToplamaSesi(esyaId), 2);
    const doku =
      esyaId === 'altin'
        ? this.dokular.altin
        : esyaId === 'ors'
          ? this.dokular.tas
          : esyaId === 'azik'
            ? this.dokular.sifa
            : esyaId
              ? this.esyaDokusu(esyaId)
              : this.dokular.altin;
    const sp = new Sprite(doku);
    sp.anchor.set(0.5);
    sp.width = 28;
    sp.height = 28;
    sp.x = ox;
    sp.y = oy;
    this.mermiKat.addChild(sp);
    this.toplananlar.push({ sp, basX: ox, basY: oy, yas: 0, omur: 0.46 });

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.parcacikCikar({
        bicim: 'parilti',
        x: ox + Math.cos(a) * 6,
        y: oy + Math.sin(a) * 6,
        vx: Math.cos(a) * 38,
        vy: Math.sin(a) * 32 - 34,
        omur: 0.44,
        b: 8,
        b2: 1,
        renkler: esyaId === 'altin' ? PALET.altin : [0xffffff, 0x8ef5ff, 0x45b8e8, 0x164a78],
      });
    }
    if (etiket) {
      const renk = esyaId === 'altin' ? 0xffd470 : esyaId === 'azik' ? 0x8af2b8 : 0x7ef4ff;
      this.sayiCikar(ox, oy - 8, etiket, renk, false);
    }
  }

  private olaylariOynat(durum: OyunDurumu, olaylar: OyunOlayi[]): void {
    // Oyuncu fırlatma veya menzilli asa/yay saldırısı varsa çarpışma anına kadar hasar & patlama olaylarını beklet!
    const firlatIdx = olaylar.findIndex(
      (ol) =>
        (ol.tur === 'beceri' && (ol.efekt === 'bicak' || ol.efekt === 'ates' || ol.efekt === 'buz' || ol.efekt === 'gaz' || ol.efekt === 'ag')) ||
        (ol.tur === 'vurdu' && (ol.efekt === 'asa' || ol.efekt === 'yay'))
    );
    const ertelenenler: OyunOlayi[] = [];
    let islenecekler = olaylar;

    if (firlatIdx >= 0) {
      const fOl = olaylar[firlatIdx];
      // Mermi havadayken canavar hareketi ve karşı saldırıları kilitle: önce çarp -> sonra patla/öl -> sonra kalanlar yürüsün!
      this.hareketKilit = true;
      islenecekler = [];
      for (let i = 0; i < olaylar.length; i++) {
        const ol = olaylar[i];
        if (i === firlatIdx) continue;
        if (i > firlatIdx) {
          ertelenenler.push(ol);
        } else {
          islenecekler.push(ol);
        }
      }

      const ox = (fOl.x ?? durum.oyuncu.x) * T + 20;
      const oy = (fOl.y ?? durum.oyuncu.y) * T + 16;
      // Hedef canavar varsa tam ekrandaki GÜNCEL konumuna (yürümeden önceki karesine!) nişan al
      const hedefGor = fOl.hedefCanavarId !== undefined ? this.canavarGorunum.get(fOl.hedefCanavarId) : undefined;
      const hx = hedefGor ? hedefGor.x : (fOl.hedefX ?? fOl.x ?? durum.oyuncu.x) * T + 20;
      const hy = hedefGor ? hedefGor.y - 16 : (fOl.hedefY ?? fOl.y ?? durum.oyuncu.y) * T + 18;
      this.khYon = hx >= ox ? 1 : -1;
      const mes = Math.hypot(hx - ox, hy - oy);

      if (fOl.tur === 'vurdu' && fOl.efekt === 'asa') {
        // ELEMENTÇİ / ÖLÜÇAĞIRAN ASA BÜYÜ ATIŞI (kılıç sallama değil, asa kaldırma + parlayan büyü küresi!)
        this.khKip = 'buyu';
        this.khKareZaman = 0;
        this.khKareIdx = 0;
        const elem = fOl.element ?? 'ates';
        const renk = elem === 'buz' ? 0x6be4ff : elem === 'yildirim' ? 0xffe46b : elem === 'golge' ? 0xb56bff : 0xff7b24;
        const palet = elem === 'buz' ? PALET.buz : elem === 'yildirim' ? PALET.altin : elem === 'golge' ? [0xffffff, 0xd89eff, 0x8038c4, 0x2b1047] : PALET.ates;
        ses.cal('asa', 2);
        this.isikEkle(ox, oy - 6, 95, renk, 1.0, 0.22);

        const orbSp = new Sprite(this.haleDoku);
        orbSp.anchor.set(0.5);
        orbSp.width = 24;
        orbSp.height = 24;
        orbSp.tint = renk;
        orbSp.blendMode = 'add';
        orbSp.visible = false;
        this.mermiKat.addChild(orbSp);

        this.mermiler.push({
          sp: orbSp,
          tur: 'buyu',
          element: elem,
          basX: ox + this.khYon * 10,
          basY: oy - 6,
          hedefX: hx,
          hedefY: hy,
          hazirlikSure: 0.09,
          ucusSure: Math.max(0.14, Math.min(0.32, mes / 560)),
          yas: 0,
          firlatildi: false,
          donus: 0,
          yayYukseklik: 4,
          izSayac: 0,
          carpisma: () => {
            this.isikEkle(hx, hy, 130, renk, 1.3, 0.3);
            for (let i = 0; i < 16; i++) {
              const a = Math.random() * 6.28;
              const h = 45 + Math.random() * 115;
              this.parcacikCikar({ bicim: elem === 'buz' ? 'buz' : 'parilti', x: hx, y: hy, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 18, ay: 120, omur: 0.36, b: 10, b2: 2, renkler: palet });
            }
            if (fOl.miktar) {
              this.sayiCikar(hx, hy, fOl.kritik ? `${fOl.miktar}!` : String(fOl.miktar), renk, Boolean(fOl.kritik || fOl.surpriz));
            }
            this.gecikmisCarpismaOynat(durum, ertelenenler);
          },
        });
      } else if (fOl.tur === 'vurdu' && fOl.efekt === 'yay') {
        // AVCI YAY ATIŞI (nişan pozu + hızlı ok uçuşu!)
        this.khKip = 'nisan';
        this.khKareZaman = 0;
        this.khKareIdx = 0;
        ses.cal('yay', 2);
        const okSp = new Sprite(this.dokular.bicak);
        okSp.anchor.set(0.5);
        okSp.width = 20;
        okSp.height = 20;
        okSp.rotation = Math.atan2(hy - oy, hx - ox) + Math.PI / 4;
        okSp.visible = false;
        this.mermiKat.addChild(okSp);
        this.mermiler.push({
          sp: okSp,
          tur: 'ok',
          basX: ox + this.khYon * 8,
          basY: oy - 4,
          hedefX: hx,
          hedefY: hy,
          hazirlikSure: 0.08,
          ucusSure: Math.max(0.11, Math.min(0.24, mes / 680)),
          yas: 0,
          firlatildi: false,
          donus: 0,
          yayYukseklik: 8,
          izSayac: 0,
          carpisma: () => {
            ses.cal('hancer', 2);
            if (fOl.miktar) {
              this.sayiCikar(hx, hy, fOl.kritik ? `${fOl.miktar}!` : String(fOl.miktar), fOl.kritik ? 0xffdf70 : 0xffffff, Boolean(fOl.kritik || fOl.surpriz));
            }
            this.gecikmisCarpismaOynat(durum, ertelenenler);
          },
        });
      } else {
        this.khKip = 'firlat';
        this.khKareZaman = 0;
        this.khKareIdx = 0;
        const doku = fOl.esyaId ? this.esyaDokusu(fOl.esyaId) : fOl.efekt === 'bicak' ? this.dokular.bicak : this.dokular.iksir2;
        this.khFirlat.texture = doku;
        this.khFirlat.visible = true;

        const mermiSp = new Sprite(doku);
        mermiSp.anchor.set(0.5);
        mermiSp.width = fOl.efekt === 'ag' ? 22 : 26;
        mermiSp.height = fOl.efekt === 'ag' ? 22 : 26;
        mermiSp.visible = false;
        this.mermiKat.addChild(mermiSp);

        const tur = fOl.efekt as 'bicak' | 'ates' | 'buz' | 'gaz' | 'ag';
        this.mermiler.push({
          sp: mermiSp,
          tur,
          basX: ox,
          basY: oy,
          hedefX: hx,
          hedefY: hy,
          hazirlikSure: 0.14,
          ucusSure: Math.max(0.16, Math.min(0.38, mes / 480)),
          yas: 0,
          firlatildi: false,
          donus: tur === 'bicak' ? 20 : tur === 'ag' ? 4 : 12,
          yayYukseklik: tur === 'bicak' ? Math.min(18, mes * 0.1) : Math.min(44, 16 + mes * 0.22),
          izSayac: 0,
          carpisma: () => {
            if (tur === 'bicak') {
              ses.cal('hancer', 2);
              for (let i = 0; i < 10; i++) {
                const a = Math.random() * 6.28;
                this.parcacikCikar({ bicim: 'kare', x: hx, y: hy, vx: Math.cos(a) * 105, vy: Math.sin(a) * 105 - 20, ay: 220, omur: 0.3, b: 3.5, renkler: PALET.kivilcim });
              }
            } else if (tur === 'ag') {
              // Ağ hedefe açılıp sarılıyor — ip gerilme sesi + halat lifleri + KÖK yazısı!
              ses.cal('esya_kumas', 3);
              for (let i = 0; i < 14; i++) {
                const a = (i / 14) * 6.28;
                this.parcacikCikar({ bicim: 'kare', x: hx + Math.cos(a) * 14, y: hy + Math.sin(a) * 10, vx: Math.cos(a) * 40, vy: Math.sin(a) * 28 - 10, ay: 180, omur: 0.42, b: 4, b2: 2, renkler: [0xe6d2a2, 0xb5955a, 0x73582c, 0x3b2c15], isiyan: false });
              }
              this.sayiCikar(hx, hy - 12, 'AĞA YAKALANDI!', 0xf2dfb3, false);
            } else {
              ses.cal('sise', 2);
              if (tur === 'ates') {
                this.organikAtesPatlamasi(hx, hy, false);
                if (!this.hareketAzalt) this.sarsinti = Math.max(this.sarsinti, 2.5);
              } else if (tur === 'buz') {
                this.organikBuzParcalama(hx, hy);
              } else if (tur === 'gaz') {
                this.zehirBulutu(hx, hy);
              }
            }
            this.gecikmisCarpismaOynat(durum, ertelenenler);
          },
        });
      }
    }

    for (const ol of islenecekler) {
      const ox = (ol.x ?? durum.oyuncu.x) * T + 20;
      const oy = (ol.y ?? durum.oyuncu.y) * T + 20;
      const hx = (ol.hedefX ?? ol.x ?? durum.oyuncu.x) * T + 20;
      const hy = (ol.hedefY ?? ol.y ?? durum.oyuncu.y) * T + 20;

      if (ol.tur === 'esya_aldi') {
        this.esyaToplamaEfekti(ox, oy, ol.esyaId, ol.etiket);
      } else if (ol.efekt === 'kapi_ac') {
        ses.cal('kapi', 2);
      } else if (ol.tur === 'cagri_olustu') {
        ses.cal(ol.efekt === 'kurt' ? 'cagri_kurt' : 'cagri_iskelet', 3);
        const pal = ol.efekt === 'kurt' ? PALET.altin : ol.efekt === 'kukla' ? PALET.toz : [0xffffff, 0xd89eff, 0x8038c4, 0x2b1047];
        this.isikEkle(ox, oy - 8, 120, ol.efekt === 'kurt' ? 0xf2be54 : 0xb56bff, 1.3, 0.45);
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * 6.28;
          this.parcacikCikar({
            bicim: i % 2 === 0 ? 'parilti' : 'kare',
            x: ox + Math.cos(a) * 12,
            y: oy + 6,
            vx: Math.cos(a) * 24,
            vy: -45 - Math.random() * 40,
            omur: 0.55,
            b: 7,
            b2: 1.5,
            renkler: pal,
          });
        }
        this.sayiCikar(ox, oy - 16, ol.efekt === 'golem' ? 'KEMİK GOLEM!' : ol.efekt === 'kurt' ? 'KURT!' : ol.efekt === 'kukla' ? 'KUKLA!' : 'İSKELET!', 0x9cf7ff, true);
      } else if (ol.tur === 'cagri_yuru' && ol.cagriId !== undefined) {
        const cgG = this.cagriGorunum.get(ol.cagriId);
        if (cgG) {
          if (ol.hedefX !== undefined && ol.x !== undefined && ol.hedefX !== ol.x) cgG.yon = ol.hedefX > ol.x ? 1 : -1;
          cgG.adimSure = 0.2;
        }
      } else if (ol.tur === 'cagri_vur' && ol.cagriId !== undefined) {
        const cgG = this.cagriGorunum.get(ol.cagriId);
        const aci = Math.atan2(hy - oy, hx - ox);
        if (cgG) {
          cgG.yon = hx >= ox ? 1 : -1;
          cgG.saldiriSure = 0.25;
          cgG.atlamaX = Math.cos(aci) * 12;
          cgG.atlamaY = Math.sin(aci) * 12;
        }
        ses.cal(ol.efekt === 'topuz' ? 'topuz' : 'kilic', 2);
        this.koniler.push({ tur: 'yay', x: ox + Math.cos(aci) * 14, y: oy + Math.sin(aci) * 14, aci, r: 24, renk: 0x7ef4ff, yas: 0, omur: 0.18, kal: 3 });
      } else if (ol.tur === 'cagri_oldu') {
        ses.cal('esya_agir', 2);
        for (let i = 0; i < 14; i++) {
          const a = Math.random() * 6.28;
          this.parcacikCikar({ bicim: 'kare', x: ox, y: oy - 6, vx: Math.cos(a) * 85, vy: Math.sin(a) * 60 - 30, ay: 220, omur: 0.45, b: 4, b2: 1.5, renkler: [0xebe5d8, 0xcfc7b8, 0x8a7d6e, 0x382f27], isiyan: false });
        }
      } else if (ol.tur === 'tuzak' && (ol.efekt === 'tuzak_kur' || ol.efekt === 'run_ciz' || ol.efekt === 'oyuncu_tuzak')) {
        ses.cal(ol.efekt === 'run_ciz' ? 'asa' : 'tuzak_sok', 2);
        const pal = ol.efekt === 'run_ciz' ? PALET.ates : PALET.altin;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * 6.28;
          this.parcacikCikar({ bicim: 'parilti', x: hx, y: hy, vx: Math.cos(a) * 42, vy: Math.sin(a) * 42, omur: 0.36, b: 6, b2: 1, renkler: pal });
        }
      } else if (ol.tur === 'tuzak' && ol.efekt === 'tuzak_sok') {
        // Tüm sınıflarda temiz tuzak sökme animasyonu: hedefe eğilip mekanizmayı çözme + yay kıvılcımları!
        this.khYon = hx >= ox ? 1 : -1;
        this.khCokmeSure = 0.62;
        this.khTuzakX = hx;
        this.khTuzakY = hy;
        this.khAtilmaX = Math.sign(hx - ox) * 9;
        this.khAtilmaY = Math.sign(hy - oy) * 6;
        ses.cal('tuzak_sok', 2);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 6.28;
          this.parcacikCikar({
            bicim: i % 2 === 0 ? 'parilti' : 'kare',
            x: hx,
            y: hy - 2,
            vx: Math.cos(a) * (48 + Math.random() * 35),
            vy: Math.sin(a) * 32 - 36,
            ay: 210,
            omur: 0.42,
            b: i % 2 === 0 ? 7 : 3,
            b2: 1,
            renkler: PALET.altin,
          });
        }
        this.sayiCikar(hx, hy - 10, '✓ Söküldü', 0x8af2b8, false);
      } else if (ol.tur === 'canavar_yuru' && ol.canavarId !== undefined) {
        const g = this.canavarGorunum.get(ol.canavarId);
        if (g) {
          if (ol.hedefX !== undefined && ol.x !== undefined && ol.hedefX !== ol.x) {
            g.yon = ol.hedefX > ol.x ? 1 : -1;
          }
          g.adimSure = 0.22;
        }
      } else if (ol.tur === 'canavar_vur' && ol.canavarId !== undefined) {
        const g = this.canavarGorunum.get(ol.canavarId);
        const aci = Math.atan2(hy - oy, hx - ox);
        if (g) {
          g.yon = hx >= ox ? 1 : -1;
          g.saldiriSure = 0.28;
          const itme = ol.efekt === 'ok' ? -5 : 13;
          g.atlamaX = Math.cos(aci) * itme;
          g.atlamaY = Math.sin(aci) * itme;
        }
        if (ol.efekt === 'ok') {
          ses.cal('yay', 2);
          const sp = new Sprite(this.dokular.bicak);
          sp.anchor.set(0.5);
          sp.width = 18;
          sp.height = 18;
          sp.rotation = aci + Math.PI / 4;
          this.mermiKat.addChild(sp);
          const mes = Math.hypot(hx - ox, hy - oy);
          this.mermiler.push({
            sp,
            tur: 'ok',
            basX: ox,
            basY: oy - 6,
            hedefX: hx,
            hedefY: hy - 6,
            hazirlikSure: 0.08,
            ucusSure: Math.max(0.12, Math.min(0.28, mes / 620)),
            yas: 0,
            firlatildi: false,
            donus: 0,
            yayYukseklik: 10,
            izSayac: 0,
            carpisma: () => {},
          });
        } else {
          this.koniler.push({ tur: 'yay', x: ox + Math.cos(aci) * 14, y: oy + Math.sin(aci) * 14, aci, r: 24, renk: 0xff8a78, yas: 0, omur: 0.18, kal: 3 });
        }
      } else if (ol.tur === 'yurudu' || ol.tur === 'hamle') {
        if (ol.hedefX !== undefined && ol.x !== undefined && ol.hedefX !== ol.x) {
          this.khYon = ol.hedefX > ol.x ? 1 : -1;
        }
        this.khKip = 'yuru';
        this.khKareZaman = 0;
        const hKareX = ol.hedefX ?? durum.oyuncu.x;
        const hKareY = ol.hedefY ?? durum.oyuncu.y;
        const zTur = kareAl(durum.harita, hKareX, hKareY);
        const adimSesi: SesTuru =
          zTur === 'su'
            ? 'adim_su'
            : durum.bolgeId === 'bataklik'
              ? 'adim_camur'
              : durum.bolgeId === 'dokumhane'
                ? 'adim_metal'
                : durum.bolgeId === 'buz'
                  ? 'adim_buz'
                  : durum.bolgeId === 'bosluk'
                    ? 'adim_bosluk'
                    : 'adim_tas';
        ses.cal(adimSesi, 1);
        const tozPalet = zTur === 'su' ? PALET.buz : durum.bolgeId === 'buz' ? PALET.buz : PALET.toz;
        for (let i = 0; i < (zTur === 'su' ? 5 : 3); i++) {
          this.parcacikCikar({
            bicim: zTur === 'su' ? 'kare' : 'duman',
            x: hx,
            y: hy + 12,
            vx: (Math.random() - 0.5) * (zTur === 'su' ? 42 : 20),
            vy: zTur === 'su' ? -24 - Math.random() * 18 : -14,
            ay: zTur === 'su' ? 140 : 0,
            omur: 0.3,
            b: zTur === 'su' ? 3 : 5,
            b2: zTur === 'su' ? 1.5 : 11,
            alfa: zTur === 'su' ? 0.78 : 0.42,
            renkler: tozPalet,
            isiyan: false,
          });
        }
      } else if (ol.tur === 'vurdu' && ol.efekt === 'ok') {
        // Goblin okçunun attığı ok uçuş animasyonu
        ses.cal('yay', 2);
        const sp = new Sprite(this.dokular.bicak);
        sp.anchor.set(0.5);
        sp.width = 18;
        sp.height = 18;
        sp.rotation = Math.atan2(hy - oy, hx - ox) + Math.PI / 4;
        this.mermiKat.addChild(sp);
        const mes = Math.hypot(hx - ox, hy - oy);
        this.mermiler.push({
          sp,
          tur: 'ok',
          basX: ox,
          basY: oy - 6,
          hedefX: hx,
          hedefY: hy - 6,
          hazirlikSure: 0,
          ucusSure: Math.max(0.12, Math.min(0.28, mes / 620)),
          yas: 0,
          firlatildi: true,
          donus: 0,
          yayYukseklik: 10,
          izSayac: 0,
          carpisma: () => {},
        });
      } else if (ol.tur === 'vurdu') {
        this.khKip = 'savur';
        this.khKareZaman = 0;
        this.khKareIdx = 0;
        const aci = Math.atan2(hy - oy, hx - ox);
        this.khYon = hx >= ox ? 1 : -1;
        this.khAtilmaX = Math.cos(aci) * 12;
        this.khAtilmaY = Math.sin(aci) * 12;
        ses.cal(ol.kritik ? 'kritik' : 'kilic', ol.kritik ? 3 : 2);
        this.koniler.push({ tur: 'yay', x: ox + Math.cos(aci) * 16, y: oy + Math.sin(aci) * 16, aci, r: 30, renk: ol.kritik ? 0xffdf70 : 0xfff0cc, yas: 0, omur: 0.2, kal: 4 });
        this.sayiCikar(hx, hy, ol.kritik ? `${ol.miktar}!` : String(ol.miktar ?? ''), ol.kritik ? 0xffdf70 : ol.surpriz ? 0x6be4ff : 0xffffff, Boolean(ol.kritik || ol.surpriz));
        for (let i = 0; i < 10; i++) {
          const a = Math.random() * 6.28;
          this.parcacikCikar({ bicim: 'kare', x: hx, y: hy, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110 - 20, ay: 220, omur: 0.34, b: 3.5, renkler: ol.kritik ? PALET.altin : PALET.kivilcim });
        }
      } else if (ol.tur === 'hasar' && ol.miktar) {
        if (ol.x === durum.oyuncu.x && ol.y === durum.oyuncu.y) {
          ses.cal('vurulma', 2);
          this.sayiCikar(ox, oy, `-${ol.miktar}`, 0xff5c78, false);
        } else {
          // Vurulan canavarda tepki sarsıntısı ve durum tik ses/parçacıkları
          const vurulan = durum.canavarlar.find((c) => c.can > 0 && c.x === ol.x && c.y === ol.y);
          if (vurulan) {
            const g = this.canavarGorunum.get(vurulan.id);
            if (g) {
              g.yaralanmaSure = 0.18;
              const aci = Math.atan2(oy - this.khGorselY, ox - this.khGorselX);
              g.atlamaX = Math.cos(aci) * 7;
              g.atlamaY = Math.sin(aci) * 7;
            }
          }
          if (ol.efekt === 'yanma_tik') {
            ses.cal('yanma_tik', 2);
            this.isikEkle(ox, oy - 8, 85, 0xff8020, 0.9, 0.3);
            for (let i = 0; i < 10; i++) {
              this.parcacikCikar({
                bicim: i % 2 === 0 ? 'parilti' : 'kare',
                x: ox + (Math.random() - 0.5) * 18,
                y: oy - 4 - Math.random() * 14,
                vx: (Math.random() - 0.5) * 32,
                vy: -36 - Math.random() * 34,
                omur: 0.45,
                b: 6,
                b2: 1.5,
                renkler: PALET.ates,
              });
            }
          } else if (ol.efekt === 'zehir_tik') {
            ses.cal('zehir_tik', 2);
            for (let i = 0; i < 9; i++) {
              this.parcacikCikar({
                bicim: 'duman',
                x: ox + (Math.random() - 0.5) * 18,
                y: oy - 6 - Math.random() * 12,
                vx: (Math.random() - 0.5) * 24,
                vy: -26 - Math.random() * 24,
                omur: 0.52,
                b: 7,
                b2: 13,
                alfa: 0.65,
                renkler: PALET.zehir,
                isiyan: false,
              });
            }
          } else if (ol.efekt === 'kanama_tik') {
            ses.cal('kanama_tik', 1);
            for (let i = 0; i < 7; i++) {
              this.parcacikCikar({
                bicim: 'kare',
                x: ox + (Math.random() - 0.5) * 14,
                y: oy - 12 - Math.random() * 10,
                vx: (Math.random() - 0.5) * 28,
                vy: 15 + Math.random() * 25,
                ay: 180,
                omur: 0.42,
                b: 3.5,
                b2: 2,
                renkler: PALET.kan,
                isiyan: false,
              });
            }
          }
          this.sayiCikar(ox, oy, String(ol.miktar), ol.element === 'ates' ? 0xffb83d : ol.element === 'zehir' ? 0x9de03b : ol.element === 'yildirim' ? 0xffe46b : ol.efekt === 'kanama_tik' ? 0xff5c78 : 0xffffff, false);
        }
      } else if (ol.tur === 'durum') {
        if (ol.efekt === 'sersem') {
          ses.cal('sersem', 2);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * 6.28;
            this.parcacikCikar({ bicim: 'parilti', x: ox + Math.cos(a) * 12, y: oy - 24, vx: Math.cos(a) * 25, vy: -18, omur: 0.35, b: 6, b2: 1, renkler: PALET.altin });
          }
        } else if (ol.efekt === 'donmus') {
          ses.cal('buz', 1);
          for (let i = 0; i < 6; i++) {
            this.parcacikCikar({ bicim: 'buz', x: ox + (Math.random() - 0.5) * 16, y: oy - 12 - Math.random() * 12, vx: (Math.random() - 0.5) * 24, vy: -22, omur: 0.38, b: 6, b2: 2, renkler: PALET.buz });
          }
        }
      } else if (ol.tur === 'iskaladi') {
        if (ol.efekt === 'oyuncu_iska') {
          // Oyuncu ıskalasa bile savurma animasyonu ve hava vınlaması oynar!
          this.khKip = 'savur';
          this.khKareZaman = 0;
          this.khKareIdx = 0;
          const aci = Math.atan2(hy - oy, hx - ox);
          this.khYon = hx >= ox ? 1 : -1;
          this.khAtilmaX = Math.cos(aci) * 8;
          this.khAtilmaY = Math.sin(aci) * 8;
          ses.cal('firlat', 1);
          this.koniler.push({ tur: 'yay', x: ox + Math.cos(aci) * 14, y: oy + Math.sin(aci) * 14, aci, r: 26, renk: 0x98a6c4, yas: 0, omur: 0.17, kal: 2.5 });
          this.sayiCikar(hx, hy, 'Iska', 0xb8c6e0, false);
        } else {
          this.sayiCikar(ox, oy, 'Iska', 0x98a6c4, false);
        }
      } else if (ol.tur === 'fici_patladi') {
        this.organikAtesPatlamasi(hx, hy, true);
        if (!this.hareketAzalt) this.sarsinti = Math.max(this.sarsinti, 2.8);
      } else if (ol.efekt === 'ates' || ol.efekt === 'gaz_patla') {
        this.organikAtesPatlamasi(hx, hy, false);
        if (!this.hareketAzalt) this.sarsinti = Math.max(this.sarsinti, 2.8);
      } else if (ol.efekt === 'buz' || ol.efekt === 'buz_parcala') {
        this.organikBuzParcalama(hx, hy);
      } else if (ol.efekt === 'gaz') {
        this.zehirBulutu(hx, hy);
      } else if (ol.efekt === 'yildirim') {
        ses.cal('yildirim', 3);
        this.simsekler.push({ x1: ox, y1: oy - 10, x2: hx, y2: hy - 10, renk: 0x9cf7ff, yas: 0, omur: 0.24 });
        this.isikEkle(hx, hy - 8, 150, 0x9cf7ff, 1.5, 0.35);
        for (let i = 0; i < 12; i++) {
          const a = Math.random() * 6.28;
          this.parcacikCikar({ bicim: 'parilti', x: hx, y: hy - 8, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95, omur: 0.28, b: 6, b2: 1, renkler: [0xffffff, 0x9cf7ff, 0xffe46b] });
        }
      } else if (ol.efekt === 'golge' || ol.efekt === 'ecel_patla') {
        ses.cal(ol.efekt === 'ecel_patla' ? 'deprem' : 'asa', 3);
        this.isikEkle(hx, hy - 8, 145, 0xb56bff, 1.4, 0.45);
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * 6.28;
          this.parcacikCikar({ bicim: 'parilti', x: hx, y: hy - 6, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80 - 15, omur: 0.45, b: 8, b2: 1, renkler: [0xffffff, 0xd89eff, 0x7b33c4, 0x260c42] });
        }
        if (ol.efekt === 'ecel_patla' && ol.miktar) this.sayiCikar(hx, hy - 14, `ECEL -${ol.miktar}!`, 0xd89eff, true);
      } else if (ol.efekt === 'duman_perde') {
        ses.cal('zehir', 1);
        for (let i = 0; i < 22; i++) {
          const a = Math.random() * 6.28;
          this.parcacikCikar({ bicim: 'duman', x: hx + Math.cos(a) * 28, y: hy + Math.sin(a) * 28, vx: Math.cos(a) * 26, vy: -18 - Math.random() * 14, omur: 0.65, b: 14, b2: 26, alfa: 0.55, renkler: PALET.duman, isiyan: false });
        }
      } else if (ol.efekt === 'ok_yagmuru') {
        ses.cal('yay', 3);
        for (let i = 0; i < 16; i++) {
          this.parcacikCikar({ bicim: 'kare', x: hx + (Math.random() - 0.5) * 120, y: hy - 90 - Math.random() * 50, vx: 12, vy: 280, omur: 0.38, b: 4, b2: 2, renkler: PALET.altin });
        }
      } else if (ol.efekt === 'kalkan_darbesi') {
        this.khKip = 'savur';
        this.khKareZaman = 0;
        const aci = Math.atan2(hy - oy, hx - ox);
        ses.cal('topuz', 3);
        this.koniler.push({ tur: 'koni', x: hx - Math.cos(aci) * 8, y: hy - Math.sin(aci) * 8, aci, r: 34, renk: 0xf2be54, yas: 0, omur: 0.24, kal: 4 });
        if (!this.hareketAzalt) this.sarsinti = Math.max(this.sarsinti, 1.8);
      } else if (ol.efekt === 'sifa') {
        // ŞİFA İKSİRİ: Zümrüt parıltı + yükselen yeşil ışıklar + kahraman parlaması + +CAN yazısı!
        ses.cal('iksir', 2);
        this.isikEkle(ox, oy - 8, 145, 0x44f288, 1.35, 0.55);
        this.khEfektTint = 0x9cffbd;
        this.khEfektSure = 0.45;
        this.sayiCikar(ox, oy - 16, ol.miktar ? `+${ol.miktar} CAN` : '+CAN!', 0x6ee7a8, true);
        for (let i = 0; i < 22; i++) {
          this.parcacikCikar({
            bicim: i % 2 === 0 ? 'parilti' : 'kare',
            x: ox + (Math.random() - 0.5) * 32,
            y: oy + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 24,
            vy: -48 - Math.random() * 34,
            omur: 0.72,
            b: i % 2 === 0 ? 11 : 4,
            b2: 2,
            renkler: [0xffffff, 0x8af2b8, 0x2ec47a, 0x105c38],
          });
        }
      } else if (ol.efekt === 'oz_iksir') {
        // ÖZ İKSİRİ: Elektrik camgöbeği halesi + dönen mavi elmas kıvılcımlar + ÖZ DOLDU yazısı!
        ses.cal('asa', 2);
        ses.cal('iksir', 2);
        this.isikEkle(ox, oy - 8, 155, 0x6be4ff, 1.45, 0.55);
        this.khEfektTint = 0x8ef7ff;
        this.khEfektSure = 0.45;
        this.sayiCikar(ox, oy - 16, '✦ ÖZ DOLDU!', 0x6be4ff, true);
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * 6.28;
          this.parcacikCikar({
            bicim: i % 2 === 0 ? 'buz' : 'parilti',
            x: ox + Math.cos(a) * 14,
            y: oy + Math.sin(a) * 10,
            vx: Math.cos(a) * 42,
            vy: -44 - Math.random() * 32,
            vAci: 10,
            omur: 0.75,
            b: 10,
            b2: 2,
            renkler: PALET.buz,
          });
        }
      } else if (ol.tur === 'boss_faz') {
        ses.cal('deprem', 4);
        if (!this.hareketAzalt) this.sarsinti = Math.max(this.sarsinti, 3.2);
        for (let i = 0; i < 18; i++) {
          const a = Math.random() * 6.28;
          this.parcacikCikar({ bicim: 'tas', x: ox, y: oy, vx: Math.cos(a) * 85, vy: -110 - Math.random() * 70, ay: 450, yerY: oy + 16, vAci: 10, omur: 0.75, b: 6, b2: 4, renkler: PALET.tas, isiyan: false });
        }
      } else if (ol.tur === 'seviye') {
        ses.cal('kritik', 3);
        this.sayiCikar(ox, oy - 10, 'SEVİYE ATLADIN!', 0xf2be54, true);
      }
    }
  }

  private gecikmisCarpismaOynat(durum: OyunDurumu, ertelenenler: OyunOlayi[]): void {
    // 1) Önce fıçı sprite'larını yok et (patlama tam şu an oluyor!)
    const ficilar = this.gecikmisFicilar.splice(0);
    for (const sp of ficilar) {
      this.mermiKat.removeChild(sp);
      sp.destroy();
    }
    // 2) Patlama, tepkime ve hasar olaylarını sırasıyla oynat
    for (const er of ertelenenler) {
      const ex = (er.x ?? durum.oyuncu.x) * T + 20;
      const ey = (er.y ?? durum.oyuncu.y) * T + 20;
      if (er.tur === 'fici_patladi') {
        this.organikAtesPatlamasi(ex, ey, true);
        if (!this.hareketAzalt) this.sarsinti = Math.max(this.sarsinti, 2.8);
      } else if (er.efekt === 'gaz_patla') {
        this.organikAtesPatlamasi(ex, ey, false);
        this.sayiCikar(ex, ey - 14, 'GAZ PATLAMASI!', 0xff9d42, true);
      } else if (er.efekt === 'buz_parcala') {
        this.organikBuzParcalama(ex, ey);
        this.sayiCikar(ex, ey - 14, 'PARÇALAMA!', 0x9cf7ff, true);
      } else if (er.tur === 'hasar' && er.miktar) {
        if (er.x === durum.oyuncu.x && er.y === durum.oyuncu.y) {
          ses.cal('vurulma', 2);
          this.sayiCikar(ex, ey, `-${er.miktar}`, 0xff5c78, false);
        } else {
          const vurulan = durum.canavarlar.find((c) => c.can > 0 && c.x === er.x && c.y === er.y);
          if (vurulan) {
            const g = this.canavarGorunum.get(vurulan.id);
            if (g) g.yaralanmaSure = 0.18;
          }
          this.sayiCikar(ex, ey, String(er.miktar), er.element === 'ates' ? 0xffb83d : er.element === 'zehir' ? 0x9de03b : er.element === 'buz' ? 0x9cf7ff : 0xffffff, false);
        }
      } else if (er.tur === 'canavar_vur' && er.canavarId !== undefined) {
        const g = this.canavarGorunum.get(er.canavarId);
        const ehx = (er.hedefX ?? durum.oyuncu.x) * T + 20;
        const ehy = (er.hedefY ?? durum.oyuncu.y) * T + 20;
        const aci = Math.atan2(ehy - ey, ehx - ex);
        if (g) {
          g.yon = ehx >= ex ? 1 : -1;
          g.saldiriSure = 0.26;
          g.atlamaX = Math.cos(aci) * 11;
          g.atlamaY = Math.sin(aci) * 11;
        }
      } else if (er.tur === 'seviye') {
        ses.cal('kritik', 3);
        this.sayiCikar(ex, ey - 10, 'SEVİYE ATLADIN!', 0xf2be54, true);
      }
    }
    // 3) Patlamadan/vuruştan sonra ölen canavarları dumanla yok et!
    const oluler = this.gecikmisOluler.splice(0);
    for (const kat of oluler) {
      for (let p = 0; p < 8; p++) {
        const a = Math.random() * 6.28;
        this.parcacikCikar({ bicim: 'duman', x: kat.x, y: kat.y - 16, vx: Math.cos(a) * 45, vy: Math.sin(a) * 35 - 20, omur: 0.42, b: 10, b2: 20, alfa: 0.55, renkler: PALET.toz, isiyan: false });
      }
      this.varlikKat.removeChild(kat);
      kat.destroy({ children: true });
    }
    // 4) Yeni oluşan kalıcı zemin alanlarını (buz/zehir/alev) tam çarpışma anında göster ve canavar hareket kilidini aç!
    this.zeminEfektleriniEsitle(durum);
    this.hareketKilit = false;
  }

  private guncelle(dt: number): void {
    this.zaman += dt;
    this.fpsSayac++;
    this.fpsZaman += dt;
    if (this.fpsZaman >= 0.5) {
      this.fpsGuncelle(Math.round(this.fpsSayac / this.fpsZaman));
      this.fpsSayac = 0;
      this.fpsZaman = 0;
    }

    if (this.sonDurum) {
      const o = this.sonDurum.oyuncu;
      const hx = o.x * T + 20;
      const hy = o.y * T + 34;
      this.khGorselX += (hx - this.khGorselX) * Math.min(1, dt * 16);
      this.khGorselY += (hy - this.khGorselY) * Math.min(1, dt * 16);
      this.khAtilmaX *= Math.pow(0.002, dt);
      this.khAtilmaY *= Math.pow(0.002, dt);

      if (Math.hypot(hx - this.khGorselX, hy - this.khGorselY) < 1.5 && this.khKip === 'yuru') {
        this.khKip = 'dur';
        this.khKareIdx = 0;
      }

      this.khKareZaman += dt;
      if (this.khKip === 'yuru' && this.khKareZaman >= 0.065) {
        this.khKareZaman = 0;
        this.khKareIdx = (this.khKareIdx + 1) % 8;
      } else if ((this.khKip === 'savur' || this.khKip === 'firlat') && this.khKareZaman >= 0.065) {
        this.khKareZaman = 0;
        this.khKareIdx++;
        if (this.khKareIdx >= 5) {
          this.khKip = 'dur';
          this.khKareIdx = 0;
          this.khFirlat.visible = false;
        }
      } else if ((this.khKip === 'buyu' || this.khKip === 'nisan') && this.khKareZaman >= 0.11) {
        this.khKareZaman = 0;
        this.khKareIdx++;
        if (this.khKareIdx >= 2) {
          this.khKip = 'dur';
          this.khKareIdx = 0;
        }
      }

      const adMap: Record<typeof this.khKip, string[]> = {
        dur: ['dur'],
        yuru: ['yuru1', 'yuru2', 'yuru3', 'yuru4', 'yuru5', 'yuru6', 'yuru7', 'yuru8'],
        savur: ['hazirlik1', 'hazirlik2', 'vurus1', 'vurus2', 'vurus3'],
        firlat: ['hazirlik1', 'hazirlik2', 'vurus1', 'vurus2', 'vurus3'],
        buyu: ['buyu1', 'buyu2'],
        nisan: ['nisan1', 'nisan2'],
        siper: ['siper'],
      };
      const cokmeAktif = this.khCokmeSure > 0;
      const kareAd = cokmeAktif ? 'siper' : adMap[this.khKip][this.khKareIdx % adMap[this.khKip].length];
      const idx = Math.max(0, this.noktalar.findIndex((n) => n.ad === kareAd));
      const f = this.noktalar[idx];

      this.khBeden.texture = this.bedenKarelerByZirh[this.khZirhTur][idx];
      this.khKol.texture = this.kolKarelerByZirh[this.khZirhTur][idx];
      this.khSirt.x = Math.round(f.sirt[0] - 28);
      this.khSirt.y = Math.round(f.sirt[1] - 4);
      this.khKafa.x = Math.round(f.kafa[0] - 14);
      this.khKafa.y = Math.round(f.kafa[1] - 24);
      if (this.khBaslik.visible) {
        if (this.khBaslikGorunus === 'tam') {
          this.khBaslik.x = Math.round(f.tam[0] - 14);
          this.khBaslik.y = Math.round(f.tam[1] - 25);
        } else if (this.khBaslikGorunus === 'tac') {
          this.khBaslik.x = Math.round(f.tac[0] - 14);
          this.khBaslik.y = Math.round(f.tac[1] - 19);
        } else {
          this.khBaslik.x = Math.round(f.ust[0] - 14);
          this.khBaslik.y = Math.round(f.ust[1] - 21);
        }
      }
      this.khKalkan.x = Math.round(f.arkaEl[0] - 9);
      this.khKalkan.y = Math.round(f.arkaEl[1] - 14);
      const el = f.silahEli === 'arka' ? f.arkaEl : f.el;
      this.khSilah.visible = Boolean(o.ekipman.silah) && !this.khFirlat.visible && !cokmeAktif;
      this.khSilah.x = el[0];
      this.khSilah.y = el[1];
      this.khSilah.rotation = (f.silah * Math.PI) / 180;
      if (this.khFirlat.visible) {
        this.khFirlat.x = el[0];
        this.khFirlat.y = el[1] - 2;
        this.khFirlat.rotation = (f.silah * Math.PI) / 180;
      }

      this.khEfektSure = Math.max(0, this.khEfektSure - dt);
      const khTint = this.khEfektSure > 0 ? this.khEfektTint : 0xffffff;
      this.khBeden.tint = khTint;
      this.khKol.tint = khTint;
      this.khCokmeSure = Math.max(0, this.khCokmeSure - dt);
      const egil = this.khCokmeSure > 0 ? Math.sin((this.khCokmeSure / 0.62) * Math.PI) : 0;
      this.khKol.y = cokmeAktif ? Math.sin(this.zaman * 24) * 1.4 + 1 : 0;
      const nefes = this.khKip === 'dur' && !cokmeAktif ? 1 + Math.sin(this.zaman * 3.1) * 0.02 : 1;
      this.kahramanKat.x = this.khGorselX + this.khAtilmaX;
      this.kahramanKat.y = this.khGorselY + this.khAtilmaY + egil * 2;
      this.kahramanKat.pivot.set(40, 74);
      this.kahramanKat.rotation = cokmeAktif ? this.khYon * egil * 0.12 : 0;
      this.kahramanKat.scale.set(this.khYon * 0.78, 0.78 * nefes);
      this.kahramanKat.zIndex = this.khGorselY;
      this.khGolge.x = this.khGorselX;
      this.khGolge.y = this.khGorselY - 1;
      this.khGolge.zIndex = this.khGorselY - 1;

      // Dost Çağrılar (İskelet, Golem, Kurt, Kukla) yumuşak hareket & animasyon
      for (const cg of this.sonDurum.cagrilar ?? []) {
        const cgG = this.cagriGorunum.get(cg.id);
        if (!cgG || !cgG.kat.visible) continue;
        const tx = cg.x * T + 20;
        const ty = cg.y * T + 34;
        cgG.x += (tx - cgG.x) * Math.min(1, dt * 14);
        cgG.y += (ty - cgG.y) * Math.min(1, dt * 14);
        cgG.atlamaX *= Math.pow(0.002, dt);
        cgG.atlamaY *= Math.pow(0.002, dt);
        cgG.saldiriSure = Math.max(0, cgG.saldiriSure - dt);
        cgG.adimSure = Math.max(0, cgG.adimSure - dt);
        const zipla = cgG.adimSure > 0 ? Math.sin((cgG.adimSure / 0.2) * Math.PI) * 4.5 : 0;
        const nefesC = cg.tur === 'kukla' ? 1 : 1 + Math.sin(this.zaman * 3.6 + cg.id) * 0.025;
        cgG.kat.x = cgG.x + cgG.atlamaX;
        cgG.kat.y = cgG.y + cgG.atlamaY;
        cgG.kat.zIndex = cgG.y;
        cgG.sp.y = -zipla;
        cgG.sp.scale.set(cgG.yon * cgG.olc, cgG.olc * nefesC);
      }

      // Canavar yumuşak hareket ve durum efektleri (görünmeyen canavarlar hep güncel karede sabit kalır)
      for (const c of this.sonDurum.canavarlar) {
        const g = this.canavarGorunum.get(c.id);
        if (!g) continue;
        const tx = c.x * T + 20;
        const ty = c.y * T + 34;
        if (!g.kat.visible) {
          g.x = tx;
          g.y = ty;
          g.kat.x = tx;
          g.kat.y = ty;
          continue;
        }
        // Mermi havadayken canavar yeni karesine kaymasın — önce mermi çarpsın!
        if (!this.hareketKilit) {
          g.x += (tx - g.x) * Math.min(1, dt * 14);
          g.y += (ty - g.y) * Math.min(1, dt * 14);
        }
        g.atlamaX *= Math.pow(0.002, dt);
        g.atlamaY *= Math.pow(0.002, dt);
        g.saldiriSure = Math.max(0, g.saldiriSure - dt);
        g.yaralanmaSure = Math.max(0, g.yaralanmaSure - dt);
        g.adimSure = Math.max(0, g.adimSure - dt);

        const zipla = g.adimSure > 0 ? Math.sin((g.adimSure / 0.22) * Math.PI) * 5 : 0;
        const nefesM = 1 + Math.sin(this.zaman * 3.4 + c.id) * 0.025;
        const saldiriEsne = g.saldiriSure > 0 ? 1 + Math.sin((g.saldiriSure / 0.28) * Math.PI) * 0.14 : 1;
        g.kat.x = g.x + g.atlamaX;
        g.kat.y = g.y + g.atlamaY;
        g.kat.zIndex = g.y;
        g.sp.y = (c.veriId === 'sis_yarasa' ? Math.sin(this.zaman * 5.2 + c.id) * 3 - 4 : 0) - zipla;
        g.sp.scale.set(g.yon * g.olc * saldiriEsne, g.olc * nefesM * (2 - saldiriEsne));
        g.sp.rotation = g.saldiriSure > 0 ? g.yon * Math.sin((g.saldiriSure / 0.28) * Math.PI) * 0.18 : 0;

        if (c.veriId === 'goblin' || c.veriId === 'goblin_okcu') {
          g.sp.texture = this.goblinKareler[
            g.saldiriSure > 0 ? 4 : c.isaretli ? 3 : g.adimSure > 0 ? 2 : Math.floor(this.zaman * 2 + c.id) % 3 === 0 ? 1 : 0
          ];
        }
        g.efk.clear();
        const yaniyor = durumVarMi(c.durumlar, 'yanma');
        const zehirli = durumVarMi(c.durumlar, 'zehir');
        const kanamali = durumVarMi(c.durumlar, 'kanama');
        const lanetli = durumVarMi(c.durumlar, 'lanetli') || durumVarMi(c.durumlar, 'ecel');
        const donmus = durumVarMi(c.durumlar, 'donmus');
        const usuyor = durumVarMi(c.durumlar, 'usume');
        const koklu = durumVarMi(c.durumlar, 'kok');
        const sersem = durumVarMi(c.durumlar, 'sersem');

        if (g.yaralanmaSure > 0) {
          g.sp.tint = 0xffb3b3;
        } else if (donmus) {
          g.sp.tint = 0x8ee2ff;
        } else if (yaniyor) {
          g.sp.tint = Math.sin(this.zaman * 14 + c.id) > 0 ? 0xffb878 : 0xff9452;
        } else if (zehirli) {
          g.sp.tint = 0xa0ee62;
        } else if (lanetli) {
          g.sp.tint = 0xd29cff;
        } else if (kanamali) {
          g.sp.tint = 0xff9ea8;
        } else if (usuyor) {
          g.sp.tint = 0xb8ecff;
        } else if (c.bossMu && c.faz >= 2) {
          g.sp.tint = 0xffc6a8;
        } else if (c.veriId === 'goblin_okcu') {
          g.sp.tint = 0xebd7b7;
        } else {
          g.sp.tint = 0xffffff;
        }

        // Canlı sürekli durum efektleri (bir sonraki turda hasar alacağı / donduğu / zehirlendiği anında belli olur!)
        if (donmus) {
          g.efk.moveTo(-14, -2).lineTo(-10, -32).lineTo(2, -38).lineTo(14, -28).lineTo(15, -2).closePath().fill({ color: 0x7ce8ff, alpha: 0.32 }).stroke({ color: 0xe8fcff, width: 1.4 });
        }
        if (yaniyor) {
          // Canavarın üstünde canlı titreyen alev dilleri (dış turuncu + iç sarı çekirdek)
          const tAlev = this.zaman * 12 + c.id * 1.7;
          for (let f = 0; f < 3; f++) {
            const fx = (f - 1) * 9 + Math.sin(tAlev + f * 2.1) * 2;
            const fh = 13 + Math.sin(tAlev * 1.3 + f) * 4;
            const fy = -5 - (f === 1 ? 6 : 2);
            g.efk.moveTo(fx - 5, fy).lineTo(fx, fy - fh).lineTo(fx + 5, fy).closePath().fill({ color: 0xf2521b, alpha: 0.78 });
            g.efk.moveTo(fx - 2.6, fy - 1).lineTo(fx, fy - fh * 0.65).lineTo(fx + 2.6, fy - 1).closePath().fill({ color: 0xffe478, alpha: 0.9 });
          }
        }
        if (zehirli) {
          // Yükselen yeşil zehir kabarcıkları
          for (let z = 0; z < 3; z++) {
            const faz = (this.zaman * 1.4 + z * 0.33 + c.id * 0.17) % 1;
            const zx = (z - 1) * 8 + Math.sin(faz * 6 + z) * 2.5;
            const zy = -4 - faz * 26;
            const r = 2.8 * (1 - faz * 0.45);
            g.efk.circle(zx, zy, r).fill({ color: 0x9de03b, alpha: (1 - faz) * 0.88 }).stroke({ color: 0xeaff9a, width: 0.8, alpha: (1 - faz) * 0.9 });
          }
        }
        if (kanamali) {
          // Damlaya damlaya akan kırmızı kan damlaları
          for (let b = 0; b < 2; b++) {
            const faz = (this.zaman * 1.6 + b * 0.5 + c.id * 0.2) % 1;
            const bx = (b === 0 ? -6 : 6);
            const by = -22 + faz * 20;
            g.efk.circle(bx, by, 2.1).fill({ color: 0xe63244, alpha: (1 - faz) * 0.9 });
          }
        }
        if (lanetli) {
          // Mor lanet / Ecel halkası
          const rL = 12 + Math.sin(this.zaman * 4 + c.id) * 1.5;
          g.efk.ellipse(0, -4, rL, 5).stroke({ color: 0xc87eff, width: 1.5, alpha: 0.8 });
        }
        if (koklu) {
          // Ağa yakalanmış (Kök) düşmanın üstüne gerçek örülü halat ağı + 4 köşe ağırlığı çiz!
          const agW = c.bossMu ? 24 : 15;
          const agH = c.bossMu ? 36 : 24;
          for (let y = -agH; y <= -2; y += 6) {
            g.efk.moveTo(-agW, y).lineTo(agW, y).stroke({ color: 0x261b0e, width: 2.2, alpha: 0.75 });
            g.efk.moveTo(-agW, y).lineTo(agW, y).stroke({ color: 0xd9c28f, width: 1.2, alpha: 0.92 });
          }
          for (let x = -agW; x <= agW; x += 6) {
            g.efk.moveTo(x, -agH).lineTo(x, -2).stroke({ color: 0x261b0e, width: 2.2, alpha: 0.75 });
            g.efk.moveTo(x, -agH).lineTo(x, -2).stroke({ color: 0xd9c28f, width: 1.2, alpha: 0.92 });
          }
          g.efk.rect(-agW - 2, -4, 4, 4).fill(0x5c4728);
          g.efk.rect(agW - 2, -4, 4, 4).fill(0x5c4728);
        }
        if (sersem) {
          for (let s = 0; s < 3; s++) {
            const ang = this.zaman * 5 + s * 2.094;
            g.efk.circle(Math.cos(ang) * 13, -38 + Math.sin(ang) * 3.5, 2.6).fill(0xffe278);
          }
        }

        // Sürekli yükselen durum parçacıkları (yanma kıvılcımı / zehir buharı / buz parıltısı)
        if (yaniyor || zehirli || donmus || usuyor) {
          g.durumSayac += dt;
          if (g.durumSayac >= 0.24) {
            g.durumSayac = 0;
            if (yaniyor) {
              this.parcacikCikar({
                bicim: 'parilti',
                x: g.x + (Math.random() - 0.5) * 16,
                y: g.y - 10 - Math.random() * 14,
                vx: (Math.random() - 0.5) * 16,
                vy: -28 - Math.random() * 24,
                omur: 0.42,
                b: 5,
                b2: 1,
                renkler: PALET.ates,
              });
            }
            if (zehirli) {
              this.parcacikCikar({
                bicim: 'duman',
                x: g.x + (Math.random() - 0.5) * 16,
                y: g.y - 10 - Math.random() * 12,
                vx: (Math.random() - 0.5) * 12,
                vy: -20 - Math.random() * 16,
                omur: 0.52,
                b: 6,
                b2: 11,
                alfa: 0.55,
                renkler: PALET.zehir,
                isiyan: false,
              });
            }
            if (donmus || usuyor) {
              this.parcacikCikar({
                bicim: 'buz',
                x: g.x + (Math.random() - 0.5) * 18,
                y: g.y - 12 - Math.random() * 16,
                vx: (Math.random() - 0.5) * 10,
                vy: -14 - Math.random() * 12,
                omur: 0.45,
                b: 4.5,
                b2: 1,
                renkler: PALET.buz,
              });
            }
          }
        }
      }

      // Yumuşak kamera takibi
      const hedefKamX = this.app.screen.width / 2 - this.khGorselX;
      const hedefKamY = this.app.screen.height / 2 - this.khGorselY - 10;
      this.kamX += (hedefKamX - this.kamX) * Math.min(1, dt * 8);
      this.kamY += (hedefKamY - this.kamY) * Math.min(1, dt * 8);
    }

    // Kalıcı zemin alanları animasyonu (yumuşak belirme, canlı buhar/buz parıltısı ve sönerek dağılma!)
    for (const [k, zg] of this.zeminGorseller) {
      if (zg.aktif) {
        zg.alfa = Math.min(1, zg.alfa + dt * 3.5);
        zg.kat.alpha = zg.alfa * (0.85 + Math.sin(this.zaman * 2.8 + zg.faz) * 0.12);
        zg.parcacikSayac += dt;
        if (zg.parcacikSayac >= (zg.tur === 'zehir' ? 0.55 : 0.75)) {
          zg.parcacikSayac = 0;
          const cx = zg.x * T + 6 + Math.random() * 28;
          const cy = zg.y * T + 8 + Math.random() * 24;
          if (zg.tur === 'zehir') {
            this.parcacikCikar({ bicim: 'duman', x: cx, y: cy, vx: (Math.random() - 0.5) * 10, vy: -12 - Math.random() * 8, omur: 0.85, b: 14, b2: 24, alfa: 0.42, renkler: PALET.zehir, isiyan: false });
          } else if (zg.tur === 'buz') {
            this.parcacikCikar({ bicim: 'parilti', x: cx, y: cy, vy: -10, omur: 0.45, b: 6, b2: 1, alfa: 0.75, renkler: PALET.buz });
          } else {
            this.parcacikCikar({ bicim: 'parilti', x: cx, y: cy, vx: (Math.random() - 0.5) * 8, vy: -22, omur: 0.5, b: 8, b2: 2, alfa: 0.8, renkler: PALET.ates });
          }
        }
      } else {
        // Süresi dolunca aniden kaybolmak yerine sönerek ve hafifçe yükselerek dağılır!
        zg.alfa = Math.max(0, zg.alfa - dt * 1.25);
        zg.kat.alpha = zg.alfa;
        if (zg.tur === 'zehir') zg.kat.y -= dt * 7;
        if (zg.alfa <= 0.01) {
          this.zeminEfektKat.removeChild(zg.kat);
          zg.kat.destroy({ children: true });
          this.zeminGorseller.delete(k);
        }
      }
    }

    // Fırlatılan mermiler (elde hazırlan → parabolik uçuş + iz → çarpışma anında efekt/hasar)
    for (let i = this.mermiler.length - 1; i >= 0; i--) {
      const m = this.mermiler[i];
      m.yas += dt;
      if (m.yas < m.hazirlikSure) continue;
      if (!m.firlatildi) {
        m.firlatildi = true;
        this.khFirlat.visible = false;
        m.sp.visible = true;
        m.sp.x = m.basX;
        m.sp.y = m.basY;
        if (m.tur !== 'ok') ses.cal('firlat', 2);
      }
      const t = Math.min(1, (m.yas - m.hazirlikSure) / Math.max(0.01, m.ucusSure));
      m.sp.x = m.basX + (m.hedefX - m.basX) * t;
      m.sp.y = m.basY + (m.hedefY - m.basY) * t - Math.sin(t * Math.PI) * m.yayYukseklik;
      m.sp.rotation += m.donus * dt;
      // Ağ havada açılıp büyüyerek hedefin üstüne serilir!
      if (m.tur === 'ag') {
        const acil = 20 + t * 22;
        m.sp.width = acil;
        m.sp.height = acil;
      }

      m.izSayac += dt;
      if (m.izSayac >= 0.022 && m.tur !== 'ok') {
        m.izSayac = 0;
        const izPalet =
          m.tur === 'buyu'
            ? m.element === 'buz'
              ? PALET.buz
              : m.element === 'yildirim'
                ? PALET.altin
                : m.element === 'golge'
                  ? [0xffffff, 0xd89eff, 0x8038c4, 0x2b1047]
                  : PALET.ates
            : m.tur === 'ates'
              ? PALET.ates
              : m.tur === 'buz'
                ? PALET.buz
                : m.tur === 'gaz'
                  ? PALET.zehir
                  : m.tur === 'ag'
                    ? [0xe6d2a2, 0xb5955a, 0x73582c, 0x3b2c15]
                    : PALET.kivilcim;
        this.parcacikCikar({
          bicim: m.tur === 'buz' || m.element === 'buz' ? 'buz' : m.tur === 'gaz' ? 'duman' : 'parilti',
          x: m.sp.x,
          y: m.sp.y,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 18,
          omur: 0.22,
          b: m.tur === 'gaz' ? 10 : m.tur === 'buyu' ? 11 : 7,
          b2: 1,
          renkler: izPalet,
          isiyan: m.tur !== 'gaz' && m.tur !== 'ag',
        });
      }

      if (t >= 1) {
        this.mermiKat.removeChild(m.sp);
        m.sp.destroy();
        this.mermiler.splice(i, 1);
        m.carpisma();
      }
    }

    // Eşya toplama yükselme animasyonu
    for (let i = this.toplananlar.length - 1; i >= 0; i--) {
      const tp = this.toplananlar[i];
      tp.yas += dt;
      const f = Math.min(1, tp.yas / tp.omur);
      const ease = 1 - Math.pow(1 - f, 3);
      tp.sp.x = tp.basX + (this.khGorselX - tp.basX) * ease;
      tp.sp.y = tp.basY - 26 * Math.sin(f * Math.PI * 0.85) - f * 12;
      const sc = f < 0.35 ? 1 + f * 0.7 : Math.max(0.2, 1.24 - (f - 0.35) * 1.4);
      tp.sp.scale.set(sc);
      tp.sp.alpha = f > 0.65 ? (1 - f) / 0.35 : 1;
      if (f >= 1) {
        this.mermiKat.removeChild(tp.sp);
        tp.sp.destroy();
        this.toplananlar.splice(i, 1);
      }
    }

    // Parçacıklar
    for (const p of this.parcacikHavuzu) {
      if (!p.aktif) continue;
      p.yas += dt;
      if (p.yas >= p.omur) { p.aktif = false; p.sprite.visible = false; continue; }
      const f = p.yas / p.omur;
      p.vx *= Math.pow(p.sur, dt * 60);
      p.vy = p.vy * Math.pow(p.sur, dt * 60) + p.ay * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.aci += p.vAci * dt;
      if (p.yerY > 0 && p.y > p.yerY) { p.y = p.yerY; p.vy *= -0.4; p.vx *= 0.65; }
      const boy = Math.max(1, p.b + (p.b2 - p.b) * f);
      p.sprite.x = p.x;
      p.sprite.y = p.y;
      p.sprite.width = boy;
      p.sprite.height = boy;
      p.sprite.rotation = p.aci;
      p.sprite.tint = p.renkler[Math.min(p.renkler.length - 1, Math.floor(f * p.renkler.length))];
      p.sprite.alpha = p.alfa * (1 - f * f);
    }

    // Yönlü yay/koni efektleri + şimşekler + temiz noktalı tuzak sökme halkası (asla taşan arc çizgisi yok!)
    this.efektCizim.clear();
    if (this.khCokmeSure > 0) {
      const iler = Math.max(0, Math.min(1, 1 - this.khCokmeSure / 0.62));
      const r = 13;
      const doluNokta = Math.ceil(iler * 12);
      for (let k = 0; k < 12; k++) {
        const a = -Math.PI / 2 + (k / 12) * Math.PI * 2;
        const px = this.khTuzakX + Math.cos(a) * r;
        const py = this.khTuzakY + Math.sin(a) * r;
        this.efektCizim.circle(px, py, k < doluNokta ? 2.2 : 1.5).fill({
          color: k < doluNokta ? 0xffe28a : 0x3b455e,
          alpha: k < doluNokta ? 0.95 : 0.65,
        });
      }
    }
    for (let i = this.simsekler.length - 1; i >= 0; i--) {
      const sm = this.simsekler[i];
      sm.yas += dt;
      if (sm.yas >= sm.omur) { this.simsekler.splice(i, 1); continue; }
      const alfa = 1 - sm.yas / sm.omur;
      const seg = 6;
      this.efektCizim.moveTo(sm.x1, sm.y1);
      for (let s = 1; s < seg; s++) {
        const t = s / seg;
        const jx = (Math.random() - 0.5) * 14;
        const jy = (Math.random() - 0.5) * 14;
        this.efektCizim.lineTo(sm.x1 + (sm.x2 - sm.x1) * t + jx, sm.y1 + (sm.y2 - sm.y1) * t + jy);
      }
      this.efektCizim.lineTo(sm.x2, sm.y2).stroke({ color: sm.renk, width: 2.6, alpha: alfa });
    }
    for (let i = this.koniler.length - 1; i >= 0; i--) {
      const h = this.koniler[i];
      h.yas += dt;
      if (h.yas >= h.omur) { this.koniler.splice(i, 1); continue; }
      const f = h.yas / h.omur;
      const e = 1 - Math.pow(1 - f, 3);
      if (h.tur === 'yay') {
        this.efektCizim.arc(h.x, h.y, h.r, h.aci - 1.0, h.aci + 1.0).stroke({ color: h.renk, width: Math.max(1, h.kal * (1 - f)), alpha: 1 - f });
      } else {
        const dist = 10 + h.r * e;
        this.efektCizim.arc(h.x + Math.cos(h.aci) * dist, h.y + Math.sin(h.aci) * dist, 16 + h.r * 0.35 * e, h.aci - 0.85, h.aci + 0.85).stroke({ color: h.renk, width: Math.max(1, h.kal * (1 - f)), alpha: 1 - f });
      }
    }

    // Uçan yazılar
    for (const y of this.yaziHavuzu) {
      if (!y.aktif) continue;
      y.yas += dt;
      if (y.yas >= y.omur) { y.aktif = false; y.metin.visible = false; continue; }
      const p = y.yas / y.omur;
      y.metin.y = y.y - 24 * (1 - Math.pow(1 - p, 3));
      y.metin.alpha = p > 0.6 ? (1 - p) / 0.4 : 1;
    }

    // Hafif darbe titreşimi
    this.sarsinti = Math.max(0, this.sarsinti - dt * 26);
    const sx = !this.hareketAzalt && this.sarsinti > 0.08 ? Math.sin(this.zaman * 75) * this.sarsinti : 0;
    const sy = !this.hareketAzalt && this.sarsinti > 0.08 ? Math.cos(this.zaman * 63) * this.sarsinti * 0.6 : 0;
    this.kamera.x = Math.round(this.kamX + sx);
    this.kamera.y = Math.round(this.kamY + sy);

    // Ekran-uzayı ışık haritası
    this.isikSprite.width = this.app.screen.width;
    this.isikSprite.height = this.app.screen.height;
    const olcX = 220 / Math.max(1, this.app.screen.width);
    const olcY = 440 / Math.max(1, this.app.screen.height);
    let idx = 0;
    const kahSp = this.isikHavuzu[idx++];
    kahSp.visible = true;
    kahSp.x = (this.khGorselX + this.kamera.x) * olcX;
    kahSp.y = (this.khGorselY - 16 + this.kamera.y) * olcY;
    kahSp.width = 165;
    kahSp.height = 165;
    kahSp.tint = 0xffcf88;
    kahSp.alpha = 0.85 + 0.04 * Math.sin(this.zaman * 9);

    for (const l of this.dinamikIsiklar) {
      if (!l.aktif) continue;
      l.yas += dt;
      if (l.yas >= l.omur) { l.aktif = false; continue; }
      if (idx >= this.isikHavuzu.length) continue;
      const sp = this.isikHavuzu[idx++];
      sp.visible = true;
      sp.x = (l.x + this.kamera.x) * olcX;
      sp.y = (l.y + this.kamera.y) * olcY;
      sp.width = l.r * 0.7;
      sp.height = l.r * 0.7;
      sp.tint = l.renk;
      sp.alpha = Math.min(1, l.guc * (1 - l.yas / l.omur));
    }
    for (let i = idx; i < this.isikHavuzu.length; i++) this.isikHavuzu[i].visible = false;
    this.app.renderer.render({ container: this.isikKat, target: this.isikDoku, clear: true });
  }
}
