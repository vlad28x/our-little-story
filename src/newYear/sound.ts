export class HolidaySound {
  private ctx: AudioContext | null = null;
  private enabled: boolean;

  constructor(enabled: boolean) {
    this.enabled = enabled;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    options: { type?: OscillatorType; gain?: number; delay?: number; slideTo?: number } = {},
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + (options.delay ?? 0);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = options.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (options.slideTo) {
      osc.frequency.exponentialRampToValueAtTime(options.slideTo, now + duration);
    }

    const peak = options.gain ?? 0.08;
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(peak, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  dialClick() {
    this.playTone(420, 0.045, { type: 'triangle', gain: 0.06, slideTo: 240 });
  }

  bulbPop(lit: boolean) {
    this.playTone(lit ? 640 : 380, 0.09, {
      type: 'sine',
      gain: 0.065,
      slideTo: lit ? 820 : 300,
    });
  }

  tileRotate() {
    this.playTone(350, 0.06, { type: 'triangle', gain: 0.055, slideTo: 480 });
  }

  starTap(warm: boolean) {
    if (warm) {
      this.playTone(784, 0.22, { type: 'sine', gain: 0.075 });
      this.playTone(1175, 0.28, { type: 'sine', gain: 0.045, delay: 0.06 });
    } else {
      this.playTone(320, 0.1, { type: 'sine', gain: 0.04, slideTo: 260 });
    }
  }

  clueSolved() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.34, { type: 'sine', gain: 0.065, delay: i * 0.075 });
    });
  }

  wrongCode() {
    this.playTone(230, 0.14, { type: 'triangle', gain: 0.065, slideTo: 185 });
    this.playTone(195, 0.18, { type: 'triangle', gain: 0.055, delay: 0.11, slideTo: 165 });
  }

  unlockChime() {
    // Mechanical latch click followed by a warm festive arpeggio
    this.playTone(540, 0.05, { type: 'triangle', gain: 0.08, slideTo: 720 });
    const chord = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    chord.forEach((n, i) => {
      this.playTone(n, 0.55, { type: 'sine', gain: 0.068, delay: 0.08 + i * 0.085 });
    });
  }
}
