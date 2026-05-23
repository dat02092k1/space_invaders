import { CONFIG } from './config.js';
import { SPRITES } from './sprites.js';
import { drawBitmap } from './renderer.js';

export class Invader {
  constructor(row, col, type) {
    this.row = row;
    this.col = col;
    this.type = type;
    this.alive = true;
  }
}

export class InvaderGrid {
  constructor(level = 1) {
    this.rows = CONFIG.INVADER.ROWS;
    this.cols = CONFIG.INVADER.COLS;

    // Build 2D grid of Invaders
    this.invaders = [];
    for (let r = 0; r < this.rows; r++) {
      const row = [];
      let type;
      if (r === 0) {
        type = 'squid';
      } else if (r === 1 || r === 2) {
        type = 'crab';
      } else {
        type = 'octopus';
      }
      for (let c = 0; c < this.cols; c++) {
        row.push(new Invader(r, c, type));
      }
      this.invaders.push(row);
    }

    this.originX = CONFIG.INVADER.GRID_START_X;
    this.originY = CONFIG.INVADER.GRID_START_Y;
    this.dir = 1;
    this.marchTimer = 0;
    this.animFrame = 0;
    this.baseInterval = CONFIG.INVADER.MARCH_INTERVAL_INITIAL * Math.pow(1 - CONFIG.GAME.LEVEL_SPEEDUP, level - 1);
  }

  getAliveCount() {
    let count = 0;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.invaders[r][c].alive) count++;
      }
    }
    return count;
  }

  getCurrentInterval() {
    const total = this.rows * this.cols;
    const alive = this.getAliveCount();
    return Math.max(CONFIG.INVADER.MARCH_INTERVAL_MIN, this.baseInterval * (alive / total));
  }

  _getSpriteForType(type) {
    if (type === 'squid') {
      return this.animFrame === 0 ? SPRITES.INVADER_SQUID_A : SPRITES.INVADER_SQUID_B;
    } else if (type === 'crab') {
      return this.animFrame === 0 ? SPRITES.INVADER_CRAB_A : SPRITES.INVADER_CRAB_B;
    } else {
      return this.animFrame === 0 ? SPRITES.INVADER_OCTOPUS_A : SPRITES.INVADER_OCTOPUS_B;
    }
  }

  _getInvaderXY(row, col) {
    return {
      x: this.originX + col * CONFIG.INVADER.CELL_W,
      y: this.originY + row * CONFIG.INVADER.CELL_H,
    };
  }

  getInvaderRect(invader) {
    const { x, y } = this._getInvaderXY(invader.row, invader.col);
    return { x, y, w: CONFIG.INVADER.CELL_W, h: CONFIG.INVADER.CELL_H };
  }

  update(dt, audio) {
    const alive = this.getAliveCount();
    if (alive === 0) return;

    this.marchTimer += dt;
    if (this.marchTimer >= this.getCurrentInterval()) {
      this.marchTimer = 0;
      this.animFrame ^= 1;
      if (audio) audio.playMarchStep();

      // Find leftmost and rightmost x of alive invaders
      let leftmost = Infinity;
      let rightmost = -Infinity;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.invaders[r][c].alive) {
            const { x } = this._getInvaderXY(r, c);
            if (x < leftmost) leftmost = x;
            if (x > rightmost) rightmost = x;
          }
        }
      }

      // Check edge collision before moving
      const nextRight = rightmost + CONFIG.INVADER.STEP_X + CONFIG.INVADER.CELL_W;
      const nextLeft = leftmost - CONFIG.INVADER.STEP_X;

      if ((this.dir === 1 && nextRight > CONFIG.CANVAS_W) ||
          (this.dir === -1 && nextLeft < 0)) {
        this.originY += CONFIG.INVADER.STEP_Y;
        this.dir *= -1;
      } else {
        this.originX += CONFIG.INVADER.STEP_X * this.dir;
      }
    }
  }

  render(ctx) {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const invader = this.invaders[r][c];
        if (!invader.alive) continue;
        const sprite = this._getSpriteForType(invader.type);
        const { x, y } = this._getInvaderXY(r, c);
        drawBitmap(ctx, sprite, x, y, CONFIG.INVADER.SCALE, CONFIG.INVADER.COLORS[invader.type]);
      }
    }
  }

  getBottomY() {
    let bottomY = 0;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const inv = this.invaders[r][c];
        if (!inv.alive) continue;
        const xy = this._getInvaderXY(inv.row, inv.col);
        const y = xy.y + CONFIG.INVADER.CELL_H;
        if (y > bottomY) bottomY = y;
      }
    }
    return bottomY;
  }

  checkBulletHit(bullet) {
    const br = bullet.getRect();
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const inv = this.invaders[r][c];
        if (!inv.alive) continue;
        const ir = this.getInvaderRect(inv);
        if (br.x < ir.x + ir.w && br.x + br.w > ir.x && br.y < ir.y + ir.h && br.y + br.h > ir.y) {
          return inv;
        }
      }
    }
    return null;
  }

  getRandomShooter() {
    const candidates = [];
    for (let c = 0; c < this.cols; c++) {
      // Find alive invader with the largest row index (closest to bottom)
      for (let r = this.rows - 1; r >= 0; r--) {
        if (this.invaders[r][c].alive) {
          candidates.push(this.invaders[r][c]);
          break;
        }
      }
    }
    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
}
