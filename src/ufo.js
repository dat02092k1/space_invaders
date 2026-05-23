import { CONFIG } from './config.js';
import { SPRITES } from './sprites.js';
import { drawBitmap } from './renderer.js';

export class UFO {
  constructor(direction) {
    this.direction = direction;
    this.w = CONFIG.UFO.W;
    this.h = CONFIG.UFO.H;
    this.y = CONFIG.UFO.Y;
    this.x = direction === 1 ? -this.w : CONFIG.CANVAS_W;
    this.vx = CONFIG.UFO.SPEED * direction;
    this.alive = true;
    this.pointValue = CONFIG.UFO.POINTS[Math.floor(Math.random() * CONFIG.UFO.POINTS.length)];
  }

  update(dt) {
    this.x += this.vx * dt;
  }

  render(ctx) {
    const scale = Math.floor(this.w / SPRITES.UFO[0].length);
    drawBitmap(ctx, SPRITES.UFO, this.x, this.y, scale, CONFIG.UFO.COLOR);
  }

  isOffscreen() {
    return (this.vx > 0 && this.x > CONFIG.CANVAS_W) || (this.vx < 0 && this.x + this.w < 0);
  }

  getRect() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  getPointValue() {
    return this.pointValue;
  }
}
