import type { ElementTur, NitelikAnahtar } from './veri';
import type { ZarDurumu } from './zar';

export type KareTur = 'duvar' | 'zemin' | 'kapi_kapali' | 'kapi_acik' | 'merdiven' | 'su' | 'sutun' | 'tuzak_ok' | 'tuzak_sokuk' | 'tuccar' | 'kazan';
export type EsyaTur = 'silah' | 'zirh' | 'baslik' | 'yanel' | 'tuketim';
export type Nadirlik = 'siradan' | 'nadir' | 'lanetli' | 'essiz';
export type YuvaTur = 'silah' | 'yanel' | 'baslik' | 'zirh';

export interface EsyaOrnek {
  uid: number;
  veriId: string;
  tur: EsyaTur;
  ad: string;
  adet: number;
  yukseltme: number;
  nadirlik: Nadirlik;
  element?: ElementTur;
  efsun?: string;
}

export interface DukkanUrun {
  id: number;
  esya?: EsyaOrnek;
  azik?: number;
  orsTasi?: number;
  ad: string;
  fiyat: number;
  satildi: boolean;
}

export interface YerEsyasi {
  uid: number;
  x: number;
  y: number;
  esya?: EsyaOrnek;
  altin?: number;
  azik?: number;
  orsTasi?: number;
}

export interface FiciVarlik {
  id: number;
  x: number;
  y: number;
  patladi: boolean;
}

export interface ZeminEfekt {
  x: number;
  y: number;
  tur: 'zehir' | 'buz' | 'alev' | 'duman' | 'ok_yagmuru' | 'cember';
  kalanTur: number;
  hasar?: number;
}

export type CagriTur = 'iskelet' | 'golem' | 'kurt' | 'kukla';

export interface CagriOrnek {
  id: number;
  tur: CagriTur;
  ad: string;
  x: number;
  y: number;
  can: number;
  enCokCan: number;
  hasar: number;
  hiz: number;
  zaman: number;
  kalanTur: number; // -1 = ölene / kat değişene kadar kalıcı
  yuvaMaliyeti: number; // 0 = bedava/kukla, 1 = iskelet/kurt, 2 = golem
  itmeMi?: boolean;
  kiskirtirMi?: boolean;
  patlamaHasar?: number;
}

export interface OyuncuTuzagi {
  id: number;
  x: number;
  y: number;
  tur: 'tuzak' | 'run';
  hasar: number;
}

export interface CesetKaydi {
  x: number;
  y: number;
  kalanTur: number;
}

export interface GeciciDuvar {
  x: number;
  y: number;
  tur: 'kemik' | 'tas';
  kalanTur: number;
  eskiKare: KareTur;
}

export interface BekleyenMeteor {
  x: number;
  y: number;
  hasar: number;
  kalanTur: number;
}

export interface DurumEtki {
  id: string;
  sure: number;
  yigin: number;
  guc: number;
}

export interface IsaretliSaldiri {
  kareler: [number, number][];
  kalanTur: number;
  carpan: number;
  tur: 'agir_darbe' | 'hucum';
  hedefX?: number;
  hedefY?: number;
  etiket: string;
}

export interface CanavarOrnek {
  id: number;
  veriId: string;
  ad: string;
  x: number;
  y: number;
  can: number;
  enCokCan: number;
  hasar: number;
  zirh: number;
  isabet: number;
  kacinma: number;
  hiz: number;
  menzil: number;
  davranis: string;
  maliyet: number;
  zaman: number;
  durum: 'uyuyor' | 'dolasiyor' | 'uyanik';
  sonBilinenX: number;
  sonBilinenY: number;
  gorusKayipTur: number;
  bossMu: boolean;
  faz: number;
  hucumBekleme: number;
  bolunmusMu: boolean;
  acikKalanTur: number;
  durumlar: DurumEtki[];
  isaretli?: IsaretliSaldiri;
}

export interface OyuncuDurumu {
  sinifId: string;
  kokenId: string;
  ad: string;
  x: number;
  y: number;
  seviye: number;
  tp: number;
  sonrakiTp: number;
  can: number;
  enCokCan: number;
  kalkan: number;
  oz: number;
  enCokOz: number;
  nefes: number;
  enCokNefes: number;
  ofke: number;
  ruh: number;
  yankiElement?: ElementTur;
  yankiTur: number;
  damgaElement?: ElementTur;
  damgaTur: number;
  zehirliAgizKalan: number;
  runVurusSayac: number;
  gorunmezTur: number;
  hizliTur?: number;
  firtinaTur?: number;
  sonVurulanCanavarId?: number;
  safakKullanildi?: boolean;
  oncekiTurYurudu: boolean;
  nitelik: Record<NitelikAnahtar, number>;
  bekleyenNitelikPuani: number;
  bekleyenYetenekPuani: number;
  yetenekler: Record<string, number>;
  beceriBekleme: Record<string, number>;
  etkinBeceriYuvalari: string[];
  ekipman: Record<YuvaTur, EsyaOrnek | null>;
  canta: EsyaOrnek[];
  hizliYuvalar: (number | null)[];
  altin: number;
  azik: number;
  orsTasi: number;
  zaman: number;
  siperAktif: boolean;
  karsilamaAktif: boolean;
  nisanAktif: boolean;
  karsilikTur: number;
  karsilikCarpan: number;
  karsilikAzaltma: number;
  hamleBuTurYapildi: boolean;
  sersemKorumaTur: number;
  yadigarlar: string[];
  bekleyenYadigarSecimi: string[];
  durumlar: DurumEtki[];
}

export interface HaritaDurumu {
  genislik: number;
  yukseklik: number;
  kareler: KareTur[];
  goruluyor: number[]; // 0=bilinmiyor, 1=hatırlanıyor, 2=görülüyor
  girisX: number;
  girisY: number;
  merdivenX: number;
  merdivenY: number;
  arenayaGirildi: boolean;
  arenaKapiX?: number;
  arenaKapiY?: number;
}

export interface OyunOlayi {
  tur:
    | 'yurudu'
    | 'hamle'
    | 'vurdu'
    | 'canavar_vur'
    | 'canavar_yuru'
    | 'cagri_olustu'
    | 'cagri_vur'
    | 'cagri_yuru'
    | 'cagri_oldu'
    | 'iskaladi'
    | 'hasar'
    | 'itildi'
    | 'carpma'
    | 'fici_patladi'
    | 'tuzak'
    | 'durum'
    | 'beceri'
    | 'oldu'
    | 'esya_aldi'
    | 'seviye'
    | 'kat_degisti'
    | 'boss_faz'
    | 'bilgi';
  canavarId?: number;
  cagriId?: number;
  hedefCanavarId?: number;
  ficiId?: number;
  x?: number;
  y?: number;
  hedefX?: number;
  hedefY?: number;
  miktar?: number;
  kritik?: boolean;
  surpriz?: boolean;
  element?: ElementTur;
  efekt?: string;
  esyaId?: string;
  etiket?: string;
  metin: string;
  ton?: 'normal' | 'good' | 'warn' | 'danger' | 'memory';
}

export interface OyunDurumu {
  surum: number;
  tohum: number;
  zar: ZarDurumu;
  kat: number;
  bolgeId: string;
  bolgeRotasi: string[];
  tur: number;
  kavgada: boolean;
  durulmaSayac: number;
  kavgadaOzSayac: number;
  kavgadaNefesSayac: number;
  sonrakiUid: number;
  sonuc: 'devam' | 'oldu' | 'zafer';
  olumNedeni: string;
  puan: number;
  oldurulen: number;
  sonTurlar: string[];
  gunluk: { metin: string; ton: 'normal' | 'good' | 'warn' | 'danger' | 'memory' }[];
  oyuncu: OyuncuDurumu;
  harita: HaritaDurumu;
  canavarlar: CanavarOrnek[];
  yerEsyalari: YerEsyasi[];
  ficilar: FiciVarlik[];
  zeminEfektleri: ZeminEfekt[];
  cagrilar?: CagriOrnek[];
  oyuncuTuzaklari?: OyuncuTuzagi[];
  cesetler?: CesetKaydi[];
  geciciDuvarlar?: GeciciDuvar[];
  bekleyenMeteorlar?: BekleyenMeteor[];
  dukkan: DukkanUrun[];
  kazanKalan: number;
}

export type OyuncuEylem =
  | { tur: 'yuru'; x: number; y: number }
  | { tur: 'hamle'; x: number; y: number }
  | { tur: 'vur'; canavarId: number }
  | { tur: 'fici_vur'; ficiId: number }
  | { tur: 'bekle' }
  | { tur: 'durul_bekle' }
  | { tur: 'siper' }
  | { tur: 'teknik'; canavarId?: number; x?: number; y?: number }
  | { tur: 'beceri'; yetenekId: string; canavarId?: number; x?: number; y?: number }
  | { tur: 'esya_kullan'; uid: number; x?: number; y?: number }
  | { tur: 'esya_tak'; uid: number }
  | { tur: 'esya_cikar'; yuva: YuvaTur }
  | { tur: 'esya_birak'; uid: number }
  | { tur: 'yerden_al' }
  | { tur: 'esya_yukselt'; uid: number }
  | { tur: 'hizli_ata'; yuva: number; uid: number | null }
  | { tur: 'tuzak_sok'; x: number; y: number }
  | { tur: 'merdiven_in'; azikYe: boolean }
  | { tur: 'nitelik_ver'; nitelik: NitelikAnahtar }
  | { tur: 'yetenek_ver'; yetenekId: string }
  | { tur: 'satin_al'; urunId: number }
  | { tur: 'kazan_birlestir'; tarif: 'sifa_yap' | 'oz_yap' | 'bicak_yap' | 'ors_yap' }
  | { tur: 'yadigar_sec'; yadigarId: string };

export interface MotorSonuc {
  ok: boolean;
  hata?: string;
  durum: OyunDurumu;
  olaylar: OyunOlayi[];
}
