import { CONFIG } from './config.js';

export class Bunker {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = CONFIG.BUNKER.W;
    this.h = CONFIG.BUNKER.H;

    this.offscreen = document.createElement('canvas');
    this.offscreen.width = this.w;
    this.offscreen.height = this.h;
    this.octx = this.offscreen.getContext('2d', { willReadFrequently: true });
    const octx = this.octx;

    // Draw filled rectangle (full bunker shape)
    octx.fillStyle = CONFIG.BUNKER.COLOR;
    octx.fillRect(0, 0, this.w, this.h);

    // Cut arch at bottom-center using destination-out
    octx.globalCompositeOperation = 'destination-out';
    octx.beginPath();
    octx.arc(this.w / 2, this.h, this.w / 4, 0, Math.PI * 2);
    octx.fill();

    // Restore composite operation
    octx.globalCompositeOperation = 'source-over';
  }

  render(ctx) {
    ctx.drawImage(this.offscreen, this.x, this.y);
  }

  damage(worldX, worldY, radius = CONFIG.BUNKER.ERODE_RADIUS) {
    const lx = worldX - this.x;
    const ly = worldY - this.y;
    const octx = this.octx;
    octx.globalCompositeOperation = 'destination-out';
    octx.beginPath();
    octx.arc(lx, ly, radius, 0, Math.PI * 2);
    octx.fill();
    octx.globalCompositeOperation = 'source-over';
  }

  checkCollision(bx, by, bw, bh) {
    // AABB check: bullet rect vs bunker rect
    if (bx + bw < this.x || bx > this.x + this.w || by + bh < this.y || by > this.y + this.h) {
      return false;
    }

    // Compute overlap rectangle clipped to bunker bounds; floor to integer
    // pixels because bullet coords are floats and getImageData truncates dims
    // toward zero (0.1 → 0 → IndexSizeError).
    const left = Math.floor(Math.max(bx, this.x));
    const top = Math.floor(Math.max(by, this.y));
    const right = Math.ceil(Math.min(bx + bw, this.x + this.w));
    const bottom = Math.ceil(Math.min(by + bh, this.y + this.h));
    const sx = left - this.x;
    const sy = top - this.y;
    const w = right - left;
    const h = bottom - top;
    if (w <= 0 || h <= 0) return false;

    const data = this.octx.getImageData(sx, sy, w, h).data;

    // Check if any pixel in overlap area has non-zero alpha
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) return true;
    }
    return false;
  }
}
