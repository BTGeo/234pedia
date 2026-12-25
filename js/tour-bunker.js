/* The bunker of the Biafran government in Umuahia, on an evening in October 1968. No plan and no photo of it was found, so it is built after the words of visitors.
   What is known and what is a guess stands in data/tour-bunker.json. One unit is one metre. The garden lies at height 0, the floor of the rooms 8.2 metres below it.
   The house stands at z = -45, the way in at z = -14, the passage runs along z to the rooms at z = 0. */
(function () {
  'use strict';
  const N = window.Nigeriana; N.scenes = N.scenes || {};

  N.scenes.bunker = function (K) {
    const { T3, scene, rnd, level, between, mix, clamp } = K, TAU = Math.PI * 2;
    const DEEP = -8.2, STEPS = 43, RISE = -DEEP / STEPS, TREAD = 0.28, Y1 = -14 * RISE, Y2 = -28 * RISE;
    const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
    const out = [], deep = [];                                                 /* what is seen only from the garden, and only from below */

    /* ================= the spaces under the ground ================= */
    const room = (n, x0, z0, x1, z1, y, h, o) => Object.assign({ n, x0, z0, x1, z1, low: () => y, high: () => y + h }, o);
    /** a flight of stairs from z on; way 1 falls towards +z. Its ceiling falls with it */
    const flight = function (n, x0, x1, z, y, count, way, roof) {
      const low = q => y - clamp((q - z) * way / TREAD, 0, count) * RISE, end = z + way * count * TREAD;
      return { n, x0, x1, z0: Math.min(z, end), z1: Math.max(z, end), low, high: q => Math.min(roof === undefined ? 9 : roof, low(q) + 2.15), step: { z, y, count, way } };
    };
    const SP = [
      room('gate', -2.95, -14.46, -2.25, -14.3, 0, 1.85), room('hut', -3.1, -14.3, -2.1, -13.2, 0, 1.95), flight('a', -3.1, -2.1, -13.2, 0, 14, 1, 1.95), room('turn1', -3.1, -9.28, -0.8, -8.18, Y1, 2.15),
      flight('b', -1.8, -0.8, -9.28, Y1, 14, -1), room('turn2', -1.8, -14.3, 0.5, -13.2, Y2, 2.15), flight('c', -0.5, 0.5, -13.2, Y2, 15, 1),
      room('passage', -0.45, -9, 0.45, 0, DEEP, 2.1), room('cross', -5, 0, 6.5, 1, DEEP, 2.2),
      room('west', -5.95, 0.03, -5, 0.97, DEEP, 8.45, { open: true }), room('east', 6.5, 0.03, 7.45, 0.97, DEEP, 8.45, { open: true }),
      room('meeting', -1.6, 1.15, 1.6, 4.6, DEEP, 2.45), room('living', -5, 1.15, -1.75, 4.6, DEEP, 2.45), room('third', 1.75, 1.15, 5, 4.6, DEEP, 2.45), room('cell', 5.15, 1.15, 6.45, 3.4, DEEP, 2.2),
      room('kitchen', -5, -2.1, -2.6, -0.15, DEEP, 2.35), room('bath', -2.45, -2.1, -0.65, -0.15, DEEP, 2.35), room('store', 0.65, -2.1, 2.6, -0.15, DEEP, 2.35),
      room('d1', -0.42, 1, 0.42, 1.15, DEEP, 2), room('d2', -3.75, 1, -2.95, 1.15, DEEP, 2), room('d3', 3, 1, 3.8, 1.15, DEEP, 2), room('d4', 5.45, 1, 6.12, 1.15, DEEP, 1.85),
      room('d5', -4.2, -0.15, -3.42, 0, DEEP, 2), room('d6', -2.6, -1.3, -2.45, -0.5, DEEP, 2), room('d7', 1.2, -0.15, 1.98, 0, DEEP, 2)
    ];
    const by = n => SP.find(s => s.n === n), find = (x, z) => { for (const s of SP) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) return s; return null; };
    const hollow = (x, y, z, e) => { for (const s of SP) if (x > s.x0 - e && x < s.x1 + e && z > s.z0 - e && z < s.z1 + e && y > s.low(z) - e && y < s.high(z) + e) return true; return false; };

    /* ---------- the lamps. Their light is worked out once and written into the walls ---------- */
    const WARM = [1, 0.8, 0.55], PALE = [1, 0.9, 0.74], SKY = [0.36, 0.48, 0.9];
    const lamp = (n, x, y, z, k, c, o) => Object.assign({ s: by(n), x, y, z, k, c: c || WARM, far: 8.5 }, o);
    const LAMPS = [
      lamp('hut', -2.6, 1.62, -14.05, 0.6), lamp('turn1', -1.95, Y1 + 1.98, -8.5, 1.35), lamp('turn2', -0.65, Y2 + 1.98, -13.95, 1.1),
      lamp('passage', 0, DEEP + 1.97, -7.3, 0.7), lamp('passage', 0, DEEP + 1.97, -2.3, 0.62), lamp('cross', -4.55, DEEP + 2.05, 0.5, 0.55), lamp('cross', 4.4, DEEP + 2.05, 0.5, 0.62),
      lamp('meeting', 0, DEEP + 1.93, 3, 3.5, WARM, { shade: 1 }), lamp('living', -4.62, DEEP + 1.52, 4.2, 1.5, WARM), lamp('living', -2.3, DEEP + 2.2, 2.2, 0.8, WARM),
      lamp('third', 2.28, DEEP + 1.16, 3.52, 0.62, WARM, { shade: 1 }), lamp('third', 3.6, DEEP + 2.22, 2.9, 0.95, WARM), lamp('kitchen', -3.6, DEEP + 2.12, -1, 1.15, PALE), lamp('bath', -1.7, DEEP + 2.12, -1.1, 0.8, PALE), lamp('store', 1.55, DEEP + 2.12, -0.95, 0.95, PALE), lamp('cell', 5.8, DEEP + 2.02, 2.35, 0.26, WARM),
      lamp('west', -5.47, 0.1, 0.5, 6, SKY, { far: 9.5 }), lamp('east', 6.97, 0.1, 0.5, 6, SKY, { far: 9.5 }), lamp('gate', -2.6, 1.2, -15.1, 0.7, SKY, { far: 5 })
    ];
    SP.forEach(s => { const area = (s.x1 - s.x0 + s.z1 - s.z0) * 2.2; s.fill = [0.012, 0.012, 0.014]; LAMPS.forEach(l => { if (l.s === s && l.c !== SKY) for (let i = 0; i < 3; i++) s.fill[i] += l.k * l.c[i] * 0.5 / area; }); if (s.step) s.fill = [0.078, 0.068, 0.054]; });
    const clearTo = function (x, y, z, l) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, n = Math.ceil(Math.hypot(dx, dy, dz) / 0.13); for (let k = 1; k < n; k++) if (!hollow(x + dx * k / n, y + dy * k / n, z + dz * k / n, 0.006)) return false; return true; };
    /** how much light falls on a point of a surface */
    function lit(x, y, z, nx, ny, nz, s) {
      s = s || find(x + nx * 0.04, z + nz * 0.04) || find(x, z); const f = s ? s.fill : [0.02, 0.02, 0.02], e = [f[0], f[1], f[2]], px = x + nx * 0.05, py = y + ny * 0.05, pz = z + nz * 0.05;
      for (const l of LAMPS) {
        const dx = l.x - px, dy = l.y - py, dz = l.z - pz, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.far * l.far) continue;
        const d = Math.sqrt(d2) || 0.01, face = clamp((nx * dx + ny * dy + nz * dz) / d * 0.88 + 0.12, 0, 1); let k = l.k * face / (Math.pow(d2, 0.86) + 0.3); if (k < 0.0015) continue;
        if (l.shade) k *= 0.07 + 0.93 * smooth(0.2, 0.5, dy / d); if (l.c === SKY) k *= 0.25 + 0.75 * smooth(0, 0.7, dy / d); if (l.s !== s && !clearTo(px, py, pz, l)) continue;
        for (let i = 0; i < 3; i++) e[i] += k * l.c[i];
      }
      return e.map(v => 1 - Math.exp(-v * 1.25));
    }

    /* ---------- walls, floors and ceilings of bare concrete ---------- */
    const concrete = K.picture(512, 512, function (g, w, h) {
      const boards = 11, tall = h / boards, tone = Array.from({ length: boards }, () => between(-5, 5)), wrap = (x, y, a, b, n) => { const u = x / w, q = K.cloudy(x / a, y / b, n), r = K.cloudy((x + w) / a, y / b, n); return mix(r, q, smooth(0, 0.2, u)); };
      K.dots(g, w, h, function (x, y) {
        const b = Math.floor(y / tall), v = y / tall - b, cloud = (wrap(x, y, 58, 66, 4) - 0.5) * 62 * smooth(0, 0.14, Math.min(y, h - y) / h + 0.05), run = (wrap(x, y, 9, 210, 2) - 0.5) * 20, seam = v < 0.035 ? 9 : v < 0.075 ? -15 : 0, sand = (rnd() - 0.5) * 15 + (K.noise(x / 2.3, y / 2.3) - 0.5) * 10;
        const c = 206 + tone[b] + cloud + run + seam + sand; return [c, c * 0.99, c * 0.96];
      });
      for (let i = 0; i < 150; i++) { g.fillStyle = 'rgba(52,48,44,' + between(0.15, 0.5) + ')'; g.beginPath(); g.arc(rnd() * w, rnd() * h, between(0.4, 1.3), 0, TAU); g.fill(); }
      for (let i = 0; i < 9; i++) { const x = rnd() * (w - 60), y = rnd() * (h - 40), s = between(26, 58); g.fillStyle = i % 2 ? 'rgba(236,232,222,.12)' : 'rgba(70,66,60,.1)'; g.fillRect(x, y, s, s * between(0.4, 0.8)); }
      for (let i = 0; i < 4; i++) { let x = rnd() * w, y = rnd() * h * 0.5; g.strokeStyle = 'rgba(48,44,40,.42)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += between(-9, 9); y += between(5, 17); g.lineTo(x, y); } g.stroke(); }
    }, { repeat: true });
    const screed = K.picture(512, 512, function (g, w, h) {
      K.dots(g, w, h, function (x, y) { const u = smooth(0, 0.16, x / w), v = smooth(0, 0.16, y / h), n = (a, k) => mix(mix(K.cloudy((x + w) / a, (y + h) / a, k), K.cloudy(x / a, (y + h) / a, k), u), mix(K.cloudy((x + w) / a, y / a, k), K.cloudy(x / a, y / a, k), u), v), c = 206 + (n(74, 4) - 0.5) * 78 + (rnd() - 0.5) * 17; return [c, c * 0.975, c * 0.93]; });
      for (let i = 0; i < 6; i++) { let x = rnd() * w, y = rnd() * h; g.strokeStyle = 'rgba(40,34,30,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { x += between(3, 19); y += between(-10, 10); g.lineTo(x, y); } g.stroke(); }
    }, { repeat: true });
    const wallStuff = new T3.MeshBasicMaterial({ map: concrete, vertexColors: true, side: T3.DoubleSide, fog: false }), floorStuff = new T3.MeshBasicMaterial({ map: screed, vertexColors: true, side: T3.DoubleSide, fog: false }), thingStuff = new T3.MeshBasicMaterial({ vertexColors: true, fog: false, side: T3.DoubleSide });
    const FINE = level > 1 ? 0.19 : level ? 0.26 : 0.42, WALL = [0.58, 0.57, 0.545], FLOOR = [0.42, 0.395, 0.36], TOP = [0.5, 0.49, 0.47], SHADE = [], LIST = { wall: { P: [], M: [], U: [], C: [], I: [] }, floor: { P: [], M: [], U: [], C: [], I: [] } };
    const near = d => 1 - 0.46 * Math.exp(-Math.max(0, d) / 0.15);             /* corners are darker */
    function sheet(a, b, f, n, s, tint, shade) {
      const { P, M, U, C, I } = tint === FLOOR ? LIST.floor : LIST.wall, nu = Math.max(1, Math.ceil(a / FINE)), nv = Math.max(1, Math.ceil(b / FINE)), o = P.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv), l = lit(q[0], q[1], q[2], n[0], n[1], n[2], s), d = shade(q); P.push(q[0], q[1], q[2]); M.push(n[0], n[1], n[2]); U.push(q[3] / 2.4, q[4] / 2.4); for (let k = 0; k < 3; k++) C.push(l[k] * d * tint[k]); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = o + j * (nu + 1) + i; I.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1); }
    }
    /** one of the four walls of a space, with holes where the next space begins */
    function wall(s, side) {
      const flat = side < 2, c = [s.z0, s.z1, s.x0, s.x1][side], a0 = flat ? s.x0 : s.z0, a1 = flat ? s.x1 : s.z1, n = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]][side], lo = a => s.low(flat ? c : a) - (s.step ? RISE : 0), hi = a => s.high(flat ? c : a);
      const holes = SP.filter(t => t !== s && Math.abs([t.z1, t.z0, t.x1, t.x0][side] - c) < 0.011).map(t => { const p = Math.max(a0, flat ? t.x0 : t.z0), q = Math.min(a1, flat ? t.x1 : t.z1); return [p, q, t.high(flat ? c : (p + q) / 2)]; }).filter(h => h[1] - h[0] > 0.02).sort((p, q) => p[0] - q[0]);
      const piece = function (p, q, from) {
        if (q - p < 0.006) return; const low = from === undefined ? lo : () => from, tall = Math.max(hi(p) - low(p), hi(q) - low(q)); if (tall < 0.02) return;
        sheet(q - p, tall, (u, v) => { const a = mix(p, q, u), y = mix(low(a), hi(a), v); return flat ? [a, y, c, a + c, y] : [c, y, a, a + c * 1.7, y]; }, n, s, WALL, v => { const a = flat ? v[0] : v[2]; return near(v[1] - s.low(flat ? c : a)) * near(hi(a) - v[1]) * near(a - a0) * near(a1 - a) * (0.9 + 0.1 * smooth(0, 0.5, v[1] - s.low(flat ? c : a))); });
      };
      let at = a0; holes.forEach(h => { piece(at, h[0]); if (h[2] < hi((h[0] + h[1]) / 2) - 0.02) piece(h[0], h[1], h[2]); at = Math.max(at, h[1]); }); piece(at, a1);
    }
    const hem = (s, x, z) => near(x - s.x0) * near(s.x1 - x) * near(z - s.z0) * near(s.z1 - z);
    /** soft shade under and beside the furniture */
    const under = (x, z) => { let k = 1; for (const r of SHADE) { const d = Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3])); if (d < 0.6) k *= 1 - r[4] * Math.exp(-d * d / 0.045); } return k; };
    function floors(s) {
      const w = s.x1 - s.x0, d = s.z1 - s.z0, door = /^d|gate/.test(s.n), dim = (x, z) => (door ? 1 : hem(s, x, z));
      if (s.step) {
        const t = s.step; for (let k = 0; k < t.count; k++) { const za = t.z + t.way * k * TREAD, zb = za + t.way * TREAD, y = t.y - k * RISE; sheet(w, RISE, (u, v) => { const x = mix(s.x0, s.x1, u), h = y - RISE * (1 - v); return [x, h, za, x, h]; }, [0, 0, t.way], s, FLOOR, q => near(q[0] - s.x0) * near(s.x1 - q[0]) * 0.92); sheet(w, TREAD, (u, v) => { const x = mix(s.x0, s.x1, u), z = mix(za, zb, v); return [x, y - RISE, z, x, z]; }, [0, 1, 0], s, FLOOR, q => near(q[0] - s.x0) * near(s.x1 - q[0]) * mix(0.62, 1.12, Math.abs(q[2] - za) / TREAD)); }
      } else sheet(w, d, (u, v) => { const x = mix(s.x0, s.x1, u), z = mix(s.z0, s.z1, v); return [x, s.low(z), z, x, z * 0.98]; }, [0, 1, 0], s, FLOOR, q => dim(q[0], q[2]) * (s.low(0) === DEEP ? under(q[0], q[2]) : 1));
      if (!s.open) sheet(w, d, (u, v) => { const x = mix(s.x0, s.x1, u), z = mix(s.z0, s.z1, v); return [x, s.high(z), z, z, x]; }, [0, -1, 0], s, TOP, q => dim(q[0], q[2]));
    }

    /* ================= the things in the rooms ================= */
    const F = K.heap(), BLOCK = [], G = K.heap();                              /* G: what shines by itself */
    const b = (w, h, d, x, y, z, c, turn) => F.box(w, h, d, x, DEEP + y, z, c, turn), t = (r, h, x, y, z, c, turn, r2, n) => F.tube(r, h, x, DEEP + y, z, c, turn, r2, n), o = (r, x, y, z, c, size) => F.ball(r, x, DEEP + y, z, c, size);
    /** a thing that stands on the floor: it is in the way, and it throws a soft shade */
    const stand = (x, z, w, d, dark) => { BLOCK.push([x - w / 2 - 0.2, z - d / 2 - 0.2, x + w / 2 + 0.2, z + d / 2 + 0.2]); SHADE.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, dark === undefined ? 0.6 : dark]); };
    const WOOD = '#85684e', DARK = '#5a4533', CLOTH = '#77705a', STEEL = '#6b7066', WHITE = '#efeadb', INK = '#24211e', PAPER = '#f2ead2';
    const table = (x, z, w, d, h, c) => { b(w, 0.05, d, x, h, z, c || WOOD); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(k => b(0.06, h, 0.06, x + k[0] * (w / 2 - 0.06), h / 2, z + k[1] * (d / 2 - 0.06), DARK)); b(w - 0.1, 0.08, 0.02, x, h - 0.06, z - d / 2 + 0.05, DARK).box(w - 0.1, 0.08, 0.02, x, DEEP + h - 0.06, z + d / 2 - 0.05, DARK); stand(x, z, w, d); };
    const seat = (function () { const H = K.heap(); H.box(0.42, 0.05, 0.42, 0, 0.45, 0, WOOD); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(k => H.box(0.04, k[1] < 0 ? 0.92 : 0.45, 0.04, k[0] * 0.18, k[1] < 0 ? 0.46 : 0.225, k[1] * 0.18, DARK)); H.box(0.38, 0.16, 0.03, 0, 0.8, -0.18, WOOD).box(0.38, 0.06, 0.03, 0, 0.6, -0.18, WOOD); return H.geo(); })();
    const chair = (x, z, turn) => { F.put(seat, '#ffffff', x, DEEP, z, [0, turn, 0]); stand(x, z, 0.4, 0.4, 0.5); };
    const soft = (function () { const H = K.heap(); H.box(1, 0.24, 0.72, 0, 0.27, 0.04, CLOTH).box(1, 0.52, 0.18, 0, 0.6, -0.3, CLOTH, [-0.12, 0, 0]).box(0.96, 0.12, 0.6, 0, 0.44, 0.08, '#89816a'); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(k => H.box(0.05, 0.16, 0.05, k[0] * 0.42, 0.08, k[1] * 0.28, DARK)); return H.geo(); })();
    const couch = (x, z, w, turn) => { F.put(soft, '#ffffff', x, DEEP, z, [0, turn, 0], [w, 1, 1]); const cs = Math.cos(turn), sn = Math.sin(turn); [-1, 1].forEach(k => b(0.12, 0.34, 0.74, x + k * (w / 2 + 0.04) * cs, 0.47, z - k * (w / 2 + 0.04) * sn, DARK, [0, turn, 0])); const a = Math.abs(cs) > 0.5; stand(x, z, a ? w + 0.2 : 0.8, a ? 0.8 : w + 0.2); };
    const bulb = function (l, cage) { const top = l.s.high(l.z); F.tube(0.006, Math.max(0.02, top - l.y - 0.07), l.x, (top + l.y + 0.07) / 2, l.z, INK, null, undefined, 5).tube(0.02, 0.07, l.x, l.y + 0.06, l.z, INK, null, undefined, 8); G.ball(0.034, l.x, l.y, l.z, '#fff0cf', [1, 1.25, 1]); if (cage) F.tube(0.1, 0.02, l.x, l.y + 0.075, l.z, '#cfccc0', null, 0.05, 16); };

    /* the meeting room: a long table under one lamp */
    const mt = { x: 0, z: 3.02 }; table(mt.x, mt.z, 0.95, 1.9, 0.75, '#75573f'); b(0.8, 0.012, 1.72, mt.x, 0.782, mt.z, '#44614d');
    [[-0.82, 2.5, Math.PI / 2], [-0.82, 3.4, Math.PI / 2], [0.82, 2.5, -Math.PI / 2], [0.82, 3.4, -Math.PI / 2]].forEach(c => chair(c[0], c[1], c[2]));
    [[-0.24, 2.45, 0.2], [-0.2, 2.66, -0.3], [0.22, 2.5, 0.1], [0.2, 3.35, -0.15], [-0.24, 3.42, 0.35], [0.05, 3.7, 0.7], [0.02, 2.98, -0.1]].forEach((p, i) => b(0.21, 0.004 + i * 0.0006, 0.29, p[0], 0.792 + i * 0.0008, p[1], i % 3 ? PAPER : '#dfe3d8', [0, p[2], 0]));
    b(0.42, 0.003, 0.32, 0.02, 0.8, 3.04, '#d8cfa6', [0, 0.12, 0]); [[-0.12, 2.24], [0.3, 2.86], [-0.32, 3.12], [0.32, 3.62]].forEach(p => { t(0.032, 0.1, p[0], 0.838, p[1], '#c9d4cf', null, 0.036, 8); t(0.028, 0.05, p[0], 0.815, p[1], '#a86a2c', null, undefined, 8); }); t(0.07, 0.02, 0.1, 0.8, 3.25, '#83878a', null, 0.08, 12);
    b(0.2, 0.08, 0.16, -0.05, 0.83, 3.88, INK).box(0.24, 0.035, 0.05, -0.05, DEEP + 0.9, 3.88, INK).ball(0.03, -0.17, DEEP + 0.9, 3.88, INK).ball(0.03, 0.07, DEEP + 0.9, 3.88, INK);
    const ml = LAMPS.find(l => l.s.n === 'meeting'); bulb(ml); F.tube(0.27, 0.17, ml.x, ml.y + 0.09, ml.z, '#2f4a3b', null, 0.05, 20); G.tube(0.245, 0.004, ml.x, ml.y + 0.03, ml.z, '#c79a55', null, undefined, 20);

    /* the living room */
    couch(-3.35, 4.1, 1.7, Math.PI); couch(-4.5, 1.9, 0.72, Math.PI / 2); table(-3.35, 3.05, 0.9, 0.5, 0.42, '#75573f'); b(0.2, 0.012, 0.27, -3.5, 0.455, 3.02, PAPER, [0, 0.3, 0]).box(0.3, 0.02, 0.22, -3.1, DEEP + 0.455, 3.08, '#7a2f27', [0, -0.2, 0]); t(0.07, 0.02, -3.3, 0.455, 3.16, '#83878a', null, 0.08, 12);
    b(2.3, 0.012, 1.7, -3.35, 0.008, 3, '#6b4238').box(2.06, 0.014, 1.46, -3.35, DEEP + 0.009, 3, '#a08a62').box(1.94, 0.016, 1.34, -3.35, DEEP + 0.01, 3, '#6b4238');
    const rz = 3.12; b(0.42, 0.72, 0.8, -4.74, 0.36, rz, WOOD); [-0.19, 0.19].forEach(z => b(0.02, 0.58, 0.35, -4.52, 0.36, rz + z, DARK).box(0.02, 0.03, 0.03, -4.505, DEEP + 0.42, rz + z * 0.35, '#c9b27a')); stand(-4.74, rz, 0.42, 0.8);
    b(0.22, 0.33, 0.56, -4.74, 0.89, rz, '#6d4527').box(0.012, 0.22, 0.3, -4.626, DEEP + 0.91, rz - 0.1, '#cbb27c').box(0.014, 0.018, 0.5, -4.625, DEEP + 0.765, rz, '#c9b27a'); for (let k = 0; k < 5; k++) b(0.014, 0.006, 0.28, -4.622, 0.83 + k * 0.04, rz - 0.1, '#a58c58'); [0.12, 0.21].forEach(z => t(0.022, 0.03, -4.62, 0.83, rz + z, '#e2d3ab', [0, 0, Math.PI / 2], undefined, 12)); G.box(0.012, 0.07, 0.15, -4.624, DEEP + 0.96, rz + 0.165, '#ffbe5c'); t(0.004, 0.6, -4.8, 1.33, rz - 0.2, STEEL, [0.25, 0, 0.1], undefined, 5);
    const sl = LAMPS.find(l => l.s.n === 'living'); t(0.13, 0.03, sl.x, 0.015, sl.z, DARK, null, undefined, 14).tube(0.014, 1.4, sl.x, DEEP + 0.72, sl.z, '#a58a4a', null, undefined, 8); stand(sl.x, sl.z, 0.26, 0.26, 0.4); G.tube(0.2, 0.24, sl.x, sl.y, sl.z, '#f0bf74', null, 0.12, 18);
    table(-2.15, 2.5, 0.62, 0.95, 0.74); chair(-2.15, 1.75, 0); chair(-2.15, 3.25, Math.PI); [[-2.15, 2.24], [-2.15, 2.76]].forEach(p => t(0.11, 0.015, p[0], 0.775, p[1], WHITE, null, 0.12, 16)); t(0.035, 0.08, -2.32, 0.81, 2.5, '#5d7f9a', null, 0.04, 10); bulb(LAMPS.filter(l => l.s.n === 'living')[1]);

    /* the third room: a desk with a typewriter, a folded bed, the safe */
    table(2.75, 3.6, 1.25, 0.62, 0.74); b(0.36, 0.09, 0.32, 2.85, 0.82, 3.68, '#33403a').box(0.34, 0.07, 0.13, 2.85, DEEP + 0.88, 3.58, '#33403a', [0.3, 0, 0]).box(0.26, 0.05, 0.12, 2.85, DEEP + 0.85, 3.82, '#d9d3c0', [-0.18, 0, 0]).box(0.21, 0.2, 0.004, 2.85, DEEP + 1.0, 3.56, PAPER, [0.12, 0, 0]); t(0.022, 0.4, 2.85, 0.92, 3.57, INK, [0, 0, Math.PI / 2], undefined, 10);
    b(0.22, 0.05, 0.3, 3.2, 0.79, 3.52, PAPER).box(0.22, 0.03, 0.3, 3.21, DEEP + 0.83, 3.53, '#d9c48f', [0, 0.15, 0]); const dl = LAMPS.find(l => l.s.n === 'third'); t(0.07, 0.02, dl.x, 0.775, 3.75, '#4b5a4e', null, undefined, 14).tube(0.009, 0.42, dl.x, DEEP + 0.97, 3.68, '#4b5a4e', [-0.35, 0, 0], undefined, 6).tube(0.11, 0.11, dl.x, dl.y + 0.05, dl.z, '#4b5a4e', null, 0.04, 16); G.ball(0.032, dl.x, dl.y, dl.z, '#fff0cf'); bulb(LAMPS.filter(l => l.s.n === 'third')[1]);
    b(0.44, 1.32, 0.6, 2.0, 0.66, 4.28, '#66705f').box(0.012, 0.012, 0.6, 2.0, DEEP + 0.66, 4.28, INK); [0.24, 0.66, 1.08].forEach(y => b(0.4, 0.38, 0.012, 2.0, y, 3.975, '#76816e').box(0.12, 0.02, 0.02, 2.0, DEEP + y + 0.08, 3.965, '#c8c4b4')); stand(2.0, 4.28, 0.44, 0.6);
    chair(2.75, 4.16, Math.PI);
    [0, 0.86].forEach(z => { [0, 0.09].forEach(x => b(0.035, 1.18, 0.04, 4.83 - x + 0.02, 0.6, 3.5 + z, DARK, [0, 0, -0.1])); }); b(0.05, 0.94, 0.8, 4.84, 0.6, 3.93, '#7d8062', [0, 0, -0.1]).box(0.05, 0.94, 0.8, 4.745, DEEP + 0.59, 3.93, '#8a8d6c', [0, 0, -0.1]); t(0.1, 0.78, 4.72, 1.2, 3.93, '#9aa08a', [Math.PI / 2, 0, 0], undefined, 14); [3.68, 4.18].forEach(z => t(0.106, 0.03, 4.72, 1.2, z, DARK, [Math.PI / 2, 0, 0], undefined, 14)); stand(4.8, 3.93, 0.26, 0.95, 0.45);
    const vault = { x: 4.25, y: 1.22, z: 4.6 }; b(0.72, 0.72, 0.05, vault.x, vault.y, vault.z - 0.01, '#3f4a45').box(0.56, 0.56, 0.05, vault.x, DEEP + vault.y, vault.z - 0.035, '#5f6c64'); [-0.2, 0.2].forEach(y => t(0.02, 0.1, vault.x + 0.29, vault.y + y, vault.z - 0.05, '#2c332f', null, undefined, 8)); t(0.075, 0.02, vault.x - 0.06, vault.y, vault.z - 0.075, '#c9c2a8', [Math.PI / 2, 0, 0], undefined, 18); for (let k = 0; k < 3; k++) b(0.2, 0.016, 0.016, vault.x - 0.06, vault.y, vault.z - 0.09, '#d8d2ba', [0, 0, k * Math.PI / 3]); t(0.018, 0.02, vault.x + 0.14, vault.y - 0.02, vault.z - 0.065, INK, [Math.PI / 2, 0, 0], undefined, 10);
    /* air conditioners in the wall to the cell: the front in the third room, the back in the cell */
    b(0.1, 0.42, 0.66, 4.96, 1.78, 2.75, '#cfc7ae'); for (let k = 0; k < 7; k++) b(0.012, 0.022, 0.56, 4.905, 1.64 + k * 0.045, 2.75, '#8c8570'); b(0.16, 0.42, 0.66, 5.2, 1.72, 2.6, '#8f8b7a'); for (let k = 0; k < 9; k++) b(0.012, 0.36, 0.02, 5.285, 1.72, 2.34 + k * 0.065, '#4a473d');

    /* the cell */
    b(1.1, 0.05, 0.36, 5.8, 0.45, 3.2, WOOD); [-0.48, 0.48].forEach(x => b(0.06, 0.44, 0.3, 5.8 + x, 0.22, 3.2, DARK)); stand(5.8, 3.2, 1.1, 0.36); t(0.13, 0.26, 6.2, 0.13, 2.75, '#7f8684', null, 0.16, 14); stand(6.2, 2.75, 0.3, 0.3, 0.4);
    for (let k = 0; k < 6; k++) t(0.012, 1.78, 6.13, 0.92, 1.22 + k * 0.115, '#3a3f3c', null, undefined, 6); [0.1, 0.92, 1.76].forEach(y => b(0.03, 0.05, 0.64, 6.13, y, 1.51, '#3a3f3c')); BLOCK.push([6.0, 1.1, 6.4, 1.95]);

    /* kitchen and bath */
    b(2.0, 0.06, 0.55, -3.92, 0.86, -1.82, '#a49a88').box(2.0, 0.82, 0.03, -3.92, DEEP + 0.42, -1.56, '#7a6a4c'); [-4.6, -3.95, -3.3].forEach(x => b(0.5, 0.62, 0.02, x, 0.42, -1.54, '#8f7c58').box(0.02, 0.08, 0.02, x + 0.18, DEEP + 0.5, -1.52, INK)); stand(-3.92, -1.82, 2.0, 0.55, 0.5);
    b(0.5, 0.11, 0.34, -3.3, 0.945, -1.82, '#4d6a61'); [-0.12, 0.12].forEach(x => { t(0.075, 0.035, -3.3 + x, 1.01, -1.82, INK, null, undefined, 14); G.tube(0.055, 0.01, -3.3 + x, DEEP + 1.034, -1.82, '#6fa8ff', null, undefined, 14); t(0.016, 0.02, -3.3 + x, 0.95, -1.645, '#c8c4b4', [Math.PI / 2, 0, 0], undefined, 8); });
    t(0.115, 0.13, -3.42, 1.115, -1.82, '#a9aea9', null, 0.12, 18).tube(0.124, 0.012, -3.42, DEEP + 1.185, -1.82, '#c4c8c3', null, undefined, 18).ball(0.016, -3.42, DEEP + 1.2, -1.82, INK); b(0.05, 0.02, 0.02, -3.56, 1.15, -1.82, INK).box(0.05, 0.02, 0.02, -3.28, DEEP + 1.15, -1.82, INK);
    b(0.5, 0.02, 0.38, -4.5, 0.895, -1.82, '#d7d8d0').box(0.42, 0.012, 0.3, -4.5, DEEP + 0.908, -1.82, '#8f938d'); t(0.013, 0.2, -4.5, 1.0, -2.02, '#b9bcb6', null, undefined, 8).tube(0.013, 0.13, -4.5, DEEP + 1.1, -1.96, '#b9bcb6', [Math.PI / 2, 0, 0], undefined, 8); b(0.3, 0.02, 0.22, -3.92, 0.9, -1.8, '#b79a6d', [0, 0.2, 0]).box(0.2, 0.012, 0.025, -3.92, DEEP + 0.916, -1.8, '#c9ccc6', [0, 0.5, 0]);
    b(1.9, 0.03, 0.22, -3.92, 1.5, -1.98, WOOD); for (let k = 0; k < 5; k++) t(0.1, 0.015, -4.7 + k * 0.05, 1.535 + k * 0.016, -1.96, k % 2 ? WHITE : '#dfe6e6', null, 0.11, 16); [-4.2, -4.05, -3.9].forEach((x, i) => t(0.04, 0.09, x, 1.56, -1.96, ['#4d7391', WHITE, '#b8433a'][i], null, 0.045, 12)); t(0.075, 0.15, -3.55, 1.59, -1.96, '#a5493f', null, 0.07, 16).tube(0.078, 0.02, -3.55, DEEP + 1.675, -1.96, '#c9ccc6', null, undefined, 16); t(0.038, 0.16, -3.25, 1.595, -1.96, '#46644a', null, 0.034, 12).tube(0.034, 0.05, -3.25, DEEP + 1.7, -1.96, '#46644a', null, 0.014, 12).tube(0.014, 0.06, -3.25, DEEP + 1.75, -1.96, '#46644a', null, undefined, 10); t(0.03, 0.12, -3.1, 1.575, -1.97, '#d8d2bd', null, undefined, 10);
    b(0.34, 0.05, 0.34, -4.7, 0.42, -0.95, WOOD); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(k => b(0.035, 0.42, 0.035, -4.7 + k[0] * 0.13, 0.21, -0.95 + k[1] * 0.13, DARK)); stand(-4.7, -0.95, 0.34, 0.34, 0.4); bulb(LAMPS.find(l => l.s.n === 'kitchen')); [[-2.84, -0.36, '#5f7f8c'], [-2.83, -1.55, '#8a8f8a']].forEach(p => { t(0.105, 0.24, p[0], 0.12, p[1], p[2], null, 0.14, 16).tube(0.146, 0.012, p[0], DEEP + 0.232, p[1], p[2], null, undefined, 16); t(0.126, 0.004, p[0], 0.24, p[1], '#33434d', null, undefined, 16); stand(p[0], p[1], 0.24, 0.24, 0.4); });
    const tub = { x: -1.02, z: -1.22 }; [-1, 1].forEach(k => b(0.05, 0.55, 1.5, tub.x + k * 0.33, 0.275, tub.z, WHITE).box(0.71, 0.55, 0.05, tub.x, DEEP + 0.275, tub.z + k * 0.73, WHITE).box(0.09, 0.03, 1.56, tub.x + k * 0.33, DEEP + 0.56, tub.z, '#faf7ee').box(0.75, 0.03, 0.09, tub.x, DEEP + 0.56, tub.z + k * 0.73, '#faf7ee')); b(0.62, 0.04, 1.42, tub.x, 0.12, tub.z, '#cfcabb'); stand(tub.x, tub.z, 0.72, 1.55, 0.5); t(0.014, 0.16, tub.x, 0.68, -2.02, '#b9bcb6', null, undefined, 8).tube(0.014, 0.12, tub.x, DEEP + 0.76, -1.97, '#b9bcb6', [Math.PI / 2, 0, 0], undefined, 8);
    t(0.13, 0.36, -2.08, 0.18, -1.72, WHITE, null, 0.19, 18).tube(0.2, 0.035, -2.08, DEEP + 0.39, -1.72, '#4e3423', null, undefined, 20).box(0.42, 0.34, 0.16, -2.08, DEEP + 0.72, -2.01, WHITE); stand(-2.08, -1.78, 0.4, 0.55, 0.5); b(0.46, 0.14, 0.34, -1.75, 0.8, -0.34, WHITE).box(0.36, 0.02, 0.25, -1.75, DEEP + 0.872, -0.35, '#c9c4b5'); t(0.04, 0.72, -1.75, 0.37, -0.28, WHITE, null, undefined, 10); stand(-1.75, -0.34, 0.46, 0.34, 0.4); bulb(LAMPS.find(l => l.s.n === 'bath'));

    /* the store: racks with a little of everything */
    const rack = [0.32, 0.86, 1.4, 1.92]; rack.forEach(y => b(1.9, 0.03, 0.42, 1.625, y, -1.88, WOOD).box(0.4, 0.03, 1.3, 2.4, DEEP + y, -1.0, WOOD)); [[0.7, -1.69], [2.18, -1.69], [2.2, -0.36], [2.57, -0.36]].forEach(p => b(0.045, 1.95, 0.045, p[0], 0.98, p[1], DARK)); stand(1.625, -1.88, 1.9, 0.42, 0.5); stand(2.4, -1.0, 0.4, 1.35, 0.5);
    const B = K.heap(), bag = K.sack(10, 6, 6), TIN = ['#b9bdb8', '#9a5a4a', '#bfae84', '#6a837c'];
    [[0.95, 0.335, 0.6], [1.5, 0.335, 0.62], [1.95, 0.335, 0.56]].forEach(p => B.put(bag, '#c9b08f', p[0], DEEP + p[1] + 0.12, -1.88, [0, between(-0.12, 0.12), 0], [p[2] * 0.8, 0.7, 0.6])); for (let k = 0; k < 9; k++) t(0.05, 0.12, 0.82 + k * 0.125, 0.935, -1.92 + (k % 2) * 0.1, TIN[k % 4], null, undefined, 12); for (let k = 0; k < 6; k++) o(0.075, 0.85 + k * 0.17, 1.49, -1.88, '#7a5638', [1, 0.9, 2.3]); b(0.4, 0.26, 0.3, 2.0, 1.545, -1.88, '#b08a58');
    [[2.4, -1.45], [2.4, -0.62]].forEach((p, i) => b(0.3, 0.3, 0.42, p[0], 0.485, p[1], i ? '#a07b4b' : '#b08a58')); for (let k = 0; k < 7; k++) t(0.038, 0.24, 2.36 + (k % 2) * 0.09, 0.995, -1.5 + k * 0.15, k % 3 ? '#4b6a45' : '#6b4a2b', null, 0.034, 10).tube(0.013, 0.09, 2.36 + (k % 2) * 0.09, DEEP + 1.155, -1.5 + k * 0.15, '#4b6a45', null, undefined, 8); for (let k = 0; k < 5; k++) t(0.05, 0.12, 2.38, 1.475, -1.5 + k * 0.14, TIN[(k + 1) % 4], null, undefined, 12); b(0.24, 0.36, 0.16, 2.4, 1.6, -0.6, '#4e5a44');
    B.put(bag, '#bba07c', 0.98, DEEP + 0.17, -0.72, [0, 1.45, 0], [0.8, 0.95, 0.85]).put(bag, '#c7ab86', 1.02, DEEP + 0.45, -0.78, [0.05, 1.6, 0], [0.76, 0.85, 0.8]); stand(1.0, -0.75, 0.5, 0.75, 0.5); bulb(LAMPS.find(l => l.s.n === 'store'));

    /* doors that stand open, pipes for the wires, lamps, holes for the air, iron steps */
    [[-0.81, 1.185, -1], [-4.14, 1.185, -1], [4.19, 1.185, 1], [-4.58, -0.185, -1]].forEach(d => { b(0.72, 1.96, 0.035, d[0], 0.98, d[1], '#5d6a5c').box(0.1, 0.03, 0.05, d[0] + d[2] * 0.27, DEEP + 0.98, d[1] + Math.sign(d[1]) * 0.03, '#c9b27a'); });
    const wire = (x, y, z0, z1) => F.tube(0.014, Math.abs(z1 - z0), x, y, (z0 + z1) / 2, '#6d675c', [Math.PI / 2, 0, 0], undefined, 6); wire(0.425, DEEP + 1.98, -8.98, 0); b(11.4, 0.028, 0.028, 0.75, 2.12, 0.03, '#6d675c'); [-7.5, -2.2].forEach(z => b(0.05, 0.07, 0.09, 0.42, 1.98, z, '#5a554b').box(0.42, 0.02, 0.02, 0.21, DEEP + 2.07, z, '#6d675c'));
    LAMPS.filter(l => l.s && /turn|passage|cross/.test(l.s.n)).forEach(l => bulb(l, true));
    const AIR = [[-0.45, -5.3, 1], [0.45, -3.6, -1]]; AIR.forEach(a => b(0.03, 0.3, 0.38, a[0] + a[2] * 0.004, 1.5, a[1], '#7c756a').box(0.034, 0.2, 0.28, a[0] + a[2] * 0.005, DEEP + 1.5, a[1], '#0c0b0b').box(0.036, 0.012, 0.28, a[0] + a[2] * 0.006, DEEP + 1.5, a[1], '#6d675c'));
    const slope = Math.atan(RISE / TREAD), rail = (x, s) => { const p = s.step, long = p.count * TREAD, mid = p.z + p.way * long / 2; F.tube(0.02, long / Math.cos(slope), x, s.low(mid) + 0.9, mid, '#4d5450', [Math.PI / 2 + p.way * slope, 0, 0], undefined, 8); for (let k = 0; k < 3; k++) { const z = p.z + p.way * long * (0.1 + k * 0.4); F.box(0.05, 0.02, 0.02, x + (x > (s.x0 + s.x1) / 2 ? 0.03 : -0.03), s.low(z) + 0.89, z, '#4d5450'); } [0.004, 0.996].forEach(k => { const z = p.z + p.way * long * k, w = x > (s.x0 + s.x1) / 2 ? 1 : -1; F.tube(0.02, 0.08, x + w * 0.03, s.low(z) + 0.9, z, '#4d5450', [0, 0, Math.PI / 2], undefined, 8).ball(0.021, x, s.low(z) + 0.9, z, '#4d5450'); }); };
    rail(-3.04, by('a')); rail(-0.86, by('b')); rail(-0.44, by('c'));
    [[-5.9, 1], [7.4, -1]].forEach(s => { for (let y = 0.3; y < 8.3; y += 0.3) t(0.012, 0.42, s[0], y, 0.5, '#7b4f3a', [Math.PI / 2, 0, 0], undefined, 6).box(0.07, 0.024, 0.024, s[0] - s[1] * 0.035, DEEP + y, 0.29, '#7b4f3a').box(0.07, 0.024, 0.024, s[0] - s[1] * 0.035, DEEP + y, 0.71, '#7b4f3a'); });
    const weave = K.picture(128, 128, (g, w, h) => { K.dots(g, w, h, (x, y) => { const c = 214 + ((x >> 1) & 1 ^ (y >> 1) & 1 ? 14 : -16) + (rnd() - 0.5) * 26 + (K.noise(x / 13, y / 9) - 0.5) * 40 - Math.pow(Math.abs(x / w * 2 - 1), 6) * 40; return [c, c * 0.985, c * 0.945]; }); }), bags = new T3.Mesh(K.bake(B.geo(), lit), new T3.MeshBasicMaterial({ map: weave, vertexColors: true, fog: false })); scene.add(bags); deep.push(bags);

    SP.forEach(s => { floors(s); for (let k = 0; k < 4; k++) wall(s, k); });
    const join = l => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(l.P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(l.M, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(l.U, 2)); g.setAttribute('color', new T3.Float32BufferAttribute(l.C, 3)); g.setIndex(l.I); return g; };
    const shell = [new T3.Mesh(join(LIST.wall), wallStuff), new T3.Mesh(join(LIST.floor), floorStuff)]; shell.forEach(m => { scene.add(m); deep.push(m); });
    const things = new T3.Mesh(K.bake(F.geo(), function (x, y, z, nx, ny, nz) { const l = lit(x, y, z, nx, ny, nz), k = 0.72 + 0.28 * smooth(DEEP, DEEP + 0.4, y); return [l[0] * k * 1.05, l[1] * k * 1.05, l[2] * k * 1.05]; }), thingStuff); scene.add(things); deep.push(things);
    const shine = new T3.Mesh(G.geo(), new T3.MeshBasicMaterial({ vertexColors: true, fog: false })); scene.add(shine); deep.push(shine);
    const glows = LAMPS.filter(l => l.c !== SKY).map(l => { const s = K.glow(l.x, l.y, l.z, l.shade ? 0.5 : 0.36 + l.k * 0.34, '#ffb45e', 0.62); s.base = 0.62; s.home = l.s.n; if (l.s.n !== 'hut') deep.push(s); return s; });

    /* the map of the war, the flag, a strip of paper in the draught */
    const EAST = 'M480 656l-6 2 4 8-2 7-26-5 0 7-30 2-22 6-2-3-26 4-8-5-6 2 2 5-64 6-20-6-46-34-24-22-18-28 14-3 15-13 7 4 32-12 16-10 4-6-1 22 11 1 6-31-8-15 8 1 4 9 5 2 30-43 28-2 21-16 7-15-3-7-8-2 12-8 3-22 9-10 3-11-3-11 25-56 5-32-19-76 17 0 10-9 4-25 14-12 10-20 6 2 0 6 6 6 6 0 16-17 20-13 20-24 14-10 19 0 13 29 20 19 10 6 14-10 14 5 7 25-8 24 15 17 10 1 8-34 20 0 12-13 11-1 3-8 6 4 3 14 6 8 9-2 12-12 36-1 10-7-3-14 26-8 17 6 28 17 0 21 4 3 14 1 33-7 13 3 36 45-7 27-17-7-2 13-15 21-15 7-16 20-54 45 6 7-4 10-6 5 0 5 16 18 1 7-13 25-4 52-20 22-8 14 4 3-10 11 0 4-9 6 3 6-10 10-16 4-14 12-6-6 2-3-2-3-4 2-8-6 2-5-10-5-5 2-3 5 14 15-2 18 4 2-10 22-58-2-75 14-3-4-5 8-35 4-18-2 0 5-23 7-13 0 0-5 7-9-5-4-22 6';
    const RIVERS = 'M426 0l-8 26-2 70 4 19-14 61 0 36 6 38 16 60 0 11-11 9-3 33-15 25-13 58-11 9-4 3 4 14-33 7-6 7-2 8-16 2 0 14-12 6-11 0-9 10-14-5-13-12-15 1-4-5-14 7-5-2-1 4-25 4-4-6-16 6M389 438l9 8 2 34-26 26-6 20-4 4-2 13 4 9 2-3 12 0 3 6 5 1 6 12-1 10 5 15 8 7 5-2 12 28M376 470l0 5-11 3-7 11-10 3-8 14 10 2 0 4-8 2-5 14-11 0 0 13 7 2-5 1 0 13M328 557l4 11-8 22 2 17-4 6 6 21-4 14';
    const FRONT = 'M457 458l3 2 14 14-2 9 6 20-1 7-9-3-22 1-14-7-5-11-6-4 3-34-7-3-11 3-5-2 9-42-8-2-4-4 10-16 6-24 9-14 1-14 5 1 3-7 5 2 3-9-6-3-7 3 1-9-19-72 5-2 12 2 10-9 4-25 17-16 2 13 13-1 26 10 1 4-4 10-14 16 1 3-4 7 2 5-11 5-9 46-7 8 6 4 5-2 7 5 3-1 4-12 0 9 8 9 11-10 7-18 8-2 2 8 4 2-1 7 9 20 8 5 5-4 9 6-14 8-8 10-5 2 7 12-5 2-3 4-6 20 9 1 15-6 15 15-1 2 22 1 12-2-2-13-4-6 2-14 2 2 46 3 7 17 10 8 7 1 1 3-1 24 4 16 8 12 2 8-2 4-14-2-7 5-7 9-8-5-14 5-8 1-4-5-20 0-4 6-6 2-4 10-5 4-5 4-6 0-4-2 0-20-15 15-7 1 6-20-14-12 2-12-8-1-8-12-15-7-10 2-1-4-4-1-11 0-8 3-3 16';
    const MAP = { w: 1.62, h: 1.24, x: 0, y: 1.5 }, chart = K.picture(1024, 784, function (g, w, h) {
      K.dots(g, w, h, (x, y) => { const n = (K.cloudy(x / 120, y / 120, 4) - 0.5) * 26 + (rnd() - 0.5) * 7, fold = Math.min(Math.abs(x - w / 3), Math.abs(x - w * 2 / 3), Math.abs(y - h / 2)) < 1.6 ? -20 : 0, c = 226 + n + fold; return [c, c * 0.955, c * 0.83]; });
      g.save(); g.translate(-150, -78); g.scale(1.22, 1.22); g.lineJoin = 'round';
      const east = new Path2D(EAST + 'z'), front = new Path2D(FRONT + 'z'), rivers = new Path2D(RIVERS); g.fillStyle = 'rgba(176,158,112,.36)'; g.fill(east); g.strokeStyle = 'rgba(74,62,44,.8)'; g.lineWidth = 2; g.setLineDash([9, 5]); g.stroke(east); g.setLineDash([]);
      g.strokeStyle = 'rgba(72,104,128,.72)'; g.lineWidth = 4; g.stroke(rivers); g.fillStyle = 'rgba(214,168,66,.42)'; g.fill(front); g.strokeStyle = 'rgba(178,32,34,.92)'; g.lineWidth = 6; g.stroke(front);
      [[555, 174, 'Nsukka'], [575, 257, 'Enugu'], [434, 319, 'Onitsha'], [199, 282, 'Benin City'], [483, 450, 'Owerri'], [573, 440, 'Umuahia', 1], [549, 523, 'Aba'], [479, 594, 'Port Harcourt'], [741, 557, 'Calabar'], [696, 279, 'Abakaliki'], [836, 214, 'Ogoja'], [449, 389, 'Uli']].forEach(function (p) { g.fillStyle = p[3] ? '#a11a1e' : '#2c2620'; g.beginPath(); g.arc(p[0], p[1], p[3] ? 7 : 4.6, 0, TAU); g.fill(); g.font = (p[3] ? '700 24px' : '19px') + ' Georgia, serif'; g.fillText(p[2], p[0] + 11, p[1] + 7); });
      g.restore(); g.fillStyle = '#2c2620'; g.font = '700 42px Georgia, serif'; g.fillText('BIAFRA', 706, 92); g.font = '22px Georgia, serif'; g.fillText('October 1968', 708, 124); g.strokeStyle = 'rgba(44,38,32,.75)'; g.lineWidth = 3; g.strokeRect(17, 17, w - 34, h - 34);
    });
    /** a flat picture on a wall, lit like the wall behind it */
    const hang = function (w, h, x, y, z, n, map, colour) {
      const g = new T3.PlaneGeometry(w, h, 8, 6), c = new Float32Array(g.attributes.position.count * 3).fill(1), turn = Math.atan2(n[0], n[2]); g.setAttribute('color', new T3.BufferAttribute(c, 3)); g.applyMatrix4(new T3.Matrix4().makeRotationY(turn).setPosition(x, DEEP + y, z)); K.bake(g, (a, b2, d) => lit(a, b2, d, n[0], n[1], n[2]).map(v => v * 1.0));
      const m = new T3.Mesh(g, new T3.MeshBasicMaterial({ map, color: colour || '#ffffff', vertexColors: true, fog: false })); scene.add(m); deep.push(m); return m;
    };
    hang(MAP.w, MAP.h, MAP.x, MAP.y, 4.585, [0, 0, -1], chart);
    hang(0.5, 0.3, -1.25, 1.72, 4.585, [0, 0, -1], K.picture(250, 150, function (g, w, h) {
      ['#a6212a', '#1b1a1b', '#1f6b3c'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 3, w, h / 3 + 1); }); g.fillStyle = '#e9b735'; g.beginPath(); g.arc(w / 2, h * 0.63, 24, Math.PI, TAU); g.fill(); g.fillRect(w / 2 - 40, h * 0.63, 80, 5);
      for (let k = 0; k < 11; k++) { const a = Math.PI + (k + 0.5) / 11 * Math.PI, p = r => [w / 2 + Math.cos(a) * r, h * 0.63 + Math.sin(a) * r], q = [Math.cos(a + 1.571) * 3.4, Math.sin(a + 1.571) * 3.4]; g.beginPath(); g.moveTo(p(27)[0] + q[0], p(27)[1] + q[1]); g.lineTo(p(27)[0] - q[0], p(27)[1] - q[1]); g.lineTo(...p(44)); g.fill(); }
    }));
    const strip = new T3.PlaneGeometry(0.045, 0.24, 1, 7), slip = new T3.Mesh(strip, new T3.MeshBasicMaterial({ color: '#c8bd98', side: T3.DoubleSide, fog: false })), rest = strip.attributes.position.array.slice(); slip.position.set(-0.425, DEEP + 1.44, -5.3); slip.rotation.y = Math.PI / 2; scene.add(slip); deep.push(slip);
    const blow = function (c) { const p = strip.attributes.position, f = 0.55 + 0.45 * Math.sin(c * 1.3) * Math.sin(c * 0.47 + 1); for (let i = 0; i < p.count; i++) { const d = (0.12 - rest[i * 3 + 1]) / 0.24; p.setZ(i, d * d * 0.13 * f + d * 0.02 * Math.sin(c * 9 - d * 5)); p.setY(i, rest[i * 3 + 1] + d * d * 0.045 * f); } p.needsUpdate = true; }; blow(1);

    /* ================= the garden at dusk ================= */
    const DUSK = '#5a5f7d'; scene.fog = new T3.Fog(DUSK, 26, 330); scene.background = new T3.Color(DUSK);
    const hemi = new T3.HemisphereLight('#93a3d2', '#3f3d39', 0.82), sun = new T3.DirectionalLight('#ff9f63', 0.42), top = new T3.DirectionalLight('#ffd9a0', 0); sun.position.set(-90, 22, 30); top.position.set(0, 10, 1); scene.add(hemi, sun, top);
    const sky = K.picture(1024, 256, function (g, w, h) {
      const zen = [30, 41, 78], mid = [84, 90, 132], west = [226, 138, 84], east = [104, 100, 132];
      K.dots(g, w, h, function (x, y) {
        /* the evening light stands in the west, that is -x */
        const v = y / h, a = x / w * TAU, side = 0.5 + 0.5 * Math.cos(a), glow = Math.pow(side, 2.2), low = east.map((c, i) => mix(c, west[i], glow)), base = zen.map((c, i) => { const m = mix(c, mid[i], smooth(0.05, 0.66, v)); return mix(m, low[i], Math.pow(smooth(0.42, 1, v), 1.25)); });
        const u = Math.min(x, w - x) / w * 2, n = K.cloudy(u * 9 + 3, v * 9 / (1.25 - v) * 0.5 + 2, 5), k = smooth(0.5, 0.68, n) * smooth(0.12, 0.5, v) * 0.75, cloud = [mix(58, 196, glow * v), mix(58, 104, glow * v), mix(86, 92, glow * v)]; return base.map((c, i) => mix(c, cloud[i], k));
      });
      for (let i = 0; i < 90; i++) { const y = Math.pow(rnd(), 1.5) * h * 0.62; g.fillStyle = 'rgba(235,238,255,' + (between(0.25, 0.85) * (1 - y / h)) + ')'; g.fillRect(rnd() * w, y, 1.1, 1); }
    });
    const dome = new T3.Mesh(new T3.SphereGeometry(1500, 40, 12, 0, TAU, 0, Math.PI / 2), new T3.MeshBasicMaterial({ map: sky, side: T3.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -2; scene.add(dome);

    /* the ground, with holes for the way in and the two ways out */
    const HUT = { x0: -3.25, x1: -1.95, z0: -14.46, z1: -13.2 }, BED = { x0: -7.4, x1: 8.4, z0: -14.4, z1: 6.6 }, X0 = -40, Z0 = -72, WIDE = 100, PX = 1024 / WIDE, PATH = [[0.5, -42], [1.5, -34], [0.6, -26], [-1.6, -20], [-2.6, -14.8]], PATH2 = [[-1.6, -20], [4, -17.6], [9, -15.8], [10.6, -10], [10.8, 0], [10.4, 7]];
    const earth = K.picture(1024, 1024, function (g, w) {
      g.fillStyle = '#5f7043'; g.fillRect(0, 0, w, w); for (let i = 0; i < 460; i++) { const x = rnd() * w, y = rnd() * w, r = between(14, 70), c = g.createRadialGradient(x, y, 0, x, y, r), tint = ['84,104,58', '116,124,72', '74,92,54', '122,112,70'][i % 4]; c.addColorStop(0, 'rgba(' + tint + ',.4)'); c.addColorStop(1, 'rgba(' + tint + ',0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
      const px = (x, z) => [(x - X0) * PX, (z - Z0) * PX]; g.lineCap = g.lineJoin = 'round'; g.filter = 'none';
      [PATH, PATH2].forEach((l, n) => { for (let k = 5; k > 0; k--) { g.strokeStyle = 'rgba(158,112,76,' + (k === 1 ? 0.6 : 0.17) + ')'; g.lineWidth = (n ? 1 : 1.5) * PX * (0.5 + k * 0.26); g.beginPath(); l.forEach((p, i) => (i ? g.lineTo : g.moveTo).apply(g, px(p[0], p[1]))); g.stroke(); } });
      for (let k = 7; k > 0; k--) { const a = px(BED.x0 - k * 0.12, BED.z0 + 0.9 - k * 0.12); g.fillStyle = 'rgba(70,52,38,.22)'; g.fillRect(a[0], a[1], (BED.x1 - BED.x0 + k * 0.24) * PX, (BED.z1 - BED.z0 - 0.9 + k * 0.24) * PX); }
      for (let i = 0; i < 900; i++) { const a = px(between(BED.x0, BED.x1), between(BED.z0 + 1, BED.z1)); g.fillStyle = ['rgba(120,96,52,.5)', 'rgba(52,40,30,.5)', 'rgba(96,104,52,.4)'][i % 3]; g.beginPath(); g.ellipse(a[0], a[1], between(1, 4), between(0.8, 2), rnd() * 3, 0, TAU); g.fill(); }
      const h = px(-12, -54); for (let k = 6; k > 0; k--) { g.fillStyle = 'rgba(150,118,88,.16)'; g.fillRect(h[0] - k * 5, h[1], 24 * PX + k * 10, 11.2 * PX + k * 5); }
    });
    const grain = K.picture(256, 256, (g, w, h) => K.dots(g, w, h, function (x, y) { const s = v => v / w * 32, a = rnd(), n = K.noise(s(x) % 32, s(y) % 32) * 0.35 + a * 0.45 + K.noise(s(x * 2) % 64, s(y * 2) % 64) * 0.2, c = 40 + n * 190; return [c, c, c]; }), { repeat: [1, 1] }); grain.encoding = T3.LinearEncoding;
    const hole = rects => 'if (' + rects.map(r => '(vW.x > ' + r[0].toFixed(3) + ' && vW.x < ' + r[2].toFixed(3) + ' && vW.z > ' + r[1].toFixed(3) + ' && vW.z < ' + r[3].toFixed(3) + ')').join(' || ') + ') discard;';
    const turf = (mat, rects) => { mat.onBeforeCompile = s => { s.uniforms.grain = { value: grain }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D grain; varying vec3 vW;').replace('#include <map_fragment>', '#include <map_fragment>\n ' + hole(rects) + ' float g1 = texture2D(grain, vW.xz * .33).r, g2 = texture2D(grain, vW.xz * .057 + .31).r; diffuseColor.rgb *= mix(.6, 1.42, g1) * mix(.82, 1.2, g2);'); }; return mat; };
    const SHAFTS = [[-5.95, 0.03, -5, 0.97], [6.5, 0.03, 7.45, 0.97]], lawn = new T3.Mesh(new T3.PlaneGeometry(WIDE, WIDE), turf(K.stuff({ vertexColors: false, map: earth }), [[HUT.x0 + 0.02, HUT.z0 + 0.02, HUT.x1 - 0.02, HUT.z1], [-3.12, -13.3, -2.08, -9.9], ...SHAFTS])); lawn.rotation.x = -Math.PI / 2; lawn.position.set(X0 + WIDE / 2, 0, Z0 + WIDE / 2); scene.add(lawn); out.push(lawn);
    const field = new T3.Mesh(new T3.RingGeometry(1, 1400, 40, 1), K.stuff({ vertexColors: false, color: '#56643f' })); field.rotation.x = -Math.PI / 2; field.position.set(0, -0.08, 0); field.renderOrder = -1; field.material.depthWrite = false; scene.add(field); out.push(field);
    /* a bank of earth lies over the stairs behind the little house */
    const bank = function (x, z) { const a = Math.abs(x + 2.6), side = 1 - smooth(0.72, 2.5, a), len = z > -13.2 ? clamp(1 - (z + 13.2) / 4.1, 0, 1) : clamp(1 + (z + 13.2) / 1.25, 0, 1); return 2.24 * side * len; };
    { const nx = 26, nz = 30, p = [], c = [], q = [], col = new T3.Color('#5f7043'); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = mix(-5.2, 0, i / nx), z = mix(-14.5, -8.9, j / nz), h = bank(x, z), k = 0.8 + 0.35 * K.noise(x * 2 + 4, z * 2 + 60); p.push(x, h > 0.001 ? h + (K.noise(x * 1.7 + 9, z * 1.7 + 50) - 0.4) * 0.16 * Math.min(1, h * 2) * (z > -13.05 ? 1 : 0) : -0.03, z); c.push(col.r * k, col.g * k, col.b * k); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; q.push(a, a + nx + 1, a + nx + 2, a, a + nx + 2, a + 1); }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); g.setIndex(q); g.computeVertexNormals(); const mat = turf(K.stuff({}), [[HUT.x0 + 0.02, HUT.z0 - 1, HUT.x1 - 0.02, HUT.z1 - 0.005]]); mat.defines = { USE_BANK: 1 }; const m = new T3.Mesh(g, mat); scene.add(m); out.push(m); }

    const H = K.heap(), GREEN = '#4f6a4a', GREEN2 = '#435b40';                 /* H: everything in the garden that does not move */
    /* the little green house over the stairs */
    [-3.185, -2.015].forEach(x => H.box(0.13, 2.15, 1.26, x, 1.075, -13.83, GREEN)); H.box(0.29, 2.15, 0.13, -3.105, 1.075, -14.395, GREEN).box(0.29, 2.15, 0.13, -2.095, 1.075, -14.395, GREEN).box(0.74, 0.28, 0.13, -2.6, 2.01, -14.395, GREEN).box(1.56, 0.1, 1.6, -2.6, 2.2, -13.86, GREEN2).box(0.9, 0.08, 0.5, -2.6, 0.02, -14.7, '#7b7468');
    H.box(0.68, 1.8, 0.05, -1.93, 0.93, -14.74, '#5b7454', [0, 1.95, 0]); [0.45, 1.4].forEach(y => H.box(0.6, 0.09, 0.02, -1.96, y, -14.72, GREEN2, [0, 1.95, 0]));
    /* the pipes for the air, the lids of the two shafts */
    [[1.6, -12.6], [0.2, -5.3], [-0.2, -3.2], [-3.6, 2.4], [0.4, 3.6], [3.9, 2.8], [-3.6, -1.2], [1.7, -1.1]].forEach(p => H.tube(0.06, 1.1, p[0], 0.55, p[1], '#59645d', null, undefined, 10).tube(0.06, 0.52, p[0], 1.1, p[1], '#59645d', [0, 0, Math.PI / 2], undefined, 10).tube(0.13, 0.05, p[0], 0.03, p[1], '#6d675c', null, undefined, 10));
    SHAFTS.forEach((r, i) => { const x = (r[0] + r[2]) / 2, k = i ? 1 : -1; [-1, 1].forEach(s => H.box(1.15, 0.26, 0.1, x, 0.13, 0.5 + s * 0.52, '#8d8577').box(0.1, 0.26, 0.95, x + s * 0.525, 0.13, 0.5, '#8d8577')); H.box(0.05, 1.0, 1.02, x + k * 0.74, 0.72, 0.5, '#5b4a3e', [0, 0, -k * 0.38]); });

    /* the big house: what it looked like is a guess */
    const V = { x0: -10, x1: 10, z0: -53.5, z1: -45.5 }, CREAM = '#c9c2ae', TRIM = '#efe9da', LIT = K.heap(); H.box(20, 6.5, 8, 0, 3.25, -49.5, CREAM).box(20.3, 0.5, 8.3, 0, 0.25, -49.5, '#8d8577').box(21, 0.24, 2.6, 0, 3.3, -44.6, TRIM).box(21.4, 0.2, 10.9, 0, 6.6, -48.6, TRIM).box(21, 0.3, 2.5, 0, 0.15, -44.6, '#9a9080').box(5.6, 3.1, 6.6, -12.8, 1.55, -50, '#bdb6a2').box(6, 0.16, 7.2, -12.8, 3.15, -50, TRIM);
    [-10, -6, -2.2, 2.2, 6, 10].forEach(x => H.box(0.3, 6.4, 0.3, x, 3.3, -43.55, TRIM)); H.box(20.4, 0.07, 0.07, 0, 4.35, -43.55, '#4c5a52').box(20.4, 0.05, 0.05, 0, 3.75, -43.55, '#4c5a52'); for (let x = -10; x <= 10; x += 0.4) H.box(0.03, 0.9, 0.03, x, 3.88, -43.55, '#4c5a52'); [0, 1].forEach(k => H.box(5, 0.15, 0.5 + k * 0.45, 0, 0.23 - k * 0.15, -43.1 + k * 0.2, '#a39a89'));
    { const p = [], c = [], q = [], R = (x, y, z) => p.push(x, y, z); const x0 = -11.2, x1 = 11.2, z0 = -54.6, z1 = -42.9, y = 6.7, mid = (z0 + z1) / 2, r = 2.1, e = 5; [[[x0, y, z1], [x1, y, z1], [x1 - e, y + r, mid], [x0 + e, y + r, mid]], [[x1, y, z0], [x0, y, z0], [x0 + e, y + r, mid], [x1 - e, y + r, mid]], [[x1, y, z1], [x1, y, z0], [x1 - e, y + r, mid]], [[x0, y, z0], [x0, y, z1], [x0 + e, y + r, mid]]].forEach(f => { const a = p.length / 3; f.forEach(v => R(...v)); q.push(a, a + 1, a + 2); if (f.length > 3) q.push(a, a + 2, a + 3); }); const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setIndex(q); const flat = g.toNonIndexed(); flat.computeVertexNormals(); flat.setAttribute('uv', new T3.Float32BufferAttribute(new Float32Array(flat.attributes.position.count * 2), 2)); H.put(flat, '#6b5a55', 0, 0, 0); }
    const pane = function (x, y, w, h, on) { H.box(w + 0.16, h + 0.16, 0.08, x, y, V.z1 + 0.02, TRIM); if (on) LIT.box(w, h, 0.03, x, y, V.z1 + 0.06, on); else H.box(w, h, 0.03, x, y, V.z1 + 0.06, '#39404a'); const n = Math.round(h / 0.17); for (let k = 0; k < n; k++) H.box(w, 0.035, 0.05, x, y - h / 2 + (k + 0.5) * h / n, V.z1 + 0.09, on ? '#8a6a44' : '#59626b', [0.5, 0, 0]); H.box(0.05, h, 0.06, x, y, V.z1 + 0.1, TRIM); };
    [[-8, 1], [-4.2, 1], [4.2, 0], [8, 1]].forEach((w, i) => pane(w[0], 1.85, 1.9, 1.5, w[1] ? ['#d98f45', '#e0a052', 0, '#b87a3c'][i] : 0)); [[-8, 0], [-4.2, 1], [0, 1], [4.2, 1], [8, 0]].forEach((w, i) => pane(w[0], 5, 1.9, 1.5, w[1] ? ['', '#c98440', '#e2a65a', '#cf8b45'][i] : 0));
    H.box(1.9, 2.5, 0.08, 0, 1.55, V.z1 + 0.03, TRIM).box(0.82, 2.3, 0.06, -0.43, 1.45, V.z1 + 0.08, '#5a3b26').box(0.82, 2.3, 0.06, 0.43, 1.45, V.z1 + 0.08, '#5a3b26');
    const HOME = [[-8, 1.85, 3], [-4.2, 1.85, 3], [8, 1.85, 2.6], [-4.2, 5, 2.6], [0, 5, 3], [4.2, 5, 2.6]].map(p => { const s = K.glow(p[0], p[1], -45.2, p[2] * 1.7, '#ff9d4a', 0.34); out.push(s); return s; });

    /* trees */
    const LEAF = ['#4c6236', '#58703d', '#425a30', '#657a45', '#506a38'], CROWN = [[0, 4.2, 0, 1.9, 0], [1.3, 3.6, 0.5, 1.35, 1], [-1.2, 3.7, -0.5, 1.45, 2], [0.3, 3.5, -1.4, 1.3, 3], [-0.4, 3.4, 1.4, 1.25, 4], [0.2, 5.3, 0.1, 1.2, 3]];
    function tree(fine) {
      const Q = K.heap(), leaf = new T3.IcosahedronGeometry(1, fine ? 1 : 0); Q.tube(0.24, 2.6, 0, 1.3, 0, '#5d4a38', [0.04, 0, 0.05], 0.14, fine ? 7 : 4); (fine ? CROWN : CROWN.slice(0, 3)).forEach(k => Q.put(leaf, LEAF[k[4]], k[0], k[1], k[2], null, [k[3], k[3] * 0.78, k[3]]));
      const g = Q.geo(), p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 2) { const k = 0.7 + 0.6 * clamp((y - 2.4) / 3.4, 0, 1) + (K.noise(p.getX(i) * 3 + 9, p.getZ(i) * 3 + y) - 0.5) * 0.3, j = 0.22 * (K.noise(p.getX(i) * 2 + 20, y * 2 + 5) - 0.5); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); p.setXYZ(i, p.getX(i) * (1 + j), y * (1 + j * 0.4), p.getZ(i) * (1 + j)); } } return g;
    }
    const plants = K.stuff({ side: T3.DoubleSide });
    /** a blade that rises, bends and hangs: banana leaves, cocoyam, the fronds of a palm */
    function blade(list, a, o2) {
      const n = o2.n, sa = Math.sin(a), ca = Math.cos(a), k0 = list.P.length / 3;
      for (let i = 0; i <= n; i++) { const t2 = i / n, r = o2.out * (t2 * (1 - 0.18 * t2)), y = o2.y + o2.up * t2 - o2.drop * t2 * t2, w = o2.wide * Math.pow(Math.sin(Math.PI * Math.min(1, t2 * 0.86 + 0.1)), 0.62) * (0.86 + 0.28 * rnd()), sag = w * o2.fold; [[-1, -sag], [0, 0], [1, -sag]].forEach(e => { list.P.push(sa * r + ca * e[0] * w, y + e[1], ca * r - sa * e[0] * w); const f = (e[0] ? 0.86 : 1.2) * (0.55 + 0.6 * t2) * (o2.light || 1); list.C.push(o2.c.r * f, o2.c.g * f, o2.c.b * f); list.U.push(t2, e[0] * 0.5 + 0.5); }); }
      for (let i = 0; i < n; i++) { const k = k0 + i * 3; list.I.push(k, k + 1, k + 4, k, k + 4, k + 3, k + 1, k + 2, k + 5, k + 1, k + 5, k + 4); }
    }
    const shapeOf = l => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(l.P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(l.C, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(l.U, 2)); g.setIndex(l.I); g.computeVertexNormals(); return g; };
    const newList = () => ({ P: [], C: [], U: [], I: [] });
    function stem(l, r0, r1, h, c, lean) { const n = 7, k0 = l.P.length / 3; for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = j ? r1 : r0; l.P.push(Math.sin(a) * r + (j ? lean : 0), j * h, Math.cos(a) * r); const f = j ? 1 : 0.6; l.C.push(c.r * f, c.g * f, c.b * f); l.U.push(0.5, 0.5); } for (let i = 0; i < n; i++) { const k = k0 + i; l.I.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); } }
    function banana(n) { const l = newList(), g = new T3.Color('#6f9447'), y = new T3.Color('#94a457'); stem(l, 0.13, 0.08, 1.75, new T3.Color('#8c8a55'), 0.05); for (let i = 0; i < 8; i++) blade(l, i * 2.4 + 0.3, { n, y: 1.62 + (i % 3) * 0.06, out: between(1.15, 1.75), up: between(1.3, 2.5), drop: between(1.6, 2.9), wide: between(0.24, 0.34), fold: 0.42, c: i % 4 === 3 ? y : g }); blade(l, 1.1, { n, y: 1.6, out: 0.22, up: 1.55, drop: 0.1, wide: 0.06, fold: 0.9, c: y }); return shapeOf(l); }
    function yam(n) { const l = newList(), g = new T3.Color('#5f8142'); for (let i = 0; i < 6; i++) blade(l, i * 1.05 + 0.2, { n, y: 0.02, out: between(0.35, 0.6), up: between(0.7, 1.1), drop: between(0.45, 0.85), wide: between(0.1, 0.17), fold: 0.3, c: g }); return shapeOf(l); }
    const inBed = (x, z, r) => x > BED.x0 - r && x < BED.x1 + r && z > BED.z0 - r && z < BED.z1 + r, taken = (x, z) => (x > -3.6 && x < -1.6 && z < -12.4) || SHAFTS.some(s => x > s[0] - 0.75 && x < s[2] + 0.75 && z > s[1] - 0.75 && z < s[3] + 0.75);
    const grove = [], low = []; for (let i = 0; i < 400 && grove.length < (level ? 58 : 34); i++) { const x = between(BED.x0 + 0.5, BED.x1 - 0.7), z = between(BED.z0 + 0.7, BED.z1 - 0.5); if (taken(x, z) || grove.some(p => Math.hypot(p[0] - x, p[2] - z) < 1.35)) continue; grove.push([x, bank(x, z) * 0.98, z, rnd() * TAU, between(-0.06, 0.06), 0, between(0.72, 1.25)]); }
    for (let i = 0; i < 330 && low.length < (level ? 190 : 70); i++) { const edge = i % 3, x = edge === 1 ? (i % 2 ? BED.x0 : BED.x1) + between(-0.25, 0.25) : between(BED.x0, BED.x1), z = edge === 0 ? (i % 4 ? BED.z0 + 0.35 : BED.z1) + between(-0.2, 0.2) : between(BED.z0 + 0.4, BED.z1); if (x > -3.55 && x < -1.6 && z < -12.6 || SHAFTS.some(s => x > s[0] - 0.4 && x < s[2] + 0.4 && z > s[1] - 0.4 && z < s[3] + 0.4)) continue; low.push([x, bank(x, z) * 0.98, z, rnd() * TAU, 0, 0, between(0.7, 1.5)]); }
    K.many(grove, plants, { near: banana(7), far: banana(3), reach: 14, cast: false, receive: false, wide: 4 }); K.many(low, plants, { near: yam(4), far: yam(2), reach: 7, cast: false, receive: false, wide: 2 });
    /* oil palms: the leaflets are a picture with gaps */
    const comb = K.picture(256, 128, function (g, w, h) { g.clearRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = 6 + i * 5.3, l = 60 * Math.sin(Math.PI * Math.min(1, i / 46 * 0.8 + 0.2)); [-1, 1].forEach(s => { g.strokeStyle = i % 2 ? '#f0f0f0' : '#d2d2d2'; g.lineWidth = 3.1; g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 9, h / 2 + s * l * 0.5, x + 21, h / 2 + s * l); g.stroke(); }); } g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
    const frond = K.stuff({ map: comb, alphaTest: 0.42, side: T3.DoubleSide }), crown = newList(), pc = new T3.Color('#6a8244'); for (let i = 0; i < 24; i++) { const ring = i % 3; blade(crown, i * 2.4, { n: 7, y: 0, out: between(2.7, 3.5), up: [3.4, 2.2, 0.8][ring] * between(0.9, 1.1), drop: [3.4, 3.2, 2.8][ring] * between(0.9, 1.1), wide: 0.62, fold: 0.35, c: pc, light: [1.15, 1, 0.78][ring] }); }
    const palms = [[-13.5, -30, 8.5], [13.8, -24, 9.6], [-11.8, -6, 7.4], [14.6, 9, 8.8], [-15.5, 10, 10.4], [22, -38, 9], [-24, -22, 9.8], [2, 19, 10], [26, -6, 8.2], [-26, 4, 9]], trunks = K.heap(); palms.forEach((p, i) => { trunks.tube(0.24, p[2], p[0], p[2] / 2, p[1], '#4f443a', [0, 0, 0.02 * (i % 3 - 1)], 0.17, 9); for (let y = 0.4; y < p[2]; y += 0.42) trunks.tube(0.235, 0.09, p[0] + 0.02 * (i % 3 - 1) * (p[2] / 2 - y), y, p[1], '#3f362e', null, 0.27, 9); });
    out.push(trunks.mesh(K.stuff({}))); K.many(palms.map(p => [p[0], p[2] - 0.15, p[1], rnd() * TAU, 0, 0, between(0.95, 1.15)]), frond, { near: shapeOf(crown), cast: false, receive: false, wide: 5 });
    const woods = [[-12.5, 0, -37, 1.2, 0, 0, 1.5], [12.4, 0, -36.5, 2.6, 0, 0, 1.35], [-20, 0, -44, 0.4, 0, 0, 1.9], [21, 0, -50, 2, 0, 0, 2.1]]; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, r = between(33, 48); woods.push([Math.sin(a) * r, 0, Math.cos(a) * r - 18, rnd() * TAU, 0, 0, between(1.4, 2.5)]); }
    K.many(woods, K.stuff({}), { near: tree(true), far: tree(level > 1), reach: 26, cast: false, receive: false, wide: 9 });
    const wild = []; for (let i = 0; i < 150; i++) { const a = rnd() * TAU, r = between(70, 260), k = 0.9 + r / 160; wild.push([Math.sin(a) * r, -0.4, Math.cos(a) * r - 18, rnd() * TAU, 0, 0, [between(1.9, 3.2) * k, between(1.2, 2) * k, between(1.9, 3.2) * k]]); } K.many(wild, K.stuff({}), { near: tree(false), cast: false, receive: false, wide: 20 });
    /* the hedge around the garden */
    const puff = (function () { const g = new T3.IcosahedronGeometry(0.8, level > 1 ? 2 : 1), p = g.attributes.position, c = [], a = new T3.Color('#4d6638'); for (let i = 0; i < p.count; i++) { const j = 1 + (K.noise(p.getX(i) * 4 + 9, p.getY(i) * 4 + p.getZ(i) * 3 + 20) - 0.5) * 0.5, f = 0.62 + 0.5 * clamp(p.getY(i) + 0.5, 0, 1) + (K.noise(p.getX(i) * 9 + 5, p.getZ(i) * 9 + p.getY(i) * 7 + 5) - 0.5) * 0.5; p.setXYZ(i, p.getX(i) * j, p.getY(i) * j, p.getZ(i) * j); c.push(a.r * f, a.g * f, a.b * f); } g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; })();
    const hedge = []; for (let z = -42; z < 13; z += 1.05) [-18.6, 18.6].forEach(x => hedge.push([x + between(-0.15, 0.15), 0.62, z, rnd() * TAU, 0, 0, [1, between(0.95, 1.25), 1]])); for (let x = -18; x < 19; x += 1.05) hedge.push([x, 0.62, 12.6 + between(-0.15, 0.15), rnd() * TAU, 0, 0, [1, between(0.95, 1.25), 1]]); K.many(hedge, K.stuff({}), { near: puff, cast: false, receive: false, wide: 2 });
    /* grass */
    const grass = K.stuff({}), tuft = (function () { const P = [], C = [], M = [], I = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + 0.3, r2 = 0.03 + (k % 3) * 0.05, l = 0.06 + (k % 4) * 0.026, w = 0.008, x = Math.sin(a) * r2, z = Math.cos(a) * r2, i = P.length / 3; P.push(x - w * Math.cos(a), 0, z + w * Math.sin(a), x + w * Math.cos(a), 0, z - w * Math.sin(a), x + Math.sin(a) * l * 0.55, l, z + Math.cos(a) * l * 0.55); C.push(0.12, 0.17, 0.062, 0.12, 0.17, 0.062, 0.21, 0.28, 0.1); for (let q = 0; q < 3; q++) M.push(0, 1, 0); I.push(i, i + 1, i + 2, i, i + 2, i + 1); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(M, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); return g; })(), tufts = [], onPath = (x, z) => [PATH, PATH2].some(l => l.some((a, i) => { if (!i) return false; const c = l[i - 1], dx = a[0] - c[0], dz = a[1] - c[1], k = clamp(((x - c[0]) * dx + (z - c[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - c[0] - dx * k, z - c[1] - dz * k) < 0.75; }));
    if (level) for (let cx = -18; cx < 18; cx += 12) for (let cz = -42; cz < 12; cz += 13.5) { const l = []; for (let i = 0; i < (level > 1 ? 900 : 340); i++) { const x = cx + rnd() * 12, z = cz + rnd() * 13.5; if (!onPath(x, z) && !inBed(x, z, 0)) l.push([x, 0, z, rnd() * TAU, 0, 0, between(0.7, 1.4)]); } if (l.length) tufts.push(K.many(l, grass, { near: tuft, cast: false, receive: false, gone: 20 })); }
    out.push(H.mesh(K.stuff({})));
    const lights = new T3.Mesh(LIT.geo(), new T3.MeshBasicMaterial({ vertexColors: true, fog: false })); scene.add(lights); out.push(lights);
    /* soft shade where things meet the ground, and light from the door on the path */
    const pool = K.picture(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const patch = (x, z, w, d, colour, strength, add) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, d), new T3.MeshBasicMaterial({ map: pool, color: colour, opacity: strength, transparent: true, depthWrite: false, fog: false, blending: add ? T3.AdditiveBlending : T3.NormalBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); m.renderOrder = 1; scene.add(m); out.push(m); return m; };
    patch(0, -44.4, 30, 7, '#14161f', 0.55); patch(-2.6, -14.2, 3.4, 2.6, '#14161f', 0.42); const doorstep = patch(-2.6, -15.6, 2.3, 3.4, '#c97a34', 0.42, true); palms.concat([[-12.5, -37], [12.4, -36.5]]).forEach((p, i) => patch(p[0], p[1], i < palms.length ? 3 : 8, i < palms.length ? 3 : 8, '#14161f', 0.4));

    /* ================= people. They stand for nobody ================= */
    const folk = K.people(18), KHAKI = '#6b7048', DRAB = '#5a5f41', SKIN = ['#4a2f20', '#3f281b', '#583a28', '#4f3322', '#35221a'], man = o2 => folk.add(Object.assign({ top: KHAKI, bot: DRAB, cap: '#4a5038', long: true }, o2));
    const guard = man({ x: -4.15, z: -15.1, turn: Math.PI * 1.06, skin: SKIN[1] }), pair = [man({ x: 6.9, z: -31.6, turn: 2.3, skin: SKIN[2] }), folk.add({ x: 7.7, z: -32.3, turn: -0.9, top: '#d9d4c4', bot: '#4a463d', long: true, skin: SKIN[0] })];
    const beat = K.round([[1.2, -36, 2], [0.9, -27, 0], [-1.2, -21, 0], [3.4, -18.4, 0], [8.6, -16.9, 3], [3.4, -18.4, 0], [-1.2, -21, 0], [0.9, -27, 0]], 0.95), walker = man({ x: 0, z: -30, skin: SKIN[4] });
    const below = o2 => folk.add(Object.assign({ y0: DEEP, long: true }, o2)), sitters = [
      below({ x: -0.8, z: 2.5, turn: Math.PI / 2, sit: 1, top: '#e3ddcc', bot: '#3b3a3a', skin: SKIN[0], lift: 0.34 }), below({ x: -0.8, z: 3.4, turn: Math.PI / 2, sit: 1, top: '#4a4f5e', bot: '#3a3f4c', skin: SKIN[3], lift: 0.3 }),
      below({ x: 0.8, z: 2.5, turn: -Math.PI / 2, sit: 1, top: KHAKI, bot: DRAB, skin: SKIN[2], lift: 0.36 }), below({ x: 0.8, z: 3.4, turn: -Math.PI / 2, sit: 1, top: '#c9b58c', bot: '#5b4c3a', skin: SKIN[4], lift: 0.32 })],
      shower = below({ x: 1.16, z: 4.06, turn: -1.18, top: '#d6d2c4', bot: '#45423c', skin: SKIN[1], lift: -0.56 }), typist = below({ x: 2.82, z: 4.12, turn: Math.PI, sit: 1, top: '#a8655a', bot: '#46506a', cap: '#c9a45a', skin: SKIN[2], lift: 0.35, size: 0.94 });
    BLOCK.push([0.85, 3.8, 1.6, 4.6], [2.4, 3.9, 3.1, 4.5]);

    /* ================= where one can walk ================= */
    const R = 0.23, WALK = [];
    SP.forEach(function (s, i) {
      if (s.x1 - s.x0 > 2 * R && s.z1 - s.z0 > 2 * R - 0.001) WALK.push([s.x0 + R, s.z0 + R - 0.001, s.x1 - R, s.z1 - R + 0.001]);
      SP.forEach(function (u, k) {
        if (k <= i || Math.abs(s.low((s.z0 + s.z1) / 2) - u.low((u.z0 + u.z1) / 2)) > 3) return;
        [[s, u], [u, s]].forEach(function ([p, q]) {
          if (Math.abs(p.z1 - q.z0) < 0.011) { const a = Math.max(p.x0, q.x0), c = Math.min(p.x1, q.x1), m = Math.min(R, (c - a) / 2 - 0.12); if (c - a > 0.5) WALK.push([a + m, p.z1 - R - 0.03, c - m, p.z1 + R + 0.03]); }
          if (Math.abs(p.x1 - q.x0) < 0.011) { const a = Math.max(p.z0, q.z0), c = Math.min(p.z1, q.z1), m = Math.min(R, (c - a) / 2 - 0.12); if (c - a > 0.5) WALK.push([p.x1 - R - 0.03, a + m, p.x1 + R + 0.03, c - m]); }
        });
      });
    });
    WALK.push([-2.8, -15.2, -2.4, -14.1]);
    const has = (l, x, z) => { for (const r of l) if (x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) return true; return false; };
    const TRUNKS = palms.map(p => [p[0], p[1], 0.55]).concat([[-12.5, -37, 0.8], [12.4, -36.5, 0.75]]), GUARDS = [[-4.15, -15.1, 0.45], [6.9, -31.6, 0.45], [7.7, -32.3, 0.45]];
    const free = function (x, z) {
      if (has(WALK, x, z)) return !has(BLOCK, x, z);
      if (Math.abs(x) > 17.3 || z < -42.3 || z > 11.3 || inBed(x, z, 0.3)) return false; return !TRUNKS.concat(GUARDS).some(t2 => Math.hypot(x - t2[0], z - t2[1]) < t2[2]);
    };
    const ground = (x, z) => { const s = find(x, z); return s ? s.low(z) : 0; };
    const solid = function (x, y, z) {
      if (y > 0) { if (x > V.x0 && x < V.x1 && z > V.z0 && z < V.z1) return y < 6.6; if (x > HUT.x0 && x < HUT.x1 && z > HUT.z0 && z < HUT.z1) return y < 2.25 && !hollow(x, y, z, 0.01); return y < bank(x, z) && !hollow(x, y, z, 0.01); }
      return !hollow(x, y, z, 0.01);
    };

    /* ---------- the two plans ---------- */
    const rect = (c, r) => ['r', c, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, r[2] - r[0], r[3] - r[1]], shapes = [rect('lawn', [-18.6, -43.5, 18.6, 12.6]), ['l', 'way', ...PATH.flat()], ['l', 'way', ...PATH2.flat()], rect('wall', [V.x0, V.z0, V.x1, -43.4]), rect('wall', [-15.6, -53.3, -10, -46.7]), rect('leaf', [BED.x0, BED.z0, BED.x1, BED.z1])];
    SP.filter(s => !/^d|gate|hut/.test(s.n)).forEach(s => shapes.push(rect('under', [s.x0, s.z0, s.x1, s.z1]))); shapes.push(rect('hut', [HUT.x0, HUT.z0, HUT.x1, HUT.z1])); palms.slice(0, 5).concat([[-12.5, -37], [12.4, -36.5]]).forEach((p, i) => shapes.push(['c', 'leaf', p[0], p[1], i < 5 ? 1.5 : 2.8]));
    const floor = SP.map(s => rect(s.step ? 'stair' : 'room', [s.x0, s.z0, s.x1, s.z1])); SP.filter(s => s.step).forEach(s => { for (let k = 1; k < s.step.count; k += 2) { const z = s.step.z + s.step.way * k * TREAD; floor.push(['l', 'tread', s.x0, z, s.x1, z]); } });
    [[mt.x, mt.z, 0.95, 1.9], [-3.35, 4.1, 1.9, 0.8], [-4.74, 3.12, 0.42, 0.8], [-4.5, 1.9, 0.8, 0.92], [-3.35, 3.05, 0.9, 0.5], [-2.15, 2.5, 0.62, 0.95], [2.75, 3.6, 1.25, 0.62], [2, 4.28, 0.44, 0.6], [5.8, 3.2, 1.1, 0.36], [-3.92, -1.82, 2, 0.55], [tub.x, tub.z, 0.72, 1.55], [1.625, -1.88, 1.9, 0.42], [2.4, -1, 0.4, 1.35]].forEach(r => floor.push(['r', 'thing', ...r]));

    /* ================= what moves ================= */
    const set = (m, c) => { m.x = c.x; m.z = c.z; m.stride = c.still ? 0 : 0.5; };
    let darkNow = null;
    return {
      ground, free, solid, foot: [-17.5, -42.5, 17.5, 11.5], fine: 0.11, brisk: 5.4, pace: (x, z) => (ground(x, z) < -0.3 ? 0.55 : 1), start: { x: 3.6, z: -27.6, yaw: Math.atan2(5.8, -13.6), tip: 0 },
      stops: [
        { at: [2.6, 3.9, -14], eye: [3.6, -27.6], look: [-2.2, 1.7, -14], far: 30 }, { at: [0, 4.6, -43.6], eye: [7.6, -25.5], look: [-1.6, 3.2, -45.5], far: 60 }, { at: [1.6, 1.5, -12.6], eye: [4, -17.2], look: [1.2, 1.5, -10.4], far: 24 }, { at: [-2.6, 2.6, -14.4], eye: [-3.1, -18.4], look: [-2.5, 1.35, -13.8], far: 30 },
        { at: [-2.6, -0.9, -10.6], eye: [-2.6, -13.75], look: [-2.6, -1.9, -9.6], far: 7 }, { at: [0.42, DEEP + 0.95, -6.9], eye: [0, -9.35], look: [0, DEEP + 1.35, 0], far: 9 }, { at: [-0.4, DEEP + 1.75, -5.3], eye: [0.13, -6.7], look: [-0.45, DEEP + 1.42, -5.2], far: 6 }, { at: [0, DEEP + 0.96, 2.95], eye: [0.02, 1.4], look: [-0.02, DEEP + 1.22, 4.6], far: 11 },
        { at: [-3.4, DEEP + 1.25, 4.1], eye: [-3.2, 1.38], look: [-3.62, DEEP + 0.88, 3.9], far: 8 }, { at: [-3.35, DEEP + 1.4, -1.78], eye: [-4.7, -0.45], look: [-2.7, DEEP + 1.0, -1.35], far: 6 }, { at: [1.52, DEEP + 1.3, -1.62], eye: [1.6, -0.36], look: [1.68, DEEP + 0.95, -1.9], far: 6 }, { at: [2.8, DEEP + 0.64, 3.28], eye: [3.3, 1.4], look: [3.42, DEEP + 0.92, 4.1], far: 8 },
        { at: [vault.x, DEEP + 1.7, 4.5], eye: [3.95, 2.75], look: [vault.x, DEEP + 1.25, 4.6], far: 5 }, { at: [5.8, DEEP + 1.55, 2.4], eye: [5.76, 0.62], look: [5.72, DEEP + 0.98, 3.2], far: 6 }, { at: [7.38, DEEP + 3.5, 0.5], eye: [6.74, 0.5], look: [7.3, DEEP + 3.4, 0.5], far: 9 }, { at: [6.97, 1.5, 0.5], eye: [11, 5.6], look: [4.8, 2.1, -9], far: 26 }
      ],
      /** up through the shaft into the garden, and down again */
      film(a, b) {
        const up = a.x > 5.9 && a.y < -7 && b.y > -1 && b.x > 8 && Math.abs(b.z - 5.6) < 1, down = b.x > 6 && b.y < -7 && a.y > -1 && a.x > 8 && a.z > 0; if (!up && !down) return null; const wall = -Math.PI / 2, x = 6.9;
        return up ? [[0.9, x, DEEP + 0.1, 0.5, wall, 1.0], [2.6, x, -4.6, 0.5, wall, 1.05], [4.3, x, -1.2, 0.5, wall, 0.7], [5.2, x + 0.05, 0.3, 0.55, wall - 0.5, 0.1], [6.4, 9.2, 0.35, 2.4, wall - 0.75, -0.02], [8, b.x, b.y, b.z, b.yaw, b.tip]]
          : [[1.6, 9.2, 0.35, 2.4, 0.9, -0.1], [2.9, x, 0.3, 0.5, wall + 0.4, -0.7], [3.9, x, -1.2, 0.5, wall, -0.6], [6, x, DEEP + 0.4, 0.5, wall, 0.2], [7, b.x, b.y, b.z, b.yaw, b.tip]];
      },
      plan: { box: [-19.5, -55, 19.5, 13.5], turn: true, shapes }, below: { box: [-6.7, -15.2, 8.2, 5.4], turn: true, under: -2, shapes: floor },
      move(dt, c) {
        const w = beat.at(c); set(walker, w); walker.turn = w.turn; walker.ph = c * 5.4; sitters.forEach((m, i) => { m.bow = 0.05 + 0.04 * Math.sin(c * 0.5 + i * 2); m.lift = 0.33 + 0.03 * Math.sin(c * 0.4 + i * 1.7); }); shower.lift = -0.56 - 0.05 * Math.sin(c * 0.6); typist.lift = 0.35 + 0.012 * Math.sin(c * 13); guard.turn = Math.PI * 1.06 + 0.35 * Math.sin(c * 0.13);
        folk.draw(ground); blow(c);
        const dip = Math.pow(Math.max(0, Math.sin(c * 0.37) * Math.sin(c * 0.113 + 0.7) - 0.55), 2) * 1.4 * (0.6 + 0.4 * Math.sin(c * 31)), k = 1 - dip; [wallStuff, floorStuff, thingStuff].forEach(m => m.color.setScalar(k)); glows.forEach(s => { s.material.opacity = s.base * (1 - dip * 1.6) * (s.home === 'hut' ? 0.9 + 0.1 * Math.sin(c * 7.3) * Math.sin(c * 3.1) : 1); }); doorstep.material.opacity = 0.42 * (0.93 + 0.07 * Math.sin(c * 7.3));
      },
      /** below the ground the garden is not drawn, and the people get the light of the lamps */
      draw(eye) {
        const y = eye.position.y, dark = y < -0.9, near2 = eye.position.z > -24 && Math.abs(eye.position.x + 2.6) < 12; out.forEach(m => { m.visible = y > -1.7; }); if (y <= -1.7) K.groups.forEach(g => { g.m.visible = false; }); deep.forEach(m => { m.visible = y < 1.4 || near2 && (shell.includes(m) || m === things); });
        if (dark !== darkNow) { darkNow = dark; hemi.color.set(dark ? '#ffdfae' : '#93a3d2'); hemi.groundColor.set(dark ? '#4a3522' : '#3f3d39'); hemi.intensity = dark ? 0.55 : 0.82; sun.intensity = dark ? 0 : 0.42; top.intensity = dark ? 0.55 : 0; }
      },
      plain(l) { if (l === 0) tufts.splice(0).forEach(m => { scene.remove(m); m.count = 0; }); }
    };
  };
})();
