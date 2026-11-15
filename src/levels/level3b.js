// World 3, Act 2: The Midway.
// Sideways conveyor belts, a carousel, a bowling-ball fetch along a belt bridge to
// ring the strongman bell, the ferris wheel, then a sky walk of crumbling tiles,
// bumpers and a belt that runs against you.
import { line, ring } from './util.js';

const WHEEL = { x: 0, y: 5.8, z: -71.8, r: 5.8, period: 20 };
const gondola = (phase) => ({
  x: WHEEL.x, y: WHEEL.y, z: WHEEL.z, w: 3, d: 2.4, h: 0.35, mat: 'checker',
  circle: { r: WHEEL.r, period: WHEEL.period, plane: 'xy', phase },
});
const CAR = { x: 0, z: -33.6, r: 5.2, period: 14 };
const horse = (phase) => ({
  x: CAR.x, y: 0, z: CAR.z, w: 2.8, d: 2.8, h: 0.4, mat: 'checker',
  circle: { r: CAR.r, period: CAR.period, plane: 'xz', phase },
});
const S = 11.1;   // sky-walk height
const strip = (z, d, w = 12) => ({ x: 0, y: 0, z, w, d, h: 0.6, mat: 'checker' });

export const LEVEL3B = {
  id: 'carnival2', world: 3, act: 2, theme: 'carnival', icon: '🎪', color: '#e8394f',
  name: 'Carnival Chaos', title: 'The Midway', par: 210,
  start: { pos: [0, 0, 4.6], yaw: Math.PI },
  ball: [0, 0.5, 1.5],
  killY: -22,
  span: 150,

  islands: [
    { x: 0, y: 0, z: 0, r: 6.5, mat: 'checker' },            // A  entrance
    { x: 0, y: 0.8, z: CAR.z, r: 1.6, mat: 'checker', noDecor: true }, // carousel hub
    { x: 0, y: 0, z: -48.6, r: 8, mat: 'checker' },          // D  bell plaza
    { x: 23.4, y: 0, z: -48.6, r: 4.2, mat: 'checker' },     //    prize booth
    { x: 13, y: S, z: -80, r: 2.2, mat: 'checker', noDecor: true },    // prize islet
    { x: 0, y: S, z: -127.6, r: 7, mat: 'checker' },         // G  big top
  ],

  boxes: [
    // safe strips between the sideways belts
    strip(-7.6, 2.6), strip(-12.8, 1.8), strip(-17.6, 1.8), strip(-23.85, 4.7, 6),
    // wheel platform and the high platform
    { x: 0, y: 0, z: -67.6, w: 8, d: 5, h: 1.5, mat: 'checker' },
    { x: 0, y: S, z: -79.5, w: 8, d: 12, h: 1.5, mat: 'checker' },
    // bumper bridge
    { x: 0, y: S, z: -105.2, w: 5.4, d: 12, h: 0.6, mat: 'checker' },
  ],

  conveyors: [
    { x: 0, y: 0, z: -10.4, w: 12, d: 3, h: 0.5, belt: [2.6, 0] },
    { x: 0, y: 0, z: -15.2, w: 12, d: 3, h: 0.5, belt: [-3, 0] },
    { x: 0, y: 0, z: -20, w: 12, d: 3, h: 0.5, belt: [3.4, 0] },
    { x: 13.6, y: 0, z: -48.6, w: 11.4, d: 2.8, h: 0.5, belt: [-2.6, 0] },   // belt bridge back from the booth
    { x: 0, y: S, z: -116, w: 3, d: 9.4, h: 0.5, belt: [0, 2.2] },           // sky belt, against you
  ],

  fenceRings: [
    { x: 0, z: 0, r: 6.5, y: 0, segs: 18, gaps: [Math.PI], gapWidth: 0.3 },
    { x: 0, z: -48.6, r: 8, y: 0, segs: 20, gaps: [0, Math.PI, Math.PI / 2], gapWidth: 0.25 },
    { x: 23.4, z: -48.6, r: 4.2, y: 0, segs: 14, gaps: [-Math.PI / 2], gapWidth: 0.5 },
    { x: 0, z: -127.6, r: 7, y: S, segs: 18, gaps: [0], gapWidth: 0.3 },
  ],
  fences: [
    { from: [-3.9, -65.3], to: [-3.9, -69.9], y: 0 },
    { from: [3.9, -65.3], to: [3.9, -69.9], y: 0 },
    { from: [-3.9, -73.7], to: [-3.9, -85.3], y: S },
    { from: [3.9, -73.7], to: [3.9, -78.8], y: S },
    { from: [3.9, -81.2], to: [3.9, -85.3], y: S },
    { from: [-2.6, -99.3], to: [-2.6, -111.1], y: S },
    { from: [2.6, -99.3], to: [2.6, -111.1], y: S },
  ],

  bumpers: [
    { x: -3, y: 0, z: -44.8 }, { x: 2.6, y: 0, z: -45 }, { x: -0.4, y: 0, z: -48.8 }, { x: 3.6, y: 0, z: -52.4 },
    // on the sky bridge: keep to the other side of each one
    { x: 1.3, y: S, z: -101.6 }, { x: -1.3, y: S, z: -104.4 }, { x: 1.3, y: S, z: -107.2 }, { x: -1.3, y: S, z: -109.8 },
  ],

  movers: [
    horse(0), horse(Math.PI / 2), horse(Math.PI), horse(Math.PI * 1.5),
    gondola(0), gondola(Math.PI / 2), gondola(Math.PI), gondola(Math.PI * 1.5),
  ],
  wheels: [WHEEL],

  switches: [
    { id: 'bell', heavy: true, x: -3.8, y: 0, z: -50.6, msg: 'DING DING DING!', sub: 'The bridge rises' },
    { id: 'prize', type: 'slam', x: -2.6, y: S, z: -82.6, msg: 'You win a prize!', sub: 'A bridge to the east' },
  ],
  gates: [
    { trigger: 'bell', x: 0, y: -6, z: -60.8, w: 3.2, d: 8.6, h: 0.5, mat: 'stripes', move: [0, 6, 0], time: 2.4 },
    { trigger: 'prize', x: 7.5, y: S - 7, z: -80, w: 7, d: 2, h: 0.4, mat: 'stripes', move: [0, 7, 0], time: 2 },
  ],

  crumbles: [
    { x: 0.7, y: S, z: -87.2, w: 2.4, d: 2.4, h: 0.6, mat: 'checker', delay: 0.6 },
    { x: -0.7, y: S, z: -90.6, w: 2.4, d: 2.4, h: 0.6, mat: 'checker', delay: 0.6 },
    { x: 0.7, y: S, z: -94, w: 2.4, d: 2.4, h: 0.6, mat: 'checker', delay: 0.6 },
    { x: -0.7, y: S, z: -97.4, w: 2.4, d: 2.4, h: 0.6, mat: 'checker', delay: 0.6 },
  ],

  trees: [
    [-4.6, 0, -2.4, 1.0], [4.8, 0, -1.6, 0.9],
    [-6, 0, -51.6, 0.9], [5.6, 0, -43, 1.0],
    [25.8, 0, -46, 0.8],
    [-5, S, -125, 1.0], [5.2, S, -124.4, 0.9],
  ],

  props: [
    { type: 'tent', x: -4.2, y: 0, z: 2.8, s: 0.55 },
    { type: 'balloons', x: 4.4, y: 0, z: 2.4 },
    { type: 'balloons', x: 0, y: 0.8, z: CAR.z, c: 1 },
    { type: 'tent', x: 25.6, y: 0, z: -50.8, s: 0.5 },
    { type: 'balloons', x: 21.4, y: 0, z: -51.4, c: 2 },
    { type: 'balloons', x: 2.8, y: S, z: -75, c: 3 },
    { type: 'balloons', x: 13, y: S, z: -80, c: 1 },
    { type: 'tent', x: -5, y: S, z: -131.6, s: 0.75 },
    { type: 'tent', x: 5.2, y: S, z: -130.6, s: 0.7 },
    { type: 'tent', x: -14, y: 2, z: -70, s: 1.5, noCollide: true },
    { type: 'tent', x: 16, y: -3, z: -22, s: 1.6, noCollide: true },
    { type: 'tent', x: -15, y: 5, z: -110, s: 1.4, noCollide: true },
  ],

  garibs: [
    // entrance
    [-3, 0.9, -1], [3, 0.9, -1], [0, 0.9, -4], [-2.4, 0.9, 3], [2.4, 0.9, 3],
    // sideways belts
    [-2, 0.9, -10.4], [2, 0.9, -10.4], [-2, 0.9, -15.2], [2, 0.9, -15.2], [-2, 0.9, -20], [2, 0.9, -20], [0, 0.9, -24],
    // carousel: ride all the way round for these
    ...ring(CAR.x, 1, CAR.z, CAR.r, 6, Math.PI / 6),
    [-0.5, 1.8, CAR.z], [0.5, 1.8, CAR.z],
    // bell plaza
    [-5, 0.9, -46.8], [5.4, 0.9, -46.4], [0, 0.9, -44.6], [-1.6, 0.9, -52.6], [0, 0.9, -55.4],
    // belt bridge and prize booth
    ...line([10.5, 0.9, -48.6], [16.7, 0.9, -48.6], 3),
    [22, 0.9, -46.2], [22.2, 0.9, -51], [25, 0.9, -48.4],
    // the bridge the bell raises, and the wheel
    ...line([0, 0.9, -58.5], [0, 0.9, -63.5], 3),
    [-2.4, 0.9, -68.6],
    [4.1, 2.6, -71.8], [5.8, 6.8, -71.8], [4.1, 10.9, -71.8],
    // high platform and the prize
    [2.4, S + 0.9, -76.4], [0, S + 0.9, -84], [-2.6, S + 0.9, -79.4],
    [6, S + 0.9, -80], [9, S + 0.9, -80], ...ring(13, S + 0.9, -80, 1.2, 4),
    // sky walk
    [0.7, S + 1, -87.2], [-0.7, S + 1, -90.6], [0.7, S + 1, -94], [-0.7, S + 1, -97.4],
    [-1.4, S + 0.9, -101.6], [1.4, S + 0.9, -104.4], [-1.4, S + 0.9, -107.2], [1.4, S + 0.9, -109.8],
    ...line([0, S + 0.9, -113.5], [0, S + 0.9, -118.5], 3),
    // big top
    [-4, S + 0.9, -125.6], [4, S + 0.9, -125.6], [0, S + 0.9, -124], [-3, S + 0.9, -131],
  ],

  potions: [
    { x: 24.6, y: 0, z: -47.4, form: 'bowling' },
    { x: 2.6, y: 0, z: -67, form: 'crystal' },
  ],

  checkpoints: [
    { x: -5.4, y: 0, z: -45.6 },
    { x: -2.6, y: 0, z: -66.6 },
    { x: -2.8, y: S, z: -75.6 },
    { x: 3.2, y: S, z: -123.4 },
  ],

  enemies: [
    { skin: 'mouse', a: [-4.5, 0, -12.8], b: [4.5, 0, -12.8], speed: 2 },   // the middle strip is a safe place to rest
    { skin: 'mouse', a: [-5.8, 0, -46.8], b: [5.8, 0, -46.8], speed: 1.8 },
    { skin: 'mouse', a: [-2, 0, -54.6], b: [4, 0, -54.6], speed: 1.6 },
    { skin: 'mouse', a: [-3, S, -84.2], b: [3, S, -84.2], speed: 1.6 },
    { skin: 'mouse', a: [-4, S, -127.4], b: [4, S, -127.4], speed: 1.8 },
  ],

  signs: [
    { x: -2.4, y: 0, z: -4.4, text: 'The Midway! These belts run <b>sideways</b>. Cross quickly, and don\'t let them carry you off the edge.' },
    { x: -2.2, y: 0, z: -22.6, text: 'Hop on the <b>carousel</b> and ride it round to the far side.' },
    { x: -2.2, y: 0, z: -42.4, text: 'The bridge is out! Ring the <b>strongman bell</b> to raise it. You\'ll need something heavy: try the prize booth to the east.' },
    { x: 22.6, y: 0, z: -45.6, text: 'A <b>bowling ball</b>! Ride the belt back and drop it on the bell.' },
    { x: -2.4, y: 0, z: -69, text: 'Change back to <b>crystal</b>, then ride the wheel to the top.' },
    { x: 0.4, y: S, z: -82.4, text: 'A <b>slam button</b>: put the ball down, jump, then {SLAP} in the air. This one wins a prize!' },
    { x: 2.6, y: S, z: -84.4, text: 'Crumbling tiles, then <b>bumpers</b>. Keep to the side away from each bumper!' },
    { x: -3.2, y: S, z: -123.6, text: 'Bring a <b>Crystal Ball</b> through the portal for a medal!' },
  ],

  goal: { x: 0, y: S, z: -131.2 },

  scenery: [
    { x: -44, y: -2, z: -40, r: 7 }, { x: 48, y: 4, z: -90, r: 8 }, { x: -46, y: 8, z: -130, r: 7 },
    { x: 34, y: -6, z: 8, r: 6 }, { x: 30, y: 12, z: -150, r: 7 },
  ],
};
