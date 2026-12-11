import cowMp3Url from '../assets/cow.mp3';
import cuckooMp3Url from '../assets/cuckoo.mp3';
import curlewMp3Url from '../assets/Curlew.mp3';
import elephantMp3Url from '../assets/elephant.mp3';
import goatMp3Url from '../assets/Goat.mp3';
import horseMp3Url from '../assets/horse.mp3';
import peacockMp3Url from '../assets/tanweraman-peacock-call-sound-effect-238053.mp3';
import {
  CreatureKey,
  SWARAS,
  SaptakId,
  SoundMode,
  getSwaraFrequency,
} from '../data/musicData';

interface ActiveHarmoniumVoice {
  stop: (fadeSec?: number) => void;
  updateFrequency: (freq: number) => void;
}

interface ActiveNatureHandle {
  stop: (fadeSec?: number) => void;
}

const SAMPLE_URLS: Record<CreatureKey, string> = {
  peacock: peacockMp3Url,
  cow: cowMp3Url,
  goat: goatMp3Url,
  curlew: curlewMp3Url,
  koel: cuckooMp3Url,
  horse: horseMp3Url,
  elephant: elephantMp3Url,
};

class HarmoniumAudioEngine {
  private ctx: AudioContext | null = null;
  private outputBus: GainNode | null = null;
  private maleReedWave: PeriodicWave | null = null;
  private bassReedWave: PeriodicWave | null = null;
  private bellowsAirBuffer: AudioBuffer | null = null;

  // MP3 sample caches + auto-normalized loudness gains for Prakritik Swara creatures
  private sampleRawPromises = new Map<CreatureKey, Promise<ArrayBuffer | null>>();
  private sampleBuffers = new Map<CreatureKey, AudioBuffer>();
  private sampleGains = new Map<CreatureKey, number>();
  private sampleDecodePromises = new Map<CreatureKey, Promise<AudioBuffer | null>>();

  // Live musical state
  private soundMode: SoundMode = 'harmonium';
  private scaleSemitone = 0; // C / সাদা ১
  private saptak: SaptakId = 'madhya';

  // Latched manual key state (0..12 for all 12 Swaras + Upper Sa, or null)
  private latchedSwaraIndex: number | null = null;
  private playSessionId = 0;
  private activeHarmoniumVoice: ActiveHarmoniumVoice | null = null;
  private activeNatureHandle: ActiveNatureHandle | null = null;
  private natureLoopTimer: number | null = null;

  private wakeAudioBound: (() => void) | null = null;
  private visibilityBound: (() => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.wakeAudioBound = () => {
        if (this.ctx && this.ctx.state !== 'running') {
          void this.ctx.resume().catch(() => {});
        }
      };
      this.visibilityBound = () => {
        if (document.visibilityState === 'visible') {
          this.wakeAudioBound?.();
        }
      };
      window.addEventListener('focus', this.wakeAudioBound);
      document.addEventListener('visibilitychange', this.visibilityBound);

      if (typeof fetch !== 'undefined') {
        window.setTimeout(() => {
          for (const [key, url] of Object.entries(SAMPLE_URLS) as Array<[CreatureKey, string]>) {
            if (!this.sampleRawPromises.has(key)) {
              this.sampleRawPromises.set(
                key,
                fetch(url)
                  .then((res) => (res.ok ? res.arrayBuffer() : null))
                  .catch(() => null)
              );
            }
          }
        }, 60);
      }
    }
  }

  private ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 16;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.12;

      const masterGain = this.ctx.createGain();
      masterGain.gain.value = 0.9;

      this.outputBus = this.ctx.createGain();
      this.outputBus.gain.value = 1.0;

      this.outputBus.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(this.ctx.destination);

      this.maleReedWave = this.createMaleReedWave(this.ctx);
      this.bassReedWave = this.createBassReedWave(this.ctx);
      this.bellowsAirBuffer = this.createBellowsAirBuffer(this.ctx);
      // Clear cached AudioBuffers if context had to be recreated
      this.sampleBuffers.clear();
      this.sampleDecodePromises.clear();
    }

    if (this.ctx.state !== 'running') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureSampleBuffer(creature: CreatureKey): Promise<AudioBuffer | null> {
    const existing = this.sampleBuffers.get(creature);
    if (existing) return Promise.resolve(existing);

    const inFlight = this.sampleDecodePromises.get(creature);
    if (inFlight) return inFlight;

    const url = SAMPLE_URLS[creature];
    if (!url) return Promise.resolve(null);

    const ctx = this.ensureContext();
    let rawPromise = this.sampleRawPromises.get(creature);
    if (!rawPromise) {
      rawPromise = fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .catch(() => null);
      this.sampleRawPromises.set(creature, rawPromise);
    }

    const decodePromise = rawPromise
      .then((raw) => {
        if (!raw) return null;
        return ctx.decodeAudioData(raw.slice(0));
      })
      .then((decoded) => {
        if (decoded) {
          this.sampleBuffers.set(creature, decoded);
          this.sampleGains.set(creature, this.computeNormalizedGain(decoded));
        }
        return decoded;
      })
      .catch(() => null);

    this.sampleDecodePromises.set(creature, decodePromise);
    return decodePromise;
  }

  private computeNormalizedGain(buffer: AudioBuffer): number {
    const TARGET_RMS = 0.145;
    const SILENCE_THRESHOLD = 0.015;
    let sumSquares = 0;
    let activeSamples = 0;
    let peak = 0;

    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < data.length; i += 4) {
        const abs = Math.abs(data[i]);
        if (abs > peak) peak = abs;
        if (abs >= SILENCE_THRESHOLD) {
          sumSquares += abs * abs;
          activeSamples++;
        }
      }
    }

    if (activeSamples === 0 || peak < 0.001) {
      return 0.9;
    }

    const activeRms = Math.sqrt(sumSquares / activeSamples);
    const rmsGain = TARGET_RMS / Math.max(activeRms, 0.01);
    const peakCeiling = 0.94 / peak;
    return Math.min(2.2, Math.max(0.32, Math.min(rmsGain, peakCeiling)));
  }

  // Authentic Kolkata Male (নর) brass free-reed harmonic profile
  private createMaleReedWave(ctx: AudioContext): PeriodicWave {
    const harmonics = [
      0,
      1.0,    // 1st (fundamental)
      0.86,   // 2nd (warm octave body)
      0.74,   // 3rd (woody nasal fifth)
      0.56,   // 4th
      0.46,   // 5th (brass reed presence)
      0.34,   // 6th
      0.27,   // 7th
      0.20,   // 8th
      0.145,  // 9th
      0.105,  // 10th
      0.075,  // 11th
      0.052,  // 12th
      0.036,  // 13th
      0.024,  // 14th
      0.016,  // 15th
      0.010,  // 16th
    ];
    const real = new Float32Array(harmonics.length);
    const imag = new Float32Array(harmonics.length);
    for (let i = 1; i < harmonics.length; i++) {
      imag[i] = harmonics[i];
      // Slight phase asymmetry models brass tongue vibrating in a rectangular reed slot
      real[i] = i % 2 === 1 ? harmonics[i] * 0.11 : -harmonics[i] * 0.04;
    }
    return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  }

  // Deeper Kharaj / Bass (খরজ) brass free-reed profile for warm lower-octave body
  private createBassReedWave(ctx: AudioContext): PeriodicWave {
    const harmonics = [
      0,
      1.0,
      0.78,
      0.58,
      0.38,
      0.26,
      0.17,
      0.11,
      0.07,
      0.045,
      0.028,
      0.016,
      0.009,
    ];
    const real = new Float32Array(harmonics.length);
    const imag = new Float32Array(harmonics.length);
    for (let i = 1; i < harmonics.length; i++) {
      imag[i] = harmonics[i];
      real[i] = i % 2 === 1 ? harmonics[i] * 0.08 : 0;
    }
    return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  }

  // Soft pre-rendered wooden bellows airflow texture (looped at ultra-low level)
  private createBellowsAirBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.75);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Gentle pink/brown smoothing so airflow sounds woody, never hissy
      last = last * 0.82 + white * 0.18;
      data[i] = last;
    }
    // Smooth loop boundary crossfade to avoid any seam click
    const fadeSamples = Math.min(256, Math.floor(length / 8));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      data[i] = data[i] * t + data[length - fadeSamples + i] * (1 - t);
    }
    return buffer;
  }

  private getFrequencyForSwara(swaraIndex: number): number {
    const swara = SWARAS[swaraIndex] ?? SWARAS[0];
    return getSwaraFrequency(this.scaleSemitone, this.saptak, swara.semitoneOffset);
  }

  private getPitchRatioForCreature(swaraIndex: number): number {
    const swara = SWARAS[swaraIndex] ?? SWARAS[0];
    const freq = this.getFrequencyForSwara(swaraIndex);
    const refFreq = getSwaraFrequency(0, 'madhya', swara.referenceOffset);
    const rawRatio = freq / refFreq;
    return Math.min(1.42, Math.max(0.74, Math.pow(rawRatio, 0.42)));
  }

  // =========================================================================
  // AUTHENTIC KOLKATA BASS-MALE HARMONIUM FREE-REED VOICE (CLEAN TEARDOWN)
  // =========================================================================
  private createHarmoniumVoice(freq: number): ActiveHarmoniumVoice {
    const ctx = this.ensureContext();
    const t0 = ctx.currentTime;

    // Register-aware Bass/Male reed weighting (keeps Tara Saptak warm, Madhya rich)
    const registerNorm = Math.min(1, Math.max(0, (freq - 196) / 540));
    const bassWeight = 0.34 + registerNorm * 0.14;
    const jaliCutoff = Math.min(3150, Math.max(1550, freq * (5.8 - registerNorm * 1.3)));

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, t0);
    voiceGain.gain.exponentialRampToValueAtTime(0.36, t0 + 0.032);

    // Wooden jali cover low-pass (tames harsh upper fizz like real teak harmonium lid)
    const jaliLowpass = ctx.createBiquadFilter();
    jaliLowpass.type = 'lowpass';
    jaliLowpass.frequency.setValueAtTime(jaliCutoff, t0);
    jaliLowpass.Q.value = 0.72;

    // Teak wooden bellows chamber warmth
    const woodChamber = ctx.createBiquadFilter();
    woodChamber.type = 'peaking';
    woodChamber.frequency.value = 335;
    woodChamber.Q.value = 1.1;
    woodChamber.gain.value = 3.1;

    // Brass free-reed vocal nasal formant
    const reedFormant = ctx.createBiquadFilter();
    reedFormant.type = 'peaking';
    reedFormant.frequency.value = 1040;
    reedFormant.Q.value = 1.45;
    reedFormant.gain.value = 2.7;

    // Male Reed 1 (dead-accurate fundamental pitch with subtle 24ms bellows catch bloom)
    const oscMale1 = ctx.createOscillator();
    oscMale1.setPeriodicWave(this.maleReedWave!);
    oscMale1.frequency.setValueAtTime(freq, t0);
    oscMale1.detune.setValueAtTime(-3.8, t0);
    oscMale1.detune.linearRampToValueAtTime(0, t0 + 0.024);
    const gainMale1 = ctx.createGain();
    gainMale1.gain.value = 0.58;

    // Male Reed 2 (tight Palitana singing chorus — warm organic shimmer without pitch blur)
    const oscMale2 = ctx.createOscillator();
    oscMale2.setPeriodicWave(this.maleReedWave!);
    oscMale2.frequency.setValueAtTime(freq, t0);
    oscMale2.detune.setValueAtTime(-2.0, t0);
    oscMale2.detune.linearRampToValueAtTime(1.85, t0 + 0.026);
    const gainMale2 = ctx.createGain();
    gainMale2.gain.value = 0.42;

    // Bass / Kharaj Reed (exact lower octave wooden resonance)
    const oscBass = ctx.createOscillator();
    oscBass.setPeriodicWave(this.bassReedWave!);
    oscBass.frequency.setValueAtTime(freq * 0.5, t0);
    oscBass.detune.setValueAtTime(-4.2, t0);
    oscBass.detune.linearRampToValueAtTime(-0.85, t0 + 0.028);
    const gainBass = ctx.createGain();
    gainBass.gain.value = bassWeight;

    // Ultra-subtle wooden bellows airflow breath
    const airSource = ctx.createBufferSource();
    airSource.buffer = this.bellowsAirBuffer!;
    airSource.loop = true;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = Math.min(1300, Math.max(680, freq * 2.2));
    airFilter.Q.value = 1.6;
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, t0);
    airGain.gain.linearRampToValueAtTime(0.024, t0 + 0.018);
    airGain.gain.exponentialRampToValueAtTime(0.011, t0 + 0.09);

    oscMale1.connect(gainMale1);
    oscMale2.connect(gainMale2);
    oscBass.connect(gainBass);

    gainMale1.connect(jaliLowpass);
    gainMale2.connect(jaliLowpass);
    gainBass.connect(jaliLowpass);

    airSource.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(voiceGain);

    jaliLowpass.connect(woodChamber);
    woodChamber.connect(reedFormant);
    reedFormant.connect(voiceGain);
    voiceGain.connect(this.outputBus!);

    oscMale1.start(t0);
    oscMale2.start(t0);
    oscBass.start(t0);
    airSource.start(t0);

    let stopped = false;

    const stop = (fadeSec = 0.052) => {
      if (stopped) return;
      stopped = true;
      const now = ctx.currentTime;
      const safeFade = Math.max(0.02, fadeSec);
      try {
        voiceGain.gain.cancelScheduledValues(now);
        voiceGain.gain.setValueAtTime(Math.max(0.0001, voiceGain.gain.value), now);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + safeFade);
        const endAt = now + safeFade + 0.025;
        oscMale1.stop(endAt);
        oscMale2.stop(endAt);
        oscBass.stop(endAt);
        airSource.stop(endAt);
        window.setTimeout(() => {
          try {
            voiceGain.disconnect();
            reedFormant.disconnect();
            woodChamber.disconnect();
            jaliLowpass.disconnect();
            airGain.disconnect();
            airFilter.disconnect();
            airSource.disconnect();
          } catch {
            // Already disconnected
          }
        }, Math.ceil((safeFade + 0.06) * 1000));
      } catch {
        // Ignore already-stopped nodes
      }
    };

    const updateFrequency = (newFreq: number) => {
      if (stopped) return;
      const now = ctx.currentTime;
      const nextReg = Math.min(1, Math.max(0, (newFreq - 196) / 540));
      const nextBass = 0.34 + nextReg * 0.14;
      const nextCutoff = Math.min(3150, Math.max(1550, newFreq * (5.8 - nextReg * 1.3)));

      oscMale1.frequency.setTargetAtTime(newFreq, now, 0.022);
      oscMale2.frequency.setTargetAtTime(newFreq, now, 0.022);
      oscBass.frequency.setTargetAtTime(newFreq * 0.5, now, 0.022);
      gainBass.gain.setTargetAtTime(nextBass, now, 0.03);
      jaliLowpass.frequency.setTargetAtTime(nextCutoff, now, 0.03);
      airFilter.frequency.setTargetAtTime(
        Math.min(1300, Math.max(680, newFreq * 2.2)),
        now,
        0.03
      );
    };

    return { stop, updateFrequency };
  }

  // =========================================================================
  // PRAKRITIK SWARA (AUTO-NORMALIZED MP3 PLAYBACK WITH SAFE LOOPING)
  // =========================================================================
  private startNatureLoop(swaraIndex: number, sessionId: number): void {
    this.stopNatureLoop(0.035);
    const creature = (SWARAS[swaraIndex] ?? SWARAS[0]).creatureKey;

    const playOnce = (buffer: AudioBuffer) => {
      if (
        this.playSessionId !== sessionId ||
        this.latchedSwaraIndex !== swaraIndex ||
        this.soundMode !== 'nature'
      ) {
        return;
      }

      const ctx = this.ensureContext();
      const startTime = ctx.currentTime;
      const pitchRatio = this.getPitchRatioForCreature(swaraIndex);
      const playbackRate = Math.min(1.2, Math.max(0.86, Math.pow(pitchRatio, 0.5)));
      const d = buffer.duration / playbackRate;
      const targetGain = this.sampleGains.get(creature) ?? 0.9;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.setValueAtTime(playbackRate, startTime);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(targetGain, startTime + Math.min(0.02, d * 0.1));
      if (d > 0.08) {
        env.gain.setValueAtTime(targetGain, startTime + Math.max(0.02, d - 0.05));
        env.gain.exponentialRampToValueAtTime(0.0001, startTime + d);
      }

      source.connect(env);
      env.connect(this.outputBus!);

      let stopped = false;
      const cleanup = () => {
        try {
          source.disconnect();
          env.disconnect();
        } catch {
          // Already disconnected
        }
      };

      const stop = (fadeSec = 0.04) => {
        if (stopped) return;
        stopped = true;
        const now = ctx.currentTime;
        const safeFade = Math.max(0.015, fadeSec);
        try {
          env.gain.cancelScheduledValues(now);
          env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), now);
          env.gain.exponentialRampToValueAtTime(0.0001, now + safeFade);
          source.stop(now + safeFade + 0.02);
        } catch {
          // Node already ended
        }
        window.setTimeout(cleanup, Math.ceil((safeFade + 0.05) * 1000));
      };

      this.activeNatureHandle = { stop };

      source.onended = () => {
        cleanup();
        if (
          stopped ||
          this.playSessionId !== sessionId ||
          this.latchedSwaraIndex !== swaraIndex ||
          this.soundMode !== 'nature'
        ) {
          return;
        }
        // Clean natural breathing pause before looping next call
        this.natureLoopTimer = window.setTimeout(() => {
          playOnce(buffer);
        }, 420);
      };

      source.start(startTime);
    };

    const cached = this.sampleBuffers.get(creature);
    if (cached) {
      playOnce(cached);
      return;
    }

    void this.ensureSampleBuffer(creature).then((decoded) => {
      if (decoded) {
        playOnce(decoded);
      }
    });
  }

  private stopNatureLoop(fadeSec = 0.04): void {
    if (this.natureLoopTimer !== null) {
      window.clearTimeout(this.natureLoopTimer);
      this.natureLoopTimer = null;
    }
    if (this.activeNatureHandle) {
      this.activeNatureHandle.stop(fadeSec);
      this.activeNatureHandle = null;
    }
  }

  // =========================================================================
  // CONTINUOUS LATCHING PLAYBACK & SILENCING
  // =========================================================================
  public latchSwara(swaraIndex: number): void {
    this.ensureContext();
    this.playSessionId++;
    this.latchedSwaraIndex = swaraIndex;
    this.startLatchedVoice(this.playSessionId);
  }

  private startLatchedVoice(sessionId: number): void {
    if (this.latchedSwaraIndex === null) return;
    const swaraIndex = this.latchedSwaraIndex;

    if (this.soundMode === 'harmonium') {
      this.stopNatureLoop(0.045);
      const oldVoice = this.activeHarmoniumVoice;
      const freq = this.getFrequencyForSwara(swaraIndex);
      const newVoice = this.createHarmoniumVoice(freq);
      this.activeHarmoniumVoice = newVoice;
      if (oldVoice) {
        oldVoice.stop(0.044);
      }
    } else {
      if (this.activeHarmoniumVoice) {
        this.activeHarmoniumVoice.stop(0.055);
        this.activeHarmoniumVoice = null;
      }
      this.startNatureLoop(swaraIndex, sessionId);
    }
  }

  public stopNote(): void {
    this.playSessionId++;
    this.latchedSwaraIndex = null;
    if (this.activeHarmoniumVoice) {
      this.activeHarmoniumVoice.stop(0.05);
      this.activeHarmoniumVoice = null;
    }
    this.stopNatureLoop(0.04);
  }

  // =========================================================================
  // REAL-TIME SEAMLESS PARAMETER UPDATES
  // =========================================================================
  public setSoundMode(mode: SoundMode): void {
    if (this.soundMode === mode) return;
    this.soundMode = mode;

    if (this.latchedSwaraIndex !== null) {
      this.playSessionId++;
      this.startLatchedVoice(this.playSessionId);
    }
  }

  public setScale(scaleSemitone: number): void {
    if (this.scaleSemitone === scaleSemitone) return;
    this.scaleSemitone = scaleSemitone;
    this.updateLivePitch();
  }

  public setSaptak(saptak: SaptakId): void {
    if (this.saptak === saptak) return;
    this.saptak = saptak;
    this.updateLivePitch();
  }

  private updateLivePitch(): void {
    if (this.latchedSwaraIndex === null) return;
    if (this.soundMode === 'harmonium' && this.activeHarmoniumVoice) {
      const newFreq = this.getFrequencyForSwara(this.latchedSwaraIndex);
      this.activeHarmoniumVoice.updateFrequency(newFreq);
    }
  }

  public dispose(): void {
    this.stopNote();
    if (this.wakeAudioBound) {
      window.removeEventListener('focus', this.wakeAudioBound);
      this.wakeAudioBound = null;
    }
    if (this.visibilityBound) {
      document.removeEventListener('visibilitychange', this.visibilityBound);
      this.visibilityBound = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const harmoniumEngine = new HarmoniumAudioEngine();
