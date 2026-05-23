import { CONFIG } from './config.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { InvaderGrid } from './invaders.js';
import { Bullet } from './bullet.js';
import { Bunker } from './bunker.js';
import { UFO } from './ufo.js';
import { AudioManager } from './audio.js';
import { drawText, drawBitmap } from './renderer.js';
import { SPRITES } from './sprites.js';

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    this.state = 'TITLE';
    this.score = 0;
    try {
      this.hiScore = parseInt(localStorage.getItem(CONFIG.STORAGE_KEY) || '0', 10) || 0;
    } catch (e) {
      console.warn('localStorage unavailable:', e);
      this.hiScore = 0;
    }
    this.lives = CONFIG.GAME.LIVES_INITIAL;
    this.level = 1;
    this.bonusLifeGranted = false;

    this.input = new InputManager();
    this.audio = new AudioManager();

    // Entity placeholders — populated in later tasks
    this.player = null;
    this.invaders = null;
    this.bullets = [];
    this.bunkers = [];
    this.ufo = null;

    this.levelTransitionTimer = 0;
    this._newHiScoreThisGame = false;
    this._initialHiScore = 0;
  }

  start() {
    let last = performance.now();
    let acc = 0;
    const loop = (now) => {
      let frameTime = (now - last) / 1000;
      if (frameTime > CONFIG.GAME.MAX_FRAME_TIME) frameTime = CONFIG.GAME.MAX_FRAME_TIME;
      last = now;
      acc += frameTime;
      while (acc >= CONFIG.GAME.FIXED_DT) {
        this.update(CONFIG.GAME.FIXED_DT);
        acc -= CONFIG.GAME.FIXED_DT;
      }
      this.render(this.ctx);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  update(dt) {
    if (this.input.wasAnyPressed(CONFIG.KEYS.MUTE)) {
      this.audio.toggleMuted();
    }

    switch (this.state) {
      case 'TITLE':
        if (this.input.wasAnyPressed(CONFIG.KEYS.START)) {
          this.audio.ensureContext();
          this.score = 0;
          this.lives = CONFIG.GAME.LIVES_INITIAL;
          this.level = 1;
          this.bonusLifeGranted = false;
          this._newHiScoreThisGame = false;
          this._initialHiScore = this.hiScore;
          this.levelTransitionTimer = 0;
          this.bullets = [];
          this.player = new Player(
            (CONFIG.CANVAS_W - CONFIG.PLAYER.W) / 2,
            CONFIG.CANVAS_H - CONFIG.PLAYER.Y_OFFSET - CONFIG.PLAYER.H
          );
          this.invaders = new InvaderGrid(this.level);
          this.invaderShootTimer = 0;
          this.nextInvaderShootIn = randomBetween(CONFIG.INVADER.SHOOT_INTERVAL_MIN, CONFIG.INVADER.SHOOT_INTERVAL_MAX);
          const bSpacing = (CONFIG.CANVAS_W - 4 * CONFIG.BUNKER.W) / 5;
          const bY = CONFIG.CANVAS_H - CONFIG.BUNKER.Y_FROM_BOTTOM;
          this.bunkers = [];
          for (let i = 0; i < 4; i++) {
            this.bunkers.push(new Bunker(bSpacing + i * (CONFIG.BUNKER.W + bSpacing), bY));
          }
          this.ufo = null;
          this.ufoTimer = 0;
          this.nextUfoIn = randomBetween(CONFIG.UFO.SPAWN_MIN, CONFIG.UFO.SPAWN_MAX);
          this.setState('PLAYING');
        }
        break;
      case 'PLAYING': {
        if (this.input.wasAnyPressed(CONFIG.KEYS.PAUSE)) { this.setState('PAUSED'); break; }

        // Level transition: count down timer, skip all entity updates during transition
        if (this.levelTransitionTimer > 0) {
          this.levelTransitionTimer -= dt;
          if (this.levelTransitionTimer <= 0) {
            this.levelTransitionTimer = 0;
            this.level += 1;
            this.invaders = new InvaderGrid(this.level);
            this.bullets = [];
            const spacing = (CONFIG.CANVAS_W - 4 * CONFIG.BUNKER.W) / 5;
            const by = CONFIG.CANVAS_H - CONFIG.BUNKER.Y_FROM_BOTTOM;
            this.bunkers = [];
            for (let i = 0; i < 4; i++) {
              this.bunkers.push(new Bunker(spacing + i * (CONFIG.BUNKER.W + spacing), by));
            }
            this.invaderShootTimer = 0;
            this.nextInvaderShootIn = randomBetween(CONFIG.INVADER.SHOOT_INTERVAL_MIN, CONFIG.INVADER.SHOOT_INTERVAL_MAX);
            if (this.ufo) {
              if (this.audio) this.audio.stopUfoLoop();
              this.ufo = null;
            }
            this.ufoTimer = 0;
            this.nextUfoIn = randomBetween(CONFIG.UFO.SPAWN_MIN, CONFIG.UFO.SPAWN_MAX);
            if (this.player) this.player.hasActiveBullet = false;
          }
          break;
        }

        // Track exploding state before update to detect end-of-explode
        const wasExploding = this.player ? this.player.exploding : false;

        if (this.player) this.player.update(dt, this.input);

        // Respawn player if explode animation just finished and lives remain
        if (wasExploding && this.player && !this.player.exploding && this.lives > 0) {
          this.player.reset();
        }

        if (this.input.wasAnyPressed(CONFIG.KEYS.SHOOT)) {
          const b = this.player?.shoot();
          if (b) {
            this.bullets.push(b);
            this.audio.play('shoot');
          }
        }

        if (this.invaders) this.invaders.update(dt, this.audio);

        // Invader shooting
        this.invaderShootTimer += dt;
        const invaderBulletCount = this.bullets.filter(b => b.owner === 'invader').length;
        if (invaderBulletCount < CONFIG.INVADER.BULLET_MAX && this.invaderShootTimer >= this.nextInvaderShootIn) {
          const shooter = this.invaders ? this.invaders.getRandomShooter() : null;
          if (shooter && shooter.alive) {
            const rect = this.invaders.getInvaderRect(shooter);
            this.bullets.push(new Bullet(
              rect.x + rect.w / 2 - CONFIG.BULLET.W / 2,
              rect.y + rect.h,
              CONFIG.INVADER.BULLET_SPEED,
              'invader'
            ));
          }
          this.invaderShootTimer = 0;
          this.nextInvaderShootIn = randomBetween(CONFIG.INVADER.SHOOT_INTERVAL_MIN, CONFIG.INVADER.SHOOT_INTERVAL_MAX);
        }

        for (const b of this.bullets) {
          b.update(dt);
          if (b.isOffscreen(CONFIG.CANVAS_H)) b.alive = false;
        }

        // Collision: invader bullets vs player
        if (this.player) {
          const pRect = { x: this.player.x, y: this.player.y, w: this.player.w, h: this.player.h };
          for (const b of this.bullets) {
            if (b.owner === 'invader' && b.alive) {
              if (this.player.alive && !this.player.exploding && rectsOverlap(pRect, b.getRect())) {
                this.audio.play('playerExplode');
                this.player.hit();
                this.lives -= 1;
                b.alive = false;
                if (this.lives <= 0) {
                  this.setState('GAME_OVER');
                  return;
                }
              }
            }
          }
        }

        // Collision: player bullets vs invaders
        // Sequential loop + immediate hit.alive=false ensures multiple bullets that overlap
        // the same invader in one frame only score once (second bullet finds alive=false).
        for (const b of this.bullets) {
          if (b.owner !== 'player' || !b.alive) continue;
          const hit = this.invaders?.checkBulletHit(b);
          if (hit) {
            hit.alive = false;
            b.alive = false;
            this.audio.play('invaderExplode');
            this.score += CONFIG.INVADER.POINTS[hit.type];
            if (this.score >= CONFIG.GAME.BONUS_LIFE_SCORE && !this.bonusLifeGranted) {
              this.lives += 1;
              this.bonusLifeGranted = true;
            }
            if (this.score > this.hiScore) this.hiScore = this.score;
          }
        }

        // Collision: player bullets vs UFO
        if (this.ufo) {
          for (const b of this.bullets) {
            if (b.owner !== 'player' || !b.alive) continue;
            if (rectsOverlap(b.getRect(), this.ufo.getRect())) {
              this.score += this.ufo.getPointValue();
              if (this.score > this.hiScore) this.hiScore = this.score;
              if (this.score >= CONFIG.GAME.BONUS_LIFE_SCORE && !this.bonusLifeGranted) {
                this.lives += 1;
                this.bonusLifeGranted = true;
              }
              this.audio.stopUfoLoop();
              this.audio.play('ufoExplode');
              this.ufo = null;
              b.alive = false;
              break;
            }
          }
        }

        // Collision: bullets vs bunkers
        for (const b of this.bullets) {
          if (!b.alive) continue;
          for (const bunker of this.bunkers) {
            if (bunker.checkCollision(b.x, b.y, b.w, b.h)) {
              const dmgY = b.vy > 0 ? b.y : b.y + b.h;
              bunker.damage(b.x + b.w / 2, dmgY);
              b.alive = false;
              break;
            }
          }
        }

        this.bullets = this.bullets.filter(b => b.alive);

        if (this.player && !this.bullets.some(b => b.owner === 'player')) {
          this.player.hasActiveBullet = false;
        }

        // Lose condition: invader grid reaches bunker line
        if (this.invaders) {
          const bunkerTopY = CONFIG.CANVAS_H - CONFIG.BUNKER.Y_FROM_BOTTOM;
          if (this.invaders.getBottomY() >= bunkerTopY) {
            this.setState('GAME_OVER');
            return;
          }
        }

        // Level transition: all invaders cleared — start 1.5s countdown
        if (this.invaders && this.invaders.getAliveCount() === 0 && this.levelTransitionTimer <= 0) {
          this.levelTransitionTimer = 1.5;
        }

        // UFO spawn and update
        if (this.ufo === null) {
          this.ufoTimer += dt;
          if (this.ufoTimer >= this.nextUfoIn) {
            this.ufo = new UFO(Math.random() < 0.5 ? 1 : -1);
            this.audio.startUfoLoop();
            this.ufoTimer = 0;
            this.nextUfoIn = randomBetween(CONFIG.UFO.SPAWN_MIN, CONFIG.UFO.SPAWN_MAX);
          }
        } else {
          this.ufo.update(dt);
          if (this.ufo.isOffscreen()) {
            this.audio.stopUfoLoop();
            this.ufo = null;
          }
        }

        break;
      }
      case 'PAUSED':
        if (this.input.wasAnyPressed(CONFIG.KEYS.PAUSE)) this.setState('PLAYING');
        break;
      case 'GAME_OVER':
        if (this.input.wasAnyPressed(CONFIG.KEYS.START)) this.setState('TITLE');
        break;
    }
  }

  render(ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CONFIG.CANVAS_W, CONFIG.CANVAS_H);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    switch (this.state) {
      case 'TITLE':
        this._renderTitle(ctx);
        break;
      case 'PLAYING':
        this._renderPlayingFrame(ctx);
        if (this.levelTransitionTimer > 0) {
          drawText(ctx, `LEVEL ${this.level} COMPLETE`, CONFIG.CANVAS_W / 2, 300, {
            font: '32px monospace',
            color: '#ffffff',
            align: 'center'
          });
        }
        break;
      case 'PAUSED':
        this._renderPlayingFrame(ctx);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, CONFIG.CANVAS_W, CONFIG.CANVAS_H);
        drawText(ctx, 'PAUSED', CONFIG.CANVAS_W / 2, 280, { font: '40px monospace', color: '#ffffff', align: 'center' });
        drawText(ctx, 'PRESS P TO RESUME', CONFIG.CANVAS_W / 2, 340, { font: '16px monospace', color: '#ffffff', align: 'center' });
        break;
      case 'GAME_OVER':
        this._renderPlayingFrame(ctx);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, CONFIG.CANVAS_W, CONFIG.CANVAS_H);
        drawText(ctx, 'GAME OVER', CONFIG.CANVAS_W / 2, 250, { font: '40px monospace', color: '#ff3333', align: 'center' });
        drawText(ctx, `FINAL SCORE: ${String(this.score).padStart(5, '0')}`, CONFIG.CANVAS_W / 2, 320, { font: '20px monospace', color: '#ffffff', align: 'center' });
        if (this._newHiScoreThisGame) {
          drawText(ctx, 'NEW HI-SCORE!', CONFIG.CANVAS_W / 2, 360, { font: '16px monospace', color: '#ffff66', align: 'center' });
        }
        drawText(ctx, 'PRESS ENTER TO CONTINUE', CONFIG.CANVAS_W / 2, 440, { font: '16px monospace', color: '#ffffff', align: 'center' });
        break;
    }
  }

  _renderPlayingFrame(ctx) {
    if (this.invaders) this.invaders.render(ctx);
    for (const bk of this.bunkers) bk.render(ctx);
    if (this.player) this.player.render(ctx);
    for (const b of this.bullets) b.render(ctx);
    if (this.ufo) this.ufo.render(ctx);
    this._renderHUD(ctx);
  }

  _renderTitle(ctx) {
    drawText(ctx, 'SPACE INVADERS', CONFIG.CANVAS_W / 2, 180, { font: '32px monospace', color: '#ffffff', align: 'center' });

    // Score table
    const POINTS = CONFIG.INVADER.POINTS;
    // Octopus row
    drawBitmap(ctx, SPRITES.INVADER_OCTOPUS_A, 300, 240, 3, CONFIG.INVADER.COLORS.octopus);
    drawText(ctx, `= ${POINTS.octopus} PTS`, 380, 250, { font: '16px monospace', color: '#ffffff', align: 'left' });
    // Crab row
    drawBitmap(ctx, SPRITES.INVADER_CRAB_A, 300, 290, 3, CONFIG.INVADER.COLORS.crab);
    drawText(ctx, `= ${POINTS.crab} PTS`, 380, 300, { font: '16px monospace', color: '#ffffff', align: 'left' });
    // Squid row
    drawBitmap(ctx, SPRITES.INVADER_SQUID_A, 300, 340, 3, CONFIG.INVADER.COLORS.squid);
    drawText(ctx, `= ${POINTS.squid} PTS`, 380, 350, { font: '16px monospace', color: '#ffffff', align: 'left' });
    // UFO row
    drawBitmap(ctx, SPRITES.UFO, 292, 380, 3, CONFIG.UFO.COLOR);
    drawText(ctx, '= ??? PTS', 380, 395, { font: '16px monospace', color: '#ffffff', align: 'left' });

    drawText(ctx, 'PRESS ENTER TO START', CONFIG.CANVAS_W / 2, 480, { font: '16px monospace', color: '#ffffff', align: 'center' });
    drawText(ctx, `HI-SCORE: ${String(this.hiScore).padStart(5, '0')}`, CONFIG.CANVAS_W / 2, 520, { font: '16px monospace', color: '#ffffff', align: 'center' });
  }

  _renderHUD(ctx) {
    const y = 25;
    const scoreText = `SCORE: ${String(this.score).padStart(5, '0')}`;
    const hiText = `HI-SCORE: ${String(this.hiScore).padStart(5, '0')}`;
    const heartChar = '♥';
    const livesText = `LIVES: ${heartChar.repeat(Math.max(0, this.lives))}`;
    const levelText = `LEVEL: ${String(this.level).padStart(2, '0')}`;
    drawText(ctx, scoreText, 20, y, { color: CONFIG.HUD.COLOR, font: CONFIG.HUD.FONT, align: 'left' });
    drawText(ctx, hiText, CONFIG.CANVAS_W / 2, y, { color: CONFIG.HUD.COLOR, font: CONFIG.HUD.FONT, align: 'center' });
    drawText(ctx, `${livesText}    ${levelText}`, CONFIG.CANVAS_W - 20, y, { color: CONFIG.HUD.COLOR, font: CONFIG.HUD.FONT, align: 'right' });
    // Muted indicator
    if (this.audio && this.audio.muted) {
      drawText(ctx, '[MUTED]', CONFIG.CANVAS_W - 20, y + 22, { color: '#ff9966', font: '14px monospace', align: 'right' });
    }
  }

  setState(newState) {
    if (newState === 'GAME_OVER') {
      this._newHiScoreThisGame = this.hiScore > (this._initialHiScore ?? 0);
      try { localStorage.setItem(CONFIG.STORAGE_KEY, String(this.hiScore)); } catch {}
      this.levelTransitionTimer = 0;
      if (this.audio) this.audio.stopUfoLoop();
    }
    this.state = newState;
  }
}
