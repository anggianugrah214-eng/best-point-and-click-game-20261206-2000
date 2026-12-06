// Everything the eye sees, painted on one canvas with no images: the lamp
// room at dusk, the sea through the round window, Wren, Miso, the lamp's
// beam, and the dialogue and inventory bars. The stage is 1280x720 logical
// pixels; the renderer scales it to the canvas.
import { FIELD, FLOOR_Y, FONT, FONT_UI, PALETTE, WREN } from './config.js';
import { HOTSPOTS, hotspotState } from './world.js';
import { STORY } from './story.js';
import { createRandom } from './random.js';

const STARS = (() => {
  const rnd = createRandom(20261206);
  const stars = [];
  for (let i = 0; i < 26; i += 1) {
    stars.push({ x: 480 + rnd() * 240, y: 96 + rnd() * 120, r: 0.6 + rnd() * 1.4, tw: rnd() * 6.28 });
  }
  return stars;
})();

const MOTES = (() => {
  const rnd = createRandom(77);
  const motes = [];
  for (let i = 0; i < 26; i += 1) {
    motes.push({ x: 860 + rnd() * 180, y: 240 + rnd() * 260, r: 1 + rnd() * 2.2, s: 0.2 + rnd() * 0.5, p: rnd() * 6.28 });
  }
  return motes;
})();

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = FIELD.width * dpr;
    canvas.height = FIELD.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(str, x, y, font, fill, align = 'left', maxWidth = 0) {
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = fill;
    if (maxWidth > 0) ctx.fillText(str, x, y, maxWidth);
    else ctx.fillText(str, x, y);
  }

  /** Wrap a line of dialogue to fit the bar, at most two lines. */
  function wrapLines(str, maxWidth, font) {
    ctx.font = font;
    const words = str.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const trial = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(trial).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else line = trial;
    }
    if (line !== '') lines.push(line);
    return lines.slice(0, 2);
  }

  // ---- the world outside the window -------------------------------------

  function drawWindow(world) {
    const cx = 600;
    const cy = 220;
    const r = 128;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    // Stars and the moon.
    const t = world.time;
    for (const s of STARS) {
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.3 + s.tw);
      ctx.fillStyle = '#fff8dd';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(700, 130, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.skyTop;
    ctx.beginPath();
    ctx.arc(707, 126, 17, 0, Math.PI * 2);
    ctx.fill();
    // The sea, with slow waves and the moon's road.
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(cx - r, 268, r * 2, r);
    ctx.fillStyle = 'rgba(244, 233, 200, 0.20)';
    ctx.fillRect(640, 268, 60, 80);
    ctx.strokeStyle = 'rgba(190, 215, 235, 0.5)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row += 1) {
      const y = 282 + row * 16;
      ctx.beginPath();
      for (let x = cx - r; x <= cx + r; x += 8) {
        const yy = y + Math.sin(x * 0.05 + t * 1.4 + row * 1.7) * 3;
        if (x === cx - r) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    drawFerry(world, cx, cy);
    // Rain, slanting past the glass.
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.28)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 22; i += 1) {
      const rx = cx - r + ((i * 67 + t * 90) % (r * 2));
      const ry = cy - r + ((i * 41 + t * 160) % (r * 2));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }
    ctx.restore();
    // The brass ring and the crossbars of the round window.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(138, 100, 20, 0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
  }

  function drawFerry(world, cx, cy) {
    // Far: a speck at the left; near: big and close; safe: riding the beam.
    const stage = world.ferry;
    const fx = stage === 0 ? cx - 78 : stage === 1 ? cx + 18 : cx - 8;
    const fy = stage === 0 ? 318 : 312;
    const s = stage === 0 ? 0.45 : 1;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(s, s);
    ctx.fillStyle = '#101c2c';
    ctx.beginPath();
    ctx.moveTo(-58, 0);
    ctx.lineTo(58, 0);
    ctx.lineTo(46, 14);
    ctx.lineTo(-46, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-40, -22, 80, 22);
    ctx.fillRect(-14, -34, 28, 12);
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(-34 + i * 15, -16, 8, 8);
    ctx.fillStyle = 'rgba(255, 217, 138, 0.7)';
    ctx.fillRect(-10, -31, 20, 6);
    if (stage === 2) {
      ctx.fillStyle = 'rgba(255, 240, 190, 0.9)';
      ctx.beginPath();
      ctx.arc(0, -44, 4 + Math.sin(world.time * 3) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- the room ----------------------------------------------------------

  function drawRoom(world) {
    // Walls.
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 40, FIELD.width, FLOOR_Y - 40);
    const wallGrad = ctx.createLinearGradient(0, 40, 0, FLOOR_Y);
    wallGrad.addColorStop(0, 'rgba(0,0,0,0.25)');
    wallGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 40, FIELD.width, FLOOR_Y - 40);
    // Wainscot line and a framed chart of the rocks.
    ctx.fillStyle = PALETTE.wallDark;
    ctx.fillRect(0, 500, FIELD.width, 6);
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(96, 120, 92, 116);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(104, 128, 76, 100);
    ctx.strokeStyle = '#5d4229';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(112, 200);
    ctx.bezierCurveTo(130, 170, 150, 190, 172, 150);
    ctx.stroke();
    ctx.fillStyle = '#5d4229';
    ctx.font = `11px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText('GULL ROCK', 142, 220);
    // Floor boards.
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, FLOOR_Y, FIELD.width, 720 - FLOOR_Y);
    ctx.strokeStyle = PALETTE.floorLine;
    ctx.lineWidth = 2;
    for (let y = FLOOR_Y + 22; y < 720; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, FLOOR_Y, FIELD.width, 10);
    // The rug Miso owns.
    ctx.fillStyle = PALETTE.rugEdge;
    ctx.beginPath();
    ctx.ellipse(600, 572, 150, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.rug;
    ctx.beginPath();
    ctx.ellipse(600, 572, 138, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(600, 572, 96, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawShelf(world) {
    // Shelf and the oil can, when it is still there to take.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(120, 396, 128, 10);
    ctx.fillStyle = '#5d4229';
    ctx.fillRect(120, 396, 128, 4);
    if (!world.flags.oilTaken) drawOilCan(178, 392, 1);
    // A jar and a coil of rope keep the shelf honest.
    ctx.fillStyle = '#6b7a5a';
    ctx.fillRect(216, 372, 18, 24);
    ctx.fillStyle = '#8a9a72';
    ctx.fillRect(216, 372, 18, 6);
    ctx.strokeStyle = '#c9b896';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(140, 330, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawOilCan(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#7a7f85';
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-16, -26);
    ctx.quadraticCurveTo(-16, -34, -8, -34);
    ctx.lineTo(8, -34);
    ctx.quadraticCurveTo(16, -34, 16, -26);
    ctx.lineTo(16, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a5e63';
    ctx.fillRect(-16, -8, 32, 4);
    ctx.strokeStyle = '#7a7f85';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(14, -28);
    ctx.lineTo(30, -44);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.fillRect(-4, -42, 10, 8);
    ctx.fillStyle = '#c9922e';
    ctx.beginPath();
    ctx.arc(-8, -38, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDrawer(world) {
    ctx.fillStyle = '#3a281a';
    ctx.fillRect(116, 452, 130, 118);
    ctx.fillStyle = '#4a3423';
    ctx.fillRect(122, 458, 118, 52);
    ctx.fillRect(122, 516, 118, 48);
    ctx.strokeStyle = '#2c1e12';
    ctx.lineWidth = 2;
    ctx.strokeRect(122, 458, 118, 52);
    ctx.strokeRect(122, 516, 118, 48);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(181, 484, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(181, 540, 5, 0, Math.PI * 2);
    ctx.fill();
    if (!world.flags.matchesTaken) {
      // The drawer stands open a crack, wax paper winking inside.
      ctx.fillStyle = '#1d130b';
      ctx.fillRect(122, 458, 118, 10);
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(150, 460, 44, 7);
    }
  }

  function drawDesk(world) {
    ctx.fillStyle = '#3a281a';
    ctx.fillRect(1064, 500, 160, 12);
    ctx.fillRect(1076, 512, 10, 54);
    ctx.fillRect(1202, 512, 10, 54);
    // The logbook, open.
    ctx.fillStyle = PALETTE.parchment;
    ctx.beginPath();
    ctx.moveTo(1096, 500);
    ctx.quadraticCurveTo(1124, 488, 1152, 500);
    ctx.quadraticCurveTo(1180, 488, 1208, 500);
    ctx.lineTo(1208, 492);
    ctx.quadraticCurveTo(1180, 480, 1152, 492);
    ctx.quadraticCurveTo(1124, 480, 1096, 492);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a7a55';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(1104, 490 + i * 3);
      ctx.lineTo(1144, 490 + i * 3);
      ctx.stroke();
    }
    // A brass compass and a mug that has seen better days.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1090, 486, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(1216, 478, 14, 20);
  }

  function drawLamp(world) {
    const lit = world.flags.lampLit;
    const oiled = world.flags.lampOiled;
    const cx = 940;
    const baseY = FLOOR_Y;
    // The beam, sweeping the sea when the lamp burns.
    if (lit) {
      const angle = world.beamAngle;
      const bx = cx + Math.cos(angle) * 420;
      const by = 290 + Math.sin(angle) * 150;
      const beam = ctx.createLinearGradient(cx, 290, bx, by);
      beam.addColorStop(0, 'rgba(255, 226, 140, 0.55)');
      beam.addColorStop(1, 'rgba(255, 226, 140, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(cx, 290);
      ctx.lineTo(bx + 26, by + 60);
      ctx.lineTo(bx - 26, by - 60);
      ctx.closePath();
      ctx.fill();
      // Warmth spilling across the room.
      const glow = ctx.createRadialGradient(cx, 290, 20, cx, 290, 420);
      glow.addColorStop(0, 'rgba(255, 214, 130, 0.28)');
      glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(420, 40, 860, 560);
    }
    // Pedestal and brass column.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(cx - 58, baseY - 8, 116, 10);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 10, 380, 20, 178);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 14, 372, 28, 10);
    ctx.fillRect(cx - 14, 470, 28, 8);
    // The lens: brass ribs over glass, dark until it burns.
    const lensY = 290;
    const lensR = 82;
    const glass = ctx.createRadialGradient(cx - 20, lensY - 24, 8, cx, lensY, lensR);
    if (lit) {
      glass.addColorStop(0, '#fff6cf');
      glass.addColorStop(0.6, '#ffd76a');
      glass.addColorStop(1, '#e8a91f');
    } else if (oiled) {
      glass.addColorStop(0, '#e8e2c8');
      glass.addColorStop(0.6, '#b9bfae');
      glass.addColorStop(1, '#6f7a72');
    } else {
      glass.addColorStop(0, '#c9d4d6');
      glass.addColorStop(0.6, '#8b979c');
      glass.addColorStop(1, '#4c565c');
    }
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.arc(cx, lensY, lensR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, lensY, lensR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(138, 100, 20, 0.85)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.arc(cx, lensY, (lensR / 4) * i, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - lensR, lensY);
    ctx.lineTo(cx + lensR, lensY);
    ctx.moveTo(cx, lensY - lensR);
    ctx.lineTo(cx, lensY + lensR);
    ctx.stroke();
    // The cap and the little flame door.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(cx - 26, lensY - lensR);
    ctx.lineTo(cx + 26, lensY - lensR);
    ctx.lineTo(cx + 14, lensY - lensR - 26);
    ctx.lineTo(cx - 14, lensY - lensR - 26);
    ctx.closePath();
    ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255, 240, 180, 0.95)';
      ctx.beginPath();
      ctx.ellipse(cx, lensY + 6, 12, 26 + Math.sin(world.time * 9) * 4, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const m of MOTES) {
        const my = m.y - ((world.time * m.s * 30 + m.p * 20) % 260);
        ctx.globalAlpha = 0.25 + 0.35 * Math.sin(world.time + m.p);
        ctx.fillStyle = '#ffe28c';
        ctx.beginPath();
        ctx.arc(m.x, my < 180 ? my + 260 : my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawMiso(world) {
    const t = world.time;
    const cx = 596;
    const cy = 556;
    const petted = world.flags.pettedCat;
    const tail = Math.sin(t * (petted ? 4 : 1.2)) * (petted ? 12 : 6);
    // Tail.
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 52, cy + 2);
    ctx.quadraticCurveTo(cx - 84, cy - 6, cx - 78, cy - 26 + tail);
    ctx.stroke();
    // Curled body.
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 56, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 18 - 6, cy - 16);
      ctx.lineTo(cx + i * 18 - 2, cy + 4);
      ctx.stroke();
    }
    // Head, ears, closed (or open) eyes.
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.arc(cx + 48, cy - 12, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 34, cy - 26);
    ctx.lineTo(cx + 38, cy - 40);
    ctx.lineTo(cx + 46, cy - 28);
    ctx.closePath();
    ctx.moveTo(cx + 54, cy - 30);
    ctx.lineTo(cx + 60, cy - 42);
    ctx.lineTo(cx + 64, cy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e3c2';
    ctx.beginPath();
    ctx.ellipse(cx + 48, cy + 2, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (petted) {
      ctx.fillStyle = '#241a12';
      ctx.beginPath();
      ctx.arc(cx + 42, cy - 14, 2.4, 0, Math.PI * 2);
      ctx.arc(cx + 56, cy - 14, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#241a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 38, cy - 14);
      ctx.quadraticCurveTo(cx + 42, cy - 11, cx + 46, cy - 14);
      ctx.moveTo(cx + 52, cy - 14);
      ctx.quadraticCurveTo(cx + 56, cy - 11, cx + 60, cy - 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.moveTo(cx + 44, cy - 4);
    ctx.lineTo(cx + 52, cy - 4);
    ctx.lineTo(cx + 48, cy - 1);
    ctx.closePath();
    ctx.fill();
  }

  function drawWren(world) {
    const w = world.wren;
    const x = w.x;
    const feet = FLOOR_Y;
    const bob = w.walking ? Math.abs(Math.sin(w.bob)) * 4 : Math.sin(world.time * 1.8) * 1.2;
    const legSwing = w.walking ? Math.sin(w.bob) * 10 : 0;
    const dir = w.facing;
    ctx.save();
    ctx.translate(x, feet - bob);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, bob, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs and boots.
    ctx.strokeStyle = '#223750';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -58);
    ctx.lineTo(-6 + legSwing, -6);
    ctx.moveTo(6, -58);
    ctx.lineTo(6 - legSwing, -6);
    ctx.stroke();
    ctx.fillStyle = '#1d130b';
    ctx.fillRect(-12 + legSwing - 4, -8, 16, 8);
    ctx.fillRect(2 - legSwing - 4, -8, 16, 8);
    // Coat.
    ctx.fillStyle = PALETTE.coat;
    ctx.beginPath();
    ctx.moveTo(-20, -58);
    ctx.lineTo(-26, -118);
    ctx.quadraticCurveTo(0, -128, 26, -118);
    ctx.lineTo(20, -58);
    ctx.quadraticCurveTo(0, -50, -20, -58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.coatDark;
    ctx.fillRect(-3, -118, 6, 60);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, -104, 2.5, 0, Math.PI * 2);
    ctx.arc(0, -88, 2.5, 0, Math.PI * 2);
    ctx.arc(0, -72, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Scarf, fluttering the way she faces.
    ctx.fillStyle = PALETTE.scarf;
    ctx.beginPath();
    ctx.moveTo(-12, -116);
    ctx.quadraticCurveTo(0, -108, 12, -116);
    ctx.lineTo(10, -104);
    ctx.quadraticCurveTo(0, -98, -10, -104);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8 * dir, -112);
    ctx.quadraticCurveTo(26 * dir, -106 + Math.sin(world.time * 3) * 3, 34 * dir, -100);
    ctx.lineTo(30 * dir, -94);
    ctx.quadraticCurveTo(16 * dir, -98, 6 * dir, -104);
    ctx.closePath();
    ctx.fill();
    // Arms: one holds a small hand-lantern.
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-18, -110);
    ctx.lineTo(-28, -78);
    ctx.moveTo(18, -110);
    ctx.lineTo(28 * dir, -82);
    ctx.stroke();
    ctx.fillStyle = '#3a2f28';
    ctx.fillRect(22 * dir - 6, -84, 12, 16);
    ctx.fillStyle = world.flags.lampLit ? '#ffe28c' : '#c9d4d6';
    ctx.fillRect(24 * dir - 4, -81, 8, 10);
    // Head, hair bun, face.
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(0, -138, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hair;
    ctx.beginPath();
    ctx.arc(0, -142, 15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-4, -156, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(5 * dir, -138, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b03a2e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(4 * dir, -131, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  // ---- hotspots, dialogue, inventory -------------------------------------

  const MARK_ICONS = { lamp: '✦', oilcan: '◍', drawer: '▤', miso: '🐾', logbook: '✎', window: '◉' };

  function drawHotspots(world, view) {
    for (const hs of HOTSPOTS) {
      const state = hotspotState(world, hs.id);
      if (state === 'gone' || state === 'empty') continue;
      const ax = hs.x + hs.w / 2;
      const ay = hs.y - 6;
      const active = view.hoverId === hs.id || view.focusId === hs.id;
      const pulse = 0.55 + 0.35 * Math.sin(world.time * 2.4 + hs.x);
      ctx.globalAlpha = active ? 1 : pulse;
      ctx.fillStyle = '#ffe28c';
      ctx.beginPath();
      ctx.arc(ax, ay, active ? 11 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255, 226, 140, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ax, ay, active ? 17 : 13 + Math.sin(world.time * 2.4) * 2, 0, Math.PI * 2);
      ctx.stroke();
      text(MARK_ICONS[hs.id] || '•', ax, ay + 4, `11px ${FONT_UI}`, '#241a12', 'center');
      const showLabel = active || (world.showLabels && (hs.id === 'lamp' || hs.id === 'miso' || hs.id === 'drawer'));
      if (showLabel) {
        ctx.font = `13px ${FONT_UI}`;
        const tw = ctx.measureText(hs.label).width + 18;
        const lx = Math.max(8, Math.min(FIELD.width - tw - 8, ax - tw / 2));
        const ly = ay - 34;
        ctx.fillStyle = 'rgba(24, 18, 12, 0.92)';
        roundRect(lx, ly, tw, 24, 12);
        ctx.fill();
        ctx.strokeStyle = PALETTE.accent;
        ctx.lineWidth = 1;
        ctx.stroke();
        text(hs.label, lx + tw / 2, ly + 17, `13px ${FONT_UI}`, PALETTE.ink, 'center');
      }
    }
  }

  function drawTopBar(world) {
    ctx.fillStyle = 'rgba(20, 14, 9, 0.88)';
    ctx.fillRect(0, 0, FIELD.width, 40);
    text(STORY.title, 20, 26, `bold 17px ${FONT}`, PALETTE.ink);
    const goal = world.flags.lampLit ? 'The lamp burns — the ferry is safe.' : STORY.objective;
    text(goal, FIELD.width / 2, 26, `13px ${FONT_UI}`, PALETTE.inkDim, 'center');
    const ferry = world.ferry === 2 ? 'Ferry: safe ✓' : world.ferry === 1 ? 'Ferry: close!' : 'Ferry: far out';
    text(ferry, FIELD.width - 20, 26, `13px ${FONT_UI}`, world.ferry === 2 ? PALETTE.ok : world.ferry === 1 ? '#f2b544' : PALETTE.inkDim, 'right');
  }

  function drawDialogue(world) {
    const d = world.dialogue;
    const lines = wrapLines(d.text, 1160, `17px ${FONT}`);
    ctx.fillStyle = PALETTE.panel;
    roundRect(16, 592, 1248, 60, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.accent;
    roundRect(28, 604, 8, 36, 4);
    ctx.fill();
    if (lines.length > 1) {
      text(d.speaker, 52, 612, `bold 13px ${FONT_UI}`, PALETTE.accent);
      lines.forEach((line, i) => text(line, 52, 632 + i * 19, `17px ${FONT}`, PALETTE.ink));
    } else {
      text(d.speaker, 52, 618, `bold 13px ${FONT_UI}`, PALETTE.accent);
      text(lines[0] || '', 52, 640, `17px ${FONT}`, PALETTE.ink);
    }
  }

  function drawInventory(world, view) {
    ctx.fillStyle = 'rgba(20, 14, 9, 0.92)';
    ctx.fillRect(0, 660, FIELD.width, 60);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 660);
    ctx.lineTo(FIELD.width, 660);
    ctx.stroke();
    text('POCKET', 24, 696, `bold 12px ${FONT_UI}`, PALETTE.inkDim);
    const slots = [
      { id: 'oil', name: 'Oil Can', key: '1' },
      { id: 'matches', name: 'Matches', key: '2' },
    ];
    slots.forEach((slot, i) => {
      const x = 110 + i * 150;
      const y = 668;
      const owned = world.inventory.includes(slot.id);
      const selected = world.selected === slot.id;
      ctx.fillStyle = owned ? '#3a2f22' : 'rgba(255,255,255,0.05)';
      roundRect(x, y, 132, 44, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.accent : 'rgba(201, 184, 150, 0.45)';
      ctx.lineWidth = selected ? 2.5 : 1.2;
      if (selected) {
        ctx.shadowColor = PALETTE.accent;
        ctx.shadowBlur = 10;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      if (owned) {
        if (slot.id === 'oil') drawOilCan(x + 26, y + 38, 0.72);
        else drawMatchbox(x + 26, y + 38);
        text(slot.name, x + 52, y + 28, `14px ${FONT_UI}`, PALETTE.ink);
      } else {
        text('— empty —', x + 66, y + 28, `13px ${FONT_UI}`, 'rgba(201,184,150,0.5)', 'center');
      }
      text(`[${slot.key}]`, x + 118, y + 14, `10px ${FONT_UI}`, PALETTE.inkDim, 'right');
      if (view.hoverSlot === slot.id) {
        ctx.strokeStyle = 'rgba(255, 226, 140, 0.9)';
        ctx.lineWidth = 1.5;
        roundRect(x - 2, y - 2, 136, 48, 10);
        ctx.stroke();
      }
    });
    const hint = world.selected
      ? `Carrying the ${world.selected === 'oil' ? 'oil can' : 'matches'} — click where it belongs.`
      : 'Click a glowing spot to use it. Tab cycles spots, H shows help.';
    text(hint, 430, 696, `13px ${FONT_UI}`, PALETTE.inkDim);
    text(world.flags.lampLit ? '★ the light is back ★' : 'M toggles sound', FIELD.width - 24, 696, `12px ${FONT_UI}`, PALETTE.inkDim, 'right');
  }

  function drawMatchbox(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(-18, -14, 36, 24);
    ctx.fillStyle = '#a8433a';
    ctx.fillRect(-18, -14, 36, 6);
    ctx.fillStyle = '#efe3c2';
    ctx.font = `bold 9px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 0, 4);
    ctx.fillStyle = '#f2b544';
    ctx.fillRect(-18, 8, 36, 2);
    ctx.restore();
  }

  // ---- screens ------------------------------------------------------------

  function dim(alpha) {
    ctx.fillStyle = `rgba(12, 8, 5, ${alpha})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawTitle(world) {
    dim(0.55);
    ctx.fillStyle = 'rgba(20, 14, 9, 0.82)';
    roundRect(240, 150, 800, 330, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text('THE LAST LIGHT', 640, 228, `bold 52px ${FONT}`, '#ffe9a8', 'center');
    text('OF GULL ROCK', 640, 282, `bold 52px ${FONT}`, '#ffe9a8', 'center');
    text('A point-and-click tale in one room', 640, 322, `italic 19px ${FONT}`, PALETTE.inkDim, 'center');
    text(STORY.objective, 640, 356, `16px ${FONT_UI}`, PALETTE.ink, 'center');
    const pulse = 0.65 + 0.35 * Math.sin(world.time * 2.5);
    ctx.globalAlpha = pulse;
    text('Click, or press Enter, to begin', 640, 412, `bold 18px ${FONT_UI}`, PALETTE.accent, 'center');
    ctx.globalAlpha = 1;
    text('Mouse to point · click to use · 1 / 2 for your pocket · H for help', 640, 448, `13px ${FONT_UI}`, PALETTE.inkDim, 'center');
  }

  function drawPaused(world) {
    dim(0.6);
    text('Paused', 640, 300, `bold 44px ${FONT}`, PALETTE.ink, 'center');
    text('Esc to return to the lamp room', 640, 344, `16px ${FONT_UI}`, PALETTE.inkDim, 'center');
  }

  function drawHelp(world) {
    dim(0.65);
    ctx.fillStyle = 'rgba(20, 14, 9, 0.9)';
    roundRect(300, 170, 680, 300, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(STORY.helpTitle, 640, 222, `bold 30px ${FONT}`, '#ffe9a8', 'center');
    STORY.helpLines.forEach((line, i) => text(line, 640, 268 + i * 34, `15px ${FONT_UI}`, PALETTE.ink, 'center'));
    text('H or Esc to close', 640, 432, `13px ${FONT_UI}`, PALETTE.inkDim, 'center');
  }

  function drawWon(world) {
    dim(0.25);
    const panel = ctx.createLinearGradient(0, 120, 0, 300);
    panel.addColorStop(0, 'rgba(36, 26, 18, 0.96)');
    panel.addColorStop(1, 'rgba(58, 42, 20, 0.96)');
    ctx.fillStyle = panel;
    roundRect(280, 130, 720, 190, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('★  ' + STORY.winTitle + '  ★', 640, 196, `bold 36px ${FONT}`, '#ffe9a8', 'center');
    const lines = wrapLines(STORY.winLine, 640, `17px ${FONT}`);
    lines.forEach((line, i) => text(line, 640, 238 + i * 24, `17px ${FONT}`, PALETTE.ink, 'center'));
    text(STORY.winHint, 640, 292, `13px ${FONT_UI}`, PALETTE.inkDim, 'center');
  }

  function render(world, view) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#14100c';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawRoom(world);
    drawWindow(world);
    drawShelf(world);
    drawDrawer(world);
    drawDesk(world);
    drawLamp(world);
    drawMiso(world);
    drawWren(world);
    if (world.screen !== 'title') drawHotspots(world, view);
    drawTopBar(world);
    drawDialogue(world);
    drawInventory(world, view);
    if (world.screen === 'title') drawTitle(world);
    else if (world.screen === 'paused') drawPaused(world);
    else if (world.screen === 'won') drawWon(world);
    if (view.showHelp && world.screen !== 'title') drawHelp(world);
  }

  return { render, fit };
}
