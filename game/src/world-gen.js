// world-gen.js — seeded scatter: trees, rocks, flowers, reeds, villagers.
// A fixed seed means every player (and every screenshot) sees the same vale.

import { WORLD, biomeAt, insideLake, LANDMARKS, HOUSES } from './world-data.js';

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261224);
const pick = (list) => list[Math.floor(rand() * list.length)];

function clearOfPlaces(x, y, margin) {
  for (const place of LANDMARKS) {
    if (Math.hypot(x - place.x, y - place.y) < margin) return false;
  }
  for (const [hx, hy] of HOUSES) {
    if (Math.hypot(x - hx, y - hy) < margin * 0.72) return false;
  }
  return true;
}

function scatter(count, accept) {
  const items = [];
  let guard = count * 30;
  while (items.length < count && guard-- > 0) {
    const x = 60 + rand() * (WORLD.w - 120);
    const y = 60 + rand() * (WORLD.h - 120);
    const item = accept(x, y);
    if (item) items.push(item);
  }
  return items;
}

export const TREES = scatter(620, (x, y) => {
  const kind = biomeAt(x, y).kind;
  const density = { forest: 0.96, meadow: 0.34, coast: 0.4, shore: 0.3,
    field: 0.1, dunes: 0.03, canyon: 0.05, snow: 0.22 }[kind];
  if (rand() > density || insideLake(x, y) || !clearOfPlaces(x, y, 120)) return null;
  const pine = kind === 'forest' || kind === 'snow' || rand() < 0.35;
  return { x, y, pine, scale: 0.75 + rand() * 0.75, sway: rand() * Math.PI * 2,
    tint: pick(['#2f6b3c', '#3a7d46', '#478f52', '#5da05e']) };
});

export const PALMS = scatter(46, (x, y) => {
  if (biomeAt(x, y).kind !== 'dunes' || !clearOfPlaces(x, y, 90)) return null;
  return { x, y, scale: 0.8 + rand() * 0.6, lean: (rand() - 0.5) * 0.5 };
});

export const ROCKS = scatter(240, (x, y) => {
  const kind = biomeAt(x, y).kind;
  if (insideLake(x, y) || !clearOfPlaces(x, y, 80)) return null;
  if ((kind === 'meadow' || kind === 'field') && rand() < 0.72) return null;
  return { x, y, r: 12 + rand() * 30, shade: pick(['#8d8d84', '#7c7a72', '#9a968c', '#6f6d66']) };
});

export const FLOWERS = scatter(900, (x, y) => {
  const kind = biomeAt(x, y).kind;
  if (insideLake(x, y)) return null;
  if (!['meadow', 'field', 'coast', 'shore', 'forest'].includes(kind)) return null;
  return { x, y, color: pick(['#ffd166', '#ef476f', '#ffffff', '#c77dff', '#ff9e5e']) };
});

export const GRASS_TUFTS = scatter(1100, (x, y) => {
  if (insideLake(x, y) || biomeAt(x, y).kind === 'snow') return null;
  return { x, y, lean: (rand() - 0.5) * 8 };
});

export const REEDS = scatter(130, (x, y) => {
  const dx = (x - 1420) / 470;
  const dy = (y - 880) / 295;
  const ring = dx * dx + dy * dy;
  if (ring < 0.82 || ring > 1.25) return null;
  return { x, y, h: 26 + rand() * 26 };
});

export const WHEAT = scatter(520, (x, y) => {
  if (biomeAt(x, y).kind !== 'field' || !clearOfPlaces(x, y, 110)) return null;
  return { x, y, phase: rand() * Math.PI * 2 };
});

export const VILLAGERS = [
  { name: 'Mara the baker', homeX: 560, homeY: 1500, color: '#c94a6a', phase: 0.4 },
  { name: 'Old Fenwick', homeX: 690, homeY: 1560, color: '#4a6ac9', phase: 2.1 },
  { name: 'Pip the lamplighter', homeX: 620, homeY: 1420, color: '#e0a83c', phase: 4.0 },
  { name: 'Sella of the mill', homeX: 1660, homeY: 1830, color: '#5d9a6a', phase: 1.2 },
  { name: 'Tomas the ferryman', homeX: 1180, homeY: 960, color: '#7a5aa8', phase: 5.3 },
  { name: 'Ines the dune guide', homeX: 2320, homeY: 1760, color: '#2e8f86', phase: 3.3 },
];

export const SHEEP = scatter(26, (x, y) => {
  const kind = biomeAt(x, y).kind;
  if (kind !== 'meadow' && kind !== 'field') return null;
  if (!clearOfPlaces(x, y, 90)) return null;
  return { x, y, phase: rand() * Math.PI * 2 };
});

export function sortByDepth(items) {
  return [...items].sort((a, b) => a.y - b.y);
}
