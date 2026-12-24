// render-world.js — paints terrain, roads, water and landmark buildings.
// Pure drawing: it reads state but never changes it.

import { WORLD, VIEW, BIOMES, LAKE, BRIDGE, RIVER, ROADS, LANDMARKS,
  HOUSES, STABLE, BRAZIER } from './world-data.js';
import { TREES, PALMS, ROCKS, FLOWERS, GRASS_TUFTS, REEDS, WHEAT } from './world-gen.js';

function visible(cam, x, y, pad = 90) {
  return x > cam.x - pad && x < cam.x + VIEW.w + pad
    && y > cam.y - pad && y < cam.y + VIEW.h + pad;
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function label(ctx, text, x, y, accent = '#ffe19a') {
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = 'rgba(24,36,28,0.78)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 15, w, 30, 15);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

export function drawTerrain(ctx, cam, time) {
  ctx.fillStyle = '#6fae5f';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  for (const biome of BIOMES) {
    const x = biome.x - cam.x;
    const y = biome.y - cam.y;
    if (!visible(cam, biome.x, biome.y, Math.max(biome.rx, biome.ry))) continue;
    ellipse(ctx, x, y, biome.rx, biome.ry, biome.color);
    ellipse(ctx, x, y, biome.rx * 0.72, biome.ry * 0.72, 'rgba(255,255,255,0.07)');
  }
  drawDuneArcs(ctx, cam);
  drawSnowPeaks(ctx, cam);
  drawCanyonMesas(ctx, cam);
  drawWater(ctx, cam, time);
  drawRoads(ctx, cam);
  drawBridge(ctx, cam);
  drawGroundDetail(ctx, cam, time);
}

function drawDuneArcs(ctx, cam) {
  ctx.strokeStyle = 'rgba(180,138,64,0.55)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = 1900 + (i % 4) * 380 + Math.floor(i / 4) * 90 - cam.x;
    const y = 1330 + Math.floor(i / 4) * 260 - cam.y;
    ctx.beginPath();
    ctx.arc(x, y, 150, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  }
}

function drawSnowPeaks(ctx, cam) {
  const peaks = [[2620, 300, 210], [2920, 190, 280], [3260, 280, 240], [3480, 130, 190]];
  for (const [px, py, size] of peaks) {
    const x = px - cam.x;
    const y = py - cam.y;
    if (!visible(cam, px, py, size + 80)) continue;
    ctx.fillStyle = '#9db8c4';
    ctx.beginPath();
    ctx.moveTo(x - size, y + size * 0.72);
    ctx.lineTo(x, y - size * 0.85);
    ctx.lineTo(x + size, y + size * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - size * 0.34, y - size * 0.3);
    ctx.lineTo(x, y - size * 0.85);
    ctx.lineTo(x + size * 0.34, y - size * 0.3);
    ctx.lineTo(x + size * 0.12, y - size * 0.16);
    ctx.lineTo(x - size * 0.1, y - size * 0.34);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCanyonMesas(ctx, cam) {
  const mesas = [[2680, 820, 230, 120], [3120, 900, 280, 150], [2760, 1330, 260, 130],
    [3220, 1320, 240, 120], [2980, 640, 200, 100]];
  for (const [mx, my, w, h] of mesas) {
    const x = mx - cam.x;
    const y = my - cam.y;
    if (!visible(cam, mx, my, w)) continue;
    ctx.fillStyle = '#a85f3d';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 26);
    ctx.fill();
    ctx.fillStyle = '#c47a4e';
    ctx.beginPath();
    ctx.roundRect(x - w / 2 + 16, y - h / 2 + 12, w - 32, h - 34, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,62,34,0.6)';
    ctx.lineWidth = 4;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + 22, y - h / 2 + (h / 4) * i);
      ctx.lineTo(x + w / 2 - 22, y - h / 2 + (h / 4) * i);
      ctx.stroke();
    }
  }
}

function drawWater(ctx, cam, time) {
  ctx.strokeStyle = '#4aa3c7';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => {
    const sx = x - cam.x;
    const sy = y - cam.y;
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  });
  ctx.stroke();
  const lx = LAKE.x - cam.x;
  const ly = LAKE.y - cam.y;
  ellipse(ctx, lx, ly, LAKE.rx + 22, LAKE.ry + 18, '#d9c48f');
  ellipse(ctx, lx, ly, LAKE.rx, LAKE.ry, '#3f97c4');
  ellipse(ctx, lx - 60, ly - 34, LAKE.rx * 0.72, LAKE.ry * 0.66, '#57aed6');
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const wx = lx - 320 + ((i * 173 + Math.sin(time * 0.7 + i) * 22) % 640);
    const wy = ly - 150 + ((i * 97) % 300);
    ctx.beginPath();
    ctx.arc(wx, wy, 22 + (i % 3) * 9, Math.PI * 1.12, Math.PI * 1.55);
    ctx.stroke();
  }
  const ox = 2320 - cam.x;
  const oy = 1680 - cam.y;
  ellipse(ctx, ox, oy + 46, 150, 58, '#d9c48f');
  ellipse(ctx, ox, oy + 42, 126, 44, '#35a3a5');
  ellipse(ctx, ox - 26, oy + 30, 72, 24, '#57bcba');
}

function drawRoads(ctx, cam) {
  for (const road of ROADS) {
    for (const [width, color] of [[30, '#c9a86a'], [22, '#dec084']]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      road.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x - cam.x, y - cam.y);
        else ctx.lineTo(x - cam.x, y - cam.y);
      });
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(146,110,58,0.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 20]);
    ctx.beginPath();
    road.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x - cam.x, y - cam.y);
      else ctx.lineTo(x - cam.x, y - cam.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawBridge(ctx, cam) {
  const x = BRIDGE.x - cam.x;
  const y = BRIDGE.y - cam.y;
  if (!visible(cam, BRIDGE.x + 240, BRIDGE.y + 40, 320)) return;
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(x, y, BRIDGE.w, BRIDGE.h);
  ctx.fillStyle = '#a87946';
  for (let i = 0; i < 12; i++) ctx.fillRect(x + i * 40 + 3, y + 5, 34, BRIDGE.h - 10);
  ctx.fillStyle = '#6e4c28';
  ctx.fillRect(x, y - 8, BRIDGE.w, 10);
  ctx.fillRect(x, y + BRIDGE.h - 2, BRIDGE.w, 10);
  for (let i = 0; i <= 8; i++) {
    ctx.fillRect(x + i * 60 - 4, y - 22, 9, 30);
    ctx.fillRect(x + i * 60 - 4, y + BRIDGE.h - 8, 9, 30);
  }
}

function drawGroundDetail(ctx, cam, time) {
  for (const tuft of GRASS_TUFTS) {
    if (!visible(cam, tuft.x, tuft.y, 30)) continue;
    const x = tuft.x - cam.x;
    const y = tuft.y - cam.y;
    ctx.strokeStyle = 'rgba(46,102,52,0.65)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + tuft.lean, y - 13);
    ctx.moveTo(x + 5, y);
    ctx.lineTo(x + 9 + tuft.lean, y - 10);
    ctx.stroke();
  }
  for (const flower of FLOWERS) {
    if (!visible(cam, flower.x, flower.y, 24)) continue;
    ellipse(ctx, flower.x - cam.x, flower.y - cam.y, 4.6, 4.6, flower.color);
  }
  for (const stalk of WHEAT) {
    if (!visible(cam, stalk.x, stalk.y, 30)) continue;
    const sway = Math.sin(time * 1.6 + stalk.phase) * 4;
    ctx.strokeStyle = '#d9a83c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(stalk.x - cam.x, stalk.y - cam.y);
    ctx.lineTo(stalk.x - cam.x + sway, stalk.y - cam.y - 24);
    ctx.stroke();
    ellipse(ctx, stalk.x - cam.x + sway, stalk.y - cam.y - 27, 4, 8, '#eec95e');
  }
  for (const reed of REEDS) {
    if (!visible(cam, reed.x, reed.y, 40)) continue;
    ctx.strokeStyle = '#3f7d4e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(reed.x - cam.x, reed.y - cam.y);
    ctx.lineTo(reed.x - cam.x + 4, reed.y - cam.y - reed.h);
    ctx.stroke();
  }
}

export function drawFlame(ctx, x, y, size, time) {
  const flicker = 1 + Math.sin(time * 11 + x * 0.05) * 0.14;
  const glow = ctx.createRadialGradient(x, y, 2, x, y, size * 3.4);
  glow.addColorStop(0, 'rgba(255,190,80,0.55)');
  glow.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, size * 3.4, 0, Math.PI * 2);
  ctx.fill();
  for (const [scale, color] of [[1, '#f2762e'], [0.66, '#ffb03a'], [0.38, '#ffe9a3']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - size * scale, y + size * 0.5);
    ctx.quadraticCurveTo(x - size * scale, y - size * flicker, x, y - size * 1.7 * flicker * scale);
    ctx.quadraticCurveTo(x + size * scale, y - size * flicker, x + size * scale, y + size * 0.5);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHouse(ctx, x, y, roof) {
  ellipse(ctx, x, y + 40, 62, 16, 'rgba(40,60,36,0.28)');
  ctx.fillStyle = '#f3e3c2';
  ctx.fillRect(x - 46, y - 22, 92, 62);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 58, y - 20);
  ctx.lineTo(x, y - 74);
  ctx.lineTo(x + 58, y - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e4c28';
  ctx.fillRect(x - 11, y + 4, 22, 36);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - 36, y - 4, 17, 17);
  ctx.fillRect(x + 20, y - 4, 17, 17);
  ctx.strokeStyle = '#6e4c28';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 36, y - 4, 17, 17);
  ctx.strokeRect(x + 20, y - 4, 17, 17);
}

function drawTower(ctx, x, y, time) {
  ellipse(ctx, x, y + 66, 70, 18, 'rgba(40,60,36,0.3)');
  ctx.fillStyle = '#9aa5ad';
  ctx.beginPath();
  ctx.moveTo(x - 38, y + 66);
  ctx.lineTo(x - 27, y - 96);
  ctx.lineTo(x + 27, y - 96);
  ctx.lineTo(x + 38, y + 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7e8a94';
  for (let i = 0; i < 5; i++) ctx.fillRect(x - 34 + i * 2, y - 62 + i * 28, 68 - i * 4, 5);
  ctx.fillStyle = '#33424f';
  ctx.beginPath();
  ctx.moveTo(x - 46, y - 92);
  ctx.lineTo(x, y - 158);
  ctx.lineTo(x + 46, y - 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - 13, y - 82, 26, 34);
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(x, y - 66, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8eef2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 158);
  ctx.lineTo(x + 34 + Math.sin(time * 3) * 4, y - 146);
  ctx.lineTo(x, y - 134);
  ctx.closePath();
  ctx.fillStyle = '#d94f4f';
  ctx.fill();
}

function drawBeacon(ctx, x, y, time) {
  const beam = ctx.createRadialGradient(x, y - 118, 4, x, y - 118, 190);
  beam.addColorStop(0, 'rgba(255,220,130,0.5)');
  beam.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.arc(x, y - 118, 190, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#f3e3c2' : '#c94a4a';
    const w = 58 - i * 7;
    ctx.fillRect(x - w / 2, y + 54 - (i + 1) * 42, w, 42);
  }
  ctx.fillStyle = '#33424f';
  ctx.fillRect(x - 24, y - 142, 48, 30);
  drawFlame(ctx, x, y - 122, 13, time);
  ctx.beginPath();
  ctx.moveTo(x - 32, y - 142);
  ctx.lineTo(x, y - 176);
  ctx.lineTo(x + 32, y - 142);
  ctx.closePath();
  ctx.fill();
}

function drawWindmill(ctx, x, y, time) {
  ellipse(ctx, x, y + 62, 64, 16, 'rgba(80,66,30,0.3)');
  ctx.fillStyle = '#e8d9b8';
  ctx.beginPath();
  ctx.moveTo(x - 36, y + 62);
  ctx.lineTo(x - 22, y - 78);
  ctx.lineTo(x + 22, y - 78);
  ctx.lineTo(x + 36, y + 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 76);
  ctx.lineTo(x, y - 112);
  ctx.lineTo(x + 30, y - 76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e4c28';
  ctx.fillRect(x - 10, y + 22, 20, 40);
  const hubY = y - 84;
  for (let i = 0; i < 4; i++) {
    const angle = time * 0.55 + (i * Math.PI) / 2;
    const tipX = x + Math.cos(angle) * 88;
    const tipY = hubY + Math.sin(angle) * 88;
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, hubY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = '#fff6dd';
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(angle);
    ctx.fillRect(-34, -11, 38, 22);
    ctx.restore();
  }
  ellipse(ctx, x, hubY, 10, 10, '#5d4126');
}

function drawShrine(ctx, x, y, time, lit) {
  ellipse(ctx, x, y + 48, 84, 20, 'rgba(90,120,140,0.35)');
  ctx.fillStyle = '#eef4f6';
  ctx.fillRect(x - 62, y + 22, 124, 26);
  ctx.fillRect(x - 46, y - 2, 92, 26);
  for (const dx of [-44, 44]) {
    ctx.fillStyle = '#b5542d';
    ctx.fillRect(x + dx - 8, y - 84, 16, 86);
  }
  ctx.fillStyle = '#8f3d22';
  ctx.beginPath();
  ctx.moveTo(x - 78, y - 82);
  ctx.quadraticCurveTo(x, y - 122, x + 78, y - 82);
  ctx.lineTo(x + 62, y - 68);
  ctx.quadraticCurveTo(x, y - 100, x - 62, y - 68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#33424f';
  ctx.fillRect(x - 20, y - 58, 40, 58);
  if (lit) drawFlame(ctx, x, y - 30, 15, time);
  else ellipse(ctx, x, y - 30, 9, 12, '#5d6d7e');
}

function drawCanyonGate(ctx, x, y) {
  for (const dx of [-96, 96]) {
    ctx.fillStyle = '#a85f3d';
    ctx.beginPath();
    ctx.roundRect(x + dx - 52, y - 150, 104, 210, 24);
    ctx.fill();
    ctx.fillStyle = '#c47a4e';
    ctx.beginPath();
    ctx.roundRect(x + dx - 38, y - 136, 76, 182, 18);
    ctx.fill();
  }
  ctx.fillStyle = '#8f4c2e';
  ctx.fillRect(x - 150, y - 168, 300, 34);
  ctx.fillStyle = '#ffe19a';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CINDER GATE', x, y - 144);
}

export function drawLandmarks(ctx, cam, state) {
  for (const [hx, hy, roof] of HOUSES) {
    if (visible(cam, hx, hy, 130)) drawHouse(ctx, hx - cam.x, hy - cam.y, roof);
  }
  const sx = STABLE.x - cam.x;
  const sy = STABLE.y - cam.y;
  if (visible(cam, STABLE.x, STABLE.y, 160)) {
    ctx.fillStyle = '#a87946';
    ctx.fillRect(sx - 58, sy - 26, 116, 62);
    ctx.fillStyle = '#7a4a2a';
    ctx.beginPath();
    ctx.moveTo(sx - 68, sy - 24);
    ctx.lineTo(sx, sy - 66);
    ctx.lineTo(sx + 68, sy - 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6e4c28';
    ctx.lineWidth = 5;
    ctx.strokeRect(sx - 72, sy + 44, 144, 44);
    label(ctx, 'Stable — press E to ride', sx, sy - 86, '#ffd98a');
  }
  for (const place of LANDMARKS) {
    const x = place.x - cam.x;
    const y = place.y - cam.y;
    if (!visible(cam, place.x, place.y, 280)) continue;
    if (place.id === 'tower') drawTower(ctx, x, y, state.time);
    if (place.id === 'beacon') drawBeacon(ctx, x, y, state.time);
    if (place.id === 'windmill') drawWindmill(ctx, x, y, state.time);
    if (place.id === 'shrine') drawShrine(ctx, x, y, state.time, state.quest > 4);
    if (place.id === 'canyon') drawCanyonGate(ctx, x, y);
    if (place.id === 'oasis') {
      for (const dx of [-120, 118, -64, 70]) drawPalm(ctx, x + dx, y - 6, 1.05, dx * 0.001);
    }
    const lift = { tower: 196, beacon: 214, windmill: 150, shrine: 158,
      canyon: 206, village: 128, lake: 300, oasis: 108 }[place.id];
    label(ctx, `${place.icon} ${place.name}`, x, y - lift, place.hue);
  }
  const bx = BRAZIER.x - cam.x;
  const by = BRAZIER.y - cam.y;
  if (visible(cam, BRAZIER.x, BRAZIER.y, 140)) {
    ellipse(ctx, bx, by + 24, 40, 12, 'rgba(40,60,36,0.35)');
    ctx.fillStyle = '#4a4a52';
    ctx.beginPath();
    ctx.moveTo(bx - 30, by);
    ctx.lineTo(bx + 30, by);
    ctx.lineTo(bx + 16, by + 26);
    ctx.lineTo(bx - 16, by + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(bx - 5, by + 24, 10, 18);
    if (state.quest > 0) drawFlame(ctx, bx, by - 8, 19, state.time);
    else ellipse(ctx, bx, by - 4, 17, 7, '#6b4a2e');
  }
}

export function drawPalm(ctx, x, y, scale, lean) {
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 9 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + 34 * scale);
  ctx.quadraticCurveTo(x + lean * 60, y - 30 * scale, x + lean * 110, y - 74 * scale);
  ctx.stroke();
  const topX = x + lean * 110;
  const topY = y - 74 * scale;
  ctx.strokeStyle = '#2e8f5b';
  ctx.lineWidth = 6 * scale;
  for (let i = 0; i < 6; i++) {
    const angle = Math.PI * (0.08 + i * 0.17);
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(angle) * 40 * scale, topY - Math.sin(angle) * 32 * scale,
      topX + Math.cos(angle) * 62 * scale, topY - Math.sin(angle) * 14 * scale + 20 * scale);
    ctx.stroke();
  }
}

export function drawScatter(ctx, cam, time) {
  for (const rock of ROCKS) {
    if (!visible(cam, rock.x, rock.y, 70)) continue;
    const x = rock.x - cam.x;
    const y = rock.y - cam.y;
    ellipse(ctx, x, y + rock.r * 0.42, rock.r, rock.r * 0.34, 'rgba(50,60,50,0.25)');
    ctx.fillStyle = rock.shade;
    ctx.beginPath();
    ctx.moveTo(x - rock.r, y + rock.r * 0.4);
    ctx.lineTo(x - rock.r * 0.4, y - rock.r * 0.8);
    ctx.lineTo(x + rock.r * 0.5, y - rock.r * 0.55);
    ctx.lineTo(x + rock.r, y + rock.r * 0.4);
    ctx.closePath();
    ctx.fill();
  }
  const trees = TREES.filter((tree) => visible(cam, tree.x, tree.y, 110))
    .sort((a, b) => a.y - b.y);
  for (const tree of trees) drawTree(ctx, tree.x - cam.x, tree.y - cam.y, tree, time);
  for (const palm of PALMS) {
    if (visible(cam, palm.x, palm.y, 120)) {
      drawPalm(ctx, palm.x - cam.x, palm.y - cam.y, palm.scale, palm.lean);
    }
  }
}

function drawTree(ctx, x, y, tree, time) {
  const s = tree.scale;
  const sway = Math.sin(time * 1.3 + tree.sway) * 2.2;
  ellipse(ctx, x + 8, y + 8, 30 * s, 10 * s, 'rgba(36,64,38,0.3)');
  ctx.fillStyle = '#6e4c28';
  ctx.fillRect(x - 4 * s, y - 18 * s, 8 * s, 26 * s);
  if (tree.pine) {
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * s;
      const top = y - (96 - i * 26) * s;
      ctx.fillStyle = i === 1 ? '#35704a' : tree.tint;
      ctx.beginPath();
      ctx.moveTo(x - w + sway * i * 0.4, y - (30 + i * 24) * s);
      ctx.lineTo(x + sway, top);
      ctx.lineTo(x + w + sway * i * 0.4, y - (30 + i * 24) * s);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ellipse(ctx, x + sway, y - 58 * s, 40 * s, 36 * s, tree.tint);
    ellipse(ctx, x - 24 * s + sway, y - 38 * s, 27 * s, 24 * s, '#4d9455');
    ellipse(ctx, x + 25 * s + sway, y - 40 * s, 28 * s, 25 * s, '#5da05e');
    ellipse(ctx, x - 10 * s + sway, y - 72 * s, 16 * s, 12 * s, 'rgba(255,255,210,0.35)');
  }
}

export function drawQuestTrail(ctx, cam, state) {
  const quest = state.currentQuest;
  if (!quest) return;
  const target = quest.action === 'shards' && state.nextShard
    ? state.nextShard : quest.target;
  const x1 = state.player.x - cam.x;
  const y1 = state.player.y - cam.y;
  const x2 = target.x - cam.x;
  const y2 = target.y - cam.y;
  ctx.strokeStyle = 'rgba(255,209,102,0.92)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.setLineDash([2, 22]);
  ctx.lineDashOffset = -state.time * 46;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 70, x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 20 + Math.sin(state.time * 4) * 5;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x2, y2 - 10, pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('◆', x2, y2 - 42 - Math.sin(state.time * 3) * 5);
  if (state.waypoint) {
    const wx = state.waypoint.x - cam.x;
    const wy = state.waypoint.y - cam.y;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(wx, wy, 14 + Math.sin(state.time * 5) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('⚑', wx, wy - 18);
  }
}

export function drawShards(ctx, cam, state) {
  for (const shard of state.shards) {
    if (shard.taken || !visible(cam, shard.x, shard.y, 80)) continue;
    const x = shard.x - cam.x;
    const y = shard.y - cam.y - 26 + Math.sin(state.time * 2.6 + shard.x) * 6;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 52);
    glow.addColorStop(0, 'rgba(255,225,140,0.75)');
    glow.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.moveTo(x, y - 26);
    ctx.lineTo(x + 9, y - 7);
    ctx.lineTo(x + 27, y);
    ctx.lineTo(x + 9, y + 7);
    ctx.lineTo(x, y + 26);
    ctx.lineTo(x - 9, y + 7);
    ctx.lineTo(x - 27, y);
    ctx.lineTo(x - 9, y - 7);
    ctx.closePath();
    ctx.fill();
  }
}

export { label as drawLabel, visible as isVisible, ellipse as drawEllipse };
