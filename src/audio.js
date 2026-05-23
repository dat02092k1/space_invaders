import { CONFIG } from './config.js';

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ufoOsc = null;
    this.marchStepCounter = 0;

    try {
      this.muted = localStorage.getItem(CONFIG.MUTED_STORAGE_KEY) === '1';
    } catch {}
  }

  ensureContext() {
    if (this.ctx === null) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : CONFIG.AUDIO.MASTER_VOLUME;
        this.master.connect(this.ctx.destination);
      } catch (e) {
        console.warn('Audio unavailable:', e);
        this.ctx = null;
      }
    }
  }

  _tone(freq, duration, type = 'square', endFreq = null) {
    if (this.ctx === null) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.master);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.linearRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.5, now + 0.01);
    gain.gain.linearRampToValueAtTime(0, now + duration);
    osc.start(now);
    osc.stop(now + duration);
  }

  play(name) {
    if (this.ctx === null) return;
    switch (name) {
      case 'shoot':
        this._tone(600, 0.1, 'square', 200);
        break;
      case 'invaderExplode':
        this._tone(150, 0.2, 'sawtooth');
        break;
      case 'playerExplode':
        this._tone(800, 0.5, 'sawtooth', 100);
        break;
      case 'march1':
        this._tone(110, 0.08, 'square');
        break;
      case 'march2':
        this._tone(95, 0.08, 'square');
        break;
      case 'march3':
        this._tone(82, 0.08, 'square');
        break;
      case 'march4':
        this._tone(73, 0.08, 'square');
        break;
      case 'ufoExplode':
        this._tone(400, 0.4, 'sawtooth', 100);
        break;
    }
  }

  playMarchStep() {
    const names = ['march1', 'march2', 'march3', 'march4'];
    this.play(names[this.marchStepCounter % 4]);
    this.marchStepCounter++;
  }

  startUfoLoop() {
    if (this.ctx === null || this.ufoOsc !== null) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 600;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.3;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 8;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 100;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    lfo.start();
    this.ufoOsc = { osc, gain, lfo, lfoGain };
  }

  stopUfoLoop() {
    if (this.ufoOsc) {
      try {
        this.ufoOsc.osc.stop();
        this.ufoOsc.lfo.stop();
        this.ufoOsc.osc.disconnect();
        this.ufoOsc.lfo.disconnect();
        this.ufoOsc.gain.disconnect();
        this.ufoOsc.lfoGain.disconnect();
      } catch {}
      this.ufoOsc = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) {
      this.master.gain.value = muted ? 0 : CONFIG.AUDIO.MASTER_VOLUME;
    }
    try {
      localStorage.setItem(CONFIG.MUTED_STORAGE_KEY, muted ? '1' : '0');
    } catch {}
  }

  toggleMuted() {
    this.setMuted(!this.muted);
    return this.muted;
  }
}
