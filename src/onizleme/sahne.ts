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
import { ses } from '../ekran/ses';
import { GORSEL_VERI, ISKELET_NOKTALARI } from './kaynaklar';

export type SinifId = 'cengaver' | 'golge' | 'avci' | 'elementci' | 'olucagiran' | 'runkar';
export type EfektSahnesi = 'vurus' | 'ates' | 'simsek' | 'buz' | 'gaz' | 'deprem';

interface IskeletNokta {
  ad: string;
  el: [number, number];
  arkaEl: [number, number];
  silah: number;
  silahEli: 'on' | 'arka';
  kafa: [number, number];
  sirt: [number, number];
}

interface CanavarVarlik {
  id: number;
  ad: string;
  gx: number;
  gy: number;
  x: number;
  y: number;
  hedefX: number;
  hedefY: number;
  can: number;
  enCokCan: number;
  poz: number;
  pozZaman: number;
  beyaz: number;
  buz: number;
  yanma: number;
  zehir: number;
  carp: number;
  sersem: number;
  ziplaZ: number;
  ziplaVZ: number;
  dx: number;
  dy: number;
  ex: number;
  ey: number;
  faz: number;
  oldu: boolean;
  isaretli: boolean;
  sprite: Sprite;
  golge: Sprite;
  canCizim: Graphics;
  efektKat: Graphics;
}

type ParcacikBicim = 'kare' | 'parilti' | 'kivilcim' | 'duman' | 'buz' | 'tas';

interface Parcacik {
  aktif: boolean;
  bicim: ParcacikBicim;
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

interface MermiEfekt {
  x: number;
  y: number;
  basX: number;
  basY: number;
  hedefX: number;
  hedefY: number;
  yas: number;
  omur: number;
  renk: number;
  isikIdx: number;
  bitti: () => void;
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

interface HalkaEfekt {
  tur: 'halka' | 'koni' | 'yay';
  x: number;
  y: number;
  aci: number;
  r: number;
  renk: number;
  yas: number;
  omur: number;
  kal: number;
}

interface SimsekCizgi {
  a: [number, number];
  b: [number, number];
  yas: number;
  omur: number;
  sonraki: number;
  ana: [number, number][];
  dallar: [number, number][][];
}

interface UcanYazi {
  aktif: boolean;
  x: number;
  y: number;
  yas: number;
  omur: number;
  metin: Text;
}

const W = 384;
const H = 800;
const T = 40; // kare boyu (10x20 tam ekran harita, ortalanmış oda)
const OX = -8; // 10*40=400 -> 384 ekrana ortala
const OY = 76; // oda merkezlemesi

const HARITA = [
  '##########',
  '####D#####',
  '#........#',
  '#........#',
  '#........#',
  '#........#',
  '#........#',
  '#........#',
  '#........#',
  '#~~......#',
  '#~~~.....#',
  '#~~~~....#',
  '#~~~.....#',
  '#........#',
  '##########',
  '##########',
  '##########',
];

const RENK_PALET: Record<string, number[]> = {
  ates: [0xfff8d6, 0xffb83d, 0xf2521b, 0x701a0e],
  buz: [0xffffff, 0xc9f4ff, 0x62c4f5, 0x2362a6],
  yildirim: [0xffffff, 0xc7ecff, 0x5ca6ff, 0x2648b8],
  zehir: [0xeaff9a, 0x9de03b, 0x438c26, 0x1d3f18],
  kivilcim: [0xffffff, 0xffe494, 0xffa03d, 0x853b16],
  altin: [0xffffff, 0xffe89c, 0xd4ae62, 0x7a5920],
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

function radyalHaleDokusu(renkHex = '#ffffff'): Texture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, renkHex);
  r.addColorStop(0.32, renkHex + 'aa');
  r.addColorStop(0.68, renkHex + '33');
  r.addColorStop(1, renkHex + '00');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return Texture.from(c);
}

function buzKiyimDokusu(): Texture {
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

function dumanDokusu(): Texture {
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

function kirikCizgi(a: [number, number], b: [number, number], adim = 4, sapma = 14): [number, number][] {
  let n: [number, number][] = [a, b];
  let g = sapma;
  for (let k = 0; k < adim; k++) {
    const m: [number, number][] = [];
    for (let i = 0; i < n.length - 1; i++) {
      const [p, q] = [n[i], n[i + 1]];
      m.push(p, [(p[0] + q[0]) / 2 + (Math.random() - 0.5) * 2 * g, (p[1] + q[1]) / 2 + (Math.random() - 0.5) * 2 * g]);
    }
    m.push(n[n.length - 1]);
    n = m;
    g *= 0.55;
  }
  return n;
}

export interface SahneGeriCagrim {
  gunlukYaz: (metin: string, tur?: 'normal' | 'good' | 'warn' | 'danger' | 'memory') => void;
  fpsGuncelle: (fps: number) => void;
  canavarSecildi: (bilgi: { ad: string; can: number; enCokCan: number; durum: string }) => void;
  kaynakGuncelle: (can: number, kalkan: number, oz: number, nefes: number) => void;
}

export class ZindanSahnesi {
  private app!: Application;
  private dunya!: Container;
  private zeminKat!: Container;
  private izCizim!: Graphics;
  private tehlikeCizim!: Graphics;
  private varlikKat!: Container;
  private altParcacikKat!: Container;
  private isikKat!: Container;
  private isikDoku!: RenderTexture;
  private isikSprite!: Sprite;
  private isikHavuzu: Sprite[] = [];
  private isiyanKat!: Container;
  private efektCizim!: Graphics;
  private yaziKat!: Container;
  private parlamaCizim!: Graphics;

  private haleDoku!: Texture;
  private golgeDoku!: Texture;
  private kareDoku!: Texture;
  private buzDoku!: Texture;
  private dumanDoku!: Texture;

  private noktalar: IskeletNokta[] = [];
  private bedenKareler: Texture[] = [];
  private kolKareler: Texture[] = [];
  private goblinKareler: Texture[] = [];
  private kafaDokulari: Record<SinifId, Texture> = {} as Record<SinifId, Texture>;
  private sirtDokulari: Record<SinifId, Texture> = {} as Record<SinifId, Texture>;
  private mesaleDokulari: Texture[] = [];
  private kilicDoku!: Texture;
  private kalkanDoku!: Texture;
  private ficiDoku!: Texture;

  private kahramanKat!: Container;
  private khSirt!: Sprite;
  private khBeden!: Sprite;
  private khKalkan!: Sprite;
  private khKafa!: Sprite;
  private khSilah!: Sprite;
  private khKol!: Sprite;
  private khGolge!: Sprite;
  private khSinif: SinifId = 'cengaver';
  private khGx = 4;
  private khGy = 9;
  private khX = OX + 4 * T + 20;
  private khY = OY + 9 * T + 34;
  private khZ = 0;
  private khAtilmaX = 0;
  private khAtilmaY = 0;
  private khYon = 1;
  private khKip: 'dur' | 'yuru' | 'savur' | 'buyu' | 'siper' = 'dur';
  private khKareZaman = 0;
  private khKareIndex = 0;
  private khYol: [number, number][] = [];
  private khAdimBas: [number, number] = [0, 0];
  private khAdimHedef: [number, number] = [0, 0];
  private khAdimT = 1;

  private canavarlar: CanavarVarlik[] = [];
  private parcacikHavuzu: Parcacik[] = [];
  private yaziHavuzu: UcanYazi[] = [];
  private dinamikIsiklar: DinamikIsik[] = [];
  private mermiler: MermiEfekt[] = [];
  private halkalar: HalkaEfekt[] = [];
  private simsekler: SimsekCizgi[] = [];
  private mesaleler: Sprite[] = [];
  private suKareler: Graphics[] = [];
  private zamanlayicilar: { kalan: number; is: () => void }[] = [];

  private zaman = 0;
  private sarsinti = 0;
  private ekranParla = 0;
  private ekranParlaRenk = 0xffffff;
  private fpsSayac = 0;
  private fpsZaman = 0;

  public hareketAzalt = false;
  public can = 42;
  public kalkan = 8;
  public oz = 9;
  public nefes = 3;

  constructor(private cb: SahneGeriCagrim) {}

  private kareOrta(gx: number, gy: number): [number, number] {
    return [OX + gx * T + 20, OY + gy * T + 20];
  }

  public async kur(konteyner: HTMLElement): Promise<void> {
    TextureSource.defaultOptions.scaleMode = 'nearest';
    this.app = new Application();
    await this.app.init({
      width: W,
      height: H,
      backgroundColor: 0x05070e,
      antialias: false,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });
    konteyner.appendChild(this.app.canvas);

    this.haleDoku = radyalHaleDokusu('#ffffff');
    this.golgeDoku = radyalHaleDokusu('#000000');
    this.kareDoku = Texture.WHITE;
    this.buzDoku = buzKiyimDokusu();
    this.dumanDoku = dumanDokusu();

    const [
      zeminTex,
      duvarTex,
      bedenTex,
      kolTex,
      goblinTex,
      kilicTex,
      kalkanTex,
      ficiTex,
      suTex,
      kapiTex,
      m1,
      m2,
      m3,
    ] = await Promise.all([
      dokuYukle(GORSEL_VERI.mahzenZemin),
      dokuYukle(GORSEL_VERI.mahzenDuvar),
      dokuYukle(GORSEL_VERI.bedenAgir3),
      dokuYukle(GORSEL_VERI.bedenAgir3Kol),
      dokuYukle(GORSEL_VERI.goblinSheet),
      dokuYukle(GORSEL_VERI.kilic),
      dokuYukle(GORSEL_VERI.kalkan),
      dokuYukle(GORSEL_VERI.fici),
      dokuYukle(GORSEL_VERI.su),
      dokuYukle(GORSEL_VERI.kapi),
      dokuYukle(GORSEL_VERI.mesaleler[0]),
      dokuYukle(GORSEL_VERI.mesaleler[1]),
      dokuYukle(GORSEL_VERI.mesaleler[2]),
    ]);

    this.noktalar = ISKELET_NOKTALARI as unknown as IskeletNokta[];
    this.kilicDoku = kilicTex;
    this.kalkanDoku = kalkanTex;
    this.ficiDoku = ficiTex;
    this.mesaleDokulari = [m1, m2, m3];

    const siniflar: SinifId[] = ['cengaver', 'golge', 'avci', 'elementci', 'olucagiran', 'runkar'];
    await Promise.all(
      siniflar.map(async (s) => {
        this.kafaDokulari[s] = await dokuYukle(GORSEL_VERI.kafa[s]);
        this.sirtDokulari[s] = await dokuYukle(GORSEL_VERI.sirt[s]);
      })
    );

    for (let i = 0; i < 22; i++) {
      this.bedenKareler.push(new Texture({ source: bedenTex.source, frame: new Rectangle(i * 80, 0, 80, 80) }));
      this.kolKareler.push(new Texture({ source: kolTex.source, frame: new Rectangle(i * 80, 0, 80, 80) }));
    }
    for (let i = 0; i < 6; i++) {
      this.goblinKareler.push(new Texture({ source: goblinTex.source, frame: new Rectangle(i * 96, 0, 96, 80) }));
    }

    // Katmanlar (sıfır kare-başı bellek ayırması)
    this.dunya = new Container();
    this.zeminKat = new Container();
    this.izCizim = new Graphics();
    this.tehlikeCizim = new Graphics();
    this.varlikKat = new Container();
    this.varlikKat.sortableChildren = true;
    this.altParcacikKat = new Container();

    // Sabit ön-ayrılmış ışık haritası katmanı (çeyrek çözünürlük = mobilde 60 FPS!)
    this.isikKat = new Container();
    const ortam = new Graphics().rect(0, 0, W / 2, H / 2).fill(0x7e85ab);
    this.isikKat.addChild(ortam);
    for (let i = 0; i < 16; i++) {
      const lsp = new Sprite(this.haleDoku);
      lsp.anchor.set(0.5);
      lsp.blendMode = 'add';
      lsp.visible = false;
      this.isikKat.addChild(lsp);
      this.isikHavuzu.push(lsp);
    }
    for (let i = 0; i < 12; i++) {
      this.dinamikIsiklar.push({ aktif: false, x: 0, y: 0, r: 100, renk: 0xffffff, guc: 1, yas: 0, omur: 0.5 });
    }

    this.isikDoku = RenderTexture.create({ width: W / 2, height: H / 2, resolution: 1 });
    this.isikSprite = new Sprite(this.isikDoku);
    this.isikSprite.width = W;
    this.isikSprite.height = H;
    this.isikSprite.blendMode = 'multiply';

    this.isiyanKat = new Container();
    this.efektCizim = new Graphics();
    this.yaziKat = new Container();
    this.parlamaCizim = new Graphics();

    this.dunya.addChild(
      this.zeminKat,
      this.izCizim,
      this.tehlikeCizim,
      this.varlikKat,
      this.altParcacikKat,
      this.isikSprite,
      this.isiyanKat,
      this.efektCizim,
      this.yaziKat,
      this.parlamaCizim
    );
    this.app.stage.addChild(this.dunya);

    this.haritaKur(zeminTex, duvarTex, suTex, kapiTex);
    this.kahramanKur();
    this.canavarlariKur();
    this.havuzlariKur();
    this.etkilesimKur();

    this.app.ticker.add((t) => this.guncelle(Math.min(0.05, t.deltaMS / 1000)));
  }

  private haritaKur(zeminTex: Texture, duvarTex: Texture, suTex: Texture, kapiTex: Texture): void {
    const zeminKareler: Texture[] = [];
    const duvarKareler: Texture[] = [];
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        zeminKareler.push(new Texture({ source: zeminTex.source, frame: new Rectangle(x * 64, y * 64, 64, 64) }));
        duvarKareler.push(new Texture({ source: duvarTex.source, frame: new Rectangle(x * 64, y * 64, 64, 64) }));
      }
    }

    const golgeKat = new Graphics();
    for (let gy = 0; gy < HARITA.length; gy++) {
      for (let gx = 0; gx < HARITA[gy].length; gx++) {
        const c = HARITA[gy][gx];
        const idx = (gy % 4) * 4 + (gx % 4);
        const tex = c === '#' ? duvarKareler[idx] : zeminKareler[idx];
        const sp = new Sprite(tex);
        sp.x = OX + gx * T;
        sp.y = OY + gy * T;
        sp.width = T;
        sp.height = T;
        sp.tint = c === '#' ? 0xc8c0b8 : 0xeae4da;
        this.zeminKat.addChild(sp);

        if (c === 'D') {
          const kapi = new Sprite(kapiTex);
          kapi.x = OX + gx * T;
          kapi.y = OY + gy * T;
          kapi.width = T;
          kapi.height = T;
          this.zeminKat.addChild(kapi);
        } else if (c === '~') {
          const su = new Sprite(suTex);
          su.x = OX + gx * T;
          su.y = OY + gy * T;
          su.width = T;
          su.height = T;
          su.alpha = 0.86;
          this.zeminKat.addChild(su);
          const parilti = new Graphics();
          parilti.x = OX + gx * T;
          parilti.y = OY + gy * T;
          this.suKareler.push(parilti);
          this.zeminKat.addChild(parilti);
        }

        if (c === '#' && gy + 1 < HARITA.length && HARITA[gy + 1][gx] !== '#') {
          golgeKat.rect(OX + gx * T, OY + (gy + 1) * T, T, 10).fill({ color: 0x07080d, alpha: 0.48 });
          golgeKat.rect(OX + gx * T, OY + gy * T, T, 2).fill({ color: 0x9b8c7a, alpha: 0.28 });
        }
      }
    }
    this.zeminKat.addChild(golgeKat);

    for (const gx of [3, 5]) {
      const m = new Sprite(this.mesaleDokulari[0]);
      m.x = OX + gx * T;
      m.y = OY + 1 * T;
      m.width = T;
      m.height = T;
      this.mesaleler.push(m);
      this.zeminKat.addChild(m);
    }

    const fici = new Sprite(this.ficiDoku);
    fici.x = OX + 7 * T + 4;
    fici.y = OY + 7 * T + 4;
    fici.width = 32;
    fici.height = 32;
    fici.zIndex = OY + 7 * T + 34;
    this.varlikKat.addChild(fici);
  }

  private kahramanKur(): void {
    this.khGolge = new Sprite(this.golgeDoku);
    this.khGolge.anchor.set(0.5);
    this.khGolge.width = 34;
    this.khGolge.height = 14;
    this.khGolge.alpha = 0.5;
    this.varlikKat.addChild(this.khGolge);

    this.kahramanKat = new Container();
    this.khSirt = new Sprite(this.sirtDokulari[this.khSinif]);
    this.khBeden = new Sprite(this.bedenKareler[0]);
    this.khKalkan = new Sprite(this.kalkanDoku);
    this.khKalkan.width = 22;
    this.khKalkan.height = 22;
    this.khKafa = new Sprite(this.kafaDokulari[this.khSinif]);
    this.khSilah = new Sprite(this.kilicDoku);
    this.khSilah.width = 30;
    this.khSilah.height = 30;
    this.khSilah.anchor.set(0.22, 0.78);
    this.khKol = new Sprite(this.kolKareler[0]);

    this.kahramanKat.addChild(this.khSirt, this.khBeden, this.khKalkan, this.khKafa, this.khSilah, this.khKol);
    this.varlikKat.addChild(this.kahramanKat);
    this.kahramanKonumla();
  }

  private canavarlariKur(): void {
    for (const c of this.canavarlar) {
      this.varlikKat.removeChild(c.sprite, c.golge, c.canCizim, c.efektKat);
    }
    this.canavarlar = [];
    const yerlesim: [number, number, string, number, boolean][] = [
      [4, 5, 'Goblin Savaşçı', 28, true],
      [2, 6, 'Goblin Gözcü', 20, false],
      [6, 5, 'Goblin Yağmacı', 24, false],
    ];
    yerlesim.forEach(([gx, gy, ad, can, isaretli], idx) => {
      const golge = new Sprite(this.golgeDoku);
      golge.anchor.set(0.5);
      golge.width = 30;
      golge.height = 12;
      golge.alpha = 0.45;
      this.varlikKat.addChild(golge);

      const sp = new Sprite(this.goblinKareler[0]);
      sp.anchor.set(0.5, 0.98);
      sp.scale.set(0.76);
      this.varlikKat.addChild(sp);

      const canCizim = new Graphics();
      const efektKat = new Graphics();
      this.varlikKat.addChild(canCizim, efektKat);

      const x = OX + gx * T + 20;
      const y = OY + gy * T + 36;
      this.canavarlar.push({
        id: idx + 1,
        ad,
        gx,
        gy,
        x,
        y,
        hedefX: x,
        hedefY: y,
        can,
        enCokCan: can,
        poz: isaretli ? 3 : 0,
        pozZaman: 0,
        beyaz: 0,
        buz: 0,
        yanma: 0,
        zehir: 0,
        carp: 0,
        sersem: 0,
        ziplaZ: 0,
        ziplaVZ: 0,
        dx: 0,
        dy: 0,
        ex: 1,
        ey: 1,
        faz: idx * 2.1,
        oldu: false,
        isaretli,
        sprite: sp,
        golge,
        canCizim,
        efektKat,
      });
    });
  }

  private havuzlariKur(): void {
    // 360 parçacık havuzu (ön-ayrılmış)
    for (let i = 0; i < 360; i++) {
      const sp = new Sprite(this.kareDoku);
      sp.anchor.set(0.5);
      sp.visible = false;
      this.isiyanKat.addChild(sp);
      this.parcacikHavuzu.push({
        aktif: false,
        bicim: 'kare',
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        ay: 0,
        sur: 0.94,
        yerY: 0,
        aci: 0,
        vAci: 0,
        yas: 0,
        omur: 0.5,
        b: 4,
        b2: 0,
        alfa: 1,
        renkler: RENK_PALET.ates,
        sprite: sp,
      });
    }
    // 18 uçan hasar yazısı havuzu (ön-ayrılmış — sıfır GC!)
    for (let i = 0; i < 18; i++) {
      const metin = new Text({
        text: '',
        style: {
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          fontWeight: '900',
          fontSize: 18,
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

  private etkilesimKur(): void {
    this.app.stage.eventMode = 'static';
    this.app.stage.hitArea = new Rectangle(0, 0, W, H);
    this.app.stage.on('pointerdown', (e) => {
      const p = e.getLocalPosition(this.dunya);
      const gx = Math.floor((p.x - OX) / T);
      const gy = Math.floor((p.y - OY) / T);
      if (gx < 1 || gx >= 9 || gy < 2 || gy >= 14) return;

      const hedef = this.canavarlar.find((c) => !c.oldu && c.gx === gx && c.gy === gy);
      if (hedef) {
        this.cb.canavarSecildi({
          ad: hedef.ad,
          can: Math.max(0, hedef.can),
          enCokCan: hedef.enCokCan,
          durum:
            hedef.buz > 0
              ? 'Donmuş · Fiziksel vuruş parçalar!'
              : hedef.sersem > 0
                ? 'Sersem · 1 tur eylem yapamaz'
                : hedef.yanma > 0
                  ? 'Yanıyor · Tur başı ateş hasarı'
                  : hedef.isaretli
                    ? 'Ağır vuruş hazırlıyor (6–10 hasar)'
                    : 'Seni fark etti',
        });
        const uzaklik = Math.abs(hedef.gx - this.khGx) + Math.abs(hedef.gy - this.khGy);
        if (uzaklik <= 2) {
          this.khYon = hedef.gx >= this.khGx ? 1 : -1;
          this.saldirTek(hedef);
        } else {
          this.yuruHedefe(hedef.gx, Math.min(13, hedef.gy + 1));
          this.cb.gunlukYaz(`${hedef.ad} hedefine yaklaşıyorsun...`, 'normal');
        }
        return;
      }

      if (HARITA[gy]?.[gx] && HARITA[gy][gx] !== '#') {
        this.yuruHedefe(gx, gy);
      }
    });
  }

  public sinifDegistir(sinif: SinifId): void {
    this.khSinif = sinif;
    this.khKafa.texture = this.kafaDokulari[sinif];
    this.khSirt.texture = this.sirtDokulari[sinif];
    ses.cal('dugme', 1);
  }

  public canavarlariYenile(): void {
    this.canavarlariKur();
    this.izCizim.clear();
    this.can = 42;
    this.kalkan = 8;
    this.oz = 9;
    this.nefes = 3;
    this.cb.kaynakGuncelle(this.can, this.kalkan, this.oz, this.nefes);
    this.cb.gunlukYaz('Oda yenilendi · Haritada yürüyebilir veya becerileri deneyebilirsin.', 'memory');
  }

  public yuruHedefe(gx: number, gy: number): void {
    const yol: [number, number][] = [];
    let x = this.khGx;
    let y = this.khGy;
    let guven = 0;
    while ((x !== gx || y !== gy) && guven++ < 25) {
      if (Math.abs(gx - x) >= Math.abs(gy - y)) x += Math.sign(gx - x);
      else y += Math.sign(gy - y);
      if (this.canavarlar.some((c) => !c.oldu && c.gx === x && c.gy === y)) break;
      yol.push([x, y]);
    }
    if (!yol.length) return;
    this.khYol = yol;
    this.khKip = 'yuru';
  }

  private isikEkle(x: number, y: number, r: number, renk: number, guc: number, omur: number): number {
    const idx = this.dinamikIsiklar.findIndex((l) => !l.aktif);
    if (idx < 0) return -1;
    const l = this.dinamikIsiklar[idx];
    l.aktif = true;
    l.x = x;
    l.y = y;
    l.r = r;
    l.renk = renk;
    l.guc = guc;
    l.yas = 0;
    l.omur = omur;
    return idx;
  }

  private parcacikCikar(opts: {
    bicim: ParcacikBicim;
    x: number;
    y: number;
    vx?: number;
    vy?: number;
    ay?: number;
    sur?: number;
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
    p.bicim = opts.bicim;
    p.x = opts.x;
    p.y = opts.y;
    p.vx = opts.vx ?? 0;
    p.vy = opts.vy ?? 0;
    p.ay = opts.ay ?? 0;
    p.sur = opts.sur ?? 0.94;
    p.yerY = opts.yerY ?? 0;
    p.aci = Math.random() * Math.PI * 2;
    p.vAci = opts.vAci ?? 0;
    p.yas = 0;
    p.omur = opts.omur;
    p.b = opts.b;
    p.b2 = opts.b2 ?? 0;
    p.alfa = opts.alfa ?? 1;
    p.renkler = opts.renkler;

    const isiyan = opts.isiyan ?? (opts.bicim !== 'duman' && opts.bicim !== 'tas');
    p.sprite.texture =
      opts.bicim === 'buz'
        ? this.buzDoku
        : opts.bicim === 'duman'
          ? this.dumanDoku
          : opts.bicim === 'parilti'
            ? this.haleDoku
            : this.kareDoku;
    p.sprite.blendMode = isiyan ? 'add' : 'normal';
    const hedefKat = isiyan ? this.isiyanKat : this.altParcacikKat;
    if (p.sprite.parent !== hedefKat) hedefKat.addChild(p.sprite);
    p.sprite.visible = true;
    p.sprite.x = p.x;
    p.sprite.y = p.y;
    p.sprite.rotation = p.aci;
  }

  private sayiCikar(x: number, y: number, metin: string, buyuk = false, renk = 0xffffff): void {
    const yz = this.yaziHavuzu.find((q) => !q.aktif);
    if (!yz) return;
    yz.aktif = true;
    yz.x = x + (Math.random() - 0.5) * 14;
    yz.y = y - 34;
    yz.yas = 0;
    yz.omur = buyuk ? 1.05 : 0.85;
    yz.metin.text = metin;
    yz.metin.style.fontSize = buyuk ? 22 : 16;
    yz.metin.style.fill = buyuk ? 0xffdf70 : renk;
    yz.metin.x = yz.x;
    yz.metin.y = yz.y;
    yz.metin.alpha = 1;
    yz.metin.scale.set(1);
    yz.metin.visible = true;
  }

  private vurCanavar(c: CanavarVarlik, hasar: number, paletAd: string, siddet: 1 | 2 | 3 | 4, kritik = false): void {
    if (c.oldu) return;
    c.can -= hasar;
    c.beyaz = 0.09;
    c.poz = 5;
    c.pozZaman = 0.34;
    const yonX = Math.sign(c.x - this.khX) || 1;
    c.dx = yonX * (4 + siddet * 1.4);
    c.dy = -3;
    c.ex = 1.18;
    c.ey = 0.84;

    this.sayiCikar(c.x, c.y, kritik ? `${hasar}!` : String(hasar), kritik);

    const palet = RENK_PALET[paletAd] ?? RENK_PALET.kivilcim;
    for (let i = 0; i < 8 + siddet * 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const h = (80 + siddet * 30) * (0.35 + Math.random() * 0.65);
      this.parcacikCikar({
        bicim: paletAd === 'buz' ? 'buz' : 'kare',
        x: c.x,
        y: c.y - 18,
        vx: Math.cos(a) * h,
        vy: Math.sin(a) * h - 30,
        ay: 260,
        vAci: (Math.random() - 0.5) * 10,
        omur: 0.35 + Math.random() * 0.25,
        b: paletAd === 'buz' ? 8 : 3.5 + Math.random() * 2,
        renkler: palet,
      });
    }

    // Hafif, kontrollü darbe hissi (asla donma / aşırı sarsıntı yok)
    if (!this.hareketAzalt && siddet >= 3) {
      this.sarsinti = Math.max(this.sarsinti, siddet === 4 ? 3.2 : 1.8);
    }

    if (c.can <= 0) {
      c.oldu = true;
      c.isaretli = false;
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        this.parcacikCikar({
          bicim: c.buz > 0 ? 'buz' : 'kare',
          x: c.x,
          y: c.y - 16,
          vx: Math.cos(a) * (70 + Math.random() * 90),
          vy: -60 - Math.random() * 90,
          ay: 340,
          yerY: c.y,
          vAci: (Math.random() - 0.5) * 12,
          omur: 0.65,
          b: c.buz > 0 ? 10 : 5,
          renkler: c.buz > 0 ? RENK_PALET.buz : RENK_PALET.kan,
        });
      }
      c.sprite.visible = false;
      c.golge.visible = false;
      c.canCizim.clear();
      c.efektKat.clear();
      this.cb.gunlukYaz(`${c.ad} yere serildi!`, 'good');
    }
  }

  private saldirTek(hedef: CanavarVarlik): void {
    this.khKip = 'savur';
    this.khKareZaman = 0;
    this.khKareIndex = 0;
    const aci = Math.atan2(hedef.y - this.khY, hedef.x - this.khX);
    this.khAtilmaX = Math.cos(aci) * 11;
    this.khAtilmaY = Math.sin(aci) * 11;
    const kritik = Math.random() < 0.35;
    const hasar = kritik ? 16 : 10;
    ses.cal(kritik ? 'kritik' : 'kilic', kritik ? 3 : 2);
    this.ertele(0.11, () => {
      this.halkalar.push({ tur: 'yay', x: this.khX + Math.cos(aci) * 16, y: this.khY - 18 + Math.sin(aci) * 16, aci, r: 34, renk: kritik ? 0xffdf70 : 0xfff0cc, yas: 0, omur: 0.22, kal: 4 });
      this.isikEkle(hedef.x, hedef.y - 18, 95, 0xffd27a, 0.9, 0.22);
      this.vurCanavar(hedef, hasar, kritik ? 'altin' : 'kivilcim', kritik ? 3 : 2, kritik);
      this.cb.gunlukYaz(`${hedef.ad}'a ${hasar} vurdun${kritik ? ' (Kritik!)' : ''}`, kritik ? 'warn' : 'normal');
    });
  }

  public siperAl(): void {
    if (this.nefes <= 0) {
      this.cb.gunlukYaz('Nefes kalmadı — durulunca veya 8 turda yenilenir', 'warn');
      ses.cal('dugme', 1);
      return;
    }
    this.nefes--;
    this.kalkan = Math.min(16, this.kalkan + 6);
    this.khKip = 'siper';
    this.khKareZaman = 0;
    ses.cal('topuz', 1);
    this.halkalar.push({ tur: 'halka', x: this.khX, y: this.khY - 20, aci: 0, r: 32, renk: 0xd4ae62, yas: 0, omur: 0.38, kal: 3 });
    this.isikEkle(this.khX, this.khY - 20, 90, 0xf2be54, 0.85, 0.35);
    this.cb.kaynakGuncelle(this.can, this.kalkan, this.oz, this.nefes);
    this.cb.gunlukYaz('Siper aldın (+6 Kalkan) · Sonraki darbe yarıya iner', 'memory');
  }

  public sifaIc(): void {
    this.can = Math.min(56, this.can + 18);
    ses.cal('iksir', 2);
    for (let i = 0; i < 16; i++) {
      this.parcacikCikar({
        bicim: 'parilti',
        x: this.khX + (Math.random() - 0.5) * 26,
        y: this.khY - 8 - Math.random() * 24,
        vx: (Math.random() - 0.5) * 16,
        vy: -38 - Math.random() * 35,
        omur: 0.65,
        b: 9,
        b2: 2,
        renkler: [0xffffff, 0x8af2b8, 0x2ec47a, 0x105c38],
      });
    }
    this.sayiCikar(this.khX, this.khY - 6, '+18', false, 0x6ee7a8);
    this.cb.kaynakGuncelle(this.can, this.kalkan, this.oz, this.nefes);
    this.cb.gunlukYaz('Şifa İksiri içtin (+18 Can)', 'good');
  }

  public efektOynat(tur: EfektSahnesi): void {
    if (this.canavarlar.every((c) => c.oldu)) this.canavarlariYenile();
    const canlilar = this.canavarlar.filter((c) => !c.oldu);
    const ana = canlilar[0];
    if (!ana) return;

    // 1) KALKAN DARBESİ: Altın kalkan konisi + fiziksel geri itme kayması + toz + baş üstü sersem yıldızları
    if (tur === 'vurus') {
      this.khKip = 'savur';
      this.khKareZaman = 0;
      const aci = Math.atan2(ana.y - this.khY, ana.x - this.khX);
      this.khAtilmaX = Math.cos(aci) * 18;
      this.khAtilmaY = Math.sin(aci) * 18;
      ses.cal('topuz', 3);

      this.ertele(0.11, () => {
        // 3 kademeli yönlü şok konisi
        [0, 0.06, 0.12].forEach((g, i) => {
          this.ertele(g, () => {
            this.halkalar.push({
              tur: 'koni',
              x: ana.x - Math.cos(aci) * 10,
              y: ana.y - 18 - Math.sin(aci) * 10,
              aci,
              r: 34 + i * 16,
              renk: i === 0 ? 0xffffff : 0xf2be54,
              yas: 0,
              omur: 0.24,
              kal: 5 - i,
            });
          });
        });
        this.isikEkle(ana.x, ana.y - 18, 120, 0xffd27a, 1.1, 0.28);

        // Fiziksel geri itme (1 kare geriye kayar + toz izi)
        if (ana.gy > 2) {
          ana.gy -= 1;
          ana.hedefY = OY + ana.gy * T + 36;
        }
        ana.sersem = 2.6;
        for (let i = 0; i < 12; i++) {
          this.parcacikCikar({
            bicim: 'duman',
            x: ana.x + (Math.random() - 0.5) * 18,
            y: ana.y - 4,
            vx: (Math.random() - 0.5) * 40,
            vy: -15 - Math.random() * 25,
            omur: 0.55,
            b: 10,
            b2: 24,
            alfa: 0.55,
            renkler: RENK_PALET.toz,
            isiyan: false,
          });
        }
        this.vurCanavar(ana, 19, 'altin', 3, true);
        this.sayiCikar(ana.x, ana.y - 26, 'SERSEM', false, 0xffe299);
        this.cb.gunlukYaz('Kalkan Darbesi · 19 hasar, 1 kare itildi ve Sersemledi!', 'warn');
      });
      return;
    }

    // 2) ATEŞ TOPU: Elde toplanma → haritada uçan alev mermisi (kendi ışığıyla!) → ateş patlaması + duman + yanık izi
    if (tur === 'ates') {
      this.khKip = 'buyu';
      this.khKareZaman = 0;
      this.oz = Math.max(0, this.oz - 3);
      this.cb.kaynakGuncelle(this.can, this.kalkan, this.oz, this.nefes);
      ses.cal('asa', 2);

      const basX = this.khX + this.khYon * 12;
      const basY = this.khY - 30;
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * 6.28;
        this.parcacikCikar({
          bicim: 'parilti',
          x: basX + Math.cos(a) * 26,
          y: basY + Math.sin(a) * 26,
          vx: -Math.cos(a) * 110,
          vy: -Math.sin(a) * 110,
          omur: 0.22,
          b: 8,
          b2: 2,
          renkler: RENK_PALET.ates,
        });
      }

      this.ertele(0.18, () => {
        const lIdx = this.isikEkle(basX, basY, 120, 0xff8a2e, 1.35, 0.32);
        this.mermiler.push({
          x: basX,
          y: basY,
          basX,
          basY,
          hedefX: ana.x,
          hedefY: ana.y - 16,
          yas: 0,
          omur: 0.28,
          renk: 0xff9a3d,
          isikIdx: lIdx,
          bitti: () => {
            ses.cal('ates', 4);
            this.isikEkle(ana.x, ana.y - 14, 200, 0xff7b24, 1.6, 0.55);
            this.halkalar.push({ tur: 'halka', x: ana.x, y: ana.y - 14, aci: 0, r: 78, renk: 0xffd07a, yas: 0, omur: 0.34, kal: 5 });
            for (let i = 0; i < 34; i++) {
              const a = Math.random() * 6.28;
              const h = 50 + Math.random() * 170;
              this.parcacikCikar({
                bicim: i % 3 === 0 ? 'parilti' : 'kare',
                x: ana.x,
                y: ana.y - 14,
                vx: Math.cos(a) * h,
                vy: Math.sin(a) * h - 35,
                ay: 140,
                omur: 0.45 + Math.random() * 0.3,
                b: i % 3 === 0 ? 16 : 5,
                b2: 1,
                renkler: RENK_PALET.ates,
              });
            }
            for (let i = 0; i < 12; i++) {
              this.parcacikCikar({
                bicim: 'duman',
                x: ana.x + (Math.random() - 0.5) * 32,
                y: ana.y - 14,
                vx: (Math.random() - 0.5) * 36,
                vy: -24 - Math.random() * 34,
                omur: 1.05,
                b: 14,
                b2: 34,
                alfa: 0.52,
                renkler: RENK_PALET.duman,
                isiyan: false,
              });
            }
            this.izCizim.ellipse(ana.x, ana.y - 4, 34, 22).fill({ color: 0x0b0706, alpha: 0.5 });
            this.izCizim.ellipse(ana.x, ana.y - 4, 16, 10).fill({ color: 0xff6b1a, alpha: 0.25 });
            if (!this.hareketAzalt) {
              this.ekranParla = 0.16;
              this.ekranParlaRenk = 0xffb84d;
            }
            canlilar.forEach((c) => {
              c.yanma = 2.8;
              this.vurCanavar(c, 16, 'ates', 3, c === ana);
            });
            this.cb.gunlukYaz('Ateş Topu patladı · 3 hedef Yanma durumuna geçti!', 'danger');
          },
        });
      });
      return;
    }

    // 3) ZİNCİR YILDIRIM: Çatallı yüksek voltaj şimşekleri hedeften hedefe sıçrar + gökten yıldırım sütunu
    if (tur === 'simsek') {
      this.khKip = 'buyu';
      this.khKareZaman = 0;
      this.oz = Math.max(0, this.oz - 3);
      this.cb.kaynakGuncelle(this.can, this.kalkan, this.oz, this.nefes);
      let bas: [number, number] = [this.khX + this.khYon * 10, this.khY - 30];

      canlilar.forEach((c, idx) => {
        this.ertele(0.08 + idx * 0.13, () => {
          ses.cal('yildirim', idx === 0 ? 3 : 2);
          const hedef: [number, number] = [c.x, c.y - 18];
          const anaCiz = kirikCizgi(bas, hedef, 4, 16);
          const mid = anaCiz[Math.floor(anaCiz.length / 2)];
          const dal1 = kirikCizgi(mid, [mid[0] + (Math.random() - 0.5) * 48, mid[1] + (Math.random() - 0.5) * 40], 2, 7);
          const dal2 = kirikCizgi(hedef, [hedef[0] + (Math.random() - 0.5) * 40, hedef[1] - 28], 2, 6);
          this.simsekler.push({ a: bas, b: hedef, yas: 0, omur: 0.38, sonraki: 0.05, ana: anaCiz, dallar: [dal1, dal2] });

          this.isikEkle(hedef[0], hedef[1], 145, 0x6be4ff, 1.45, 0.3);
          if (!this.hareketAzalt && idx === 0) {
            this.ekranParla = 0.14;
            this.ekranParlaRenk = 0xb9ecff;
          }
          c.carp = 1.6;
          this.vurCanavar(c, [18, 14, 11][idx] ?? 10, 'yildirim', idx === 0 ? 3 : 2, idx === 0);
          bas = hedef;
        });
      });
      this.cb.gunlukYaz('Zincir Yıldırım 3 hedefe sıçradı (İletim hazır!)', 'memory');
      return;
    }

    // 4) DONDUR & PARÇALA: Yükselen buz kristali hapishanesi → keskin dönen buz kıymıklarıyla parçalanma!
    if (tur === 'buz') {
      this.khKip = 'buyu';
      this.khKareZaman = 0;
      ses.cal('buz', 2);
      this.isikEkle(ana.x, ana.y - 16, 140, 0x6be4ff, 1.25, 0.7);
      canlilar.forEach((c) => {
        c.buz = 2.6;
        // Buz sisi + yükselen kristal parıltıları
        for (let i = 0; i < 14; i++) {
          this.parcacikCikar({
            bicim: 'buz',
            x: c.x + (Math.random() - 0.5) * 28,
            y: c.y - Math.random() * 14,
            vx: (Math.random() - 0.5) * 18,
            vy: -35 - Math.random() * 35,
            vAci: (Math.random() - 0.5) * 5,
            omur: 0.65,
            b: 9,
            b2: 4,
            renkler: RENK_PALET.buz,
          });
        }
      });

      this.ertele(0.58, () => {
        ses.cal('kritik', 4);
        ses.cal('buz', 4);
        ana.buz = 0;
        this.halkalar.push({ tur: 'halka', x: ana.x, y: ana.y - 18, aci: 0, r: 70, renk: 0xe6fbff, yas: 0, omur: 0.3, kal: 4 });
        this.isikEkle(ana.x, ana.y - 18, 180, 0x9cf7ff, 1.5, 0.35);
        // 30 keskin buz kıymığı yerçekimiyle saçılıp yerden seker!
        for (let i = 0; i < 30; i++) {
          const a = Math.random() * 6.28;
          const h = 90 + Math.random() * 170;
          this.parcacikCikar({
            bicim: 'buz',
            x: ana.x + (Math.random() - 0.5) * 14,
            y: ana.y - 18 + (Math.random() - 0.5) * 14,
            vx: Math.cos(a) * h,
            vy: Math.sin(a) * h - 90,
            ay: 460,
            yerY: ana.y + 4,
            vAci: (Math.random() - 0.5) * 16,
            omur: 0.72,
            b: 11 + Math.random() * 5,
            b2: 4,
            renkler: RENK_PALET.buz,
          });
        }
        this.vurCanavar(ana, 28, 'buz', 4, true);
        this.sayiCikar(ana.x, ana.y - 36, 'PARÇALAMA!', true, 0x9cf7ff);
        this.cb.gunlukYaz('Tepkime: PARÇALAMA · Donmuş hedef buz kıymıklarına ayrıldı!', 'memory');
      });
      return;
    }

    // 5) GAZ PATLAMASI: 3x3 odayı kaplayan yoğun yeşil zehir bulutu → kıvılcımla kare-kare zincirleme alev dalgası!
    if (tur === 'gaz') {
      this.khKip = 'buyu';
      this.khKareZaman = 0;
      ses.cal('zehir', 2);

      const bulutKareler: [number, number][] = [
        [3, 4], [4, 4], [5, 4],
        [3, 5], [4, 5], [5, 5],
        [3, 6], [4, 6], [5, 6],
      ];
      const [mx, my] = this.kareOrta(4, 5);
      this.isikEkle(mx, my, 190, 0x8fd13a, 1.05, 0.95);

      // 9 kareyi tamamen dolduran ağır, yavaş dönen zehir sisi
      bulutKareler.forEach(([gx, gy], idx) => {
        const [cx, cy] = this.kareOrta(gx, gy);
        this.ertele(idx * 0.03, () => {
          for (let k = 0; k < 5; k++) {
            this.parcacikCikar({
              bicim: 'duman',
              x: cx + (Math.random() - 0.5) * 28,
              y: cy + (Math.random() - 0.5) * 24,
              vx: (Math.random() - 0.5) * 14,
              vy: -6 - Math.random() * 10,
              omur: 0.85,
              b: 28,
              b2: 42,
              alfa: 0.52,
              renkler: RENK_PALET.zehir,
              isiyan: false,
            });
          }
        });
      });
      canlilar.forEach((c) => { c.zehir = 1.4; });

      // 0.8s sonra domino dalgası gibi 9 kare sırayla tutuşup patlar!
      bulutKareler.forEach(([gx, gy], idx) => {
        this.ertele(0.78 + idx * 0.055, () => {
          const [cx, cy] = this.kareOrta(gx, gy);
          if (idx % 3 === 0) ses.cal('ates', 3);
          this.isikEkle(cx, cy, 125, idx % 2 === 0 ? 0xff9a2e : 0xb5ff4d, 1.2, 0.35);
          this.halkalar.push({ tur: 'halka', x: cx, y: cy, aci: 0, r: 36, renk: idx % 2 === 0 ? 0xffc44d : 0xd4ff66, yas: 0, omur: 0.25, kal: 4 });
          for (let k = 0; k < 9; k++) {
            const a = Math.random() * 6.28;
            this.parcacikCikar({
              bicim: 'parilti',
              x: cx,
              y: cy,
              vx: Math.cos(a) * (40 + Math.random() * 85),
              vy: Math.sin(a) * (40 + Math.random() * 85) - 25,
              omur: 0.42,
              b: 14,
              b2: 2,
              renkler: idx % 2 === 0 ? RENK_PALET.ates : RENK_PALET.zehir,
            });
          }
        });
      });

      this.ertele(0.95, () => {
        ses.cal('deprem', 4);
        canlilar.forEach((c) => {
          c.zehir = 0;
          c.yanma = 2.4;
          this.vurCanavar(c, 24, 'ates', 4, true);
        });
        this.sayiCikar(mx, my - 22, 'GAZ PATLAMASI!', true, 0xffb83d);
        this.cb.gunlukYaz('Tepkime: GAZ PATLAMASI · 9 kare zincirleme tutuştu!', 'danger');
      });
      return;
    }

    // 6) DEPREM: Kahraman havaya sıçrayıp yere çakar → parlayan yarıklar + fırlayan taş kayalar + düşmanlar havaya sıçrar!
    if (tur === 'deprem') {
      this.khKip = 'savur';
      this.khKareZaman = 0;
      // Sıçrama hareketi
      const adimlar = 12;
      for (let i = 0; i <= adimlar; i++) {
        this.ertele(i * 0.02, () => {
          const p = i / adimlar;
          this.khZ = Math.sin(p * Math.PI) * 32;
        });
      }

      this.ertele(0.24, () => {
        this.khZ = 0;
        ses.cal('deprem', 4);
        const a = this.khX;
        const b = this.khY - 4;
        // 6 yöne açılan koyu çatlak + kor parıltılı yarık çizgisi
        for (let i = 0; i < 6; i++) {
          const aci = i * 1.047 + (Math.random() - 0.5) * 0.25;
          const ciz = kirikCizgi([a, b], [a + Math.cos(aci) * 95, b + Math.sin(aci) * 72], 3, 9);
          this.izCizim.moveTo(ciz[0][0], ciz[0][1]);
          for (let j = 1; j < ciz.length; j++) this.izCizim.lineTo(ciz[j][0], ciz[j][1]);
          this.izCizim.stroke({ color: 0x090707, width: 3.5, alpha: 0.85 });
          this.izCizim.moveTo(ciz[0][0], ciz[0][1]);
          for (let j = 1; j < ciz.length; j++) this.izCizim.lineTo(ciz[j][0], ciz[j][1]);
          this.izCizim.stroke({ color: 0xd49c48, width: 1.2, alpha: 0.45 });
        }
        [0, 0.09].forEach((g, i) => {
          this.ertele(g, () => this.halkalar.push({ tur: 'halka', x: a, y: b, aci: 0, r: 72 + i * 44, renk: 0xd4ae62, yas: 0, omur: 0.44, kal: 6 - i * 2 }));
        });
        // Havaya fırlayıp yerden seken taş bloklar
        for (let i = 0; i < 24; i++) {
          const ang = Math.random() * 6.28;
          const rad = 18 + Math.random() * 75;
          const px = a + Math.cos(ang) * rad;
          const py = b + Math.sin(ang) * rad * 0.72;
          this.parcacikCikar({
            bicim: 'tas',
            x: px,
            y: py,
            vx: Math.cos(ang) * 42,
            vy: -115 - Math.random() * 95,
            ay: 480,
            yerY: py + 6,
            vAci: (Math.random() - 0.5) * 14,
            omur: 0.82,
            b: 5 + Math.random() * 4,
            b2: 4,
            renkler: RENK_PALET.tas,
            isiyan: false,
          });
        }
        this.isikEkle(a, b, 175, 0xf2be54, 1.05, 0.4);
        canlilar.forEach((c) => {
          c.ziplaVZ = -155;
          this.vurCanavar(c, 22, 'tas', 4, true);
        });
        this.cb.gunlukYaz('Zirve: DEPREM · Yer yarıldı, bütün düşmanlar savruldu!', 'warn');
      });
    }
  }

  private ertele(sn: number, is: () => void): void {
    this.zamanlayicilar.push({ kalan: sn, is });
  }

  private kahramanKonumla(): void {
    const adMap: Record<typeof this.khKip, string[]> = {
      dur: ['dur'],
      yuru: ['yuru1', 'yuru2', 'yuru3', 'yuru4', 'yuru5', 'yuru6', 'yuru7', 'yuru8'],
      savur: ['hazirlik1', 'hazirlik2', 'vurus1', 'vurus2', 'vurus3'],
      buyu: ['buyu1', 'buyu2'],
      siper: ['siper'],
    };
    const liste = adMap[this.khKip];
    const kareAd = liste[this.khKareIndex % liste.length];
    const idx = Math.max(0, this.noktalar.findIndex((n) => n.ad === kareAd));
    const f = this.noktalar[idx];

    this.khBeden.texture = this.bedenKareler[idx];
    this.khKol.texture = this.kolKareler[idx];

    this.khSirt.x = Math.round(f.sirt[0] - 28);
    this.khSirt.y = Math.round(f.sirt[1] - 4);
    this.khKafa.x = Math.round(f.kafa[0] - 14);
    this.khKafa.y = Math.round(f.kafa[1] - 24);
    this.khKalkan.x = Math.round(f.arkaEl[0] - 9);
    this.khKalkan.y = Math.round(f.arkaEl[1] - 14);

    const el = f.silahEli === 'arka' ? f.arkaEl : f.el;
    this.khSilah.x = el[0];
    this.khSilah.y = el[1];
    this.khSilah.rotation = (f.silah * Math.PI) / 180;

    const olcek = 0.88;
    const nefes = this.khKip === 'dur' ? 1 + Math.sin(this.zaman * 3.1) * 0.022 : 1;
    this.kahramanKat.x = this.khX + this.khAtilmaX;
    this.kahramanKat.y = this.khY + this.khAtilmaY - this.khZ;
    this.kahramanKat.pivot.set(40, 74);
    this.kahramanKat.scale.set(this.khYon * olcek, olcek * nefes);
    this.kahramanKat.zIndex = this.khY;

    const gOlcek = Math.max(0.45, 1 - this.khZ / 60);
    this.khGolge.x = this.khX + this.khAtilmaX * 0.6;
    this.khGolge.y = this.khY - 1;
    this.khGolge.scale.set(gOlcek);
    this.khGolge.zIndex = this.khY - 1;
  }

  private guncelle(dt: number): void {
    this.zaman += dt;
    this.fpsSayac++;
    this.fpsZaman += dt;
    if (this.fpsZaman >= 0.4) {
      this.cb.fpsGuncelle(Math.round(this.fpsSayac / this.fpsZaman));
      this.fpsSayac = 0;
      this.fpsZaman = 0;
    }

    for (let i = this.zamanlayicilar.length - 1; i >= 0; i--) {
      this.zamanlayicilar[i].kalan -= dt;
      if (this.zamanlayicilar[i].kalan <= 0) {
        const fn = this.zamanlayicilar.splice(i, 1)[0].is;
        fn();
      }
    }

    // Kahraman atılma sönümü + yürüme
    this.khAtilmaX *= Math.pow(0.002, dt);
    this.khAtilmaY *= Math.pow(0.002, dt);

    if (this.khYol.length > 0 || this.khAdimT < 1) {
      if (this.khAdimT >= 1 && this.khYol.length > 0) {
        const [ngx, ngy] = this.khYol.shift()!;
        this.khYon = ngx < this.khGx ? -1 : ngx > this.khGx ? 1 : this.khYon;
        this.khAdimBas = [this.khX, this.khY];
        this.khGx = ngx;
        this.khGy = ngy;
        this.khAdimHedef = [OX + ngx * T + 20, OY + ngy * T + 34];
        this.khAdimT = 0;
        ses.cal('adim', 1);
        for (let i = 0; i < 3; i++) {
          this.parcacikCikar({
            bicim: 'duman',
            x: this.khX + (Math.random() - 0.5) * 10,
            y: this.khY - 2,
            vx: -this.khYon * (10 + Math.random() * 14),
            vy: -12 - Math.random() * 10,
            omur: 0.34,
            b: 5,
            b2: 11,
            alfa: 0.45,
            renkler: RENK_PALET.toz,
            isiyan: false,
          });
        }
      }
      this.khAdimT = Math.min(1, this.khAdimT + dt / 0.165);
      this.khX = this.khAdimBas[0] + (this.khAdimHedef[0] - this.khAdimBas[0]) * this.khAdimT;
      this.khY = this.khAdimBas[1] + (this.khAdimHedef[1] - this.khAdimBas[1]) * this.khAdimT;
      if (this.khAdimT >= 1 && this.khYol.length === 0) {
        this.khKip = 'dur';
        this.khKareIndex = 0;
      }
    }

    this.khKareZaman += dt;
    if (this.khKip === 'yuru' && this.khKareZaman >= 0.065) {
      this.khKareZaman = 0;
      this.khKareIndex = (this.khKareIndex + 1) % 8;
    } else if (this.khKip === 'savur' && this.khKareZaman >= 0.065) {
      this.khKareZaman = 0;
      this.khKareIndex++;
      if (this.khKareIndex >= 5) { this.khKip = 'dur'; this.khKareIndex = 0; }
    } else if (this.khKip === 'buyu' && this.khKareZaman >= 0.16) {
      this.khKareZaman = 0;
      this.khKareIndex++;
      if (this.khKareIndex >= 2) { this.khKip = 'dur'; this.khKareIndex = 0; }
    } else if (this.khKip === 'siper' && this.khKareZaman >= 0.42) {
      this.khKip = 'dur';
      this.khKareIndex = 0;
    }
    this.kahramanKonumla();

    // Uçan mermiler (Ateş Topu)
    for (let i = this.mermiler.length - 1; i >= 0; i--) {
      const m = this.mermiler[i];
      m.yas += dt;
      const p = Math.min(1, m.yas / m.omur);
      const ease = p * p * (3 - 2 * p);
      m.x = m.basX + (m.hedefX - m.basX) * ease;
      m.y = m.basY + (m.hedefY - m.basY) * ease - Math.sin(p * Math.PI) * 18;
      if (m.isikIdx >= 0 && this.dinamikIsiklar[m.isikIdx]) {
        this.dinamikIsiklar[m.isikIdx].x = m.x;
        this.dinamikIsiklar[m.isikIdx].y = m.y;
      }
      for (let k = 0; k < 2; k++) {
        this.parcacikCikar({
          bicim: 'parilti',
          x: m.x + (Math.random() - 0.5) * 6,
          y: m.y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 28,
          vy: (Math.random() - 0.5) * 28,
          omur: 0.24,
          b: 14,
          b2: 2,
          renkler: RENK_PALET.ates,
        });
      }
      if (p >= 1) {
        this.mermiler.splice(i, 1);
        m.bitti();
      }
    }

    // Meşaleler + su parıltısı
    const mIdx = Math.floor(this.zaman * 9);
    this.mesaleler.forEach((m, i) => { m.texture = this.mesaleDokulari[(mIdx + i) % 3]; });
    if (Math.random() < 0.22) {
      for (const gx of [3, 5]) {
        this.parcacikCikar({
          bicim: 'kare',
          x: OX + gx * T + 20 + (Math.random() - 0.5) * 6,
          y: OY + T + 14,
          vx: (Math.random() - 0.5) * 10,
          vy: -22 - Math.random() * 14,
          omur: 0.5,
          b: 2.5,
          renkler: RENK_PALET.ates,
        });
      }
    }
    this.suKareler.forEach((g, idx) => {
      g.clear();
      const f = (this.zaman * 0.42 + idx * 0.27) % 1;
      g.rect(6 + (idx * 7) % 18, 8 + (idx * 13) % 20, 8 + f * 6, 1.5).fill({ color: 0x9fdcff, alpha: 0.35 * Math.sin(f * Math.PI) });
    });

    // Tehlike kareleri
    this.tehlikeCizim.clear();
    for (const c of this.canavarlar) {
      if (c.oldu || !c.isaretli || c.sersem > 0 || c.buz > 0) continue;
      const tx = OX + c.gx * T;
      const ty = OY + (c.gy + 1) * T;
      this.tehlikeCizim.rect(tx, ty, T, T).fill({ color: 0xff5c78, alpha: 0.22 + 0.07 * Math.sin(this.zaman * 5) });
      for (let d = -T; d < T; d += 8) {
        this.tehlikeCizim.moveTo(tx + Math.max(0, d), ty + Math.max(0, -d)).lineTo(tx + Math.min(T, d + T), ty + Math.min(T, T - d));
      }
      this.tehlikeCizim.stroke({ color: 0xff5c78, width: 1.5, alpha: 0.55 });
      this.tehlikeCizim.rect(tx + 1, ty + 1, T - 2, T - 2).stroke({ color: 0xff5c78, width: 1.5 });
      this.tehlikeCizim.rect(OX + c.gx * T + 1, OY + c.gy * T + 1, T - 2, T - 2).stroke({ color: 0xf2be54, width: 1.5, alpha: 0.72 });
    }

    // Canavarlar
    for (const c of this.canavarlar) {
      if (c.oldu) continue;
      c.x += (c.hedefX - c.x) * Math.min(1, dt * 12);
      c.y += (c.hedefY - c.y) * Math.min(1, dt * 12);
      if (c.ziplaVZ !== 0 || c.ziplaZ > 0) {
        c.ziplaZ = Math.max(0, c.ziplaZ - c.ziplaVZ * dt);
        c.ziplaVZ += 520 * dt;
        if (c.ziplaZ === 0 && c.ziplaVZ > 0) c.ziplaVZ = 0;
      }
      if (c.pozZaman > 0) {
        c.pozZaman -= dt;
        if (c.pozZaman <= 0) c.poz = c.isaretli && c.sersem <= 0 ? 3 : 0;
      } else if (!c.isaretli && c.buz <= 0 && c.sersem <= 0) {
        c.poz = Math.floor(this.zaman * 2.2 + c.faz) % 3 === 0 ? 1 : 0;
      }
      c.dx *= Math.pow(0.05, dt);
      c.dy *= Math.pow(0.05, dt);
      c.ex += (1 - c.ex) * Math.min(1, dt * 14);
      c.ey += (1 - c.ey) * Math.min(1, dt * 14);
      const nefes = c.buz > 0 ? 0 : Math.sin(this.zaman * 3.4 + c.faz) * 0.025;

      c.sprite.texture = this.goblinKareler[c.poz];
      c.sprite.x = c.x + c.dx;
      c.sprite.y = c.y + c.dy - c.ziplaZ;
      c.sprite.scale.set((c.x > this.khX ? -0.76 : 0.76) * c.ex * (1 - nefes), 0.76 * c.ey * (1 + nefes));
      c.sprite.zIndex = c.y;
      c.golge.x = c.x;
      c.golge.y = c.y - 2;
      c.golge.zIndex = c.y - 1;

      c.efektKat.clear();
      c.efektKat.zIndex = c.y + 3;

      if (c.beyaz > 0) {
        c.beyaz -= dt;
        c.sprite.tint = 0xffffff;
      } else if (c.buz > 0) {
        c.buz = Math.max(0, c.buz - dt);
        c.sprite.tint = 0x8ee2ff;
        // Buz prizması ve ayak dikitleri!
        c.efektKat
          .moveTo(c.x - 16, c.y - 2)
          .lineTo(c.x - 12, c.y - 34)
          .lineTo(c.x + 2, c.y - 42)
          .lineTo(c.x + 15, c.y - 30)
          .lineTo(c.x + 17, c.y - 2)
          .closePath()
          .fill({ color: 0x7ce8ff, alpha: 0.34 })
          .stroke({ color: 0xe8fcff, width: 1.5, alpha: 0.85 });
      } else if (c.zehir > 0) {
        c.zehir = Math.max(0, c.zehir - dt);
        c.sprite.tint = 0xa8e86b;
      } else {
        c.sprite.tint = 0xffffff;
      }

      if (c.sersem > 0) {
        c.sersem = Math.max(0, c.sersem - dt);
        for (let s = 0; s < 3; s++) {
          const ang = this.zaman * 5.2 + s * 2.094;
          const sx = c.x + Math.cos(ang) * 14;
          const sy = c.y - 44 + Math.sin(ang) * 4;
          c.efektKat.circle(sx, sy, 2.6).fill(0xffe278);
        }
      }

      if (c.yanma > 0) {
        c.yanma = Math.max(0, c.yanma - dt);
        if (Math.random() < 0.38) {
          this.parcacikCikar({
            bicim: 'parilti',
            x: c.x + (Math.random() - 0.5) * 18,
            y: c.y - 10 - Math.random() * 16,
            vy: -42,
            omur: 0.34,
            b: 9,
            b2: 2,
            renkler: RENK_PALET.ates,
          });
        }
      }
      if (c.carp > 0) {
        c.carp = Math.max(0, c.carp - dt);
        if (Math.random() < 0.25) {
          const a: [number, number] = [c.x + (Math.random() - 0.5) * 20, c.y - 8 - Math.random() * 24];
          const b: [number, number] = [c.x + (Math.random() - 0.5) * 20, c.y - 8 - Math.random() * 24];
          this.simsekler.push({ a, b, yas: 0, omur: 0.07, sonraki: 0.1, ana: kirikCizgi(a, b, 2, 6), dallar: [] });
        }
      }

      c.canCizim.clear();
      c.canCizim.zIndex = c.y + 2;
      c.canCizim.rect(c.x - 16, c.y + 2, 32, 4).fill(0x090b12);
      c.canCizim.rect(c.x - 16, c.y + 2, 32 * Math.max(0, c.can / c.enCokCan), 4).fill(0xd93854);
    }

    // Parçacık havuzu güncelleme
    for (const p of this.parcacikHavuzu) {
      if (!p.aktif) continue;
      p.yas += dt;
      if (p.yas >= p.omur) {
        p.aktif = false;
        p.sprite.visible = false;
        continue;
      }
      const f = p.yas / p.omur;
      p.vx *= Math.pow(p.sur, dt * 60);
      p.vy = p.vy * Math.pow(p.sur, dt * 60) + p.ay * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.aci += p.vAci * dt;
      if (p.yerY > 0 && p.y > p.yerY) {
        p.y = p.yerY;
        p.vy *= -0.42;
        p.vx *= 0.65;
      }
      const boy = Math.max(1, p.b + (p.b2 - p.b) * f);
      p.sprite.x = p.x;
      p.sprite.y = p.y;
      p.sprite.width = boy;
      p.sprite.height = boy;
      p.sprite.rotation = p.aci;
      p.sprite.tint = p.renkler[Math.min(p.renkler.length - 1, Math.floor(f * p.renkler.length))];
      p.sprite.alpha = p.alfa * (1 - f * f);
    }

    // Halkalar, koniler, yaylar, şimşekler ve ateş topu çekirdeği
    this.efektCizim.clear();
    for (const m of this.mermiler) {
      this.efektCizim.circle(m.x, m.y, 11).fill({ color: 0xff7b24, alpha: 0.75 });
      this.efektCizim.circle(m.x, m.y, 6).fill({ color: 0xfff8d6, alpha: 0.98 });
    }
    for (let i = this.halkalar.length - 1; i >= 0; i--) {
      const h = this.halkalar[i];
      h.yas += dt;
      if (h.yas >= h.omur) { this.halkalar.splice(i, 1); continue; }
      const f = h.yas / h.omur;
      const e = 1 - Math.pow(1 - f, 3);
      if (h.tur === 'halka') {
        this.efektCizim.ellipse(h.x, h.y, h.r * e, h.r * 0.76 * e).stroke({ color: h.renk, width: Math.max(0.8, h.kal * (1 - f)), alpha: 1 - f });
      } else if (h.tur === 'yay') {
        this.efektCizim.arc(h.x, h.y, h.r, h.aci - 1.05, h.aci + 1.05).stroke({ color: h.renk, width: Math.max(1, h.kal * (1 - f)), alpha: 1 - f });
      } else if (h.tur === 'koni') {
        const dist = 10 + h.r * e;
        const cx = h.x + Math.cos(h.aci) * dist;
        const cy = h.y + Math.sin(h.aci) * dist;
        this.efektCizim.arc(cx, cy, 18 + h.r * 0.35 * e, h.aci - 0.85, h.aci + 0.85).stroke({ color: h.renk, width: Math.max(1, h.kal * (1 - f)), alpha: 1 - f });
      }
    }
    for (let i = this.simsekler.length - 1; i >= 0; i--) {
      const s = this.simsekler[i];
      s.yas += dt;
      if (s.yas >= s.omur) { this.simsekler.splice(i, 1); continue; }
      if (s.yas >= s.sonraki) {
        s.ana = kirikCizgi(s.a, s.b, 4, 14);
        s.sonraki = s.yas + 0.055;
      }
      const katmanlar: [number, number, number][] = [[0x2b6bff, 7, 0.38], [0x78e4ff, 3.2, 0.85], [0xffffff, 1.4, 1]];
      for (const [renk, kal, alfa] of katmanlar) {
        this.efektCizim.moveTo(s.ana[0][0], s.ana[0][1]);
        for (let j = 1; j < s.ana.length; j++) this.efektCizim.lineTo(s.ana[j][0], s.ana[j][1]);
        this.efektCizim.stroke({ color: renk, width: kal, alpha: alfa * (1 - (s.yas / s.omur) * 0.5) });
      }
      for (const dal of s.dallar) {
        this.efektCizim.moveTo(dal[0][0], dal[0][1]);
        for (let j = 1; j < dal.length; j++) this.efektCizim.lineTo(dal[j][0], dal[j][1]);
        this.efektCizim.stroke({ color: 0x9cf4ff, width: 1.5, alpha: 0.75 * (1 - s.yas / s.omur) });
      }
    }

    // Uçan yazılar havuzu
    for (const y of this.yaziHavuzu) {
      if (!y.aktif) continue;
      y.yas += dt;
      if (y.yas >= y.omur) {
        y.aktif = false;
        y.metin.visible = false;
        continue;
      }
      const p = y.yas / y.omur;
      y.metin.y = y.y - 26 * (1 - Math.pow(1 - p, 3));
      y.metin.alpha = p > 0.62 ? (1 - p) / 0.38 : 1;
      y.metin.scale.set(p < 0.14 ? 0.72 + (p / 0.14) * 0.38 : 1);
    }

    // SIFIR BELLEK AYIRMALI ışık haritası güncellemesi!
    this.isikHaritasiGuncelle(dt);

    // Hafif, pürüzsüz darbe titreşimi
    this.sarsinti = Math.max(0, this.sarsinti - dt * 26);
    if (!this.hareketAzalt && this.sarsinti > 0.08) {
      this.dunya.x = Math.sin(this.zaman * 75) * this.sarsinti;
      this.dunya.y = Math.cos(this.zaman * 63) * this.sarsinti * 0.65;
    } else {
      this.dunya.x = 0;
      this.dunya.y = 0;
    }

    this.parlamaCizim.clear();
    if (this.ekranParla > 0 && !this.hareketAzalt) {
      this.ekranParla = Math.max(0, this.ekranParla - dt * 1.8);
      this.parlamaCizim.rect(0, 0, W, H).fill({ color: this.ekranParlaRenk, alpha: this.ekranParla * 0.45 });
    }
  }

  private isikHaritasiGuncelle(dt: number): void {
    const tit = 1 + 0.05 * Math.sin(this.zaman * 11) + 0.03 * Math.sin(this.zaman * 19.3);
    const sabitler: [number, number, number, number, number][] = [
      [OX + 3 * T + 20, OY + T + 24, 185, 0xff9a42, 0.9 * tit],
      [OX + 5 * T + 20, OY + T + 24, 185, 0xff9a42, 0.9 * (2 - tit)],
      [this.khX, this.khY - 18, 150, 0xa8a296, 0.78],
    ];

    let idx = 0;
    for (const [lx, ly, lr, lrenk, lguc] of sabitler) {
      const sp = this.isikHavuzu[idx++];
      sp.visible = true;
      sp.x = lx / 2;
      sp.y = ly / 2;
      sp.width = lr;
      sp.height = lr;
      sp.tint = lrenk;
      sp.alpha = Math.min(1, lguc);
    }

    for (const l of this.dinamikIsiklar) {
      if (!l.aktif) continue;
      l.yas += dt;
      if (l.yas >= l.omur) {
        l.aktif = false;
        continue;
      }
      if (idx >= this.isikHavuzu.length) continue;
      const sp = this.isikHavuzu[idx++];
      sp.visible = true;
      sp.x = l.x / 2;
      sp.y = l.y / 2;
      sp.width = l.r;
      sp.height = l.r;
      sp.tint = l.renk;
      sp.alpha = Math.min(1, l.guc * (1 - l.yas / l.omur));
    }

    for (let i = idx; i < this.isikHavuzu.length; i++) {
      this.isikHavuzu[i].visible = false;
    }

    this.app.renderer.render({ container: this.isikKat, target: this.isikDoku, clear: true });
  }
}
