import { CONFIG } from './config.js';

export class InputManager {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();

    // Flatten all key codes from CONFIG.KEYS.* for preventDefault
    this._trackedKeys = new Set(
      Object.values(CONFIG.KEYS).flat()
    );

    // Bind handlers so we can remove them in destroy()
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onBlur = this._onBlur.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  _onKeyDown(e) {
    if (!this.down.has(e.code)) {
      this.pressed.add(e.code);
    }
    this.down.add(e.code);
    if (this._trackedKeys.has(e.code)) {
      e.preventDefault();
    }
  }

  _onKeyUp(e) {
    this.down.delete(e.code);
  }

  _onBlur() {
    this.down.clear();
    this.pressed.clear();
  }

  isDown(key) {
    return this.down.has(key);
  }

  isAnyDown(keys) {
    return keys.some(k => this.down.has(k));
  }

  wasPressed(key) {
    if (this.pressed.has(key)) {
      this.pressed.delete(key);
      return true;
    }
    return false;
  }

  wasAnyPressed(keys) {
    const hit = keys.some(k => this.pressed.has(k));
    if (hit) {
      keys.forEach(k => this.pressed.delete(k));
      return true;
    }
    return false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }
}
