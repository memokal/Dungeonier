import type { HaritaDurumu, OyunDurumu } from './durum';
import { kareAl, yurulebilirMi } from './gorus';

const YONLER: [number, number][] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
  [1, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
];

export function mesafeChebyshev(x0: number, y0: number, x1: number, y1: number): number {
  return Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
}

export function mesafeManhattan(x0: number, y0: number, x1: number, y1: number): number {
  return Math.abs(x1 - x0) + Math.abs(y1 - y0);
}

// A* yol bulma (kendi konumunu hariç tutar, hedefe giden adımları döner)
export function yolBul(
  h: HaritaDurumu,
  basX: number,
  basY: number,
  hedefX: number,
  hedefY: number,
  engelMi?: (x: number, y: number) => boolean,
  tehlikeMaliyeti = 4
): [number, number][] {
  if (basX === hedefX && basY === hedefY) return [];
  const W = h.genislik;
  const H = h.yukseklik;
  const key = (x: number, y: number) => y * W + x;
  const hedefKey = key(hedefX, hedefY);

  const gScore = new Map<number, number>([[key(basX, basY), 0]]);
  const cameFrom = new Map<number, number>();
  const acik: [number, number, number][] = [[mesafeChebyshev(basX, basY, hedefX, hedefY), basX, basY]];
  const kapali = new Set<number>();

  while (acik.length > 0) {
    let enIyi = 0;
    for (let i = 1; i < acik.length; i++) if (acik[i][0] < acik[enIyi][0]) enIyi = i;
    const [, cx, cy] = acik.splice(enIyi, 1)[0];
    const ck = key(cx, cy);
    if (ck === hedefKey) {
      const yol: [number, number][] = [];
      let cur = ck;
      while (cameFrom.has(cur)) {
        yol.push([cur % W, Math.floor(cur / W)]);
        cur = cameFrom.get(cur)!;
      }
      return yol.reverse();
    }
    if (kapali.has(ck)) continue;
    kapali.add(ck);
    const cg = gScore.get(ck) ?? 0;

    for (const [dx, dy] of YONLER) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const nk = key(nx, ny);
      if (kapali.has(nk)) continue;
      const kTur = kareAl(h, nx, ny);
      if (!yurulebilirMi(kTur)) continue;
      if (nk !== hedefKey && engelMi?.(nx, ny)) continue;
      // Çapraz geçişte köşeden kesmeyi önle
      if (dx !== 0 && dy !== 0) {
        if (!yurulebilirMi(kareAl(h, cx + dx, cy)) || !yurulebilirMi(kareAl(h, cx, cy + dy))) continue;
      }
      const ekMaliyet = kTur === 'tuzak_ok' ? tehlikeMaliyeti : 1;
      const ng = cg + ekMaliyet;
      if (ng < (gScore.get(nk) ?? Infinity)) {
        gScore.set(nk, ng);
        cameFrom.set(nk, ck);
        acik.push([ng + mesafeChebyshev(nx, ny, hedefX, hedefY), nx, ny]);
      }
    }
  }
  return [];
}

// Keşfet: önce görünen yer eşyasına, sonra en yakın bilinmeyen kareye, hepsi bittiyse merdivene yol bulur
export function kesfetHedefiBul(durum: OyunDurumu): { hedef: [number, number]; merdivenMi: boolean } | null {
  const { harita: h, oyuncu: o, yerEsyalari } = durum;
  const W = h.genislik;
  const key = (x: number, y: number) => y * W + x;
  const ziyaret = new Set<number>([key(o.x, o.y)]);
  const kuyruk: [number, number][] = [[o.x, o.y]];

  // 1) Görülüp alınmamış eşya var mı?
  const esyaSet = new Set(yerEsyalari.filter((e) => h.goruluyor[key(e.x, e.y)] > 0).map((e) => key(e.x, e.y)));
  let ilkBilinmeyen: [number, number] | null = null;

  while (kuyruk.length > 0) {
    const [cx, cy] = kuyruk.shift()!;
    const ck = key(cx, cy);
    if (esyaSet.has(ck) && (cx !== o.x || cy !== o.y)) {
      return { hedef: [cx, cy], merdivenMi: false };
    }
    for (const [dx, dy] of YONLER) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= h.yukseklik) continue;
      const nk = key(nx, ny);
      if (ziyaret.has(nk)) continue;
      const kTur = kareAl(h, nx, ny);
      if (!yurulebilirMi(kTur)) continue;
      if (kTur === 'tuzak_ok') continue;
      if (durum.ficilar.some((f) => !f.patladi && f.x === nx && f.y === ny)) continue;
      if (durum.zeminEfektleri?.some((z) => z.x === nx && z.y === ny && (z.tur === 'zehir' || z.tur === 'alev'))) continue;
      if (h.goruluyor[nk] === 0) {
        if (!ilkBilinmeyen) ilkBilinmeyen = [cx, cy];
        continue;
      }
      ziyaret.add(nk);
      kuyruk.push([nx, ny]);
    }
  }

  if (ilkBilinmeyen && (ilkBilinmeyen[0] !== o.x || ilkBilinmeyen[1] !== o.y)) {
    return { hedef: ilkBilinmeyen, merdivenMi: false };
  }
  if (h.goruluyor[key(h.merdivenX, h.merdivenY)] > 0 && (h.merdivenX !== o.x || h.merdivenY !== o.y)) {
    return { hedef: [h.merdivenX, h.merdivenY], merdivenMi: true };
  }
  return null;
}
