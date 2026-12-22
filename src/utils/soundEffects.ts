class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled() {
    return this.enabled;
  }

  private getAudioChain(): { ctx: AudioContext; out: AudioNode } | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(12, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(1.45, this.ctx.currentTime);

        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.ctx || !this.compressor) return null;
    return { ctx: this.ctx, out: this.compressor };
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    const chain = this.getAudioChain();
    if (!chain) return;
    const { ctx, out } = chain;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(out);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoiseBurst(
    duration: number,
    filterType: BiquadFilterType,
    filterFreq: number,
    volume = 0.08,
    delay = 0,
    q = 1.5
  ) {
    const chain = this.getAudioChain();
    if (!chain) return;
    const { ctx, out } = chain;

    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    source.start(now);
    source.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(540, 0.065, 'triangle', 0.055, 0, 420);
  }

  public playNavigate() {
    this.playTone(523.25, 0.09, 'sine', 0.05, 0);
    this.playTone(659.25, 0.11, 'sine', 0.045, 0.045);
  }

  public playOpenRecipe() {
    this.playTone(440, 0.12, 'sine', 0.05, 0);
    this.playTone(554.37, 0.14, 'sine', 0.05, 0.055);
    this.playTone(659.25, 0.18, 'sine', 0.05, 0.11);
  }

  public playFavourite(added: boolean) {
    if (added) {
      this.playTone(659.25, 0.1, 'sine', 0.065, 0);
      this.playTone(880, 0.16, 'sine', 0.065, 0.065);
    } else {
      this.playTone(523.25, 0.09, 'sine', 0.045, 0, 392);
    }
  }

  public playStepComplete() {
    this.playTone(587.33, 0.1, 'triangle', 0.055, 0);
    this.playTone(783.99, 0.14, 'triangle', 0.055, 0.055);
  }

  public playCookingComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.07, idx * 0.085);
    });
  }

  public playNotify() {
    this.playTone(740, 0.12, 'sine', 0.055, 0);
    this.playTone(987.77, 0.18, 'sine', 0.05, 0.07);
  }

  // LOUD, JUICY & CLEAR "BLUP BLUP BLUP!" underwater fish bubble sound
  public playFishBlup() {
    if (!this.enabled) return;
    // Rich water splash burst
    this.playNoiseBurst(0.24, 'bandpass', 880, 0.26, 0, 1.1);
    this.playNoiseBurst(0.18, 'lowpass', 620, 0.22, 0.14, 0.9);

    const blups = [
      { start: 260, end: 840, delay: 0.0, dur: 0.13 },
      { start: 330, end: 1020, delay: 0.14, dur: 0.13 },
      { start: 400, end: 1220, delay: 0.28, dur: 0.14 },
      { start: 480, end: 1420, delay: 0.43, dur: 0.15 },
    ];
    blups.forEach((b) => {
      // Primary loud resonant sine pop
      this.playTone(b.start, b.dur, 'sine', 0.62, b.delay, b.end);
      // Warm harmonic overtone for extra presence on laptop/phone speakers
      this.playTone(b.start * 1.5, b.dur * 0.85, 'triangle', 0.28, b.delay, b.end * 1.45);
    });
  }

  // LOUD, LIVELY "KOK KOK KOK!" chicken clucking with dual-formant energy
  public playChickenKok() {
    const chain = this.getAudioChain();
    if (!chain) return;
    const { ctx, out } = chain;

    const cluckPattern = [
      { offset: 0.0, base: 310, dur: 0.12 },
      { offset: 0.16, base: 295, dur: 0.11 },
      { offset: 0.31, base: 340, dur: 0.13 },
      { offset: 0.48, base: 390, dur: 0.2 },
    ];

    cluckPattern.forEach(({ offset, base, dur }) => {
      const now = ctx.currentTime + offset;

      // Primary vocal cord sawtooth
      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(base, now);
      osc1.frequency.exponentialRampToValueAtTime(base * 1.58, now + dur * 0.38);
      osc1.frequency.exponentialRampToValueAtTime(base * 0.78, now + dur);

      // Sub-harmonic body thump for loudness on small speakers
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(base * 0.5, now);
      osc2.frequency.exponentialRampToValueAtTime(base * 0.9, now + dur * 0.45);
      osc2.frequency.exponentialRampToValueAtTime(base * 0.48, now + dur);

      // Vocal formant filter (wide Q so full punch passes through)
      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(1250, now);
      formant.frequency.exponentialRampToValueAtTime(1650, now + dur * 0.4);
      formant.Q.setValueAtTime(1.25, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.75, now + 0.014);
      env.gain.exponentialRampToValueAtTime(0.45, now + dur * 0.65);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const subEnv = ctx.createGain();
      subEnv.gain.setValueAtTime(0.0001, now);
      subEnv.gain.exponentialRampToValueAtTime(0.45, now + 0.014);
      subEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc1.connect(formant);
      formant.connect(env);
      env.connect(out);

      osc2.connect(subEnv);
      subEnv.connect(out);

      osc1.start(now);
      osc1.stop(now + dur + 0.02);
      osc2.start(now);
      osc2.stop(now + dur + 0.02);
    });
  }

  // Gentle bubbling claypot sound for little animated soup pot
  public playPotSimmer() {
    if (!this.enabled) return;
    [0, 0.1, 0.21, 0.32].forEach((delay, idx) => {
      const base = 260 + idx * 65;
      this.playTone(base, 0.1, 'sine', 0.36, delay, base * 1.9);
    });
    this.playNoiseBurst(0.3, 'lowpass', 750, 0.18, 0.02, 1.0);
  }

  // Crisp fresh herbal leaf sound for little animated pegaga leaf
  public playLeafCrunch() {
    if (!this.enabled) return;
    this.playNoiseBurst(0.11, 'bandpass', 2300, 0.35, 0, 1.8);
    this.playNoiseBurst(0.11, 'bandpass', 2900, 0.3, 0.09, 1.8);
    this.playTone(720, 0.1, 'sine', 0.22, 0.04, 1020);
  }

  // Sweet sparkling blossom chime for little animated ginger/sakura flower
  public playFlowerChime() {
    if (!this.enabled) return;
    this.playTone(987.77, 0.2, 'sine', 0.32, 0);
    this.playTone(1318.51, 0.24, 'sine', 0.28, 0.08);
    this.playTone(1567.98, 0.3, 'triangle', 0.22, 0.16);
  }

  public playEmojiSound(emoji: string) {
    if (!this.enabled) return;

    switch (emoji) {
      case '🐟': {
        this.playFishBlup();
        break;
      }
      case '🐔':
      case '🍗': {
        this.playChickenKok();
        break;
      }
      case '🍲':
      case '🥣': {
        [0, 0.09, 0.18, 0.27].forEach((delay, idx) => {
          const base = 240 + idx * 55;
          this.playTone(base, 0.09, 'sine', 0.14, delay, base * 1.85);
        });
        this.playNoiseBurst(0.28, 'lowpass', 720, 0.08, 0.02, 1);
        break;
      }
      case '🥬':
      case '🥦': {
        this.playNoiseBurst(0.09, 'bandpass', 2200, 0.16, 0, 2.2);
        this.playNoiseBurst(0.1, 'bandpass', 2800, 0.14, 0.07, 2.0);
        this.playTone(680, 0.08, 'sine', 0.08, 0.04, 880);
        break;
      }
      case '🥕':
      case '🌽': {
        this.playTone(220, 0.06, 'triangle', 0.16, 0, 120);
        this.playNoiseBurst(0.055, 'bandpass', 1800, 0.14, 0, 1.8);
        this.playTone(250, 0.06, 'triangle', 0.16, 0.11, 130);
        this.playNoiseBurst(0.055, 'bandpass', 1900, 0.14, 0.11, 1.8);
        break;
      }
      case '🍚': {
        this.playTone(880, 0.14, 'sine', 0.1, 0);
        this.playNoiseBurst(0.14, 'bandpass', 1400, 0.08, 0.04, 1.8);
        break;
      }
      case '🍎':
      case '🍌':
      case '🍊': {
        this.playTone(420, 0.08, 'sine', 0.15, 0, 920);
        this.playTone(1046.5, 0.14, 'sine', 0.09, 0.08);
        this.playTone(1318.5, 0.16, 'sine', 0.075, 0.14);
        break;
      }
      case '🥥': {
        this.playTone(390, 0.1, 'sine', 0.18, 0, 290);
        this.playTone(490, 0.1, 'sine', 0.15, 0.11, 360);
        break;
      }
      case '🥩': {
        this.playNoiseBurst(0.38, 'highpass', 2800, 0.15, 0, 0.9);
        this.playTone(320, 0.12, 'triangle', 0.09, 0.03, 240);
        break;
      }
      case '👩‍🍳': {
        this.playTone(1174.66, 0.28, 'sine', 0.14, 0);
        this.playTone(1760, 0.22, 'sine', 0.07, 0);
        break;
      }
      default: {
        this.playClick();
      }
    }
  }
}

export const soundFX = new SoundEffectsManager();
