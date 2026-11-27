// Gobble Dash — all sound is synthesized live with WebAudio. No audio files,
// no network: a tiny oscillator + gain envelope per effect, plus a cheerful
// little banjo-ish pluck loop for the run music.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.musicTimer = null;
    this.muted = false;
    this.step = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  jump() { this.tone(320, 0.14, 'triangle', 0.10, 640); }
  slide() { this.tone(220, 0.12, 'sawtooth', 0.05, 140); }
  corn() { this.tone(880, 0.09, 'sine', 0.11); this.tone(1320, 0.12, 'sine', 0.08, null, 0.06); }
  hit() { this.tone(140, 0.22, 'sawtooth', 0.16, 60); this.tone(90, 0.25, 'square', 0.08, 50, 0.02); }
  gobble() {
    // A turkey gobble: three fast descending chirps.
    [0, 0.09, 0.18].forEach((d, i) => this.tone(520 - i * 90, 0.09, 'square', 0.07, 300 - i * 40, d));
  }
  caught() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, null, i * 0.16));
  }
  escaped() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.11, null, i * 0.13));
  }
  click() { this.tone(660, 0.05, 'sine', 0.06); }

  startMusic() {
    this.ensure();
    if (!this.ctx || this.musicTimer) return;
    // Plucky autumn walk: a short looping phrase, quiet under the action.
    const phrase = [392, 0, 523, 0, 659, 587, 523, 0, 440, 0, 523, 659];
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.ctx) return;
      const note = phrase[this.step % phrase.length];
      this.step += 1;
      if (note) this.tone(note, 0.16, 'triangle', 0.035);
    }, 170);
  }

  stopMusic() {
    if (this.musicTimer) { window.clearInterval(this.musicTimer); this.musicTimer = null; }
  }
}
