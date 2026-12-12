type SoundKind = 'move' | 'capture' | 'promote' | 'gameover' | 'illegal';

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public play(kind: SoundKind): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (kind === 'move') {
      this.tone(ctx, 180, 110, 0.06, 'triangle', 0.14, now);
    } else if (kind === 'capture') {
      this.tone(ctx, 260, 95, 0.09, 'sawtooth', 0.16, now);
      this.tone(ctx, 140, 70, 0.08, 'triangle', 0.12, now + 0.02);
    } else if (kind === 'promote') {
      this.tone(ctx, 440, 587.33, 0.12, 'sine', 0.15, now);
      this.tone(ctx, 587.33, 783.99, 0.16, 'sine', 0.14, now + 0.08);
    } else if (kind === 'gameover') {
      this.tone(ctx, 392, 392, 0.16, 'sine', 0.14, now);
      this.tone(ctx, 493.88, 493.88, 0.16, 'sine', 0.14, now + 0.12);
      this.tone(ctx, 587.33, 587.33, 0.28, 'sine', 0.16, now + 0.24);
    } else if (kind === 'illegal') {
      this.tone(ctx, 130, 95, 0.08, 'sine', 0.08, now);
    }
  }

  private tone(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }
}

export const soundEngine = new SoundEngine();
