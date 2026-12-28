// Pure Web Audio API synthesized SFX & upbeat procedural marimba music loop

class AudioEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicPlaying = false;
  private musicMode: 'ambient' | 'gameplay' = 'ambient';
  private musicTimer: number | null = null;
  private stepIdx = 0;

  public configure(sfxEnabled: boolean, musicEnabled: boolean): void {
    this.sfxEnabled = sfxEnabled;
    this.musicEnabled = musicEnabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(sfxEnabled ? 0.55 : 0, this.ctx.currentTime, 0.03);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        musicEnabled ? (this.musicMode === 'gameplay' ? 0.19 : 0.11) : 0,
        this.ctx.currentTime,
        0.08,
      );
    }
    if (musicEnabled && this.ctx && !this.musicPlaying) {
      this.startMusicLoop();
    } else if (!musicEnabled && this.musicPlaying) {
      this.stopMusicLoop();
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.55 : 0;
      this.sfxGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled
        ? this.musicMode === 'gameplay'
          ? 0.19
          : 0.11
        : 0;
      this.musicGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.musicEnabled && !this.musicPlaying) {
      this.startMusicLoop();
    }
  }

  public setMusicMode(mode: 'ambient' | 'gameplay'): void {
    this.musicMode = mode;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.musicEnabled ? (mode === 'gameplay' ? 0.19 : 0.11) : 0,
        this.ctx.currentTime,
        0.12,
      );
    }
  }

  private startMusicLoop(): void {
    if (this.musicPlaying || !this.ctx || !this.musicGain) return;
    this.musicPlaying = true;
    // Playful C-major pentatonic marimba groove
    const melody = [
      523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 0,
      523.25, 0, 659.25, 880.0, 783.99, 659.25, 587.33, 0,
      440.0, 0, 523.25, 659.25, 587.33, 0, 523.25, 0,
      493.88, 523.25, 587.33, 0, 659.25, 0, 587.33, 0,
    ];
    const bass = [
      130.81, 0, 0, 0, 196.0, 0, 0, 0,
      130.81, 0, 0, 0, 196.0, 0, 164.81, 0,
      110.0, 0, 0, 0, 164.81, 0, 0, 0,
      146.83, 0, 0, 0, 196.0, 0, 0, 0,
    ];

    const tick = () => {
      if (!this.musicPlaying || !this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;
      const i = this.stepIdx % melody.length;
      const note = melody[i];
      const b = bass[i];

      if (this.musicEnabled && this.ctx.state === 'running') {
        if (note > 0 && (this.musicMode === 'gameplay' || i % 2 === 0)) {
          this.playMarimba(note, now, this.musicMode === 'gameplay' ? 0.22 : 0.14);
        }
        if (b > 0) {
          this.playBass(b, now, this.musicMode === 'gameplay' ? 0.28 : 0.15);
        }
        if (this.musicMode === 'gameplay' && i % 2 === 1) {
          this.playShaker(now, 0.045);
        }
      }

      this.stepIdx++;
      const stepMs = this.musicMode === 'gameplay' ? 175 : 230;
      this.musicTimer = window.setTimeout(tick, stepMs);
    };

    tick();
  }

  private stopMusicLoop(): void {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMarimba(freq: number, time: number, vol: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(vol, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  private playBass(freq: number, time: number, vol: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(vol, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.26);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.28);
  }

  private playShaker(time: number, vol: number): void {
    if (!this.ctx || !this.musicGain) return;
    const bufSize = Math.floor(this.ctx.sampleRate * 0.03);
    const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 5000;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start(time);
  }

  public playClick(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(840, t + 0.06);
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  public playGlobeTick(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(580, t + 0.08);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  public playWhoosh(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const dur = 0.28;
    const bufSize = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, t);
    filter.frequency.exponentialRampToValueAtTime(1900, t + dur * 0.65);
    filter.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
  }

  public playCorrect(chain: number, vip = false): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const base = scale[Math.min(chain - 1, scale.length - 1)] || 523.25;
    const notes = vip ? [base, base * 1.25, base * 1.5] : [base, base * 1.25];
    notes.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      const st = t + idx * 0.055;
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.32, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(st);
      osc.stop(st + 0.24);
    });
  }

  public playMysteryReveal(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.14);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  public playRejectGood(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [440, 660, 880].forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'square';
      const st = t + idx * 0.04;
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.09, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(st);
      osc.stop(st + 0.14);
    });
  }

  public playPaperRip(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    // Crisp paper-shredding tear burst + low thud
    const dur = 0.34;
    const bufSize = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const env = Math.sin((i / bufSize) * Math.PI);
      const jitter = (i % 90 < 24 ? 1 : 0.35);
      data[i] = (Math.random() * 2 - 1) * env * jitter;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, t);
    filter.frequency.exponentialRampToValueAtTime(900, t + dur);
    filter.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(t);

    // Low error buzz underneath
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.linearRampToValueAtTime(115, t + 0.25);
    og.gain.setValueAtTime(0.18, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(og);
    og.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.29);
  }

  public playWin(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      const st = t + idx * 0.09;
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.32, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.55);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(st);
      osc.stop(st + 0.58);
    });
  }

  public playLose(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      const st = t + idx * 0.14;
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.24, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.3);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(st);
      osc.stop(st + 0.32);
    });
  }

  public playIntroChime(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [523.25, 783.99, 1046.5].forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      const st = t + idx * 0.08;
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.2, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.45);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(st);
      osc.stop(st + 0.48);
    });
  }
}

export const audio = new AudioEngine();
