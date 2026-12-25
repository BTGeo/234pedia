/* The yard of the groundnut pyramids in Kano, about 1965, built after the photos of 1963 and 1965 and a report of 1952.
   What is known and what is a guess stands in data/tour-pyramids.json. One unit is one metre; x runs east, z runs south. */
(function () {
  'use strict';
  const N = window.Nigeriana; N.scenes = N.scenes || {};

  N.scenes.pyramids = function (K) {
    const { T3, scene, rnd, level, between, mix, clamp, ease } = K, TAU = Math.PI * 2;
    /* sizes, measured on the photo of 1965 by the people beside the pyramid: 17 metres wide and 11 metres high. A course of sacks is 30 cm high.
       The lowest 11 courses are a straight wall, the 25 above it stand back by 34 cm each. That leaves room for about 9,000 sacks */
    const HALF = 8.4, STEP = 0.3, WALL = 11, BACK = HALF / 25, FOOT = 0.25, SLOPE = STEP / BACK, EAVE = WALL * STEP, TOP = EAVE + HALF * SLOPE, BUILT = 15, DECK = FOOT + BUILT * STEP, ROOM = HALF - (BUILT - WALL) * BACK;
    const near = [], far = [], FRONT = 25.6;
    [-94, -62, -30, 2, 34, 66, 98].forEach(x => { near.push({ x, z: FRONT, kind: 'cover' }); near.push({ x, z: -22.4, kind: 'cover' }); });
    const by = (x, z) => near.find(p => p.x === x && p.z === z);
    const open = by(-30, FRONT), half = by(2, FRONT), bare = by(34, FRONT); open.kind = 'open'; half.kind = 'half'; bare.kind = 'bare';
    for (let j = 0; j < 4; j++) for (let i = -5; i < 6; i++) far.push({ x: i * 32 + 2 + (j % 2) * 9, z: -60 - j * 32 });
    [-126, 130, 162].forEach(x => far.push({ x, z: FRONT }, { x, z: -22.4 }));
    const pads = [{ x: -14, z: 52 }];                                          /* a stone base without its pyramid */

    /* ---------- light and sky ---------- */
    scene.fog = new T3.Fog('#cdd2cd', 18, 640); scene.background = new T3.Color('#cdd2cd');
    scene.add(new T3.HemisphereLight('#dde8f4', '#8d7a58', 0.66));
    const sun = new T3.DirectionalLight('#fff0d4', 0.98); sun.position.set(62, 92, 78); sun.target.position.set(4, 0, 14); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -72, right: 72, top: 66, bottom: -66, near: 20, far: 230 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
    const sky = K.picture(1024, 256, function (g, w, h) {
      const up = [112, 146, 180], low = [207, 212, 206];
      K.dots(g, w, h, function (x, y) {
        const v = y / h, a = clamp(v * 1.02, 0, 1), base = low.map((c, i) => mix(up[i], c, Math.pow(a, 0.75)));
        const u = Math.min(x, w - x) / w * 2, pers = 1 / (1.16 - v), n = K.cloudy(u * 13 + 3, v * pers * 3.4 + 2, 6), k = clamp((n - 0.43) * 4.2, 0, 1) * (0.25 + 0.75 * (1 - v * v)), lit = 240 - 52 * clamp((K.cloudy(u * 13 + 3.25, v * pers * 3.4 + 1.72, 5) - 0.4) * 2.6, 0, 1);
        return base.map((c, i) => mix(c, lit + (i === 2 ? 5 : 0), k * 0.9));
      });
    });
    const dome = new T3.Mesh(new T3.SphereGeometry(1500, 40, 12, 0, TAU, 0, Math.PI / 2), new T3.MeshBasicMaterial({ map: sky, side: T3.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -2; scene.add(dome);

    /* ---------- the ground: grass, worn earth, tracks ---------- */
    const X0 = -120, Z0 = -110, WIDE = 240, PX = 1024 / WIDE, inPads = (x, z, r) => near.concat(pads).some(p => Math.abs(x - p.x) < HALF + r && Math.abs(z - p.z) < HALF + r);
    const lanes = [[[-120, 68], [120, 68], 7], [[-50, 66], [-34, 44], 3], [[-34, 44], [6, 39], 4.5], [[6, 39], [34, 40], 7], [[34, 40], [52, 64], 5], [[-110, 5], [110, 5], 5], [[-110, -9], [110, -9], 4], [[18, 42], [18, 6], 5], [[-14, 40], [-14, 4], 4]];
    const earth = K.picture(1024, 1024, function (g, w) {
      g.fillStyle = '#8f8757'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 520; i++) { const x = rnd() * w, y = rnd() * w, r = between(16, 78), c = g.createRadialGradient(x, y, 0, x, y, r), tint = ['128,128,74', '168,152,98', '112,118,66', '178,150,104'][i % 4]; c.addColorStop(0, 'rgba(' + tint + ',.34)'); c.addColorStop(1, 'rgba(' + tint + ',0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
      const px = (x, z) => [(x - X0) * PX, (z - Z0) * PX], soil = '176,142,98';
      g.lineCap = 'round';
      lanes.forEach(l => { for (let k = 5; k > 0; k--) { g.strokeStyle = 'rgba(' + soil + ',' + (k === 1 ? 0.55 : 0.2) + ')'; g.lineWidth = l[2] * PX * (0.35 + k * 0.28); g.beginPath(); g.moveTo(...px(...l[0])); g.lineTo(...px(...l[1])); g.stroke(); } });
      near.forEach(p => { for (let k = 6; k > 0; k--) { const s = (HALF + k * 0.55) * 2 * PX, a = px(p.x, p.z); g.fillStyle = 'rgba(' + soil + ',.24)'; g.fillRect(a[0] - s / 2, a[1] - s / 2, s, s); } });
      for (let i = 0; i < 1500; i++) { const l = lanes[Math.floor(rnd() * lanes.length)], t = rnd(), a = px(mix(l[0][0], l[1][0], t) + between(-l[2], l[2]) * 0.7, mix(l[0][1], l[1][1], t) + between(-l[2], l[2]) * 0.7), r = between(1.5, 7); g.fillStyle = ['rgba(150,116,76,.3)', 'rgba(200,170,124,.3)', 'rgba(118,126,74,.3)'][i % 3]; g.beginPath(); g.ellipse(a[0], a[1], r * 1.8, r, rnd() * 3, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(122,112,98,.9)'; g.fillRect(0, px(0, -2)[1] - 1.9 * PX, w, 3.8 * PX);
      /* the edge goes over into the plain grass outside */
      const e = g.createLinearGradient(0, 0, w, 0), f = g.createLinearGradient(0, 0, 0, w); [e, f].forEach(q => { q.addColorStop(0, 'rgba(143,135,87,1)'); q.addColorStop(0.07, 'rgba(143,135,87,0)'); q.addColorStop(0.93, 'rgba(143,135,87,0)'); q.addColorStop(1, 'rgba(143,135,87,1)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
    });
    const grain = K.picture(256, 256, (g, w, h) => K.dots(g, w, h, function (x, y) { const s = v => v / w * 32, a = rnd(), n = K.noise(s(x) % 32, s(y) % 32) * 0.35 + a * 0.45 + K.noise(s(x * 2) % 64, s(y * 2) % 64) * 0.2, c = 40 + n * 190; return [c, c, c]; }), { repeat: [1, 1] });
    grain.encoding = T3.LinearEncoding;
    const soil = K.stuff({ vertexColors: false, map: earth });
    soil.onBeforeCompile = s => { s.uniforms.grain = { value: grain }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D grain;').replace('#include <map_fragment>', '#include <map_fragment>\n float g1 = texture2D(grain, vUv * 78.).r, g2 = texture2D(grain, vUv * 13.7 + .31).r; diffuseColor.rgb *= mix(.66, 1.36, g1) * mix(.84, 1.17, g2);'); };
    const flat = new T3.Mesh(new T3.PlaneGeometry(WIDE, WIDE), soil); flat.rotation.x = -Math.PI / 2; flat.position.set(X0 + WIDE / 2, 0, Z0 + WIDE / 2); flat.receiveShadow = true; scene.add(flat);
    const out = new T3.Mesh(new T3.RingGeometry(1, 1400, 40, 1), K.stuff({ vertexColors: false, color: '#8f8757' })); out.rotation.x = -Math.PI / 2; out.position.set(0, -0.06, 0); scene.add(out);

    /* ---------- sacks ---------- */
    const weave = K.picture(256, 256, function (g, w, h) {
      K.dots(g, w, h, function (x, y) {
        const a = (x >> 1) & 1, b = (y >> 1) & 1, end = Math.pow(Math.abs(x / w * 2 - 1), 6), crease = Math.abs(Math.sin(y / 256 * TAU * 9 + K.noise(x / 22, y / 14) * 7)) * end * 46, soft = (K.noise(x / 26, y / 18) - 0.5) * 34 + (K.noise(x / 60 + 9, y / 7) - 0.5) * 22;
        const c = 216 + (a ^ b ? 11 : -13) + (rnd() - 0.5) * 24 + soft - crease; return [c, c * 0.985, c * 0.945];
      });
      g.strokeStyle = 'rgba(70,48,28,.6)'; g.lineWidth = 1.6; g.setLineDash([5, 4]); [13, 243].forEach(x => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 2, h); g.stroke(); });
      g.setLineDash([]); g.strokeStyle = 'rgba(70,48,28,.3)'; g.beginPath(); g.moveTo(0, 176); g.lineTo(w, 180); g.stroke();
    });
    const cloth = K.stuff({ map: weave }), BROWN = ['#c3a582', '#cbb08e', '#b89a76', '#d1b897', '#bf9f78', '#ad906e', '#c8aa84'];
    const fine = K.sack(6, 4, 4, true), plain = K.sack(3, 2, 1, true), whole = K.sack(6, 4, 4, false), brown = () => BROWN[Math.floor(rnd() * BROWN.length)];
    const EAST = [0, 1, 0, -1], SOUTH = [1, 0, -1, 0];
    /** the sacks of one side of a pile, course by course */
    function side(p, s, from, to, o) {
      o = o || {}; const list = [], sx = EAST[s], sz = SOUTH[s], base = o.half || HALF, back = o.back === undefined ? BACK : o.back;
      for (let k = from; k < to; k++) {
        const w = base - Math.max(0, k - (o.wall === undefined ? WALL : o.wall)) * back, n = Math.max(1, Math.round(2 * w / 0.99)), gap = 2 * w / n; if (w < 0.3) break;
        for (let i = 0; i < n; i++) {
          const t = -w + (i + 0.5) * gap + (k % 2 ? 0.24 : -0.24) * gap * (n > 1 ? 1 : 0) + between(-0.035, 0.035), d = w - 0.3 + between(-0.03, 0.03);
          if (o.skip && o.skip(t, k)) continue;
          list.push([p.x + sx * d + sz * t, FOOT + STEP / 2 + k * STEP + between(-0.012, 0.012), p.z + sz * d - sx * t, s * Math.PI / 2 + between(-0.05, 0.05), between(-0.07, 0.05), between(-0.03, 0.03), [gap / 0.99, between(0.95, 1.07), 1], brown()]);
        }
      }
      return list;
    }
    const pile = (p, s, from, to, o) => K.many(side(p, s, from, to, o), cloth, { near: fine, far: plain, reach: 11, face: [EAST[s], SOUTH[s], p.x + EAST[s] * 0.5, p.z + SOUTH[s] * 0.5] });
    for (let s = 0; s < 4; s++) { pile(half, s, 0, BUILT); pile(bare, s, 0, 37); }
    pile(open, 0, 0, 37);
    /* the deck of the half-built pyramid: sacks side by side, and the next course begun on its north part */
    const deck = [], room = ROOM;
    for (let z = -room + 0.3; z < room - 0.1; z += 0.62) for (let x = -room + 0.5; x < room - 0.3; x += 1.03) deck.push([half.x + x + between(-0.05, 0.05), DECK - STEP / 2 + 0.01, half.z + z, between(-0.06, 0.06), 0, 0, 1, brown()]);
    for (let z = -room + 0.3; z < -0.6; z += 0.62) for (let x = -room + 0.5; x < room - 0.3; x += 1.03) if (z < -2.4 || x > 2.6) deck.push([half.x + x + between(-0.05, 0.05), DECK + STEP / 2, half.z + z, between(-0.07, 0.07), 0, 0, 1, brown()]);
    K.many(deck, cloth, { near: K.sack(5, 2, 3, true), far: K.sack(3, 1, 2, true), reach: 10 });
    const inside = K.heap(), DARK = '#4d3826', cone = new T3.CylinderGeometry(0, Math.SQRT2, 1, 4, 1); cone.rotateY(Math.PI / 4);
    const core = (HALF - 0.42) * 2, crown = TOP - EAVE - 0.35;
    [bare, open].forEach(p => inside.box(core, EAVE, core, p.x, FOOT + EAVE / 2 - 0.06, p.z, DARK).put(cone, DARK, p.x, FOOT + EAVE + crown / 2 - 0.1, p.z, null, [HALF - 0.42, crown, HALF - 0.42]));
    inside.box(core, EAVE, core, half.x, FOOT + EAVE / 2 - 0.06, half.z, DARK).box(room * 2 - 0.84, DECK - FOOT - 0.2, room * 2 - 0.84, half.x, FOOT + (DECK - FOOT) / 2 - 0.1, half.z, DARK);

    /* two stairs of sacks lean against the half-built pyramid. The men climb the one in front, as in the photo of 1963; that they come down on another one, in the west, is a guess.
       a: along the wall, b: away from the wall; the stair falls from a = 0 to a = RUN */
    const RUN = 9.7, BROAD = 1.6, LAND = 2.1, SOUTHWALL = FRONT + HALF, WESTWALL = half.x - HALF;
    const stairs = [{ put: (a, b) => [1.9 + a, SOUTHWALL + b], from: (x, z) => [x - 1.9, z - SOUTHWALL], along: 0, face: Math.PI / 2 }, { put: (a, b) => [WESTWALL - b, 24.5 + a], from: (x, z) => [z - 24.5, WESTWALL - x], along: Math.PI / 2, face: 0 }];
    stairs.forEach(function (s) {
      const l = [], high = k => FOOT + STEP / 2 + k * STEP - 0.02, tread = RUN / BUILT;
      for (let k = 0; k < BUILT; k++) {
        const end = RUN - (k + 1) * tread + 0.62;
        [0.4, 1.2].forEach(b => { const q = s.put(end - 0.31, b + between(-0.03, 0.03)); l.push([q[0], high(k), q[1], s.along + Math.PI / 2 + between(-0.06, 0.06), 0, 0, [0.86, 1, 1.02], brown()]); });
        for (let a = end - 1.12 - (k % 2) * 0.45; a > -LAND; a -= 0.99) { const q = s.put(a, BROAD - 0.32 + between(-0.03, 0.03)); l.push([q[0], high(k), q[1], s.along + between(-0.05, 0.05), 0, 0, 1, brown()]); }
        if (k >= WALL) for (let a = -0.3; a > -LAND; a -= 0.62) for (let b = 0.5; b > -(HALF - ROOM); b -= 0.99) if (k === BUILT - 1 || a < -LAND + 0.62) { const q = s.put(a, b); l.push([q[0], high(k), q[1], s.along + Math.PI / 2 + between(-0.05, 0.05), 0, 0, 1, brown()]); }
        for (let b = 0.32; b < BROAD - 0.4; b += 0.62) { const q = s.put(-LAND + 0.5, b); l.push([q[0], high(k), q[1], s.along + between(-0.05, 0.05), 0, 0, 1, brown()]); }
      }
      K.many(l, cloth, { near: whole, far: K.sack(3, 1, 2, true), reach: 11 });
      for (let k = 1; k < BUILT; k++) { const long = RUN - (k + 1) * tread + LAND - 0.1, q = s.put(-LAND + 0.15 + long / 2, BROAD / 2 - 0.12); if (long > 0.4) inside.box(long, STEP + 0.02, BROAD - 0.3, q[0], high(k) - 0.04, q[1], DARK, [0, s.along, 0]); }
    });
    /** the height of a stair at a place, or nothing */
    const stairAt = function (x, z) { for (const s of stairs) { const [a, b] = s.from(x, z); if (b > -(HALF - ROOM) - 0.1 && b < BROAD && a > -LAND && a <= 0.05) return DECK; if (b >= 0 && b < BROAD && a > 0 && a < RUN) return FOOT + (DECK - FOOT) * (1 - a / RUN); } return 0; };

    /* ---------- stone bases ---------- */
    near.concat(pads).forEach(function (p) {
      const c = '#a0917b', e = '#b9aa91', r = HALF + 0.55; inside.box(r * 2, FOOT + 0.3, r * 2, p.x, (FOOT - 0.3) / 2, p.z, p === pads[0] ? '#94866f' : c);
      [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(d => inside.box(d[0] ? 0.34 : r * 2 + 0.2, FOOT + 0.36, d[0] ? r * 2 + 0.2 : 0.34, p.x + d[0] * r, (FOOT - 0.24) / 2, p.z + d[1] * r, e));
    });

    /* ---------- green sheets ---------- */
    const canvasCloth = K.picture(512, 512, function (g, w, h) {
      K.dots(g, w, h, function (x, y) { const n = K.cloudy(x / 60, y / 90, 4) - 0.5, m = K.noise(x / 5, y / 5) - 0.5, band = (Math.floor(y / 86) % 2) * 7, s = 1 + n * 0.5 + m * 0.08; return [(84 + band) * s, (106 + band) * s, (89 + band * 0.8) * s]; });
      for (let y = 0; y < h; y += 86) { g.fillStyle = 'rgba(28,40,32,.34)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(196,212,196,.14)'; g.fillRect(0, y + 2.4, w, 1.6); }
      for (let x = 20; x < w; x += 256) for (let y = 0; y < h; y += 86) { const d = ((y / 86) % 3) * 90; g.fillStyle = 'rgba(28,40,32,.22)'; g.fillRect((x + d) % w, y, 1.6, 86); }
      for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * h, l = between(30, 110), s = between(0.08, 0.3); g.save(); g.translate(x, y); g.scale(s, 1); const q = g.createRadialGradient(0, 0, 0, 0, 0, l), c = i % 3 ? '200,212,188' : '30,44,34'; q.addColorStop(0, 'rgba(' + c + ',.13)'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(-l, -l, l * 2, l * 2); g.restore(); }
    }, { repeat: true });
    const tarp = K.stuff({ map: canvasCloth, side: T3.DoubleSide });
    /** a sheet over one side; cut(v) says how far it reaches, from -1 to 1 */
    function drape(p, s, fine, cut) {
      const nu = fine ? (level ? 24 : 14) : 3, low = fine ? 4 : 1, nv = fine ? (level ? 16 : 10) : 2, edge = 0.32, P = [], C = [], U = [], I = [], w0 = HALF + 0.42, sx = EAST[s], sz = SOUTH[s], q = p.x * 0.37 + s * 5.1 + p.z * 0.11;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const v = j <= low ? j / low * edge : edge + (j - low) / (nv - low) * (1 - edge), a = Math.min(1, v / edge), b = Math.max(0, (v - edge) / (1 - edge)), end = cut ? cut(v) : 1, u = mix(-1, end, i / nu), w = w0 * (1 - b) + 0.14 + 0.2 * (1 - a), y = 0.12 + a * (EAVE + 0.3) + b * (TOP - EAVE + 0.12), mid = Math.min(1, (1 - Math.abs(u)) * 6), fold = fine ? Math.sin(u * w * 3.2 + q * 9 + K.noise(u * 4 + q, v * 3) * 5) * (b ? 0.05 : 0.13 * (1.15 - a * 0.7)) * mid : 0;
        const sag = fine ? (K.noise(u * 3 + q + 9, v * 4 + q) - 0.42) * 0.55 * mid : 0, hem = j === 0 && fine ? K.noise(u * 9 + q, 3) * 0.5 * mid : 0, d = w + fold + sag + (cut && i === nu ? 0.16 : 0);
        P.push(p.x + sx * d + sz * u * w, y + hem + FOOT * 0.6, p.z + sz * d - sx * u * w); const c = (0.86 + 0.24 * K.noise(u * 2 + q * 3, v * 3 + q)) * (cut && i >= nu - 1 ? 0.82 : 1); C.push(c, c, c); U.push(u * w / 9 + q, v * 1.15 + q);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
    }
    const sheets = K.heap(), distant = K.heap(), all4 = [0, 1, 2, 3];
    near.filter(p => p.kind === 'cover').forEach(p => all4.forEach(s => sheets.put(drape(p, s, Math.abs(p.x) < 80), '#ffffff', 0, 0, 0)));
    all4.slice(1).forEach(s => sheets.put(drape(open, s, true), '#ffffff', 0, 0, 0)); sheets.put(drape(open, 0, true, v => -0.56 + v * 0.5 + Math.sin(v * 9) * 0.05), '#ffffff', 0, 0, 0);
    far.forEach(p => all4.forEach(s => distant.put(drape(p, s, false), '#ffffff', 0, 0, 0)));
    sheets.mesh(tarp); distant.mesh(tarp, { cast: false, receive: false });
    /* a sheet spread on the ground for the men at the foot, and two rolled ones */
    const mat = K.heap(), cloth2 = new T3.PlaneGeometry(9, 5, 18, 10); cloth2.rotateX(-Math.PI / 2); for (let i = 0, a = cloth2.attributes.position; i < a.count; i++) a.setY(i, 0.05 + K.noise(a.getX(i) * 0.9 + 9, a.getZ(i) * 0.9 + 9) * 0.1); cloth2.computeVertexNormals();
    mat.put(cloth2, '#dfe6df', 11, 0, 37, [0, 0.08, 0]); mat.mesh(tarp);
    [[-41, 0.3, 37.4, 0.4], [-39.6, 0.28, 38.6, 0.2], [52, 0.3, 36.6, 1.7]].forEach(r => inside.tube(0.21, 3, r[0], 0.21, r[2], '#566c5b', [0, r[3], Math.PI / 2]));

    /* ---------- the small piles, and loose sacks ---------- */
    const DROP = (function () { const a = [0.7, 30.4], b = [-0.9, 26.6], t = Math.atan2(b[0] - a[0], b[1] - a[1]); return { x: b[0] + Math.sin(t) * 0.62, z: b[1] + Math.cos(t) * 0.62, turn: t + Math.PI / 2 }; })();
    const heapAt = { x: 15.4, z: 40.2 }, piles = [heapAt, { x: 52, z: 41 }, { x: 56.6, z: 41.5 }, { x: -60, z: 41 }]; piles.forEach(h => { for (let s = 0; s < 4; s++) K.many(side(h, s, 0, 6, { half: 1.6, back: 0.02, wall: 0 }).map(d => { d[1] -= FOOT; return d; }), cloth, { near: fine, far: plain, reach: 12, face: [EAST[s], SOUTH[s], h.x, h.z] }); });
    const loose = [[DROP.x, DECK + 0.17, DROP.z, DROP.turn, 0.05, 0, 1, BROWN[1]], [DROP.x - 0.9, DECK + 0.15, DROP.z - 0.5, 0.1, 0, 0, 1, BROWN[4]]]; piles.forEach(h => { for (let x = -1.1; x < 1.3; x += 1.03) for (let z = -1.25; z < 1.4; z += 0.62) loose.push([h.x + x, 1.66, h.z + z, between(-0.1, 0.1), 0, 0, 1, brown()]); });
    [[8.7, 0.17, 38.3, 0.5], [9.6, 0.17, 38.8, 1.2], [9, 0.46, 38.5, 0.9], [27.4, 0.17, 38.2, 0.2], [28.3, 0.17, 37.9, 1.1], [17.6, 0.17, 7.6, 0.3], [18.6, 0.17, 7.8, 0.1], [18.1, 0.47, 7.7, 0.4], [20, 0.17, 7.4, 1.3], [16.3, 0.17, 7.2, 0.9]].forEach(d => loose.push([d[0], d[1], d[2], d[3], 0, 0, 1, brown()]));

    /* ---------- the lorry ---------- */
    const lorry = { x: 23.6, z: 43.4, turn: -0.22 }, L = K.heap(), RED = '#a63a2c', WOOD = '#7d5f40', TYRE = '#26241f';
    L.box(2.1, 0.22, 7.4, 0, 0.78, 0.2, '#3a342c').box(1.95, 0.95, 1.5, 0, 1.36, 2.55, RED).box(1.5, 0.62, 1.25, 0, 1.18, 3.75, RED).box(1.9, 0.78, 1.32, 0, 2.18, 2.42, RED).box(1.62, 0.5, 0.06, 0, 2.2, 3.1, '#1d2328', [-0.08, 0, 0]).box(2.0, 0.12, 1.5, 0, 2.6, 2.42, '#8f3024');
    [-1, 1].forEach(s => { L.box(0.06, 0.46, 0.84, s * 0.96, 2.2, 2.44, '#1d2328').box(0.42, 0.5, 1.35, s * 0.86, 0.98, 3.68, '#8f3024').ball(0.13, s * 0.62, 1.3, 4.4, '#d8d2bd').box(0.07, 1.0, 5.0, s * 1.08, 1.5, -0.95, WOOD); for (let k = 0; k < 5; k++) L.box(0.1, 1.15, 0.1, s * 1.12, 1.5, -3.2 + k * 1.12, '#5f472f'); [[3.55], [-1.5], [-2.55]].forEach(z => L.tube(0.5, 0.3, s * 0.9, 0.5, z[0], TYRE, [0, 0, Math.PI / 2], undefined, 14).tube(0.2, 0.32, s * 0.9, 0.5, z[0], '#8a8576', [0, 0, Math.PI / 2])); });
    L.box(2.2, 0.12, 5.1, 0, 0.98, -0.95, WOOD).box(2.2, 1.1, 0.08, 0, 1.5, 1.6, WOOD).box(1.3, 0.4, 0.1, 0, 1.08, 4.4, '#cfc8b2').box(2.0, 0.14, 0.14, 0, 0.72, 4.5, '#cfc8b2');
    const lm = new T3.Matrix4().makeRotationY(lorry.turn + Math.PI / 2).setPosition(lorry.x, 0, lorry.z); L.turn(lm);
    const spot = new T3.Vector3(); for (let z = -3.0; z < 1.2; z += 0.66) for (let x = -0.5; x < 0.7; x += 1.02) for (let k = 0; k < (z < -1.7 ? 1 : z < 0 ? 2 : 4); k++) { spot.set(x, 1.2 + k * 0.3, z).applyMatrix4(lm); loose.push([spot.x, spot.y, spot.z, lorry.turn + Math.PI / 2 + between(-0.08, 0.08), 0, 0, 1, brown()]); }

    /* ---------- the railway: track, three covered wagons ---------- */
    const RAIL = -2, wagons = [8, 18.9, 29.8], T = K.heap(), OX = '#77432f', OX2 = '#693a29';
    [-1, 1].forEach(s => T.box(700, 0.13, 0.07, 0, 0.2, RAIL + s * 0.533, '#6f655a'));
    const ties = []; for (let x = -118; x < 118; x += 0.78) ties.push([x, 0.08, RAIL, between(-0.02, 0.02), 0, 0, [0.24, 0.14, 1.95], '#5a4736']);
    const cube = new T3.BoxGeometry(1, 1, 1), one = new Float32Array(cube.attributes.position.count * 3).fill(1); cube.setAttribute('color', new T3.BufferAttribute(one, 3)); K.many(ties, K.stuff({}), { near: cube, cast: false });
    wagons.forEach(function (x, n) {
      const door = n === 1 ? 1.5 : 0, wide = 9.6, side = (wide - 2 * door) / 2; T.box(wide, 0.24, 2.3, x, 0.95, RAIL, '#3b332b').box(wide, 0.1, 2.44, x, 1.1, RAIL, '#54402f');
      [-1, 1].forEach(function (s) {
        if (door && s > 0) { T.box(side, 2.1, 0.08, x - door - side / 2, 2.2, RAIL + 1.2, OX).box(side, 2.1, 0.08, x + door + side / 2, 2.2, RAIL + 1.2, OX).box(2.9, 1.95, 0.07, x + door + 1.5, 2.2, RAIL + 1.31, OX2); } else T.box(wide, 2.1, 0.08, x, 2.2, RAIL + s * 1.2, OX).box(2.7, 1.95, 0.07, x, 2.2, RAIL + s * 1.29, OX2);
        T.box(0.08, 2.3, 2.44, x + s * wide / 2, 2.25, RAIL, OX); for (let k = -4; k < 5; k++) if (Math.abs(k) > 1) T.box(0.09, 2.1, 0.07, x + k * 1.15, 2.2, RAIL + s * 1.26, OX2);
        [-1, 1].forEach(e => T.tube(0.42, 0.12, x + s * 3.1 + e * 0.75, 0.62, RAIL + 0.56, '#2f2a25', [Math.PI / 2, 0, 0], undefined, 14).tube(0.42, 0.12, x + s * 3.1 + e * 0.75, 0.62, RAIL - 0.56, '#2f2a25', [Math.PI / 2, 0, 0], undefined, 14).tube(0.13, 0.5, x + s * (wide / 2 + 0.25), 0.98, RAIL + e * 0.7, '#3b332b', [0, 0, Math.PI / 2])); T.box(2.5, 0.3, 0.12, x + s * 3.1, 0.72, RAIL + 0.72, '#3b332b').box(2.5, 0.3, 0.12, x + s * 3.1, 0.72, RAIL - 0.72, '#3b332b');
      });
      const roof = new T3.CylinderGeometry(1.32, 1.32, wide + 0.2, 14, 1, false, 0, Math.PI); roof.rotateZ(Math.PI / 2); T.put(roof, '#8b877b', x, 3.22, RAIL, null, [1, 0.42, 1]);
      if (door) { T.box(2 * door, 0.06, 2.3, x, 3.2, RAIL, '#2a211a').box(wide - 0.2, 2, 0.05, x, 2.2, RAIL - 1.12, '#2f241b'); for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) loose.push([x - door - 1.4 + i * 0.75, 1.3 + k * 0.3, RAIL - 0.55 + (k % 2) * 0.12, Math.PI / 2 + between(-0.1, 0.1), 0, 0, 1, brown()]); T.box(0.75, 0.07, 3.1, x, 0.62, RAIL + 2.6, WOOD, [0.36, 0, 0]); }
    });

    /* ---------- the clerk's table, the store, the gate ---------- */
    const desk = { x: 19.4, z: 38.7 }, pairs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    inside.box(1.5, 0.06, 0.8, desk.x, 0.8, desk.z, '#7a5c3e').box(0.5, 0.03, 0.36, desk.x - 0.15, 0.85, desk.z - 0.05, '#e9e3cf').box(0.3, 0.09, 0.22, desk.x + 0.45, 0.87, desk.z - 0.15, '#5b2d25'); pairs.forEach(d => inside.box(0.07, 0.78, 0.07, desk.x + d[0] * 0.66, 0.39, desk.z + d[1] * 0.32, '#6a4f35'));
    inside.box(0.5, 0.06, 0.46, desk.x - 0.2, 0.47, desk.z - 0.85, '#7a5c3e').box(0.5, 0.5, 0.05, desk.x - 0.2, 0.75, desk.z - 1.08, '#7a5c3e'); pairs.forEach(d => inside.box(0.05, 0.47, 0.05, desk.x - 0.2 + d[0] * 0.21, 0.235, desk.z - 0.85 + d[1] * 0.19, '#6a4f35'));
    const shed = { x: 66, z: 56, w: 34, d: 11 }, iron = K.picture(128, 64, (g, w, h) => K.dots(g, w, h, (x, y) => { const r = Math.sin(x / w * TAU * 8) * 22, n = K.cloudy(x / 20, y / 8, 3), rust = clamp((n - 0.52) * 4, 0, 1); return [mix(166 + r, 142 + r * 0.6, rust), mix(168 + r, 104 + r * 0.5, rust), mix(164 + r, 76 + r * 0.4, rust)]; }), { repeat: [7, 1] });
    const S = K.heap(); S.box(shed.w, 4, shed.d, shed.x, 2, shed.z, '#d8d0bb').box(shed.w + 0.1, 0.5, shed.d + 0.1, shed.x, 0.25, shed.z, '#a08e74');
    [-10, 0, 10].forEach(x => S.box(3.2, 3, 0.1, shed.x + x, 1.55, shed.z - shed.d / 2 - 0.03, '#4c5a4a').box(3.5, 0.16, 0.2, shed.x + x, 3.12, shed.z - shed.d / 2 - 0.03, '#b9b09a')); [-5, 5, 14, -14].forEach(x => S.box(1.3, 0.6, 0.1, shed.x + x, 3.1, shed.z - shed.d / 2 - 0.03, '#3a3630'));
    const gable = new T3.CylinderGeometry(1, 1, shed.w, 3); gable.rotateZ(Math.PI / 2); gable.rotateX(Math.PI / 2); S.mesh(K.stuff({}));
    const lid = K.heap(); [-1, 1].forEach(s => { const g = new T3.PlaneGeometry(shed.w + 1.4, 6.7); lid.put(g, '#ffffff', shed.x, 5.16, shed.z + s * 2.95, [-Math.PI / 2 + s * 0.38, 0, 0]); }); lid.mesh(K.stuff({ map: iron, side: T3.DoubleSide }));
    [-1, 1].forEach(s => { const t = new T3.Shape(); t.moveTo(-shed.d / 2, 0); t.lineTo(shed.d / 2, 0); t.lineTo(0, 2.3); const g = new T3.ShapeGeometry(t); g.rotateY(s * Math.PI / 2); inside.put(g, '#cfc6b0', shed.x + s * shed.w / 2, 4, shed.z); });
    [[-54, 65], [-46, 65]].forEach(p => inside.box(0.7, 2.1, 0.7, p[0], 1.05, p[1], '#cbbfa5').box(0.86, 0.18, 0.86, p[0], 2.16, p[1], '#a5957b'));
    for (let x = -80; x < 86; x += 3.4) if ((x < -55 || x > -45) && Math.abs(x - shed.x) > 18) inside.box(0.12, 1.3, 0.12, x, 0.65, 65, '#6a553c');
    [0.55, 1.05].forEach(y => { inside.box(26, 0.02, 0.02, -67.5, y, 65, '#5d564c').box(93, 0.02, 0.02, 1.2, y, 65, '#5d564c'); });

    /* ---------- trees, grass and what stands on the horizon ---------- */
    const LEAF = ['#4a6034', '#546b3a', '#41562f', '#5d7340', '#4e6637'], CROWN = [[0, 4.2, 0, 1.9, 0], [1.3, 3.6, 0.5, 1.35, 1], [-1.2, 3.7, -0.5, 1.45, 2], [0.3, 3.5, -1.4, 1.3, 3], [-0.4, 3.4, 1.4, 1.25, 4], [0.2, 5.3, 0.1, 1.2, 3]];
    function tree(fine) {
      const H = K.heap(), leaf = new T3.IcosahedronGeometry(1, fine ? 1 : 0); H.tube(0.22, 2.6, 0, 1.3, 0, '#5d4a38', [0.04, 0, 0.05], 0.13, fine ? 6 : 4); (fine ? CROWN : CROWN.slice(0, 3)).forEach(b => H.put(leaf, LEAF[b[4]], b[0], b[1], b[2], null, [b[3], b[3] * 0.78, b[3]]));
      const g = H.geo(), p = g.attributes.position, c = g.attributes.color;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 2) { const k = 0.95 + 0.5 * clamp((y - 2.4) / 3.4, 0, 1) + (K.noise(p.getX(i) * 3 + 9, p.getZ(i) * 3 + y) - 0.5) * 0.3, j = 0.2 * (K.noise(p.getX(i) * 2 + 20, y * 2 + 5) - 0.5); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); p.setXYZ(i, p.getX(i) * (1 + j), y * (1 + j * 0.4), p.getZ(i) * (1 + j)); } }
      return g;
    }
    const woods = [], wild = []; for (let i = 0; i < 26; i++) woods.push([between(-118, 118), 0, between(74, 104), rnd() * TAU, 0, 0, between(0.9, 1.7)]);
    for (let i = 0; i < 12; i++) woods.push([between(86, 116) * (i % 2 ? 1 : -1), 0, between(44, 70), rnd() * TAU, 0, 0, between(0.9, 1.6)]); [[-58, 71], [-39, 72], [88, 46]].forEach(p => woods.push([p[0], 0, p[1], rnd() * TAU, 0, 0, 1.6]));
    for (let i = 0; i < 230; i++) { const a = rnd() * TAU, r = between(190, 420), k = r / 230; wild.push([Math.sin(a) * r, -0.6 * k, Math.cos(a) * r - 20, rnd() * TAU, 0, 0, [between(1.7, 3) * k, between(1, 1.8) * k, between(1.7, 3) * k]]); }
    K.many(woods, K.stuff({}), { near: tree(true), cast: false, receive: false, wide: 8 }); K.many(wild, K.stuff({}), { near: tree(false), cast: false, receive: false, wide: 20 });
    const blade = []; { const P = [], C = [], M = [], I = []; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.3, r = 0.05 + (k % 2) * 0.05, l = 0.09 + (k % 3) * 0.045, w = 0.013, x = Math.sin(a) * r, z = Math.cos(a) * r, i = P.length / 3; P.push(x - w * Math.cos(a), 0, z + w * Math.sin(a), x + w * Math.cos(a), 0, z - w * Math.sin(a), x + Math.sin(a) * l * 0.55, l, z + Math.cos(a) * l * 0.55); C.push(0.7, 0.74, 0.6, 0.7, 0.74, 0.6, 1.15, 1.15, 0.95); for (let q = 0; q < 3; q++) M.push(0, 1, 0); I.push(i, i + 1, i + 2, i + 2, i + 1, i); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(M, 3)); g.setIndex(I); blade.push(g); }
    const worn = (x, z) => inPads(x, z, 1.4) || Math.abs(z - RAIL) < 2.4 || lanes.some(l => { const a = l[0], b = l[1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < l[2] * 0.62; }) || (Math.abs(x - shed.x) < 19 && Math.abs(z - shed.z) < 8);
    const green = K.stuff({}), GRASS = ['#a39c62', '#b5a86c', '#8d9356', '#c0ae7a']; let tufts = [];
    for (let cx = -80; cx < 88; cx += 28) for (let cz = -44; cz < 72; cz += 29) { const l = [], n = level > 1 ? 950 : 380; for (let i = 0; i < n; i++) { const x = cx + rnd() * 28, z = cz + rnd() * 29; if (!worn(x, z) && K.noise(x / 5, z / 5) > 0.34) l.push([x, 0, z, rnd() * TAU, 0, 0, between(0.7, 1.6), GRASS[i % 4]]); } if (l.length) tufts.push(K.many(l, green, { near: blade[0], cast: false, gone: 24 })); }
    /* Dala Hill, Goron Dutse and the minarets of the central mosque, to the west; where they stand from here is a guess */
    const haze = K.heap(), H1 = '#a7aba3', H2 = '#b1b4ac', bump = (w, h, d, x, z, c, flat2) => { const g = new T3.SphereGeometry(1, 20, 8, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, Math.min(y, flat2) / flat2 * (1 - 0.06 * K.noise(i * 0.7, 3))); } haze.put(g, c, x, -1, z, null, [w, h, d]); };
    bump(120, 34, 70, -690, -210, H1, 0.55); bump(170, 38, 90, -860, -40, H2, 0.6);
    [-1, 1].forEach(s => haze.tube(4.5, 50, -760 + s * 20, 25, 140, '#d6d6cd', null, 3.6, 8).tube(6, 4, -760 + s * 20, 42, 140, '#cfcfc6', null, 6, 8).tube(2.6, 9, -760 + s * 20, 54, 140, '#c4c6bd', null, 0.4, 8)); haze.box(70, 15, 40, -770, 7, 150, '#d3d3ca').ball(12, -770, 16, 150, '#a9b7a7');
    for (let i = 0; i < 70; i++) haze.box(between(8, 24), between(5, 9), 10, -640 + between(-60, 60), 3, between(-340, 330), i % 3 ? '#b3ab9a' : '#bfb8a8');
    haze.mesh(new T3.MeshBasicMaterial({ vertexColors: true, fog: false }), { cast: false, receive: false });

    /* ---------- people ---------- */
    const folk = K.people(52), SHIRT = ['#d8d0bd', '#c98f8a', '#8f8a6a', '#a9a79c', '#b9a57f', '#7e8794', '#d2c6a8', '#8b6f58'], SHORT = ['#4b4a3c', '#33405c', '#6b5d45', '#3f3b34', '#7a7260'], pick = a => a[Math.floor(rnd() * a.length)];
    const man = o => folk.add(Object.assign({ top: pick(SHIRT), bot: pick(SHORT) }, o)), carriers = [];
    const upDrop = [0.17, 0.62], up = K.round([[14, 38.4, 1.7, true], [12.7, 35.1, 0, true], [11.2, 34.75, 0, true], [1.2, 34.75, 0, true], [0.7, 30.4, 0, true], [-0.9, 26.6, 2, false], [-3.6, 23.9, 0, false], [-7.1, 23.6, 0, false], [-7.25, 34.6, 0, false], [-6, 37.6, 0, false], [0, 40.6, 0, false], [9, 41.8, 0, false]], 1.2), COUNT = 11;
    for (let i = 0; i < COUNT; i++) carriers.push({ m: man({ long: i % 4 === 1 }), way: up, drop: upDrop, take: 1.66, off: up.all / COUNT * i });
    const railDrop = [1.62, 1.3], rails = K.round([[18.6, 6.4, 1.8, true], [18.9, 2.6, 0, true], [18.9, 0.9, 1.5, false], [21.4, 3, 0, false], [21, 6.4, 0, false]], 1.1); for (let i = 0; i < 4; i++) carriers.push({ m: man({}), way: rails, drop: railDrop, take: 0.47, off: rails.all / 4 * i });
    const walkers = [[[-76, 4.2], [80, 4.6], 0.95], [[80, 5.8], [-76, 5.4], 1.05], [[-76, 67.6], [84, 67.2], 1.1], [[84, 68.8], [-76, 69], 1]].map((w, i) => { const r = K.round([[w[0][0], w[0][1]], [w[1][0], w[1][1]]], w[2]); return { m: man(i % 2 ? { gown: 1, top: ['#e4dfd0', '#7f93ad'][i >> 1], cap: '#efe9da', long: 1 } : {}), way: r, off: r.all * (0.12 + i * 0.17) }; });
    const layers = [[-1.4, 20.6, 0.3], [2.6, 21.2, 0.5], [6.6, 24.4, -1.4]].map((p, i) => ({ m: man({ x: p[0], z: p[1], y0: DECK + STEP, turn: p[2] }), off: i * 1.9 }));
    man({ x: desk.x - 0.2, z: desk.z - 0.8, sit: 1, top: '#ddd6c2', long: 1, bot: '#4b4a3c', bow: 0.2, lift: 0.17 }); man({ x: desk.x + 1.5, z: desk.z + 0.5, turn: -1.9, gown: 1, top: '#e6e0cf', cap: '#8d3b34', long: 1 });
    const back = new T3.Vector3(0.1, 0, -2.9).applyMatrix4(lm); man({ x: back.x, z: back.z, y0: 1.05, turn: lorry.turn - Math.PI / 2, bow: 0.55 }); const tail = new T3.Vector3(0.7, 0, -4.3).applyMatrix4(lm); man({ x: tail.x, z: tail.z, turn: lorry.turn + Math.PI / 2, lift: 0.55 });
    const last = man({ x: 34, z: FRONT + 0.1, y0: FOOT + TOP + 0.02, turn: 0.2, lift: 0.95, top: '#d8d0bd' });
    [[29.6, 38.4, 3.0], [31.2, 39.3, 3.05], [35.4, 38.8, 3.2], [36.6, 39.6, 3.3], [33, 40.6, 3.12]].forEach((p, i) => man({ x: p[0], z: p[1], turn: p[2], gown: i === 1 || i === 3, cap: i % 2 ? '#e9e3d2' : 0, long: i > 1, lift: i === 2 ? 0.55 : 0 }));
    man({ x: -33.4, z: 46.2, turn: 2.92, top: '#e9e6da', bot: '#8d8a78', skin: '#c99a7c', long: 1, lift: 0.62, size: 1.03 }); man({ x: -31.6, z: 46.9, turn: 2.8, gown: 1, top: '#7fa3bd', skin: '#cfa285', size: 0.95 }); man({ x: -30.2, z: 45.6, turn: -2.5, gown: 1, top: '#ece6d4', cap: '#efe9da', long: 1 });
    [[-73.6, 34.8, 0.4], [-71.8, 35.4, -0.2], [57, 35.6, 0.2]].forEach(p => man({ x: p[0], z: p[1], turn: p[2] + Math.PI, lift: 0.6 }));
    inside.box(0.16, 0.1, 0.09, -33.5, 1.53, 45.86, '#22201d');

    const loads = new T3.InstancedMesh(whole, cloth, 20), M4 = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(0, 0, 0, 'YXZ'), v = new T3.Vector3(), s1 = new T3.Vector3(1, 1, 1), c1 = new T3.Color(); loads.frustumCulled = false; loads.castShadow = false; for (let i = 0; i < 20; i++) loads.setColorAt(i, c1.set(BROWN[i % BROWN.length])); scene.add(loads);
    K.many(loose, cloth, { near: whole, far: plain, reach: 14 });
    inside.mesh(K.stuff({})); L.mesh(K.stuff({})); T.mesh(K.stuff({}));

    /* ---------- where one may walk ---------- */
    const cheb = (p, x, z) => Math.max(Math.abs(x - p.x), Math.abs(z - p.z));
    const ground = function (x, z) {
      let y = 0; for (const p of pads) if (cheb(p, x, z) < HALF + 0.7) y = FOOT; for (const p of near) if (cheb(p, x, z) < HALF + 0.7) y = FOOT;
      if (cheb(half, x, z) < ROOM) return DECK; return stairAt(x, z) || y;
    };
    const inLorry = (x, z, r) => { const a = lorry.turn + Math.PI / 2, dx = x - lorry.x, dz = z - lorry.z, u = dx * Math.cos(a) - dz * Math.sin(a), w = dx * Math.sin(a) + dz * Math.cos(a); return Math.abs(u) < 1.2 + r && w > -3.6 - r && w < 4.6 + r; };
    const free = function (x, z) {
      if (x < -79 || x > 83 || z < -44 || z > 71.5) return false;
      for (const p of near) if (cheb(p, x, z) < HALF + 0.6 && !(p === half && (cheb(p, x, z) < ROOM - 0.35 || stairAt(x, z)))) return false;
      if (Math.abs(z - RAIL) < 1.75 && x > 2.7 && x < 35.2) return false; if (inLorry(x, z, 0.5) || piles.some(h => cheb(h, x, z) < 2.1)) return false;
      if (Math.abs(x - desk.x) < 1.15 && z > desk.z - 1.5 && z < desk.z + 0.8) return false; if (Math.abs(x - shed.x) < shed.w / 2 + 0.5 && Math.abs(z - shed.z) < shed.d / 2 + 0.6) return false;
      if (Math.abs(z - 65) < 0.35 && (x < -53.3 || x > -46.7)) return false; return true;
    };
    const solid = function (x, y, z) {
      if (y < 0) return true; if (y > 12.4) return false;
      for (const p of near) { const d = cheb(p, x, z), top = FOOT + EAVE + (HALF - d) * SLOPE; if (d < HALF && y < (p === half ? Math.min(DECK, top) : top) - 0.12) return true; } if (y < stairAt(x, z) - 0.2) return true;
      if (y < 3.6 && y > 1 && Math.abs(z - RAIL) < 1.2 && wagons.some(w => Math.abs(x - w) < 4.8)) return true; if (y < 2.4 && inLorry(x, z, -0.15)) return true; if (y < 1.7 && piles.some(h => cheb(h, x, z) < 1.5)) return true;
      return y < 4.4 && Math.abs(x - shed.x) < shed.w / 2 && Math.abs(z - shed.z) < shed.d / 2;
    };

    return {
      ground, free, solid, tall: TOP + 1.2, start: { x: -45, z: 59, yaw: -0.72, tip: 0.045 },
      stops: [
        { at: [-41.5, 2.5, 52], eye: [-45, 59], look: [-14, 5, 16], far: 0 },
        { at: [-32.2, 2.3, 46.4], eye: [-37.6, 53], look: [-31, 2.2, 42] },
        { at: [-22.8, 1.1, 45], eye: [-30, 57.5], look: [-16.5, 0.2, 49], far: 40 },
        { at: [-30, 12.6, FRONT], eye: [-26.4, 50], look: [-29.8, 5.2, 27], far: 90 },
        { at: [-36.2, 3.4, 34.4], eye: [-41.4, 43.6], look: [-34.8, 3.6, 33], far: 40 },
        { at: [-24.6, 2.3, 34.2], eye: [-23, 37.4], look: [-24.9, 1.4, 34], far: 30 },
        { at: [21.2, 3.4, 43.6], eye: [15.6, 48.6], look: [21.6, 1.5, 43.4], far: 42 },
        { at: [19.2, 1.75, 38], eye: [17.4, 43.1], look: [19.2, 1, 38.2], far: 26 },
        { at: [5.6, 5.1, 35], eye: [10.4, 49], look: [4, 3, 33], far: 60 },
        { at: [2, 7.4, FRONT], eye: [-3.9, 31.2], look: [6.6, 5.2, 16], far: 70 },
        { at: [34, 13.6, FRONT], eye: [39.6, 48.4], look: [34.4, 6.6, 27], far: 80 },
        { at: [40.8, 1.9, 34.2], eye: [39.8, 38.4], look: [40.8, 1.45, 34], far: 26 },
        { at: [18.9, 4.3, -1.2], eye: [6.6, 6.2], look: [17.4, 1.9, -1], far: 60 },
        { at: [-50, 2.9, 65], eye: [-41, 56.5], look: [-49, 1.6, 64.6], far: 44 }
      ],
      plan: { box: [-84, -48, 88, 74], shapes: [['l', 'rail', -84, RAIL, 88, RAIL], ...wagons.map(x => ['r', 'wagon', x, RAIL, 9.6, 3.4]), ['r', 'wall', shed.x, shed.z, shed.w, shed.d], ...pads.map(p => ['r', 'stone', p.x, p.z, HALF * 2, HALF * 2]), ['r', 'sack', 1.9 + (RUN - LAND) / 2, SOUTHWALL + BROAD / 2, RUN + LAND, BROAD], ['r', 'sack', WESTWALL - BROAD / 2, 24.5 + (RUN - LAND) / 2, BROAD, RUN + LAND], ...near.filter(p => Math.abs(p.x) < 90).map(p => ['x', p.kind === 'cover' ? 'sheet' : 'sack', p.x, p.z, HALF])] },
      move(dt, t) {
        let n = 0; const load = (x, y, z, turn, tilt) => { if (n < 20) loads.setMatrixAt(n++, M4.compose(v.set(x, y, z), q.setFromEuler(e.set(tilt || 0, turn, 0)), s1)); };
        carriers.concat(walkers).forEach(function (c) {
          const p = c.way.at(t + c.off), m = c.m; let d = p.turn - m.turn; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI; m.x = p.x; m.z = p.z; m.turn += dt ? d * Math.min(1, dt * 6) : d; m.stride = p.still ? 0 : 0.55; m.ph = t * 5.6 + c.off * 3; const u = ease(p.u); m.lift = p.still ? (p.load ? 1 - 0.8 * u : u) : p.load ? 1 : 0; m.bow = p.still ? Math.sin(Math.PI * p.u) * (p.load ? 0.7 : 0.45) : p.load ? -0.03 : 0.04;
          if (p.still && c.drop) { const g = ground(m.x, m.z), f = p.load ? c.drop[1] * u : 0.4 * (1 - u); if (p.load || p.u > 0.35) load(m.x + Math.sin(m.turn) * f, p.load ? mix(g + 1.87 * m.size, g + c.drop[0], u) : mix(c.take, g + 1.87 * m.size, u), m.z + Math.cos(m.turn) * f, m.turn + Math.PI / 2, 0.05); }
          if (p.load && !p.still) load(m.x, ground(m.x, m.z) + 1.87 * m.size + Math.abs(Math.sin(m.ph)) * 0.02, m.z, m.turn + Math.PI / 2, 0.05);
        });
        layers.forEach(l => { const k = Math.max(0, Math.sin(t * 1.3 + l.off)); l.m.bow = 0.25 + k * 0.85; l.m.lift = 0.1; });
        last.bow = 0.04 + Math.sin(t * 0.8) * 0.05; load(last.x + 0.02, FOOT + TOP + 1.9, last.z + 0.04, 0.2 + Math.PI / 2 * 0.2, 0.04);
        loads.count = n; loads.instanceMatrix.needsUpdate = true; folk.draw(ground);
      },
      plain(l) { if (l < 1) tufts.forEach(m => { m.count = Math.floor(m.count / 3); }); }
    };
  };
})();
