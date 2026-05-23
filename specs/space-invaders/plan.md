# Plan — Space Invaders (Vanilla JS / Canvas 2D)

> Mỗi task PHẢI tự chứa: một subagent đọc-mới (không có context hội thoại) phải thực thi được chỉ với task + `spec.md`.
> Đọc `spec.md` cùng thư mục để biết bối cảnh tổng thể.
>
> **Vị trí code:** Đặt thẳng tại root `D:\projects\vibe_spec\` (không tạo subfolder). File HTML là `D:\projects\vibe_spec\index.html`, JS trong `D:\projects\vibe_spec\src\`.
>
> **Verify chung mọi task:** Mở `index.html` trong Chrome/Edge (hoặc `python -m http.server 8000` rồi vào `http://localhost:8000`). Mở DevTools console → KHÔNG có error đỏ. Mỗi task có "Cách verify" riêng phía dưới.

## Thứ tự thực thi

Task 1 → 2 → 3 phải tuần tự (nền). Task 4 → 5 song song được. Task 6–11 mỗi task xây 1 entity, có thể song song nhưng dễ debug thì làm tuần tự. Task 12+ tích hợp.

---

## Task 1 — Scaffold project + config + sprite data

- **Loại:** tạo mới
- **File liên quan:**
  - `D:\projects\vibe_spec\index.html` (mới)
  - `D:\projects\vibe_spec\src\config.js` (mới)
  - `D:\projects\vibe_spec\src\sprites.js` (mới)
- **Phụ thuộc:** không
- **Mô tả việc cần làm:**
  - Tạo `index.html` chứa:
    - `<!DOCTYPE html>`, `<meta charset="utf-8">`, `<title>Space Invaders</title>`.
    - Inline `<style>` với:
      - `body { background:#000; margin:0; display:grid; place-items:center; min-height:100vh; font-family:monospace; }`
      - `canvas { display:block; image-rendering:pixelated; max-width:100vw; max-height:100vh; aspect-ratio:4/3; background:#000; }`
    - `<canvas id="game" width="800" height="600"></canvas>`
    - `<script type="module" src="./src/main.js"></script>` (lưu ý: `main.js` chưa có, sẽ tạo Task 2).
  - Tạo `src/config.js` export object/constants:
    ```js
    export const CONFIG = {
      CANVAS_W: 800, CANVAS_H: 600,
      PLAYER: { W: 40, H: 24, SPEED: 250, BULLET_SPEED: 600, COLOR: '#33ff66', Y_OFFSET: 40 /* từ đáy */ },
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
      KEYS: {
        LEFT: ['ArrowLeft', 'KeyA'],
        RIGHT: ['ArrowRight', 'KeyD'],
        SHOOT: ['Space', 'ArrowUp', 'KeyW'],
        PAUSE: ['KeyP'],
        MUTE: ['KeyM'],
        START: ['Enter']
      }
    };
    ```
  - Tạo `src/sprites.js` export bitmap matrix cho các sprite. Mỗi matrix là array of array of 0/1. Có thể tham khảo các bitmap Space Invaders chuẩn online. Tối thiểu:
    - `PLAYER` (13×8)
    - `PLAYER_EXPLODE_A`, `PLAYER_EXPLODE_B` (13×8)
    - `INVADER_SQUID_A`, `INVADER_SQUID_B` (8×8) — invader hàng 1
    - `INVADER_CRAB_A`, `INVADER_CRAB_B` (11×8) — invader hàng 2–3
    - `INVADER_OCTOPUS_A`, `INVADER_OCTOPUS_B` (12×8) — invader hàng 4–5
    - `UFO` (16×7)
    - `INVADER_EXPLODE` (13×8) — chung cho mọi loại invader
  - Export theo dạng: `export const SPRITES = { PLAYER: [...], INVADER_SQUID_A: [...], ... };`
  - Bitmap có thể "vẽ tay" trong code, miễn nhìn ra hình tương đối. Không cần đúng arcade pixel-perfect.
- **Ràng buộc / convention:**
  - ES6 modules, `import/export`, đường dẫn có đuôi `.js`.
  - 2 space indent, semicolon, `const` ưu tiên.
  - Mọi magic number trong `config.js`, không hardcode.
- **Tiêu chí done:**
  - [ ] `index.html` mở được trong browser, hiển thị canvas đen 800×600 (scale theo viewport).
  - [ ] `config.js` export `CONFIG` đầy đủ key như trên.
  - [ ] `sprites.js` export `SPRITES` với đủ 9+ matrix kể trên.
  - [ ] Console không error (nếu `main.js` chưa tồn tại có thể có error 404 của module — chấp nhận, Task 2 sẽ fix).
- **Cách verify:** Mở `index.html` → thấy canvas đen ở giữa màn hình, scale theo viewport, giữ tỉ lệ 4:3.

---

## Task 2 — Game loop + state machine skeleton

- **Loại:** tạo mới
- **File liên quan:**
  - `D:\projects\vibe_spec\src\main.js` (mới)
  - `D:\projects\vibe_spec\src\game.js` (mới)
- **Phụ thuộc:** Task 1
- **Mô tả việc cần làm:**
  - `main.js`:
    ```js
    import { Game } from './game.js';
    const canvas = document.getElementById('game');
    const game = new Game(canvas);
    game.start();
    ```
  - `game.js` export class `Game`:
    - Constructor nhận canvas, lấy `ctx = canvas.getContext('2d')`. Khởi tạo `this.state = 'TITLE'`, `this.score = 0`, `this.hiScore = 0`, `this.lives = 3`, `this.level = 1`, `this.bonusLifeGranted = false`. (Các entity sẽ thêm ở task sau, để placeholder `null`.)
    - Method `start()`: setup loop với fixed timestep accumulator (theo `CONFIG.GAME.FIXED_DT`, clamp `MAX_FRAME_TIME`). Pseudocode:
      ```js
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
      ```
    - Method `update(dt)`: switch theo `this.state`. Hiện tại để rỗng / comment placeholder cho từng state.
    - Method `render(ctx)`:
      - Clear: `ctx.fillStyle = '#000'; ctx.fillRect(0, 0, CONFIG.CANVAS_W, CONFIG.CANVAS_H);`
      - Switch theo `state`:
        - TITLE: `ctx.fillStyle='#fff'; ctx.font='32px monospace'; ctx.textAlign='center'; ctx.fillText('SPACE INVADERS', 400, 250); ctx.font='16px monospace'; ctx.fillText('PRESS ENTER TO START', 400, 350);`
        - PLAYING: text "PLAYING" tạm thời (sẽ thay bằng entities ở task sau).
        - PAUSED: text "PAUSED".
        - GAME_OVER: text "GAME OVER — PRESS ENTER".
    - Method `setState(newState)`: set `this.state = newState`.
- **Ràng buộc / convention:**
  - Không sử dụng `setInterval` / `setTimeout` cho game loop — chỉ `requestAnimationFrame`.
  - `dt` đơn vị giây.
  - Không global, mọi state nằm trong instance Game.
- **Tiêu chí done:**
  - [ ] Mở `index.html` thấy màn TITLE với chữ "SPACE INVADERS" và "PRESS ENTER TO START".
  - [ ] Console không error.
  - [ ] Game loop chạy 60 FPS (kiểm bằng Chrome DevTools → Performance → record vài giây).
- **Cách verify:** Quan sát màn TITLE hiển thị đúng, console clean.

---

## Task 3 — InputManager

- **Loại:** tạo mới
- **File liên quan:**
  - `D:\projects\vibe_spec\src\input.js` (mới)
- **Phụ thuộc:** Task 1
- **Mô tả việc cần làm:**
  - Export class `InputManager`:
    - Constructor: tạo `this.down = new Set()` (key codes đang giữ), `this.pressed = new Set()` (edge: vừa nhấn xuống, sẽ clear sau khi đọc qua `wasPressed`).
    - Attach 3 listener trên `window`: `keydown`, `keyup`, `blur`.
      - `keydown`: nếu `e.code` chưa trong `this.down`, thêm vào `this.pressed`. Thêm vào `this.down`. Gọi `e.preventDefault()` cho các key trong `CONFIG.KEYS.*` để tránh scroll trang khi nhấn Space/Arrow.
      - `keyup`: xoá `e.code` khỏi `this.down`.
      - `blur`: clear cả `down` và `pressed`.
    - Method `isDown(key)`: return `this.down.has(key)`.
    - Method `isAnyDown(keys: string[])`: return `keys.some(k => this.down.has(k))`.
    - Method `wasPressed(key)`: nếu `this.pressed.has(key)` → xoá khỏi `pressed` → return `true`. Ngược lại `false`.
    - Method `wasAnyPressed(keys: string[])`: tương tự, nhưng nếu BẤT KỲ key nào trong list được pressed thì clear tất cả và return true.
    - Method `destroy()`: removeEventListener cả 3.
  - Tích hợp vào `Game`:
    - Trong `Game.constructor`, `this.input = new InputManager()`.
    - Trong `Game.update(dt)`:
      - Nếu `this.state === 'TITLE'` và `input.wasAnyPressed(CONFIG.KEYS.START)` → `setState('PLAYING')` (placeholder — full init sẽ ở task sau).
      - Nếu `this.state === 'GAME_OVER'` và `input.wasAnyPressed(CONFIG.KEYS.START)` → `setState('TITLE')`.
      - Nếu `this.state === 'PLAYING'` và `input.wasAnyPressed(CONFIG.KEYS.PAUSE)` → `setState('PAUSED')`.
      - Nếu `this.state === 'PAUSED'` và `input.wasAnyPressed(CONFIG.KEYS.PAUSE)` → `setState('PLAYING')`.
- **Ràng buộc / convention:**
  - Dùng `event.code` không phải `event.key` (để không bị ảnh hưởng layout/Caps Lock).
  - `preventDefault` CHỈ cho key thuộc CONFIG.KEYS (tránh chặn Ctrl+R, F12 v.v.).
- **Tiêu chí done:**
  - [ ] Nhấn Enter ở TITLE → chuyển sang PLAYING (chữ "PLAYING" hiển thị).
  - [ ] Nhấn P ở PLAYING → PAUSED; nhấn P lần nữa → PLAYING.
  - [ ] Giữ Space liên tục → console.log debug `wasPressed('Space')` chỉ true 1 lần (test bằng cách thêm console.log tạm rồi xoá).
  - [ ] Mất focus tab → các key được clear.
- **Cách verify:** Test các phím bằng tay trong browser, kiểm trạng thái chuyển đúng.

---

## Task 4 — Renderer helper (drawBitmap)

- **Loại:** tạo mới
- **File liên quan:**
  - `D:\projects\vibe_spec\src\renderer.js` (mới)
- **Phụ thuộc:** Task 1
- **Mô tả việc cần làm:**
  - Export function `drawBitmap(ctx, matrix, x, y, scale, color)`:
    - `ctx.fillStyle = color;`
    - Loop `for (let r = 0; r < matrix.length; r++) for (let c = 0; c < matrix[r].length; c++) if (matrix[r][c]) ctx.fillRect(x + c*scale, y + r*scale, scale, scale);`
  - Export function `drawText(ctx, text, x, y, options = {})`:
    - Default font: `CONFIG.HUD.FONT`, color: `CONFIG.HUD.COLOR`, align: `'left'`.
    - Set `ctx.font`, `ctx.fillStyle`, `ctx.textAlign`, `ctx.textBaseline` từ options, gọi `ctx.fillText(text, x, y)`.
  - Export function `getBitmapSize(matrix, scale)`: return `{ w: matrix[0].length * scale, h: matrix.length * scale }`.
- **Ràng buộc / convention:**
  - Không thay đổi trạng thái ctx vĩnh viễn (save/restore nếu cần).
  - Pure helper, không phụ thuộc Game instance.
- **Tiêu chí done:**
  - [ ] Hàm export đúng signature.
  - [ ] Test tạm trong `game.js` render PLAYING: `drawBitmap(ctx, SPRITES.PLAYER, 100, 100, 3, '#33ff66')` → thấy player ở giữa màn hình PLAYING.
- **Cách verify:** Vào PLAYING state, thấy sprite vẽ ra. Sau khi verify, xoá test code.

---

## Task 5 — Player class

- **Loại:** tạo mới
- **File liên quan:**
  - `D:\projects\vibe_spec\src\player.js` (mới)
- **Phụ thuộc:** Task 3, 4
- **Mô tả việc cần làm:**
  - Export class `Player`:
    - Constructor `(x, y)`: set `this.x = x; this.y = y;` `this.w = CONFIG.PLAYER.W; this.h = CONFIG.PLAYER.H;` `this.speed = CONFIG.PLAYER.SPEED;` `this.alive = true;` `this.exploding = false;` `this.explodeTimer = 0;` `this.hasActiveBullet = false;` (flag để enforce 1-bullet rule).
    - `update(dt, input)`:
      - Nếu `this.exploding`: `this.explodeTimer -= dt;` nếu ≤ 0 → `this.exploding = false; this.alive = true;` return.
      - Nếu không alive → return.
      - Nếu `input.isAnyDown(CONFIG.KEYS.LEFT)` → `this.x -= this.speed * dt;`
      - Nếu `input.isAnyDown(CONFIG.KEYS.RIGHT)` → `this.x += this.speed * dt;`
      - Clamp: `this.x = Math.max(0, Math.min(CONFIG.CANVAS_W - this.w, this.x));`
    - `render(ctx)`:
      - Nếu `this.exploding`: drawBitmap với SPRITES.PLAYER_EXPLODE_A/B alternating theo timer (frame swap mỗi 0.1s).
      - Nếu alive: drawBitmap(ctx, SPRITES.PLAYER, this.x, this.y, scale, CONFIG.PLAYER.COLOR). Scale = `this.w / matrix[0].length`.
    - `shoot()`: nếu `this.hasActiveBullet || !this.alive || this.exploding` → return null. Tạo và return `new Bullet(this.x + this.w/2 - 2, this.y, -CONFIG.PLAYER.BULLET_SPEED, 'player')`. Set `this.hasActiveBullet = true`. (Game sẽ clear flag khi bullet die.)
    - `hit()`: `this.alive = false; this.exploding = true; this.explodeTimer = 1.0;`
    - `reset()`: đặt lại vị trí (x = giữa canvas, y = `CONFIG.CANVAS_H - CONFIG.PLAYER.Y_OFFSET - CONFIG.PLAYER.H`), `alive = true, exploding = false, hasActiveBullet = false`.
  - Tích hợp tạm vào Game:
    - Trong `Game`, khi state đổi TITLE → PLAYING (qua Enter), tạo `this.player = new Player(...)` (vị trí init).
    - Trong `update`, gọi `this.player?.update(dt, this.input)`.
    - Trong `render`, gọi `this.player?.render(ctx)`.
    - Lưu ý: Bullet chưa có (Task 6), tạm để `if (this.input.wasAnyPressed(CONFIG.KEYS.SHOOT)) { /* sẽ gọi shoot ở Task 6 */ }`.
- **Ràng buộc / convention:**
  - `this.x, this.y` top-left.
  - Không tự xử lý input ngoài qua `input` parameter.
- **Tiêu chí done:**
  - [ ] Nhấn Enter → player hiện ở giữa-dưới canvas.
  - [ ] Nhấn ← → player di chuyển trái 250 px/s (kiểm bằng mắt thấy mượt).
  - [ ] Nhấn → player di chuyển phải.
  - [ ] Player không ra khỏi mép trái/phải.
  - [ ] Nhả phím → player dừng ngay.
- **Cách verify:** Chơi tay, kiểm di chuyển.

---

## Task 6 — Bullet class + player shooting (1-bullet rule)

- **Loại:** tạo mới
- **File liên quan:**
  - `D:\projects\vibe_spec\src\bullet.js` (mới)
  - `D:\projects\vibe_spec\src\game.js` (sửa: thêm `this.bullets` array, update/render bullets, xử lý player.shoot())
  - `D:\projects\vibe_spec\src\player.js` (sửa: thêm callback hoặc cách clear `hasActiveBullet`)
- **Phụ thuộc:** Task 5
- **Mô tả việc cần làm:**
  - Export class `Bullet`:
    - Constructor `(x, y, vy, owner)`: set fields. `this.w = 3; this.h = 12;` `this.alive = true;`
    - `update(dt)`: `this.y += this.vy * dt;`
    - `render(ctx)`: `ctx.fillStyle = owner === 'player' ? '#ffffff' : '#ff6666'; ctx.fillRect(this.x, this.y, this.w, this.h);`
    - `isOffscreen(h)`: return `this.y + this.h < 0 || this.y > h`.
    - `getRect()`: return `{x: this.x, y: this.y, w: this.w, h: this.h}`.
  - Trong `Game`:
    - Constructor: `this.bullets = [];`
    - Trong `update(dt)` (state PLAYING):
      - Nếu `input.wasAnyPressed(CONFIG.KEYS.SHOOT)` → `const b = this.player.shoot(); if (b) this.bullets.push(b);`
      - Mỗi bullet: `b.update(dt);` Nếu `b.isOffscreen(CONFIG.CANVAS_H)` → `b.alive = false;`
      - Lọc bullets: `this.bullets = this.bullets.filter(b => b.alive);`
      - Sau filter, nếu KHÔNG còn bullet nào có `owner === 'player'` → `this.player.hasActiveBullet = false;`
    - Trong `render(ctx)` (state PLAYING/PAUSED): `for (const b of this.bullets) b.render(ctx);`
- **Ràng buộc / convention:**
  - Bullet không tự biết collision; Game/Player/Invader xử lý.
  - Player chỉ bắn được khi `!hasActiveBullet`.
- **Tiêu chí done:**
  - [ ] Nhấn Space → bắn 1 viên đạn trắng bay lên.
  - [ ] Khi đạn còn trên màn hình, nhấn Space lại không tạo viên thứ 2.
  - [ ] Khi đạn ra khỏi màn hình, nhấn Space lại được.
  - [ ] Giữ Space liên tục → chỉ bắn 1 viên (vì wasPressed edge-detect).
- **Cách verify:** Test bằng tay.

---

## Task 7 — InvaderGrid + march + edge bounce + speedup

- **Loại:** tạo mới
- **File liên quan:**
  - `D:\projects\vibe_spec\src\invaders.js` (mới)
  - `D:\projects\vibe_spec\src\game.js` (sửa: tạo grid khi vào PLAYING, update/render)
- **Phụ thuộc:** Task 4
- **Mô tả việc cần làm:**
  - Export class `Invader`:
    - Constructor `(row, col, type)`: set fields. `this.alive = true;`
  - Export class `InvaderGrid`:
    - Constructor `(level = 1)`:
      - Tạo `this.invaders = Invader[ROWS][COLS]` (mảng 2D). Hàng 0 type 'squid', hàng 1-2 'crab', hàng 3-4 'octopus' (theo POINTS trong config).
      - `this.originX = CONFIG.INVADER.GRID_START_X; this.originY = CONFIG.INVADER.GRID_START_Y;`
      - `this.dir = 1;` (1 = phải, -1 = trái)
      - `this.marchTimer = 0;`
      - `this.animFrame = 0;` (0 hoặc 1, dùng để alternate sprite A/B mỗi step)
      - Tính tốc độ initial: `this.baseInterval = CONFIG.INVADER.MARCH_INTERVAL_INITIAL * Math.pow(1 - CONFIG.GAME.LEVEL_SPEEDUP, level - 1);`
    - `getAliveCount()`: đếm Invader.alive trong this.invaders.
    - `getCurrentInterval()`: phi tuyến — interval = `Math.max(CONFIG.INVADER.MARCH_INTERVAL_MIN, this.baseInterval * (aliveCount / (ROWS*COLS)))`. (Càng ít invader → interval càng nhỏ → tốc độ càng nhanh.)
    - `update(dt)`:
      - `this.marchTimer += dt;`
      - Nếu `this.marchTimer >= this.getCurrentInterval()`:
        - `this.marchTimer = 0;`
        - `this.animFrame ^= 1;`
        - Kiểm tra xem nếu step tiếp theo (theo dir) có invader nào vượt biên không. Tính `leftmost / rightmost` x của invader alive. Nếu `dir === 1 && rightmost + STEP_X + invaderW > CONFIG.CANVAS_W` HOẶC `dir === -1 && leftmost - STEP_X < 0` → tụt y: `this.originY += STEP_Y; this.dir *= -1;`
        - Ngược lại: `this.originX += STEP_X * this.dir;`
    - `getInvaderRect(invader)`: tính vị trí + size hiện tại của 1 invader dựa trên row, col, originX, originY, CELL_W, CELL_H, SCALE. Lưu ý mỗi type có chiều rộng khác (do bitmap khác), nhưng để collision đơn giản dùng CELL_W chung. Render thì dùng size thật của bitmap.
    - `render(ctx)`:
      - Loop từng invader alive, drawBitmap với sprite A hoặc B tuỳ `this.animFrame`, màu theo type.
    - `getBottomY()`: lấy max(y + h) của invader alive.
    - `getRandomShooter()`: cho mỗi cột, tìm invader alive thấp nhất (row lớn nhất). Random một trong các candidate đó. Return invader hoặc null.
  - Tích hợp Game:
    - Khi vào PLAYING (Enter từ TITLE): `this.invaders = new InvaderGrid(this.level);`
    - Trong update: `this.invaders.update(dt);`
    - Trong render: `this.invaders.render(ctx);`
- **Ràng buộc / convention:**
  - Tốc độ phi tuyến: phải nhìn thấy rõ "càng ít càng nhanh".
  - Không gọi `getImageData` ở đây.
- **Tiêu chí done:**
  - [ ] Vào PLAYING thấy lưới 5×11 invader (3 màu khác nhau theo type).
  - [ ] Lưới di chuyển ngang, frame anim swap đều.
  - [ ] Chạm rìa → tụt 1 step + đảo chiều.
  - [ ] Bắn chết bớt invader (tạm test: hardcode set một số `alive = false` trong console hoặc skip) → thấy tốc độ tăng rõ rệt.
- **Cách verify:** Quan sát march behavior. Có thể tạm hardcode trong constructor `if (row > 2) this.invaders[row][col].alive = false` để test speedup nhanh.

---

## Task 8 — Invader shooting + bullet collision với player

- **Loại:** tạo mới + sửa
- **File liên quan:**
  - `D:\projects\vibe_spec\src\invaders.js` (sửa: thêm shoot logic, hoặc để Game gọi)
  - `D:\projects\vibe_spec\src\game.js` (sửa: spawn invader bullets, collision detection)
- **Phụ thuộc:** Task 6, 7
- **Mô tả việc cần làm:**
  - Trong `Game`:
    - Thêm field `this.invaderShootTimer = 0; this.nextInvaderShootIn = randomBetween(CONFIG.INVADER.SHOOT_INTERVAL_MIN, CONFIG.INVADER.SHOOT_INTERVAL_MAX);`
    - Trong update PLAYING:
      - `this.invaderShootTimer += dt;`
      - Đếm invader bullets hiện có: `const invaderBulletCount = this.bullets.filter(b => b.owner === 'invader').length;`
      - Nếu `invaderBulletCount < CONFIG.INVADER.BULLET_MAX && this.invaderShootTimer >= this.nextInvaderShootIn`:
        - `const shooter = this.invaders.getRandomShooter();`
        - Nếu có shooter: spawn `new Bullet(shooter.x + shooter.w/2, shooter.y + shooter.h, CONFIG.INVADER.BULLET_SPEED, 'invader')`. (Cần lấy x,y,w,h từ getInvaderRect.)
        - `this.invaderShootTimer = 0; this.nextInvaderShootIn = randomBetween(CONFIG.INVADER.SHOOT_INTERVAL_MIN, CONFIG.INVADER.SHOOT_INTERVAL_MAX);`
    - Collision player vs invader bullet:
      - Loop bullets owner='invader': nếu rect đè rect player (AABB) và player.alive → `player.hit(); this.lives--;` đặt bullet alive=false. Nếu `this.lives <= 0` → `setState('GAME_OVER')`.
    - Sau khi player explode timer xong, gọi `player.reset()` nếu còn life.
  - Helper `rectsOverlap(a, b)`: standard AABB.
  - Helper `randomBetween(min, max)`: `min + Math.random() * (max - min)`.
- **Ràng buộc / convention:**
  - Max 3 invader bullet cùng lúc.
  - Player chết → -1 life, explode 1s, respawn.
- **Tiêu chí done:**
  - [ ] Invader bắn đạn xuống (max 3 viên).
  - [ ] Đạn invader trúng player → player explode → respawn sau ~1s.
  - [ ] Lives giảm (kiểm bằng console.log tạm hoặc đợi Task 13 HUD).
  - [ ] Hết life → GAME_OVER.
- **Cách verify:** Chơi tay, để invader bắn trúng vài lần.

---

## Task 9 — Player bullet vs invader collision + scoring

- **Loại:** sửa
- **File liên quan:**
  - `D:\projects\vibe_spec\src\game.js` (sửa)
  - `D:\projects\vibe_spec\src\invaders.js` (sửa: thêm `checkBulletHit` nếu cần)
- **Phụ thuộc:** Task 8
- **Mô tả việc cần làm:**
  - Trong `InvaderGrid` thêm method `checkBulletHit(bullet)`: loop invader alive, kiểm AABB rect bullet vs rect invader. Trả về invader đầu tiên trúng (hoặc null).
  - Trong `Game.update` PLAYING:
    - Loop bullets owner='player' alive:
      - `const hit = this.invaders.checkBulletHit(b);`
      - Nếu hit: `hit.alive = false; b.alive = false; this.score += CONFIG.INVADER.POINTS[hit.type];`
      - Nếu `score >= CONFIG.GAME.BONUS_LIFE_SCORE && !this.bonusLifeGranted`: `this.lives++; this.bonusLifeGranted = true;`
      - Nếu `score > this.hiScore`: `this.hiScore = this.score;`
    - Nếu `this.invaders.getAliveCount() === 0` → chuyển sang LEVEL TRANSITION (sẽ làm ở Task 14, hiện tại tạm: `this.level++; this.invaders = new InvaderGrid(this.level);`).
  - Lose condition thêm: nếu `this.invaders.getBottomY() >= bunkerTopY` (tính = `CONFIG.CANVAS_H - CONFIG.BUNKER.Y_FROM_BOTTOM`) → `setState('GAME_OVER')`. (Bunker chưa có thì dùng bunkerTopY const.)
- **Ràng buộc / convention:**
  - 1 đạn chỉ giết 1 invader; sau khi hit, bullet die.
  - Bonus life chỉ 1 lần/ván.
- **Tiêu chí done:**
  - [ ] Bắn trúng invader → invader biến mất, điểm tăng đúng theo type (squid 30, crab 20, octopus 10).
  - [ ] Bắn hết invader → spawn level mới (tự động) nhanh hơn.
  - [ ] Vượt 1500 điểm → +1 life.
  - [ ] Invader chạm hàng bunker (y ~= 480) → GAME_OVER.
- **Cách verify:** Chơi tay, theo dõi console log score/lives.

---

## Task 10 — Bunker với pixel-perfect erosion

- **Loại:** tạo mới + sửa
- **File liên quan:**
  - `D:\projects\vibe_spec\src\bunker.js` (mới)
  - `D:\projects\vibe_spec\src\game.js` (sửa: tạo 4 bunker, collision với bullet)
- **Phụ thuộc:** Task 6
- **Mô tả việc cần làm:**
  - Export class `Bunker`:
    - Constructor `(x, y)`:
      - `this.x = x; this.y = y; this.w = CONFIG.BUNKER.W; this.h = CONFIG.BUNKER.H;`
      - Tạo offscreen canvas: `this.offscreen = document.createElement('canvas'); this.offscreen.width = this.w; this.offscreen.height = this.h;`
      - `const octx = this.offscreen.getContext('2d');`
      - Vẽ shape bunker (hình giống cái cổng vòm: hình chữ nhật + cắt vòm dưới + cắt 2 chân): có thể dùng `octx.fillStyle = CONFIG.BUNKER.COLOR;` + `octx.fillRect`, sau đó dùng `octx.globalCompositeOperation = 'destination-out'; octx.beginPath(); octx.arc(...) octx.fill();` để cắt phần arch dưới.
      - Cụ thể đơn giản: fillRect toàn bộ → destination-out arch hình tròn ở giữa-dưới (radius = w/4, center = (w/2, h)), destination-out 2 hình chữ nhật nhỏ ở 2 chân (w/4 mỗi bên ở đáy). Không cần đẹp, miễn hình lá chắn nhận ra được.
    - `render(ctx)`: `ctx.drawImage(this.offscreen, this.x, this.y);`
    - `damage(worldX, worldY, radius = CONFIG.BUNKER.ERODE_RADIUS)`:
      - Chuyển sang local: `const lx = worldX - this.x; const ly = worldY - this.y;`
      - `const octx = this.offscreen.getContext('2d'); octx.globalCompositeOperation = 'destination-out'; octx.beginPath(); octx.arc(lx, ly, radius, 0, Math.PI*2); octx.fill(); octx.globalCompositeOperation = 'source-over';`
    - `checkCollision(bx, by, bw, bh)`:
      - Nếu rect bullet không overlap rect bunker → return false.
      - `getImageData` của vùng overlap (clip vào bunker bounds), loop pixel, nếu có pixel alpha > 0 → return true.
      - Return false nếu toàn vùng đều trong suốt.
      - **Tối ưu:** chỉ getImageData khi rect-overlap dương; vùng nhỏ (~bullet 3x12) nên nhẹ.
  - Trong Game:
    - Khi vào PLAYING: tạo 4 bunker:
      ```js
      const spacing = (CONFIG.CANVAS_W - 4 * CONFIG.BUNKER.W) / 5;
      this.bunkers = [];
      const by = CONFIG.CANVAS_H - CONFIG.BUNKER.Y_FROM_BOTTOM;
      for (let i = 0; i < 4; i++) this.bunkers.push(new Bunker(spacing + i * (CONFIG.BUNKER.W + spacing), by));
      ```
    - Trong update: loop bullets alive, loop bunkers, gọi `bunker.checkCollision(b.x, b.y, b.w, b.h)`. Nếu true: `bunker.damage(b.x + b.w/2, b.y + (b.vy > 0 ? 0 : b.h));` (đục lỗ ở mép tiếp xúc — trên đỉnh nếu đạn invader đi xuống, dưới đáy nếu đạn player đi lên). Set `b.alive = false`.
    - Trong render: `for (const bk of this.bunkers) bk.render(ctx);`
- **Ràng buộc / convention:**
  - KHÔNG dùng pixel-erosion cho collision invader vs bunker (mà invader không bắn trực tiếp bunker — chỉ bullet va chạm). Tuy nhiên, **nếu invader grid chạm trực tiếp bunker** (tụt xuống chạm), game over (đã có ở Task 9).
- **Tiêu chí done:**
  - [ ] 4 bunker xuất hiện cuối màn hình PLAYING.
  - [ ] Đạn player bắn lên trúng đáy bunker → đục lỗ thấy được, đạn biến mất.
  - [ ] Đạn invader bắn xuống trúng đỉnh bunker → đục lỗ, đạn biến mất.
  - [ ] Bắn nhiều phát cùng vị trí → đạn xuyên qua được sau ~5-10 phát.
- **Cách verify:** Chơi tay, bắn liên tục vào bunker để xem erosion.

---

## Task 11 — UFO

- **Loại:** tạo mới + sửa
- **File liên quan:**
  - `D:\projects\vibe_spec\src\ufo.js` (mới)
  - `D:\projects\vibe_spec\src\game.js` (sửa: spawn UFO theo timer, collision)
- **Phụ thuộc:** Task 6
- **Mô tả việc cần làm:**
  - Export class `UFO`:
    - Constructor `(direction)`: `this.direction = direction; this.w = CONFIG.UFO.W; this.h = CONFIG.UFO.H; this.y = CONFIG.UFO.Y;` Nếu direction=1 → `this.x = -this.w;` else `this.x = CONFIG.CANVAS_W;` `this.vx = CONFIG.UFO.SPEED * direction;` `this.alive = true;` `this.pointValue = CONFIG.UFO.POINTS[Math.floor(Math.random() * CONFIG.UFO.POINTS.length)];`
    - `update(dt)`: `this.x += this.vx * dt;`
    - `render(ctx)`: drawBitmap SPRITES.UFO, color CONFIG.UFO.COLOR.
    - `isOffscreen()`: `(this.vx > 0 && this.x > CONFIG.CANVAS_W) || (this.vx < 0 && this.x + this.w < 0)`.
    - `getRect()`.
  - Trong Game:
    - Field: `this.ufo = null; this.nextUfoIn = randomBetween(CONFIG.UFO.SPAWN_MIN, CONFIG.UFO.SPAWN_MAX);` `this.ufoTimer = 0;`
    - Update PLAYING:
      - Nếu `this.ufo === null`: `this.ufoTimer += dt;` Nếu `>= this.nextUfoIn` → spawn `this.ufo = new UFO(Math.random() < 0.5 ? 1 : -1);` `this.ufoTimer = 0;` `this.nextUfoIn = randomBetween(...);`
      - Nếu `this.ufo`: `this.ufo.update(dt);` Nếu `isOffscreen()` → `this.ufo = null;`
      - Collision player bullet vs UFO: nếu trúng → `this.score += this.ufo.pointValue; this.ufo = null;` đặt bullet alive=false.
    - Render PLAYING: nếu `this.ufo` → render.
- **Ràng buộc / convention:**
  - UFO chỉ xuất hiện trong PLAYING. Khi GAME_OVER hoặc PAUSED không update/spawn.
- **Tiêu chí done:**
  - [ ] Trong 30s đầu của ván, UFO xuất hiện ít nhất 1 lần.
  - [ ] UFO bay ngang đỉnh màn hình.
  - [ ] Bắn trúng UFO → +điểm random {50, 100, 150, 300}, UFO biến mất.
  - [ ] UFO bay qua hết không bị bắn → biến mất, không cộng điểm.
- **Cách verify:** Chơi tay, đợi UFO spawn.

---

## Task 12 — AudioManager (Web Audio tone synthesis)

- **Loại:** tạo mới + sửa
- **File liên quan:**
  - `D:\projects\vibe_spec\src\audio.js` (mới)
  - `D:\projects\vibe_spec\src\game.js` (sửa: gọi audio.play tại các sự kiện)
  - `D:\projects\vibe_spec\src\invaders.js` (sửa: gọi audio.play khi march step)
- **Phụ thuộc:** Task 3 (cần input để trigger user gesture)
- **Mô tả việc cần làm:**
  - Export class `AudioManager`:
    - Constructor: `this.ctx = null; this.muted = false; this.ufoOsc = null; this.master = null;` Đọc `localStorage.getItem('spaceInvaders.muted')` set initial muted.
    - `ensureContext()`: nếu `this.ctx === null` → `this.ctx = new (window.AudioContext || window.webkitAudioContext)();` `this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : CONFIG.AUDIO.MASTER_VOLUME; this.master.connect(this.ctx.destination);`
    - Helper `_tone(freq, duration, type = 'square')`: ensureContext, tạo OscillatorNode + GainNode, connect tới master, set gain envelope (ramp lên 0.5*max → ramp xuống 0), start/stop trong `duration` giây.
    - `play(name)`:
      - 'shoot': `_tone(600, 0.1, 'square')` + slide xuống 200Hz.
      - 'invaderExplode': noise burst (dùng AudioBufferSourceNode chạy noise buffer 0.2s) hoặc đơn giản `_tone(150, 0.2, 'sawtooth')`.
      - 'playerExplode': nhiều tone descending 800→100 trong 0.5s, sawtooth.
      - 'march1': `_tone(110, 0.08, 'square')`
      - 'march2': `_tone(95, 0.08, 'square')`
      - 'march3': `_tone(82, 0.08, 'square')`
      - 'march4': `_tone(73, 0.08, 'square')`
      - 'ufoExplode': descending 400→100, 0.4s.
    - `startUfoLoop()`: nếu chưa có ufoOsc → tạo oscillator + LFO modulate (sine 8Hz pitch wobble) connect master. Set `this.ufoOsc`.
    - `stopUfoLoop()`: nếu `this.ufoOsc` → disconnect + stop, set null.
    - `setMuted(muted)`: `this.muted = muted;` Nếu master tồn tại → `master.gain.value = muted ? 0 : CONFIG.AUDIO.MASTER_VOLUME;` `localStorage.setItem('spaceInvaders.muted', muted ? '1' : '0');`
    - `toggleMuted()`: `setMuted(!this.muted); return this.muted;`
  - Tích hợp Game:
    - Constructor: `this.audio = new AudioManager();`
    - Trên transition TITLE → PLAYING: `this.audio.ensureContext();`
    - Trên phím M (bất kỳ state): `this.audio.toggleMuted();`
    - Khi player.shoot() → `this.audio.play('shoot');`
    - Khi invader chết → `this.audio.play('invaderExplode');`
    - Khi player.hit() → `this.audio.play('playerExplode');`
    - Khi UFO spawn → `this.audio.startUfoLoop();` Khi UFO chết hoặc despawn → `this.audio.stopUfoLoop();`
    - Khi UFO bị bắn → `this.audio.play('ufoExplode');`
  - Tích hợp InvaderGrid: lưu reference audio (truyền qua constructor hoặc qua game) — đơn giản: invader.update nhận audio làm param. Mỗi march step: gọi `audio.play(['march1','march2','march3','march4'][this.marchStepCounter++ % 4]);`
    - Đổi signature `InvaderGrid.update(dt, audio)` để Game truyền vào.
- **Ràng buộc / convention:**
  - LAZY tạo AudioContext (sau user gesture đầu tiên).
  - try/catch quanh localStorage, ignore lỗi.
  - Nếu Web Audio không available → degrade silent.
- **Tiêu chí done:**
  - [ ] Nghe tiếng shoot khi nhấn Space.
  - [ ] Nghe tiếng nổ khi giết invader.
  - [ ] Nghe tiếng march 4 nốt khi invader di chuyển, tempo tăng khi ít invader.
  - [ ] Nghe tiếng UFO loop khi UFO trên màn hình.
  - [ ] Phím M tắt/bật âm thanh.
  - [ ] Trạng thái muted persist qua reload.
- **Cách verify:** Chơi tay, nghe.

---

## Task 13 — HUD on canvas

- **Loại:** sửa
- **File liên quan:**
  - `D:\projects\vibe_spec\src\game.js` (sửa: render HUD)
- **Phụ thuộc:** Task 9, 12
- **Mô tả việc cần làm:**
  - Trong `Game.render(ctx)` (state PLAYING và PAUSED):
    - Vẽ HUD trên đỉnh canvas:
      - Trái: `SCORE: ${score.padStart(5,'0')}`
      - Giữa: `HI-SCORE: ${hiScore.padStart(5,'0')}`
      - Phải: `LIVES: ${'♥'.repeat(lives)}    LEVEL: ${level.padStart(2,'0')}`
    - Font `CONFIG.HUD.FONT`, color trắng, y = 25.
    - Dùng drawText helper từ Task 4.
  - Visual indicator mute: nếu `audio.muted` → vẽ "[MUTED]" góc phải dưới HUD hoặc cạnh "HI-SCORE".
- **Ràng buộc / convention:**
  - Không tạo HTML element, render thuần canvas.
- **Tiêu chí done:**
  - [ ] HUD hiển thị SCORE, HI-SCORE, LIVES, LEVEL chính xác.
  - [ ] LIVES dùng ký tự ♥ (hoặc fallback 'V' nếu font không support).
  - [ ] SCORE/HI-SCORE leading zero padding tới 5 chữ số.
  - [ ] LEVEL leading zero padding tới 2 chữ số.
  - [ ] Khi muted, hiện indicator.
- **Cách verify:** Quan sát HUD trong PLAYING.

---

## Task 14 — Title / Game Over / Pause / Level transition screens

- **Loại:** sửa
- **File liên quan:**
  - `D:\projects\vibe_spec\src\game.js` (sửa)
- **Phụ thuộc:** Task 13
- **Mô tả việc cần làm:**
  - **TITLE screen** (render):
    - "SPACE INVADERS" (32px, giữa, y=180).
    - Bảng điểm: vẽ minh hoạ 3 invader + UFO với điểm tương ứng (drawBitmap + drawText). Vd:
      ```
      =o=  10 PTS
      >M<  20 PTS
      /Y\  30 PTS
      UFO  ??? PTS
      ```
      (Có thể dùng drawBitmap với SPRITES.INVADER_OCTOPUS_A + drawText, etc.)
    - "PRESS ENTER TO START" (16px, giữa, y=480).
    - `HI-SCORE: 01500` (16px, giữa, y=520).
  - **GAME_OVER screen**:
    - "GAME OVER" (40px, giữa, y=250, màu đỏ).
    - "FINAL SCORE: 01234" (20px, giữa, y=320).
    - Nếu vừa set hi-score: thêm "NEW HI-SCORE!" (16px, giữa, y=360, vàng).
    - "PRESS ENTER TO CONTINUE" (16px, giữa, y=440).
    - Background: vẫn render frame cuối của PLAYING dim 50% (vẽ overlay đen alpha 0.5 sau).
  - **PAUSED screen**:
    - Render PLAYING frame như thường.
    - Overlay đen alpha 0.5 toàn canvas.
    - "PAUSED" (40px, giữa, y=280).
    - "PRESS P TO RESUME" (16px, giữa, y=340).
  - **LEVEL TRANSITION** (substate trong PLAYING hoặc 1 state mới):
    - Thêm `this.levelTransitionTimer = 0;` Khi `invaders.getAliveCount() === 0`:
      - Đặt `this.levelTransitionTimer = 1.5;`
      - Trong update: nếu timer > 0 → `timer -= dt;` Skip update entity (chỉ render). Khi `timer <= 0` → tăng level, spawn lưới mới, reset bunker (recreate).
      - Render text "LEVEL N COMPLETE" (32px, giữa).
  - Trên transitions:
    - Khi vào GAME_OVER: lưu hi-score: `try { localStorage.setItem(CONFIG.STORAGE_KEY, String(this.hiScore)); } catch {}`.
    - Khi quay lại TITLE: reset state nhưng giữ hi-score.
- **Ràng buộc / convention:**
  - Tất cả text trên canvas, không HTML.
  - Phím Enter hoạt động đúng tại TITLE và GAME_OVER, không phản ứng tại PLAYING/PAUSED.
- **Tiêu chí done:**
  - [ ] TITLE hiển thị đủ thành phần.
  - [ ] PAUSED freeze frame + overlay text "PAUSED".
  - [ ] GAME_OVER hiển thị final score + (nếu có) "NEW HI-SCORE".
  - [ ] LEVEL N COMPLETE hiện 1.5s rồi vào level tiếp.
  - [ ] Flow: TITLE → PLAYING → die hết life → GAME_OVER → Enter → TITLE.
- **Cách verify:** Chơi 1 ván full, check flow.

---

## Task 15 — High score localStorage persistence

- **Loại:** sửa
- **File liên quan:**
  - `D:\projects\vibe_spec\src\game.js` (sửa)
- **Phụ thuộc:** Task 14
- **Mô tả việc cần làm:**
  - Trong `Game.constructor`: đọc hi-score:
    ```js
    try {
      this.hiScore = parseInt(localStorage.getItem(CONFIG.STORAGE_KEY) || '0', 10) || 0;
    } catch { this.hiScore = 0; }
    ```
  - Trong update khi `score > hiScore`: `this.hiScore = this.score; this._newHiScoreThisGame = true;`
  - Khi vào GAME_OVER: ghi lại như Task 14.
  - Reset state khi từ TITLE → PLAYING: `score=0; lives=3; level=1; bonusLifeGranted=false; _newHiScoreThisGame=false;` (KHÔNG reset hiScore).
- **Ràng buộc / convention:**
  - try/catch quanh mọi localStorage call.
  - Không lưu data khác (không cần — chỉ hi-score và muted, mute đã làm ở Task 12).
- **Tiêu chí done:**
  - [ ] Chơi 1 ván đạt điểm cao → reload trang → TITLE hiện hi-score cũ.
  - [ ] Private/incognito: không crash console.
- **Cách verify:** Manual test: chơi → reload → kiểm.

---

## Task 16 — Edge case polish + final smoke test

- **Loại:** sửa
- **File liên quan:** mọi file (chỉ sửa nhỏ)
- **Phụ thuộc:** tất cả tasks trước
- **Mô tả việc cần làm:**
  - **Edge case 1:** Player chết trong khi đang explode → không trừ thêm life. Trong collision check: `if (player.alive && !player.exploding && rectOverlap(...))`.
  - **Edge case 2:** UFO không spawn trong PAUSED/GAME_OVER → đảm bảo spawn logic chỉ trong state PLAYING.
  - **Edge case 3:** Đạn invader spawn từ shooter — đảm bảo shooter còn alive khi spawn (recheck ngay trước).
  - **Edge case 4:** Khi bunker bị invader chạm trực tiếp → check `invaders.getBottomY() >= bunkerY` đúng (Task 9 đã có).
  - **Edge case 5:** Resize window → canvas vẫn chạy đúng (CSS scale tự xử, không cần code JS).
  - **Edge case 6:** Multiple đạn hit cùng 1 invader cùng frame → chỉ count 1.
  - **Smoke test cuối:**
    - [ ] Chơi 1 ván từ TITLE → 1 level đầy đủ.
    - [ ] Chết 3 lần → GAME_OVER.
    - [ ] Restart → quay về TITLE.
    - [ ] Hi-score persist qua reload.
    - [ ] Tab switch sang tab khác 5s → return → game không spiral, frame mượt.
    - [ ] Console KHÔNG có error đỏ trong toàn ván.
- **Tiêu chí done:**
  - [ ] Tất cả edge case ở trên xử lý đúng.
  - [ ] Smoke test pass full.
- **Cách verify:** Chơi end-to-end. Bật DevTools console, kiểm không có error đỏ.

---

## Checklist nghiệm thu tổng thể

- [ ] Tất cả 16 task done
- [ ] Không có file asset ngoài (PNG, MP3, WAV, font files)
- [ ] Không có `node_modules`, `package.json`, build config — pure HTML+JS
- [ ] Mở `index.html` trong Chrome/Edge/Firefox → game chạy mượt
- [ ] Khớp đầy đủ "Tiêu chí Done" trong `spec.md` mục 8
- [ ] Code tuân thủ convention spec mục 6 (ES6 modules, file naming, constants trong config.js)
- [ ] 60 FPS ổn định, không drop khi mọi entity active
