// main.js — Lantern Vale game loop: input, movement, quests, camera.
// Walk or ride the Ember Road, light every lantern, start the festival.

import { WORLD, VIEW, QUESTS, SHARDS, STABLE, insideLake, distance } from './world-data.js';
import { drawTerrain, drawLandmarks, drawScatter, drawQuestTrail, drawShards } from './render-world.js';
import { drawPlayer, drawVillagers, drawSheep, drawBirds } from './render-actors.js';
import { drawQuestPanel, drawCompass, drawMinimap, drawFullMap, drawStatus,
  drawPrompt, drawWinBanner, drawVignette } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const toast = document.getElementById('toast');
const titleCard = document.getElementById('title-card');
const keys = new Set();
let toastTimer = 0;

function freshState() {
  return {
    time: 0,
    startedAt: performance.now(),
    quest: 0,
    shards: SHARDS.map((shard) => ({ ...shard, taken: false })),
    shardCount: 0,
    nextShard: null,
    stamina: 1,
    waypoint: null,
    prompt: '',
    mapOpen: false,
    won: false,
    winTime: 0,
    finishClock: '',
    flash: 0,
    horse: { x: STABLE.x + 10, y: STABLE.y + 70, facing: 1 },
    player: {
      x: 716, y: 1612, angle: -0.5, facing: 1, walkPhase: 0,
      mounted: false, moving: false,
    },
  };
}

let state = freshState();

function showToast(message, seconds = 4.2) {
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = seconds;
}

function currentQuest() {
  return QUESTS[state.quest] ?? null;
}

function refreshShardTarget() {
  state.nextShard = state.shards.find((shard) => !shard.taken) ?? null;
}
refreshShardTarget();

function completeQuest() {
  const quest = currentQuest();
  if (!quest) return;
  showToast(`✓ ${quest.done}`, 5);
  state.flash = 0.34;
  state.quest += 1;
  if (state.quest >= QUESTS.length && !state.won) {
    state.won = true;
    state.winTime = 0;
    const seconds = Math.round((performance.now() - state.startedAt) / 1000);
    state.finishClock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }
}

function interact() {
  const player = state.player;
  const quest = currentQuest();
  const nearStable = distance(player.x, player.y, STABLE.x, STABLE.y + 40) < 150;
  const nearHorse = distance(player.x, player.y, state.horse.x, state.horse.y) < 110;
  if (quest && quest.action === 'interact'
      && distance(player.x, player.y, quest.target.x, quest.target.y) < quest.radius) {
    completeQuest();
    return;
  }
  if (player.mounted) {
    player.mounted = false;
    state.horse = { x: player.x + 54 * player.facing, y: player.y + 16, facing: player.facing };
    showToast('You hop down. The horse waits, patient as a fencepost.');
    return;
  }
  if (nearStable || nearHorse) {
    player.mounted = true;
    showToast('Saddled up! Shift gallops. E dismounts.');
  }
}

function updatePrompt() {
  const player = state.player;
  const quest = currentQuest();
  state.prompt = '';
  if (quest && quest.action === 'interact'
      && distance(player.x, player.y, quest.target.x, quest.target.y) < quest.radius) {
    state.prompt = `Press E — ${quest.title}`;
  } else if (!player.mounted
      && distance(player.x, player.y, STABLE.x, STABLE.y + 40) < 150) {
    state.prompt = 'Press E — saddle the horse';
  } else if (!player.mounted
      && distance(player.x, player.y, state.horse.x, state.horse.y) < 110) {
    state.prompt = 'Press E — mount up';
  } else if (player.mounted) {
    state.prompt = 'Riding the Ember Road · E to dismount';
  }
}

function movePlayer(dt) {
  const player = state.player;
  let dx = 0;
  let dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if ((dx || dy) && state.waypoint) state.waypoint = null;
  if (!dx && !dy && state.waypoint) {
    const wx = state.waypoint.x - player.x;
    const wy = state.waypoint.y - player.y;
    if (Math.hypot(wx, wy) < 26) state.waypoint = null;
    else { dx = wx; dy = wy; }
  }
  player.moving = Boolean(dx || dy);
  if (!player.moving) {
    state.stamina = Math.min(1, state.stamina + dt * 0.22);
    return;
  }
  const length = Math.hypot(dx, dy);
  dx /= length;
  dy /= length;
  const wantsSprint = keys.has('shift') && state.stamina > 0.02;
  if (wantsSprint) state.stamina = Math.max(0, state.stamina - dt * 0.24);
  else state.stamina = Math.min(1, state.stamina + dt * 0.13);
  const base = player.mounted ? 335 : 218;
  const speed = base * (wantsSprint ? 1.62 : 1);
  const nextX = player.x + dx * speed * dt;
  const nextY = player.y + dy * speed * dt;
  // Slide along the lakeshore instead of sticking to it.
  if (!insideLake(nextX, player.y)) player.x = nextX;
  if (!insideLake(player.x, nextY)) player.y = nextY;
  player.x = Math.max(56, Math.min(WORLD.w - 56, player.x));
  player.y = Math.max(70, Math.min(WORLD.h - 56, player.y));
  player.angle = Math.atan2(dy, dx);
  if (dx !== 0) player.facing = dx > 0 ? 1 : -1;
  player.walkPhase += dt * (player.mounted ? 11 : 9.5) * (wantsSprint ? 1.45 : 1);
}

function updateQuests() {
  const quest = currentQuest();
  if (!quest) return;
  if (quest.action === 'shards') {
    for (const shard of state.shards) {
      if (!shard.taken
          && distance(state.player.x, state.player.y, shard.x, shard.y) < quest.radius) {
        shard.taken = true;
        state.shardCount += 1;
        state.flash = 0.22;
        refreshShardTarget();
        showToast(`✦ Star shard ${state.shardCount} of 3 — it sings faintly.`);
        if (state.shardCount >= 3) completeQuest();
      }
    }
  }
  if (quest.action === 'arrive'
      && distance(state.player.x, state.player.y, quest.target.x, quest.target.y) < quest.radius) {
    completeQuest();
  }
}

function camera() {
  const player = state.player;
  return {
    x: Math.max(0, Math.min(WORLD.w - VIEW.w, player.x - VIEW.w / 2)),
    y: Math.max(0, Math.min(WORLD.h - VIEW.h, player.y - VIEW.h / 2)),
  };
}

function render() {
  const cam = camera();
  const view = { ...state, currentQuest: currentQuest() };
  drawTerrain(ctx, cam, state.time);
  drawQuestTrail(ctx, cam, view);
  drawShards(ctx, cam, state);
  drawLandmarks(ctx, cam, state);
  drawScatter(ctx, cam, state.time);
  drawSheep(ctx, cam, state.time);
  drawVillagers(ctx, cam, state.time);
  drawPlayer(ctx, cam, state);
  drawBirds(ctx, cam, state.time);
  drawVignette(ctx, state);
  drawQuestPanel(ctx, state);
  drawCompass(ctx, state);
  drawMinimap(ctx, state);
  drawStatus(ctx, state);
  drawPrompt(ctx, state);
  drawWinBanner(ctx, state);
  if (state.mapOpen) drawFullMap(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 0.5);
  if (state.won) state.winTime += dt;
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) toast.classList.remove('show');
  }
  if (!state.mapOpen) {
    movePlayer(dt);
    updateQuests();
    updatePrompt();
  }
  render();
  requestAnimationFrame(frame);
}

// Screenshot / demo staging: ?shot=lake|dunes|map|festival places the
// traveller at a real moment of the journey, same code, same world.
function stageShot() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) {
    titleCard.classList.add('show');
    setTimeout(() => titleCard.classList.remove('show'), 4200);
    showToast('Welcome to Emberwick. The festival brazier waits — follow the gold trail.', 5.5);
    return;
  }
  state.time = 14;
  if (shot === 'cover' || shot === 'dunes') {
    state.quest = 3;
    state.shardCount = 3;
    state.shards.forEach((shard) => { shard.taken = true; });
    refreshShardTarget();
    state.player.x = 1960;
    state.player.y = 1732;
    state.player.mounted = true;
    state.player.facing = 1;
    state.player.angle = -0.1;
    state.player.walkPhase = 2.4;
  } else if (shot === 'village') {
    state.player.x = 716;
    state.player.y = 1612;
  } else if (shot === 'lake') {
    state.quest = 1;
    state.shards[0].taken = true;
    state.shardCount = 1;
    refreshShardTarget();
    state.player.x = 1240;
    state.player.y = 880;
    state.player.facing = 1;
    state.player.angle = 0;
    state.horse = { x: 1120, y: 980, facing: 1 };
  } else if (shot === 'map') {
    state.quest = 3;
    state.shardCount = 3;
    state.shards.forEach((shard) => { shard.taken = true; });
    refreshShardTarget();
    state.player.x = 2080;
    state.player.y = 1720;
    state.player.mounted = true;
    state.mapOpen = true;
  } else if (shot === 'festival') {
    state.quest = 5;
    state.shardCount = 3;
    state.shards.forEach((shard) => { shard.taken = true; });
    refreshShardTarget();
    state.won = true;
    state.winTime = 2;
    state.finishClock = '6:42';
    state.player.x = 3050;
    state.player.y = 500;
    state.player.facing = -1;
    state.horse = { x: 2920, y: 560, facing: 1 };
  }
}
stageShot();

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
  if (key === 'e' && !event.repeat) interact();
  if ((key === 'm' || key === 'escape') && !event.repeat) {
    state.mapOpen = key === 'escape' ? false : !state.mapOpen;
  }
  if (key === 'r' && state.won) {
    state = freshState();
    refreshShardTarget();
    showToast('A new morning in Emberwick. Chart the Ember Road again!');
  }
});
addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const px = ((event.clientX - rect.left) / rect.width) * VIEW.w;
  const py = ((event.clientY - rect.top) / rect.height) * VIEW.h;
  if (state.mapOpen) {
    state.mapOpen = false;
    return;
  }
  const cam = camera();
  state.waypoint = {
    x: Math.max(56, Math.min(WORLD.w - 56, cam.x + px)),
    y: Math.max(70, Math.min(WORLD.h - 56, cam.y + py)),
  };
  showToast('⚑ Waypoint set — she walks the route. WASD takes over.', 2.4);
});

requestAnimationFrame(frame);
