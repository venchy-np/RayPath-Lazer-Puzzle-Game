/**
 * Procedural Web Audio synthesizer for Raypath:
 * - Separate SFX and Ambient Background Music buses (zero external files)
 * - Lush, mind-refreshing ambient optical music (Fmaj9 -> Am9 -> Dm9 -> Cmaj9)
 * - Crisp sci-fi SFX for laser ignition, mirror click, absorber charge/fire,
 *   target chime, sequential star pops, hint pulse, streak sparkle, and UI taps.
 */

import { triggerNativeHaptic } from '../mobile/capacitorBridge';

interface ChordVoicing {
  bass: number;
  pad: number[];
  arp: number[];
}

// Warm, comforting, uplifting Cmaj9 -> Fmaj9 -> G6 -> Fmaj9 ambient progression (Hz)
// Major-key add9/6 voicings keep the atmosphere peaceful, sunlit, and comforting.
const AMBIENT_PROGRESSION: ChordVoicing[] = [
  {
    // Cmaj9 (warm grounded home)
    bass: 130.81, // C3
    pad: [196.0, 246.94, 261.63, 293.66, 329.63], // G3 B3 C4 D4 E4
    arp: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 783.99],
  },
  {
    // Fmaj9 (warm comforting lift)
    bass: 87.31, // F2
    pad: [174.61, 220.0, 261.63, 329.63, 392.0], // F3 A3 C4 E4 G4
    arp: [440.0, 523.25, 659.25, 783.99, 659.25, 523.25, 440.0, 587.33],
  },
  {
    // G6add9 (open peaceful warmth)
    bass: 98.0, // G2
    pad: [196.0, 246.94, 293.66, 329.63, 440.0], // G3 B3 D4 E4 A4
    arp: [587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 493.88],
  },
  {
    // Fmaj9 -> C gentle cadence
    bass: 110.0, // A2 warm major-6 color underneath F/C
    pad: [174.61, 220.0, 261.63, 329.63, 392.0], // F3 A3 C4 E4 G4
    arp: [523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25],
  },
];

class LaserAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicDelay: DelayNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private enabled = true;
  private volume = 0.8;
  private buttonSoundsEnabled = true;
  private hapticsEnabled = true;

  private musicEnabled = true;
  private musicVolume = 0.45;
  private musicRunning = false;
  private musicUnlocked = false;
  private musicChordTimer: number | null = null;
  private musicArpTimer: number | null = null;
  private chordIndex = 0;
  private arpIndex = 0;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? this.volume : 0, this.ctx.currentTime, 0.015);
    }
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.sfxGain && this.ctx && this.enabled) {
      this.sfxGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.015);
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusicLoop(false);
    } else if (this.musicUnlocked) {
      this.startMusicLoop();
    }
  }

  public setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.musicGain && this.ctx && this.musicEnabled) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.65, this.ctx.currentTime, 0.06);
    }
  }

  public setButtonSounds(enabled: boolean): void {
    this.buttonSoundsEnabled = enabled;
  }

  public setHaptics(enabled: boolean): void {
    this.hapticsEnabled = enabled;
  }

  /** Creates or resumes the AudioContext and initializes SFX + Music buses. */
  private initAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (!this.sfxGain) {
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.enabled ? this.volume : 0;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (!this.musicGain) {
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? this.musicVolume * 0.65 : 0;
      this.musicGain.connect(this.ctx.destination);

      // Silky warm low-pass + soft ambient echo
      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 1280;
      this.musicFilter.Q.value = 0.5;
      this.musicFilter.connect(this.musicGain);

      this.musicDelay = this.ctx.createDelay(1.2);
      this.musicDelay.delayTime.value = 0.38;
      const delayFb = this.ctx.createGain();
      delayFb.gain.value = 0.32;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1050;

      this.musicDelay.connect(delayFilter);
      delayFilter.connect(delayFb);
      delayFb.connect(this.musicDelay);
      delayFilter.connect(this.musicGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureSfx(): { ctx: AudioContext; out: GainNode } | null {
    if (!this.enabled || this.volume <= 0.001) return null;
    const ctx = this.initAudioContext();
    if (!ctx || !this.sfxGain) return null;
    this.sfxGain.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.01);
    return { ctx, out: this.sfxGain };
  }

  /** Unlock audio & start serene ambient background music after first user gesture. */
  public unlockAndStartMusic(): void {
    this.musicUnlocked = true;
    const ctx = this.initAudioContext();
    if (!ctx) return;
    if (this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  public startMusicLoop(): void {
    if (typeof window === 'undefined' || !this.musicEnabled || this.musicRunning) return;
    const ctx = this.initAudioContext();
    if (!ctx || !this.musicGain || !this.musicFilter || !this.musicDelay) return;

    this.musicRunning = true;
    this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.65, ctx.currentTime, 0.25);

    // Schedule overlapping warm comforting felt-pad chords every 6.0s (7.6s crossfade envelope)
    const playPadChord = () => {
      if (!this.musicRunning || !this.musicEnabled || !this.ctx || !this.musicFilter) return;
      const chord = AMBIENT_PROGRESSION[this.chordIndex % AMBIENT_PROGRESSION.length];
      this.chordIndex += 1;
      const now = this.ctx.currentTime;
      const chordDur = 7.6;

      // Cozy rounded warm bass anchor
      const sub = this.ctx.createOscillator();
      const subG = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(chord.bass, now);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.068, now + 1.8);
      subG.gain.linearRampToValueAtTime(0.052, now + 4.8);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + chordDur);
      sub.connect(subG);
      subG.connect(this.musicFilter);
      sub.start(now);
      sub.stop(now + chordDur + 0.12);

      // Warm sine-pad voices with gentle 2nd harmonic warmth (zero cold/harsh edges)
      chord.pad.forEach((freq, idx) => {
        if (!this.ctx || !this.musicFilter) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * (1 + (idx - 2) * 0.0014), now);
        const peak = idx === 0 ? 0.044 : idx < 3 ? 0.034 : 0.024;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 1.9 + idx * 0.14);
        g.gain.linearRampToValueAtTime(peak * 0.76, now + 4.8);
        g.gain.exponentialRampToValueAtTime(0.0001, now + chordDur);
        osc.connect(g);
        g.connect(this.musicFilter);
        osc.start(now);
        osc.stop(now + chordDur + 0.15);
      });
    };

    // Soft warm kalimba / felt-piano notes floating gently above the pad
    const playArpNote = () => {
      if (!this.musicRunning || !this.musicEnabled || !this.ctx || !this.musicFilter || !this.musicDelay) {
        return;
      }
      const chordIdx = (Math.max(0, this.chordIndex - 1)) % AMBIENT_PROGRESSION.length;
      const chord = AMBIENT_PROGRESSION[chordIdx];
      const freq = chord.arp[this.arpIndex % chord.arp.length];
      this.arpIndex += 1;

      if (Math.random() > 0.18) {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        // Soft felt attack (42ms) for a cozy, non-percussive acoustic warmth
        g.gain.linearRampToValueAtTime(0.038 + Math.random() * 0.01, now + 0.042);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

        osc.connect(g);
        g.connect(this.musicFilter);
        g.connect(this.musicDelay);
        osc.start(now);
        osc.stop(now + 1.55);

        // Gentle warm octave bloom on soft pluck
        const harm = this.ctx.createOscillator();
        const hg = this.ctx.createGain();
        harm.type = 'sine';
        harm.frequency.setValueAtTime(freq * 2, now);
        hg.gain.setValueAtTime(0.0001, now);
        hg.gain.linearRampToValueAtTime(0.009, now + 0.03);
        hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
        harm.connect(hg);
        hg.connect(this.musicFilter);
        harm.start(now);
        harm.stop(now + 0.42);
      }

      const nextMs = Math.random() < 0.32 ? 1120 : 760;
      this.musicArpTimer = window.setTimeout(playArpNote, nextMs);
    };

    playPadChord();
    this.musicChordTimer = window.setInterval(playPadChord, 6000);
    this.musicArpTimer = window.setTimeout(playArpNote, 650);
  }

  public stopMusicLoop(keepFlag = false): void {
    if (!keepFlag) {
      this.musicRunning = false;
    }
    if (this.musicChordTimer !== null) {
      window.clearInterval(this.musicChordTimer);
      this.musicChordTimer = null;
    }
    if (this.musicArpTimer !== null) {
      window.clearTimeout(this.musicArpTimer);
      this.musicArpTimer = null;
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.18);
    }
  }

  public setTabHidden(hidden: boolean): void {
    if (hidden) {
      this.stopMusicLoop(false);
    } else if (this.musicEnabled && this.musicUnlocked) {
      this.startMusicLoop();
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const duration = 0.25;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private vibrate(ms: number | number[]): void {
    if (!this.hapticsEnabled) return;
    triggerNativeHaptic(ms);
  }

  /** Subtle minimalist UI touch click for interactive buttons. */
  public playButtonTap(): void {
    if (!this.buttonSoundsEnabled) return;
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.024);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.042);

    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2600;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.018, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(out);
    src.start(now);
    src.stop(now + 0.018);
  }

  /** Crisp precision titanium click + faint glass ping when rotating a mirror. */
  public playMirrorRotate(): void {
    this.vibrate(8);
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const jitter = (Math.random() - 0.5) * 44;

    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(560 + jitter, now);
    body.frequency.exponentialRampToValueAtTime(250, now + 0.05);
    bodyGain.gain.setValueAtTime(0.11, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.062);
    body.connect(bodyGain);
    bodyGain.connect(out);
    body.start(now);
    body.stop(now + 0.068);

    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(1420 + jitter * 1.4, now);
    ping.frequency.exponentialRampToValueAtTime(1180, now + 0.07);
    pingGain.gain.setValueAtTime(0.028, now);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.078);
    ping.connect(pingGain);
    pingGain.connect(out);
    ping.start(now);
    ping.stop(now + 0.085);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 3200;
    hp.Q.value = 1.4;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.055, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.016);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(out);
    noise.start(now);
    noise.stop(now + 0.02);
  }

  public playUndo(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.075);

    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playReset(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /** Sci-fi electric plasma ignition sound when turning the laser on. */
  public playFireLaser(): void {
    this.vibrate(14);
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const plasma = ctx.createOscillator();
    const plasmaFilter = ctx.createBiquadFilter();
    const plasmaGain = ctx.createGain();
    plasma.type = 'sawtooth';
    plasma.frequency.setValueAtTime(110, now);
    plasma.frequency.exponentialRampToValueAtTime(260, now + 0.08);
    plasma.frequency.exponentialRampToValueAtTime(175, now + 0.3);

    plasmaFilter.type = 'bandpass';
    plasmaFilter.frequency.setValueAtTime(240, now);
    plasmaFilter.frequency.exponentialRampToValueAtTime(1350, now + 0.09);
    plasmaFilter.frequency.exponentialRampToValueAtTime(520, now + 0.32);
    plasmaFilter.Q.value = 3.2;

    plasmaGain.gain.setValueAtTime(0.001, now);
    plasmaGain.gain.linearRampToValueAtTime(0.095, now + 0.022);
    plasmaGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    plasma.connect(plasmaFilter);
    plasmaFilter.connect(plasmaGain);
    plasmaGain.connect(out);
    plasma.start(now);
    plasma.stop(now + 0.36);

    const core = ctx.createOscillator();
    const coreGain = ctx.createGain();
    core.type = 'sine';
    core.frequency.setValueAtTime(220, now);
    core.frequency.exponentialRampToValueAtTime(700, now + 0.085);
    core.frequency.exponentialRampToValueAtTime(410, now + 0.25);

    coreGain.gain.setValueAtTime(0.001, now);
    coreGain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    coreGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    core.connect(coreGain);
    coreGain.connect(out);
    core.start(now);
    core.stop(now + 0.3);

    const spark = ctx.createBufferSource();
    spark.buffer = this.getNoiseBuffer(ctx);
    const sparkFilter = ctx.createBiquadFilter();
    sparkFilter.type = 'highpass';
    sparkFilter.frequency.setValueAtTime(1800, now);
    sparkFilter.frequency.exponentialRampToValueAtTime(4200, now + 0.06);
    const sparkGain = ctx.createGain();
    sparkGain.gain.setValueAtTime(0.05, now);
    sparkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    spark.connect(sparkFilter);
    sparkFilter.connect(sparkGain);
    sparkGain.connect(out);
    spark.start(now);
    spark.stop(now + 0.075);
  }

  public playLaserOff(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.13);

    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playReflect(isAmber: boolean): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = isAmber ? 980 : 790;
    osc.frequency.setValueAtTime(base + (Math.random() - 0.5) * 40, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.12, now + 0.048);

    gain.gain.setValueAtTime(0.036, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playAbsorberCharge(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g1 = ctx.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(160, now);
    osc1.frequency.exponentialRampToValueAtTime(440, now + 0.44);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.exponentialRampToValueAtTime(1900, now + 0.44);
    filter.Q.value = 3.8;

    g1.gain.setValueAtTime(0.001, now);
    g1.gain.linearRampToValueAtTime(0.065, now + 0.14);
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.47);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(10, now);
    lfo.frequency.linearRampToValueAtTime(22, now + 0.44);
    lfoGain.gain.value = 0.022;
    lfo.connect(lfoGain);
    lfoGain.connect(g1.gain);

    osc1.connect(filter);
    filter.connect(g1);
    g1.connect(out);

    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(240, now);
    osc2.frequency.exponentialRampToValueAtTime(660, now + 0.44);
    g2.gain.setValueAtTime(0.001, now);
    g2.gain.linearRampToValueAtTime(0.05, now + 0.12);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc2.connect(g2);
    g2.connect(out);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);
    osc1.stop(now + 0.49);
    osc2.stop(now + 0.49);
    lfo.stop(now + 0.49);
  }

  public playAbsorberFire(): void {
    this.vibrate([12, 24, 16]);
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(155, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.22);
    subGain.gain.setValueAtTime(0.14, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    sub.connect(subGain);
    subGain.connect(out);
    sub.start(now);
    sub.stop(now + 0.26);

    [330, 660, 990].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.4, now + 0.15);
      gain.gain.setValueAtTime(idx === 0 ? 0.068 : idx === 1 ? 0.045 : 0.024, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.28);
    });
  }

  public playTargetLock(index: number): void {
    this.vibrate(14);
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;

    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const freq = pentatonic[Math.min(index, pentatonic.length - 1)];
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.45);

    const over = ctx.createOscillator();
    const oGain = ctx.createGain();
    over.type = 'sine';
    over.frequency.setValueAtTime(freq * 2, now);
    oGain.gain.setValueAtTime(0.001, now);
    oGain.gain.linearRampToValueAtTime(0.032, now + 0.01);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    over.connect(oGain);
    oGain.connect(out);
    over.start(now);
    over.stop(now + 0.3);
  }

  public playMiss(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.19);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  /** Delicate crystalline shimmer when revealing a subtle single-mirror hint. */
  public playHintPulse(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    [880, 1174.66].forEach((freq, i) => {
      const start = now + i * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.05, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.35);
    });
  }

  /** Ascending chime synced to each star popping into the victory screen. */
  public playStarPop(starIndex: number): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const freqs = [659.25, 880, 1174.66];
    const freq = freqs[Math.min(Math.max(0, starIndex), freqs.length - 1)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.068, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  /** Rich celebratory harmonic level-up fanfare with shimmering chime tail. */
  public playLevelComplete(hasStreak = false): void {
    this.vibrate([14, 30, 22]);
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const arpeggio = hasStreak
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98] // Extra spark on streak!
      : [523.25, 659.25, 783.99, 1046.5, 1318.51];

    arpeggio.forEach((freq, i) => {
      const start = now + i * 0.068;
      const isFinal = i === arpeggio.length - 1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(isFinal ? 0.095 : 0.072, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, start + (isFinal ? 0.98 : 0.56));
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + (isFinal ? 1.05 : 0.6));

      if (i >= 2) {
        const bell = ctx.createOscillator();
        const bGain = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq * 2, start);
        bGain.gain.setValueAtTime(0.001, start);
        bGain.gain.linearRampToValueAtTime(0.028, start + 0.01);
        bGain.gain.exponentialRampToValueAtTime(0.001, start + 0.44);
        bell.connect(bGain);
        bGain.connect(out);
        bell.start(start);
        bell.stop(start + 0.48);
      }
    });
  }

  public playItemPlace(): void {
    this.vibrate(10);
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.055);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.095, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playItemReturn(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.075);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playFilterCycle(): void {
    this.vibrate(8);
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720 + Math.random() * 60, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.08);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playPortalWarp(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.17);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playCombinerFire(): void {
    this.vibrate([10, 20, 14]);
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    [392, 587.33, 783.99].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, now + 0.18);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.065 : 0.045, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.32);
    });
  }

  public playWrongColor(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 620;
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.linearRampToValueAtTime(145, now + 0.14);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(lp);
    lp.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playPreview(): void {
    const audio = this.ensureSfx();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    [587.33, 880].forEach((freq, i) => {
      const start = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }
}

export const soundEngine = new LaserAudioEngine();
