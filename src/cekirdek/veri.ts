// Tüm oyun sayıları ve içerikleri doğrudan oyun/veri/*.json dosyalarından okunur.
import denge from '../../veri/denge.json';
import siniflar from '../../veri/siniflar.json';
import silahlar from '../../veri/silahlar.json';
import zirhlar from '../../veri/zirhlar.json';
import basliklar from '../../veri/basliklar.json';
import yanel from '../../veri/yanel.json';
import canavarlar from '../../veri/canavarlar.json';
import bosslar from '../../veri/bosslar.json';
import yetenekler from '../../veri/yetenekler.json';
import tuketim from '../../veri/tuketim.json';
import durumlar from '../../veri/durumlar.json';
import zeminler from '../../veri/zeminler.json';
import bolgeler from '../../veri/bolgeler.json';
import efsunlar from '../../veri/efsunlar.json';
import yadigarlar from '../../veri/yadigarlar.json';
import kokenler from '../../veri/kokenler.json';
import basarimlar from '../../veri/basarimlar.json';

export type NitelikAnahtar = 'KUV' | 'CEV' | 'ZIH';
export type ElementTur = 'fiziksel' | 'ates' | 'buz' | 'yildirim' | 'zehir' | 'golge' | 'isik';

export const VERI = {
  denge,
  siniflar,
  silahlar,
  zirhlar,
  basliklar,
  yanel,
  canavarlar,
  bosslar,
  yetenekler,
  tuketim,
  durumlar,
  zeminler,
  bolgeler,
  efsunlar,
  yadigarlar,
  kokenler,
  basarimlar,
} as const;

export type SinifVeri = (typeof siniflar)[number];
export type SilahAileVeri = (typeof silahlar)[number];
export type ZirhAileVeri = (typeof zirhlar)[number];
export type BaslikAileVeri = (typeof basliklar)[number];
export type YanelVeri = (typeof yanel)[number];
export type CanavarVeri = (typeof canavarlar)[number];
export type BossVeri = (typeof bosslar)[number];
export type YetenekVeri = (typeof yetenekler)[number];
export type TuketimVeri = (typeof tuketim)[number];
export type EfsunVeri = (typeof efsunlar)[number];
export type YadigarVeri = (typeof yadigarlar)[number];
export type KokenVeri = (typeof kokenler)[number];
export type BasarimVeri = (typeof basarimlar)[number];

export interface SilahKademeBilgi {
  aile: SilahAileVeri;
  kademe: SilahAileVeri['kademeler'][number];
}

export interface ZirhKademeBilgi {
  aile: ZirhAileVeri;
  kademe: ZirhAileVeri['kademeler'][number];
}

export interface BaslikKademeBilgi {
  aile: BaslikAileVeri;
  kademe: BaslikAileVeri['kademeler'][number];
}

export interface YanelBilgi {
  veri: YanelVeri;
  kademe: number;
}

const silahMap = new Map<string, SilahKademeBilgi>();
for (const aile of silahlar) {
  for (const kademe of aile.kademeler) {
    silahMap.set(kademe.id, { aile, kademe });
  }
}

const zirhMap = new Map<string, ZirhKademeBilgi>();
for (const aile of zirhlar) {
  for (const kademe of aile.kademeler) {
    zirhMap.set(kademe.id, { aile, kademe });
  }
}

const baslikMap = new Map<string, BaslikKademeBilgi>();
for (const aile of basliklar) {
  for (const kademe of aile.kademeler) {
    baslikMap.set(kademe.id, { aile, kademe });
  }
}

const yanelMap = new Map<string, YanelBilgi>();
for (const y of yanel) {
  if (y.kademeli && y.kademeIdleri) {
    y.kademeIdleri.forEach((id, idx) => yanelMap.set(id, { veri: y, kademe: idx + 1 }));
  } else {
    yanelMap.set(y.id, { veri: y, kademe: 1 });
  }
}

const tuketimMap = new Map<string, TuketimVeri>(tuketim.map((t) => [t.id, t]));
const sinifMap = new Map<string, SinifVeri>(siniflar.map((s) => [s.id, s]));
const canavarMap = new Map<string, CanavarVeri>(canavarlar.map((c) => [c.id, c]));
const bossMap = new Map<string, BossVeri>(bosslar.map((b) => [b.id, b]));
const yetenekMap = new Map<string, YetenekVeri>(yetenekler.map((y) => [y.id, y]));
const efsunMap = new Map<string, EfsunVeri>(efsunlar.map((e) => [e.id, e]));
const yadigarMap = new Map<string, YadigarVeri>(yadigarlar.map((y) => [y.id, y]));
const kokenMap = new Map<string, KokenVeri>(kokenler.map((k) => [k.id, k]));

export const silahBul = (id: string) => silahMap.get(id);
export const zirhBul = (id: string) => zirhMap.get(id);
export const baslikBul = (id: string) => baslikMap.get(id);
export const yanelBul = (id: string) => yanelMap.get(id);
export const tuketimBul = (id: string) => tuketimMap.get(id);
export const sinifBul = (id: string) => sinifMap.get(id);
export const canavarBul = (id: string) => canavarMap.get(id);
export const bossBul = (id: string) => bossMap.get(id);
export const yetenekBul = (id: string) => yetenekMap.get(id);
export const efsunBul = (id: string) => efsunMap.get(id);
export const yadigarBul = (id: string) => yadigarMap.get(id);
export const kokenBul = (id: string) => kokenMap.get(id);

export function katDengesi(kat: number) {
  const idx = Math.max(0, Math.min(denge.katlar.length - 1, kat - 1));
  return denge.katlar[idx];
}

export function nitelikGeregi(kademe: number, birKademeDusuk = false): number {
  const idx = Math.max(0, Math.min(denge.kademe.gerek.length - 1, kademe - 1 - (birKademeDusuk ? 1 : 0)));
  return denge.kademe.gerek[idx];
}
