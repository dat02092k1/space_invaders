# Spec — Space Invaders (Vanilla JS / Canvas 2D)

> Tài liệu này là nguồn sự thật cho việc implement. Subagent đọc file này thay vì đọc lại hội thoại brainstorm.

## 1. Mục tiêu
- **Bài toán cần giải:** Triển khai lại game arcade Space Invaders (1978) chạy trong browser hiện đại, có thể chơi được full một ván từ Title → Play → Game Over → Restart.
- **Giá trị mang lại:** Mini-project hoàn chỉnh để demo kỹ thuật game loop, Canvas 2D rendering, Web Audio synthesis, pixel-perfect collision — không phụ thuộc framework hay asset ngoài.

## 2. Phạm vi

**In scope**
- Người chơi: di chuyển trái/phải, bắn đạn lên (mỗi lần chỉ 1 viên trên màn hình).
- Lưới quân địch 5 hàng × 11 cột, di chuyển ngang, chạm rìa → tụt 1 step + đảo chiều.
- Tốc độ "march" tăng phi tuyến khi số invader giảm (chuẩn arcade: càng ít càng nhanh).
- Quân địch bắn đạn xuống (max 3 viên trên màn hình, random 0.5–1.5s/lần).
- 4 bunker (lá chắn) ăn mòn pixel-perfect khi trúng đạn (cả 2 phía).
- UFO bonus bay ngang phía trên ngẫu nhiên mỗi 20–30s, điểm random {50, 100, 150, 300}.
- 3 mạng + bonus 1 mạng lần đầu đạt 1500 điểm.
- Game over khi hết mạng HOẶC invader chạm hàng bunker.
- Level lặp lại: clear hết invader → reset lưới + tăng tốc khởi điểm 10%/level.
- 4 màn hình: TITLE, PLAYING, PAUSED, GAME_OVER.
- HUD vẽ trên canvas: SCORE, HI-SCORE, LIVES, LEVEL.
- High score lưu localStorage.
- Audio synthesized bằng Web Audio API (zero file): shoot, invader explode, player explode, march tick 4 nốt, UFO loop, UFO explode.
- Phím Mute (M), Pause (P), Start/Restart (Enter), ←/→ di chuyển, Space bắn.
- Responsive: canvas logical 800×600, CSS scale fit-to-viewport, giữ aspect 4:3, `image-rendering: pixelated`.
- Desktop browser (Chrome/Edge/Firefox/Safari hiện đại).

**Out of scope** (ghi rõ để subagent không tự ý mở rộng)
- Power-ups, boss, multiplayer, đa vũ khí.
- Stage/wave có thiết kế riêng (chỉ lặp lại + tăng tốc).
- Online leaderboard.
- Touch / gamepad / mobile UI overlay.
- Auto-fire (giữ Space liên tục).
- Background music liên tục (tiếng march là BGM).
- Asset files (PNG, WAV, MP3, font files).
- Build step (Webpack/Vite/Rollup).
- Test framework (Jest/Vitest/Playwright).
- TypeScript.
- Animation tween library.
- IE11 / legacy browser support.

## 3. Data model

Không có DB. State trong runtime (class instances) + 1 key localStorage.

**Runtime state (class `Game`)**
| Field | Type | Mô tả |
|---|---|---|
| `state` | `'TITLE' \| 'PLAYING' \| 'PAUSED' \| 'GAME_OVER'` | màn hình hiện tại |
| `score` | number | điểm hiện tại |
| `hiScore` | number | điểm cao nhất (đọc từ localStorage lúc start) |
| `lives` | number | số mạng còn (init 3) |
| `level` | number | level hiện tại (init 1) |
| `bonusLifeGranted` | boolean | đã cộng bonus life @1500 chưa |
| `player` | `Player` | entity người chơi |
| `invaders` | `InvaderGrid` | lưới invader |
| `bullets` | `Bullet[]` | tất cả đạn (player + invader trộn lẫn, có field `owner`) |
| `bunkers` | `Bunker[4]` | 4 bunker |
| `ufo` | `UFO \| null` | UFO hiện tại (null nếu chưa spawn) |
| `audio` | `AudioManager` | quản lý âm thanh |
| `input` | `InputManager` | quản lý input |

**Entity fields tóm tắt**
- `Player { x, y, width, height, speed, alive, explodeTimer }`
- `Invader { row, col, type: 'squid'|'crab'|'octopus', alive }` — vị trí tính qua grid origin + col*step.
- `InvaderGrid { originX, originY, dir: 1|-1, marchTimer, animFrame, invaders: Invader[][] }`
- `Bullet { x, y, vy, owner: 'player'|'invader', alive }`
- `Bunker { x, y, offscreenCanvas, width: 88, height: 64 }` — pixel data trong offscreen canvas.
- `UFO { x, y, vx, alive, pointValue }`

**localStorage**
- Key: `spaceInvaders.hiScore`
- Value: số nguyên dưới dạng string. Đọc qua `parseInt(... || '0', 10)`. Ghi mỗi khi `score > hiScore`.

## 4. Luồng & trạng thái

**Happy path**
1. User mở `index.html` → canvas hiển thị → state = `TITLE`.
2. User nhấn Enter → state = `PLAYING`, init level 1 (lives=3, score=0, spawn lưới invader đầy + 4 bunker).
3. User di chuyển ←/→, bắn Space → invader chết → cộng điểm theo loại.
4. Invader bắn xuống, player tránh / né sau bunker.
5. UFO xuất hiện ngẫu nhiên → bắn trúng → cộng điểm bonus.
6. Clear hết invader → hiện "LEVEL N COMPLETE" ~1.5s → reset grid + tăng tốc 10% → tiếp tục.
7. Đạt 1500 điểm lần đầu → cộng 1 life (chỉ 1 lần/ván).
8. Player chết → -1 life, hiển thị explosion ~1s, respawn nếu còn life.
9. Hết life HOẶC invader chạm hàng bunker → state = `GAME_OVER`, lưu hi-score nếu vượt.
10. User nhấn Enter → quay lại TITLE → có thể chơi lại.

**State transitions**
```
TITLE --Enter--> PLAYING
PLAYING --P--> PAUSED --P--> PLAYING
PLAYING --(lives=0 OR invader chạm hàng bunker)--> GAME_OVER
GAME_OVER --Enter--> TITLE
* --M--> toggle mute (không đổi state)
```

**Nhánh lỗi / edge case**
- Tab inactive → `requestAnimationFrame` pause → khi return, clamp deltaTime ≤ 0.25s để tránh "spiral of death".
- Player bắn khi đạn player còn trên màn hình → bỏ qua (rule 1 bullet).
- Player giữ Space liên tục → không auto-fire, phải nhả ra rồi nhấn lại (input edge detection).
- Player chết khi đang explode → không trừ thêm life.
- Mất focus tab → input "stuck" → InputManager nghe `blur` để clear key state.
- Bunker bị bắn quá nhiều ở 1 chỗ → đạn xuyên qua (đúng arcade gốc).
- UFO bay ra khỏi màn hình mà chưa bị bắn → despawn không cộng điểm.
- localStorage bị disable (private mode) → wrap try/catch, treat as hiScore=0.
- AudioContext bị block trước first user gesture → tạo `AudioContext` LAZY trong handler Enter đầu tiên.
- Cùng frame: đạn player trúng invader + đạn invader trúng player → xử lý player chết SAU khi cộng điểm invader.
- Cả 2 đạn cùng frame trúng cùng 1 invader → chỉ 1 đạn được counted, đạn còn lại được destroy nhưng không double điểm.

## 5. Interface / Contract

Đây là project standalone, không có public API. "Contract" ở đây là interface giữa các class.

**Class `Game` (game.js)**
```js
class Game {
  constructor(canvas: HTMLCanvasElement)
  start(): void                      // gọi 1 lần, bắt đầu loop
  update(dt: number): void           // dt = fixed 1/60
  render(ctx: CanvasRenderingContext2D): void
  setState(newState): void
}
```

**Class `Player`**
```js
class Player {
  constructor(x: number, y: number)
  update(dt, input: InputManager): void
  render(ctx): void
  shoot(): Bullet | null             // return null nếu đang có đạn trên màn hình
  hit(): void                        // trigger explode animation
  reset(): void                      // respawn
}
```

**Class `InvaderGrid`**
```js
class InvaderGrid {
  constructor(level: number)         // dùng level để set tốc độ khởi điểm
  update(dt): void
  render(ctx): void
  getAliveCount(): number
  getRandomShooter(): Invader | null // chọn invader hàng dưới cùng còn sống mỗi cột
  getBottomY(): number               // y của hàng dưới cùng còn sống
  checkBulletHit(bullet: Bullet): Invader | null
}
```

**Class `Bullet`**
```js
class Bullet {
  constructor(x, y, vy, owner: 'player'|'invader')
  update(dt): void
  render(ctx): void
  isOffscreen(canvasHeight): boolean
  getRect(): {x, y, w, h}            // cho collision
}
```

**Class `Bunker`**
```js
class Bunker {
  constructor(x: number, y: number)  // tạo offscreen canvas 88x64, vẽ bitmap shape
  render(ctx): void                  // drawImage offscreen lên ctx chính
  checkCollision(bx, by, bw, bh): boolean  // có pixel non-transparent trong rect không
  damage(x, y, radius=6): void       // đục lỗ tròn quanh điểm x,y
}
```

**Class `UFO`**
```js
class UFO {
  constructor(direction: 1|-1)       // spawn ngoài biên trái/phải
  update(dt): void
  render(ctx): void
  isOffscreen(canvasWidth): boolean
  getRect()
  getPointValue(): number            // random {50,100,150,300} khi spawn
}
```

**Class `InputManager`**
```js
class InputManager {
  constructor()                       // attach window keydown/keyup/blur
  isDown(key: string): boolean        // key đang được giữ
  wasPressed(key: string): boolean    // edge: vừa nhấn xuống frame này (clear sau khi gọi)
  destroy(): void
}
```
Key codes dùng `event.code` (vd `'ArrowLeft'`, `'ArrowRight'`, `'Space'`, `'KeyA'`, `'KeyD'`, `'KeyM'`, `'KeyP'`, `'KeyW'`, `'ArrowUp'`, `'Enter'`).

**Class `AudioManager`**
```js
class AudioManager {
  constructor()
  ensureContext(): void               // lazy create AudioContext (sau user gesture)
  play(name: 'shoot'|'invaderExplode'|'playerExplode'|'march1'|'march2'|'march3'|'march4'|'ufoExplode'): void
  startUfoLoop(): void
  stopUfoLoop(): void
  setMuted(muted: boolean): void
  toggleMuted(): boolean              // return new state
}
```

**Format lỗi:** Không có lỗi cần phơi ra user. Lỗi runtime (vd localStorage fail, AudioContext fail) → `console.warn` + degrade gracefully.

## 6. Dependencies & ràng buộc kỹ thuật

**Module/service bị đụng:** không (greenfield).

**Thư viện dùng:** KHÔNG. Pure browser APIs:
- HTML5 Canvas 2D
- Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`)
- `window.requestAnimationFrame`
- `window.localStorage`
- `KeyboardEvent`

**Convention bắt buộc:**
- ES6 modules: mỗi class 1 file, dùng `export class X { }` và `import { X } from './x.js'`.
- File extension `.js` BẮT BUỘC trong import path (browser ES modules yêu cầu).
- Tất cả constant nằm trong `src/config.js` (canvas size, speeds, colors, sprite data references). KHÔNG hardcode magic number trong logic code.
- Không có `var`, chỉ `const`/`let`.
- Tên file kebab-case, tên class PascalCase, tên biến/hàm camelCase.
- Indent 2 spaces, semicolon ON.
- Không log lan tràn; chỉ `console.warn`/`console.error` cho degradation paths.
- Mọi entity render dựa trên `this.x, this.y` (top-left), không dùng center-based.
- Mọi entity dùng `update(dt)` với `dt` đơn vị giây (không ms).
- Game loop **fixed timestep** 1/60s với accumulator pattern; clamp frame time max 0.25s.
- Không dùng global state; mọi dependency truyền qua constructor.
- Không sửa prototype của built-in (Array, Object…).

**Cấu trúc thư mục cuối cùng:**
```
specs/space-invaders/
  ├── spec.md                 (file này)
  └── plan.md                 (task list)

(code tạo ở root của project)
space-invaders/               (KHÔNG tạo subfolder — code đặt ngay tại D:\projects\vibe_spec\)
  ├── index.html
  └── src/
      ├── main.js             (entry: tạo canvas, init Game, start loop)
      ├── config.js           (mọi constant)
      ├── game.js             (class Game + state machine + game loop)
      ├── player.js
      ├── invaders.js         (class Invader + class InvaderGrid)
      ├── bullet.js
      ├── bunker.js
      ├── ufo.js
      ├── input.js            (class InputManager)
      ├── audio.js            (class AudioManager)
      ├── renderer.js         (helper drawBitmap(ctx, matrix, x, y, scale, color))
      └── sprites.js          (bitmap matrix constants: PLAYER, INVADER_SQUID_A/B, ...)
```

**LƯU Ý vị trí code:** Project hiện tại có `.claude/` và `specs/` ở root. **Code game đặt thẳng ở root `D:\projects\vibe_spec\index.html` và `D:\projects\vibe_spec\src/...`** — không tạo subfolder `space-invaders/`. Cấu trúc cuối cùng:
```
D:\projects\vibe_spec\
  ├── .claude\
  ├── specs\space-invaders\
  ├── index.html
  └── src\
      ├── main.js
      ├── config.js
      └── ...
```

## 7. Phi chức năng

- **Hiệu năng:** Target 60 FPS ổn định trên laptop trung bình. Số entity peak ~55 invader + ~10 bullet + 4 bunker + 1 UFO + 1 player < 100 → Canvas 2D dư sức. Tránh `getImageData` mỗi frame (chỉ gọi khi collision với bunker, không gọi mọi frame).
- **Bảo mật:** N/A — game offline.
- **Logging:** `console.warn` cho degradation (localStorage/audio fail). Không log trong hot path (game loop).
- **i18n:** N/A — text trong game tiếng Anh ("SCORE", "GAME OVER", "PRESS ENTER", …).
- **Accessibility:** Không required cho scope này (game arcade nặng phản xạ, ARIA không phù hợp).

## 8. Tiêu chí Done

- [ ] Mở `D:\projects\vibe_spec\index.html` trực tiếp trong browser (hoặc qua `python -m http.server`) thấy màn TITLE.
- [ ] Nhấn Enter → bắt đầu PLAYING với 3 lives, lưới đầy 5×11, 4 bunker.
- [ ] Di chuyển ←/→, bắn Space, bắn được 1 viên/lần, viên đạn bay lên đúng tốc độ.
- [ ] Invader di chuyển ngang đều, chạm rìa tụt + đảo chiều, càng ít invader càng nhanh có thể nhìn thấy rõ.
- [ ] Invader bắn đạn xuống, max 3 viên trên màn hình.
- [ ] Bunker bị đục lỗ pixel-perfect khi đạn trúng (cả từ trên và dưới).
- [ ] UFO xuất hiện ngẫu nhiên trong vòng 30s đầu tiên của game, bắn trúng → cộng điểm random {50, 100, 150, 300}.
- [ ] Player chết khi bị đạn trúng → animation explode → respawn nếu còn life.
- [ ] Clear hết invader → hiện "LEVEL N COMPLETE" → vào level kế tiếp với tốc độ nhanh hơn.
- [ ] Đạt 1500 điểm → +1 life (1 lần duy nhất/ván).
- [ ] Hết life HOẶC invader chạm hàng bunker → GAME_OVER, hiện score cuối + "PRESS ENTER".
- [ ] Hi-score lưu trong localStorage, vẫn còn sau khi reload trang.
- [ ] Phím P toggle PAUSED, phím M toggle mute (visual indicator).
- [ ] Có âm thanh shoot, invader explode, player explode, march 4 nốt tăng tempo, UFO loop, UFO explode.
- [ ] Canvas scale theo viewport mà giữ pixel sharp (image-rendering: pixelated).
- [ ] Chơi 1 ván full không lỗi console, không drop FPS rõ rệt.
- [ ] Tab switch → return → game không bị "spiral" (lụi đột ngột).
