// World 1, Act 2: Twin Locks. A hub island with a gate that needs two switches:
// a ball switch across the thistles (west) and a slam button behind crates (east).
// Then a cliff you can only get up by super bounce, and a run of moving platforms.
import { line, crateWall } from './util.js';

const H = 4.8;    // hub height
const C = 10.3;   // cliff-top height

export const LEVEL1B = {
  id: 'isles2', world: 1, act: 2, theme: 'meadow', icon: '🌼', color: '#4cc764',
  name: 'Sunny Isles', title: 'Twin Locks', par: 270,
  start: { pos: [0, 0, 5], yaw: Math.PI },
  ball: [0, 0.5, 1.5],
  killY: -24,
  span: 130,

  islands: [
    { x: 0, y: 0, z: 0, r: 7 },                     // A  start
    { x: 0, y: 1.2, z: -10.6, r: 1.8 },             //    stepping islands up to the hub
    { x: 0.6, y: 2.4, z: -15, r: 1.8 },
    { x: -0.4, y: 3.6, z: -19.4, r: 1.8 },
    { x: 0, y: H, z: -29.5, r: 8 },                 // hub
    { x: -24, y: H, z: -29.5, r: 4.5 },             // west isle (ball switch)
    { x: -31.6, y: H + 0.8, z: -29.5, r: 1.5 },     //    secret islet
    { x: 22, y: H, z: -29.5, r: 4.5 },              // east isle (slam button)
    { x: 0, y: H, z: -52, r: 6, column: true, depth: 8, taper: 0.9 }, // bounce yard
    { x: 7.6, y: C + 1.1, z: -69.2, r: 1.5 },       //    secret islet beside the first platform
    { x: 0, y: C, z: -81, r: 3 },                   // rest islet
    { x: 0, y: C, z: -100, r: 7 },                  // portal island
  ],

  boxes: [
    { x: -13.75, y: H, z: -29.5, w: 11.7, d: 4.4, h: 1.2, mat: 'thistle', hurt: true }, // thistle causeway
    { x: 12.8, y: H, z: -29.5, w: 10.4, d: 2.8, h: 0.4, mat: 'wood' },                  // east bridge
    // gatehouse: a walled walkway, so the only way through is the two gates
    { x: 0, y: H, z: -41.8, w: 4, d: 9.2, h: 1, mat: 'flags' },
    { x: -2.3, y: H + 4.6, z: -41.5, w: 0.6, d: 8.6, h: 5.6, mat: 'stoneblock' },
    { x: 2.3, y: H + 4.6, z: -41.5, w: 0.6, d: 8.6, h: 5.6, mat: 'stoneblock' },
    // bounce yard apron and the cliff
    { x: 0, y: H, z: -56.6, w: 11, d: 3.2, h: 5, mat: 'grass' },
    { x: 0, y: C, z: -62.6, w: 11, d: 9.2, h: 12, mat: 'stone' },
  ],

  crates: crateWall({ x: 11.4, y: H, z: -29.5, along: 'z' }),

  switches: [
    { id: 'west', x: -24, y: H, z: -32.2, msg: 'Click! One lock open', sub: 'A bridge rises for the walk back' },
    { id: 'east', type: 'slam', x: 23.6, y: H, z: -29.5, msg: 'Thunk! A lock opens', sub: 'Back to the gate' },
    { id: 'stairs', type: 'slam', x: -2.8, y: C, z: -61.4, msg: 'The stairs rise!', sub: 'Go back down for your ball' },
  ],
  gates: [
    // the two locks
    { trigger: 'west', x: 0, y: H + 4.4, z: -39.6, w: 4, d: 0.25, h: 4.4, mat: 'bars', move: [0, 4.7, 0], time: 1.8 },
    { trigger: 'east', x: 0, y: H + 4.4, z: -42.6, w: 4, d: 0.25, h: 4.4, mat: 'bars', move: [0, 4.7, 0], time: 1.8 },
    // a bridge back from the west isle, so you only ride the thistles once
    { trigger: 'west', x: -14.2, y: H - 9, z: -26.1, w: 14.4, d: 2, h: 0.4, mat: 'wood', move: [0, 9, 0], time: 2.6 },
    // stairs up the cliff, buried until the button on top is pounded
    { trigger: 'stairs', x: 4.2, y: H - 0.05, z: -56.9, w: 2.2, d: 2.2, h: 4.4, mat: 'stoneblock', move: [0, 1.45, 0], time: 1.2 },
    { trigger: 'stairs', x: 2.0, y: H - 0.05, z: -56.9, w: 2.2, d: 2.2, h: 4.4, mat: 'stoneblock', move: [0, 2.85, 0], time: 1.8 },
    { trigger: 'stairs', x: -0.2, y: H - 0.05, z: -56.9, w: 2.2, d: 2.2, h: 4.4, mat: 'stoneblock', move: [0, 4.25, 0], time: 2.4 },
  ],

  movers: [
    // side to side, then one that carries you forward; they line up once per trip
    { x: 0, y: C, z: -69.2, w: 3, d: 3, h: 0.5, axis: [1, 0, 0], amp: 3.2, period: 6.5 },
    { x: 0, y: C, z: -74.4, w: 3, d: 3, h: 0.5, axis: [0, 0, 1], amp: 2.2, period: 6.5, phase: Math.PI / 2 },
    { x: 0, y: C, z: -88.6, w: 3, d: 3, h: 0.5, axis: [0, 0, 1], amp: 2.7, period: 6.5 },
  ],

  trees: [
    [-5, 0, 3.5, 1.1], [5.2, 0, 2, 1.0], [-5.2, 0, -3, 0.9],
    [-5.8, H, -34.8, 1.0], [5.6, H, -24.6, 0.9],
    [-27, H, -31.4, 0.8], [25.2, H, -32, 0.9],
    [4.6, H, -50.6, 0.8],
    [4.4, C, -59.2, 0.8],
    [-4.6, C, -103.2, 1.0], [4.8, C, -102.6, 1.1],
  ],

  garibs: [
    // start
    [-3.5, 0.9, 1], [3.5, 0.9, 1], [-2, 0.9, -3.5], [2, 0.9, -3.5], [0, 0.9, -5.5],
    // stepping islands
    [0, 2.1, -10.6], [0.6, 3.3, -15], [-0.4, 4.5, -19.4],
    // hub
    [0, H + 0.9, -24], [-3.5, H + 0.9, -34.5], [3.5, H + 0.9, -34.5], [-5.6, H + 0.9, -26.2], [5.8, H + 0.9, -32.4],
    // above the thistles (ride the ball through them)
    ...line([-10.5, H + 2.2, -29.5], [-17, H + 2.2, -29.5], 3),
    // west isle and its secret islet
    [-22.4, H + 0.9, -31.6], [-26.6, H + 0.9, -30.2], [-24.6, H + 0.9, -26.4],
    [-31.6, H + 1.7, -29], [-31.6, H + 1.7, -30], [-32.2, H + 1.7, -29.5],
    // east bridge and isle
    [9.4, H + 0.9, -29.5], [15.4, H + 0.9, -29.5],
    [20.6, H + 0.9, -27], [24.4, H + 0.9, -31.6], [20.4, H + 0.9, -32],
    // gatehouse
    ...line([0, H + 0.9, -38.2], [0, H + 0.9, -44.4], 3),
    // bounce yard, the super bounce, and the stairs once they rise
    [3.6, H + 0.9, -53.4], [-3.8, H + 0.9, -53.6], [0, H + 0.9, -49],
    [-2.6, 8.4, -57], [-2.6, 10.9, -57.6],
    [4.2, 7.1, -56.9], [2, 8.5, -56.9], [-0.2, 9.9, -56.9],
    // cliff top
    [-2.6, C + 0.9, -64], [1.6, C + 0.9, -60.4], [0, C + 0.9, -65.8], [4.2, C + 0.9, -62.8],
    // moving platforms and the islet beside them
    [0, C + 1.2, -69.2], [0, C + 1.2, -74.4],
    [7.6, C + 2, -68.7], [7.6, C + 2, -69.7], [8.2, C + 2, -69.2],
    [0, C + 0.9, -81], [0, C + 1.1, -87], [0, C + 1.1, -90.2],
    // portal island
    [-4, C + 0.9, -98.4], [4, C + 0.9, -98.4], [0, C + 0.9, -95.4], [-2.6, C + 0.9, -103],
  ],

  potions: [
    { x: 4.8, y: H, z: -27.2, form: 'bowling' },
    { x: -3.4, y: H, z: -50.2, form: 'rubber' },
    { x: -3.6, y: C, z: -96.8, form: 'crystal' },
  ],

  checkpoints: [
    { x: 3.2, y: H, z: -24.2 },
    { x: 3.4, y: H, z: -49.4 },
    { x: -3.8, y: C, z: -65.2 },
    { x: 1.4, y: C, z: -81.4 },
  ],

  enemies: [
    { a: [-4.5, H, -33.4], b: [4.5, H, -33.4] },
    { a: [-26.8, H, -27.2], b: [-23.4, H, -27] },
    { a: [19.8, H, -26.9], b: [24.4, H, -26.9] },
    { a: [3.6, C, -60.2], b: [3.6, C, -65.6] },
    { a: [-4, C, -99.6], b: [4, C, -99.6] },
    { a: [-3, C, -102.2], b: [3, C, -102.2] },
  ],

  signs: [
    { x: -2.6, y: 0, z: 3.2, text: 'Act 2! These levels are longer and trickier. Hop up the stepping islands with your ball.' },
    { x: -2.8, y: H, z: -24.6, text: 'The gate ahead has <b>two locks</b>. One switch is across the thistles to the west. The other is behind the crates to the east.' },
    { x: -6.2, y: H, z: -32.2, text: 'Thistles! Put the ball down, hop on top of it and ride it across.' },
    { x: -22, y: H, z: -33.2, text: 'A <b>ball switch</b>! Put your ball down on it.' },
    { x: 6.2, y: H, z: -31.8, text: 'Crates block the bridge. A <b>bowling ball</b> smashes right through!' },
    { x: 21.2, y: H, z: -32, text: 'A <b>slam button</b>! Put the ball down, jump, then press {SLAP} in the air to pound it.' },
    { x: -1.4, y: H, z: -54.2, text: 'Too high to climb! Put the <b>rubber</b> ball down by the cliff, then <b>double-jump onto it</b> for a super bounce.' },
    { x: -0.8, y: C, z: -60, text: 'Pound the button to raise the stairs, then go back down for your ball.' },
    { x: 2.4, y: C, z: -66.2, text: 'Moving platforms! Wait until they line up before you cross.' },
    { x: 3.4, y: C, z: -96, text: 'Bring a <b>Crystal Ball</b> through the portal for a medal!' },
  ],

  goal: { x: 0, y: C, z: -103.6 },

  scenery: [
    { x: -44, y: -2, z: -70, r: 8 }, { x: 46, y: 4, z: -60, r: 9 }, { x: -40, y: 10, z: -115, r: 7 },
    { x: 34, y: -6, z: 6, r: 6 }, { x: 28, y: 14, z: -125, r: 8 }, { x: -36, y: 2, z: 0, r: 6 },
  ],
};
