// Test harness, only loaded with ?debug in the URL. Lets you warp around and
// step the simulation by hand from the console: T.warp(...), T.run(seconds).
export function installDebug(getGame, render, getRenderer, loadLevel) {
  // G always points at the current level's game, even after switching levels
  const G = new Proxy({}, {
    get: (_, k) => getGame()[k],
    set: (_, k, v) => { getGame()[k] = v; return true; },
  });
  const T = {
    log: [],
    warp(x, y, z, holding = true, form = 'crystal', yaw = Math.PI) {
      const g = G.g, b = G.b;
      G.input.releaseAll();
      G.state = 'playing';
      for (const id of ['title', 'pause', 'complete', 'gameover']) document.getElementById(id).classList.add('hidden');
      G.hud.show(true);
      g.pos.set(x, y, z); g.vel.set(0, 0, 0); g.yaw = yaw; g.riding = false; g.grounded = true; g.slamming = false;
      G.setForm(form);
      b.state = holding ? 'held' : 'free';
      g.holding = holding;
      b.pos.set(x + Math.sin(yaw) * 1.4, y + 0.5, z + Math.cos(yaw) * 1.4);
      b.vel.set(0, 0, 0);
      G.ballVis.root.visible = true;
      G.cam.snap(g.pos, g.yaw);
    },
    run(sec, each) {
      if (G.state === 'paused') G.state = 'playing';
      const n = Math.round(sec * 60);
      for (let i = 0; i < n; i++) { G.input.update(); G.update(1 / 60); if (each) each(i); }
    },
    render() { render(); },
    level(i) { loadLevel(i); return T.snap(); },
    info() { const renderer = getRenderer(); render(); return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures }; },
    tap(btn) { G.input._down(btn); G.input._up(btn); },
    key(code, on) { if (on) G.input.keys.add(code); else G.input.keys.delete(code); },
    snap() {
      const r = (v) => v.toArray().map((x) => +x.toFixed(2));
      return { g: r(G.g.pos), b: r(G.b.pos), bs: G.b.state, hold: G.g.holding, ride: G.g.riding, state: G.state, form: G.b.form, hearts: G.g.hearts, lives: G.lives, garibs: G.garibCount };
    },
    // record a path: returns positions every `every` frames
    trace(sec, every = 10, fn) {
      const out = [];
      T.run(sec, (i) => { if (fn) fn(i); if (i % every === 0) out.push({ g: G.g.pos.toArray().map((x) => +x.toFixed(1)).join(','), b: G.b.pos.toArray().map((x) => +x.toFixed(1)).join(',') }); });
      return out;
    },
  };
  // ---------------------------------------------------------------- autopilot
  // Scripted runs through each level using only stick + button inputs (camera fixed
  // so stick-up = -Z). They prove every level can be finished the intended way.
  const pilot = () => {
    const out = [];
    const inp = G.input;
    let taps = [];
    const P = {
      out,
      frame(mx = 0, my = 0) {
        inp.update();
        for (const b of taps) inp.pressed[b] = true;
        taps = [];
        inp.held.jump = true; // full-height jumps, as on a phone (keyboard taps are short hops)
        G.cam.yaw = 0; G.cam.manualT = 0;
        inp.move.x = mx; inp.move.y = my;
        G.update(1 / 60);
      },
      tap(b) { taps.push(b); },
      steps(n, mx = 0, my = 0) { for (let i = 0; i < n; i++) P.frame(mx, my); },
      toward(x, z, k = 1) {
        const dx = x - G.g.pos.x, dz = z - G.g.pos.z, d = Math.hypot(dx, dz) || 1;
        return [(dx / d) * k, (-dz / d) * k];
      },
      goTo(x, z, tol = 0.25, maxT = 12) {
        for (let i = 0; i < maxT * 60; i++) {
          const dx = x - G.g.pos.x, dz = z - G.g.pos.z, d = Math.hypot(dx, dz);
          if (d < tol || G.state !== 'playing') return d;
          const k = Math.min(1, d / 0.6);
          P.frame((dx / d) * k, (-dz / d) * k);
        }
        return -1;
      },
      // face a direction without moving much
      face(x, z) { const [mx, my] = P.toward(x, z, 0.3); P.steps(6, mx, my); P.steps(4); },
      // jump toward a point (double jump on the way) and stop once landed near it
      hop(x, z, double = true) {
        P.tap('jump');
        for (let i = 0; i < 150 && G.state === 'playing'; i++) {
          if (double && i === 16) P.tap('jump');
          const d = Math.hypot(x - G.g.pos.x, z - G.g.pos.z);
          const [mx, my] = d > 0.3 ? P.toward(x, z, Math.min(1, d / 0.8)) : [0, 0];
          P.frame(mx, my);
          if (i > 8 && G.g.grounded) break;
        }
        P.steps(15);
      },
      // like hop, but the landing spot can move (a platform): target() -> [x, z]
      hopOn(target, double = true) {
        P.tap('jump');
        for (let i = 0; i < 150 && G.state === 'playing'; i++) {
          if (double && i === 16) P.tap('jump');
          const [x, z] = target();
          const d = Math.hypot(x - G.g.pos.x, z - G.g.pos.z);
          const [mx, my] = d > 0.25 ? P.toward(x, z, Math.min(1, d / 0.8)) : [0, 0];
          P.frame(mx, my);
          if (i > 8 && G.g.grounded) break;
        }
        P.steps(8);
      },
      // stand still on a moving platform (it carries us)
      ride(untilFn, maxF = 1200) { for (let i = 0; i < maxF && !untilFn() && G.state === 'playing'; i++) P.frame(); },
      // ball on the ground just in front: double-jump onto it, then steer to (tx, tz)
      superBounce(tx, tz) {
        P.tap('jump'); P.steps(15); P.tap('jump');
        let bounced = false;
        for (let i = 0; i < 260 && G.state === 'playing'; i++) {
          if (!bounced) {
            const dx = G.b.pos.x - G.g.pos.x, dz = G.b.pos.z - G.g.pos.z, d = Math.hypot(dx, dz);
            const k = Math.min(1, d / 0.5);
            P.frame(d > 0.05 ? (dx / d) * k : 0, d > 0.05 ? (-dz / d) * k : 0);
            if (G.g.vel.y > 15) bounced = true;
            else if (i > 10 && (G.g.grounded || G.g.riding)) break;
          } else {
            const d = Math.hypot(tx - G.g.pos.x, tz - G.g.pos.z);
            const [mx, my] = d > 0.3 ? P.toward(tx, tz, Math.min(1, d / 0.8)) : [0, 0];
            P.frame(mx, my);
            if (G.g.grounded) break;
          }
        }
        P.steps(15);
        return bounced;
      },
      // jump and pound the ground at (x, z); start within a step or two of it
      slamAt(x, z) {
        P.tap('jump');
        for (let i = 0; i < 14; i++) {
          const d = Math.hypot(x - G.g.pos.x, z - G.g.pos.z);
          const [mx, my] = d > 0.15 ? P.toward(x, z, Math.min(1, d / 0.8)) : [0, 0];
          P.frame(mx, my);
        }
        P.tap('slap'); P.steps(50);
      },
      // pound a slam button, trying again if a critter got in the way
      pound(swObj) {
        for (let k = 0; k < 4 && !swObj.pressed && G.state === 'playing'; k++) P.slamAt(swObj.data.x, swObj.data.z);
        return swObj.pressed;
      },
      // jump on a critter's head
      stomp(e) {
        for (let tries = 0; tries < 5 && e.alive && G.state === 'playing'; tries++) {
          P.waitUntil(() => !e.alive || Math.hypot(e.pos.x - G.g.pos.x, e.pos.z - G.g.pos.z) < 3, 500);
          P.tap('jump');
          for (let i = 0; i < 90 && e.alive; i++) {
            const dx = e.pos.x - G.g.pos.x, dz = e.pos.z - G.g.pos.z, d = Math.hypot(dx, dz);
            const k = Math.min(1, d / 0.6);
            P.frame(d > 0.05 ? (dx / d) * k : 0, d > 0.05 ? (-dz / d) * k : 0);
            if (i > 8 && G.g.grounded) break;
          }
          P.steps(12);
        }
        return !e.alive;
      },
      // let a critter come close, then pound the ground (needs empty hands)
      zap(e) {
        const dist = () => Math.hypot(e.pos.x - G.g.pos.x, e.pos.z - G.g.pos.z);
        for (let tries = 0; tries < 6 && e.alive && G.state === 'playing'; tries++) {
          P.waitUntil(() => !e.alive || dist() < 2.3, 500);
          if (!e.alive) break;
          P.tap('jump'); P.steps(9); P.tap('slap'); P.steps(40);
        }
        return !e.alive;
      },
      // put the ball down facing (fx, fz) without moving
      putDown(fx, fz) { P.face(fx, fz); P.steps(8); P.tap('grab'); P.steps(25); },
      // running throw toward (tx, tz) from where we stand
      throwAt(tx, tz) { const [mx, my] = P.toward(tx, tz); P.tap('grab'); P.steps(3, mx, my); },
      // hop on the ball sitting just in front of us (toward fx, fz)
      mount() {
        P.tap('jump');
        for (let i = 0; i < 120 && !G.g.riding && G.state === 'playing'; i++) {
          const dx = G.b.pos.x - G.g.pos.x, dz = G.b.pos.z - G.g.pos.z, d = Math.hypot(dx, dz);
          const k = Math.min(1, d / 0.5);
          P.frame(d > 0.05 ? (dx / d) * k : 0, d > 0.05 ? (-dz / d) * k : 0);
          if (i > 8 && G.g.grounded) break;
        }
        P.steps(20);
        return G.g.riding;
      },
      // steer the ball we're riding toward a point until done() or we fall off
      rideUntil(x, z, done, maxF = 900) {
        for (let i = 0; i < maxF && G.g.riding && !done() && G.state === 'playing'; i++) { const [mx, my] = P.toward(x, z); P.frame(mx, my); }
      },
      // swim to the floating ball and climb on
      swimMount(maxF = 900) {
        P.waitBallStill(240);
        for (let i = 0; i < maxF && !G.g.riding && G.state === 'playing'; i++) { const [mx, my] = P.toward(G.b.pos.x, G.b.pos.z); P.frame(mx, my); }
        P.steps(10);
        return G.g.riding;
      },
      // ride the ball to a point and brake to a stop there
      rideTo(x, z, tol = 0.6, maxF = 1500) {
        for (let i = 0; i < maxF && G.g.riding && G.state === 'playing'; i++) {
          const ex = x - G.b.pos.x, ez = z - G.b.pos.z, d = Math.hypot(ex, ez);
          if (d < tol && Math.hypot(G.b.vel.x, G.b.vel.z) < 0.8) break;
          const want = Math.min(5.5, d * 1.4);
          let sx = ((d > 0.01 ? (ex / d) * want : 0) - G.b.vel.x) / 2.5;
          let sz = ((d > 0.01 ? (ez / d) * want : 0) - G.b.vel.z) / 2.5;
          const m = Math.hypot(sx, sz);
          if (m > 1) { sx /= m; sz /= m; }
          P.frame(sx, -sz);
        }
      },
      spikeSafe(sp) {
        const { period = 2.6, phase = 0, upFrac = 0.42 } = sp.data;
        const u = ((G.simTime / period + phase) % 1 + 1) % 1;
        return u > upFrac + 0.02 && u < 0.6;
      },
      waitBallStill(maxF = 300) {
        for (let i = 0; i < maxF && Math.hypot(G.b.vel.x, G.b.vel.z) > 0.3; i++) P.frame();
      },
      // walk up to the ball from whichever side we're on, face it and pick it up
      fetchBall() {
        if (G.g.holding) return;
        P.waitBallStill();
        const bx = G.b.pos.x, bz = G.b.pos.z;
        const dx = G.g.pos.x - bx, dz = G.g.pos.z - bz, d = Math.hypot(dx, dz) || 1;
        P.goTo(bx + (dx / d) * 1.5, bz + (dz / d) * 1.5, 0.2);
        P.face(bx, bz);
        P.tap('grab'); P.steps(4);
      },
      // put the ball down on a spot: stand so the spot is just in front, then GRAB
      placeBallAt(x, z, fromDz = 1.12) {
        P.goTo(x, z + fromDz, 0.15);
        P.face(x, z - 2);
        P.steps(10);
        P.tap('grab'); P.steps(30);
      },
      waitUntil(fn, maxF = 900) { for (let i = 0; i < maxF && !fn(); i++) P.frame(); },
      where(tag) { out.push(tag + ' ' + JSON.stringify(T.snap())); },
      begin() {
        G.reset(true);
        G.start();
        for (const id of ['title', 'select', 'pause', 'complete', 'gameover']) document.getElementById(id).classList.add('hidden');
        T.log = [];
        P.steps(10);
      },
      result() { return { out, log: T.log.filter((x) => !x.startsWith('step')).join(' '), stats: G.state === 'complete' ? G.stats() : null }; },
    };
    return P;
  };

  const routes = {
    isles(P) {
      P.goTo(0, 2.7); P.steps(5); P.tap('grab'); P.steps(3); P.where('grab');
      P.goTo(0, -24); P.goTo(0, -30); P.goTo(0, -38); P.goTo(0, -47.4); P.where('plateau-edge');
      P.tap('grab'); P.steps(2, 0, 1); P.where('thrown');
      for (let i = 0; i < 200 && G.state === 'playing'; i++) {
        if (i === 8) P.tap('jump');
        if (i === 26) P.tap('jump');
        P.frame(0, 1);
        if (i > 30 && G.g.grounded) break;
      }
      P.steps(40); P.where('landed-F');
      P.fetchBall(); P.where('regrab');
      P.goTo(0, -60.3, 0.3); P.steps(120); P.where('ledge');
      P.fetchBall();
      P.goTo(0, -74.2, 0.2); P.steps(20); P.tap('grab'); P.steps(30); P.where('dropped');
      P.tap('jump'); P.steps(10, 0, 0.7); P.steps(50); P.where('mounted');
      for (let i = 0; i < 400 && G.g.pos.z > -90 && G.state === 'playing'; i++) P.frame(0, 1);
      for (let i = 0; i < 120 && Math.hypot(G.b.vel.x, G.b.vel.z) > 0.5; i++) P.frame();
      P.tap('jump'); P.steps(40, 1, 0); P.steps(30); P.where('off-ride');
      P.fetchBall();
      P.goTo(3.2, -88.6, 0.2); P.steps(30); P.where('potion');
      P.goTo(0, -94, 0.3); P.goTo(0, -103.8, 0.3); P.where('crates');
      const mv = G.world.movers[0];
      P.waitUntil(() => mv.col.pos.z > -106.9 && mv.col.vel.z >= 0);
      P.goTo(0, -107.3, 0.2);
      P.waitUntil(() => mv.col.pos.z < -112.2);
      P.where('mover-far');
      P.goTo(0, -115.5, 0.3); P.where('island-L');
      P.goTo(-3.3, -116.0, 0.2); P.steps(20); P.where('crystal');
      P.goTo(-0.5, -118.6, 0.3);
      const bug = G.bumblers.items[2];
      P.waitUntil(() => !bug.alive || Math.abs(bug.pos.x - G.g.pos.x) > 2.6, 600);
      P.goTo(0, -122.5, 0.3, 4); P.steps(120);
    },
    lagoon(P) {
      P.goTo(0, 2.7); P.steps(5); P.tap('grab'); P.steps(3); P.where('grab');
      P.goTo(0.4, -6.6, 0.2);
      P.hop(0.8, -10); P.hop(-0.8, -13.6); P.hop(0.6, -17.2); P.hop(0.2, -20.5, false); P.where('stones');
      // rubber potion (ball rides on our thumb side, +x when facing -z)
      P.goTo(-4.35, -20.6, 0.2); P.goTo(-4.35, -21.5, 0.15); P.steps(20); P.where('rubber');
      // wait for the crab to be out of the way, then a running throw into the channel
      const crab = G.bumblers.items[0];
      P.goTo(-0.85, -23.4, 0.2);
      P.waitUntil(() => Math.abs(crab.pos.x - G.g.pos.x) > 3.2, 600);
      P.goTo(-0.85, -29.4, 0.2);
      P.tap('grab'); P.steps(3, 0, 1); P.steps(90); P.where('thrown');
      // swim out to it and climb on
      P.waitBallStill(240);
      P.goTo(G.b.pos.x, G.b.pos.z + 0.6, 0.3, 8); P.steps(10); P.where('mounted');
      for (let i = 0; i < 600 && G.g.riding && G.b.pos.z > -42.2; i++) {
        const [mx, my] = P.toward(0, -45);
        P.frame(mx, my);
      }
      P.steps(30); P.where('crossed');
      P.hop(0, -45.5, false); P.where('landed-E');
      P.fetchBall(); P.where('regrab');
      // ball switch raises the bridge (let the crab wander off first)
      const crab2 = G.bumblers.items[1];
      P.waitUntil(() => !crab2.alive || crab2.pos.x > 0.6 && crab2.dir > 0 || crab2.pos.x > 2, 600);
      P.placeBallAt(-3.3, -51); P.steps(160); P.where('switch');
      P.fetchBall();
      P.goTo(0, -49.5); P.goTo(0, -56.2); P.goTo(0, -66.6); P.goTo(0, -69.6);
      const crab3 = G.bumblers.items[2];
      P.waitUntil(() => !crab3.alive || Math.abs(crab3.pos.x) > 2.2, 600);
      P.goTo(0, -73.5); P.where('F');
      P.goTo(0, -76); P.goTo(0, -81.6, 0.2); P.where('dock');
      const raft = G.world.movers[0];
      P.waitUntil(() => raft.col.pos.z > -84.0);
      P.goTo(0, -84.2, 0.2);
      P.waitUntil(() => raft.col.pos.z < -92.4);
      P.where('raft');
      P.goTo(0, -96.5, 0.3);
      P.goTo(-4.4, -97.3, 0.15); P.steps(30); P.where('crystal');
      const crab4 = G.bumblers.items[3];
      P.goTo(-1, -99.4, 0.3);
      P.waitUntil(() => Math.abs(crab4.pos.x - G.g.pos.x) > 3, 600);
      P.goTo(0, -103.6, 0.3, 4); P.steps(120);
    },
  };

  routes.carnival = (P) => {
    P.goTo(0, 2.7); P.steps(5); P.tap('grab'); P.steps(3); P.where('grab');
    P.goTo(0, -6.5); P.goTo(0, -19.5); P.goTo(0, -33.4, 0.25, 15); P.where('belts');
    const m1 = G.bumblers.items[0], m2 = G.bumblers.items[1];
    P.waitUntil(() => Math.abs(m1.pos.x) > 3, 600);
    P.goTo(0, -36.3); P.goTo(1.7, -39); P.goTo(1.8, -43); P.goTo(0.2, -45.6);
    P.waitUntil(() => Math.abs(m2.pos.x) > 3, 600);
    P.goTo(0, -48.5, 0.15); P.where('plaza');
    // board a gondola as it swings through the bottom
    const gons = G.world.movers;
    let gon = null;
    P.face(0, -55);
    P.waitUntil(() => (gon = gons.find((m) => m.col.pos.y < 0 && m.col.pos.x > -0.9 && m.col.pos.x < -0.5 && m.col.vel.x > 0)), 1500);
    for (let i = 0; i < 60 && G.g.pos.z > -50.6; i++) P.frame(0, 1);
    P.steps(10);
    P.where('boarded');
    P.waitUntil(() => gon.col.pos.y > 10 && Math.abs(gon.col.pos.x) < 0.5, 1200);
    P.where('top');
    P.hop(G.g.pos.x, -55.5); P.where('H');
    // bowling potion, then ring the bell
    P.goTo(1.8, -55.4, 0.2); P.goTo(1.8, -56.2, 0.15); P.steps(20); P.where('bowling');
    P.placeBallAt(-2.2, -58.5); P.steps(120); P.where('bell');
    P.fetchBall();
    P.goTo(2.8, -59.5, 0.2); P.goTo(2.8, -62.6, 0.2); P.goTo(1.8, -64.7, 0.15); P.steps(20); P.where('crystal');
    P.goTo(0.3, -65.6, 0.2);
    P.hop(0.7, -68.2); P.hop(-0.7, -71.6); P.hop(0.7, -75); P.hop(-0.7, -78.4); P.hop(0, -82.6); P.where('G');
    const m4 = G.bumblers.items[3];
    P.waitUntil(() => Math.abs(m4.pos.x) > 3, 600);
    P.goTo(0, -89.8, 0.3, 4); P.steps(120);
  };

  routes.spooky = (P) => {
    P.goTo(0, 2.7); P.steps(5); P.tap('grab'); P.steps(3); P.where('grab');
    P.goTo(0, -7); P.goTo(0, -16.5); P.goTo(3, -18); P.goTo(5, -24); P.where('courtyard');
    const lift = G.world.movers[0];
    P.waitUntil(() => lift.col.pos.y + 0.2 < 0.15, 900);
    P.goTo(6.9, -25.8, 0.2, 3);
    P.waitUntil(() => lift.col.pos.y + 0.2 > 6.95, 900);
    P.goTo(6.9, -28.8, 0.2); P.where('walkway');
    // dash past each spike trap when it has just dropped
    const safeToCross = (sp) => {
      const { period = 2.6, phase = 0, upFrac = 0.42 } = sp.data;
      const u = ((G.simTime / period + phase) % 1 + 1) % 1;
      return u > upFrac + 0.02 && u < 0.6;
    };
    const [s1, s2] = G.world.spikes;
    P.goTo(4.8, -29.2, 0.2);
    P.waitUntil(() => safeToCross(s1), 600);
    P.goTo(1.2, -29.2, 0.25);
    P.waitUntil(() => safeToCross(s2), 600);
    P.goTo(-3.4, -29.2, 0.25);
    P.goTo(-5.6, -29.4); P.goTo(-6.5, -33); P.goTo(-6.5, -37); P.where('T1');
    P.hop(-6.5, -39.4); P.hop(-6.5, -42.8); P.hop(-6.5, -46.2); P.hop(-6.5, -49.6); P.hop(-6.4, -53); P.where('T2');
    P.placeBallAt(-3.6, -55.2); P.steps(140); P.where('switch');
    P.fetchBall();
    P.goTo(-6.5, -60.6, 0.25); P.goTo(-6.5, -71.8, 0.3); P.where('keep');
    P.goTo(-9.4, -73.5, 0.3); P.goTo(-9.4, -77.5, 0.3); P.goTo(-7.2, -80.4, 0.3, 4); P.steps(120);
  };

  // ---------------------------------------------------------------- Act 2 routes
  routes.isles2 = (P) => {
    const sw = (id) => G.world.switches.find((x) => x.data.id === id);
    P.goTo(0, 2.7); P.steps(5); P.tap('grab'); P.steps(3);
    P.goTo(0, -6.2, 0.2);
    P.hop(0, -10.6); P.hop(0.6, -15); P.hop(-0.4, -19.4); P.hop(0, -23.4); P.where('hub');
    // west: ride the ball over the thistles to the ball switch
    P.goTo(-6.4, -29.5, 0.15); P.putDown(-20, -29.5);
    P.where('mounted ' + P.mount());
    P.rideTo(-22.4, -29.5);
    P.hop(-24.6, -30.4, false); P.where('west-isle');
    P.fetchBall();
    P.placeBallAt(-24, -32.2); P.steps(170); P.where('west-switch ' + sw('west').pressed);
    P.fetchBall();
    P.goTo(-21.4, -26.3, 0.3); P.goTo(-7.2, -26.1, 0.3); P.where('back-on-hub');
    // east: bowling ball through the crates to the slam button
    P.goTo(3.9, -27.2, 0.15); P.steps(20); P.where('bowling');
    P.goTo(7.8, -29.5, 0.25); P.goTo(18.6, -29.5, 0.3, 20); P.where('crates ' + G.world.crates.filter((c) => c.alive).length);
    P.goTo(19.8, -29.5, 0.2); P.putDown(19.8, -40);
    P.goTo(22.4, -29.5, 0.25); P.where('east-switch ' + P.pound(sw('east')));
    P.fetchBall();
    P.goTo(18.4, -29.5, 0.3); P.goTo(8, -29.5, 0.3, 20);
    const guard = G.bumblers.items[0];
    P.goTo(2, -31.4, 0.3);
    P.waitUntil(() => !guard.alive || guard.pos.x < -2.2, 600);
    P.goTo(0, -36.6, 0.3); P.goTo(0, -47, 0.3, 20); P.where('through-gate');
    // rubber, super bounce up the cliff, pound the button, fetch the ball via the stairs
    P.goTo(-2.5, -50.2, 0.15); P.steps(20);
    P.goTo(-2.6, -55.3, 0.15); P.putDown(-2.6, -70);
    P.where('bounce ' + P.superBounce(-2.8, -59.8));
    P.where('clifftop');
    P.where('stairs ' + P.pound(sw('stairs')));
    P.goTo(-2.6, -58.6, 0.3); P.goTo(-2.6, -55.6, 0.3); P.steps(40);
    P.fetchBall(); P.where('ball-again');
    P.goTo(4.2, -54.6, 0.2);
    P.hop(4.2, -56.9); P.hop(2, -56.9); P.hop(-0.2, -56.9); P.hop(-0.2, -59.6); P.where('up-stairs');
    // moving platforms
    const [m1, m2, m3] = G.world.movers;
    P.goTo(0, -66.6, 0.2);
    P.waitUntil(() => Math.abs(m1.col.pos.x) < 0.5 && m1.col.vel.x > 0 && m2.col.pos.z < -75.5, 900);
    P.hopOn(() => [m1.col.pos.x, -69.2], false);
    P.ride(() => Math.abs(m1.col.pos.x) < 0.9 && m2.col.pos.z > -72.7);
    P.hopOn(() => [0, m2.col.pos.z], false); P.where('m2');
    P.ride(() => m2.col.pos.z < -76.3);
    P.goTo(0, -80.4, 0.3, 4); P.where('rest');
    P.goTo(0, -83.3, 0.2);
    P.waitUntil(() => m3.col.pos.z > -86.2, 900);
    P.hopOn(() => [0, m3.col.pos.z], false);
    P.ride(() => m3.col.pos.z < -91);
    P.goTo(0, -94.6, 0.3, 4); P.where('portal-isle');
    P.goTo(-2.7, -96.8, 0.15); P.steps(20);
    const g1 = G.bumblers.items[4], g2 = G.bumblers.items[5];
    P.goTo(-1.6, -97.6, 0.3);
    P.waitUntil(() => (!g1.alive || Math.abs(g1.pos.x - G.g.pos.x) > 2.6) && (!g2.alive || Math.abs(g2.pos.x) > 1.6 && g2.dir * g2.pos.x > 0), 900);
    P.goTo(0, -102.6, 0.3, 4); P.steps(120);
  };

  routes.lagoon2 = (P) => {
    const sw = (id) => G.world.switches.find((x) => x.data.id === id);
    P.goTo(0, 2.7); P.steps(5); P.tap('grab'); P.steps(3);
    // boardwalk: keep to the edge away from the crabs
    P.goTo(0, -6.6, 0.2); P.goTo(-0.6, -15.8, 0.2); P.goTo(9.2, -15.9, 0.2, 20); P.goTo(9.3, -25, 0.25); P.goTo(9.2, -27.4, 0.3); P.where('cove');
    P.goTo(5.5, -30, 0.15); P.steps(20);
    P.goTo(7.6, -31.6, 0.2); P.putDown(7.6, -20); P.where('left-ball');
    // swim to the button tower
    P.goTo(1.4, -45.4, 0.4, 25); P.goTo(0.9, -47.2, 0.3, 6); P.where('step-rock');
    P.hop(3.4, -49.4); P.where('seagate ' + P.pound(sw('seagate')));
    // back for the ball, throw it in and ride it into the fort
    P.goTo(8, -39.4, 0.4, 25); P.goTo(8, -36.2, 0.3, 8); P.where('back-at-cove');
    P.fetchBall();
    P.goTo(8, -36.8, 0.2); P.throwAt(8, -50); P.steps(90); P.where('thrown');
    P.where('mounted ' + P.swimMount());
    P.rideUntil(8, -70, () => G.b.pos.z < -64.6, 1500); P.where('harbour');
    if (G.g.riding) { P.tap('jump'); P.steps(40, 0, 1); P.steps(20); }
    P.fetchBall(); P.where('courtyard');
    // bowling ball through the crates, then rubber again
    const crab = G.bumblers.items[3];
    P.goTo(4.3, -70.6, 0.15); P.steps(20);
    P.waitUntil(() => !crab.alive || crab.pos.x > 9.4, 600);
    P.goTo(8, -72.4, 0.25); P.goTo(8, -77.6, 0.3, 20); P.where('dock ' + G.world.crates.filter((c) => c.alive).length);
    P.goTo(9.5, -78.6, 0.15); P.steps(20);
    // reef run
    P.goTo(8, -80.2, 0.2); P.throwAt(8, -95); P.steps(90);
    P.where('reef ' + P.swimMount());
    P.rideUntil(6.8, -90, () => G.b.pos.z < -89.5);
    P.rideTo(4.3, -98.2, 0.7);
    P.hop(4, -100.6, false); P.where('islet');
    P.fetchBall();
    P.placeBallAt(4, -102.2); P.steps(170); P.where('inlet ' + sw('inlet').pressed);
    P.fetchBall();
    P.goTo(4, -103.2, 0.2); P.throwAt(4, -115); P.steps(90);
    P.where('to-inlet ' + P.swimMount());
    P.rideTo(4, -128.6, 0.7, 2400); P.where('ramp');
    P.hop(4, -130.6, false);
    P.fetchBall(); P.where('plateau');
    P.goTo(8.1, -130, 0.15); P.steps(20);
    const c1 = G.bumblers.items[6], c2 = G.bumblers.items[7];
    P.goTo(4, -131, 0.3);
    P.waitUntil(() => (!c1.alive || Math.abs(c1.pos.x - 4) > 3.4) && (!c2.alive || c2.pos.x < 2.4 && c2.dir < 0 || c2.pos.x > 6.4), 900);
    P.goTo(4, -137.2, 0.3, 4); P.steps(120);
  };

  routes.carnival2 = (P) => {
    const sw = (id) => G.world.switches.find((x) => x.data.id === id);
    const mice = G.bumblers.items;
    P.goTo(0, 2.7); P.steps(5); P.tap('grab'); P.steps(3);
    // sideways belts: go when both strip mice are out at the ends
    P.goTo(0, -7.6, 0.2);
    P.waitUntil(() => Math.abs(mice[0].pos.x) > 1.6 && mice[0].pause <= 0 && mice[0].dir * mice[0].pos.x > 0, 900);
    P.goTo(0, -12.8, 0.3); P.goTo(0, -17.6, 0.3); P.goTo(0, -23.4, 0.3); P.goTo(0, -25.7, 0.2); P.where('belts');
    // carousel
    const horses = G.world.movers.slice(0, 4);
    let h = null;
    P.waitUntil(() => (h = horses.find((m) => m.col.pos.z > CARZ + 4.6 && m.col.pos.x > 0.5 && m.col.pos.x < 1.3)), 1500);
    P.hopOn(() => [h.col.pos.x, h.col.pos.z], false); P.where('carousel');
    P.ride(() => h.col.pos.z < CARZ - 4.9 && h.col.pos.x > -0.9);
    P.hop(0, -42.2, false); P.where('plaza');
    // out along the belt bridge for the bowling ball, back to ring the bell
    P.goTo(4.8, -43.2, 0.3);
    P.waitUntil(() => mice[1].pos.x < 2.5, 900);
    P.goTo(6.6, -47.4, 0.3); P.goTo(8, -48.6, 0.3); P.goTo(19.8, -48.6, 0.3, 25); P.where('booth');
    P.goTo(23.7, -47.4, 0.15); P.steps(20);
    P.goTo(19.4, -48.6, 0.3); P.goTo(8.2, -48.9, 0.3, 20); P.goTo(2, -50.8, 0.3);
    P.placeBallAt(-3.8, -50.6); P.steps(170); P.where('bell ' + sw('bell').pressed);
    P.fetchBall();
    P.goTo(-1, -53.2, 0.3);
    P.waitUntil(() => mice[2].pos.x > 1.8, 900);
    P.goTo(0, -56.6, 0.3); P.goTo(0, -65.8, 0.3, 20); P.where('wheel-platform');
    P.goTo(1.7, -67, 0.15); P.steps(20);
    // ferris wheel
    const gons = G.world.movers.slice(4);
    let gon = null;
    P.goTo(0, -69.5, 0.15); P.face(0, -80);
    P.waitUntil(() => (gon = gons.find((m) => m.col.pos.y < 0 && m.col.pos.x > -0.9 && m.col.pos.x < -0.5 && m.col.vel.x > 0)), 1500);
    for (let i = 0; i < 60 && G.g.pos.z > -71.6; i++) P.frame(0, 1);
    P.ride(() => gon.col.pos.y > 10.8 && Math.abs(gon.col.pos.x) < 0.5);
    P.hop(G.g.pos.x, -75.6); P.where('high');
    // the prize button (optional, but it proves the slam works up here)
    P.goTo(1.4, -78, 0.2); P.putDown(1.4, -70);
    P.goTo(-2.6, -81.4, 0.25); P.where('prize ' + P.pound(sw('prize')));
    P.fetchBall();
    // sky walk: crumbling tiles, bumper bridge, sky belt
    P.goTo(0.5, -85, 0.2);
    P.hop(0.7, -87.2); P.hop(-0.7, -90.6); P.hop(0.7, -94); P.hop(-0.7, -97.4); P.hop(-1.2, -100.3); P.where('bumpers');
    P.goTo(-1.2, -102.4, 0.2); P.goTo(0.7, -104.4, 0.2); P.goTo(0.7, -105.4, 0.2);
    P.goTo(-1.2, -107.2, 0.2); P.goTo(-1.2, -108.2, 0.2); P.goTo(0.7, -109.8, 0.2); P.goTo(0.3, -111, 0.2); P.where('belt');
    P.goTo(0, -121.6, 0.3, 25); P.where('bigtop');
    P.goTo(0.6, -123.8, 0.3);
    P.waitUntil(() => Math.abs(mice[4].pos.x) > 2.6, 900);
    P.goTo(0, -130, 0.3, 4); P.steps(120);
  };
  const CARZ = -33.6;

  routes.spooky2 = (P) => {
    const sw = (id) => G.world.switches.find((x) => x.data.id === id);
    const ghosts = G.bumblers.items;
    P.goTo(0, 2.7); P.steps(5); P.tap('grab'); P.steps(3);
    P.goTo(0.5, -6.6, 0.2);
    P.hop(0.5, -8.8); P.hop(-0.5, -12.2); P.hop(0.5, -15.6); P.hop(-0.5, -19); P.hop(0, -22); P.where('courtyard');
    // put the ball down and deal with the courtyard ghost
    P.putDown(4, -22); P.goTo(-1, -23.6, 0.3);
    P.where('ghost ' + P.stomp(ghosts[1]));
    P.fetchBall();
    P.goTo(-3.7, -24.4, 0.15); P.steps(20); P.where('bowling');
    // ball onto the spiked lift when it's at the bottom
    const lift = G.world.movers[0];
    P.goTo(3.4, -30.4, 0.15, 20);
    P.waitUntil(() => lift.col.pos.y + 0.2 < 0.25 && lift.col.vel.y <= 0, 900);
    P.goTo(3.4, -31.5, 0.1, 3); P.putDown(3.4, -40); P.where('on-lift');
    // climb the ledges
    P.goTo(-1.6, -30.4, 0.2);
    P.hop(-1.6, -32.6); P.hop(-4.4, -32.6); P.hop(-6.1, -35.4); P.hop(-6.1, -38.6); P.hop(-6.1, -41.8); P.hop(-3.6, -41.6); P.where('tower-top');
    P.goTo(3.4, -34, 0.12);
    P.face(3.4, -30);
    P.waitUntil(() => lift.col.pos.y + 0.2 > 8.2 && Math.abs(G.b.pos.y - 9.5) < 0.9, 900);
    P.tap('grab'); P.steps(6); P.where('caught ' + G.g.holding);
    P.goTo(0, -42.6, 0.3, 20); P.goTo(0, -47.6, 0.3, 20); P.where('crates ' + G.world.crates.filter((c) => c.alive).length);
    P.goTo(1.1, -48.4, 0.15); P.steps(20);
    // spike bridge
    const [s1, s2, s3] = G.world.spikes;
    P.goTo(0, -52, 0.2); P.waitUntil(() => P.spikeSafe(s1), 600); P.goTo(0, -55.4, 0.25);
    P.goTo(0, -57.4, 0.2); P.waitUntil(() => P.spikeSafe(s2), 600); P.goTo(0, -60.8, 0.25); P.goTo(0, -61.9, 0.2); P.where('spikes-done');
    // moving platforms
    const m1 = G.world.movers[1], m2 = G.world.movers[2];
    P.waitUntil(() => Math.abs(m1.col.pos.x) < 0.5 && m1.col.vel.x > 0, 900);
    P.hopOn(() => [m1.col.pos.x, -64.4], false);
    P.ride(() => Math.abs(m1.col.pos.x) < 0.8 && m2.col.pos.y + 0.25 < 9.6);
    P.hopOn(() => [0, -69.4]);
    P.hop(0, -73, true); P.where('battlement');
    // pillar button
    P.putDown(4, -73);
    P.goTo(-4.4, -74.4, 0.2); P.hop(-4.4, -76.6); P.where('keep-gate ' + P.pound(sw('keep')));
    P.goTo(-2.6, -75, 0.3, 4);
    if (ghosts[3].alive) P.where('ghost2 ' + P.stomp(ghosts[3]));
    P.fetchBall();
    P.goTo(0, -82.6, 0.3); P.goTo(0, -84.8, 0.2);
    P.hop(0, -86.2); P.hop(0, -89.6); P.hop(0, -93); P.hop(0, -95.6); P.where('keep');
    // leave the ball at the door, then pound the last ghost when it comes for us
    P.putDown(-3, -95.6);
    P.goTo(0.6, -97.6, 0.3);
    P.where('ghost3 ' + P.zap(ghosts[4]));
    P.fetchBall();
    P.goTo(0, -102, 0.2); P.waitUntil(() => P.spikeSafe(s3), 600);
    P.goTo(0, -105.2, 0.3, 4); P.steps(120);
  };

  // garibs that look hard to reach: nothing solid within a double jump below them
  T.garibCheck = () => {
    const down = G.g.pos.clone().set(0, -1, 0);
    const out = [];
    for (const it of G.garibs.items) {
      const hit = G.physics.raycast(it.base, down, 30);
      const h = hit ? +hit.t.toFixed(1) : null;
      if (h === null || h > 3.3) out.push(it.base.toArray().map((v) => +v.toFixed(1)).join(',') + ' -> ' + (h === null ? 'no ground' : h + ' up'));
    }
    return out;
  };

  T.pilot = pilot;   // for poking at one section from the console
  T.routes = routes;

  T.autoplay = () => {
    const P = pilot();
    const route = routes[G.L.id];
    if (!route) return 'no route for ' + G.L.id;
    P.begin();
    route(P);
    P.where('end');
    return P.result();
  };

  const orig = G.sound.play.bind(G.sound);
  G.sound.play = (n, a) => { T.log.push(n + (a ? ':' + (+a).toFixed(1) : '')); orig(n, a); };
  window.T = T;
  window.G = G;
}
