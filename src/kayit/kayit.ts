import type { OyunDurumu } from '../cekirdek/durum';

const ANAHTAR = 'dungeonier_kosu_v1';
const YEDEK = 'dungeonier_kosu_yedek_v1';

function saglama(metin: string): string {
  let h = 2166136261;
  for (let i = 0; i < metin.length; i++) {
    h ^= metin.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

interface KayitZarfi {
  surum: number;
  toplam: string;
  veri: string;
}

export function kosuKaydet(durum: OyunDurumu): void {
  try {
    const onceki = localStorage.getItem(ANAHTAR);
    if (onceki) localStorage.setItem(YEDEK, onceki);
    const veri = JSON.stringify(durum);
    const zarf: KayitZarfi = { surum: durum.surum, toplam: saglama(veri), veri };
    localStorage.setItem(ANAHTAR, JSON.stringify(zarf));
  } catch {
    // Depolama doluysa sessizce devam et
  }
}

function zarfOku(ham: string | null): OyunDurumu | null {
  if (!ham) return null;
  try {
    const z = JSON.parse(ham) as KayitZarfi;
    if (!z.veri || saglama(z.veri) !== z.toplam) return null;
    const d = JSON.parse(z.veri) as OyunDurumu;
    if (!d?.oyuncu || !d?.harita) return null;
    return d;
  } catch {
    return null;
  }
}

export function kosuYukle(): { durum: OyunDurumu | null; yedektenKurtarildi: boolean } {
  try {
    const ana = zarfOku(localStorage.getItem(ANAHTAR));
    if (ana) return { durum: ana, yedektenKurtarildi: false };
    const yed = zarfOku(localStorage.getItem(YEDEK));
    if (yed) return { durum: yed, yedektenKurtarildi: true };
    return { durum: null, yedektenKurtarildi: false };
  } catch {
    return { durum: null, yedektenKurtarildi: false };
  }
}

export function kosuSil(): void {
  try {
    localStorage.removeItem(ANAHTAR);
    localStorage.removeItem(YEDEK);
  } catch {
    // yoksay
  }
}

export interface KosuKaydi {
  tarih: string;
  sinifAd: string;
  kokenAd: string;
  kat: number;
  puan: number;
  sonuc: 'zafer' | 'oldu';
  tur: number;
}

export interface ProfilVerisi {
  basarimlar: string[];
  gecmis: KosuKaydi[];
}

const PROFIL_ANAHTAR = 'dungeonier_profil_v1';

export function profilYukle(): ProfilVerisi {
  try {
    const ham = localStorage.getItem(PROFIL_ANAHTAR);
    if (!ham) return { basarimlar: [], gecmis: [] };
    const p = JSON.parse(ham) as ProfilVerisi;
    return { basarimlar: p.basarimlar ?? [], gecmis: p.gecmis ?? [] };
  } catch {
    return { basarimlar: [], gecmis: [] };
  }
}

export function profilKaydet(p: ProfilVerisi): void {
  try {
    localStorage.setItem(PROFIL_ANAHTAR, JSON.stringify(p));
  } catch {
    // yoksay
  }
}

export function basarimAc(id: string): boolean {
  const p = profilYukle();
  if (p.basarimlar.includes(id)) return false;
  p.basarimlar.push(id);
  profilKaydet(p);
  return true;
}

export function kosuGecmiseEkle(kayit: KosuKaydi): void {
  const p = profilYukle();
  p.gecmis.unshift(kayit);
  p.gecmis = p.gecmis.slice(0, 12);
  profilKaydet(p);
}
