// Cozy Café Bossa-Lounge instrumental generator using Web Audio API.
// Features a 16-bar A/B song structure (~84 BPM) with walking acoustic bass,
// syncopated warm electric piano chords, expressive singing melody phrasing,
// and ultra-soft brushed percussion for a pleasant, non-monotonous restaurant vibe.

interface SongBar {
  bassRoot: number;
  bassFifth: number;
  chord: number[];
  // 8 eighth-note melody slots per bar (null = rest, number = Hz)
  melody: (number | null)[];
  // Optional note durations in eighth-note beats
  melodyDur?: number[];
}

// 16-bar Warm Cozy Café Bossa (Key of F Major / C Major lift in Bridge)
const CAFE_SONG_BARS: SongBar[] = [
  // --- SECTION A: Warm Café Verse ---
  // Bar 1: Fmaj9
  {
    bassRoot: 87.31,
    bassFifth: 130.81,
    chord: [220.0, 261.63, 329.63, 392.0],
    melody: [523.25, null, 587.33, 659.25, null, 587.33, 523.25, null],
  },
  // Bar 2: G6/F
  {
    bassRoot: 87.31,
    bassFifth: 146.83,
    chord: [246.94, 293.66, 329.63, 392.0],
    melody: [493.88, null, 587.33, 659.25, 783.99, null, 659.25, null],
  },
  // Bar 3: Em7
  {
    bassRoot: 82.41,
    bassFifth: 123.47,
    chord: [196.0, 246.94, 293.66, 392.0],
    melody: [null, 659.25, 587.33, 523.25, 493.88, null, 440.0, null],
  },
  // Bar 4: Am9
  {
    bassRoot: 110.0,
    bassFifth: 164.81,
    chord: [246.94, 261.63, 329.63, 392.0],
    melody: [523.25, null, null, 440.0, 493.88, 523.25, null, null],
  },
  // Bar 5: Dm9
  {
    bassRoot: 73.42,
    bassFifth: 110.0,
    chord: [174.61, 220.0, 261.63, 329.63],
    melody: [440.0, 523.25, null, 587.33, 659.25, null, 587.33, 523.25],
  },
  // Bar 6: G13
  {
    bassRoot: 98.0,
    bassFifth: 146.83,
    chord: [174.61, 246.94, 329.63, 392.0],
    melody: [587.33, null, 493.88, 587.33, 659.25, null, null, null],
  },
  // Bar 7: Cmaj9
  {
    bassRoot: 65.41,
    bassFifth: 98.0,
    chord: [196.0, 246.94, 293.66, 329.63],
    melody: [null, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, null],
  },
  // Bar 8: C7sus4 -> turnaround
  {
    bassRoot: 65.41,
    bassFifth: 116.54,
    chord: [174.61, 233.08, 293.66, 392.0],
    melody: [523.25, null, 440.0, null, 392.0, null, null, 440.0],
  },

  // --- SECTION B: Sweet Uplifting Bistro Chorus ---
  // Bar 9: Bbmaj7
  {
    bassRoot: 116.54,
    bassFifth: 174.61,
    chord: [220.0, 261.63, 293.66, 349.23],
    melody: [587.33, null, 698.46, null, 659.25, 587.33, 523.25, null],
  },
  // Bar 10: C/Bb
  {
    bassRoot: 116.54,
    bassFifth: 196.0,
    chord: [196.0, 261.63, 329.63, 392.0],
    melody: [null, 523.25, 659.25, 783.99, null, 659.25, 587.33, null],
  },
  // Bar 11: Am7
  {
    bassRoot: 110.0,
    bassFifth: 164.81,
    chord: [196.0, 246.94, 261.63, 329.63],
    melody: [659.25, 587.33, 523.25, null, 440.0, 523.25, 659.25, null],
  },
  // Bar 12: Dm9
  {
    bassRoot: 73.42,
    bassFifth: 110.0,
    chord: [174.61, 220.0, 261.63, 329.63],
    melody: [587.33, null, null, 523.25, 440.0, null, 392.0, null],
  },
  // Bar 13: Gm9
  {
    bassRoot: 98.0,
    bassFifth: 146.83,
    chord: [174.61, 220.0, 233.08, 293.66],
    melody: [440.0, 466.16, 523.25, null, 587.33, null, 523.25, 466.16],
  },
  // Bar 14: C9sus4
  {
    bassRoot: 65.41,
    bassFifth: 98.0,
    chord: [174.61, 233.08, 293.66, 392.0],
    melody: [440.0, null, 466.16, 523.25, 587.33, null, 659.25, null],
  },
  // Bar 15: Fmaj9
  {
    bassRoot: 87.31,
    bassFifth: 130.81,
    chord: [220.0, 261.63, 329.63, 392.0],
    melody: [698.46, null, 659.25, 587.33, 523.25, null, 440.0, null],
  },
  // Bar 16: C11 resolve gently back to Bar 1
  {
    bassRoot: 65.41,
    bassFifth: 130.81,
    chord: [174.61, 233.08, 293.66, 349.23],
    melody: [392.0, null, 440.0, 523.25, null, null, null, null],
  },
];

class AmbientRestaurantMusic {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private warmthFilter: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timerId: number | null = null;
  private eighthStep = 0;
  private enabled = true;
  private playing = false;
  private ducked = false;
  private userVolume = 65; // 0 to 100

  private readonly maxBaseVolume = 0.78;
  private readonly duckFactor = 0.16;
  private readonly eighthMs = 340; // ~88 BPM gentle bossa groove (8 eighth-notes per bar = 2.72s)

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      // Master smooth gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      // Soft compressor keeps mix rich, full, & loud without clipping
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-10, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(3, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.01, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.22, this.ctx.currentTime);

      // Warm café tone filter (pleasant midrange clarity, zero harsh highs)
      this.warmthFilter = this.ctx.createBiquadFilter();
      this.warmthFilter.type = 'lowpass';
      this.warmthFilter.frequency.setValueAtTime(1900, this.ctx.currentTime);
      this.warmthFilter.Q.setValueAtTime(0.55, this.ctx.currentTime);

      // Cozy room stereo-like slap/echo
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.setValueAtTime(0.32, this.ctx.currentTime);
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.setValueAtTime(0.22, this.ctx.currentTime);

      const delayWet = this.ctx.createGain();
      delayWet.gain.setValueAtTime(0.24, this.ctx.currentTime);

      this.warmthFilter.connect(this.masterGain);
      this.warmthFilter.connect(this.delayNode);
      this.delayNode.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      this.delayNode.connect(delayWet);
      delayWet.connect(this.masterGain);

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      // Build soft noise buffer for subtle brushed shaker percussion
      const bufSize = Math.floor(this.ctx.sampleRate * 0.08);
      this.noiseBuffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private playTone(
    freq: number,
    startTime: number,
    durationSec: number,
    peakGain: number,
    wave: OscillatorType = 'sine',
    attackSec = 0.025,
    detuneCents = 0
  ) {
    if (!this.ctx || !this.warmthFilter) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);
    if (detuneCents !== 0) {
      osc.detune.setValueAtTime(detuneCents, startTime);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(this.warmthFilter);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.06);
  }

  private playBrushShaker(startTime: number, accent: boolean) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(accent ? 3400 : 2600, startTime);
    bp.Q.setValueAtTime(1.4, startTime);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(accent ? 0.045 : 0.022, startTime);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.07);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);

    src.start(startTime);
    src.stop(startTime + 0.08);
  }

  private playChordStrum(chord: number[], startTime: number, durationSec: number, velocity: number) {
    chord.forEach((freq, i) => {
      const offset = i * 0.028;
      // Rhodes / nylon bell transient + warm body
      this.playTone(freq, startTime + offset, durationSec, 0.125 * velocity, 'triangle', 0.022, -3);
      this.playTone(freq, startTime + offset, durationSec * 0.85, 0.095 * velocity, 'sine', 0.018, 4);
    });
  }

  private scheduleTick() {
    if (!this.enabled || !this.playing) return;
    const ctx = this.ensureGraph();
    if (!ctx) return;

    const totalEighths = CAFE_SONG_BARS.length * 8;
    const pos = this.eighthStep % totalEighths;
    const barIdx = Math.floor(pos / 8);
    const beatInBar = pos % 8; // 0..7 (8 eighth notes per bar)
    this.eighthStep = (this.eighthStep + 1) % totalEighths;

    const bar = CAFE_SONG_BARS[barIdx];
    const now = ctx.currentTime + 0.04;

    // 1. Acoustic Upright Bass Bossa Groove (beats 0, 3, 4, 7)
    if (beatInBar === 0) {
      this.playTone(bar.bassRoot, now, 0.92, 0.46, 'sine', 0.02);
      this.playTone(bar.bassRoot * 2, now, 0.35, 0.08, 'triangle', 0.015);
    } else if (beatInBar === 3) {
      this.playTone(bar.bassFifth, now, 0.36, 0.3, 'sine', 0.018);
    } else if (beatInBar === 4) {
      this.playTone(bar.bassFifth, now, 0.82, 0.38, 'sine', 0.02);
    } else if (beatInBar === 7) {
      // Gentle pickup note into next chord
      const nextBar = CAFE_SONG_BARS[(barIdx + 1) % CAFE_SONG_BARS.length];
      const pickupFreq = (bar.bassRoot + nextBar.bassRoot) * 0.5;
      this.playTone(pickupFreq, now, 0.3, 0.22, 'sine', 0.015);
    }

    // 2. Syncopated Bossa-Lounge Electric Piano Comping
    if (beatInBar === 0) {
      this.playChordStrum(bar.chord, now, 1.05, 1.0);
    } else if (beatInBar === 3) {
      this.playChordStrum(bar.chord, now, 0.65, 0.72);
    } else if (beatInBar === 6) {
      this.playChordStrum(bar.chord, now, 0.72, 0.62);
    }

    // 3. Expressive Singing Café Lead Melody (Flute / Warm Bell-Piano blend)
    const melFreq = bar.melody[beatInBar];
    if (melFreq) {
      // Determine how long until next note or rest for expressive phrasing
      const isLong = beatInBar + 1 < 8 && bar.melody[beatInBar + 1] === null;
      const dur = isLong ? 0.78 : 0.42;
      this.playTone(melFreq, now, dur, 0.21, 'sine', 0.032, 0);
      this.playTone(melFreq, now, dur * 0.75, 0.075, 'triangle', 0.04, 5);
    }

    // 4. Ultra-soft Brushed Café Shaker on subtle groove
    if (beatInBar % 2 === 1 || beatInBar === 0) {
      this.playBrushShaker(now, beatInBar === 2 || beatInBar === 6);
    }
  }

  private updateTargetGain() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const normalized = Math.max(0, Math.min(100, this.userVolume)) / 100;
    const scaled = Math.pow(normalized, 1.05) * this.maxBaseVolume;
    const target =
      !this.enabled || !this.playing || scaled <= 0.0001
        ? 0.0001
        : this.ducked
          ? Math.max(0.0001, scaled * this.duckFactor)
          : scaled;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.16);
  }

  public start() {
    if (!this.enabled) return;
    const ctx = this.ensureGraph();
    if (!ctx) return;

    if (this.playing) {
      this.updateTargetGain();
      return;
    }

    this.playing = true;
    this.updateTargetGain();
    this.scheduleTick();

    this.timerId = window.setInterval(() => {
      this.scheduleTick();
    }, this.eighthMs);
  }

  public stop() {
    this.playing = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.updateTargetGain();
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (val) {
      this.start();
    } else {
      this.stop();
    }
  }

  public setVolume(val: number) {
    this.userVolume = Math.max(0, Math.min(100, Math.round(val)));
    this.updateTargetGain();
  }

  public getVolume() {
    return this.userVolume;
  }

  public setDucked(ducked: boolean) {
    this.ducked = ducked;
    this.updateTargetGain();
  }

  public isPlaying() {
    return this.playing && this.enabled && this.userVolume > 0;
  }
}

export const ambientMusic = new AmbientRestaurantMusic();
