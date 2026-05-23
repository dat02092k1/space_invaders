import { CONFIG } from './config.js';

export function drawBitmap(ctx, matrix, x, y, scale, color) {
  ctx.fillStyle = color;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c]) ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
    }
  }
}

export function drawText(ctx, text, x, y, options = {}) {
  ctx.save();
  ctx.font = options.font !== undefined ? options.font : CONFIG.HUD.FONT;
  ctx.fillStyle = options.color !== undefined ? options.color : CONFIG.HUD.COLOR;
  ctx.textAlign = options.align !== undefined ? options.align : 'left';
  ctx.textBaseline = options.baseline !== undefined ? options.baseline : 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function getBitmapSize(matrix, scale) {
  return { w: matrix[0].length * scale, h: matrix.length * scale };
}
