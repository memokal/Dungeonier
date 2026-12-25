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
import kalkan from '../../public/kaynaklar/gecici/kalkan.png?inline';
import fici from '../../public/kaynaklar/gecici/fici.png?inline';
import su from '../../public/kaynaklar/gecici/su.png?inline';
import kapi from '../../public/kaynaklar/gecici/kapi.png?inline';
import m1 from '../../public/kaynaklar/gecici/m1.png?inline';
import m2 from '../../public/kaynaklar/gecici/m2.png?inline';
import m3 from '../../public/kaynaklar/gecici/m3.png?inline';

export const ISKELET_NOKTALARI = noktalarVeri;

export const GORSEL_VERI = {
  mahzenZemin,
  mahzenDuvar,
  bedenAgir3,
  bedenAgir3Kol,
  goblinSheet,
  kilic,
  kalkan,
  fici,
  su,
  kapi,
  mesaleler: [m1, m2, m3] as const,
  kafa: {
    cengaver: kafaCengaver,
    golge: kafaGolge,
    avci: kafaAvci,
    elementci: kafaElementci,
    olucagiran: kafaOlucagiran,
    runkar: kafaRunkar,
  },
  sirt: {
    cengaver: sirtCengaver,
    golge: sirtGolge,
    avci: sirtAvci,
    elementci: sirtElementci,
    olucagiran: sirtOlucagiran,
    runkar: sirtRunkar,
  },
} as const;
