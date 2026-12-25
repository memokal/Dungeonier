import type { CanavarOrnek, OyunDurumu, OyunOlayi } from './durum';
import { kareAl, yurulebilirMi } from './gorus';
import { VERI, katDengesi } from './veri';

export function itmeUygula(
  durum: OyunDurumu,
  hedef: CanavarOrnek,
  kaynakX: number,
  kaynakY: number,
  kareSayisi: number,
  olaylar: OyunOlayi[],
  hasarUygula: (c: CanavarOrnek, miktar: number, sebep: string) => void,
  ficiPatlat: (ficiId: number) => void
): boolean {
  const dx = Math.sign(hedef.x - kaynakX);
  const dy = Math.sign(hedef.y - kaynakY);
  if (dx === 0 && dy === 0) return false;

  const carpmaBirim = Math.max(1, Math.floor(katDengesi(durum.kat).hasar * VERI.denge.vurus.carpmaHasari));

  // Bosslar itilmez; yerine 1 kez çarpma hasarı alır (02-savas.md)
  if (hedef.bossMu) {
    olaylar.push({ tur: 'carpma', x: hedef.x, y: hedef.y, miktar: carpmaBirim, metin: `${hedef.ad} yerinden oynamadı, ${carpmaBirim} çarpma hasarı aldı!`, ton: 'warn' });
    hasarUygula(hedef, carpmaBirim, 'Çarpma');
    return true;
  }

  let carpti = false;
  for (let adim = 0; adim < kareSayisi; adim++) {
    const nx = hedef.x + dx;
    const ny = hedef.y + dy;
    const kalan = kareSayisi - adim;

    // Fıçıya çarparsa fıçı patlar!
    const fici = durum.ficilar.find((f) => !f.patladi && f.x === nx && f.y === ny);
    if (fici) {
      ficiPatlat(fici.id);
      carpti = true;
      break;
    }

    // Duvar veya sütun
    if (!yurulebilirMi(kareAl(durum.harita, nx, ny))) {
      const hasar = carpmaBirim * kalan;
      olaylar.push({ tur: 'carpma', x: hedef.x, y: hedef.y, miktar: hasar, metin: `${hedef.ad} duvara çarptı (${hasar} hasar)!`, ton: 'warn' });
      hasarUygula(hedef, hasar, 'Duvar çarpması');
      carpti = true;
      break;
    }

    // Başka canlıya çarpma (ikisi de hasar alır)
    const baska = durum.canavarlar.find((c) => c.can > 0 && c.id !== hedef.id && c.x === nx && c.y === ny);
    if (baska) {
      const hasar = carpmaBirim * kalan;
      olaylar.push({ tur: 'carpma', x: baska.x, y: baska.y, miktar: hasar, metin: `${hedef.ad} ile ${baska.ad} çarpıştı (${hasar} hasar)!`, ton: 'warn' });
      hasarUygula(hedef, hasar, 'Çarpışma');
      hasarUygula(baska, hasar, 'Çarpışma');
      carpti = true;
      break;
    }

    if (durum.oyuncu.x === nx && durum.oyuncu.y === ny) {
      carpti = true;
      break;
    }

    const eskiX = hedef.x;
    const eskiY = hedef.y;
    hedef.x = nx;
    hedef.y = ny;
    olaylar.push({ tur: 'itildi', x: eskiX, y: eskiY, hedefX: nx, hedefY: ny, metin: `${hedef.ad} itildi` });

    // Ok tuzağına itildiyse tetikle!
    if (kareAl(durum.harita, nx, ny) === 'tuzak_ok') {
      durum.harita.kareler[ny * durum.harita.genislik + nx] = 'tuzak_sokuk';
      const tuzakHasar = Math.max(1, Math.floor(katDengesi(durum.kat).hasar));
      olaylar.push({ tur: 'tuzak', x: nx, y: ny, miktar: tuzakHasar, metin: `${hedef.ad} ok tuzağına düştü (${tuzakHasar} hasar)!`, ton: 'good' });
      hasarUygula(hedef, tuzakHasar, 'Ok tuzağı');
    }
  }
  return carpti;
}
