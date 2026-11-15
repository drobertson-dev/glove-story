// World 4, Act 2: The Haunted Tower.
// Crates at the top of a tower need the bowling ball, which is too heavy to jump
// with. So the ball goes up a spiked lift (spikes don't bother it) while Glover
// climbs the ledges. Then spike traps, moving platforms, and a portcullis opened by
// a slam button on a pillar.
import { ring, crateWall } from './util.js';

const tower = (x, y, z, r, depth) => ({ x, y, z, r, mat: 'flags', column: true, depth, taper: 0.9, noDecor: true });
const T = 9;   // tower-top height; everything after it stays up here
const ledge = (x, y, z, w = 2.4, d = 2.2) => ({ x, y, z, w, d, h: 0.5, mat: 'flags' });

export const LEVEL4B = {
  id: 'spooky2', world: 4, act: 2, theme: 'spooky', icon: '🏰', color: '#7b4bd6',
  name: 'Spooky Spires', title: 'Haunted Tower', par: 195,
  start: { pos: [0, 0, 5], yaw: Math.PI },
  ball: [0, 0.5, 1.5],
  killY: -24,
  span: 130,

  islands: [
    { x: 0, y: 0, z: 0, r: 7 },                  // graveyard
    tower(-4.4, T + 2.4, -76.6, 1.3, 3),         // pillar with the slam button
    tower(8.8, T + 6, -78.9, 1.6, 18),           // secret spire
    tower(0, T, -101.6, 7, 12),                  // the keep
  ],

  boxes: [
    { x: 0, y: 0, z: -27.2, w: 14, d: 13, h: 3, mat: 'flags' },     // courtyard
    { x: 0, y: T, z: -39.7, w: 10, d: 12, h: 14, mat: 'flags' },    // the tower
    // ledges up the tower: two on the south face, three round the corner on the west
    ledge(-1.6, 1.7, -32.6), ledge(-4.4, 3.4, -32.6),
    ledge(-6.1, 5.1, -35.4, 2.2, 2.4), ledge(-6.1, 8, -41.8, 2.2, 2.4),
    // doorway at the top (crates fill the gap)
    { x: -3.15, y: T + 4.5, z: -45.1, w: 3.7, d: 1.2, h: 5, mat: 'stoneblock' },
    { x: 3.15, y: T + 4.5, z: -45.1, w: 3.7, d: 1.2, h: 5, mat: 'stoneblock' },
    { x: 0, y: T, z: -48, w: 6, d: 4.6, h: 1, mat: 'flags' },       // landing beyond the door
    { x: 0, y: T, z: -56.3, w: 3, d: 12, h: 0.6, mat: 'flags' },    // spike bridge
    { x: 0, y: T, z: -78, w: 12, d: 13, h: 10, mat: 'flags' },      // battlement
    // portcullis frame
    { x: -3.75, y: T + 4.6, z: -84, w: 4.5, d: 1, h: 5, mat: 'stoneblock' },
    { x: 3.75, y: T + 4.6, z: -84, w: 4.5, d: 1, h: 5, mat: 'stoneblock' },
  ],

  crates: crateWall({ x: 0, y: T, z: -45.1, along: 'x' }),

  movers: [
    // the spiked lift: only the ball can ride it
    { x: 3.4, y: 4.5, z: -32.8, w: 2.2, d: 1.8, h: 0.4, axis: [0, 1, 0], amp: 4.5, period: 10, phase: -Math.PI / 2, mat: 'metal', hurt: true },
    { x: 0, y: T, z: -64.4, w: 3, d: 3, h: 0.5, axis: [1, 0, 0], amp: 3, period: 7, mat: 'flags' },
    { x: 0, y: T, z: -69.4, w: 3, d: 3, h: 0.5, axis: [0, 1, 0], amp: 1.5, period: 5, mat: 'flags' },
  ],

  spikes: [
    { x: 0, y: T + 0.02, z: -53.6, w: 3, d: 2.2, period: 2.6, phase: 0 },
    { x: 0, y: T + 0.02, z: -59, w: 3, d: 2.2, period: 2.6, phase: 0.5 },
    { x: 0, y: T + 0.02, z: -103.4, w: 4.4, d: 1.6, period: 2.4, phase: 0.25 },
  ],

  crumbles: [
    // the bridge from the graveyard
    { x: 0.5, y: 0, z: -8.8, w: 2.4, d: 2.4, h: 0.6, delay: 0.55 },
    { x: -0.5, y: 0, z: -12.2, w: 2.4, d: 2.4, h: 0.6, delay: 0.55 },
    { x: 0.5, y: 0, z: -15.6, w: 2.4, d: 2.4, h: 0.6, delay: 0.55 },
    { x: -0.5, y: 0, z: -19, w: 2.4, d: 2.4, h: 0.6, delay: 0.55 },
    // one loose ledge on the climb
    { x: -6.1, y: 6.8, z: -38.6, w: 2.2, d: 2.4, h: 0.5, delay: 0.7 },
    // the bridge to the keep
    { x: 0, y: T, z: -86.2, w: 2.4, d: 2.4, h: 0.6, delay: 0.55 },
    { x: 0, y: T, z: -89.6, w: 2.4, d: 2.4, h: 0.6, delay: 0.55 },
    { x: 0, y: T, z: -93, w: 2.4, d: 2.4, h: 0.6, delay: 0.55 },
  ],

  switches: [
    { id: 'keep', type: 'slam', x: -4.4, y: T + 2.4, z: -76.6, msg: 'The portcullis rises!', sub: 'On to the keep' },
  ],
  gates: [
    { trigger: 'keep', x: 0, y: T + 4.6, z: -84, w: 3, d: 0.25, h: 4.6, mat: 'bars', move: [0, 4.8, 0], time: 1.8 },
  ],

  pads: [
    // up to the secret spire
    { x: 4.6, y: T, z: -80.4, r: 0.9, apex: 7.5, push: [4.1, 1.5] },
  ],

  fences: [
    { from: [-5.9, -71.7], to: [-5.9, -83.4], y: T },
    { from: [5.9, -71.7], to: [5.9, -78.6], y: T },
  ],

  trees: [
    [-5.5, 0, 4, 1.0], [5.6, 0, 3.4, 1.1], [-5.8, 0, -3, 0.9], [5.6, T, -99, 0.9],
  ],

  props: [
    { type: 'grave', x: -4, y: 0, z: 2.2 },
    { type: 'grave', x: 4.4, y: 0, z: 1.2, rot: -0.2 },
    { type: 'grave', x: 5, y: 0, z: -2.8, tilt: -0.12 },
    { type: 'lantern', x: -2.4, y: 0, z: -6.2 },
    { type: 'lantern', x: 2.4, y: 0, z: -6.2, rot: Math.PI },
    { type: 'lantern', x: -6.2, y: 0, z: -21.6 },
    { type: 'lantern', x: 6.2, y: 0, z: -21.6, rot: Math.PI },
    { type: 'grave', x: 6, y: 0, z: -25, rot: 0.3 },
    { type: 'lantern', x: 1.4, y: 0, z: -32.6, color: 0x9affc8 },
    { type: 'lantern', x: -4.2, y: T, z: -35, color: 0x9affc8 },
    { type: 'lantern', x: 2.6, y: T, z: -49.6, rot: Math.PI, color: 0x9affc8 },
    { type: 'lantern', x: -5, y: T, z: -72.4 },
    { type: 'grave', x: 4.8, y: T, z: -75.2, rot: 0.2 },
    { type: 'lantern', x: -2.4, y: T, z: -95.8, color: 0x9affc8 },
    { type: 'lantern', x: 2.4, y: T, z: -95.8, rot: Math.PI, color: 0x9affc8 },
    { type: 'grave', x: -5, y: T, z: -102.4 },
    { type: 'grave', x: 5.2, y: T, z: -103.6, rot: -0.3 },
  ],

  garibs: [
    // graveyard and the crumbling bridge
    [-3, 0.9, 3], [3, 0.9, 3], [-2, 0.9, -3], [2, 0.9, -3], [0, 0.9, -5.5],
    [0.5, 1, -8.8], [-0.5, 1, -12.2], [0.5, 1, -15.6], [-0.5, 1, -19],
    // courtyard
    [-4, 0.9, -28.6], [4.6, 0.9, -27], [0, 0.9, -24], [0, 0.9, -30.6], [6, 0.9, -30],
    // up the lift shaft (only if you ride the ball up the spikes)
    [3.4, 3.4, -32.8], [3.4, 6.4, -32.8],
    // the ledges
    [-1.6, 2.6, -32.6], [-4.4, 4.3, -32.6], [-6.1, 6, -35.4], [-6.1, 7.7, -38.6], [-6.1, 8.9, -41.8],
    // tower top, landing, spike bridge
    [-3, T + 0.9, -40], [3, T + 0.9, -38], [0, T + 0.9, -42.4],
    [-1.8, T + 0.9, -48],
    [0, T + 0.9, -51.4], [0, T + 0.9, -56.3], [0, T + 0.9, -61.2],
    // moving platforms
    [0, T + 1.2, -64.4], [0, T + 2.4, -69.4],
    // battlement, pillar and spire
    [-3, T + 0.9, -73.6], [2, T + 0.9, -76.6], [-2.6, T + 0.9, -81.8], [4.4, T + 0.9, -77],
    [-4.4, T + 3.8, -76.6],
    ...ring(8.8, T + 6.9, -78.9, 0.6, 4),
    // bridge to the keep, and the keep
    [0, T + 1, -86.2], [0, T + 1, -89.6], [0, T + 1, -93],
    [-4, T + 0.9, -99], [4, T + 0.9, -102], [0, T + 0.9, -97.4], [-3.4, T + 0.9, -105], [3.6, T + 0.9, -105.6],
  ],

  potions: [
    { x: -4.6, y: 0, z: -24.4, form: 'bowling' },
    { x: 2, y: T, z: -48.4, form: 'crystal' },
  ],

  checkpoints: [
    { x: 4.6, y: 0, z: -22.6 },
    { x: -1.2, y: T, z: -38.4 },
    { x: 4.2, y: T, z: -73.4 },
    { x: -3.4, y: T, z: -97 },
  ],

  enemies: [
    { type: 'ghost', home: [-3.5, 0, -3], range: 5.5 },
    { type: 'ghost', home: [0.5, 0, -27], range: 5, speed: 1.7 },
    { type: 'ghost', home: [-8.6, 6, -37], range: 3.4, speed: 1.2 },
    { type: 'ghost', home: [-1, T, -79], range: 5.5 },
    { type: 'ghost', home: [3.4, T, -100], range: 5 },
  ],

  signs: [
    { x: -2.6, y: 0, z: 3.4, text: 'The Haunted Tower! The old bridge <b>crumbles</b>, so keep hopping.' },
    { x: -2.8, y: 0, z: -22.4, text: 'Crates block the door at the top of the tower, so you need the <b>bowling ball</b> up there. But it\'s too heavy to jump with...' },
    { x: 5.6, y: 0, z: -29.6, text: 'This old lift is covered in <b>spikes</b>. Your ball doesn\'t mind! Put the ball on it, then climb the ledges and catch it at the top.' },
    { x: 1.2, y: T, z: -35.4, text: 'Stand at the edge and grab the ball when the lift comes up. Then smash the crates.' },
    { x: -2.2, y: T, z: -49.2, text: 'Back to <b>crystal</b> for the medal. Watch the spike traps!' },
    { x: 1.6, y: T, z: -72.8, text: 'Put the ball down, climb the pillar and <b>pound the button</b> to raise the portcullis. Slams flatten ghosts too!' },
    { x: 3.4, y: T, z: -96.4, text: 'Bring a <b>Crystal Ball</b> through the portal for a medal!' },
  ],

  goal: { x: 0, y: T, z: -105.8 },

  scenery: [
    { type: 'tower', x: -42, y: 0, z: -50, r: 4, h: 44 },
    { type: 'tower', x: 38, y: 0, z: -80, r: 5, h: 54 },
    { type: 'tower', x: -34, y: 0, z: -125, r: 3.5, h: 38 },
    { type: 'tower', x: 28, y: 0, z: -10, r: 3, h: 30 },
    { type: 'tower', x: 16, y: 0, z: -150, r: 6, h: 60 },
  ],
};
