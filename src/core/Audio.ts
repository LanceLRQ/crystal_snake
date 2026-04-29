import { SOUNDS, type SoundName } from '../config/SoundConfig';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private volume = 0.5;
  private muted = false;

  /** 解锁 AudioContext（需在用户交互后调用） */
  unlock(): void {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
  }

  setMuted(m: boolean): void {
    this.muted = m;
  }

  isMuted(): boolean {
    return this.muted;
  }

  playTone(name: SoundName): void {
    if (this.muted || !this.ctx) return;
    const sound = SOUNDS[name];
    if (!sound) return;

    if (sound.type === 'noise') {
      this.playNoise(sound.duration);
      return;
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.type = 'square';
    osc.frequency.value = sound.frequency;

    const vol = this.volume * 0.3;
    const now = this.ctx.currentTime;

    if ('ramp' in sound && sound.ramp === 'up') {
      gain.gain.setValueAtTime(vol * 0.3, now);
      gain.gain.linearRampToValueAtTime(vol, now + sound.duration * 0.3);
      gain.gain.linearRampToValueAtTime(0, now + sound.duration);
    } else if ('ramp' in sound && sound.ramp === 'down') {
      gain.gain.setValueAtTime(vol, now);
      gain.gain.linearRampToValueAtTime(0, now + sound.duration);
    } else {
      gain.gain.setValueAtTime(vol, now);
      gain.gain.setValueAtTime(0, now + sound.duration);
    }

    osc.start(now);
    osc.stop(now + sound.duration);
  }

  private playNoise(duration: number): void {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    source.connect(gain);
    gain.connect(this.ctx.destination);
    gain.gain.setValueAtTime(this.volume * 0.2, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);
    source.start();
  }
}
