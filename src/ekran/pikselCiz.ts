// Eksik Nano Banana görselleri gelene kadar her eşya, başlık ve canavara özgü 1px dış çizgili piksel sanatı üretir.
// Böylece "Sargı" bıçak gibi görünmez, takılan her başlık karakterin başında görünür ve düşmanlar net ayrılır.

function tuvalYap(w: number, h: number, ciz: (p: (x: number, y: number, w: number, h: number, c: string) => void) => void): string {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d')!;
  const p = (x: number, y: number, rw: number, rh: number, c: string) => {
    g.fillStyle = c;
    g.fillRect(x, y, rw, rh);
  };
  ciz(p);
  return cv.toDataURL('image/png');
}

const ONBELLEK: Record<string, string> = {};
function al(ad: string, yap: () => string): string {
  return (ONBELLEK[ad] ??= yap());
}

const S = '#141118'; // 1px koyu piksel dış çizgi

export type ZirhGorunumTur = 'agir' | 'orta' | 'hafif' | 'cuppe' | 'yok';

// 22 karelik zırh/kol spritesheet'ini seçilen zırh ailesine göre piksel-piksel yeniden renklendirir.
// Böylece Bez Tunik / Zincir / Demir Plaka / Cüppe / Zırhsız takılınca kahramanın üstünde anında görünür!
export function zirhKatmanUret(kaynak: HTMLImageElement, tur: ZirhGorunumTur): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = kaynak.width;
  cv.height = kaynak.height;
  const g = cv.getContext('2d')!;
  g.drawImage(kaynak, 0, 0);
  if (tur === 'agir') return cv;

  const img = g.getImageData(0, 0, cv.width, cv.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a < 20) continue;
    const r = d[i], gr = d[i + 1], b = d[i + 2];
    // Koyu piksel dış çizgisini koru
    if (r < 34 && gr < 34 && b < 34) continue;
    const lum = r * 0.3 + gr * 0.59 + b * 0.11;
    const sat = Math.max(r, gr, b) - Math.min(r, gr, b);
    // Zırhın çelik/gri/gümüş ve parlak bölgelerini yeni palete çevir
    if (sat < 55) {
      if (tur === 'hafif') {
        // Orman yeşili & avcı derisi
        d[i] = Math.min(255, Math.round(lum * 0.52 + 12));
        d[i + 1] = Math.min(255, Math.round(lum * 0.96 + 10));
        d[i + 2] = Math.min(255, Math.round(lum * 0.62));
      } else if (tur === 'orta') {
        // Sıcak bronz & pirinç zincir zırh
        d[i] = Math.min(255, Math.round(lum * 1.18 + 14));
        d[i + 1] = Math.min(255, Math.round(lum * 0.88 + 6));
        d[i + 2] = Math.min(255, Math.round(lum * 0.52));
      } else if (tur === 'cuppe') {
        // Derin büyücü çivit mavisi / mor cüppe
        d[i] = Math.min(255, Math.round(lum * 0.52 + 14));
        d[i + 1] = Math.min(255, Math.round(lum * 0.62 + 8));
        d[i + 2] = Math.min(255, Math.round(lum * 1.32 + 24));
      } else {
        // Zırhsız: sade koyu keten tunik
        d[i] = Math.min(255, Math.round(lum * 0.72 + 16));
        d[i + 1] = Math.min(255, Math.round(lum * 0.58 + 10));
        d[i + 2] = Math.min(255, Math.round(lum * 0.44 + 6));
      }
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}

// 1) SİLAH & ÖZEL TÜKETİM SİMGELERİ (32x32)
export function pikselSilah(veriId: string): string | null {
  if (veriId === 'duman_topu') {
    return al('duman_topu', () =>
      tuvalYap(32, 32, (p) => {
        p(9, 10, 14, 15, S);
        p(10, 11, 12, 13, '#4c5468');
        p(12, 12, 5, 5, '#8c99b5');
        p(14, 6, 4, 5, S);
        p(15, 7, 2, 3, '#c89b52');
        p(17, 4, 3, 3, '#ff9d3b');
      })
    );
  }
  if (veriId === 'ag') {
    return al('ag', () =>
      tuvalYap(32, 32, (p) => {
        p(6, 7, 20, 18, S);
        p(7, 8, 18, 16, '#8f744c');
        for (let x = 9; x <= 21; x += 4) p(x, 8, 2, 16, '#d4bc8c');
        for (let y = 10; y <= 20; y += 4) p(7, y, 18, 2, '#d4bc8c');
        p(7, 8, 2, 2, '#4a3720');
        p(23, 8, 2, 2, '#4a3720');
        p(7, 22, 2, 2, '#4a3720');
        p(23, 22, 2, 2, '#4a3720');
      })
    );
  }
  if (veriId.startsWith('pence')) {
    // Sargı (el sargısı / pençe bandajı) — asla bıçak gibi görünmez!
    return al('pence', () =>
      tuvalYap(32, 32, (p) => {
        // Koyu dış çerçeve
        p(7, 10, 18, 14, S);
        p(9, 7, 14, 4, S);
        p(10, 23, 12, 3, S);
        // Kumaş sargı katmanları
        p(8, 11, 16, 12, '#d9cdb8');
        p(10, 8, 12, 3, '#efe6d5');
        p(9, 13, 14, 2, '#9e907a');
        p(9, 17, 14, 2, '#9e907a');
        p(11, 21, 10, 2, '#b8a990');
        // Boğum / pençe kayışları + sarkan bağcık
        p(10, 9, 3, 2, '#7a342c');
        p(15, 9, 3, 2, '#7a342c');
        p(20, 9, 3, 2, '#7a342c');
        p(23, 18, 4, 8, S);
        p(24, 19, 2, 6, '#d9cdb8');
        p(24, 23, 2, 2, '#9e907a');
      })
    );
  }
  if (veriId.startsWith('balta')) {
    // Oduncu / Savaş Baltası
    return al('balta', () =>
      tuvalYap(32, 32, (p) => {
        for (let i = 0; i < 19; i++) {
          p(5 + i, 24 - i, 4, 4, S);
          p(6 + i, 25 - i, 2, 2, i < 5 ? '#59341c' : '#8f5932');
        }
        p(15, 5, 11, 13, S);
        p(16, 6, 9, 11, '#8c99ad');
        p(21, 6, 4, 11, '#d9e4f5');
        p(23, 7, 2, 9, '#ffffff');
        p(16, 13, 5, 4, '#596478');
      })
    );
  }
  if (veriId.startsWith('mizrak')) {
    // Sivri Sopa / Mızrak
    return al('mizrak', () =>
      tuvalYap(32, 32, (p) => {
        for (let i = 0; i < 20; i++) {
          p(4 + i, 25 - i, 3, 3, S);
          p(5 + i, 26 - i, 1, 1, '#9c6838');
        }
        p(20, 3, 9, 9, S);
        p(22, 4, 6, 6, '#aebbd0');
        p(24, 4, 4, 4, '#eef5ff');
        p(19, 10, 3, 3, '#c8483d');
      })
    );
  }
  // 2–5. Bölge canavar & boss arketipleri (her biyom net ayrılır)
  if (veriId === 'iskelet_e' || veriId === 'iskelet_okcu' || veriId === 'hortlak' || veriId === 'mezar_bekcisi' || veriId === 'kript_rahibi') {
    return al('can_iskelet', () =>
      tuvalYap(32, 32, (p) => {
        p(10, 4, 12, 10, S);
        p(11, 5, 10, 8, '#e8e2d5');
        p(13, 8, 2, 2, '#1b1024');
        p(18, 8, 2, 2, '#1b1024');
        p(11, 14, 10, 12, S);
        p(12, 15, 8, 10, '#cfc7b8');
        p(13, 17, 6, 2, '#3a2d45');
        p(13, 21, 6, 2, '#3a2d45');
        p(8, 15, 3, 9, S);
        p(21, 15, 3, 9, S);
        p(12, 26, 3, 4, '#cfc7b8');
        p(17, 26, 3, 4, '#cfc7b8');
      })
    );
  }
  if (veriId === 'orumcek' || veriId === 'zehir_kurbaga' || veriId === 'sazan_adam' || veriId === 'suluk' || veriId === 'mantar_adam' || veriId === 'batak_cadisi') {
    return al('can_batak', () =>
      tuvalYap(32, 32, (p) => {
        p(6, 11, 20, 13, S);
        p(7, 12, 18, 11, '#396e42');
        p(9, 13, 14, 5, '#64ab5c');
        p(10, 15, 3, 3, '#ffdf4d');
        p(19, 15, 3, 3, '#ffdf4d');
        p(11, 16, 1, 1, '#101410');
        p(20, 16, 1, 1, '#101410');
        p(4, 22, 6, 4, S);
        p(22, 22, 6, 4, S);
      })
    );
  }
  if (veriId === 'cuce_muhafiz' || veriId === 'cuce_tufekci' || veriId === 'otomat' || veriId === 'demirci' || veriId === 'bombaci' || veriId === 'kor_koopegi') {
    return al('can_dokum', () =>
      tuvalYap(32, 32, (p) => {
        p(7, 6, 18, 22, S);
        p(8, 7, 16, 20, '#80644c');
        p(9, 8, 14, 8, '#c2925b');
        p(11, 11, 3, 2, '#ff7b24');
        p(18, 11, 3, 2, '#ff7b24');
        p(8, 18, 16, 3, '#d4ae62');
        p(24, 10, 4, 14, S);
        p(25, 11, 2, 12, '#aebbd0');
      })
    );
  }
  if (veriId === 'yeti' || veriId === 'buz_kurdu' || veriId === 'buz_buyucusu' || veriId === 'kristal' || veriId === 'buz_hayaleti' || veriId === 'gol_yilani') {
    return al('can_buz', () =>
      tuvalYap(32, 32, (p) => {
        p(7, 6, 18, 22, S);
        p(8, 7, 16, 20, '#6aaed6');
        p(10, 8, 12, 9, '#c7f2ff');
        p(12, 12, 2, 2, '#153a6e');
        p(18, 12, 2, 2, '#153a6e');
        p(10, 20, 12, 4, '#3d74a6');
      })
    );
  }
  if (veriId === 'iblis_savasci' || veriId === 'kor_seytan' || veriId === 'ates_ruhu' || veriId === 'lav_yengeci' || veriId === 'kul_buyucu' || veriId === 'patlayan_kafa') {
    return al('can_kor', () =>
      tuvalYap(32, 32, (p) => {
        p(8, 7, 16, 21, S);
        p(9, 8, 14, 19, '#a62828');
        p(10, 9, 12, 8, '#e8532e');
        p(6, 4, 4, 5, '#ffd470');
        p(22, 4, 4, 5, '#ffd470');
        p(12, 12, 2, 2, '#fff5b8');
        p(18, 12, 2, 2, '#fff5b8');
      })
    );
  }
  if (veriId === 'bosluk_sovalye' || veriId === 'goz' || veriId === 'yansima' || veriId === 'bosluk_suru' || veriId === 'kahin' || veriId === 'ezici' || veriId === 'golge_ruh') {
    return al('can_bosluk', () =>
      tuvalYap(32, 32, (p) => {
        p(8, 6, 16, 22, S);
        p(9, 7, 14, 20, '#32204d');
        p(11, 9, 10, 9, '#623a9c');
        p(12, 12, 3, 2, '#d88cff');
        p(17, 12, 3, 2, '#d88cff');
        p(10, 20, 12, 2, '#9d62e8');
      })
    );
  }
  if (veriId === 'anac' || veriId === 'kral_iskelet' || veriId === 'ocak_ustasi' || veriId === 'ayaz_ejder' || veriId === 'kor_lordu' || veriId === 'bosluk_efendisi') {
    const anaRenk =
      veriId === 'anac' ? '#3d8f44' :
      veriId === 'kral_iskelet' ? '#c9c0b0' :
      veriId === 'ocak_ustasi' ? '#b86832' :
      veriId === 'ayaz_ejder' ? '#5cbce8' :
      veriId === 'kor_lordu' ? '#d93829' : '#6c38b8';
    const gozRenk = veriId === 'ayaz_ejder' ? '#ffffff' : veriId === 'bosluk_efendisi' ? '#6be4ff' : '#ffdf4d';
    return al(`boss_${veriId}`, () =>
      tuvalYap(48, 48, (p) => {
        p(8, 12, 32, 30, S);
        p(9, 13, 30, 28, anaRenk);
        p(12, 15, 24, 12, '#ffffff33');
        p(12, 4, 24, 11, S);
        p(13, 5, 22, 9, anaRenk);
        p(14, 3, 4, 4, '#f2be54');
        p(22, 2, 4, 5, '#f2be54');
        p(30, 3, 4, 4, '#f2be54');
        p(17, 9, 4, 3, gozRenk);
        p(27, 9, 4, 3, gozRenk);
        p(10, 28, 28, 4, '#f2be54');
      })
    );
  }
  return null;
}

// 2) BAŞLIKLAR — HEM ÇANTA SİMGESİ HEM KARAKTERİN BAŞINA TAKILAN GİYİLİ HALİ (32x32)
export function pikselBaslik(veriId: string): string {
  if (veriId.startsWith('hbaslik')) {
    // Hafif Başlık (Bez Kep / Deri Başlık)
    return al('bas_hbaslik', () =>
      tuvalYap(32, 32, (p) => {
        p(6, 12, 20, 12, S);
        p(9, 8, 15, 5, S);
        p(7, 13, 18, 9, '#4c7a69');
        p(10, 9, 13, 5, '#6da890');
        p(7, 19, 19, 3, '#2c473e');
        p(22, 17, 5, 4, S);
        p(22, 18, 4, 2, '#6da890');
      })
    );
  }
  if (veriId.startsWith('migfer')) {
    // Miğfer (Dolgulu Kep / Bronz Miğfer)
    return al('bas_migfer', () =>
      tuvalYap(32, 32, (p) => {
        p(6, 10, 20, 14, S);
        p(9, 6, 14, 5, S);
        p(7, 11, 18, 11, '#8c99ad');
        p(10, 7, 12, 5, '#ced8e8');
        p(7, 19, 18, 3, '#c99b44');
        p(15, 6, 3, 16, '#d9ae4e');
      })
    );
  }
  if (veriId.startsWith('kask')) {
    // Kapalı Miğfer (Kova Miğfer / Şövalye Miğferi — tam yüzü kapatır)
    return al('bas_kask', () =>
      tuvalYap(32, 32, (p) => {
        p(6, 6, 20, 22, S);
        p(7, 7, 18, 20, '#8592a6');
        p(8, 7, 15, 6, '#d8e2f0');
        p(14, 4, 5, 4, '#c8483d');
        // Göz yarığı & nefes delikleri
        p(11, 14, 13, 3, '#10131c');
        p(15, 19, 2, 5, '#10131c');
        p(19, 19, 2, 5, '#10131c');
        p(7, 24, 18, 3, '#cfa450');
      })
    );
  }
  // Büyücü Şapkası (Sivri Şapka)
  return al('bas_sapka', () =>
    tuvalYap(32, 32, (p) => {
      p(3, 20, 26, 5, S);
      p(4, 21, 24, 3, '#3c4d8a');
      p(8, 12, 15, 9, S);
      p(9, 13, 13, 7, '#4c62ad');
      p(11, 5, 9, 8, S);
      p(12, 6, 7, 7, '#647fd1');
      p(14, 3, 5, 4, '#647fd1');
      p(8, 19, 16, 2, '#f2be54');
    })
  );
}

// 3) ESKİ MAHZEN EKSİK CANAVAR GÖRSELLERİ (Yarasa, Balçık, Balyoz Bossu)
export function pikselCanavar(veriId: string): string | null {
  if (veriId === 'sis_yarasa') {
    return al('can_yarasa', () =>
      tuvalYap(32, 32, (p) => {
        // Kanatlar
        p(2, 9, 10, 11, S);
        p(20, 9, 10, 11, S);
        p(3, 10, 9, 8, '#5a3a7a');
        p(20, 10, 9, 8, '#5a3a7a');
        p(4, 11, 6, 4, '#8c62b5');
        p(22, 11, 6, 4, '#8c62b5');
        // Gövde & kırmızı gözler
        p(11, 10, 10, 13, S);
        p(12, 11, 8, 11, '#3d2854');
        p(12, 8, 3, 4, S);
        p(17, 8, 3, 4, S);
        p(13, 14, 2, 2, '#ff5c78');
        p(17, 14, 2, 2, '#ff5c78');
        p(14, 18, 1, 2, '#ffffff');
        p(17, 18, 1, 2, '#ffffff');
      })
    );
  }
  if (veriId === 'balcik') {
    return al('can_balcik', () =>
      tuvalYap(32, 32, (p) => {
        p(5, 14, 22, 14, S);
        p(8, 10, 16, 6, S);
        p(6, 15, 20, 12, '#4ba83b');
        p(9, 11, 14, 5, '#7de05a');
        p(10, 12, 5, 3, '#d6ffad');
        p(11, 18, 3, 3, '#101c0d');
        p(19, 18, 3, 3, '#101c0d');
        p(12, 18, 1, 1, '#ffffff');
        p(20, 18, 1, 1, '#ffffff');
      })
    );
  }
  if (veriId === 'balyoz') {
    // Mahzen Kralı Balyoz — dev boynuzlu şövalye-dev ve fıçı balyozu!
    return al('can_balyoz', () =>
      tuvalYap(48, 48, (p) => {
        // Gövde ve paslı plaka zırh
        p(10, 14, 24, 28, S);
        p(11, 15, 22, 26, '#6e4032');
        p(13, 16, 18, 12, '#9c5a44');
        p(12, 28, 20, 4, '#d4ae62'); // kemer
        // Boynuzlu taç-miğfer
        p(13, 5, 18, 11, S);
        p(14, 6, 16, 9, '#7a8499');
        p(7, 4, 7, 5, S);
        p(8, 5, 5, 3, '#f2dfb3');
        p(30, 4, 7, 5, S);
        p(31, 5, 5, 3, '#f2dfb3');
        p(16, 10, 4, 2, '#ff5c78'); // parlayan gözler
        p(24, 10, 4, 2, '#ff5c78');
        // Dev fıçı balyozu (sağ el)
        p(32, 14, 5, 22, S);
        p(33, 15, 3, 20, '#8c5a32');
        p(28, 4, 17, 13, S);
        p(29, 5, 15, 11, '#8f5228');
        p(29, 7, 15, 2, '#596478');
        p(29, 12, 15, 2, '#596478');
        p(35, 8, 4, 4, '#ff6b24'); // alev mührü
      })
    );
  }
  // 2–5. Bölge canavar & boss arketipleri (her biyom net ayrılır)
  if (veriId === 'iskelet_e' || veriId === 'iskelet_okcu' || veriId === 'hortlak' || veriId === 'mezar_bekcisi' || veriId === 'kript_rahibi') {
    return al('can_iskelet', () =>
      tuvalYap(32, 32, (p) => {
        p(10, 4, 12, 10, S);
        p(11, 5, 10, 8, '#e8e2d5');
        p(13, 8, 2, 2, '#1b1024');
        p(18, 8, 2, 2, '#1b1024');
        p(11, 14, 10, 12, S);
        p(12, 15, 8, 10, '#cfc7b8');
        p(13, 17, 6, 2, '#3a2d45');
        p(13, 21, 6, 2, '#3a2d45');
        p(8, 15, 3, 9, S);
        p(21, 15, 3, 9, S);
        p(12, 26, 3, 4, '#cfc7b8');
        p(17, 26, 3, 4, '#cfc7b8');
      })
    );
  }
  if (veriId === 'orumcek' || veriId === 'zehir_kurbaga' || veriId === 'sazan_adam' || veriId === 'suluk' || veriId === 'mantar_adam' || veriId === 'batak_cadisi') {
    return al('can_batak', () =>
      tuvalYap(32, 32, (p) => {
        p(6, 11, 20, 13, S);
        p(7, 12, 18, 11, '#396e42');
        p(9, 13, 14, 5, '#64ab5c');
        p(10, 15, 3, 3, '#ffdf4d');
        p(19, 15, 3, 3, '#ffdf4d');
        p(11, 16, 1, 1, '#101410');
        p(20, 16, 1, 1, '#101410');
        p(4, 22, 6, 4, S);
        p(22, 22, 6, 4, S);
      })
    );
  }
  if (veriId === 'cuce_muhafiz' || veriId === 'cuce_tufekci' || veriId === 'otomat' || veriId === 'demirci' || veriId === 'bombaci' || veriId === 'kor_koopegi') {
    return al('can_dokum', () =>
      tuvalYap(32, 32, (p) => {
        p(7, 6, 18, 22, S);
        p(8, 7, 16, 20, '#80644c');
        p(9, 8, 14, 8, '#c2925b');
        p(11, 11, 3, 2, '#ff7b24');
        p(18, 11, 3, 2, '#ff7b24');
        p(8, 18, 16, 3, '#d4ae62');
        p(24, 10, 4, 14, S);
        p(25, 11, 2, 12, '#aebbd0');
      })
    );
  }
  if (veriId === 'yeti' || veriId === 'buz_kurdu' || veriId === 'buz_buyucusu' || veriId === 'kristal' || veriId === 'buz_hayaleti' || veriId === 'gol_yilani') {
    return al('can_buz', () =>
      tuvalYap(32, 32, (p) => {
        p(7, 6, 18, 22, S);
        p(8, 7, 16, 20, '#6aaed6');
        p(10, 8, 12, 9, '#c7f2ff');
        p(12, 12, 2, 2, '#153a6e');
        p(18, 12, 2, 2, '#153a6e');
        p(10, 20, 12, 4, '#3d74a6');
      })
    );
  }
  if (veriId === 'iblis_savasci' || veriId === 'kor_seytan' || veriId === 'ates_ruhu' || veriId === 'lav_yengeci' || veriId === 'kul_buyucu' || veriId === 'patlayan_kafa') {
    return al('can_kor', () =>
      tuvalYap(32, 32, (p) => {
        p(8, 7, 16, 21, S);
        p(9, 8, 14, 19, '#a62828');
        p(10, 9, 12, 8, '#e8532e');
        p(6, 4, 4, 5, '#ffd470');
        p(22, 4, 4, 5, '#ffd470');
        p(12, 12, 2, 2, '#fff5b8');
        p(18, 12, 2, 2, '#fff5b8');
      })
    );
  }
  if (veriId === 'bosluk_sovalye' || veriId === 'goz' || veriId === 'yansima' || veriId === 'bosluk_suru' || veriId === 'kahin' || veriId === 'ezici' || veriId === 'golge_ruh') {
    return al('can_bosluk', () =>
      tuvalYap(32, 32, (p) => {
        p(8, 6, 16, 22, S);
        p(9, 7, 14, 20, '#32204d');
        p(11, 9, 10, 9, '#623a9c');
        p(12, 12, 3, 2, '#d88cff');
        p(17, 12, 3, 2, '#d88cff');
        p(10, 20, 12, 2, '#9d62e8');
      })
    );
  }
  if (veriId === 'anac' || veriId === 'kral_iskelet' || veriId === 'ocak_ustasi' || veriId === 'ayaz_ejder' || veriId === 'kor_lordu' || veriId === 'bosluk_efendisi') {
    const anaRenk =
      veriId === 'anac' ? '#3d8f44' :
      veriId === 'kral_iskelet' ? '#c9c0b0' :
      veriId === 'ocak_ustasi' ? '#b86832' :
      veriId === 'ayaz_ejder' ? '#5cbce8' :
      veriId === 'kor_lordu' ? '#d93829' : '#6c38b8';
    const gozRenk = veriId === 'ayaz_ejder' ? '#ffffff' : veriId === 'bosluk_efendisi' ? '#6be4ff' : '#ffdf4d';
    return al(`boss_${veriId}`, () =>
      tuvalYap(48, 48, (p) => {
        p(8, 12, 32, 30, S);
        p(9, 13, 30, 28, anaRenk);
        p(12, 15, 24, 12, '#ffffff33');
        p(12, 4, 24, 11, S);
        p(13, 5, 22, 9, anaRenk);
        p(14, 3, 4, 4, '#f2be54');
        p(22, 2, 4, 5, '#f2be54');
        p(30, 3, 4, 4, '#f2be54');
        p(17, 9, 4, 3, gozRenk);
        p(27, 9, 4, 3, gozRenk);
        p(10, 28, 28, 4, '#f2be54');
      })
    );
  }
  return null;
}

// 5) ÖZEL ODA SİMGELERİ (Büyük & Ayrıntılı 48x48 Tüccar Tezgâhı, Simya Kazanı & Gerçek Ok Tuzakları)
export function pikselOzelKare(tur: 'tuccar' | 'kazan' | 'tuzak_ok' | 'tuzak_sokuk'): string {
  if (tur === 'tuccar') {
    return al('ozel_tuccar_v2', () =>
      tuvalYap(48, 48, (p) => {
        // Kırmızı-altın çizgili tente + ahşap direkler
        p(4, 6, 40, 14, S);
        p(5, 7, 38, 12, '#9e2636');
        for (let x = 7; x < 41; x += 8) p(x, 7, 4, 12, '#f2dfb3');
        p(5, 17, 38, 2, '#61141e');
        p(6, 20, 4, 22, S);
        p(7, 20, 2, 20, '#6e4220');
        p(38, 20, 4, 22, S);
        p(39, 20, 2, 20, '#6e4220');
        // Tezgâh gövdesi
        p(8, 24, 32, 18, S);
        p(9, 25, 30, 16, '#7a4b26');
        p(9, 25, 30, 4, '#b37540');
        p(10, 31, 28, 2, '#4d2c14');
        // Altın kesesi, şişeler & parlayan fener
        p(13, 19, 8, 8, S);
        p(14, 20, 6, 6, '#f2be54');
        p(15, 21, 2, 2, '#fff5cc');
        p(24, 18, 6, 9, S);
        p(25, 19, 4, 7, '#d93854');
        p(32, 19, 5, 8, S);
        p(33, 20, 3, 6, '#6be4ff');
      })
    );
  }
  if (tur === 'kazan') {
    return al('ozel_kazan_v2', () =>
      tuvalYap(48, 48, (p) => {
        // Altındaki odun ateşi ve kor yatağı
        p(10, 38, 28, 6, S);
        p(11, 39, 26, 4, '#4d2814');
        p(14, 37, 20, 5, '#d94816');
        p(18, 36, 12, 4, '#ff9d2e');
        p(21, 37, 6, 2, '#fff2a6');
        // Demir ayaklar
        p(10, 33, 5, 9, S);
        p(11, 34, 3, 7, '#3c4357');
        p(33, 33, 5, 9, S);
        p(34, 34, 3, 7, '#3c4357');
        // Büyük dökme demir kazan gövdesi + perçinler + kulplar
        p(7, 16, 34, 22, S);
        p(8, 17, 32, 20, '#272d3d');
        p(10, 19, 26, 15, '#363f54');
        p(11, 20, 8, 11, '#546180'); // metalik parlama
        p(3, 20, 5, 7, S);
        p(4, 21, 3, 5, '#546180');
        p(40, 20, 5, 7, S);
        p(41, 21, 3, 5, '#546180');
        // Kalın kazan ağzı
        p(5, 12, 38, 6, S);
        p(6, 13, 36, 4, '#4b556e');
        p(8, 13, 32, 2, '#7c89a8');
        // Parlayan kaynar zümrüt iksir + kabarcıklar
        p(9, 13, 30, 3, '#2ebf7a');
        p(12, 13, 24, 2, '#7ef5b8');
        p(15, 7, 6, 6, S);
        p(16, 8, 4, 4, '#6ee7a8');
        p(17, 9, 2, 1, '#e8fff4');
        p(27, 4, 5, 5, S);
        p(28, 5, 3, 3, '#9cf7c8');
        p(22, 10, 4, 4, '#d8fff0');
      })
    );
  }
  if (tur === 'tuzak_ok') {
    // Gerçek taş baskı plakası + bronz çerçeve + gerili ok uçları!
    return al('ozel_tuzak_ok', () =>
      tuvalYap(32, 32, (p) => {
        // Gömülü bronz baskı plakası
        p(4, 5, 24, 22, S);
        p(5, 6, 22, 20, '#594a36');
        p(7, 8, 18, 16, '#8c7450');
        p(8, 9, 16, 14, '#735e40');
        // Çapraz tetik yarıkları
        p(15, 7, 2, 18, '#292018');
        p(7, 15, 18, 2, '#292018');
        // 4 köşede gerili metal ok uçları + kırmızı uyarı çentiği
        p(8, 9, 4, 4, '#dce8fa');
        p(20, 9, 4, 4, '#dce8fa');
        p(8, 19, 4, 4, '#dce8fa');
        p(20, 19, 4, 4, '#dce8fa');
        p(13, 13, 6, 6, S);
        p(14, 14, 4, 4, '#d93854');
        p(15, 15, 2, 2, '#ffd470');
      })
    );
  }
  // Sökülmüş tuzak: kırık baskı plakası + boşa çıkmış kırık oklar
  return al('ozel_tuzak_sokuk', () =>
    tuvalYap(32, 32, (p) => {
      p(6, 7, 20, 18, '#2b2620');
      p(8, 9, 16, 14, '#4a4238');
      p(10, 12, 12, 2, '#1f1b18');
      p(13, 16, 8, 2, '#695c4c');
      p(18, 10, 4, 2, '#7d8a9e');
      p(9, 18, 5, 2, '#7d8a9e');
    })
  );
}

// 4) DOST ÇAĞRI & OYUNCU TUZAK / RÜN GÖRSELLERİ (İskelet Hizmetkâr, Kemik Golem, Kurt, Kukla)
export function pikselCagri(tur: 'iskelet' | 'golem' | 'kurt' | 'kukla'): string {
  if (tur === 'iskelet') {
    return al('cagri_iskelet', () =>
      tuvalYap(32, 32, (p) => {
        // Kafatası + mor-camgöbeği ölüçağıran gözleri
        p(10, 3, 12, 10, S);
        p(11, 4, 10, 8, '#ebe5d8');
        p(12, 5, 8, 2, '#ffffff');
        p(13, 7, 2, 2, '#9c6bff');
        p(17, 7, 2, 2, '#9c6bff');
        p(13, 10, 6, 2, '#2b2038');
        // Kaburga & mor pelerin parçası
        p(10, 13, 12, 11, S);
        p(11, 14, 10, 9, '#cfc8b8');
        p(12, 16, 8, 1, '#30243d');
        p(12, 19, 8, 1, '#30243d');
        // Kemik kılıç (sağ) & küçük kalkan (sol)
        p(5, 14, 5, 8, S);
        p(6, 15, 3, 6, '#5c4b7a');
        p(7, 16, 1, 4, '#6be4ff');
        p(23, 8, 3, 14, S);
        p(24, 9, 1, 11, '#e8f4ff');
        p(22, 18, 5, 2, '#cfa450');
        // Bacaklar
        p(11, 24, 3, 6, '#dcd5c7');
        p(18, 24, 3, 6, '#dcd5c7');
      })
    );
  }
  if (tur === 'golem') {
    return al('cagri_golem', () =>
      tuvalYap(40, 40, (p) => {
        // Dev Kemik Golem: geniş omuzlar, mor ruh çekirdeği, ağır kemik yumruklar
        p(12, 4, 16, 11, S);
        p(13, 5, 14, 9, '#e6dfd0');
        p(15, 8, 3, 3, '#c87eff');
        p(22, 8, 3, 3, '#c87eff');
        p(7, 14, 26, 17, S);
        p(8, 15, 24, 15, '#cfc6b6');
        p(15, 18, 10, 8, '#381e54');
        p(17, 20, 6, 4, '#d98eff');
        p(19, 21, 2, 2, '#ffffff');
        // Dev kollar
        p(2, 15, 6, 15, S);
        p(3, 16, 4, 13, '#ded7c8');
        p(32, 15, 6, 15, S);
        p(33, 16, 4, 13, '#ded7c8');
        // Bacaklar
        p(10, 31, 7, 7, S);
        p(11, 32, 5, 5, '#cfc6b6');
        p(23, 31, 7, 7, S);
        p(24, 32, 5, 5, '#cfc6b6');
      })
    );
  }
  if (tur === 'kurt') {
    return al('cagri_kurt', () =>
      tuvalYap(32, 32, (p) => {
        // Gümüş-gri Avcı Kurdu + parlak altın gözler
        p(6, 13, 18, 10, S);
        p(7, 14, 16, 8, '#8a94a8');
        p(8, 14, 12, 4, '#b8c4d9');
        // Kafa & sivri kulaklar
        p(18, 7, 11, 10, S);
        p(19, 8, 9, 8, '#9aa6ba');
        p(19, 4, 3, 4, S);
        p(20, 5, 1, 3, '#c7d3e8');
        p(24, 4, 3, 4, S);
        p(25, 5, 1, 3, '#c7d3e8');
        p(25, 11, 2, 2, '#ffd470');
        p(27, 14, 3, 2, '#222633');
        // Kuyruk & bacaklar
        p(3, 10, 4, 6, '#b8c4d9');
        p(8, 23, 3, 6, '#6e788a');
        p(13, 23, 3, 6, '#6e788a');
        p(19, 23, 3, 6, '#6e788a');
        p(23, 23, 3, 6, '#6e788a');
      })
    );
  }
  // Kukla (Tuzak / Yem Kuklası)
  return al('cagri_kukla', () =>
    tuvalYap(32, 32, (p) => {
      p(14, 16, 4, 14, S);
      p(15, 17, 2, 12, '#7d522d');
      p(6, 14, 20, 4, S);
      p(7, 15, 18, 2, '#9c6a3b');
      p(10, 12, 12, 11, S);
      p(11, 13, 10, 9, '#d6a45a');
      p(13, 15, 6, 5, '#c9384e');
      p(15, 17, 2, 1, '#ffe28a');
      p(11, 4, 10, 9, S);
      p(12, 5, 8, 7, '#e3bc78');
      p(14, 8, 1, 1, S);
      p(17, 8, 1, 1, S);
    })
  );
}

export function pikselOyuncuTuzak(tur: 'tuzak' | 'run'): string {
  if (tur === 'tuzak') {
    return al('oyuncu_tuzak', () =>
      tuvalYap(32, 32, (p) => {
        p(5, 11, 22, 11, S);
        p(6, 12, 20, 9, '#5e6b82');
        p(8, 13, 16, 7, '#1b202e');
        p(8, 11, 3, 3, '#dce8fa');
        p(14, 11, 4, 3, '#dce8fa');
        p(21, 11, 3, 3, '#dce8fa');
        p(8, 19, 3, 3, '#dce8fa');
        p(14, 19, 4, 3, '#dce8fa');
        p(21, 19, 3, 3, '#dce8fa');
        p(14, 15, 4, 3, '#ff962e');
      })
    );
  }
  return al('oyuncu_run', () =>
    tuvalYap(32, 32, (p) => {
      p(6, 6, 20, 20, '#3a1b12');
      p(7, 7, 18, 18, '#ff7b24');
      p(9, 9, 14, 14, '#1a1118');
      p(11, 11, 10, 10, '#ffd470');
      p(13, 13, 6, 6, '#ff4d24');
      p(15, 15, 2, 2, '#ffffff');
    })
  );
}

// 5) İKSİR SAĞ ALT KÖŞE DÜMDÜZ KONTRASTLI SEMBOLLER (yuvarlak çerçeve YOK!)
export function iksirKoseSembolu(veriId: string): { sembol: string; renk: string } | null {
  switch (veriId) {
    case 'sifa':
      return { sembol: '+', renk: '#ff3b52' };
    case 'oz_iksiri':
      return { sembol: '✦', renk: '#6be4ff' };
    case 'ates_i':
      return { sembol: '▲', renk: '#ff962e' };
    case 'buz_i':
      return { sembol: '❄', renk: '#9cf7ff' };
    case 'gaz_i':
      return { sembol: '☠', renk: '#9de03b' };
    default:
      return null;
  }
}
