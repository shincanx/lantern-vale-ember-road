// render-actors.js — the traveller, her horse, villagers, sheep and birds.

import { VILLAGERS, SHEEP } from './world-gen.js';
import { isVisible, drawEllipse } from './render-world.js';

function shadow(ctx, x, y, rx) {
  drawEllipse(ctx, x, y, rx, rx * 0.32, 'rgba(36,52,36,0.34)');
}

export function drawHorse(ctx, x, y, facing, gallop, rider) {
  const bob = Math.sin(gallop * 2) * (rider ? 3 : 1);
  const dir = facing >= 0 ? 1 : -1;
  shadow(ctx, x, y + 30, 52);
  ctx.strokeStyle = '#6b4630';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const [lx, phase] of [[-30, 0], [-16, Math.PI], [24, Math.PI], [38, 0]]) {
    const swing = Math.sin(gallop + phase) * 17;
    ctx.beginPath();
    ctx.moveTo(x + lx * dir, y + 8 + bob);
    ctx.lineTo(x + (lx + swing) * dir, y + 38);
    ctx.stroke();
  }
  drawEllipse(ctx, x, y + bob, 54, 27, '#8a5a3c');
  drawEllipse(ctx, x - 6 * dir, y - 6 + bob, 42, 20, '#9c6a46');
  ctx.strokeStyle = '#8a5a3c';
  ctx.lineWidth = 21;
  ctx.beginPath();
  ctx.moveTo(x + 40 * dir, y - 8 + bob);
  ctx.lineTo(x + 68 * dir, y - 40 + bob);
  ctx.stroke();
  drawEllipse(ctx, x + 78 * dir, y - 44 + bob, 24, 13, '#9c6a46');
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(x + 34 * dir, y - 22 + bob);
  ctx.quadraticCurveTo(x + 58 * dir, y - 62 + bob, x + 76 * dir, y - 58 + bob);
  ctx.quadraticCurveTo(x + 52 * dir, y - 34 + bob, x + 44 * dir, y - 8 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 52 * dir, y - 8 + bob);
  ctx.quadraticCurveTo(x - 76 * dir, y + 12 + bob, x - 68 * dir, y + 40);
  ctx.stroke();
  drawEllipse(ctx, x + 88 * dir, y - 47 + bob, 3.4, 3.4, '#241a12');
  ctx.fillStyle = '#b5542d';
  ctx.fillRect(x - 24, y - 30 + bob, 48, 17);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - 24, y - 16 + bob, 48, 5);
  if (rider) drawTraveller(ctx, x, y - 34 + bob, facing, gallop, true);
}

export function drawTraveller(ctx, x, y, facing, walkPhase, mounted = false) {
  const dir = facing >= 0 ? 1 : -1;
  const step = Math.sin(walkPhase) * 11;
  if (!mounted) shadow(ctx, x, y + 34, 24);
  if (!mounted) {
    ctx.strokeStyle = '#3c4a5a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 8);
    ctx.lineTo(x - 6 + step, y + 34);
    ctx.moveTo(x + 7, y + 8);
    ctx.lineTo(x + 7 - step, y + 34);
    ctx.stroke();
    ctx.fillStyle = '#5d4126';
    drawEllipse(ctx, x - 6 + step + 3 * dir, y + 36, 9, 5, '#5d4126');
    drawEllipse(ctx, x + 7 - step + 3 * dir, y + 36, 9, 5, '#5d4126');
  } else {
    ctx.strokeStyle = '#3c4a5a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 16);
    ctx.lineTo(x - 16, y + 44);
    ctx.moveTo(x + 8, y + 16);
    ctx.lineTo(x + 20, y + 44);
    ctx.stroke();
  }
  // Ember-red cloak, the silhouette the whole vale is charted by.
  ctx.fillStyle = '#b53a2e';
  ctx.beginPath();
  ctx.moveTo(x - 19, y + 18);
  ctx.quadraticCurveTo(x - 24 - step * 0.5, y - 22, x - 8, y - 34);
  ctx.lineTo(x + 14, y - 34);
  ctx.quadraticCurveTo(x + 24, y - 6, x + 18, y + 18);
  ctx.quadraticCurveTo(x, y + 26, x - 19, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9543a';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 34);
  ctx.lineTo(x + 14, y - 34);
  ctx.lineTo(x + 17, y + 14);
  ctx.lineTo(x - 2, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8f2f24';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 12 * dir, y - 22);
  ctx.lineTo(x + (24 + step * 0.6) * dir, y + 2);
  ctx.stroke();
  drawEllipse(ctx, x + 2 * dir, y - 46, 15, 16, '#f2c49b');
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(x + 2 * dir, y - 52, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillStyle = '#e0a83c';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 56);
  ctx.lineTo(x + 26, y - 56);
  ctx.lineTo(x + 12, y - 66);
  ctx.lineTo(x - 10, y - 66);
  ctx.closePath();
  ctx.fill();
  drawEllipse(ctx, x + 9 * dir, y - 45, 2.6, 3.2, '#241a12');
  // The lantern she carries into every screenshot and every dark corner.
  const lx = x + (30 + step * 0.6) * dir;
  const ly = y + 10;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
  glow.addColorStop(0, 'rgba(255,205,100,0.65)');
  glow.addColorStop(1, 'rgba(255,205,100,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33424f';
  ctx.fillRect(lx - 8, ly - 12, 16, 24);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(lx - 5, ly - 8, 10, 16);
}

export function drawVillagers(ctx, cam, time) {
  for (const person of VILLAGERS) {
    const x = person.homeX + Math.sin(time * 0.16 + person.phase) * 120;
    const y = person.homeY + Math.cos(time * 0.11 + person.phase * 2) * 54;
    if (!isVisible(cam, x, y, 80)) continue;
    const sx = x - cam.x;
    const sy = y - cam.y;
    const facing = Math.cos(time * 0.16 + person.phase) >= 0 ? 1 : -1;
    shadow(ctx, sx, sy + 28, 19);
    ctx.strokeStyle = '#46525e';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    const step = Math.sin(time * 5 + person.phase) * 8;
    ctx.beginPath();
    ctx.moveTo(sx - 5, sy + 6);
    ctx.lineTo(sx - 5 + step, sy + 28);
    ctx.moveTo(sx + 6, sy + 6);
    ctx.lineTo(sx + 6 - step, sy + 28);
    ctx.stroke();
    ctx.fillStyle = person.color;
    ctx.beginPath();
    ctx.roundRect(sx - 15, sy - 30, 30, 42, 11);
    ctx.fill();
    drawEllipse(ctx, sx, sy - 42, 12, 13, '#eec39e');
    ctx.fillStyle = '#5d4630';
    ctx.beginPath();
    ctx.arc(sx, sy - 47, 12, Math.PI, Math.PI * 2);
    ctx.fill();
    drawEllipse(ctx, sx + 5 * facing, sy - 41, 2.2, 2.8, '#241a12');
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(24,36,28,0.72)';
    const w = ctx.measureText(person.name).width + 14;
    ctx.beginPath();
    ctx.roundRect(sx - w / 2, sy - 82, w, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(person.name, sx, sy - 67);
  }
}

export function drawSheep(ctx, cam, time) {
  for (const sheep of SHEEP) {
    const x = sheep.x + Math.sin(time * 0.07 + sheep.phase) * 44;
    const y = sheep.y + Math.cos(time * 0.05 + sheep.phase) * 26;
    if (!isVisible(cam, x, y, 70)) continue;
    const sx = x - cam.x;
    const sy = y - cam.y;
    shadow(ctx, sx, sy + 18, 30);
    ctx.strokeStyle = '#6b5a48';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx - 16, sy + 6);
    ctx.lineTo(sx - 16, sy + 20);
    ctx.moveTo(sx + 16, sy + 6);
    ctx.lineTo(sx + 16, sy + 20);
    ctx.stroke();
    for (const [dx, dy, r] of [[-18, 0, 17], [0, -8, 21], [18, 0, 17], [0, 5, 19]]) {
      drawEllipse(ctx, sx + dx, sy + dy, r, r * 0.82, '#f6f1e3');
    }
    drawEllipse(ctx, sx + 32, sy - 4, 11, 9, '#57463a');
    drawEllipse(ctx, sx + 36, sy - 6, 2.2, 2.2, '#ffffff');
  }
}

export function drawBirds(ctx, cam, time) {
  ctx.strokeStyle = 'rgba(40,54,66,0.8)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const bx = ((i * 487 + time * 34) % 3900) - 150 - cam.x * 0.92;
    const by = 90 + ((i * 131) % 360) + Math.sin(time * 1.4 + i) * 14 - cam.y * 0.35;
    if (bx < -60 || bx > 1340 || by < -40 || by > 760) continue;
    const flap = Math.sin(time * 7 + i * 1.7) * 8;
    ctx.beginPath();
    ctx.moveTo(bx - 17, by + flap);
    ctx.quadraticCurveTo(bx - 6, by - 7, bx, by);
    ctx.quadraticCurveTo(bx + 6, by - 7, bx + 17, by + flap);
    ctx.stroke();
  }
}

export function drawPlayer(ctx, cam, state) {
  const player = state.player;
  const x = player.x - cam.x;
  const y = player.y - cam.y;
  if (player.mounted) {
    drawHorse(ctx, x, y, player.facing, player.walkPhase, true);
  } else {
    drawTraveller(ctx, x, y, player.facing, player.walkPhase, false);
    const hx = state.horse.x - cam.x;
    const hy = state.horse.y - cam.y;
    if (isVisible(cam, state.horse.x, state.horse.y, 130)) {
      drawHorse(ctx, hx, hy, state.horse.facing, state.time * 1.6, false);
    }
  }
}
