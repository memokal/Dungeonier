// Prosedürel Web Audio ses sentezi — harici dosya gerektirmez, her sesin 3 perde çeşidi vardır.
// Kurallar: 09-gorsel-ses.md (aynı anda en çok 8 ses, şiddet 3-4'te 40-80 Hz gümbürtü).

export type SesTuru =
  | 'kilic'
  | 'topuz'
  | 'hancer'
  | 'yay'
  | 'asa'
  | 'ates'
  | 'buz'
  | 'yildirim'
  | 'zehir'
  | 'deprem'
  | 'kritik'
  | 'vurulma'
  | 'adim'
  | 'dugme'
  | 'iksir'
  | 'esya'
  | 'esya_altin'
  | 'esya_sise'
  | 'esya_hafif'
  | 'esya_agir'
  | 'esya_kumas'
  | 'kapi'
  | 'tuzak_sok'
  | 'firlat'
  | 'sise';

class SesMotoru {
  private ctx: AudioContext | null = null;
  private aktif = 0;
  public acik = true;
  public duzey = 0.65;

  private baslat(): AudioContext | null {
    if (!this.acik) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private gurultuTamponu(ctx: AudioContext, sure: number): AudioBuffer {
    const uzunluk = Math.max(1, Math.floor(ctx.sampleRate * sure));
    const buf = ctx.createBuffer(1, uzunluk, ctx.sampleRate);
    const veri = buf.getChannelData(0);
    for (let i = 0; i < uzunluk; i++) veri[i] = Math.random() * 2 - 1;
    return buf;
  }

  public cal(tur: SesTuru, siddet: 1 | 2 | 3 | 4 = 2): void {
    const ctx = this.baslat();
    if (!ctx || this.aktif >= 8) return;

    const simdi = ctx.currentTime;
    // Her seste 3 ayrı perde çeşidi
    const perdeler = [0.93, 1.0, 1.08];
    const perde = perdeler[Math.floor(Math.random() * 3)];
    const ana = ctx.createGain();
    ana.gain.setValueAtTime(this.duzey, simdi);
    ana.connect(ctx.destination);

    this.aktif++;
    const bitir = (ms: number) => {
      window.setTimeout(() => {
        this.aktif = Math.max(0, this.aktif - 1);
      }, ms);
    };

    const gumburtu = (sure = 0.24) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(72 * perde, simdi);
      osc.frequency.exponentialRampToValueAtTime(36, simdi + sure);
      g.gain.setValueAtTime(0.45, simdi);
      g.gain.exponentialRampToValueAtTime(0.001, simdi + sure);
      osc.connect(g).connect(ana);
      osc.start(simdi);
      osc.stop(simdi + sure);
    };

    switch (tur) {
      case 'dugme': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(210 * perde, simdi);
        osc.frequency.exponentialRampToValueAtTime(110, simdi + 0.045);
        g.gain.setValueAtTime(0.22, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.05);
        osc.connect(g).connect(ana);
        osc.start(simdi);
        osc.stop(simdi + 0.055);
        bitir(70);
        break;
      }
      case 'adim': {
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.05);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(260 * perde, simdi);
        f.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.14, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.045);
        src.connect(f).connect(g).connect(ana);
        src.start(simdi);
        bitir(60);
        break;
      }
      case 'kilic':
      case 'hancer': {
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.14);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime((tur === 'hancer' ? 1900 : 1200) * perde, simdi);
        f.frequency.exponentialRampToValueAtTime(380, simdi + 0.12);
        f.Q.value = 2.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.32, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.13);
        src.connect(f).connect(g).connect(ana);
        src.start(simdi);

        const metal = ctx.createOscillator();
        const mg = ctx.createGain();
        metal.type = 'sawtooth';
        metal.frequency.setValueAtTime(880 * perde, simdi + 0.02);
        metal.frequency.exponentialRampToValueAtTime(260, simdi + 0.11);
        mg.gain.setValueAtTime(0.12, simdi + 0.02);
        mg.gain.exponentialRampToValueAtTime(0.001, simdi + 0.12);
        metal.connect(mg).connect(ana);
        metal.start(simdi + 0.02);
        metal.stop(simdi + 0.13);
        bitir(160);
        break;
      }
      case 'topuz':
      case 'vurulma': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(165 * perde, simdi);
        osc.frequency.exponentialRampToValueAtTime(42, simdi + 0.16);
        g.gain.setValueAtTime(0.45, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.17);
        osc.connect(g).connect(ana);
        osc.start(simdi);
        osc.stop(simdi + 0.18);

        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.11);
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 650;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.28, simdi);
        ng.gain.exponentialRampToValueAtTime(0.001, simdi + 0.1);
        src.connect(f).connect(ng).connect(ana);
        src.start(simdi);
        if (siddet >= 3) gumburtu(0.24);
        bitir(260);
        break;
      }
      case 'kritik': {
        const notalar = [523, 784, 1046];
        notalar.forEach((hz, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'square';
          const t0 = simdi + i * 0.025;
          osc.frequency.setValueAtTime(hz * perde, t0);
          g.gain.setValueAtTime(0.14, t0);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
          osc.connect(g).connect(ana);
          osc.start(t0);
          osc.stop(t0 + 0.17);
        });
        gumburtu(0.22);
        bitir(280);
        break;
      }
      case 'ates': {
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.42);
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(1400 * perde, simdi);
        f.frequency.exponentialRampToValueAtTime(140, simdi + 0.4);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.45, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.41);
        src.connect(f).connect(g).connect(ana);
        src.start(simdi);
        if (siddet >= 3) gumburtu(0.32);
        bitir(450);
        break;
      }
      case 'yildirim': {
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.25);
        const f = ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.setValueAtTime(1600 * perde, simdi);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.35, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.24);
        src.connect(f).connect(g).connect(ana);
        src.start(simdi);

        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1240 * perde, simdi);
        osc.frequency.exponentialRampToValueAtTime(190, simdi + 0.18);
        og.gain.setValueAtTime(0.16, simdi);
        og.gain.exponentialRampToValueAtTime(0.001, simdi + 0.19);
        osc.connect(og).connect(ana);
        osc.start(simdi);
        osc.stop(simdi + 0.2);
        if (siddet >= 3) gumburtu(0.2);
        bitir(280);
        break;
      }
      case 'buz': {
        [1480, 1980, 2480].forEach((hz, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const t0 = simdi + i * 0.03;
          osc.frequency.setValueAtTime(hz * perde, t0);
          osc.frequency.exponentialRampToValueAtTime(hz * 0.72, t0 + 0.18);
          g.gain.setValueAtTime(0.15, t0);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
          osc.connect(g).connect(ana);
          osc.start(t0);
          osc.stop(t0 + 0.22);
        });
        if (siddet >= 3) gumburtu(0.24);
        bitir(320);
        break;
      }
      case 'zehir': {
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.34);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(700 * perde, simdi);
        f.frequency.linearRampToValueAtTime(1150, simdi + 0.32);
        f.Q.value = 4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.24, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.33);
        src.connect(f).connect(g).connect(ana);
        src.start(simdi);
        bitir(360);
        break;
      }
      case 'deprem': {
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.55);
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(240, simdi);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.55, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.52);
        src.connect(f).connect(g).connect(ana);
        src.start(simdi);
        gumburtu(0.45);
        bitir(560);
        break;
      }
      case 'yay':
      case 'asa':
      case 'iksir': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = tur === 'iksir' ? 'sine' : 'triangle';
        const bas = tur === 'iksir' ? 360 : tur === 'asa' ? 480 : 320;
        const son = tur === 'iksir' ? 760 : tur === 'asa' ? 920 : 140;
        osc.frequency.setValueAtTime(bas * perde, simdi);
        osc.frequency.exponentialRampToValueAtTime(son, simdi + 0.16);
        g.gain.setValueAtTime(0.22, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.18);
        osc.connect(g).connect(ana);
        osc.start(simdi);
        osc.stop(simdi + 0.19);
        bitir(210);
        break;
      }
      case 'esya':
      case 'esya_altin': {
        // Altın para: parlak metalik çift/üçlü sikke şıngırtısı
        [1320, 1760, 2240].forEach((hz, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const t0 = simdi + i * 0.042;
          osc.frequency.setValueAtTime(hz * perde, t0);
          g.gain.setValueAtTime(0.18, t0);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
          osc.connect(g).connect(ana);
          osc.start(t0);
          osc.stop(t0 + 0.15);
        });
        bitir(240);
        break;
      }
      case 'esya_sise': {
        // İksir / şişe alma: cam tıkırtısı + hafif sıvı çalkantısı
        [980, 1460].forEach((hz, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const t0 = simdi + i * 0.04;
          osc.frequency.setValueAtTime(hz * perde, t0);
          osc.frequency.exponentialRampToValueAtTime(hz * 1.15 * perde, t0 + 0.08);
          g.gain.setValueAtTime(0.16, t0);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
          osc.connect(g).connect(ana);
          osc.start(t0);
          osc.stop(t0 + 0.12);
        });
        bitir(180);
        break;
      }
      case 'esya_hafif': {
        // Hafif silah (hançer, bıçak, sargı, yay): çevik metal/deri çekiş sesi
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.09);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(1800 * perde, simdi);
        f.frequency.exponentialRampToValueAtTime(3200, simdi + 0.08);
        f.Q.value = 3;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.18, simdi);
        ng.gain.exponentialRampToValueAtTime(0.001, simdi + 0.085);
        src.connect(f).connect(ng).connect(ana);
        src.start(simdi);

        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(740 * perde, simdi + 0.02);
        osc.frequency.exponentialRampToValueAtTime(1120, simdi + 0.1);
        og.gain.setValueAtTime(0.14, simdi + 0.02);
        og.gain.exponentialRampToValueAtTime(0.001, simdi + 0.11);
        osc.connect(og).connect(ana);
        osc.start(simdi + 0.02);
        osc.stop(simdi + 0.12);
        bitir(150);
        break;
      }
      case 'esya_agir': {
        // Ağır silah / zırh / kalkan / örs taşı: tok metalik kütle oturuşu
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220 * perde, simdi);
        osc.frequency.exponentialRampToValueAtTime(78, simdi + 0.16);
        g.gain.setValueAtTime(0.32, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.17);
        osc.connect(g).connect(ana);
        osc.start(simdi);
        osc.stop(simdi + 0.18);

        const metal = ctx.createOscillator();
        const mg = ctx.createGain();
        metal.type = 'sawtooth';
        metal.frequency.setValueAtTime(420 * perde, simdi + 0.015);
        metal.frequency.exponentialRampToValueAtTime(240, simdi + 0.14);
        mg.gain.setValueAtTime(0.12, simdi + 0.015);
        mg.gain.exponentialRampToValueAtTime(0.001, simdi + 0.15);
        metal.connect(mg).connect(ana);
        metal.start(simdi + 0.015);
        metal.stop(simdi + 0.16);
        bitir(210);
        break;
      }
      case 'esya_kumas': {
        // Kumaş, deri, cüppe, azık: yumuşak hışırtı + sıcak tını
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.1);
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(900 * perde, simdi);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.16, simdi);
        ng.gain.exponentialRampToValueAtTime(0.001, simdi + 0.095);
        src.connect(f).connect(ng).connect(ana);
        src.start(simdi);

        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480 * perde, simdi + 0.02);
        osc.frequency.exponentialRampToValueAtTime(640, simdi + 0.12);
        og.gain.setValueAtTime(0.14, simdi + 0.02);
        og.gain.exponentialRampToValueAtTime(0.001, simdi + 0.13);
        osc.connect(og).connect(ana);
        osc.start(simdi + 0.02);
        osc.stop(simdi + 0.14);
        bitir(170);
        break;
      }
      case 'kapi': {
        // Ahşap kapı gıcırtısı + mandal açılış tıkı
        const mandal = ctx.createOscillator();
        const mg = ctx.createGain();
        mandal.type = 'square';
        mandal.frequency.setValueAtTime(340 * perde, simdi);
        mandal.frequency.exponentialRampToValueAtTime(140, simdi + 0.04);
        mg.gain.setValueAtTime(0.16, simdi);
        mg.gain.exponentialRampToValueAtTime(0.001, simdi + 0.045);
        mandal.connect(mg).connect(ana);
        mandal.start(simdi);
        mandal.stop(simdi + 0.05);

        const gicir = ctx.createOscillator();
        const gg = ctx.createGain();
        gicir.type = 'sawtooth';
        gicir.frequency.setValueAtTime(165 * perde, simdi + 0.03);
        gicir.frequency.linearRampToValueAtTime(245 * perde, simdi + 0.14);
        gicir.frequency.linearRampToValueAtTime(125 * perde, simdi + 0.25);
        const flt = ctx.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.value = 520;
        flt.Q.value = 4.5;
        gg.gain.setValueAtTime(0.14, simdi + 0.03);
        gg.gain.exponentialRampToValueAtTime(0.001, simdi + 0.26);
        gicir.connect(flt).connect(gg).connect(ana);
        gicir.start(simdi + 0.03);
        gicir.stop(simdi + 0.27);
        bitir(300);
        break;
      }
      case 'tuzak_sok': {
        // Mekanik tuzak sökme: 3 hızlı metalik tık + yay boşa çıkma sesi
        [1180, 1520, 920].forEach((hz, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          const t0 = simdi + i * 0.085;
          osc.frequency.setValueAtTime(hz * perde, t0);
          osc.frequency.exponentialRampToValueAtTime(hz * 0.5, t0 + 0.045);
          g.gain.setValueAtTime(0.22, t0);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
          osc.connect(g).connect(ana);
          osc.start(t0);
          osc.stop(t0 + 0.055);
        });
        const yay = ctx.createOscillator();
        const yg = ctx.createGain();
        yay.type = 'sine';
        yay.frequency.setValueAtTime(640 * perde, simdi + 0.27);
        yay.frequency.exponentialRampToValueAtTime(210, simdi + 0.39);
        yg.gain.setValueAtTime(0.18, simdi + 0.27);
        yg.gain.exponentialRampToValueAtTime(0.001, simdi + 0.4);
        yay.connect(yg).connect(ana);
        yay.start(simdi + 0.27);
        yay.stop(simdi + 0.41);
        bitir(440);
        break;
      }
      case 'firlat': {
        // Fırlatma vınlaması (hava yarma)
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.13);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(1600 * perde, simdi);
        f.frequency.exponentialRampToValueAtTime(420, simdi + 0.12);
        f.Q.value = 3.2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.28, simdi);
        g.gain.exponentialRampToValueAtTime(0.001, simdi + 0.125);
        src.connect(f).connect(g).connect(ana);
        src.start(simdi);
        bitir(150);
        break;
      }
      case 'sise': {
        // Şişe kırılma sesi (cam şıngırtısı + yüksek çıtırtı)
        [2100, 2750, 3400, 1780].forEach((hz, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const t0 = simdi + i * 0.018;
          osc.frequency.setValueAtTime(hz * perde, t0);
          osc.frequency.exponentialRampToValueAtTime(hz * 0.65, t0 + 0.09);
          g.gain.setValueAtTime(0.13, t0);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.095);
          osc.connect(g).connect(ana);
          osc.start(t0);
          osc.stop(t0 + 0.1);
        });
        const src = ctx.createBufferSource();
        src.buffer = this.gurultuTamponu(ctx, 0.1);
        const f = ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.value = 2200;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.24, simdi);
        ng.gain.exponentialRampToValueAtTime(0.001, simdi + 0.095);
        src.connect(f).connect(ng).connect(ana);
        src.start(simdi);
        bitir(180);
        break;
      }
    }
  }
}

export const ses = new SesMotoru();
