/* The airstrip of Uli in Biafra, on a night in April 1969. No drawing of it was found, so where things stand is made up after reports of that time;
   the width and the length of the strip and the sizes of the planes are real. What is known and what is a guess stands in data/tour-uli.json.
   One unit is one metre. The strip runs along z: planes come in from the north, that is from -z, and roll on to the south. x runs east.
   The floors write no depth: they are drawn first, one over the other, and everything else stands on them. */
(function () {
  'use strict';
  const N = window.Nigeriana; N.scenes = N.scenes || {};

  N.scenes.uli = function (K) {
    const { T3, scene, rnd, level, between, mix, clamp } = K, TAU = Math.PI * 2, HP = Math.PI / 2;
    const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, pick = a => a[Math.floor(rnd() * a.length)];
    const HALF = 11.45, NORTH = -190, SOUTH = 1640, LAMPX = HALF + 1.25, GAP = 30.5;      /* half the width of the strip, its two ends, the lamps */
    const inside = (l, x, z, r) => l.some(q => x > q[0] - r && x < q[2] + r && z > q[1] - r && z < q[3] + r);
    /* what was cleared: the strip, the old road at both ends, the places for the planes, the yard of the lorries, the tower and the gun, the church */
    const BAY = { a: [11, -43, 66, 3], b: [-66, 15, -11, 61], c: [11, 70, 66, 114] }, YARD = [60, -44, 82, 74], CHURCH = [-70, 108, -20, 160];
    const CLEAR = [[-24, -196, 24, 1700], [-4.6, -700, 4.6, -190], [20, -46, 82, 74], [20, 66, 70, 117], [-37, -42, -20, 14], [-69, 12, -20, 64], CHURCH, [69, -260, 82, -40]];

    const spot = K.picture(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); [[0, 1], [0.25, 0.74], [0.5, 0.36], [0.75, 0.1], [1, 0]].forEach(s => r.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')')); g.fillStyle = r; g.fillRect(0, 0, w, w); });

    /* ================= the night ================= */
    const HAZE = '#1b2847', MOON = new T3.Vector3(-0.62, 0.52, 0.6).normalize();
    scene.fog = new T3.Fog(HAZE, 30, 680); scene.background = new T3.Color(HAZE);
    const DIM = 0.46, hemi = new T3.HemisphereLight('#7f98dc', '#2d3242', DIM), moon = new T3.DirectionalLight('#bfcfff', 0.8); moon.target.position.set(2, 0, 48); moon.position.copy(MOON).multiplyScalar(190).add(moon.target.position); moon.castShadow = true;
    Object.assign(moon.shadow.camera, { left: -126, right: 126, top: 84, bottom: -84, near: 10, far: 390 }); moon.shadow.mapSize.set(level ? 2048 : 1024, level ? 2048 : 1024); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.06; scene.add(hemi, moon, moon.target);
    /* one warm lamp for all the places that have one: it burns at the place that is nearest to the reader */
    const warm = new T3.PointLight('#ffb36b', 0, 15, 1.5); scene.add(warm);
    const sky = K.picture(512, 256, (g, w, h) => K.dots(g, w, h, function (x, y) {
      const v = y / h, a = x / w * TAU, zen = [7, 12, 29], mid = [17, 28, 57], low = [38, 54, 90], c = zen.map((k, i) => mix(mix(k, mid[i], smooth(0, 0.62, v)), low[i], smooth(0.55, 1, v)));
      const u = Math.min(x, w - x) / w * 2, way = Math.exp(-Math.pow((v - 0.32 - 0.26 * Math.sin(a + 0.7)) * 7, 2)) * (0.35 + 0.65 * K.cloudy(u * 14 + 2, v * 9 + 4, 4)), veil = smooth(0.52, 0.75, K.cloudy(u * 8 + 9, v * 7 + 2, 5)) * smooth(0.35, 0.8, v) * 0.35;
      return c.map((k, i) => k + way * [20, 22, 30][i] + veil * [26, 30, 40][i]);
    }));
    const dome = new T3.Mesh(new T3.SphereGeometry(1500, 40, 14, 0, TAU, 0, HP), new T3.MeshBasicMaterial({ map: sky, side: T3.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -20; scene.add(dome);
    [[level ? 1000 : 500, 1.4], [90, 6.5, true]].forEach(function (d) {
      const P = [], C = []; for (let i = 0; i < d[0]; i++) { const y = 0.02 + rnd() * 0.97, a = rnd() * TAU, r = Math.sqrt(1 - y * y), f = (0.18 + 0.82 * Math.pow(rnd(), 2.4)) * smooth(0.02, 0.34, y), t = rnd(); P.push(Math.sin(a) * r * 1440, y * 1440, Math.cos(a) * r * 1440); C.push(f * mix(0.82, 1, t), f * 0.93, f * mix(1, 0.8, t)); }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); const s = new T3.Points(g, new T3.PointsMaterial({ size: d[1], map: d[2] ? spot : null, sizeAttenuation: false, vertexColors: true, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, fog: false })); s.frustumCulled = false; scene.add(s);
    });
    { const m = new T3.Sprite(new T3.SpriteMaterial({ fog: false, depthWrite: false, transparent: true, map: K.picture(128, 128, (g, w, h) => K.dots(g, w, h, function (x, y) { const u = (x + 0.5) / w * 2 - 1, v = (y + 0.5) / h * 2 - 1, r = Math.hypot(u, v), n = smooth(0.42, 0.62, K.cloudy(u * 2.2 + 8, v * 2.2 + 5, 4)), l = mix(250, 198, n) * mix(1, 0.86, r * r); return [l, l * 0.985, l * 0.93, 255 * smooth(0.98, 0.92, r)]; })) })); m.position.copy(MOON).multiplyScalar(1400); m.scale.set(38, 38, 1); m.renderOrder = 2; scene.add(m); K.glow(m.position.x, m.position.y, m.position.z, 330, '#9fb4e8', 0.5); }

    /* ================= the floors ================= */
    const lay = function (geo, mat, x, z, order) { mat.depthWrite = false; const m = new T3.Mesh(geo, mat); m.rotation.x = -HP; m.position.set(x, 0, z); m.renderOrder = order; m.receiveShadow = true; scene.add(m); return m; };
    const grain = K.picture(256, 256, (g, w, h) => K.dots(g, w, h, function (x, y) { const s = v => v / w * 32, n = K.noise(s(x) % 32, s(y) % 32) * 0.35 + rnd() * 0.45 + K.noise(s(x * 2) % 64, s(y * 2) % 64) * 0.2, c = 40 + n * 190; return [c, c, c]; }), { repeat: [1, 1] }); grain.encoding = T3.LinearEncoding;
    /** fine grains near the eye. a, b: how strong they are */
    const rough = (mat, a, b) => { mat.onBeforeCompile = s => { s.uniforms.grain = { value: grain }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D grain; varying vec3 vW;').replace('#include <map_fragment>', '#include <map_fragment>\n float g1 = texture2D(grain, vW.xz * .33).r - .5, g2 = texture2D(grain, vW.xz * .057 + .31).r - .5; diffuseColor.rgb *= 1. + g1 * ' + a.toFixed(2) + ' + g2 * ' + b.toFixed(2) + ';'); }; mat.customProgramCacheKey = () => 'rough' + a + ',' + b; return mat; };
    lay(new T3.RingGeometry(1, 1700, 40, 1), K.stuff({ vertexColors: false, color: '#414c40' }), 0, 0, -12);
    const LAND = { x: -95, z: -330, w: 190, d: 560 };
    const land = K.picture(1024, level ? 2048 : 1024, function (g, w, h) {
      const X = x => (x - LAND.x) / LAND.w * w, Z = z => (z - LAND.z) / LAND.d * h, SX = w / LAND.w, SZ = h / LAND.d;
      g.fillStyle = '#56624c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { const x = rnd() * w, y = rnd() * h, r = between(8, 46); g.fillStyle = 'rgba(' + ['74,90,62', '108,114,82', '66,80,58', '116,106,82'][i % 4] + ',.2)'; g.beginPath(); g.ellipse(x, y, r, r * SZ / SX, rnd() * 3, 0, TAU); g.fill(); }
      /** bare earth with a soft, uneven edge */
      const soil = (x0, z0, x1, z1, s, c) => { for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(' + (c || '146,110,86') + ',' + s / 3 + ')'; g.beginPath(); const e = (4 - k) * 0.75, n = 26, at = (x, z) => [X(x + (rnd() - 0.5) * 1.7), Z(z + (rnd() - 0.5) * 2.4)]; for (let i = 0; i < n; i++) g.lineTo(...at(mix(x0 - e, x1 + e, i / n), z0 - e)); for (let i = 0; i < n * 2; i++) g.lineTo(...at(x1 + e, mix(z0 - e, z1 + e, i / n / 2))); for (let i = 0; i < n; i++) g.lineTo(...at(mix(x1 + e, x0 - e, i / n), z1 + e)); for (let i = 0; i < n * 2; i++) g.lineTo(...at(x0 - e, mix(z1 + e, z0 - e, i / n / 2))); g.fill(); } };
      soil(-16.6, NORTH - 4, 16.6, 230, 0.9); soil(-5, -330, 5, NORTH, 0.8); [BAY.a, BAY.b, BAY.c].forEach(b => soil(b[0], b[1], b[2], b[3], 0.8)); soil(YARD[0] + 3, YARD[1], YARD[2] - 1, YARD[3], 0.85); soil(70, -330, 81, -40, 0.85); soil(12, 3, 66, 17, 0.34); soil(-34, -36, -14, 10, 0.34); soil(-46, 112, -18, 156, 0.5, '170,142,108'); soil(-24, 126, -10, 131, 0.7);
      /* the tracks of wheels */
      g.lineCap = 'round'; const track = (l, wide, s) => [-1, 1].forEach(k => { g.strokeStyle = 'rgba(70,50,42,' + s + ')'; g.lineWidth = 0.62 * SX; g.beginPath(); l.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, X(p[0] + k * wide), Z(p[1]))); g.stroke(); });
      for (let i = 0; i < 4; i++) { track([[72.5 + i * 1.6, 74], [73 + i * 1.6, 10], [72.6 + i * 1.6, -60], [73 + i * 1.6, -330]], 0.95, 0.42); } track([[50, -17], [60, -14], [68, -4], [73.5, 12]], 0.95, 0.3); track([[60, 106], [66, 92], [70, 80], [74, 66]], 0.95, 0.3); track([[-17, 52], [-8, 46]], 1.1, 0.4);
      for (let i = 0; i < 2600; i++) { g.fillStyle = ['rgba(60,44,32,.35)', 'rgba(196,160,122,.3)', 'rgba(60,72,40,.4)'][i % 3]; g.fillRect(rnd() * w, rnd() * h, between(1, 3), between(1, 2.4)); }
    });
    lay(new T3.PlaneGeometry(LAND.w, LAND.d), rough(K.stuff({ vertexColors: false, map: land }), 0.95, 0.5), LAND.x + LAND.w / 2, LAND.z + LAND.d / 2, -11);

    /* the strip: the old road in the middle, with its white line, and what was added on both sides. The picture is 24 metres wide and 48 long */
    const WIDE = 24;
    /** an uneven edge. m: pixels to a metre, across and along; ends: at all four sides, not only at two */
    const crumble = function (g, w, h, mx, mz, ends) {
      const d = g.getImageData(0, 0, w, h), p = d.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let e = Math.min(x, w - 1 - x) / mx; if (ends) e = Math.min(e, Math.min(y, h - 1 - y) / mz); if (e > 1.8) { if (!ends || y > 1.8 * mz && y < h - 1.8 * mz) x = Math.max(x, w - 2 - Math.ceil(1.8 * mx)); continue; } const n = K.cloudy(x / mx * 1.4 % 64, y / h * 64, 4); p[(y * w + x) * 4 + 3] = 255 * smooth(0, 0.2, e - 0.12 - 1.5 * Math.max(0, n - 0.22)); }
      g.putImageData(d, 0, 0);
    };
    const tar = function (g, w, h, base) {
      K.dots(g, w, h, function (x, y) { const n = K.cloudy(x / w * 16 % 64, y / h * 32 % 64, 4), s = rnd(), k = 0.84 + n * 0.24 + (s - 0.5) * 0.13; return base.map(c => c * k); });
    };
    const strip = K.picture(512, 1024, function (g, w, h) {
      tar(g, w, h, [138, 136, 134]); const X = x => (x / WIDE + 0.5) * w, Y = z => z / 48 * h, band = (x0, x1, c) => { g.fillStyle = c; g.fillRect(X(x0), 0, X(x1) - X(x0), h); };
      band(-3.7, 3.7, 'rgba(54,56,64,.34)'); [-2.6, -0.95, 0.95, 2.6].forEach(x => band(x - 0.4, x + 0.4, 'rgba(26,28,34,.16)')); [-3.7, 3.7, -7.5, 7.5].forEach(x => band(x - 0.05, x + 0.05, 'rgba(24,24,28,.6)'));
      for (let i = 0; i < 26; i++) { const x = between(-11, 9), z = rnd() * 44, a = between(0.8, 2.6), b = between(0.8, 3.4); g.fillStyle = ['rgba(40,42,48,.4)', 'rgba(170,164,154,.22)', 'rgba(40,42,48,.28)'][i % 3]; g.fillRect(X(x), Y(z), a / WIDE * w, b / 48 * h); }
      g.strokeStyle = 'rgba(24,24,30,.4)'; g.lineWidth = 0.8; for (let i = 0; i < 60; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 12; k++) { x += between(-6, 6); y += between(-3, 9); g.lineTo(x, y); } g.stroke(); }
      for (let z = 0; z < 48; z += 8) { g.fillStyle = 'rgba(232,230,218,.74)'; g.fillRect(X(-0.075), Y(z + 1), 0.15 / WIDE * w, 3.4 / 48 * h); } for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(96,96,100,.6)'; g.fillRect(X(between(-0.09, 0.07)), rnd() * h, 1.4, between(1, 5)); }
      crumble(g, w, h, w / WIDE, h / 48);
    }, { repeat: [1, 1] });
    const paved = rough(K.stuff({ vertexColors: false, map: strip, transparent: true }), 0.5, 0.34), run = function (x0, x1, z0, z1) { const g = new T3.PlaneGeometry(x1 - x0, z1 - z0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.5 + mix(x0, x1, u.getX(i)) / WIDE, -mix(z1, z0, u.getY(i)) / 48); return lay(g, paved, (x0 + x1) / 2, (z0 + z1) / 2, -8); };
    run(-WIDE / 2, WIDE / 2, NORTH, SOUTH); run(-3.68, 3.68, -900, NORTH);
    /* where the planes stand: tar on the one side, mats of pierced steel on the other */
    const slab = (b, map, order) => lay(new T3.PlaneGeometry(b[2] - b[0], b[3] - b[1]), rough(K.stuff({ vertexColors: false, map, transparent: true }), 0.5, 0.34), (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, order);
    const apron = K.picture(level ? 1024 : 512, level ? 1024 : 512, function (g, w, h) {
      tar(g, w, h, [128, 127, 128]); g.strokeStyle = 'rgba(24,24,28,.42)'; g.lineWidth = w / 700; for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(0, i * h / 9); g.lineTo(w, i * h / 9 + 2); g.stroke(); if (i % 3 === 0) { g.beginPath(); g.moveTo(i * w / 9, 0); g.lineTo(i * w / 9, h); g.stroke(); } }
      for (let i = 0; i < 40; i++) { const x = w * between(0.33, 0.44), y = h * (0.5 + pick([-0.23, -0.115, 0.115, 0.23]) + between(-0.012, 0.012)), r = w / 512 * between(2, 9), c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(18,18,22,.45)'); c.addColorStop(1, 'rgba(18,18,22,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } crumble(g, w, h, w / 55, h / 46, true);
    });
    slab(BAY.a, apron, -7); slab(BAY.c, apron, -7);
    const steel = K.picture(256, 256, function (g, w, h) {
      g.fillStyle = '#8f8c86'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? 'rgba(134,86,56,.16)' : 'rgba(60,58,56,.13)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, between(6, 30), between(4, 16), 0, 0, TAU); g.fill(); }
      for (let r = 0; r < 4; r++) { const y = r * h / 4, off = r % 2 ? w / 2 : 0; g.fillStyle = 'rgba(30,28,28,.85)'; g.fillRect(0, y, w, 2.2); g.fillRect(off, y, 2.4, h / 4); g.fillStyle = 'rgba(200,200,200,.3)'; g.fillRect(0, y + 2.4, w, 1.3); g.fillStyle = 'rgba(48,40,34,.92)'; for (let c = 0; c < 20; c++) for (let q = 0; q < 3; q++) { g.beginPath(); g.arc((c + 0.5) * w / 20, y + (q + 0.72) * h / 4 / 3.45 + 3, 3.1, 0, TAU); g.fill(); } }
    }, { repeat: [55 / 3.05, 46 / 1.52] });
    slab(BAY.b, steel, -7);

    /* soft spots: shade under things, and light on the ground */
    const flat = (x, z, w, d, colour, strength, light, turn) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, d), new T3.MeshBasicMaterial({ map: spot, color: colour, opacity: strength, transparent: true, depthWrite: false, fog: false, blending: light ? T3.AdditiveBlending : T3.NormalBlending })); m.rotation.set(-HP, 0, turn || 0); m.position.set(x, 0, z); m.renderOrder = light ? 1 : 0; scene.add(m); return m; };

    /* ================= the lamps: one switch for all of them ================= */
    const LAMPS = []; for (let z = NORTH; z <= SOUTH; z += GAP) [-1, 1].forEach(s => LAMPS.push([s * LAMPX, z]));
    const tin = K.heap().box(0.05, 0.3, 0.05, 0, 0.15, 0, '#4b4a48').box(0.17, 0.1, 0.17, 0, 0.33, 0, '#5a5852').tube(0.075, 0.03, 0, 0.395, 0, '#3a3937', null, undefined, 10).geo(), near2 = LAMPS.filter(p => p[1] < 260).map(p => [p[0], 0, p[1]]);
    K.many(near2, K.stuff({}), { near: tin, cast: false, receive: false, wide: 1, gone: 90 }); const glass = new T3.MeshBasicMaterial({ color: '#59616e', fog: true }); K.many(near2.map(p => [p[0], 0.4, p[2]]), glass, { near: new T3.SphereGeometry(0.062, 10, 7).scale(1, 1.5, 1).translate(0, 0.055, 0), cast: false, receive: false, wide: 1, gone: 90 });
    { const wire = K.heap(); [-1, 1].forEach(s => { for (let i = 0; i < 15; i++) { const z = NORTH + i * GAP; for (let k = 0; k < 4; k++) wire.box(0.022, 0.02, GAP / 4 + 0.1, s * (LAMPX + 0.1 + 0.05 * (k % 2)), 0.012, z + (k + 0.5) * GAP / 4, '#1b1b1d', [0, (k % 2 ? 1 : -1) * 0.006, 0]); } }); wire.mesh(K.stuff({}), { cast: false, receive: false }); }
    const shine = new T3.PointsMaterial({ size: 1, map: null, color: '#ffa850', transparent: true, blending: T3.AdditiveBlending, depthWrite: false, fog: false });
    shine.onBeforeCompile = function (s) {   /* near by a lamp has a wide soft shine; far off it stays a small point that can still be seen */
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFar;').replace('gl_PointSize = size;', 'gl_PointSize = size;\n float away = -mvPosition.z; vFar = away; gl_PointSize = clamp(scale * 4.6 / away, 6., 220.);').replace('if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );', '');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFar;').replace('#include <color_fragment>', '#include <color_fragment>\n float r = length(gl_PointCoord - .5) * 2.; float core = smoothstep(.11, .03, r), halo = pow(max(0., 1. - r), 2.6) * .95; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .93, .78), core * .8); diffuseColor.a *= (core + halo) * mix(1., .34, smoothstep(120., 1500., vFar));');
    };
    const row = new T3.BufferGeometry(); row.setAttribute('position', new T3.Float32BufferAttribute(LAMPS.flatMap(p => [p[0], 0.46, p[1]]), 3)); const lamps = new T3.Points(row, shine); lamps.frustumCulled = false; lamps.renderOrder = 5; lamps.visible = false; scene.add(lamps);
    const pools = new T3.InstancedMesh(new T3.PlaneGeometry(1, 1).rotateX(-HP), new T3.MeshBasicMaterial({ map: spot, color: '#ff9f4a', transparent: true, blending: T3.AdditiveBlending, depthWrite: false, fog: false }), LAMPS.length); pools.frustumCulled = false; pools.renderOrder = 1; pools.visible = false; { const m = new T3.Matrix4(); LAMPS.forEach((p, i) => pools.setMatrixAt(i, m.makeScale(13, 1, 13).setPosition(p[0], 0, p[1]))); } scene.add(pools);
    const burn = function (s) { lamps.visible = pools.visible = s > 0.01; shine.opacity = s; pools.material.opacity = 0.34 * s; glass.color.setRGB(mix(0.09, 1, s), mix(0.11, 0.78, s), mix(0.15, 0.44, s)); hemi.intensity = DIM + 0.05 * s; };

    /* ================= planes ================= */
    const iron = K.stuff({}), AIR = [[0, 0], [0.025, 0.42], [0.1, 0.78], [0.3, 1], [0.6, 0.74], [1, 0.02], [0.6, -0.5], [0.3, -0.66], [0.1, -0.52], [0.025, -0.28]];
    /** a body from rings: [z, half width, half height, height of the middle]. The picture goes along it from the tail to the nose, and around it from the belly over the left side. cut: another shape than round */
    const hull = function (l, n, cut) {
      const P = [], U = [], I = [], z0 = l[0][0], z1 = l[l.length - 1][0];
      l.forEach(r => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = cut ? cut(a) : [Math.sin(a), -Math.cos(a)]; P.push(c[0] * r[1], r[3] + c[1] * r[2], r[0]); U.push((r[0] - z0) / (z1 - z0), i / n); } });
      for (let j = 0; j < l.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T3.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setIndex(I); g.computeVertexNormals(); return g;
    };
    /** a wing from slices: [way out, height, front edge, depth, thickness as a part of the depth]. side: 1 left, -1 right, 0 for a fin that stands, with [height, way out, …] */
    const wing = function (l, side) {
      const P = [], I = [], n = AIR.length, flip = side < 1; l.forEach(s => AIR.forEach(a => { const t = a[1] * s[4] * s[3] / 2, z = s[2] - a[0] * s[3]; P.push(...(side ? [side * s[0], s[1] + t, z] : [s[1] + t, s[0], z])); }));
      const tri = (a, b, c) => (flip ? I.push(a, c, b) : I.push(a, b, c)); for (let j = 0; j < l.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; tri(a, a + n, b); tri(b, a + n, b + n); }
      const e = (l.length - 1) * n; for (let i = 1; i < n - 1; i++) tri(e, e + i + 1, e + i);
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
    };
    const leafBlade = (function () { const g = new T3.BoxGeometry(1, 1, 1, 1, 3, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.5, a = mix(0.95, 0.3, y), w = 0.3 * (y < 0.05 ? 0.4 : y > 0.95 ? 0.7 : 1), x = p.getX(i) * w, z = p.getZ(i) * 0.05; p.setXYZ(i, x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)); } g.computeVertexNormals(); return g; })();
    /** everything but the body: o.wing, o.tail, o.fins, o.engines [way out, height, front, back, radius], o.prop, o.legs [x, z, radius of the wheel, height where the leg begins] */
    const parts = function (o) {
      const H = K.heap(), B = K.heap(), METAL = o.metal || '#a4a8ae', DARK = '#17181b';
      [1, -1].forEach(s => { H.put(wing(o.wing, s), METAL, 0, 0, 0); H.put(wing(o.tail, s), METAL, 0, 0, 0); }); o.fins.forEach(f => H.put(wing(f, 0), o.fin || METAL, 0, 0, 0));
      o.engines.forEach(e => [1, -1].forEach(function (s) {
        const x = s * e[0], r = e[4], long = e[2] - e[3], pod = hull([[e[3], 0.05, 0.05, e[1] + 0.12], [e[3] + long * 0.12, r * 0.42, r * 0.4, e[1] + 0.08], [e[3] + long * 0.4, r * 0.86, r * 0.9, e[1]], [e[2] - 1.7, r, r, e[1]], [e[2] - 0.45, r * 1.02, r * 1.02, e[1]], [e[2] - 0.12, r * 0.93, r * 0.93, e[1]], [e[2], r * 0.76, r * 0.76, e[1]]], 14);
        H.put(pod, METAL, x, 0, 0).tube(r * 0.76, 0.05, x, e[1], e[2] - 0.05, DARK, [HP, 0, 0], undefined, 14).tube(r + 0.035, 0.09, x, e[1], e[2] - 1.75, '#70737a', [HP, 0, 0], undefined, 14); [-1, 1].forEach(k => H.box(0.08, 0.16, 0.9, x + k * r * 0.95, e[1] + 0.1, e[2] - 2.2, '#4c4640'));
        B.tube(0.17, 0.5, x, e[1], e[2] + 0.18, '#8c9097', [HP, 0, 0], 0.06, 8); for (let k = 0; k < (o.blades || 4); k++) { const a = k * TAU / (o.blades || 4) + 0.5 + e[0] * 0.3; B.put(leafBlade, '#33363c', x, e[1], e[2] + 0.16, [0, 0, a], [1, o.prop, 1]); B.box(0.24, 0.2, 0.05, x - Math.sin(a) * (o.prop - 0.12), e[1] + Math.cos(a) * (o.prop - 0.12), e[2] + 0.16, '#c9a13d', [0, 0, a]); }
      }));
      o.legs.forEach(l => (l[0] ? [1, -1] : [1]).forEach(function (s) { const x = s * l[0], r = l[2]; H.tube(0.09, l[3] - r, x, (l[3] + r) / 2, l[1], '#8d9198', null, undefined, 8).box(0.09, 0.09, 1.3, x, l[3] * 0.62, l[1] - 0.5, '#8d9198', [0.6, 0, 0]); [-1, 1].forEach(k => H.tube(r, 0.32, x + k * (l[4] || 0.36), r, l[1], '#1c1b1c', [0, 0, HP], undefined, 16).tube(r * 0.5, 0.34, x + k * (l[4] || 0.36), r, l[1], '#7d8087', [0, 0, HP], undefined, 10)); }));
      const g = H.geo(), p = g.attributes.position; K.bake(g, (x, y, z) => { const f = 0.88 + 0.24 * K.noise(x * 0.8 + 30, z * 1.3 + 40), soot = o.engines.some(e => Math.abs(Math.abs(x) - e[0]) < 0.8 && z < e[2] - 2.4) ? 0.66 + 0.2 * K.noise(x * 5 + 9, z * 2 + 60) : 1; return [f * soot, f * soot, f * soot]; }); void p;
      return { rest: g, blades: B.geo() };
    };
    /** the picture on a body: X(z) is the way along it, bands go up from the belly (0) to the top (0.5) on both sides */
    const paint = (size, l, draw) => K.picture(size, size / 4, function (g, w, h) {
      const z0 = l[0][0], z1 = l[l.length - 1][0], X = z => (z - z0) / (z1 - z0) * w, both = (za, zb, a, b, c, only) => { g.fillStyle = c; if (only !== -1) g.fillRect(X(za), (1 - b) * h, X(zb) - X(za), (b - a) * h); if (only !== 1) g.fillRect(X(za), a * h, X(zb) - X(za), (b - a) * h); };
      draw(g, X, both, w, h);
      g.strokeStyle = 'rgba(20,24,34,.22)'; g.lineWidth = 1; for (let z = z0 + 1; z < z1; z += 1.28) { g.beginPath(); g.moveTo(X(z), 0); g.lineTo(X(z), h); g.stroke(); } [0.06, 0.14, 0.2, 0.4].forEach(a => [a, 1 - a].forEach(b => { g.beginPath(); g.moveTo(0, b * h); g.lineTo(w, b * h); g.stroke(); }));
      for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(' + (i % 2 ? '40,38,36' : '236,238,242') + ',.05)'; g.fillRect(rnd() * w, rnd() * h, between(20, 160), between(1, 7)); } for (let i = 0; i < 26; i++) { const s = i % 2; g.fillStyle = 'rgba(34,30,28,.1)'; g.fillRect(X(between(-15, 4)), s ? between(0.02, 0.2) * h : (1 - between(0.02, 0.2)) * h, between(60, 260), between(1, 4)); }
    });
    const pane = (both, z, w, a, b, c) => both(z - w / 2, z + w / 2, a, b, c);
    const DC7 = [[-20.7, 0.04, 0.05, 4.5], [-20.2, 0.16, 0.22, 4.46], [-18.5, 0.42, 0.55, 4.28], [-16, 0.78, 0.9, 4.03], [-13, 1.16, 1.22, 3.78], [-10, 1.43, 1.45, 3.6], [-7.5, 1.55, 1.56, 3.52], [-5, 1.585, 1.585, 3.5], [8, 1.585, 1.585, 3.5], [9.6, 1.53, 1.55, 3.49], [11, 1.36, 1.38, 3.42], [12.1, 1.08, 1.1, 3.3], [12.9, 0.76, 0.8, 3.18], [13.4, 0.42, 0.46, 3.09], [13.62, 0.03, 0.04, 3.05]];
    const dc7 = parts({ wing: [[0, 2.45, 3.6, 6.1, 0.17], [5.3, 2.85, 3.2, 4.9, 0.16], [10.5, 3.5, 2.6, 3.8, 0.15], [17.3, 4.32, 1.75, 2.5, 0.13], [19, 4.52, 1.4, 1.9, 0.11], [19.43, 4.58, 0.95, 0.9, 0.08]], tail: [[0, 4.55, -16.4, 3.3, 0.1], [6.5, 4.8, -17.7, 1.8, 0.09], [7.1, 4.84, -18.2, 0.9, 0.07]], fins: [[[4.7, 0, -13.4, 7.2, 0.06], [5.7, 0, -15.6, 4.9, 0.08], [9.2, 0, -17.5, 2.7, 0.08], [9.66, 0, -17.9, 1.9, 0.06]]],
      engines: [[5.3, 2.9, 7.2, -1.5, 0.76], [10.5, 3.55, 6.2, 0.4, 0.74]], prop: 2.1, legs: [[5.3, 0.6, 0.6, 2.6, 0.42], [0, 10.2, 0.42, 2.4, 0.2]] });
    const DOOR = { z0: -9.2, z1: -6.1, a: 0.183, b: 0.4, floor: 2.86 }, old = (line, top, belly, open) => (g, X, both, w, h) => {
      both(-21, 14, 0, 0.5, belly); both(-21, 14, 0.262, 0.5, top); both(-21, 14, 0.232, 0.262, line); both(12.7, 14, 0, 0.5, '#2a2d33'); both(11.8, 12.7, 0.3, 0.4, '#3a3e47'); for (let z = -11; z < 9.4; z += 1.06) pane(both, z, 0.36, 0.276, 0.316, '#1b2029');
      both(0.6, 8.4, 0.336, 0.402, 'rgba(150,158,168,.5)'); [0, 1].forEach(k => both(11.06 - k * 0.66, 11.6 - k * 0.66, 0.335 + k * 0.05, 0.4 + k * 0.05, '#0c0f15')); both(10.1, 10.13, 0.18, 0.38, '#3a3d44'); both(9.2, 9.23, 0.18, 0.38, '#3a3d44'); both(9.2, 10.13, 0.38, 0.385, '#3a3d44');
      if (open) g.clearRect(X(DOOR.z0), (1 - DOOR.b) * h, X(DOOR.z1) - X(DOOR.z0), (DOOR.b - DOOR.a) * h);
    };
    const BIG = level ? 2048 : 1024, skin = map => K.stuff({ map, alphaTest: 0.5 }), dcBody = hull(DC7, level ? 28 : 18), dcSkin = skin(paint(BIG, DC7, old('#31507f', '#e4e7e8', '#a9aeb5', true))), airSkin = skin(paint(1024, DC7, old('#7b2f2c', '#d3d7da', '#a3a8b0', false)));
    /* the Super Constellation: a body like a dolphin and three fins */
    const CON = [[-19.2, 0.05, 0.05, 5.7], [-18.4, 0.3, 0.3, 5.62], [-16.5, 0.62, 0.66, 5.38], [-14, 0.95, 1, 5.06], [-11, 1.28, 1.32, 4.7], [-7.5, 1.58, 1.6, 4.34], [-4, 1.72, 1.74, 4.12], [0, 1.76, 1.76, 4.03], [4, 1.72, 1.74, 3.98], [7.5, 1.6, 1.62, 3.92], [10, 1.42, 1.45, 3.82], [12, 1.16, 1.22, 3.66], [13.5, 0.86, 0.92, 3.48], [14.6, 0.5, 0.55, 3.32], [15.2, 0.2, 0.22, 3.22], [15.35, 0.02, 0.02, 3.19]];
    const conny = parts({ metal: '#8b9099', wing: [[0, 2.95, 3.6, 5.8, 0.17], [4.9, 3.4, 3.1, 5, 0.16], [9.8, 4, 2.4, 3.9, 0.14], [17.4, 4.95, 1.2, 2.2, 0.12], [18.7, 5.1, 0.7, 1.1, 0.1]], tail: [[0, 5.55, -15.2, 3.2, 0.1], [7.6, 6.15, -16, 2.1, 0.09]], fins: [[[5.7, 0, -14.8, 3.8, 0.07], [6.3, 0, -15.3, 3.2, 0.08], [6.9, 0, -15.8, 2.6, 0.08], [7.35, 0, -16.3, 1.9, 0.08], [7.56, 0, -16.8, 1.1, 0.07]], ...[-1, 1].map(s => [4.86, 4.98, 5.2, 5.5, 5.95, 6.45, 6.9, 7.3, 7.58, 7.72, 7.78].map((y, i, l) => { const k = (y - 6.32) / 1.47, c = 0.28 + 2.72 * Math.sqrt(Math.max(0, 1 - k * k)); return [y, s * 7.6, -16.85 + c * 0.54 - 0.12 * k, c, 0.085]; }))],
      engines: [[4.9, 3.45, 7, -1.6, 0.74], [9.8, 4.05, 6.1, 0.2, 0.72]], prop: 2.25, blades: 3, legs: [[4.9, 0.4, 0.62, 3, 0.4], [0, 11.6, 0.45, 2.8, 0.2]] });
    const conBody = hull(CON, level ? 28 : 18), conSkin = skin(paint(1024, CON, function (g, X, both, w, h) { both(-20, 16, 0, 0.5, '#7d828c'); both(-20, 16, 0.3, 0.5, '#8b919b'); for (let z = -10; z < 9; z += 1.12) pane(both, z, 0.36, 0.268, 0.3, '#565c67'); both(12.1, 12.9, 0.34, 0.41, '#0c0f15'); both(11.4, 12, 0.38, 0.45, '#0c0f15'); g.clearRect(X(-8.4), (1 - 0.385) * h, X(-5.6) - X(-8.4), (0.385 - 0.18) * h); }));
    /* the Boeing C-97: two round bodies, one on the other */
    const LOBES = [[0.62, 1.68], [-0.88, 1.42]], eight = a => { const dx = Math.sin(a), dy = -Math.cos(a); let r = 0; LOBES.forEach(([c, q]) => { const b = c * dy, d = b * b - c * c + q * q; if (d > 0) r = Math.max(r, b + Math.sqrt(d)); }); return [dx * r, dy * r]; };
    const FAT = [[-21, 0.03, 0.03, 4.9], [-20.3, 0.14, 0.14, 4.84], [-18, 0.36, 0.38, 4.6], [-15, 0.62, 0.62, 4.25], [-12, 0.84, 0.83, 3.95], [-9, 0.97, 0.96, 3.76], [-6.5, 1, 1, 3.7], [6.5, 1, 1, 3.7], [8.6, 0.97, 0.98, 3.69], [10.2, 0.86, 0.9, 3.62], [11.4, 0.66, 0.72, 3.5], [12.2, 0.42, 0.5, 3.4], [12.6, 0.2, 0.24, 3.33], [12.72, 0.02, 0.02, 3.3]];
    const fat = parts({ metal: '#a9aeb4', wing: [[0, 2.7, 3.4, 5.6, 0.16], [6, 3.1, 2.7, 4.5, 0.15], [12.4, 3.75, 1.9, 3.4, 0.14], [20, 4.55, 0.8, 2.1, 0.12], [21.5, 4.7, 0.2, 0.9, 0.09]], tail: [[0, 5.2, -15.9, 3.8, 0.1], [7, 5.4, -17.4, 1.9, 0.09]], fins: [[[5, 0, -12.6, 7.8, 0.06], [6.3, 0, -15, 5.3, 0.08], [10.7, 0, -17.4, 2.8, 0.08], [11.4, 0, -17.9, 1.8, 0.06]]], engines: [[6, 3.2, 7.4, -1.6, 0.86], [12.4, 3.85, 6.4, 0.4, 0.82]], prop: 2.45, legs: [[6, 0.5, 0.68, 2.9, 0.42], [0, 9.2, 0.48, 1.9, 0.24]] });
    const STEP2 = { z: 8.6, floor: 3.4 }, fatBody = hull(FAT, level ? 32 : 20, eight), fatSkin = skin(paint(1024, FAT, function (g, X, both, w, h) { both(-21, 13, 0, 0.5, '#a5aab0'); both(-21, 13, 0.285, 0.5, '#e2e5e6'); both(-21, 13, 0.27, 0.285, '#4a4e57'); for (let z = -8; z < 7; z += 2.1) pane(both, z, 0.34, 0.31, 0.345, '#1b2029'); for (let i = 0; i < 6; i++) both(10.15 + i * 0.36, 10.44 + i * 0.36, 0.33 + i * 0.012, 0.42, '#0c0f15'); both(10.6, 11.9, 0.44, 0.5, '#0c0f15'); g.clearRect(X(STEP2.z - 0.48), (1 - 0.383) * h, X(STEP2.z + 0.48) - X(STEP2.z - 0.48), (0.383 - 0.24) * h); }));
    /** a plane that stands: its place, and where its nose points */
    const park = function (body, skinned, p, x, z, turn, hold) {
      const G = new T3.Group(); G.position.set(x, 0, z); G.rotation.y = turn; scene.add(G); [[body, skinned], [p.rest, iron], [p.blades, iron]].forEach(d => { const m = new T3.Mesh(d[0], d[1]); m.castShadow = m.receiveShadow = true; G.add(m); });
      /* inside: a warm, faint light. Only its far side can be seen, through the open door */
      const shell = hull(hold.rings, 16, hold.cut), glow = K.bake(shell, (u, y, w) => { const d = Math.hypot(u, (y - hold.lamp[1]) * 0.8, w - hold.lamp[2]), l = 0.06 + 0.95 / (1 + d * d * 0.32); return [l, l * 0.68, l * 0.38]; }), m = new T3.Mesh(glow, new T3.MeshBasicMaterial({ vertexColors: true, side: T3.BackSide, fog: false })); G.add(m);
      const F = K.heap(), last = hold.rings[hold.rings.length - 1]; F.box(hold.wide, 0.05, last[0] - hold.rings[0][0] - 0.1, 0, hold.floor - 0.03, (hold.rings[0][0] + last[0]) / 2, '#6b4a2c'); [hold.rings[0], last].forEach(q => F.tube(hold.end || q[1] * 0.98, 0.03, 0, q[3] + (hold.end ? 0.5 : 0), q[0], '#1d140d', [HP, 0, 0], undefined, 16)); (hold.load || []).forEach(b => F.box(...b));
      const f = new T3.Mesh(F.geo(), new T3.MeshBasicMaterial({ vertexColors: true, fog: false })); G.add(f); G.updateMatrixWorld(); return { G, at: (u, y, w) => new T3.Vector3(u, y, w).applyMatrix4(G.matrixWorld) };
    };
    const sacksIn = []; for (let i = 0; i < 26; i++) sacksIn.push([0.7, 0.24, 0.42, -0.62 + (i % 2) * 0.1, 3.0 + Math.floor(i % 9 / 3) * 0.26, -10 + (i % 3) * 0.5 + Math.floor(i / 9) * 2.3, ['#8f6c43', '#7a5a37', '#a47c4e'][i % 3]]);
    const A = park(dcBody, dcSkin, dc7, 38.1, -20, -HP, { rings: [[-10.9, 1.24, 1.26, 3.65], [-10, 1.33, 1.35, 3.6], [-7.5, 1.47, 1.48, 3.52], [-5, 1.5, 1.5, 3.5], [-1, 1.5, 1.5, 3.5]], wide: 1.9, floor: DOOR.floor, lamp: [0, 4.7, -7.4], load: sacksIn });
    const B = park(fatBody, fatSkin, fat, -38, 38, HP, { rings: [[5, 0.96, 0.96, 3.7], [8.6, 0.93, 0.94, 3.69], [10, 0.84, 0.86, 3.62]], cut: eight, end: 1.3, wide: 2.3, floor: STEP2.floor, lamp: [0, 5.3, 8] });
    const C = park(conBody, conSkin, conny, 39, 92, -HP, { rings: [[-9.6, 1.32, 1.35, 4.56], [-7.5, 1.5, 1.52, 4.34], [-4, 1.64, 1.66, 4.12], [-1, 1.68, 1.68, 4.03]], wide: 2.1, floor: 3.62, lamp: [0, 5.2, -6.6], load: [[0.5, 0.42, 1.9, -0.9, 3.86, -6.4, '#59462c'], [0.5, 0.42, 1.9, -0.9, 4.3, -6.6, '#4d3d27'], [0.5, 0.42, 1.9, -0.3, 3.86, -8, '#59462c']] });
    [[38.1, -20], [-38, 38], [39, 92]].forEach(p => { flat(p[0] + (p[0] > 0 ? 3 : -3), p[1], 44, 12, '#070b16', 0.42); flat(p[0], p[1], 16, 46, '#070b16', 0.3); });
    { const D = K.heap().box(0.05, 1.8, 3.04, 1.72, 5.32, -7.65, '#c9ced2', [0, 0, -0.98]).box(0.05, 1.5, 0.05, 1.42, 4.3, -9.1, '#70737a', [0, 0, -0.5]).box(0.05, 1.5, 0.05, 1.42, 4.3, -6.2, '#70737a', [0, 0, -0.5]), m = new T3.Mesh(D.geo(), iron); m.castShadow = true; A.G.add(m); }   /* the big door, folded up */
    const LIT = [[45.75, 4.3, -17.6, 1], [-29.4, 5.2, 35.2, 1], [46, 5, 94.6, 0.7]];          /* the open doors: places for the warm lamp */
    K.glow(45.75, 4.72, -19.9, 2.6, '#ffb56a', 0.5); K.glow(-29.4, 5.4, 37.4, 2.2, '#ffb56a', 0.5); K.glow(46, 5.1, 92.3, 2, '#ffb56a', 0.34); flat(45.8, -14.6, 11, 9, '#ff9c4e', 0.16, true); flat(-29.4, 31.6, 8, 8, '#ff9c4e', 0.16, true); flat(46, 96.6, 9, 8, '#ff9c4e', 0.1, true);

    /* the plane that lands: the same kind as the one on the left, without any light until its wheels are down */
    const air = new T3.Group(); air.visible = false; scene.add(air); [[dcBody, airSkin], [dc7.rest, iron]].forEach(d => { const m = new T3.Mesh(d[0], d[1]); air.add(m); });
    const disc = new T3.MeshBasicMaterial({ color: '#b8c4de', opacity: 0.055, transparent: true, side: T3.DoubleSide, depthWrite: false }), fire = []; [[5.3, 2.9, 7.36], [-5.3, 2.9, 7.36], [10.5, 3.55, 6.36], [-10.5, 3.55, 6.36]].forEach(p => { const m = new T3.Mesh(new T3.CircleGeometry(2.1, 28), disc); m.position.set(...p); air.add(m); const f = K.glow(p[0] + (p[0] > 0 ? 0.8 : -0.8), p[1] + 0.1, p[2] - 2.7, 1.5, '#7fa0ff', 0.55); air.add(f); fire.push(f); });
    const beams = [-3.2, 3.2].map(x => { const s = K.glow(x, 2.7, 3.7, 8, '#fff1d2', 0); air.add(s); return s; }), under = flat(0, 0, 36, 34, '#060a14', 0), road = flat(0, 0, 21, 74, '#ffe9c4', 0, true), road2 = flat(0, 0, 9, 40, '#fff0d4', 0, true);

    /* ================= oil palms and bush ================= */
    const newList = () => ({ P: [], C: [], U: [], I: [] }), shapeOf = l => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(l.P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(l.C, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(l.U, 2)); g.setIndex(l.I); g.computeVertexNormals(); return g; };
    /** a frond that rises, bends and hangs */
    const frond = function (l, a, o) {
      const n = o.n, sa = Math.sin(a), ca = Math.cos(a), k0 = l.P.length / 3;
      for (let i = 0; i <= n; i++) { const t = i / n, r = o.out * t * (1 - 0.18 * t), y = o.up * t - o.drop * t * t, w = o.wide * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.1)), 0.62); [[-1, -w * 0.35], [0, 0], [1, -w * 0.35]].forEach(e => { l.P.push(sa * r + ca * e[0] * w, y + e[1], ca * r - sa * e[0] * w); const f = (e[0] ? 0.86 : 1.2) * (0.5 + 0.62 * t) * o.light; l.C.push(o.c.r * f, o.c.g * f, o.c.b * f); l.U.push(t, e[0] * 0.5 + 0.5); }); }
      for (let i = 0; i < n; i++) { const k = k0 + i * 3; l.I.push(k, k + 1, k + 4, k, k + 4, k + 3, k + 1, k + 2, k + 5, k + 1, k + 5, k + 4); }
    };
    const comb = K.picture(256, 128, function (g, w, h) { g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = 6 + i * 5.3, l = 60 * Math.sin(Math.PI * Math.min(1, i / 46 * 0.8 + 0.2)); [-1, 1].forEach(s => { g.strokeStyle = i % 2 ? '#f0f0f0' : '#d2d2d2'; g.lineWidth = 3.1; g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 9, h / 2 + s * l * 0.5, x + 21, h / 2 + s * l); g.stroke(); }); } g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
    const leafy = K.stuff({ map: comb, alphaTest: 0.36, side: T3.DoubleSide }), GREEN = new T3.Color('#667a55');
    const crown = (count, n, wide) => { const l = newList(); for (let i = 0; i < count; i++) { const ring = i % 3; frond(l, i * 2.4, { n, out: between(2.8, 3.6), up: [3.5, 2.2, 0.8][ring] * between(0.9, 1.1), drop: [3.4, 3.2, 2.9][ring] * between(0.9, 1.1), wide, c: GREEN, light: [1.12, 0.96, 0.74][ring] }); } return shapeOf(l); };
    const crownFine = crown(24, 6, 0.62), crownPlain = crown(level ? 15 : 11, 3, 0.8);
    const trunk = (rings, sides) => { const pts = []; for (let i = 0; i <= rings; i++) pts.push(new T3.Vector2(mix(0.27, 0.17, i / rings) * (i % 2 ? 1.05 : 0.97), i / rings)); const g = new T3.LatheGeometry(pts, sides); g.setAttribute('color', new T3.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g; };
    const trunkFine = trunk(24, 8), trunkPlain = trunk(1, 5);
    /** bush: a dark, round mass, and fronds that stand out of it */
    const bush = function (fine) {
      const l = newList(), nx = fine ? 11 : 6, ny = fine ? 5 : 3, c = new T3.Color('#334031'); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx * TAU, b = j / ny * Math.PI * 0.62, r = 0.78 * (1 + (K.noise(Math.sin(a) * 2 + 9, Math.cos(a) * 2 + b * 3 + 9) - 0.5) * 0.6), y = Math.cos(b) * r * 0.86, f = 0.32 + 0.6 * clamp(y, 0, 1); l.P.push(Math.sin(a) * Math.sin(b) * r, y, Math.cos(a) * Math.sin(b) * r); l.C.push(c.r * f, c.g * f, c.b * f); l.U.push(0.5, 0.5); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; l.I.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
      const n = fine ? 38 : 9; for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(), r = 0.08 + 0.62 * (i % 6) / 5, k = l.P.length; frond(l, a, { n: fine ? 4 : 2, out: between(0.75, 1.2), up: between(0.45, 1.25), drop: between(0.6, 1.25), wide: fine ? 0.22 : 0.34, c: GREEN, light: between(0.7, 1.15) }); const y = Math.sqrt(1 - r * r) * 0.56; for (let q = k; q < l.P.length; q += 3) { l.P[q] += Math.sin(a) * r; l.P[q + 1] += y; l.P[q + 2] += Math.cos(a) * r; } } return shapeOf(l);
    };
    const bushFine = bush(true), bushPlain = bush(false), cells = {}, cellOf = (x, z) => { const k = Math.floor((x + 440) / 44) + ',' + Math.floor((z + 880) / 44); return cells[k] = cells[k] || { palms: [], bushes: [] }; };
    /** how high a palm may be: the planes come in just above those in front of the strip */
    const under2 = (x, z) => (z < NORTH && Math.abs(x) < 25 ? Math.max(4.5, 0.06 * (30 - z - 55) - 5.4) : 99);
    const HOLES = CLEAR.concat([[-24, -205, 24, -190]]), PALMS = [];
    for (let i = 0, n = level > 1 ? 5200 : level ? 3300 : 1700; i < n; i++) {
      const far = i % 7 === 0, x = between(far ? -96 : -84, far ? 104 : 98), z = between(-440, 330); if (inside(HOLES, x, z, 1.6)) continue; const edge = !inside(HOLES, x, z, 11); if (edge && rnd() < 0.72) continue;
      if (PALMS.some(p => Math.abs(p[0] - x) < 4 && Math.abs(p[2] - z) < 4 && Math.hypot(p[0] - x, p[2] - z) < 3.9)) continue; const h = Math.min(between(7.5, 14.5) + (rnd() < 0.16 ? between(2, 5) : 0), under2(x, z)); PALMS.push([x, h, z]); cellOf(x, z).palms.push([x, h, z]);
      if (i % 2) cellOf(x, z).bushes.push([x + between(-2, 2), 0, z + between(-2, 2), rnd() * TAU, 0, 0, [between(1.3, 2.3), between(1, 2), between(1.3, 2.3)]]);
    }
    /* a hem of bush where the clearing ends */
    const hem = (x, z, s) => { if (!inside(HOLES, x, z, 0.6)) cellOf(x, z).bushes.push([x, 0.05, z, rnd() * TAU, 0, 0, [between(1.1, 1.9) * s, between(0.9, 1.7) * s, between(1.1, 1.9) * s]]); };
    HOLES.forEach(b => { const z0 = Math.max(-420, b[1]), z1 = Math.min(330, b[3]), step = level > 1 ? 2 : level ? 2.5 : 3.6; for (let z = z0; z < z1; z += step) { hem(b[0] - between(1, 3), z, 1); hem(b[2] + between(1, 3), z, 1); } for (let x = b[0]; x < b[2]; x += step) { if (b[1] > -420) hem(x, b[1] - between(1, 3), 1); if (b[3] < 330) hem(x, b[3] + between(1, 3), 1); } });
    const bark = K.stuff({}), hidden = [];
    Object.values(cells).forEach(function (c) {
      const near = c.palms.concat(c.bushes).some(p => p[2] > -90 && p[2] < 190), o = { cast: near, receive: false };
      if (c.palms.length) { K.many(c.palms.map(p => [p[0], p[1] - 0.1, p[2], rnd() * TAU, between(-0.08, 0.08), 0, between(0.9, 1.15)]), leafy, { near: crownFine, far: crownPlain, reach: 20, wide: 4, gone: 480, ...o }); K.many(c.palms.map(p => [p[0], -0.1, p[2], rnd() * TAU, 0, 0, [1, p[1] + 0.1, 1], '#75695c']), bark, { near: trunkFine, far: trunkPlain, reach: 16, wide: 3, ...o }); }
      if (c.bushes.length) hidden.push(K.many(c.bushes, leafy, { near: bushFine, far: bushPlain, reach: 12, wide: 3, gone: 300, ...o }));
    });
    /* further off the palms are a picture with gaps, on long walls */
    const wall = K.picture(2048, 256, function (g, w, h) {
      const S = 12, put = (x, y, r) => { for (let q = -1; q < 2; q++) { g.beginPath(); g.ellipse(x + q * w, y, r, r * 0.62, 0, 0, TAU); g.fill(); } }; g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = 'round';
      for (let i = 0; i < 260; i++) put(rnd() * w, h - between(4, 44), between(10, 34));
      for (let i = 0; i < 54; i++) { const x = i / 54 * w + between(-12, 12), y = h - between(8, 17.5) * S, far = between(2.7, 3.5) * S; for (let q = -1; q < 2; q++) { const X = x + q * w; g.lineWidth = 4.5; g.beginPath(); g.moveTo(X, h); g.lineTo(X + 2, y); g.stroke(); for (let k = 0; k < 17; k++) { const a = -0.35 + k / 16 * (Math.PI + 0.7), dx = Math.cos(a) * far, dy = -Math.sin(a) * far * 0.8; g.lineWidth = 3.6; g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + dx * 0.62, y + dy * 1.15, X + dx, y + dy * 0.55 + far * 0.32); g.stroke(); } } }
    }, { repeat: [1, 1] });
    const dusk = new T3.MeshBasicMaterial({ map: wall, color: '#17233a', alphaTest: 0.5, side: T3.DoubleSide }), hang = function (x0, z0, x1, z1, tall) { const long = Math.hypot(x1 - x0, z1 - z0), g = new T3.PlaneGeometry(long, tall), u = g.attributes.uv, off = rnd(); for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * long / 170 + off); const m = new T3.Mesh(g, dusk); m.position.set((x0 + x1) / 2, tall / 2 - 0.2, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(m); };
    [-1, 1].forEach(s => { hang(s * 27, 300, s * 27, 1720, 19); hang(s * 36, 280, s * 40, 1720, 24); hang(s * 9, -430, s * 6, -900, 20); }); hang(-100, -460, -100, 340, 21); hang(108, -460, 108, 340, 21); hang(-110, 340, -24, 330, 20); hang(24, 330, 116, 340, 20); hang(-110, -455, -7, -440, 21); hang(7, -440, 116, -455, 21); hang(-30, 1715, 30, 1715, 18); hang(-14, -896, 14, -896, 16);
    /* grass at the edges, only near by */
    const tuft = (function () { const P = [], C = [], M = [], I = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + 0.3, r = 0.04 + (k % 3) * 0.06, l = 0.1 + (k % 4) * 0.05, w = 0.012, x = Math.sin(a) * r, z = Math.cos(a) * r, i = P.length / 3; P.push(x - w * Math.cos(a), 0, z + w * Math.sin(a), x + w * Math.cos(a), 0, z - w * Math.sin(a), x + Math.sin(a) * l * 0.55, l, z + Math.cos(a) * l * 0.55); C.push(0.1, 0.14, 0.08, 0.1, 0.14, 0.08, 0.17, 0.22, 0.13); for (let q = 0; q < 3; q++) M.push(0, 1, 0); I.push(i, i + 1, i + 2, i, i + 2, i + 1); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(M, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); return g; })(), tufts = [], blades = K.stuff({});
    const bare = (x, z) => Math.abs(x) < 16 || Object.values(BAY).some(b => x > b[0] - 1 && x < b[2] + 1 && z > b[1] - 1 && z < b[3] + 1) || inside([YARD], x, z, -3) || (x < -18 && x > -46 && z > 112 && z < 156) || (Math.abs(x - 29.4) < 1.6 && z > 4 && z < 12);
    if (level) for (let cx = -66; cx < 66; cx += 22) for (let cz = -200; cz < 176; cz += 22) { const l = []; for (let i = 0; i < (level > 1 ? 620 : 240); i++) { const x = cx + rnd() * 22, z = cz + rnd() * 22; if (!bare(x, z) && inside(CLEAR, x, z, 1)) l.push([x, 0, z, rnd() * TAU, 0, 0, between(0.7, 1.7)]); } if (l.length > 9) tufts.push(K.many(l, blades, { near: tuft, cast: false, receive: false, gone: 24 })); }

    /* ================= things ================= */
    const H = K.heap(), TREE = '#6e5740', TREE2 = '#5b4836', PLANK = '#8a6d4d';
    /* the tower: a floor on four trunks, with a roof of leaves */
    const TW = { x0: -29.7, x1: -25.3, z0: -30.6, z1: -26.6, h: 3.6, long: 4.7, sx: -27.5 };
    [[TW.x0, TW.z0], [TW.x1, TW.z0], [TW.x0, TW.z1], [TW.x1, TW.z1]].forEach(p => H.tube(0.13, 6.2, p[0], 3.1, p[1], TREE, null, 0.1, 8)); [0, 1].forEach(k => H.box(4.7, 0.16, 0.16, -27.5, TW.h - 0.16, k ? TW.z0 : TW.z1, TREE2)); for (let i = 0; i < 11; i++) H.box(0.39, 0.06, 4.3, TW.x0 + 0.24 + i * 0.4, TW.h - 0.03, -28.6, i % 2 ? PLANK : '#7d6246');
    [0.5, 0.98].forEach(y => { H.tube(0.045, 4.4, -27.5, TW.h + y, TW.z0, TREE, [0, 0, HP]).tube(0.045, 4, TW.x0, TW.h + y, -28.6, TREE, [HP, 0, 0]).tube(0.045, 4, TW.x1, TW.h + y, -28.6, TREE, [HP, 0, 0]); [-1, 1].forEach(s => H.tube(0.045, 1.5, -27.5 + s * 1.45, TW.h + y, TW.z1, TREE, [0, 0, HP])); });
    const RISE = 13; for (let i = 0; i < RISE; i++) H.box(1.05, 0.05, 0.28, TW.sx, TW.h * (1 - (i + 1) / (RISE + 1)), TW.z1 + (i + 0.6) * TW.long / RISE, PLANK); [-1, 1].forEach(s => H.box(0.07, 0.16, Math.hypot(TW.h, TW.long), TW.sx + s * 0.56, TW.h / 2 - 0.05, TW.z1 + TW.long / 2, TREE2, [Math.atan2(TW.h, TW.long), 0, 0]));
    H.box(3.0, 0.05, 0.8, -28.1, TW.h + 0.78, TW.z0 + 0.62, PLANK); [[-29.45, -30.3], [-26.75, -30.3], [-29.45, -29.65], [-26.75, -29.65]].forEach(p => H.box(0.06, 0.78, 0.06, p[0], TW.h + 0.39, p[1], TREE2));
    H.box(0.62, 0.36, 0.34, -28.5, TW.h + 0.99, -30.05, '#4c5648').box(0.4, 0.28, 0.3, -27.8, TW.h + 0.95, -30.05, '#3f473c').box(0.14, 0.05, 0.2, -27.35, TW.h + 0.83, -29.85, '#1f2224').tube(0.03, 0.2, -27.35, TW.h + 0.92, -29.9, '#1f2224', [0.4, 0, 0]).ball(0.045, -27.35, TW.h + 1.03, -29.87, '#33383c').box(0.3, 0.02, 0.22, -28.1, TW.h + 0.815, -29.75, '#d8d1bc', [0, 0.2, 0]).tube(0.05, 9.5, -30.6, 4.7, -31.2, '#6c7076', null, 0.03, 7).box(1.5, 0.03, 0.03, -30.6, 9, -31.2, '#6c7076').box(1.1, 0.03, 0.03, -30.6, 8.5, -31.2, '#6c7076');
    const dials = K.heap(); for (let i = 0; i < 3; i++) dials.tube(0.045, 0.01, -28.68 + i * 0.17, TW.h + 1.05, -29.875, ['#ffcf7a', '#ffd99a', '#8fe0a0'][i], [HP, 0, 0], undefined, 12); dials.box(0.2, 0.03, 0.01, -28.5, TW.h + 0.93, -29.876, '#ffb45c');
    /* leaves that hide it: fronds on the roof and at its sides */
    const thatch = newList(); { const c = new T3.Color('#8b8a55'), add = (x, y, z, a, o) => { const k = thatch.P.length; frond(thatch, a, o); for (let i = k; i < thatch.P.length; i += 3) { thatch.P[i] += x; thatch.P[i + 1] += y; thatch.P[i + 2] += z; } }; for (let i = 0; i < 74; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 1.7, x = -27.5 + Math.sin(a) * r, z = -28.6 + Math.cos(a) * r; add(x, 6.75 - r * 0.32 + rnd() * 0.12, z, a + between(-0.5, 0.5), { n: 4, out: between(1.7, 2.6), up: 0.12, drop: between(0.7, 1.35), wide: 0.62, c: i % 3 ? c : GREEN, light: between(0.75, 1.15) }); } [[TW.x0 - 0.15, -HP], [TW.x1 + 0.15, HP]].forEach(s => { for (let i = 0; i < 7; i++) if (s[1] < 0 || i < 3) add(s[0], TW.h + between(-0.2, 0.3), -30.4 + i * 0.62, s[1] + between(-0.25, 0.25), { n: 4, out: 0.7, up: 0.2, drop: between(2.4, 3.2), wide: 0.6, c: i % 2 ? c : GREEN, light: 0.95 }); }); }
    H.tube(2.9, 1.1, -27.5, 6.35, -28.6, '#5e5a3c', [0, 0.78, 0], 0.5, 4);
    const roof = new T3.Mesh(shapeOf(thatch), leafy); roof.castShadow = true; scene.add(roof); LIT.push([-27.8, 5.5, -29.2, 0.4]); K.glow(-28.5, 4.68, -29.8, 0.9, '#ffb45c', 0.5);
    const lampShade = [-27.6, 5.62, -29.7]; H.tube(0.14, 0.12, ...lampShade, '#2c2f31', null, 0.05, 10); K.glow(-27.6, 5.5, -29.7, 1.1, '#ff9c4a', 0.6);

    /* sandbags: around the gun, in front of the shelter */
    const bag = K.sack(7, 3, 4), bagPlain = K.sack(3, 2, 2), jute = K.stuff({}), bags = [], SAND = ['#9b8c68', '#8d7f5e', '#a89873', '#877a5c'];
    const GUN = { x: -27.6, z: 3.4 }; for (let c = 0; c < 4; c++) { const r = 3.05, n = 21; for (let i = 0; i < n; i++) { const a = (i + (c % 2) * 0.5) / n * TAU; if (Math.abs(((a - 1.25) + Math.PI + TAU) % TAU - Math.PI) < 0.36) continue; bags.push([GUN.x + Math.sin(a) * r, 0.14 + c * 0.25, GUN.z + Math.cos(a) * r, a + between(-0.06, 0.06), 0, 0, [0.86, 0.8, 0.8], pick(SAND)]); } }
    /* the shelter: a mound of earth over a room of trunks */
    const DUG = { x: 29.4, z0: 9.75, z1: 17.6, r: 5.2, h: 2.35 }, mound = (x, z) => { if (z < DUG.z0) return 0; const u = Math.abs(x - DUG.x) / DUG.r, v = Math.max(0, (z - DUG.z0 - 2.6) / (DUG.z1 - DUG.z0 - 2.6)); return u >= 1 || v >= 1 ? 0 : DUG.h * (1 - Math.pow(u, 2.6)) * (1 - v * v) * mix(1, smooth(0, 1.9, z - DUG.z0), smooth(0.5, 0.78, u)) * (0.94 + 0.12 * K.noise(x * 1.3 + 40, z * 1.3)); };
    { const nx = 30, nz = 22, p = [], c = [], q = [], col = new T3.Color('#75614f'), gr = new T3.Color('#586650'); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = mix(DUG.x - DUG.r, DUG.x + DUG.r, i / nx), z = mix(DUG.z0, DUG.z1, j / nz), m = smooth(0.4, 0.62, K.noise(x * 1.1 + 5, z * 1.1 + 30)), k = 0.8 + 0.4 * K.noise(x * 3 + 4, z * 3 + 9); p.push(x, mound(x, z) - 0.02, z); c.push(mix(col.r, gr.r, m) * k, mix(col.g, gr.g, m) * k, mix(col.b, gr.b, m) * k); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; q.push(a, a + nx + 1, a + nx + 2, a, a + nx + 2, a + 1); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); g.setIndex(q); g.computeVertexNormals(); const m = new T3.Mesh(g, rough(K.stuff({ side: T3.DoubleSide }), 0.6, 0.3)); m.castShadow = m.receiveShadow = true; scene.add(m); }
    for (let c = 0; c < 9; c++) for (let i = 0; i < 9; i++) { const x = DUG.x - 3.9 + (i + (c % 2) * 0.5) * 0.9; if (Math.abs(x - DUG.x) < 1.02 && c < 7) continue; if (0.14 + c * 0.25 > mound(x, DUG.z0 + 0.4) + 0.12) continue; bags.push([x, 0.14 + c * 0.25, DUG.z0 - 0.12 + c * 0.03, between(-0.05, 0.05), 0, 0, [0.88, 0.8, 0.86], pick(SAND)]); }
    [-1, 1].forEach(s => { H.tube(0.11, 1.85, DUG.x + s * 0.62, 0.92, DUG.z0 - 0.3, TREE, null, 0.1, 8); for (let k = 0; k < 4; k++) bags.push([DUG.x + s * 1.12, 0.14 + k * 0.25, DUG.z0 - 0.9 - (3 - k) * 0.12, HP + between(-0.1, 0.1), 0, 0, [0.88, 0.8, 0.86], pick(SAND)]); }); for (let i = 0; i < 4; i++) H.tube(0.1, 2.1, DUG.x, 1.92 + (i % 2) * 0.04, DUG.z0 - 0.34 + i * 0.2, i % 2 ? TREE : TREE2, [0, 0, HP], undefined, 8);
    const cave = new T3.Mesh(K.bake(K.heap().box(1.16, 1.84, 5, DUG.x, 0.92, DUG.z0 + 2.2, '#6d5237').geo(), (x, y, z) => { const l = 0.1 + 0.6 * smooth(DUG.z0, DUG.z0 + 4.4, z) * (0.7 + y * 0.2); return [l, l * 0.66, l * 0.36]; }), new T3.MeshBasicMaterial({ vertexColors: true, side: T3.BackSide })); scene.add(cave);
    K.glow(DUG.x + 0.3, 1.5, DUG.z0 + 3.4, 1.3, '#ff9a48', 0.42); LIT.push([DUG.x, 1.5, DUG.z0 - 0.5, 0.26]);
    K.many(bags, jute, { near: bag, far: bagPlain, reach: 12, wide: 1 });
    /* the gun, a 40 millimetre Bofors */
    { const G = K.heap(), IRON = '#4d5548', IRON2 = '#3c4239'; G.box(0.24, 0.16, 3.9, 0, 0.2, 0, IRON2).box(3.4, 0.16, 0.24, 0, 0.2, 0, IRON2).tube(0.42, 0.55, 0, 0.5, 0, IRON, null, 0.34, 12).box(1.5, 0.08, 1.7, 0, 0.8, -0.1, IRON2); [-1, 1].forEach(s => { G.box(0.1, 0.62, 0.7, s * 0.26, 1.12, 0, IRON).box(0.4, 0.07, 0.4, s * 0.82, 1.12, -0.35, IRON2).box(0.05, 0.3, 0.36, s * 0.82, 1.3, -0.56, IRON2).tube(0.16, 0.03, s * 0.62, 1.42, 0.22, IRON2, [0, 0, HP], undefined, 12).tube(0.03, 0.55, s * 0.82, 0.95, -0.1, IRON2, [0.5, 0, 0]); [-1.55, 1.55].forEach(z => G.tube(0.36, 0.16, s * 0.95, 0.36, z, '#232323', [0, 0, HP], undefined, 14).tube(0.17, 0.18, s * 0.95, 0.36, z, IRON, [0, 0, HP], undefined, 10)); });
      const T = K.heap().box(0.3, 0.34, 1.15, 0, 0, -0.1, IRON).box(0.2, 0.42, 0.3, 0, 0.32, -0.12, IRON2).tube(0.085, 0.7, 0, 0.02, 0.8, IRON2, [HP, 0, 0], undefined, 10).tube(0.045, 1.9, 0, 0.02, 1.6, IRON, [HP, 0, 0], 0.036, 10).tube(0.085, 0.26, 0, 0.02, 2.62, IRON2, [HP, 0, 0], 0.05, 10), tilt = new T3.Matrix4().makeRotationX(-0.72).setPosition(0, 1.42, 0); G.put(T.turn(tilt).geo(), '#ffffff', 0, 0, 0); const place = new T3.Matrix4().makeRotationY(2.5).setPosition(GUN.x, 0, GUN.z); H.put(G.turn(place).geo(), '#ffffff', 0, 0, 0); for (let i = 0; i < 9; i++) H.tube(0.028, 0.44, GUN.x + 1.7 + (i % 3) * 0.09, 0.32 + Math.floor(i / 3) * 0.08, GUN.z - 1.5, '#a98f4c', [HP, 0, 0.2], undefined, 7); H.box(0.62, 0.26, 0.9, GUN.x + 1.8, 0.13, GUN.z - 1.45, '#4c5644'); }

    /* the hole that was filled, and the bulldozer */
    const HOLE = { x: -4.6, z: 45.5, r: 3.1 }; { const m = lay(new T3.PlaneGeometry(9.4, 9.4), rough(K.stuff({ vertexColors: false, transparent: true, map: K.picture(256, 256, (g, w, h) => K.dots(g, w, h, function (x, y) { const u = (x / w - 0.5) * 9.4, v = (y / h - 0.5) * 9.4, a = Math.atan2(v, u), r = Math.hypot(u, v), e = HOLE.r + (K.noise(Math.cos(a) * 2.4 + 9, Math.sin(a) * 2.4 + 9) - 0.5) * 2, n = K.cloudy(u * 1.6 + 20, v * 1.6 + 20, 4), rut = Math.abs(Math.sin(v * 9)) * (Math.abs(Math.abs(u + v * 0.2) - 0.9) < 0.28 ? 1 : 0), rim = Math.exp(-Math.pow((r - e) * 3, 2)), f = (0.72 + n * 0.5 - rim * 0.3 - rut * 0.16), s = smooth(e + 1.3, e + 0.1, r) * (r > e + 0.12 ? 0.6 : 1) * (r > e + 0.3 ? n * 1.4 : 1); return [176 * f, 116 * f, 82 * f, 255 * clamp(s, 0, 1)]; })) }), 1, 0.4), HOLE.x, HOLE.z, -5); void m; }
    const DOZ = { x: -17.9, z: 51.5, turn: 2.0 }; { const D = K.heap(), Y = '#a78a48', Y2 = '#84703f', DK = '#2a2826'; [-1, 1].forEach(s => { D.box(0.46, 0.5, 2.6, s * 0.94, 0.48, 0, DK).tube(0.34, 0.46, s * 0.94, 0.42, 1.3, DK, [0, 0, HP], undefined, 14).tube(0.34, 0.46, s * 0.94, 0.42, -1.3, DK, [0, 0, HP], undefined, 14).box(0.2, 0.3, 2.3, s * 1.16, 0.46, 0, Y2); for (let k = 0; k < 13; k++) D.box(0.5, 0.05, 0.07, s * 0.94, 0.76, -1.4 + k * 0.235, '#4a4744'); D.box(0.12, 0.16, 2.9, s * 1.34, 0.5, 0.75, Y2); });
      D.box(1.02, 0.9, 1.9, 0, 1.28, 0.55, Y).box(0.92, 0.95, 0.1, 0, 1.25, 1.53, DK).box(1.5, 0.5, 1.1, 0, 0.98, -0.75, Y2).box(0.6, 0.12, 0.55, 0, 1.3, -0.95, DK).box(0.6, 0.55, 0.1, 0, 1.6, -1.25, DK).tube(0.045, 0.85, 0.2, 2.1, 0.75, DK).tube(0.09, 0.24, -0.2, 1.84, 0.75, DK).tube(0.02, 0.55, -0.22, 1.72, -0.35, DK, [0.3, 0, 0]).tube(0.02, 0.55, 0.22, 1.72, -0.35, DK, [0.2, 0, 0]); for (let k = 0; k < 5; k++) D.box(3.2, 0.24, 0.06, 0, 0.18 + k * 0.21, 2.32 - Math.sin(k / 4 * Math.PI) * 0.12, k ? Y : '#b9b4a8', [k * 0.16 - 0.3, 0, 0]);
      H.put(D.turn(new T3.Matrix4().makeRotationY(DOZ.turn).setPosition(DOZ.x, 0, DOZ.z)).geo(), '#ffffff', 0, 0, 0); }
    /* palm leaves lie ready at the side */
    { const l = newList(), c = new T3.Color('#7d8a4c'), add = (x, z, a) => { const k = l.P.length; frond(l, a, { n: 3, out: between(2.4, 3.2), up: 0.32, drop: 0.36, wide: 0.6, c: rnd() < 0.4 ? c : GREEN, light: between(0.8, 1.2) }); const y = between(0.06, 0.55); for (let i = k; i < l.P.length; i += 3) { l.P[i] += x; l.P[i + 1] += y; l.P[i + 2] += z; } }; [[16.2, 73], [-15.6, 62.5], [16, 24]].forEach(p => { for (let i = 0; i < 26; i++) add(p[0] + between(-0.9, 0.9), p[1] + between(-1.5, 1.5), between(-0.5, 0.5) + (i % 2 ? Math.PI : 0)); }); const m = new T3.Mesh(shapeOf(l), leafy); m.castShadow = true; scene.add(m); }

    /* lorries */
    const lorryShape = function (colour, load) {
      const L = K.heap(), WOOD = '#8a6b4a', TYRE = '#232220', dark = '#' + new T3.Color(colour).multiplyScalar(0.6).getHexString();
      L.box(2.1, 0.22, 7.4, 0, 0.78, 0.2, '#35302a').box(1.95, 0.95, 1.5, 0, 1.36, 2.55, colour).box(1.5, 0.62, 1.25, 0, 1.18, 3.75, colour).box(1.9, 0.78, 1.32, 0, 2.18, 2.42, colour).box(1.62, 0.5, 0.06, 0, 2.2, 3.1, '#141a20', [-0.08, 0, 0]).box(2.0, 0.12, 1.5, 0, 2.6, 2.42, dark);
      [-1, 1].forEach(s => { L.box(0.06, 0.46, 0.84, s * 0.96, 2.2, 2.44, '#141a20').box(0.42, 0.5, 1.35, s * 0.86, 0.98, 3.68, dark).ball(0.13, s * 0.62, 1.3, 4.4, '#55575a').box(0.07, 0.8, 5.0, s * 1.08, 1.42, -0.95, WOOD); for (let k = 0; k < 5; k++) L.box(0.1, 0.95, 0.1, s * 1.12, 1.42, -3.2 + k * 1.12, '#5f472f'); [3.55, -1.5, -2.55].forEach(z => L.tube(0.5, 0.3, s * 0.9, 0.5, z, TYRE, [0, 0, HP], undefined, 14).tube(0.2, 0.32, s * 0.9, 0.5, z, '#77736a', [0, 0, HP])); });
      L.box(2.2, 0.12, 5.1, 0, 0.98, -0.95, WOOD).box(2.2, 0.9, 0.08, 0, 1.45, 1.6, WOOD).box(1.3, 0.4, 0.1, 0, 1.08, 4.4, '#8d8a80').box(2.0, 0.14, 0.14, 0, 0.72, 4.5, '#8d8a80');
      if (load) for (let z = -3.1, k = 0; z < 1.3; z += 0.5, k++) for (let x = -0.62; x < 0.7; x += 0.62) for (let y = 0; y < (load > 1 ? 3 : 1 + (k + Math.round(x * 2)) % 2); y++) L.ball(0.3, x + between(-0.05, 0.05), 1.18 + y * 0.24, z, ['#c9c0a6', '#b7ad92', '#9c8258'][(k + y) % 3], [1.08, 0.48, 0.82]);
      return L;
    };
    const RIGS = [[46.65, -16.75, HP, '#4f6350', 1], [73.4, 9, Math.PI, '#6d5a42', 2], [73.2, 20.2, Math.PI, '#74463a', 0], [73.5, 31.4, Math.PI, '#4a5a6c', 0], [73.1, 42.6, Math.PI, '#5d6650', 0], [73.4, 53.8, Math.PI, '#76623f', 0], [47.2, 95.2, HP, '#46523f', 0]], boxOf = r => { const c = Math.abs(Math.cos(r[2])) > 0.5; return c ? [r[0] - 1.25, r[1] - 4.6, r[0] + 1.25, r[1] + 4.6] : [r[0] - 3.6, r[1] - 1.25, r[0] + 4.6, r[1] + 1.25]; };
    RIGS.forEach(r => H.put(lorryShape(r[3], r[4]).turn(new T3.Matrix4().makeRotationY(r[2]).setPosition(r[0], 0, r[1])).geo(), '#ffffff', 0, 0, 0)); RIGS.forEach(r => { const c = Math.abs(Math.cos(r[2])) > 0.5; flat(r[0] + (c ? 0 : 0.4), r[1], c ? 4 : 10, c ? 10 : 4, '#0a0f1c', 0.55); });
    const van = new T3.Mesh(lorryShape('#5b6b58', 2).geo(), iron); van.position.set(78.4, 0, 40); van.rotation.y = Math.PI; scene.add(van);

    /* what came with the plane: sacks, bales of dried fish, boxes, drums */
    const label = K.picture(256, 256, function (g, w, h) { g.fillStyle = '#e9e2cd'; g.fillRect(0, 0, w, h); K.dots(g, w, h, (x, y) => { const f = 0.86 + 0.16 * rnd() + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0); return [236 * f, 228 * f, 208 * f]; }); g.fillStyle = '#27365c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 62px "Atkinson Hyperlegible Next", Arial, sans-serif'; g.save(); g.translate(w / 2, h * 0.3); g.scale(1, -1); g.fillText('C.S.M.', 0, -14); g.font = '700 21px "Atkinson Hyperlegible Next", Arial, sans-serif'; g.fillText('CORN SOYA MILK', 0, 34); g.restore(); g.font = '700 46px "Atkinson Hyperlegible Next", Arial, sans-serif'; g.fillText('C.S.M.', w / 2, h * 0.8); });
    const flour = K.stuff({ map: label }), sackFine = K.sack(9, 4, 6), sackPlain = K.sack(4, 2, 3), SACK = [0.78, 0.68, 0.74], WHITE = ['#ffffff', '#f0ead8', '#e2dac4', '#f6f2e6'], PILE = { x: 57.6, z: -3.2 }, heapOf = [];
    for (let c = 0; c < 6; c++) for (let i = 0; i < 6 - (c > 3 ? c - 3 : 0); i++) for (let k = 0; k < 3; k++) heapOf.push([PILE.x + (i - 2.5) * 0.83 + (c > 3 ? (c - 3) * 0.4 : 0) + between(-0.03, 0.03), 0.13 + c * 0.24, PILE.z + (k - 1) * 0.5, between(-0.06, 0.06), 0, 0, SACK, pick(WHITE)]); [[2.9, 0.13, 0.9, 0.4], [3.6, 0.13, 0.4, 1.3], [-3.3, 0.13, 0.7, 0.2]].forEach(d => heapOf.push([PILE.x + d[0], d[1], PILE.z + d[2], d[3], 0, 0, SACK, pick(WHITE)]));
    K.many(heapOf, flour, { near: sackFine, far: sackPlain, reach: 11, wide: 1 });
    /* dried cod, as hard as wood, and bales of it */
    const cod = K.bake(hull([[-0.42, 0.105, 0.006, 0], [-0.36, 0.07, 0.008, 0], [-0.3, 0.02, 0.013, 0], [-0.17, 0.042, 0.02, 0.006], [0, 0.07, 0.027, 0.012], [0.17, 0.086, 0.03, 0.01], [0.3, 0.074, 0.028, 0], [0.39, 0.036, 0.02, -0.006], [0.42, 0.004, 0.004, -0.006]], level ? 9 : 6), (x, y, z) => { const f = 0.72 + 0.5 * K.noise(x * 30 + 9, z * 16 + 20) - 1.6 * Math.abs(x); return [f, f * 0.98, f * 0.94]; }), fish = [], FISH = ['#b39a70', '#a18a62', '#c4ad82', '#8f7a56', '#ab9268'];
    const bale = (x, z, turn) => { for (let k = 0; k < 9; k++) for (let i = 0; i < 7; i++) { const u = (i - 3 + (k % 2) * 0.4) * 0.132 + between(-0.02, 0.02), w = between(-0.06, 0.06), s = Math.sin(turn), c = Math.cos(turn); fish.push([x + c * u + s * w, 0.04 + k * 0.055, z - s * u + c * w, turn + between(-0.09, 0.09) + ((k + i) % 2 ? Math.PI : 0), between(-0.05, 0.05), between(-0.2, 0.2), between(0.92, 1.1), pick(FISH)]); } [-0.2, 0.2].forEach(v => { const q = [x + Math.sin(turn) * v, z + Math.cos(turn) * v]; H.box(1.0, 0.012, 0.022, q[0], 0.545, q[1], '#8b8578', [0, turn, 0]); [-1, 1].forEach(s => H.box(0.012, 0.54, 0.022, q[0] + Math.cos(turn) * s * 0.5, 0.275, q[1] - Math.sin(turn) * s * 0.5, '#8b8578', [0, turn, 0])); }); };
    bale(53.1, -1.3, 1.72); bale(54.2, -1.15, 1.5); bale(53.8, -2.4, 1.62); [[53.5, 0.58, -1.5, 1.4], [54.3, 0.58, -1.1, 0.9], [52.7, 0.04, -0.2, 1.9], [55.2, 0.04, 0.3, 0.6], [53.7, 0.04, 0.35, 2.5]].forEach(d => fish.push([d[0], d[1], d[2], d[3], 0, 0.1, 1.15, pick(FISH)])); K.many(fish, bark, { near: cod, reach: 14, wide: 1 });
    const carton = K.picture(128, 128, function (g, w, h) { g.fillStyle = '#b99a6b'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,48,24,.8)'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2); g.fillStyle = 'rgba(232,214,172,.6)'; g.fillRect(0, h / 2 - 7, w, 14); g.fillStyle = '#4b2f1c'; g.textAlign = 'center'; g.font = '700 21px "Atkinson Hyperlegible Next", Arial, sans-serif'; g.fillText('DRIED', w / 2, 38); g.fillText('MILK', w / 2, 100); }), cube = new T3.BoxGeometry(0.62, 0.42, 0.44), stack = []; cube.setAttribute('color', new T3.Float32BufferAttribute(new Float32Array(72).fill(1), 3)); for (let c = 0; c < 4; c++) for (let i = 0; i < 5 - c; i++) for (let k = 0; k < 2; k++) stack.push([61.6 + (i - 2) * 0.64 + c * 0.3, 0.21 + c * 0.42, -4.4 + k * 0.46, between(-0.04, 0.04), 0, 0, 1, pick(['#ffffff', '#efe3cd', '#ddd0b6'])]); K.many(stack, K.stuff({ map: carton }), { near: cube, wide: 1 });
    [[64.2, -9.4], [64.9, -8.7], [64.1, -8.4], [65, -9.7], [15.6, 81], [16.3, 81.6], [15.7, 82], [-15.8, -8], [-16.5, -8.4]].forEach((p, i) => H.tube(0.29, 0.88, p[0], 0.44, p[1], ['#5b6a55', '#7a4334', '#4d5a68'][i % 3], null, undefined, 14).tube(0.3, 0.03, p[0], 0.3, p[1], '#3b423a', null, undefined, 14).tube(0.3, 0.03, p[0], 0.6, p[1], '#3b423a', null, undefined, 14));
    /* long boxes at the third plane */
    const CRATE = ['#6a5636', '#5d4b2f', '#74603d']; for (let c = 0; c < 3; c++) for (let i = 0; i < 4 - c; i++) H.box(0.46, 0.34, 1.7, 42.2 + i * 0.5 + c * 0.25, 0.17 + c * 0.35, 99.2, CRATE[(i + c) % 3], [0, between(-0.03, 0.03), 0]); for (let y = 0; y < 2; y++) for (let k = 0; k < 3; k++) H.box(1.7, 0.34, 0.46, 45.2, 1.22 + y * 0.35, 94.7 + k * 0.5, CRATE[(k + y) % 3]);
    /* stairs of wood to the front door of the plane with the children */
    const ST = { x: -29.4, z0: 32.6, z1: 36, n: 13 }; for (let i = 0; i < ST.n; i++) H.box(1.0, 0.05, 0.27, ST.x, STEP2.floor * (i + 1) / ST.n, mix(ST.z0, ST.z1, (i + 0.5) / ST.n), PLANK); [-1, 1].forEach(s => { H.box(0.06, 0.16, Math.hypot(3.4, 3.4), ST.x + s * 0.53, STEP2.floor / 2, (ST.z0 + ST.z1) / 2, TREE2, [-Math.atan2(3.4, 3.4), 0, 0]).box(0.05, 0.05, Math.hypot(3.4, 3.4), ST.x + s * 0.53, STEP2.floor / 2 + 0.92, (ST.z0 + ST.z1) / 2, TREE2, [-Math.atan2(3.4, 3.4), 0, 0]); [0.1, 0.9].forEach(k => H.box(0.05, 0.95, 0.05, ST.x + s * 0.53, STEP2.floor * k + 0.45, mix(ST.z0, ST.z1, k), TREE2)); H.box(0.07, STEP2.floor, 0.07, ST.x + s * 0.5, STEP2.floor / 2, ST.z1 - 0.15, TREE2); });
    const BENCH = { x: -25.6, z: 24.6, turn: 2.62, w: 4.2 }; H.box(BENCH.w, 0.1, 0.36, BENCH.x, 0.34, BENCH.z, PLANK, [0, BENCH.turn, 0]); [-1, 1].forEach(s => H.box(0.3, 0.3, 0.3, BENCH.x + Math.cos(BENCH.turn) * s * 1.7, 0.15, BENCH.z - Math.sin(BENCH.turn) * s * 1.7, TREE2, [0, BENCH.turn, 0]));

    /* the church, with two towers */
    const CH = { x0: -66, x1: -47, z: 138, w: 9.2, h: 5.6 }, LIME = '#cfcbbd', LIME2 = '#b9b5a8', TIN = '#6f6a6a';
    { const prism = (function () { const g = new T3.BufferGeometry(), v = [[0, 0, -0.5], [0, 0, 0.5], [0, 1, 0], [1, 0, -0.5], [1, 0, 0.5], [1, 1, 0]], f = [[0, 1, 2], [3, 5, 4], [1, 4, 5], [1, 5, 2], [0, 2, 5], [0, 5, 3]], P = []; f.forEach(t => t.forEach(i => P.push(...v[i]))); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; })(), long = CH.x1 - CH.x0;
      H.box(long, CH.h, CH.w, (CH.x0 + CH.x1) / 2, CH.h / 2, CH.z, LIME).put(prism, TIN, CH.x0 - 0.4, CH.h - 0.1, CH.z, null, [long + 0.6, 3.6, CH.w + 1]).put(prism, LIME, CH.x1 - 0.1, CH.h - 0.1, CH.z, null, [0.24, 3.9, CH.w * 0.98]).box(long + 0.6, 0.5, CH.w + 0.5, (CH.x0 + CH.x1) / 2, 0.25, CH.z, LIME2);
      [-1, 1].forEach(s => { const z = CH.z + s * 4.3, x = CH.x1 + 0.3; H.box(2.7, 10.4, 2.7, x, 5.2, z, LIME).box(3, 0.3, 3, x, 6.1, z, LIME2).box(3, 0.3, 3, x, 10.4, z, LIME2).tube(2.0, 6.4, x, 13.7, z, TIN, [0, Math.PI / 4, 0], 0.03, 4).box(0.09, 1.1, 0.09, x, 17.3, z, LIME2).box(0.09, 0.09, 0.62, x, 17.45, z, LIME2); [2.9, 8.2].forEach(y => { H.box(0.06, 1.5, 0.72, x + 1.36, y, z, '#23262d').tube(0.36, 0.06, x + 1.36, y + 0.75, z, '#23262d', [0, 0, HP], undefined, 14).box(0.72, 1.5, 0.06, x, y, z + s * 1.36, '#23262d'); }); for (let i = 0; i < 5; i++) H.box(1.05, 2.3, 0.06, CH.x0 + 2.2 + i * 3.4, 2.9, CH.z + s * (CH.w / 2 + 0.02), '#23262d').box(1.4, 0.16, 0.16, CH.x0 + 2.2 + i * 3.4, 1.66, CH.z + s * (CH.w / 2 + 0.06), LIME2); });
      H.box(0.08, 2.9, 1.9, CH.x1 + 0.04, 1.75, CH.z, '#3b2a20').tube(0.95, 0.08, CH.x1 + 0.04, 3.2, CH.z, '#3b2a20', [0, 0, HP], undefined, 18).box(0.1, 3.2, 0.08, CH.x1 + 0.07, 1.8, CH.z, LIME2).tube(0.95, 0.08, CH.x1 + 0.06, 6.1, CH.z, '#23262d', [0, 0, HP], undefined, 20); for (let i = 0; i < 3; i++) H.box(0.5, 0.16, 4 + i * 0.5, CH.x1 + 0.6 + i * 0.45, 0.4 - i * 0.16, CH.z, LIME2); }
    const GRAVES = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) GRAVES.push([-37.6 + r * 3.7, 122.6 + i * 2.1]); GRAVES.forEach((p, i) => { H.ball(1, p[0], 0.02, p[1], i % 3 ? '#8a7059' : '#7f6751', [1.06, 0.17, 0.44]).box(0.08, 1.14, 0.09, p[0] - 1.22, 0.57, p[1], '#d9d3c2', [0, 0, between(-0.05, 0.05)]).box(0.07, 0.09, 0.66, p[0] - 1.22, 0.84, p[1], '#d9d3c2', [between(-0.05, 0.05), 0, 0]); });
    H.mesh(rough(K.stuff({}), 0.24, 0)); const glow2 = new T3.Mesh(dials.geo(), new T3.MeshBasicMaterial({ vertexColors: true, fog: false })); scene.add(glow2);

    /* ================= people. They stand for nobody ================= */
    const folk = K.people(56), SKIN = ['#4a2f20', '#3f281b', '#583a28', '#4f3322', '#35221a'], KHAKI = ['#7d7a55', '#6f7450', '#8a8460'], DRAB = ['#5e5f45', '#4d5140', '#6a6448'], SHIRT = ['#c9c2ae', '#9b8a6c', '#7e8794', '#a97f6c'], still = [];
    const soldier = o => { const m = folk.add(Object.assign({ top: pick(KHAKI), bot: pick(DRAB), cap: rnd() < 0.6 ? '#555b40' : 0, long: rnd() < 0.6 }, o)); return m; }, man = o => folk.add(Object.assign({ top: pick(SHIRT), bot: '#3d3c3a', long: true }, o)), stay = m => { still.push([m.x, m.z, 0.42]); return m; };
    /* the first plane: two in the door, two on the lorry, and the sacks between them */
    const hands = [[45.05, 0], [46.5, 0.5]].map(d => ({ x: d[0], off: d[1], up: soldier({ x: d[0], z: -18.95, y0: DOOR.floor, turn: 0, cap: 0 }), low: soldier({ x: d[0] + 0.1, z: -17.35, y0: 1.38, turn: Math.PI, cap: 0 }) }));
    const way = K.round([[56.7, -1.7, 1.8, true], [60, 2.2, 0, true], [68.4, 7.4, 0, true], [71.5, 9.8, 2, false], [70.6, 6.2, 0, false], [62.6, 0.2, 0, false], [58.7, -1.5, 0, false]], 1.25), carriers = []; for (let i = 0; i < 5; i++) carriers.push({ m: soldier({ x: 60, z: 0, cap: 0 }), way, off: way.all / 5 * i + 5 });
    soldier({ x: 73.3, z: 10.4, y0: 1.75, turn: -HP, bow: 0.4, cap: 0 });
    stay(man({ x: 22.4, z: -12.6, turn: 1.9, top: '#e6e4dc', bot: '#2f3440', skin: '#c99a7c', lift: 0.3 })); stay(soldier({ x: 23.6, z: -13.1, turn: -1.2, cap: '#434a36' })); stay(man({ x: 28.2, z: -17.6, turn: 2.9, top: '#b9bcc0', skin: '#cfa285', lift: 0.7 }));
    stay(soldier({ x: 42.2, z: -13.8, turn: 2.4 }));
    /* the tower and the gun */
    const radio = man({ x: -28.3, z: -29.15, y0: TW.h, turn: Math.PI, top: '#8a8460', bot: '#5e5f45', lift: 0.32, bow: 0.12 }); stay(soldier({ x: -25.7, z: -20.4, turn: 1.2 }));
    const gt = 2.5, atGun = (u, w, o) => soldier(Object.assign({ x: GUN.x + u * Math.cos(gt) + w * Math.sin(gt), z: GUN.z - u * Math.sin(gt) + w * Math.cos(gt), turn: gt, cap: '#4a5038' }, o)); atGun(0.82, -0.32, { y0: 0.68, sit: 1, lift: 0.36 }); atGun(-0.82, -0.32, { y0: 0.68, sit: 1, lift: 0.36 }); const loader = atGun(0, -0.86, { y0: 0.84, lift: 0.4 }), looker = stay(soldier({ x: -23.6, z: 4.6, turn: 1.9, lift: 0.72, cap: '#4a5038' }));
    /* the hole */
    soldier({ x: DOZ.x - 0.95 * Math.sin(DOZ.turn), z: DOZ.z - 0.95 * Math.cos(DOZ.turn), y0: 0.92, sit: 1, lift: 0.34, turn: DOZ.turn }); const ram = [[-6.3, 43.7, 0.7, 0], [-3.3, 47.4, 3.4, 1.7]].map(p => ({ off: p[3], m: soldier({ x: p[0], z: p[1], turn: p[2], cap: 0, bow: 0.2, lift: 0.35 }) })); const digger = soldier({ x: -8.4, z: 47.2, turn: 1.9, cap: 0, bow: 0.4, lift: 0.2 }); [ram[0].m, ram[1].m, digger].forEach(m => still.push([m.x, m.z, 0.6]));
    /* the third plane: long boxes, two men to each */
    soldier({ x: 46.1, z: 93.05, y0: 3.62, turn: 0 }); soldier({ x: 46.6, z: 94.9, y0: 1.6, turn: Math.PI, lift: 0.55, cap: 0 }); const tour3 = K.round([[42.4, 95.9, 2.4, true], [40.6, 98.6, 0, true], [42.2, 101.2, 0, true], [43.4, 101.2, 2.2, false], [47, 101.6, 0, false], [47.4, 99.2, 0, false], [44, 98, 0, false]], 0.95), teams = [0, 0.5].map(k => ({ off: tour3.all * k, a: soldier({ x: 43, z: 101 }), b: soldier({ x: 44, z: 101, cap: 0 }) }));
    stay(soldier({ x: 33.4, z: 102.4, turn: 0.9 }));
    /* the drivers, and the students of theology in white shirts who ride with them */
    [[71.1, 19.2, 0.3, 1], [70.7, 20.4, 2.6, 0], [71.2, 31.2, 1.9, 1], [70.9, 41.4, 0.2, 0], [71, 42.8, 3.0, 1], [71.1, 53.2, -1.4, 1]].forEach(p => stay(man(p[3] ? { x: p[0], z: p[1], turn: p[2], top: '#e9e6da', bot: '#2c2d33' } : { x: p[0], z: p[1], turn: p[2], cap: '#8a7a58' })));
    /* the children on the bench and at the stairs */
    const CLOTH = ['#b7a98c', '#8fa0ae', '#c0957e', '#a3a27e', '#d2c9b4', '#9a86a0'], child = o => folk.add(Object.assign({ size: between(0.56, 0.66), top: CLOTH[folk.all.length % 6], bot: '#6b6356' }, o)), along = (s, d) => [BENCH.x + Math.cos(BENCH.turn) * s + Math.sin(BENCH.turn) * d, BENCH.z - Math.sin(BENCH.turn) * s + Math.cos(BENCH.turn) * d];
    const kids = [-1.65, -0.85, -0.1, 0.75, 1.6].map((s, i) => { const p = along(s, 0.02); return child({ x: p[0], z: p[1], y0: 0.1, sit: 1, turn: BENCH.turn + [0.2, -0.1, 0.1, -0.2, -0.3][i], lift: 0.1, bow: 0.1 }); });
    const nurse = (function () { const p = along(2.75, 0.5); return stay(folk.add({ x: p[0], z: p[1], turn: BENCH.turn + 0.5, gown: 1, top: '#e8e6de', cap: '#f2f0ea', long: 1, skin: SKIN[2], bow: 0.12, size: 0.95 })); })(); stay(folk.add({ x: -30.3, z: 30.7, turn: 1.1, gown: 1, top: '#e4e0d2', long: 1, skin: '#c99a7c', lift: 0.12 })); stay(child({ x: -29.6, z: 31.1, turn: 0.1 }));
    folk.add({ x: ST.x - 0.1, z: 34.2, y0: STEP2.floor * 0.52, turn: 0, gown: 1, top: '#7d93a8', long: 1, skin: SKIN[0], size: 0.94, lift: 0.4 }); child({ x: ST.x, z: 36.6, y0: STEP2.floor, turn: 0, size: 0.6 });
    stay(folk.add({ x: -30.4, z: 126.6, turn: -HP, gown: 1, top: '#3a3a40', long: 1, skin: SKIN[3], bow: 0.12 })); stay(soldier({ x: 27.3, z: 8.4, turn: 2.6 })); stay(soldier({ x: -15.8, z: 23.6, turn: 1.7 })); stay(soldier({ x: 15.9, z: 90.6, turn: -1.4 }));

    const M4 = new T3.Matrix4(), q4 = new T3.Quaternion(), e4 = new T3.Euler(0, 0, 0, 'YXZ'), v4 = new T3.Vector3(), one = new T3.Vector3(1, 1, 1), sz = new T3.Vector3(...SACK);
    const chalk = new T3.Color('#ffffff'), lot = (geo, mat, n) => { const m = new T3.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) m.setColorAt(i, chalk); m.frustumCulled = false; m.count = 0; scene.add(m); return { m, n: 0, start() { this.n = 0; }, put(x, y, z, turn, tilt, size, roll) { if (this.n < n) m.setMatrixAt(this.n++, M4.compose(v4.set(x, y, z), q4.setFromEuler(e4.set(tilt || 0, turn || 0, roll || 0)), size || one)); }, end() { m.count = this.n; m.instanceMatrix.needsUpdate = true; } }; };
    const sacks = lot(sackPlain, flour, 12), boxes = lot(K.heap().box(0.42, 0.32, 1.7, 0, 0, 0, '#74603d').box(0.44, 0.05, 0.08, 0, 0.02, 0.6, '#3a2f20').box(0.44, 0.05, 0.08, 0, 0.02, -0.6, '#3a2f20').geo(), bark, 3), poles = lot(K.heap().tube(0.02, 1.5, 0, 0.75, 0, '#6e5740', null, undefined, 6).box(0.2, 0.12, 0.2, 0, 0.06, 0, '#4b4a48').geo(), bark, 3);

    /* ================= a landing ================= */
    const SPEED = 55, TOUCH = 9, SLOPE = 0.06, FLARE = 110, DOWN = 30;
    /** where the plane is, t seconds after the lamps were asked for */
    const flight = function (t) { const s = TOUCH - t; if (s > 0) { const d = s * SPEED; return { z: DOWN - d, y: d > FLARE ? SLOPE * (d - FLARE / 2) : SLOPE * d * d / (2 * FLARE), nose: d > FLARE ? 0.02 : mix(0.085, 0.02, d / FLARE) }; } return { z: DOWN - s * SPEED - 1.15 * s * s, y: 0, nose: Math.max(0, 0.085 + s * 0.026) }; };
    const stage = function (t, eye, clock) {
      if (t === null) { air.visible = under.visible = road.visible = road2.visible = false; burn(0); return; }
      const p = flight(t), own = smooth(TOUCH + 0.1, TOUCH + 0.35, t) * (1 - smooth(TOUCH + 13, TOUCH + 13.4, t)), d = Math.hypot(eye.x, eye.z - p.z), ahead = clamp((eye.z - p.z) / Math.max(1, d), 0, 1);
      burn(smooth(0.25, 0.6, t) * (1 - smooth(TOUCH + 0.35, TOUCH + 0.55, t)) * (0.96 + 0.04 * Math.sin(clock * 23) * Math.sin(clock * 7.3)));
      air.visible = t < TOUCH + 21; air.position.set(0.4 * Math.sin(t * 0.9) * clamp((TOUCH - t) / 5, 0, 1), p.y, p.z); air.rotation.set(-p.nose, 0, 0.02 * Math.sin(t * 1.3) * clamp((TOUCH - t) / 4, 0, 1));
      under.visible = air.visible; under.position.set(0, 0, p.z - 1); under.material.opacity = 0.62 * clamp(1 - p.y / 16, 0, 1); road.visible = road2.visible = own > 0.01; road.position.z = p.z + 44; road2.position.z = p.z + 26; road.material.opacity = 0.42 * own; road2.material.opacity = 0.4 * own;
      beams.forEach(s => { s.material.opacity = own * (0.12 + 0.88 * smooth(0.3, 0.95, ahead)); const k = 4 + 9 * smooth(0.5, 1, ahead); s.scale.set(k, k, 1); }); fire.forEach((f, i) => { f.material.opacity = (0.42 + 0.2 * Math.sin(clock * 31 + i * 2)) * (t < TOUCH ? 1 : 0.35); });
    };
    const WATCH = [[15.4, 59], [-27, -27.3], [0, -202]], FROZEN = [5.8, 5.4, 4.3], seat = new T3.Vector3(WATCH[0][0], 1.6, WATCH[0][1]);
    const post = () => WATCH.findIndex(p => Math.hypot(p[0] - seat.x, p[1] - seat.z) < 3), onStrip = () => Math.abs(seat.x) < 14 && seat.z > NORTH - 4 && seat.y < 9;
    let show = null, wait = 4, alive = false, was = -1, soon = false;
    /** no plane comes while the reader stands on the strip or flies along it; who comes to a place to watch need not wait long */
    const conduct = function (dt) {
      const here = post(); if (here !== was) { if (here >= 0) { wait = Math.min(wait, 1.4); soon = show !== null && flight(show).z > seat.z - 60; } else soon = false; was = here; }
      if (show === null) { wait -= dt; if (wait <= 0 && !(Math.abs(seat.x) < 14 && seat.z > NORTH - 4)) show = 0; return; }
      show += dt; const z = flight(show).z; if (show > TOUCH + 21 || onStrip() && z < seat.z + 60) { show = null; wait = between(24, 44); } else if (soon && z > seat.z + 380) { show = null; wait = 1.4; soon = false; }
    };

    /* ================= where one can walk ================= */
    const WALK = [[-23, -188, 23, 176], [-3.3, -216, 3.3, -186], [21, -42.4, 76.6, 66], [21, 66, 65.6, 113.4], [-35.4, -40, -21, 13.4], [-65.6, 13, -21, 61], [-65.6, 110, -21, 158]];
    const BLOCK = RIGS.map(r => { const b = boxOf(r); return [b[0] - 0.3, b[1] - 0.3, b[2] + 0.3, b[3] + 0.3]; }).concat([[30.2, -17.2, 31.3, -12.2], [30.2, -27.8, 31.3, -22.8], [31.2, -11.4, 32.2, -7.6], [31.2, -32.4, 32.2, -28.6], [-59, 36, -25, 40], [-31, 29.2, -29.9, 34.8], [-31, 41.2, -29.9, 46.8], [-32, 23.4, -30.9, 27.8], [-32, 48.2, -30.9, 52.6], [31.3, 84.8, 32.4, 89.4], [31.3, 94.6, 32.4, 99.2],
      [54.7, -4.6, 60.7, -1.9], [52.2, -3.4, 55.6, 0.4], [59.8, -5, 63.8, -3.4], [63.6, -10.2, 65.5, -7.9], [41.6, 97.9, 44.6, 100.4], [-30.2, 32.2, -28.6, 36.4], [CH.x0 - 1, 132.4, -44.6, 143.6], [-39.6, 121.6, -32.7, 129.9], [24.8, 9, 34, 10.4], [-29.8, -31.6, -26.4, -29.45], [-31, -31.6, -30.2, -30.8], [-16.9, -8.9, -15.3, -7.5], [15.1, 80.5, 16.9, 82.5]]);
    const ROUND = [[37.5, -14.7, 1.25], [37.5, -25.3, 1.25], [27.9, -20, 0.9], [-37.5, 32, 1.3], [-37.5, 44, 1.3], [38.6, 87.1, 1.25], [38.6, 96.9, 1.25], [27.4, 92, 0.9], [GUN.x, GUN.z, 3.6], [DOZ.x, DOZ.z, 2.5], [16.2, 73, 1.6], [-15.6, 62.5, 1.6], [16, 24, 1.6]].concat([-1.5, 0, 1.5].map(s => [...along(s, 0), 1]), still);
    const onStair = (x, z) => Math.abs(x - TW.sx) < 0.56 && z > TW.z1 - 0.4 && z < TW.z1 + TW.long;
    const ground = function (x, z) { if (x > TW.x0 && x < TW.x1 && z > TW.z0 && z <= TW.z1) return TW.h; if (onStair(x, z)) return TW.h * (1 - clamp((z - TW.z1) / TW.long, 0, 1)); return 0; };
    const free = function (x, z) {
      if (x > TW.x0 - 0.3 && x < TW.x1 + 0.3 && z > TW.z0 - 0.3 && z < TW.z1 + 0.3) return onStair(x, z) || x > TW.x0 + 0.3 && x < TW.x1 - 0.3 && z > TW.z0 + 0.3 && z < TW.z1 - 0.25 && !inside(BLOCK, x, z, 0);
      if (!inside(WALK, x, z, 0) || inside(BLOCK, x, z, 0) || mound(x, z) > 0.12) return false; return !ROUND.some(c => Math.hypot(x - c[0], z - c[1]) < c[2]);
    };
    const tubeAt = (u, y, w, r, mid, a, b) => w > a && w < b && Math.hypot(u, y - mid) < r;
    const solid = function (x, y, z) {
      if (tubeAt(z + 20, y, 38.1 - x, 1.5, 3.5, -14, 12) && !(z > -20 && x > 44.1 && x < 47.4 && y > 2.8)) return true; if (tubeAt(z - 92, y, 39 - x, 1.66, 4.03, -12, 13) && !(z > 92 && x > 44.5 && x < 47.5)) return true; if (Math.abs(z - 38) < 1.6 && y > 1.5 && y < 6 && x > -56 && x < -26 && !(z < 38 && x > -30 && x < -28.8)) return true;
      if (y < 2.6 && RIGS.some(r => { const b = boxOf(r); return x > b[0] && x < b[2] && z > b[1] && z < b[3]; }) && y < 1.6) return true; if (x > CH.x0 && x < CH.x1 + 1.6 && Math.abs(z - CH.z) < 5.6) return y < (x > CH.x1 - 1 && Math.abs(z - CH.z) > 3 ? 10.4 : 5.6);
      if (Math.hypot(x - DOZ.x, z - DOZ.z) < 1.1 && y < 1.7) return true; if (y < 1.3 && x > 55.2 && x < 60.2 && z > -4 && z < -2.4) return true; return y < mound(x, z) && !(Math.abs(x - DUG.x) < 0.56 && y < 1.8);
    };
    /** a long way is flown low over the strip */
    const film = function (from, to) {
      const long = Math.hypot(to.x - from.x, to.z - from.z); if (long < 170) return null; const way2 = to.z > from.z ? 1 : -1, yaw = way2 > 0 ? Math.PI : 0, last = 2.6 + long / 62, h = 11;
      return [[1.5, mix(from.x, 0, 0.62), h, from.z + way2 * 16, yaw, -0.1], [last - 1.6, mix(to.x, 0, 0.62), h, to.z - way2 * 26, yaw, -0.12], [last, to.x, to.y, to.z, to.yaw, to.tip]];
    };

    /* ---------- the plan ---------- */
    const rect = (c, b) => ['r', c, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b[2] - b[0], b[3] - b[1]], shapes = [rect('lawn', [-90, -240, 100, 200])]; CLEAR.slice(2).concat([[-24, -196, 24, 200]]).forEach(b => shapes.push(rect('soil', b))); shapes.push(rect('wall', BAY.a), rect('wall', BAY.b), rect('wall', BAY.c), rect('strip', [-HALF, NORTH, HALF, 200]), rect('strip', [-3.6, -240, 3.6, NORTH]));
    [[38.1, -20, -1], [-38, 38, 1], [39, 92, -1]].forEach(p => shapes.push(['r', 'plane', p[0] - p[2] * 3.6, p[1], 33, 4.4], ['r', 'plane', p[0] + p[2] * 1, p[1], 5, 38], ['r', 'plane', p[0] - p[2] * 18, p[1], 3, 14]));
    RIGS.forEach(r => { const b = boxOf(r); shapes.push(rect('sack', b)); }); shapes.push(['c', 'sack', GUN.x, GUN.z, 3.6], rect('hut', [TW.x0, TW.z0, TW.x1, TW.z1]), ['c', 'leaf', DUG.x, 13.4, 4.4], rect('hut', [CH.x0, CH.z - 4.8, CH.x1 + 1.6, CH.z + 4.8]));

    /* ================= what moves ================= */
    const place = {
      hold: null,                                                              /* a moment of the landing for a picture that stands still, in seconds */
      night: true, ground, free, solid, film, tall: 9, start: { x: -1.7, z: 98, yaw: Math.atan2(-2.7, 150), tip: 0.01 },
      stops: [
        { at: [0, 0.5, 66], eye: [-1.7, 98], look: [1, 3.2, -52], far: 62 }, { at: [LAMPX, 0.7, 54], eye: WATCH[0], look: [5.4, 3.2, -40], far: 60 }, { at: [-28.5, 4.9, -30], eye: WATCH[1], look: [-15, 5.6, -190], far: 60 },
        { at: [27.4, 5.6, -20], eye: [15.4, 2.6], look: [36, 3.4, -18], far: 80 }, { at: [45.7, 4.9, -18.4], eye: [51.6, -7.6], look: [45.4, 2.5, -18], far: 40 }, { at: [57.4, 1.75, -2.6], eye: [55.6, 3.4], look: [56.9, 0.9, -3], far: 34 },
        { at: [DUG.x, 2.3, 9.4], eye: [30.8, 3.2], look: [29.2, 1.3, 11], far: 34 }, { at: [GUN.x, 2.6, GUN.z], eye: [-21.4, 9.8], look: [GUN.x, 1.6, GUN.z], far: 40 }, { at: [HOLE.x, 0.5, HOLE.z], eye: [2.6, 55], look: [-7, 0.7, 47], far: 40 },
        { at: [47, 6.4, 93.2], eye: [61.5, 112], look: [47.6, 3.9, 95], far: 70 }, { at: [73.4, 2.9, 20], eye: [63, 30], look: [73, 1.8, 19], far: 50 }, { at: [BENCH.x - 0.3, 1.75, BENCH.z], eye: [-22.3, 17.6], look: [-27.2, 1.5, 28], far: 40 },
        { at: [0, 9, -262], eye: WATCH[2], look: [0, 9.5, -280], far: 90 }, { at: [-47, 7.4, 138], eye: [-24.4, 119.4], look: [-44, 4.6, 134], far: 80 }, { at: [0, 0.5, 160], eye: [7, 124], look: [-30, 11, 196], far: 90 }
      ],
      plan: { box: [-74, -218, 86, 168], turn: true, shapes },
      move(dt, t) {
        if (dt) { alive = true; conduct(dt); }
        sacks.start(); boxes.start(); poles.start();
        hands.forEach(function (h) { const u = ((t / 4.4 + h.off) % 1 + 1) % 1, a = smooth(0, 0.3, u), b = smooth(0.34, 0.5, u), c = smooth(0.56, 0.78, u); h.up.lift = 0.1 + 0.42 * a * (1 - b); h.up.bow = 0.5 * (1 - a) + 0.28 * Math.sin(Math.PI * b); h.low.lift = 0.12 + 0.72 * smooth(0.18, 0.36, u) * (1 - c); h.low.bow = 0.55 * Math.sin(Math.PI * smooth(0.52, 0.9, u)); h.low.turn = Math.PI + 1.5 * c * (1 - smooth(0.88, 1, u));
          if (u < 0.92) sacks.put(h.x + 0.05 + 0.5 * c, mix(mix(DOOR.floor + 0.35, DOOR.floor + 1.02, a), 2.5, b) * (1 - c) + 1.62 * c, mix(mix(-19.1, -18.5, a), -17.75, b) + 0.75 * c, 0.1 + c, 0.1 * Math.sin(Math.PI * b), sz); });
        carriers.forEach(function (c) {
          const p = c.way.at(t + c.off), m = c.m; let d = (p.still ? (p.load ? HP : Math.PI) : p.turn) - m.turn; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI; m.x = p.x; m.z = p.z; m.turn += dt ? d * Math.min(1, dt * 6) : d; m.stride = p.still ? 0 : 0.55; m.ph = t * 5.6 + c.off * 3; const u = smooth(0, 1, p.u); m.lift = p.still ? (p.load ? 1 - 0.8 * u : u) : p.load ? 1 : 0; m.bow = p.still ? Math.sin(Math.PI * p.u) * (p.load ? 0.2 : 0.5) : 0.02;
          if (p.still) { const f = p.load ? 0.75 * u : 0.5 * (1 - u); if (p.load || p.u > 0.35) sacks.put(m.x + Math.sin(m.turn) * f, p.load ? mix(1.84, 1.5, u) : mix(0.9, 1.84, u), m.z + Math.cos(m.turn) * f, m.turn + HP, 0.05, sz); } else if (p.load) sacks.put(m.x, 1.84 * m.size + Math.abs(Math.sin(m.ph)) * 0.02, m.z, m.turn + HP, 0.05, sz);
        });
        teams.forEach(function (w) { const s = [w.a, w.b].map((m, i) => { const p = tour3.at(t + w.off - i * 1.7); let d = p.turn - m.turn; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI; m.x = p.x; m.z = p.z; m.turn += dt ? d * Math.min(1, dt * 5) : d; m.stride = p.still ? 0 : 0.4; m.ph = t * 4.6 + i * 1.4 + w.off; m.lift = p.load ? 0.2 : 0; m.bow = p.load ? 0.12 : 0.03; return p; }); if (s[0].load && s[1].load) boxes.put((w.a.x + w.b.x) / 2, 0.86, (w.a.z + w.b.z) / 2, Math.atan2(w.a.x - w.b.x, w.a.z - w.b.z) + 0, 0, one); });
        ram.forEach(r => { const k = Math.max(0, Math.sin(t * 2.3 + r.off)); r.m.lift = 0.3 + 0.2 * k; r.m.bow = 0.3 - 0.16 * k; poles.put(r.m.x + Math.sin(r.m.turn) * 0.46, 0.03 + 0.34 * k, r.m.z + Math.cos(r.m.turn) * 0.46, r.m.turn); }); digger.bow = 0.42 + 0.2 * Math.sin(t * 1.5); poles.put(digger.x + Math.sin(digger.turn) * 0.5, 0.02, digger.z + Math.cos(digger.turn) * 0.5, digger.turn, -0.4);
        sacks.end(); boxes.end(); poles.end();
        radio.bow = 0.12 + 0.05 * Math.sin(t * 0.6); loader.bow = 0.05 + 0.06 * Math.sin(t * 0.9); looker.turn = 1.9 + 0.5 * Math.sin(t * 0.23); nurse.bow = 0.14 + 0.08 * Math.sin(t * 0.7); kids.forEach((k, i) => { k.bow = 0.12 + 0.05 * Math.sin(t * 0.8 + i * 1.7); });
        /* one lorry after the other drives off into the palms */
        const go = (t % 64) - 4, far2 = go < 0 ? 0 : go < 6 ? 0.5 * go * go : 18 + (go - 6) * 6; van.position.z = 58 - far2; van.visible = far2 < 330; folk.draw(ground);
      },
      draw(eye, t) {
        seat.copy(eye.position); const here = post(); stage(place.hold !== null ? place.hold : alive ? show : here >= 0 ? FROZEN[here] : null, eye.position, t);
        let best = null, near = 60; LIT.forEach(l => { const d = Math.hypot(l[0] - seat.x, l[1] - seat.y, l[2] - seat.z); if (d < near) { near = d; best = l; } }); if (best) { warm.position.set(best[0], best[1], best[2]); warm.intensity = 1.5 * best[3] * smooth(60, 34, near); } else warm.intensity = 0;
      },
      plain(l) { if (l < 1) { tufts.forEach(m => { m.visible = false; m.count = 0; }); hidden.forEach((m, i) => { if (i % 2) m.count = Math.floor(m.count / 2); }); hidden.length = 0; } }
    };
    return place;
  };
})();
