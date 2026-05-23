import { CONFIG } from './config.js';

export class Bullet {
  constructor(x, y, vy, owner) {
    this.x = x;
    this.y = y;
    this.vy = vy;
    this.owner = owner;
    this.w = CONFIG.BULLET.W;
    this.h = CONFIG.BULLET.H;
    this.alive = true;
  }

  update(dt) {
    this.y += this.vy * dt;
  }

  render(ctx) {
    ctx.fillStyle = this.owner === 'player' ? CONFIG.BULLET.COLOR_PLAYER : CONFIG.BULLET.COLOR_INVADER;
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }

  isOffscreen(h) {
    return this.y + this.h < 0 || this.y > h;
  }

  getRect() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
}
