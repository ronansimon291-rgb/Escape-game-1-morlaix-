import type { FirewallId } from '../game/types';

// 16-color Cyber-Noël cartoon palette (RGB triples)
const PALETTE: readonly [number, number, number][] = [
  [7, 17, 31],     // 0: Polar Midnight Sky
  [17, 36, 62],    // 1: Deep Roof Night Blue
  [30, 136, 229],  // 2: Glacier Blue (Ice / Gift)
  [56, 189, 248],  // 3: Ice Cyan (Shimmer / Ice patch)
  [30, 138, 91],   // 4: Pine Green (Christmas Tree)
  [52, 211, 153],  // 5: Aurora Mint (Tree highlight / Gift)
  [217, 38, 56],   // 6: Santa Red (Suit / Bricks)
  [158, 42, 43],   // 7: Deep Chimney Brick Red
  [244, 180, 0],   // 8: Luminous Gold (Window glow / Star / Ribbon)
  [254, 240, 138], // 9: Sparkle Yellow (Firelight / Stars)
  [245, 124, 0],   // 10: Warm Hearth Orange
  [141, 85, 36],   // 11: Gift Sack Brown / Roof Wood
  [252, 213, 181], // 12: Santa Face Peach
  [255, 255, 255], // 13: Snow White / Beard / Fur Trim
  [148, 163, 184], // 14: Steel Mortar / Metal Grate
  [15, 23, 42],    // 15: Boots / Belt / Chimney Interior
];

// Compact 5x5 bitmap pixel font for crisp comic banners inside GIF frames
const FONT_5X5: Record<string, string[]> = {
  A: ['01110', '10001', '11111', '10001', '10001'],
  B: ['11110', '10001', '11110', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  F: ['11111', '10000', '11110', '10000', '10000'],
  G: ['01111', '10000', '10111', '10001', '01111'],
  H: ['10001', '10001', '11111', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '11111'],
  J: ['00001', '00001', '00001', '10001', '01110'],
  K: ['10001', '10010', '11100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '11110', '10000', '10000'],
  Q: ['01110', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '11110', '10010', '10001'],
  S: ['01111', '10000', '01110', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10101', '11011', '10001'],
  X: ['10001', '01010', '00100', '01010', '10001'],
  Y: ['10001', '01010', '00100', '00100', '00100'],
  Z: ['11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10011', '10101', '11001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '01110'],
  '2': ['11110', '00001', '01110', '10000', '11111'],
  '3': ['11110', '00001', '01110', '00001', '11110'],
  '4': ['10010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '11110'],
  '6': ['01110', '10000', '11110', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '00100'],
  '8': ['01110', '10001', '01110', '10001', '01110'],
  '9': ['01110', '10001', '01111', '00001', '01110'],
  '!': ['00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00110', '00000', '00100'],
  '/': ['00001', '00010', '00100', '01000', '10000'],
  '-': ['00000', '00000', '11111', '00000', '00000'],
  ' ': ['00000', '00000', '00000', '00000', '00000'],
};

const WIDTH = 240;
const HEIGHT = 144;

class PixelCanvas {
  readonly w = WIDTH;
  readonly h = HEIGHT;
  readonly buf: Uint8Array;

  constructor(fillColor = 0) {
    this.buf = new Uint8Array(this.w * this.h);
    this.buf.fill(fillColor);
  }

  px(x: number, y: number, c: number): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 0 && ix < this.w && iy >= 0 && iy < this.h) {
      this.buf[iy * this.w + ix] = c;
    }
  }

  rect(x: number, y: number, w: number, h: number, c: number): void {
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    for (let py = y0; py < y1; py++) {
      const row = py * this.w;
      for (let px = x0; px < x1; px++) {
        this.buf[row + px] = c;
      }
    }
  }

  frameRect(x: number, y: number, w: number, h: number, fill: number, border: number): void {
    this.rect(x, y, w, h, border);
    this.rect(x + 2, y + 2, w - 4, h - 4, fill);
  }

  circle(cx: number, cy: number, r: number, c: number): void {
    const r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + r));
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        if (dx * dx + dy * dy <= r2) {
          this.buf[py * this.w + px] = c;
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, c: number, thickness = 1): void {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    const half = Math.floor(thickness / 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      this.rect(x - half, y - half, thickness, thickness, c);
    }
  }

  star(cx: number, cy: number, r: number, c: number): void {
    this.line(cx - r, cy, cx + r, cy, c, 1);
    this.line(cx, cy - r, cx, cy + r, c, 1);
    this.px(cx - 1, cy - 1, c);
    this.px(cx + 1, cy + 1, c);
    this.px(cx - 1, cy + 1, c);
    this.px(cx + 1, cy - 1, c);
  }

  text(str: string, x: number, y: number, c: number, scale = 1): void {
    const upper = str.toUpperCase();
    let curX = x;
    for (let i = 0; i < upper.length; i++) {
      const glyph = FONT_5X5[upper[i]] ?? FONT_5X5[' '];
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[row][col] === '1') {
            this.rect(curX + col * scale, y + row * scale, scale, scale, c);
          }
        }
      }
      curX += 6 * scale;
    }
  }
}

/* ---------- Reusable Pixel-Art Props for Santa's Chimney Quest ---------- */

function drawNightSkyAndSnow(g: PixelCanvas, f: number): void {
  // Subtle twinkling stars
  const stars: [number, number][] = [
    [16, 12],
    [48, 22],
    [82, 10],
    [122, 18],
    [164, 11],
    [206, 20],
    [226, 10],
  ];
  for (let i = 0; i < stars.length; i++) {
    const [sx, sy] = stars[i];
    const col = (f + i) % 3 === 0 ? 9 : 13;
    g.px(sx, sy, col);
    if ((f + i) % 4 === 0) g.star(sx, sy, 2, 9);
  }
  // Falling snow flakes
  for (let i = 0; i < 10; i++) {
    const sx = (i * 27 + f * 4) % WIDTH;
    const sy = (i * 19 + f * 6) % 108;
    g.rect(sx, sy, 2, 2, i % 3 === 0 ? 3 : 13);
  }
}

function drawBrickChimney(g: PixelCanvas, x: number, y: number, w: number, h: number): void {
  // Brick body
  g.rect(x, y, w, h, 7);
  // Horizontal mortar lines & staggered brick pattern
  for (let row = 0; row < h; row += 8) {
    g.rect(x, y + row, w, 1, 14);
    const offset = (row / 8) % 2 === 0 ? 0 : 7;
    for (let col = offset; col < w; col += 14) {
      g.rect(x + col, y + row, 1, 8, 14);
      g.rect(x + col + 2, y + row + 2, Math.min(8, w - col - 3), 4, 6);
    }
  }
  // Chimney rim with snowy cap
  g.rect(x - 4, y - 5, w + 8, 7, 7);
  g.rect(x - 4, y - 5, w + 8, 2, 14);
  g.rect(x - 4, y - 7, w + 8, 3, 13);
}

function drawSanta(
  g: PixelCanvas,
  x: number,
  y: number,
  opts: {
    withSack?: boolean;
    armsUp?: boolean;
    facingLeft?: boolean;
    slipping?: boolean;
    upsideDown?: boolean;
    step?: number;
  } = {},
): void {
  const { withSack = true, armsUp = false, slipping = false, upsideDown = false, step = 0 } = opts;

  if (upsideDown) {
    // Santa diving head-first with black boots sticking up!
    // Boots kicking at top
    const kick = step % 2 === 0 ? -2 : 2;
    g.rect(x + 4, y - 4 + kick, 6, 7, 15);
    g.rect(x + 14, y - 4 - kick, 6, 7, 15);
    // Red legs & coat
    g.rect(x + 4, y + 3, 16, 14, 6);
    g.rect(x + 3, y + 8, 18, 3, 15);
    g.rect(x + 10, y + 8, 4, 3, 8);
    // White trim & head pointing down
    g.rect(x + 4, y + 17, 16, 3, 13);
    g.circle(x + 12, y + 23, 5, 12);
    g.rect(x + 8, y + 26, 8, 5, 6);
    g.circle(x + 12, y + 32, 2, 13);
    return;
  }

  if (slipping) {
    // Santa leaning back comically, legs kicked up in air!
    if (withSack) {
      g.circle(x - 10, y + 8, 9, 11);
      g.rect(x - 12, y - 2, 5, 4, 8);
    }
    // Tilted body
    g.rect(x, y + 4, 16, 14, 6);
    g.rect(x, y + 12, 16, 3, 15);
    g.rect(x + 6, y + 12, 4, 3, 8);
    // Kicking legs up right
    g.line(x + 14, y + 15, x + 26, y + 10, 6, 4);
    g.rect(x + 24, y + 6, 6, 6, 15);
    g.line(x + 12, y + 17, x + 22, y + 20, 6, 4);
    g.rect(x + 21, y + 17, 6, 5, 15);
    // Head + beard + hat flying back
    g.circle(x + 6, y - 2, 6, 12);
    g.rect(x + 2, y, 9, 6, 13); // beard
    g.px(x + 9, y - 3, 15); // shocked eye
    g.rect(x, y - 9, 11, 3, 13);
    g.rect(x - 3, y - 13, 10, 4, 6);
    g.circle(x - 5, y - 12, 2, 13);
    // Flailing arms
    g.line(x + 10, y + 6, x + 18, y - 4, 6, 3);
    g.px(x + 19, y - 5, 13);
    return;
  }

  // Gift sack on Santa's back (left side)
  if (withSack) {
    g.circle(x - 6, y + 11, 9, 11);
    g.rect(x - 9, y + 1, 6, 4, 11);
    g.rect(x - 9, y + 4, 6, 2, 8); // gold tie
    // Peek of colorful gift box sticking out of sack!
    g.rect(x - 11, y - 2, 5, 5, 2);
    g.rect(x - 9, y - 2, 1, 5, 8);
  }

  // Legs & boots
  const legOff = step % 2 === 0 ? 0 : 2;
  g.rect(x + 3, y + 22 - legOff, 5, 6, 15);
  g.rect(x + 11, y + 22 + legOff, 5, 6, 15);

  // Red coat + white hem + black belt + gold buckle
  g.rect(x + 1, y + 8, 17, 14, 6);
  g.rect(x + 1, y + 20, 17, 2, 13);
  g.rect(x + 1, y + 15, 17, 3, 15);
  g.rect(x + 8, y + 15, 4, 3, 8);

  // Arms
  if (armsUp) {
    g.line(x + 2, y + 10, x - 4, y + 1, 6, 3);
    g.line(x + 17, y + 10, x + 23, y + 1, 6, 3);
    g.rect(x - 5, y - 1, 3, 3, 13);
    g.rect(x + 22, y - 1, 3, 3, 13);
  } else {
    g.rect(x + 17, y + 10, 4, 7, 6);
    g.rect(x + 17, y + 16, 4, 2, 13);
  }

  // Head + rosy cheek + eye + fluffy white beard
  g.circle(x + 10, y + 2, 6, 12);
  g.rect(x + 5, y + 4, 11, 6, 13); // beard
  g.rect(x + 7, y + 9, 7, 3, 13);
  g.px(x + 12, y, 15); // eye
  g.px(x + 14, y + 2, 6); // red nose

  // Santa hat + white pompom
  g.rect(x + 4, y - 5, 12, 3, 13);
  g.rect(x + 5, y - 9, 9, 4, 6);
  g.rect(x + 2, y - 8, 4, 3, 6);
  g.circle(x + 1, y - 6, 2, 13);
}

function drawGiftBox(g: PixelCanvas, x: number, y: number, w: number, h: number, boxCol: number, ribbonCol: number): void {
  g.rect(x, y, w, h, boxCol);
  g.rect(x + Math.floor(w / 2) - 1, y, 2, h, ribbonCol);
  g.rect(x, y + Math.floor(h / 2) - 1, w, 2, ribbonCol);
  // Bow on top
  g.px(x + Math.floor(w / 2) - 2, y - 1, ribbonCol);
  g.px(x + Math.floor(w / 2) + 1, y - 1, ribbonCol);
}

/* ---------- 4-Episode Santa Chimney Progression Animations ---------- */

function drawFw1Frame(f: number): Uint8Array {
  // EPISODE 1/4: Santa swoops onto the snowy roof & spots the distant chimney!
  const g = new PixelCanvas(0);
  drawNightSkyAndSnow(g, f);

  // Glowing full moon
  g.circle(26, 24, 10, 9);
  g.circle(29, 22, 8, 0); // crescent!

  // House body + warm glowing window
  g.rect(42, 82, 168, 42, 1);
  g.frameRect(102, 92, 26, 22, 8, 11);
  g.line(115, 94, 115, 112, 11, 2);
  g.line(104, 103, 126, 103, 11, 2);

  // Snowy pitched roof
  g.rect(28, 72, 194, 14, 13);
  g.rect(34, 82, 182, 4, 3);

  // Distant red-brick chimney on far right of roof
  drawBrickChimney(g, 180, 44, 28, 30);

  // Santa swoops in from left sky (f=0..4), skids on roof (f=5..7), waves spotting chimney (f=8..11)
  if (f <= 4) {
    const sx = 12 + f * 15;
    const sy = 20 + f * 6;
    // Mini sleigh jet exhaust
    g.circle(sx - 12, sy + 20, 4, 8);
    g.circle(sx - 18, sy + 22, 3, 10);
    drawSanta(g, sx, sy, { withSack: true, step: f });
  } else if (f <= 7) {
    const sx = 72 + (f - 5) * 8;
    drawSanta(g, sx, 46, { withSack: true, step: f });
    // Snow skid spray!
    g.circle(sx - 4, 71, 4, 13);
    g.circle(sx - 11, 69, 3, 3);
    g.circle(sx + 20, 72, 3, 13);
  } else {
    drawSanta(g, 92, 46, { withSack: true, armsUp: f % 2 === 0, step: f });
    // Yellow comic exclamation spotting the chimney!
    g.frameRect(122, 26, 20, 18, 9, 6);
    g.text('!', 129, 30, 6, 2);
    // Pointing arrow toward chimney
    if (f % 2 === 0) {
      g.line(146, 36, 168, 44, 8, 2);
      g.star(194, 34, 4, 9);
    }
  }

  // Bottom progress banner
  g.frameRect(20, 120, 200, 20, 4, 8);
  g.text('1/4 SUR LE TOIT!', 30, 125, 13, 2);
  return g.buf;
}

function drawFw2Frame(f: number): Uint8Array {
  // EPISODE 2/4: Santa climbs the steep snowy roof, slips hilariously on ice, and gets closer to the chimney!
  const g = new PixelCanvas(0);
  drawNightSkyAndSnow(g, f);

  // Steep diagonal roof climbing up to the right
  for (let px = 0; px < WIDTH; px++) {
    const roofY = Math.round(112 - px * 0.24);
    g.rect(px, roofY, 1, HEIGHT - roofY, 1);
    g.rect(px, roofY - 5, 1, 7, 13); // snow blanket
    // Roof tile lines
    if (px % 18 === 0) {
      g.rect(px, roofY + 4, 10, 2, 14);
    }
  }

  // Slippery cyan ice patch right in the middle of the roof!
  g.line(82, 89, 118, 80, 3, 5);
  g.line(86, 87, 112, 81, 13, 1);

  // Larger closer brick chimney on the right!
  drawBrickChimney(g, 174, 24, 42, 48);

  // Santa animation: climbs (0..3), SLIPS on ice (4..7), recovers and lunges closer (8..11)
  if (f <= 3) {
    const sx = 34 + f * 16;
    const sy = Math.round(78 - sx * 0.24);
    drawSanta(g, sx, sy, { withSack: true, step: f });
  } else if (f <= 7) {
    const sx = 92 - (f - 4) * 3;
    const sy = Math.round(76 - sx * 0.24) - (f === 5 ? 5 : 0);
    drawSanta(g, sx, sy, { withSack: true, slipping: true, step: f });
    // Comic "WHOA!" bubble + dizzy stars
    g.frameRect(56, 14, 72, 18, 6, 9);
    g.text('WHOA!', 64, 18, 13, 2);
    g.star(sx + 28, sy - 4, 4, 9);
    g.star(sx - 6, sy - 10, 3, 3);
  } else {
    const sx = 104 + (f - 8) * 12;
    const sy = Math.round(76 - sx * 0.24);
    drawSanta(g, sx, sy, { withSack: true, armsUp: f === 11, step: f });
    g.star(195, 16, 4, 8);
  }

  // Bottom progress banner
  g.frameRect(10, 120, 220, 20, 2, 8);
  g.text('2/4 SUR LA PENTE!', 18, 125, 13, 2);
  return g.buf;
}

function drawFw3Frame(f: number): Uint8Array {
  // EPISODE 3/4: Santa arrives at the chimney, unlocks/flips open the blocked snow-grate, and finds the access!
  const g = new PixelCanvas(0);
  drawNightSkyAndSnow(g, f);

  // Close-up roof ridge
  g.rect(0, 96, WIDTH, 48, 1);
  g.rect(0, 92, WIDTH, 8, 13);

  // Big close-up brick chimney on the right!
  const cx = 132;
  const cy = 44;
  drawBrickChimney(g, cx, cy, 70, 56);
  // Dark chimney opening at top (once unlocked!)
  if (f >= 5) {
    g.rect(cx + 4, cy - 5, 62, 6, 15);
  }

  if (f <= 4) {
    // Locked metal grate on top of chimney!
    g.rect(cx - 4, cy - 9, 78, 5, 14);
    g.rect(cx + 26, cy - 16, 18, 10, 6); // red padlock
    g.text('?', 106, 28, 9, 2);
    drawSanta(g, 76, 66, { withSack: true, step: f });
  } else if (f <= 7) {
    // Grate flies open upward to the right!
    const fly = (f - 4) * 11;
    g.line(cx + 66, cy - 8, cx + 88, cy - 18 - fly, 14, 4);
    g.star(cx + 34, cy - 14, 6, 9);
    g.star(cx + 12, cy - 10, 4, 8);
    g.star(cx + 58, cy - 12, 4, 5);
    drawSanta(g, 90, 64, { withSack: true, armsUp: true, step: f });
    g.frameRect(8, 14, 118, 18, 4, 9);
    g.text('ACCES OK!', 14, 18, 13, 2);
  } else {
    // Santa climbs up onto brick rim & peers down eagerly with his gift sack!
    const hop = f % 2 === 0 ? 0 : -2;
    drawSanta(g, 114, 34 + hop, { withSack: true, armsUp: f >= 10, step: f });
    // Glowing golden arrow pointing DOWN into the chimney!
    const arrY = 14 + (f % 2) * 3;
    g.rect(164, arrY, 6, 14, 8);
    g.line(158, arrY + 10, 167, arrY + 19, 8, 3);
    g.line(176, arrY + 10, 167, arrY + 19, 8, 3);
    g.frameRect(8, 14, 118, 18, 4, 9);
    g.text('ACCES OK!', 14, 18, 13, 2);
  }

  // Bottom progress banner
  g.frameRect(14, 120, 212, 20, 4, 8);
  g.text('3/4 ACCES TROUVE!', 24, 125, 13, 2);
  return g.buf;
}

function drawFw4Frame(f: number): Uint8Array {
  // EPISODE 4/4 FINALE: Santa wiggles into the chimney, TUMBLES DOWN the brick shaft, and delivers gifts under the Christmas tree!
  const g = new PixelCanvas(0);

  // Top sky band (y=0..40) + Cutaway cozy living room (y=40..120)
  g.rect(0, 0, WIDTH, 38, 0);
  g.rect(0, 38, WIDTH, 84, 1); // cozy room wall
  g.rect(0, 114, WIDTH, 10, 11); // wooden floor
  // Snowy roof eaves dividing sky & room
  g.rect(0, 34, 88, 6, 13);
  g.rect(144, 34, 96, 6, 13);

  // Central Brick Chimney Cutaway (x=88..144, y=22..114)
  // Outer brick walls
  g.rect(86, 22, 10, 92, 7);
  g.rect(136, 22, 10, 92, 7);
  // Brick stripes
  for (let by = 26; by < 112; by += 10) {
    g.rect(86, by, 10, 1, 14);
    g.rect(136, by, 10, 1, 14);
  }
  // Chimney top snowy ledges
  g.rect(82, 19, 16, 4, 13);
  g.rect(134, 19, 16, 4, 13);
  // Dark interior flue shaft
  g.rect(96, 22, 40, 68, 15);
  // Fireplace hearth arch at bottom (y=82..114)
  g.rect(94, 82, 44, 32, 0);
  g.rect(82, 78, 68, 5, 11); // wooden mantelpiece
  // Decorative Christmas stockings on mantelpiece
  g.rect(88, 83, 5, 8, 6);
  g.rect(139, 83, 5, 8, 4);

  // Decorated Christmas Tree on the right side of living room (x=188)
  g.rect(185, 104, 8, 10, 11); // trunk
  // Pine tiers
  for (let row = 0; row < 48; row++) {
    const halfW = Math.round(4 + row * 0.48);
    g.rect(189 - halfW, 56 + row, halfW * 2, 1, row % 4 === 0 ? 5 : 4);
  }
  // Tree star & twinkling baubles
  g.star(189, 51, 5, f % 2 === 0 ? 9 : 8);
  g.circle(182, 72, 2, 6);
  g.circle(196, 80, 2, 8);
  g.circle(184, 92, 2, 3);
  g.circle(198, 98, 2, 6);

  // Cozy night window on left wall
  g.frameRect(18, 56, 36, 32, 0, 11);
  g.line(36, 58, 36, 86, 11, 2);
  g.line(20, 72, 52, 72, 11, 2);
  g.px(26, 64, 13);
  g.px(44, 62, 9);

  if (f <= 3) {
    // Frames 0..3: Santa squeezes into top of chimney, wiggling boots in the air ("OUPS!")
    drawSanta(g, 104, 10 + (f % 2), { upsideDown: true, step: f });
    g.frameRect(12, 6, 62, 16, 6, 9);
    g.text('OUPS!', 18, 10, 13, 2);
  } else if (f <= 6) {
    // Frames 4..6: PLOUF! Santa tumbles straight down the brick flue!
    const fallY = 26 + (f - 4) * 24;
    drawSanta(g, 104, fallY, { upsideDown: true, step: f });
    // Comic speed lines & soot puffs above!
    g.line(104, Math.max(22, fallY - 18), 104, fallY - 4, 13, 1);
    g.line(126, Math.max(22, fallY - 16), 126, fallY - 4, 13, 1);
    g.circle(114, Math.max(24, fallY - 8), 4, 14);
    g.frameRect(150, 10, 74, 16, 10, 9);
    g.text('PLOUF!', 156, 14, 13, 2);
  } else {
    // Frames 7..11: Santa pops out into the living room & gifts bounce under the tree!
    const bounce = f === 7 ? -4 : f % 2 === 0 ? 0 : -2;
    drawSanta(g, 106, 86 + bounce, { withSack: true, armsUp: true, step: f });

    // Gifts bouncing & landing under the Christmas tree!
    const drop = f === 7 ? -10 : f === 8 ? -4 : 0;
    drawGiftBox(g, 154, 100 + drop, 14, 14, 6, 8);
    drawGiftBox(g, 172, 102 + Math.round(drop * 0.6), 12, 12, 2, 9);
    drawGiftBox(g, 194, 100 + drop, 15, 14, 8, 6);
    drawGiftBox(g, 212, 103 + Math.round(drop * 0.4), 12, 11, 5, 13);

    // Confetti & sparkles!
    g.star(148, 68 + (f % 2) * 3, 4, 9);
    g.star(168, 52 - (f % 2) * 3, 4, 8);
    g.star(216, 66 + (f % 2) * 2, 4, 3);
    g.star(76, 62, 3, 9);

    // Top victory banner!
    g.frameRect(20, 4, 200, 18, 4, 9);
    g.text('CADEAUX LIVRES!', 32, 8, 13, 2);
  }

  // Bottom progress bar (always full 4/4!)
  g.frameRect(16, 121, 208, 20, 4, 8);
  g.text('4/4 CHEMINEE OK!', 24, 126, 13, 2);
  return g.buf;
}

/* ---------- Pure TypeScript GIF89a LZW Multi-Frame Encoder ---------- */

function lzwEncode(indices: Uint8Array, minCodeSize: number): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const out: number[] = [];
  let bitBuf = 0;
  let bitCount = 0;

  const emit = (code: number, size: number) => {
    bitBuf |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      out.push(bitBuf & 0xff);
      bitBuf >>>= 8;
      bitCount -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  const dict = new Int32Array(4096 * 16).fill(-1);

  const resetDict = () => {
    dict.fill(-1);
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };

  emit(clearCode, codeSize);
  let prefix = indices[0];

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const slot = (prefix << 4) | k;
    const found = dict[slot];
    if (found !== -1) {
      prefix = found;
    } else {
      emit(prefix, codeSize);
      if (nextCode < 4096) {
        dict[slot] = nextCode;
        if (nextCode === 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
        nextCode++;
      } else {
        emit(clearCode, codeSize);
        resetDict();
      }
      prefix = k;
    }
  }

  emit(prefix, codeSize);
  emit(eoiCode, codeSize);
  if (bitCount > 0) {
    out.push(bitBuf & 0xff);
  }
  return new Uint8Array(out);
}

function encodeAnimatedGif(frames: Uint8Array[], delayCs = 15): Uint8Array {
  const chunks: number[] = [];
  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) chunks.push(s.charCodeAt(i));
  };
  const push16 = (v: number) => {
    chunks.push(v & 0xff, (v >> 8) & 0xff);
  };

  // Header
  pushStr('GIF89a');
  // Logical Screen Descriptor (240x144, Global Color Table of 16 colors -> packed 0xB3)
  push16(WIDTH);
  push16(HEIGHT);
  chunks.push(0xb3, 0x00, 0x00);

  // Global Color Table (16 * 3 = 48 bytes)
  for (const [r, gr, b] of PALETTE) {
    chunks.push(r, gr, b);
  }

  // NETSCAPE2.0 Application Extension for infinite looping
  chunks.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  chunks.push(0x03, 0x01, 0x00, 0x00, 0x00);

  const minCodeSize = 4; // 16 colors = 4-bit pixels

  for (const pixels of frames) {
    // Graphic Control Extension
    chunks.push(0x21, 0xf9, 0x04, 0x04);
    push16(delayCs);
    chunks.push(0x00, 0x00);

    // Image Descriptor
    chunks.push(0x2c);
    push16(0);
    push16(0);
    push16(WIDTH);
    push16(HEIGHT);
    chunks.push(0x00);

    // Image Data (LZW sub-blocks up to 255 bytes each)
    chunks.push(minCodeSize);
    const lzw = lzwEncode(pixels, minCodeSize);
    for (let pos = 0; pos < lzw.length; pos += 255) {
      const len = Math.min(255, lzw.length - pos);
      chunks.push(len);
      for (let j = 0; j < len; j++) {
        chunks.push(lzw[pos + j]);
      }
    }
    chunks.push(0x00);
  }

  // GIF Trailer
  chunks.push(0x3b);
  return new Uint8Array(chunks);
}

function uint8ToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export interface CelebrationGifMeta {
  firewallId: FirewallId;
  stageLabel: string;
  title: string;
  fastCaption: string;
  detourCaption: string;
  alt: string;
  filename: string;
}

export const CELEBRATION_GIF_META: Record<FirewallId, CelebrationGifMeta> = {
  1: {
    firewallId: 1,
    stageLabel: 'Sur le toit',
    title: 'Atterrissage sur le toit · Cheminée en vue !',
    fastCaption:
      'Pare-feu 1 franchi ! Le Père Noël dérape dans la neige, repère enfin la cheminée au bout du toit et vérifie que sa hotte ne fuit pas ses données RGPD !',
    detourCaption:
      'Ouf ! Après un détour par la Quarantaine, le Père Noël rattrape son atterrissage acrobatique sur le toit et aperçoit la cheminée au loin.',
    alt: 'Animation GIF du Père Noël atterrissant en dérapant sur un toit enneigé et repérant la cheminée au loin',
    filename: 'santa-gpt-etape1-toit.gif',
  },
  2: {
    firewallId: 2,
    stageLabel: 'Escalade',
    title: 'Glissade sur les tuiles · Plus près de la cheminée !',
    fastCaption:
      'Hallucinations neutralisées ! Le Père Noël escalade la pente enneigée, glisse sur une plaque de verglas (« WHOA ! ») et se rapproche à grands pas de la cheminée.',
    detourCaption:
      'Sauvetage réussi ! Malgré une belle glissade sur le verglas des fake news, le Père Noël reprend appui et grimpe vers la cheminée.',
    alt: 'Animation GIF du Père Noël grimpant sur un toit glissant, dérapant comiquement sur une plaque de glace puis se rapprochant de la cheminée',
    filename: 'santa-gpt-etape2-escalade.gif',
  },
  3: {
    firewallId: 3,
    stageLabel: 'Accès trouvé',
    title: 'Trappe ouverte · Accès à la cheminée trouvé !',
    fastCaption:
      'Prompt RACTIF validé ! Le Père Noël fait sauter la grille verrouillée, découvre l’accès libre à la cheminée et hisse sa hotte sur le rebord !',
    detourCaption:
      'Débogage héroïque ! Le Père Noël parvient enfin à ouvrir la trappe de la cheminée et se penche au-dessus du conduit avec sa hotte.',
    alt: 'Animation GIF du Père Noël débloquant la grille d’une cheminée en briques et trouvant enfin l’accès pour descendre avec sa hotte',
    filename: 'santa-gpt-etape3-acces-cheminee.gif',
  },
  4: {
    firewallId: 4,
    stageLabel: 'Cadeaux livrés',
    title: 'PLOUF dans la cheminée · Tous les cadeaux sont livrés !',
    fastCaption:
      'Mission accomplie ! Après un petit coincement comique (« OUPS ! »), le Père Noël plonge la tête la première dans la cheminée et dépose tous les cadeaux sous le sapin !',
    detourCaption:
      'Arrivée triomphale de justesse ! Le Père Noël glisse enfin dans la cheminée et fait jaillir une pluie de cadeaux au pied du sapin illuminé !',
    alt: 'Animation GIF du Père Noël se coinçant brièvement puis tombant dans le conduit de la cheminée pour déposer les cadeaux sous le sapin',
    filename: 'santa-gpt-etape4-cadeaux-livres.gif',
  },
};

const gifCache = new Map<FirewallId, string>();

export function generateFirewallGifBytes(firewallId: FirewallId): Uint8Array {
  const frameCount = 12;
  const frames: Uint8Array[] = [];
  for (let f = 0; f < frameCount; f++) {
    if (firewallId === 1) frames.push(drawFw1Frame(f));
    else if (firewallId === 2) frames.push(drawFw2Frame(f));
    else if (firewallId === 3) frames.push(drawFw3Frame(f));
    else frames.push(drawFw4Frame(f));
  }
  return encodeAnimatedGif(frames, 15);
}

export function getFirewallGifDataUrl(firewallId: FirewallId): string {
  const cached = gifCache.get(firewallId);
  if (cached) return cached;
  const bytes = generateFirewallGifBytes(firewallId);
  const url = `data:image/gif;base64,${uint8ToBase64(bytes)}`;
  gifCache.set(firewallId, url);
  return url;
}

export function getAllCelebrationGifDataUrls(): Record<FirewallId, string> {
  return {
    1: getFirewallGifDataUrl(1),
    2: getFirewallGifDataUrl(2),
    3: getFirewallGifDataUrl(3),
    4: getFirewallGifDataUrl(4),
  };
}
