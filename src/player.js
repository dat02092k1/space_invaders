import { CONFIG } from './config.js';
import { SPRITES } from './sprites.js';
import { drawBitmap } from './renderer.js';
import { Bullet } from './bullet.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = CONFIG.PLAYER.W;
    this.h = CONFIG.PLAYER.H;
    this.speed = CONFIG.PLAYER.SPEED;
    this.alive = true;
    this.exploding = false;
    this.explodeTimer = 0;
    this.hasActiveBullet = false;
  }

  update(dt, input) {
    if (this.exploding) {
      this.explodeTimer -= dt;
      if (this.explodeTimer <= 0) {
        this.exploding = false;
        this.alive = true;
      }
      return;
    }

    if (!this.alive) return;

    if (input.isAnyDown(CONFIG.KEYS.LEFT)) this.x -= this.speed * dt;
    if (input.isAnyDown(CONFIG.KEYS.RIGHT)) this.x += this.speed * dt;

    this.x = Math.max(0, Math.min(CONFIG.CANVAS_W - this.w, this.x));
  }

  render(ctx) {
    const scale = Math.floor(this.w / SPRITES.PLAYER[0].length);

    if (this.exploding) {
      const frame = Math.floor((1.0 - this.explodeTimer) / 0.1) % 2 === 0
        ? SPRITES.PLAYER_EXPLODE_A
        : SPRITES.PLAYER_EXPLODE_B;
      drawBitmap(ctx, frame, this.x, this.y, scale, CONFIG.PLAYER.COLOR);
    } else if (this.alive) {
      drawBitmap(ctx, SPRITES.PLAYER, this.x, this.y, scale, CONFIG.PLAYER.COLOR);
    }
  }

  shoot() {
    if (this.hasActiveBullet || !this.alive || this.exploding) return null;
    const bx = this.x + this.w / 2 - CONFIG.BULLET.W / 2;
    const by = this.y;
    this.hasActiveBullet = true;
    return new Bullet(bx, by, -CONFIG.PLAYER.BULLET_SPEED, 'player');
  }

  hit() {
    this.alive = false;
    this.exploding = true;
    this.explodeTimer = 1.0;
  }

  reset() {
    this.x = (CONFIG.CANVAS_W - this.w) / 2;
    this.y = CONFIG.CANVAS_H - CONFIG.PLAYER.Y_OFFSET - this.h;
    this.alive = true;
    this.exploding = false;
    this.explodeTimer = 0;
    this.hasActiveBullet = false;
  }
}
