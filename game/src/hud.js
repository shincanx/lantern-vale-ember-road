// hud.js — quest panel, compass, minimap, full map and status bars.
// The HUD is part of the screenshots: map, task and route are always visible.

import { WORLD, VIEW, BIOMES, LAKE, ROADS, LANDMARKS, QUESTS,
  distance, compassWord } from './world-data.js';

function panel(ctx, x, y, w, h, radius = 16) {
  ctx.fillStyle = 'rgba(22,34,27,0.86)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,154,0.6)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function text(ctx, value, x, y, size, color, align = 'left', weight = '') {
  ctx.font = `${weight} ${size}px Georgia, serif`.trim();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

export function questTarget(state) {
  const quest = QUESTS[state.quest];
  if (!quest) return null;
  if (quest.action === 'shards' && state.nextShard) return state.nextShard;
  return quest.target;
}

export function drawQuestPanel(ctx, state) {
  panel(ctx, 18, 18, 372, 146);
  text(ctx, '✦ LANTERN VALE', 38, 50, 21, '#ffe19a', 'left', 'bold');
  text(ctx, `Quest ${Math.min(state.quest + 1, 5)} of 5`, 370, 50, 15, '#b9d6b2', 'right');
  const quest = QUESTS[state.quest];
  if (!quest) {
    text(ctx, 'The Festival of Lanterns!', 38, 84, 24, '#ffffff', 'left', 'bold');
    text(ctx, 'Every lantern in the vale is lit. Roam free,', 38, 112, 16, '#e8f0dc');
    text(ctx, 'or press R to chart the Ember Road again.', 38, 134, 16, '#e8f0dc');
    return;
  }
  text(ctx, quest.title, 38, 84, 22, '#ffffff', 'left', 'bold');
  wrapText(ctx, quest.detail, 38, 110, 332, 16, '#e8f0dc');
  const target = questTarget(state);
  const metres = Math.round(distance(state.player.x, state.player.y, target.x, target.y) / 10);
  const angle = Math.atan2(target.y - state.player.y, target.x - state.player.x);
  text(ctx, `◆ ${metres} m ${compassWord(angle)}`, 370, 152, 16, '#ffd166', 'right', 'bold');
  if (quest.action === 'shards') {
    text(ctx, `Star shards ${state.shardCount} / 3`, 38, 152, 16, '#ffe9a3', 'left', 'bold');
  }
}

function wrapText(ctx, value, x, y, maxWidth, size, color) {
  ctx.font = `${size}px Georgia, serif`;
  const words = value.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      text(ctx, line, x, lineY, size, color);
      line = word;
      lineY += size + 5;
    } else {
      line = trial;
    }
  }
  if (line) text(ctx, line, x, lineY, size, color);
}

export function drawCompass(ctx, state) {
  const cx = VIEW.w / 2;
  panel(ctx, cx - 190, 18, 380, 52, 26);
  const target = questTarget(state);
  for (const place of LANDMARKS) {
    const angle = Math.atan2(place.y - state.player.y, place.x - state.player.x);
    let rel = angle + Math.PI / 2;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.25) continue;
    const x = cx + (rel / 1.25) * 168;
    text(ctx, place.icon, x, 52, 21, place.hue === '#2e7fa8' ? '#8fd0f2' : '#ffe19a', 'center');
  }
  for (const [word, angle] of [['N', -Math.PI / 2], ['E', 0], ['S', Math.PI / 2], ['W', Math.PI]]) {
    let rel = angle + Math.PI / 2;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.25) continue;
    text(ctx, word, cx + (rel / 1.25) * 168, 52, 19, '#ffffff', 'center', 'bold');
  }
  if (target) {
    const angle = Math.atan2(target.y - state.player.y, target.x - state.player.x);
    let rel = angle + Math.PI / 2;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    const x = cx + Math.max(-1.25, Math.min(1.25, rel)) / 1.25 * 168;
    text(ctx, '◆', x, 40, 17, '#ffd166', 'center', 'bold');
  }
  text(ctx, 'N ↑', cx, 88, 13, 'rgba(255,243,207,0.85)', 'center');
}

function drawMapShape(ctx, x, y, w, h, state, detailed) {
  const sx = (wx) => x + (wx / WORLD.w) * w;
  const sy = (wy) => y + (wy / WORLD.h) * h;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, detailed ? 18 : 12);
  ctx.clip();
  ctx.fillStyle = '#6fae5f';
  ctx.fillRect(x, y, w, h);
  for (const biome of BIOMES) {
    ctx.fillStyle = biome.color;
    ctx.beginPath();
    ctx.ellipse(sx(biome.x), sy(biome.y), (biome.rx / WORLD.w) * w,
      (biome.ry / WORLD.h) * h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3f97c4';
  ctx.beginPath();
  ctx.ellipse(sx(LAKE.x), sy(LAKE.y), (LAKE.rx / WORLD.w) * w,
    (LAKE.ry / WORLD.h) * h, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8cf96';
  ctx.lineWidth = detailed ? 7 : 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([wx, wy], i) => {
      if (i === 0) ctx.moveTo(sx(wx), sy(wy));
      else ctx.lineTo(sx(wx), sy(wy));
    });
    ctx.stroke();
  }
  const target = questTarget(state);
  if (target) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = detailed ? 5 : 3.4;
    ctx.setLineDash([2, detailed ? 15 : 10]);
    ctx.lineDashOffset = -state.time * 34;
    ctx.beginPath();
    ctx.moveTo(sx(state.player.x), sy(state.player.y));
    ctx.quadraticCurveTo(
      sx((state.player.x + target.x) / 2), sy(Math.min(state.player.y, target.y) - 160),
      sx(target.x), sy(target.y));
    ctx.stroke();
    ctx.setLineDash([]);
    const pulse = (detailed ? 17 : 11) + Math.sin(state.time * 4) * 3;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(sx(target.x), sy(target.y), pulse, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, '◆', sx(target.x), sy(target.y) + 7, detailed ? 24 : 17, '#ffd166', 'center', 'bold');
  }
  for (const place of LANDMARKS) {
    const px = sx(place.x);
    const py = sy(place.y);
    ctx.fillStyle = 'rgba(22,34,27,0.85)';
    ctx.beginPath();
    ctx.arc(px, py, detailed ? 15 : 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffe19a';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    text(ctx, place.icon, px, py + (detailed ? 7 : 5), detailed ? 18 : 12, '#fff3cf', 'center');
    if (detailed) {
      text(ctx, place.name, px, py + 34, 16, '#ffffff', 'center', 'bold');
    }
  }
  const px = sx(state.player.x);
  const py = sy(state.player.y);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(state.player.angle + Math.PI / 2);
  ctx.fillStyle = '#d9543a';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, detailed ? -17 : -12);
  ctx.lineTo(detailed ? 11 : 8, detailed ? 13 : 9);
  ctx.lineTo(0, detailed ? 6 : 4);
  ctx.lineTo(detailed ? -11 : -8, detailed ? 13 : 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,225,154,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, detailed ? 18 : 12);
  ctx.stroke();
}

export function drawMinimap(ctx, state) {
  const w = 300;
  const h = 200;
  const x = VIEW.w - w - 18;
  const y = 18;
  panel(ctx, x - 8, y - 8, w + 16, h + 42);
  drawMapShape(ctx, x, y, w, h, state, false);
  text(ctx, '🗺  LANTERN VALE', x + 4, y + h + 26, 15, '#ffe19a', 'left', 'bold');
  text(ctx, 'M — full map', x + w - 4, y + h + 26, 14, '#b9d6b2', 'right');
}

export function drawFullMap(ctx, state) {
  ctx.fillStyle = 'rgba(14,24,19,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 90, 42, 1100, 636, 22);
  text(ctx, '🗺  Map of Lantern Vale — the Ember Road', VIEW.w / 2, 92, 30, '#ffe19a', 'center', 'bold');
  drawMapShape(ctx, 140, 116, 1000, 500, state, true);
  const quest = QUESTS[state.quest];
  const line = quest
    ? `◆ Current task: ${quest.title} — follow the gold route.`
    : '◆ Festival complete. The vale is yours to roam.';
  text(ctx, line, VIEW.w / 2, 652, 19, '#ffffff', 'center');
  text(ctx, 'Press M or Esc to return to the road', VIEW.w / 2, 678, 15, '#b9d6b2', 'center');
}

export function drawStatus(ctx, state) {
  panel(ctx, 18, VIEW.h - 96, 430, 78);
  text(ctx, 'WASD / arrows — walk    Click — set waypoint', 36, VIEW.h - 62, 15.5, '#e8f0dc');
  text(ctx, 'Shift — sprint / gallop    E — interact / ride    M — map', 36, VIEW.h - 36, 15.5, '#e8f0dc');
  panel(ctx, VIEW.w - 318, VIEW.h - 96, 300, 78);
  const mode = state.player.mounted ? '🐴 Riding — Shift to gallop' : '🥾 On foot — Shift to sprint';
  text(ctx, mode, VIEW.w - 298, VIEW.h - 62, 15.5, '#ffe19a', 'left', 'bold');
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.roundRect(VIEW.w - 298, VIEW.h - 48, 258, 14, 7);
  ctx.fill();
  ctx.fillStyle = state.stamina > 0.25 ? '#8fd07a' : '#e08a5a';
  ctx.beginPath();
  ctx.roundRect(VIEW.w - 298, VIEW.h - 48, 258 * state.stamina, 14, 7);
  ctx.fill();
  text(ctx, 'stamina', VIEW.w - 298, VIEW.h - 22, 12, '#b9d6b2');
  text(ctx, `✦ shards ${state.shardCount}/3`, VIEW.w - 40, VIEW.h - 22, 13, '#ffe9a3', 'right');
}

export function drawPrompt(ctx, state) {
  if (!state.prompt) return;
  const w = 460;
  panel(ctx, VIEW.w / 2 - w / 2, VIEW.h - 150, w, 48, 24);
  text(ctx, state.prompt, VIEW.w / 2, VIEW.h - 119, 18, '#fff3cf', 'center', 'bold');
}

export function drawWinBanner(ctx, state) {
  if (!state.won) return;
  const rise = Math.min(1, state.winTime / 1.2);
  ctx.save();
  ctx.globalAlpha = rise;
  panel(ctx, VIEW.w / 2 - 360, 150, 720, 168, 24);
  text(ctx, '🏮  FESTIVAL OF LANTERNS  🏮', VIEW.w / 2, 212, 36, '#ffe19a', 'center', 'bold');
  text(ctx, 'You charted the Ember Road and lit the whole vale.', VIEW.w / 2, 252, 20, '#ffffff', 'center');
  text(ctx, `Journey time ${state.finishClock} · Press R to play again`, VIEW.w / 2, 288, 17, '#b9d6b2', 'center');
  ctx.restore();
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + Math.sin(state.time + i) * 26) % VIEW.w;
    const y = VIEW.h - ((state.time * 42 + i * 61) % (VIEW.h + 80));
    ctx.fillStyle = i % 3 ? 'rgba(255,190,90,0.9)' : 'rgba(255,240,190,0.95)';
    ctx.beginPath();
    ctx.roundRect(x, y, 13, 17, 5);
    ctx.fill();
  }
}

export function drawVignette(ctx, state) {
  const gradient = ctx.createRadialGradient(
    VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.52, VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.98);
  gradient.addColorStop(0, 'rgba(20,32,24,0)');
  gradient.addColorStop(1, 'rgba(20,32,24,0.28)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,226,150,${Math.min(0.34, state.flash)})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
}
