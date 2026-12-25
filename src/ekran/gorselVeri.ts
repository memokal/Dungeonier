import noktalarVeri from '../../public/kaynaklar/gorsel/iskelet-noktalari.json';

import mahzenZemin from '../../public/kaynaklar/gorsel/doku/mahzen_zemin.png?inline';
import mahzenDuvar from '../../public/kaynaklar/gorsel/doku/mahzen_duvar.png?inline';
import bedenAgir3 from '../../public/kaynaklar/gorsel/beden/agir_3.png?inline';
import bedenAgir3Kol from '../../public/kaynaklar/gorsel/beden/agir_3_kol.png?inline';
import goblinSheet from '../../public/kaynaklar/gorsel/canavar/goblin.png?inline';

import kafaCengaver from '../../public/kaynaklar/gorsel/kafa/cengaver.png?inline';
import kafaGolge from '../../public/kaynaklar/gorsel/kafa/golge.png?inline';
import kafaAvci from '../../public/kaynaklar/gorsel/kafa/avci.png?inline';
import kafaElementci from '../../public/kaynaklar/gorsel/kafa/elementci.png?inline';
import kafaOlucagiran from '../../public/kaynaklar/gorsel/kafa/olucagiran.png?inline';
import kafaRunkar from '../../public/kaynaklar/gorsel/kafa/runkar.png?inline';

import sirtCengaver from '../../public/kaynaklar/gorsel/sirt/cengaver.png?inline';
import sirtGolge from '../../public/kaynaklar/gorsel/sirt/golge.png?inline';
import sirtAvci from '../../public/kaynaklar/gorsel/sirt/avci.png?inline';
import sirtElementci from '../../public/kaynaklar/gorsel/sirt/elementci.png?inline';
import sirtOlucagiran from '../../public/kaynaklar/gorsel/sirt/olucagiran.png?inline';
import sirtRunkar from '../../public/kaynaklar/gorsel/sirt/runkar.png?inline';

import kilic from '../../public/kaynaklar/gecici/kilic.png?inline';
import topuz1 from '../../public/kaynaklar/gecici/topuz1.png?inline';
import topuz2 from '../../public/kaynaklar/gecici/topuz2.png?inline';
import yay from '../../public/kaynaklar/gecici/yay.png?inline';
import degnek from '../../public/kaynaklar/gecici/degnek.png?inline';
import bicak from '../../public/kaynaklar/gecici/bicak.png?inline';
import kalkan from '../../public/kaynaklar/gecici/kalkan.png?inline';
import zirh from '../../public/kaynaklar/gecici/zirh.png?inline';
import zirh2 from '../../public/kaynaklar/gecici/zirh2.png?inline';
import sArmor from '../../public/kaynaklar/gecici/s_armor.png?inline';
import sShields from '../../public/kaynaklar/gecici/s_shields.png?inline';
import sFire from '../../public/kaynaklar/gecici/s_fire_magic.png?inline';
import sEarth from '../../public/kaynaklar/gecici/s_earth_magic.png?inline';
import sInvoc from '../../public/kaynaklar/gecici/s_invocations.png?inline';
import sifa from '../../public/kaynaklar/gecici/sifa.png?inline';
import iksir2 from '../../public/kaynaklar/gecici/iksir2.png?inline';
import iksir3 from '../../public/kaynaklar/gecici/iksir3.png?inline';
import tomar from '../../public/kaynaklar/gecici/tomar.png?inline';
import altin from '../../public/kaynaklar/gecici/altin.png?inline';
import tas from '../../public/kaynaklar/gecici/tas.png?inline';
import fici from '../../public/kaynaklar/gecici/fici.png?inline';
import su from '../../public/kaynaklar/gecici/su.png?inline';
import kapi from '../../public/kaynaklar/gecici/kapi.png?inline';
import acikKapi from '../../public/kaynaklar/gecici/acik_kapi.png?inline';
import merdiven from '../../public/kaynaklar/gecici/merdiven.png?inline';
import fare from '../../public/kaynaklar/gecici/fare.png?inline';
import haydut from '../../public/kaynaklar/gecici/haydut.png?inline';
import m1 from '../../public/kaynaklar/gecici/m1.png?inline';
import m2 from '../../public/kaynaklar/gecici/m2.png?inline';
import m3 from '../../public/kaynaklar/gecici/m3.png?inline';

export const ISKELET_NOKTALARI = noktalarVeri;

export const OYUN_GORSEL = {
  mahzenZemin,
  mahzenDuvar,
  bedenAgir3,
  bedenAgir3Kol,
  goblinSheet,
  kilic,
  topuz1,
  topuz2,
  yay,
  degnek,
  bicak,
  kalkan,
  zirh,
  zirh2,
  sArmor,
  sShields,
  sFire,
  sEarth,
  sInvoc,
  sifa,
  iksir2,
  iksir3,
  tomar,
  altin,
  tas,
  fici,
  su,
  kapi,
  acikKapi,
  merdiven,
  fare,
  haydut,
  mesaleler: [m1, m2, m3] as const,
  kafa: {
    cengaver: kafaCengaver,
    golge: kafaGolge,
    avci: kafaAvci,
    elementci: kafaElementci,
    olucagiran: kafaOlucagiran,
    runkar: kafaRunkar,
  } as Record<string, string>,
  sirt: {
    cengaver: sirtCengaver,
    golge: sirtGolge,
    avci: sirtAvci,
    elementci: sirtElementci,
    olucagiran: sirtOlucagiran,
    runkar: sirtRunkar,
  } as Record<string, string>,
};

import { pikselBaslik, pikselSilah } from './pikselCiz';

export function esyaSimgeYolu(veriId: string): string {
  const ozelSilah = pikselSilah(veriId);
  if (ozelSilah) return ozelSilah;
  if (veriId.startsWith('hbaslik') || veriId.startsWith('migfer') || veriId.startsWith('kask') || veriId.startsWith('sapka')) {
    return pikselBaslik(veriId);
  }
  if (veriId.startsWith('kilic')) return kilic;
  if (veriId.startsWith('topuz')) return topuz1;
  if (veriId.startsWith('hancer') || veriId === 'firlatma_bicagi') return bicak;
  if (veriId.startsWith('yay')) return yay;
  if (veriId.startsWith('asa')) return degnek;
  if (veriId.startsWith('kalkan')) return kalkan;
  if (veriId.startsWith('agir') || veriId.startsWith('orta')) return zirh2;
  if (veriId.startsWith('hafif') || veriId.startsWith('cuppe')) return zirh;
  if (veriId === 'sifa') return sifa;
  if (veriId === 'ates_i') return iksir2;
  if (veriId === 'buz_i' || veriId === 'oz_iksiri') return iksir3;
  if (veriId === 'gaz_i') return iksir2;
  return tomar;
}
