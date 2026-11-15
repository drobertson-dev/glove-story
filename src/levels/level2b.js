// World 2, Act 2: The Sea Fort. Water at y=0.
// A walled fort whose sea gate only opens from a button you must swim to (the ball
// can't come), crates behind it that need a bowling ball (which sinks), then a
// float through the reef to a second gate opened by a ball switch on a tiny islet.
import { line, crateWall } from './util.js';

const W = 0, FLOOR = -7;
const isl = (x, y, z, r, extra = {}) => ({ x, y, z, r, column: true, depth: y - FLOOR - 0.5, taper: 0.95, ...extra });
const wall = (x, z, w, d) => ({ x, y: 4.6, z, w, d, h: 12, mat: 'flags' });

export const LEVEL2B = {
  id: 'lagoon2', world: 2, act: 2, theme: 'lagoon', icon: '🏝️', color: '#2fb8d8',
  name: 'Splash Lagoon', title: 'The Sea Fort', par: 200,
  start: { pos: [0, 0.6, 5], yaw: Math.PI },
  ball: [0, 1.1, 1.5],
  killY: -30,
  span: 160,
  water: { y: W, floor: FLOOR },

  islands: [
    isl(0, 0.6, 0, 7),                       // A  start beach
    isl(8, 0.6, -31.5, 6),                   // C  the cove
    isl(0.9, 0.5, -47.4, 1.3, { noDecor: true }), // step rock
    isl(3.4, 2.2, -49.4, 1.7, { noDecor: true }), // button tower
    isl(12.6, 0.4, -90.5, 2, { noDecor: true }),  // sandbars in the reef
    isl(1.4, 0.4, -95.5, 2, { noDecor: true }),
    isl(4, 0.5, -101.5, 2.4, { noDecor: true }),  // switch islet
    isl(-9, 0.5, -40, 1.5, { noDecor: true }),    // secret rocks
    isl(20, 0.5, -84, 1.5, { noDecor: true }),
  ],

  boxes: [
    // boardwalk from the beach to the cove
    { x: 0, y: 0.6, z: -11, w: 2.4, d: 8.4, h: 0.4, mat: 'wood' },
    { x: 4, y: 0.6, z: -17, w: 11.6, d: 3.6, h: 0.4, mat: 'wood', noPosts: true },
    { x: 8, y: 0.6, z: -22.3, w: 3.6, d: 7, h: 0.4, mat: 'wood', noPosts: true },
    // the fort: four walls round a little harbour and a courtyard
    wall(2.5, -53.2, 7, 2.4), wall(13.5, -53.2, 7, 2.4),       // south, either side of the sea gate
    wall(0.2, -64, 2.4, 19.2), wall(15.8, -64, 2.4, 19.2),     // west and east
    wall(2.85, -74.8, 7.7, 2.4), wall(13.15, -74.8, 7.7, 2.4), // north, either side of the door
    { x: 8, y: 0.6, z: -70.5, w: 13.2, d: 11, h: 8, mat: 'grass' },  // courtyard (runs under the north door)
    { x: 8, y: 0.6, z: -78.4, w: 7, d: 4.8, h: 0.4, mat: 'wood', noPosts: true }, // north dock
    // lighthouse rock: two arms round an inlet, with the plateau behind
    { x: -2.5, y: 3, z: -119.25, w: 7, d: 14.5, h: 10.5, mat: 'grass' },
    { x: 10.5, y: 3, z: -119.25, w: 7, d: 14.5, h: 10.5, mat: 'grass' },
    { x: 4, y: 3, z: -133.75, w: 20, d: 14.5, h: 10.5, mat: 'grass' },
  ],

  ramps: [
    { from: [8, -1.2, -60], to: [8, 0.6, -65], w: 13.2, mat: 'grass' },   // harbour beach
    { from: [4, -1.2, -114], to: [4, 3, -126.5], w: 6, mat: 'grass' },    // inlet beach
  ],

  crates: crateWall({ x: 8, y: 0.6, z: -74.8, along: 'x' }),

  switches: [
    { id: 'seagate', type: 'slam', x: 3.4, y: 2.2, z: -49.4, msg: 'The sea gate sinks!', sub: 'Now float the ball into the fort' },
    { id: 'inlet', x: 4, y: 0.5, z: -102.2, msg: 'The lighthouse gate opens!', sub: 'Float on in' },
  ],
  gates: [
    { trigger: 'seagate', x: 8, y: 4.6, z: -53.2, w: 4, d: 0.3, h: 6.2, mat: 'bars', move: [0, -6.6, 0], time: 2.4 },
    { trigger: 'inlet', x: 4, y: 3.4, z: -112.6, w: 6, d: 0.3, h: 5.2, mat: 'bars', move: [0, -5.6, 0], time: 2.4 },
  ],

  trees: [
    [-5, 0.6, 2.5, 1.0], [5, 0.6, -2, 0.9],
    [12, 0.6, -30, 1.0], [4.6, 0.6, -34.6, 0.9],
    [2.6, 0.6, -72.2, 0.8], [13.4, 0.6, -66.4, 0.8],
    [-3.6, 3, -129, 1.0], [-2, 3, -138.6, 1.1], [12.4, 3, -131.4, 0.9],
  ],

  props: [
    { type: 'umbrella', x: -3.6, y: 0.6, z: 3 },
    { type: 'umbrella', x: 11.6, y: 0.6, z: -34, rot: 1 },
    { type: 'rock', x: 4.8, y: 0.6, z: 2, s: 0.7 },
    // rocks to steer around in the reef
    { type: 'rock', x: 10.2, y: -0.5, z: -85.5, s: 1.5 },
    { type: 'rock', x: 3.6, y: -0.5, z: -89.5, s: 1.3 },
    { type: 'rock', x: 10, y: -0.5, z: -96.5, s: 1.6 },
    { type: 'lighthouse', x: 11, y: 3, z: -137.4 },
    { type: 'coral', x: -5, y: FLOOR, z: -20, color: 0xff6f9a },
    { type: 'coral', x: 14, y: FLOOR, z: -42, color: 0xffb03a },
    { type: 'coral', x: 6, y: FLOOR, z: -57, color: 0xb77cff },
    { type: 'coral', x: -2, y: FLOOR, z: -86, color: 0xff6f9a },
    { type: 'coral', x: 15, y: FLOOR, z: -102, color: 0xffb03a },
    { type: 'rock', x: 16, y: FLOOR, z: -45, s: 1.4 },
  ],

  garibs: [
    // beach and boardwalk
    [-3.5, 1.5, 1], [3.5, 1.5, 1], [-2, 1.5, -3.5], [2, 1.5, -3.5], [0, 1.5, -5.5],
    [0, 1.5, -9.5], [0, 1.5, -12.5], [3, 1.5, -18.2], [6.5, 1.5, -18.2], [9.2, 1.5, -21], [9.2, 1.5, -24],
    // cove
    [5, 1.5, -28], [11, 1.5, -32], [8, 1.5, -36],
    // the swim to the button tower
    [5.6, 0.6, -40], [3.4, 0.6, -43.4], [0.9, 1.4, -47.4], [3.4, 3.6, -49.4],
    // floating in through the sea gate
    [8, 0.6, -44], [8, 0.6, -48], [8, 0.6, -53.2], [8, 0.6, -57.5],
    // courtyard and dock
    [3, 1.5, -66.4], [13, 1.5, -70.4], [8, 1.5, -69], [11.6, 1.5, -72.4], [8, 1.5, -78.2],
    // the reef: a safe line between the rocks
    [8, 0.6, -82.5], [6.8, 0.6, -85], [6.6, 0.6, -87.5], [7.4, 0.6, -90], [6.6, 0.6, -92.5], [5.6, 0.6, -95], [5.4, 0.6, -97.4],
    [12.6, 1.3, -90.5], [1.4, 1.3, -95.5],
    // switch islet and the inlet
    [2.6, 1.4, -101.2], [5.6, 1.4, -102.6], [4, 0.6, -106.5], [4, 0.6, -110],
    [4, 2, -121], [4, 3.4, -125],
    // lighthouse rock: plateau and the two arms
    [-2, 3.9, -130], [9, 3.9, -134.5], [0, 3.9, -136], [7.6, 3.9, -128.6],
    ...line([-2.5, 3.9, -114.5], [-2.5, 3.9, -123], 3),
    ...line([10.5, 3.9, -114.5], [10.5, 3.9, -123], 3),
    // secret rocks (swim out)
    [-9, 1.4, -39.6], [-9, 1.4, -40.6], [20, 1.4, -83.6], [20, 1.4, -84.6],
  ],

  potions: [
    { x: 4.6, y: 0.6, z: -30, form: 'rubber' },
    { x: 3.4, y: 0.6, z: -70.6, form: 'bowling' },
    { x: 10.4, y: 0.6, z: -78.6, form: 'rubber' },
    { x: 9, y: 3, z: -130, form: 'crystal' },
  ],

  checkpoints: [
    { x: 10.8, y: 0.6, z: -28.2 },
    { x: 13.2, y: 0.6, z: -71.6 },
    { x: 6.2, y: 3, z: -128.4 },
  ],

  enemies: [
    { skin: 'crab', a: [1, 0.6, -17], b: [6, 0.6, -17] },
    { skin: 'crab', a: [8, 0.6, -20], b: [8, 0.6, -24.6] },
    { skin: 'crab', a: [5, 0.6, -34.6], b: [10.6, 0.6, -34.6] },
    { skin: 'crab', a: [5.2, 0.6, -68.2], b: [12.8, 0.6, -68.2] },
    { skin: 'crab', a: [11.6, 0.4, -90.5], b: [13.6, 0.4, -90.5] },
    { skin: 'crab', a: [0.4, 0.4, -95.5], b: [2.4, 0.4, -95.5] },
    { skin: 'crab', a: [-3, 3, -133], b: [10, 3, -133] },
    { skin: 'crab', a: [1, 3, -137.4], b: [7, 3, -137.4] },
  ],

  signs: [
    { x: -2.6, y: 0.6, z: 3.4, text: 'Careful on the boardwalk: if the ball falls in the sea, it <b>sinks</b>! Crabs pinch, so stomp them or go round.' },
    { x: 6, y: 0.6, z: -27.2, text: 'The sea fort\'s gate is shut. Leave the ball here, <b>swim</b> over and climb the little tower beside the gate. There is a button on top!' },
    { x: 10.6, y: 0.6, z: -36, text: 'Gate open? Make the ball <b>rubber</b>, throw it in, climb on and paddle into the fort.' },
    { x: 5.4, y: 0.6, z: -72.6, text: 'Crates block the door. A <b>bowling ball</b> smashes them, but it sinks, so change back before the water!' },
    { x: 5.4, y: 0.6, z: -79.6, text: 'Reef run! Float north on a <b>rubber</b> ball. The garibs mark a safe line between the rocks.' },
    { x: 5.6, y: 0.5, z: -100.4, text: 'Hop off, grab the ball from the shore and put it on the <b>switch</b>.' },
    { x: 1.4, y: 3, z: -128.2, text: 'Bring a <b>Crystal Ball</b> through the portal for a medal!' },
  ],

  goal: { x: 4, y: 3, z: -138.4 },

  scenery: [
    { x: -50, y: 0.6, z: -50, r: 8 }, { x: 56, y: 0.6, z: -90, r: 10 }, { x: -44, y: 0.6, z: -130, r: 7 },
    { x: 38, y: 0.6, z: 0, r: 6 }, { x: 20, y: 0.6, z: -185, r: 9 },
  ],
};
