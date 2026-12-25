import type { HaritaDurumu, KareTur } from './durum';

export function kareAl(h: HaritaDurumu, x: number, y: number): KareTur {
  if (x < 0 || y < 0 || x >= h.genislik || y >= h.yukseklik) return 'duvar';
  return h.kareler[y * h.genislik + x];
}

export function kareKoy(h: HaritaDurumu, x: number, y: number, tur: KareTur): void {
  if (x < 0 || y < 0 || x >= h.genislik || y >= h.yukseklik) return;
  h.kareler[y * h.genislik + x] = tur;
}

export function gorusuKapatirMi(tur: KareTur): boolean {
  return tur === 'duvar' || tur === 'kapi_kapali' || tur === 'sutun';
}

export function yurulebilirMi(tur: KareTur): boolean {
  // Duvar, sütun, tüccar tezgâhı ve simya kazanının üstüne çıkılamaz!
  return tur !== 'duvar' && tur !== 'sutun' && tur !== 'tuccar' && tur !== 'kazan';
}

export function cizgiAcikMi(h: HaritaDurumu, x0: number, y0: number, x1: number, y1: number): boolean {
  let x = x0;
  let y = y0;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  while (x !== x1 || y !== y1) {
    if ((x !== x0 || y !== y0) && gorusuKapatirMi(kareAl(h, x, y))) return false;
    const e2 = err * 2;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
  return true;
}

// Simetrik gölge dökümü (8 kare görüş yarıçapı)
export function gorusGuncelle(h: HaritaDurumu, ox: number, oy: number, yaricap: number): void {
  for (let i = 0; i < h.goruluyor.length; i++) {
    if (h.goruluyor[i] === 2) h.goruluyor[i] = 1;
  }
  const r2 = yaricap * yaricap;
  const x0 = Math.max(0, ox - yaricap);
  const x1 = Math.min(h.genislik - 1, ox + yaricap);
  const y0 = Math.max(0, oy - yaricap);
  const y1 = Math.min(h.yukseklik - 1, oy + yaricap);

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - ox;
      const dy = y - oy;
      if (dx * dx + dy * dy > r2 + 1) continue;
      if (cizgiAcikMi(h, ox, oy, x, y)) {
        h.goruluyor[y * h.genislik + x] = 2;
      }
    }
  }
}

export function gorunuyorMu(h: HaritaDurumu, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= h.genislik || y >= h.yukseklik) return false;
  return h.goruluyor[y * h.genislik + x] === 2;
}
