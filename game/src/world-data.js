// world-data.js — the vale on paper: bounds, biomes, roads, landmarks, quests.
// Everything geographic lives here so rendering and gameplay agree on places.

export const WORLD = { w: 3600, h: 2400 };
export const VIEW = { w: 1280, h: 720 };

// Painted ground regions, drawn back to front as soft overlapping shapes.
export const BIOMES = [
  { name: 'Emberwick Meadows', kind: 'meadow', x: 650, y: 1550, rx: 950, ry: 720, color: '#7fb968' },
  { name: 'Pinewatch Forest', kind: 'forest', x: 820, y: 520, rx: 980, ry: 620, color: '#4d8a57' },
  { name: 'Mirror Lake Basin', kind: 'shore', x: 1420, y: 880, rx: 760, ry: 520, color: '#a8c686' },
  { name: 'Wheatwind Fields', kind: 'field', x: 1720, y: 1820, rx: 820, ry: 560, color: '#c9b458' },
  { name: 'Sunspill Dunes', kind: 'dunes', x: 2480, y: 1720, rx: 900, ry: 640, color: '#e3c07a' },
  { name: 'Cinder Canyon', kind: 'canyon', x: 2980, y: 1080, rx: 760, ry: 620, color: '#c97e52' },
  { name: 'Frostpeak Heights', kind: 'snow', x: 3020, y: 360, rx: 820, ry: 520, color: '#dfe9ec' },
  { name: 'Beacon Coast', kind: 'coast', x: 1900, y: 330, rx: 900, ry: 430, color: '#8fbf7d' },
];

export const LAKE = { x: 1420, y: 880, rx: 430, ry: 255 };
export const BRIDGE = { x: 1180, y: 838, w: 480, h: 84 };
export const RIVER = [
  [1420, 640], [1560, 430], [1720, 300], [1880, 150], [1960, 0],
];

// The Ember Road and its branches: the route the whole game is charted along.
export const ROADS = [
  [[620, 1520], [980, 1580], [1320, 1660], [1660, 1760], [2020, 1740],
   [2320, 1680], [2620, 1420], [2850, 1080], [2960, 720], [3050, 400]],
  [[620, 1520], [860, 1280], [1080, 1060], [1240, 880], [1420, 880],
   [1620, 880], [1760, 680], [1750, 440]],
  [[1080, 1060], [980, 800], [950, 540]],
  [[1660, 1760], [1680, 1400], [1640, 1120], [1620, 880]],
];

// Places worth walking to. `icon` is drawn on the minimap and full map.
export const LANDMARKS = [
  { id: 'village', name: 'Emberwick Village', x: 620, y: 1520, icon: '⌂', hue: '#b5542d' },
  { id: 'tower', name: 'Pinewatch Tower', x: 950, y: 520, icon: '♜', hue: '#5d6d7e' },
  { id: 'lake', name: 'Mirror Lake', x: 1420, y: 880, icon: '≈', hue: '#2e7fa8' },
  { id: 'beacon', name: 'Lantern Beacon', x: 1750, y: 420, icon: '✦', hue: '#d9a441' },
  { id: 'windmill', name: 'Wheatwind Mill', x: 1660, y: 1760, icon: '✿', hue: '#a8792c' },
  { id: 'oasis', name: 'Sunspill Oasis', x: 2320, y: 1680, icon: '☀', hue: '#2e8f86' },
  { id: 'canyon', name: 'Cinder Gate', x: 2850, y: 1080, icon: '⛰', hue: '#9c4a2f' },
  { id: 'shrine', name: 'Frostpeak Shrine', x: 3050, y: 400, icon: '❄', hue: '#7fa8c9' },
];

export const HOUSES = [
  [520, 1430, '#c96f4a'], [700, 1440, '#a85b8f'], [560, 1630, '#5d8a6a'],
  [730, 1620, '#c9a44a'], [620, 1380, '#7a6fc9'], [460, 1540, '#4a7ac9'],
  [800, 1520, '#c94a4a'], [1580, 1850, '#c96f4a'], [1760, 1860, '#5d8a6a'],
];

export const STABLE = { x: 790, y: 1660 };
export const BRAZIER = { x: 620, y: 1500 };
export const SHARDS = [
  { x: 1080, y: 720 }, { x: 1420, y: 1160 }, { x: 1780, y: 760 },
];

// The festival quest chain. Each step points the compass, minimap route
// and the dotted gold trail in the world at its target.
export const QUESTS = [
  {
    title: 'Light the Festival Brazier',
    detail: 'Stand by the Emberwick brazier and press E.',
    target: BRAZIER, action: 'interact', radius: 90,
    done: 'The brazier roars awake. Sparks drift toward Mirror Lake.',
  },
  {
    title: 'Gather 3 Star Shards',
    detail: 'Shards fell around Mirror Lake — walk over them.',
    target: SHARDS[0], action: 'shards', radius: 46,
    done: 'Three shards hum in your satchel, warm as coals.',
  },
  {
    title: 'Ring the Pinewatch Bell',
    detail: 'Follow the forest road north to the tower. Press E.',
    target: { x: 950, y: 545 }, action: 'interact', radius: 100,
    done: 'The bell rolls over the pines. The vale knows you are coming.',
  },
  {
    title: 'Ride to Sunspill Oasis',
    detail: 'Saddle the horse at the stable (E), then ride east. Shift gallops.',
    target: { x: 2320, y: 1680 }, action: 'arrive', radius: 130,
    done: 'Palm shade, cool water, and the canyon road ahead.',
  },
  {
    title: 'Kindle the Frostpeak Shrine',
    detail: 'Cross Cinder Gate, climb to the shrine, press E. Light the vale!',
    target: { x: 3050, y: 425 }, action: 'interact', radius: 105,
    done: 'Every lantern in the vale answers at once.',
  },
];

export function landmarkById(id) {
  return LANDMARKS.find((place) => place.id === id);
}

export function biomeAt(x, y) {
  let best = BIOMES[0];
  let bestScore = Infinity;
  for (const biome of BIOMES) {
    const dx = (x - biome.x) / biome.rx;
    const dy = (y - biome.y) / biome.ry;
    const score = dx * dx + dy * dy;
    if (score < bestScore) { bestScore = score; best = biome; }
  }
  return best;
}

export function insideLake(x, y) {
  const dx = (x - LAKE.x) / (LAKE.rx - 26);
  const dy = (y - LAKE.y) / (LAKE.ry - 26);
  if (dx * dx + dy * dy >= 1) return false;
  const onBridge = x > BRIDGE.x && x < BRIDGE.x + BRIDGE.w
    && y > BRIDGE.y && y < BRIDGE.y + BRIDGE.h;
  return !onBridge;
}

export function distance(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

export function compassWord(angle) {
  const words = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  const index = Math.round(((angle * 180) / Math.PI) / 45);
  return words[((index % 8) + 8) % 8];
}
