export const CONFIG = {
  CANVAS_W: 800, CANVAS_H: 600,
  PLAYER: { W: 40, H: 24, SPEED: 250, BULLET_SPEED: 600, COLOR: '#33ff66', Y_OFFSET: 40 /* từ đáy */ },
  BULLET: { W: 3, H: 12, COLOR_PLAYER: '#ffffff', COLOR_INVADER: '#ff6666' },
  INVADER: {
    ROWS: 5, COLS: 11, CELL_W: 36, CELL_H: 28, SCALE: 3,
    GRID_START_X: 100, GRID_START_Y: 80,
    STEP_X: 8, STEP_Y: 20,
    MARCH_INTERVAL_INITIAL: 1.0, MARCH_INTERVAL_MIN: 0.05,
    BULLET_SPEED: 250, BULLET_MAX: 3,
    SHOOT_INTERVAL_MIN: 0.5, SHOOT_INTERVAL_MAX: 1.5,
    POINTS: { squid: 30, crab: 20, octopus: 10 },
    COLORS: { squid: '#ff66cc', crab: '#66ccff', octopus: '#ffff66' }
  },
  BUNKER: { COUNT: 4, W: 88, H: 64, Y_FROM_BOTTOM: 120, ERODE_RADIUS: 6, COLOR: '#33ff66' },
  UFO: {
    SPAWN_MIN: 20, SPAWN_MAX: 30,
    SPEED: 120, Y: 50, W: 48, H: 20, COLOR: '#ff3333',
    POINTS: [50, 100, 150, 300]
  },
  GAME: { LIVES_INITIAL: 3, BONUS_LIFE_SCORE: 1500, LEVEL_SPEEDUP: 0.10, FIXED_DT: 1/60, MAX_FRAME_TIME: 0.25 },
  HUD: { FONT: '20px monospace', COLOR: '#ffffff' },
  AUDIO: { MASTER_VOLUME: 0.3 },
  STORAGE_KEY: 'spaceInvaders.hiScore',
  MUTED_STORAGE_KEY: 'spaceInvaders.muted',
  KEYS: {
    LEFT: ['ArrowLeft', 'KeyA'],
    RIGHT: ['ArrowRight', 'KeyD'],
    SHOOT: ['Space', 'ArrowUp', 'KeyW'],
    PAUSE: ['KeyP'],
    MUTE: ['KeyM'],
    START: ['Enter']
  }
};
