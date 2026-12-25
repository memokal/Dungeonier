// Deterministik tohumlu rastgelelik (Mulberry32) — 5 ayrı akış, JSON serileştirilebilir.
export type ZarAkis = 'harita' | 'esya' | 'canavar' | 'savas' | 'gorsel';

export interface ZarDurumu {
  harita: number;
  esya: number;
  canavar: number;
  savas: number;
  gorsel: number;
}

function karistir(tohum: number, tuz: number): number {
  let h = (tohum ^ tuz) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0 || 1;
}

export function zarOlustur(tohum: number): ZarDurumu {
  const t = (tohum >>> 0) || 1337;
  return {
    harita: karistir(t, 0x9e3779b9),
    esya: karistir(t, 0x7f4a7c15),
    canavar: karistir(t, 0x6c62272e),
    savas: karistir(t, 0x2545f491),
    gorsel: karistir(t, 0x94d049bb),
  };
}

export function sonrakiOndalik(zar: ZarDurumu, akis: ZarAkis): number {
  let s = (zar[akis] + 0x6d2b79f5) >>> 0;
  zar[akis] = s;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function zarTam(zar: ZarDurumu, akis: ZarAkis, enAz: number, enCok: number): number {
  if (enCok <= enAz) return enAz;
  return enAz + Math.floor(sonrakiOndalik(zar, akis) * (enCok - enAz + 1));
}

export function zarOlasilik(zar: ZarDurumu, akis: ZarAkis, yuzde: number): boolean {
  if (yuzde <= 0) return false;
  if (yuzde >= 100) return true;
  return sonrakiOndalik(zar, akis) * 100 < yuzde;
}

export function zarSec<T>(zar: ZarDurumu, akis: ZarAkis, liste: readonly T[]): T {
  return liste[Math.floor(sonrakiOndalik(zar, akis) * liste.length)];
}
