/* The walk: draws a place in three dimensions, lets the reader walk about in it and pins the names of the stops to things.
   It is loaded only when a tour is started, together with js/three.min.js and the file of the place itself.
   A place is a function in N.scenes, such as the one in js/tour-pyramids.js. It gets the tools of N.kit below, puts its things
   into the scene and gives back: ground(x, z), solid(x, y, z), free(x, z), start, stops, plan and move(seconds, clock).
   A place with walls and rooms also gives foot: [x0, z0, x1, z1], the part in which the way to a stop is walked and not flown;
   fine: how thin its walls are, in metres; pace(x, z): how fast one walks there, 1 is normal; below: a second plan for its lower floor;
   visit(i, calm): called when the reader goes to stop i, for a place in which something happens there. */
(function () {
  'use strict';
  const N = window.Nigeriana, T3 = window.THREE, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  T3.ColorManagement.legacyMode = false;
  N.scenes = N.scenes || {};

  /* ================= the tools a place is built with ================= */
  N.kit = function (scene, level, seed) {
    const rnd = N.random(N.seed(seed)), trash = [], groups = [];
    const keep = x => { trash.push(x); return x; };
    const K = { T3, scene, level, rnd, clamp, mix, ease, groups, between: (a, b) => a + (b - a) * rnd() };

    /* smooth noise between 0 and 1 */
    const grid = Array.from({ length: 4096 }, () => rnd());
    const at = (x, y) => grid[((y & 63) << 6) | (x & 63)];
    K.noise = function (x, y) {
      const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j);
      return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
    };
    K.cloudy = (x, y, n) => { let s = 0, w = 0.5, all = 0; for (let k = 0; k < (n || 4); k++) { s += K.noise(x, y) * w; all += w; w /= 2; x = x * 2 + 7; y = y * 2 + 3; } return s / all; };

    /* pictures drawn by the page itself: cloth, earth, sheets */
    K.picture = function (w, h, draw, o) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
      const t = keep(new T3.CanvasTexture(c)); t.encoding = T3.sRGBEncoding; o = o || {};
      if (o.repeat) { t.wrapS = t.wrapT = T3.RepeatWrapping; if (o.repeat.length) t.repeat.set(o.repeat[0], o.repeat[1]); }
      t.anisotropy = level ? 4 : 1;
      return t;
    };
    /** paints every point with fn(x, y) -> [r, g, b] */
    K.dots = (g, w, h, fn) => { const d = g.createImageData(w, h); for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const c = fn(x, y); d.data[k] = c[0]; d.data[k + 1] = c[1]; d.data[k + 2] = c[2]; d.data[k + 3] = c.length > 3 ? c[3] : 255; } g.putImageData(d, 0, 0); };
    K.stuff = o => keep(new T3.MeshLambertMaterial(Object.assign({ vertexColors: true }, o)));

    /* many shapes joined to one, so that the graphics card is asked only once */
    const shapes = {};
    const shape = (key, make) => shapes[key] || (shapes[key] = keep(make()));
    K.heap = function () {
      const list = [], e = new T3.Euler(), q = new T3.Quaternion(), p = new T3.Vector3(), s = new T3.Vector3(1, 1, 1);
      const H = {
        put(geo, colour, x, y, z, turn, size) {
          turn = turn || [0, 0, 0]; size = size || [1, 1, 1];
          list.push([geo, new T3.Color(colour), new T3.Matrix4().compose(p.set(x, y, z), q.setFromEuler(e.set(turn[0], turn[1], turn[2])), s.set(size[0], size[1], size[2]))]); return H;
        },
        /** a box from its middle, w wide (x), h high, d deep (z) */
        box: (w, h, d, x, y, z, colour, turn) => H.put(shape('box', () => new T3.BoxGeometry(1, 1, 1)), colour, x, y, z, turn, [w, h, d]),
        tube: (r, h, x, y, z, colour, turn, r2, n) => H.put(shape('tube' + (n || 10) + (r2 === undefined ? 1 : (r2 / r).toFixed(2)), () => new T3.CylinderGeometry(r2 === undefined ? 1 : r2 / r, 1, 1, n || 10)), colour, x, y, z, turn, [r, h, r]),
        ball: (r, x, y, z, colour, size) => H.put(shape('ball', () => new T3.IcosahedronGeometry(1, 1)), colour, x, y, z, null, size ? size.map(v => v * r) : [r, r, r]),
        turn(m) { list.forEach(l => l[2].premultiply(m)); return H; },
        /** joins everything to one shape */
        geo() {
          let nv = 0, ni = 0; list.forEach(l => { nv += l[0].attributes.position.count; ni += l[0].index ? l[0].index.count : l[0].attributes.position.count; });
          const P = new Float32Array(nv * 3), M = new Float32Array(nv * 3), C = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
          const v = new T3.Vector3(), nm = new T3.Matrix3(); let a = 0, b = 0;
          list.forEach(function (l) {
            const g = l[0], c = l[1], gp = g.attributes.position, gn = g.attributes.normal, gu = g.attributes.uv, gc = g.attributes.color; nm.getNormalMatrix(l[2]);
            for (let i = 0; i < gp.count; i++) {
              v.fromBufferAttribute(gp, i).applyMatrix4(l[2]).toArray(P, (a + i) * 3); v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize().toArray(M, (a + i) * 3);
              const f = gc ? gc.getX(i) : 1; C[(a + i) * 3] = c.r * f; C[(a + i) * 3 + 1] = c.g * (gc ? gc.getY(i) : 1); C[(a + i) * 3 + 2] = c.b * (gc ? gc.getZ(i) : 1);
              if (gu) { U[(a + i) * 2] = gu.getX(i); U[(a + i) * 2 + 1] = gu.getY(i); }
            }
            if (g.index) for (let i = 0; i < g.index.count; i++) I[b++] = a + g.index.getX(i); else for (let i = 0; i < gp.count; i++) I[b++] = a + i;
            a += gp.count;
          });
          const g = keep(new T3.BufferGeometry());
          g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setAttribute('normal', new T3.BufferAttribute(M, 3)); g.setAttribute('color', new T3.BufferAttribute(C, 3)); g.setAttribute('uv', new T3.BufferAttribute(U, 2)); g.setIndex(new T3.BufferAttribute(I, 1)); return g;
        },
        mesh(mat, o) {
          o = o || {}; const m = new T3.Mesh(H.geo(), mat); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; scene.add(m); return m;
        }
      };
      return H;
    };

    /** light worked out once and written into the colours of a shape: lit(x, y, z, normal) gives [red, green, blue], as parts of 1 */
    K.bake = function (g, lit) {
      const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
      for (let i = 0; i < p.count; i++) { const l = lit(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)); c.setXYZ(i, c.getX(i) * l[0], c.getY(i) * l[1], c.getZ(i) * l[2]); }
      return g;
    };
    /** a soft shine around a lamp */
    let halo = null;
    K.glow = function (x, y, z, size, colour, strength) {
      halo = halo || K.picture(128, 128, (c, w) => { const r = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); [[0, 1], [0.08, 0.62], [0.2, 0.27], [0.45, 0.08], [0.75, 0.018], [1, 0]].forEach(s => r.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')')); c.fillStyle = r; c.fillRect(0, 0, w, w); });
      const s = new T3.Sprite(keep(new T3.SpriteMaterial({ map: halo, color: colour, opacity: strength === undefined ? 0.8 : strength, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, fog: false })));
      s.position.set(x, y, z); s.scale.set(size, size, 1); s.renderOrder = 4; scene.add(s); return s;
    };

    /** the same shape many times. spots: [x, y, z, turn, tilt, roll, size, colour]. o.near and o.far are a fine and a plain shape; o.face is the side it can be seen from */
    K.many = function (spots, mat, o) {
      const m = new T3.InstancedMesh(o.far || o.near, mat, spots.length), M = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(0, 0, 0, 'YXZ'), p = new T3.Vector3(), s = new T3.Vector3(), c = new T3.Color(), mid = new T3.Box3();
      spots.forEach(function (d, i) {
        const z = d[6] || 1; m.setMatrixAt(i, M.compose(p.set(d[0], d[1], d[2]), q.setFromEuler(e.set(d[4] || 0, d[3] || 0, d[5] || 0)), z.length ? s.set(z[0], z[1], z[2]) : s.set(z, z, z)));
        if (d[7] !== undefined) m.setColorAt(i, c.set(d[7])); mid.expandByPoint(p);
      });
      m.frustumCulled = false; m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; scene.add(m); trash.push({ dispose: () => m.dispose() });
      const ball = mid.getBoundingSphere(new T3.Sphere()); ball.radius += o.wide || 1;
      const g = { m, ball, near: o.near, far: o.far || o.near, reach: o.reach || 16, face: o.face, gone: o.gone || 0, box: mid }; groups.push(g); return m;
    };

    /* a full sack lying down: long side along x, front to the reader at +z. fine: how many pieces; open: without back and underside */
    K.sack = function (nx, ny, nz, open) {
      const L = 0.515, H = 0.178, D = 0.33, P = [], M = [], C = [], U = [], I = [];
      const side = function (n, m, f, flat) {
        const a = P.length / 3;
        for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
          let [x, y, z] = f(i / n * 2 - 1, j / m * 2 - 1);
          const e = 4, r = Math.pow(Math.pow(Math.abs(x), e) + Math.pow(Math.abs(y), e) + Math.pow(Math.abs(z), e), 1 / e); x /= r; y /= r; z /= r;
          const thin = 1 - 0.24 * Math.pow(Math.abs(x), 6), k = [Math.sign(x) * Math.pow(Math.abs(x), e - 1) / L, Math.sign(y) * Math.pow(Math.abs(y), e - 1) / H, Math.sign(z) * Math.pow(Math.abs(z), e - 1) / D], w = Math.hypot(...k);
          P.push(x * L, y * H * thin, z * D); M.push(k[0] / w, k[1] / w, k[2] / w);
          const dark = clamp(0.74 + 0.34 * y + 0.2 * z - 0.16 * Math.pow(Math.abs(x), 8), 0.2, 1.08); C.push(dark, dark * 0.985, dark * 0.96);
          U.push(x * 0.5 + 0.5, flat ? 0.4 + (z * 0.5 + 0.5) * 0.58 : 0.02 + (y * 0.5 + 0.5) * 0.36);
        }
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const b = a + j * (n + 1) + i; I.push(b, b + 1, b + n + 2, b, b + n + 2, b + n + 1); }
      };
      side(nx, ny, (u, v) => [u, v, 1]); side(nx, nz, (u, v) => [u, 1, -v], true);
      side(nz, ny, (u, v) => [1, v, -u]); side(nz, ny, (u, v) => [-1, v, u]);
      if (!open) { side(nx, ny, (u, v) => [-u, v, -1]); side(nx, nz, (u, v) => [u, -1, v], true); }
      const g = keep(new T3.BufferGeometry()); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(M, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setIndex(I);
      return g;
    };

    /* ---------- people: one plain figure drawn many times; the graphics card moves arms and legs. No faces on purpose. ---------- */
    K.people = function (max) {
      const parts = [], add = (g, part, kind) => parts.push([g, part, kind]), many = level ? 14 : 8, few = level ? 9 : 6;
      /** a body of rings from below to above: [height, half its width, half its depth, middle x, middle z] */
      const rings = function (n, l) {
        const P = [], I = []; l.forEach(r => { for (let i = 0; i < n; i++) { const a = i / n * TAU; P.push((r[3] || 0) + Math.sin(a) * r[1], r[0], (r[4] || 0) + Math.cos(a) * r[2]); } });
        for (let j = 0; j < l.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; I.push(a, b, b + n, a, b + n, a + n); }
        const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
      };
      const egg = (n, x, y, z, a, b, c) => rings(n, [-1, -0.8, -0.35, 0.2, 0.68, 0.93, 1].map(v => { const r = Math.sqrt(Math.max(0.0001, 1 - v * v)); return [y + v * b, r * a, r * c, x, z]; }));
      add(rings(few, [[1.43, 0.058, 0.056], [1.5, 0.05, 0.05, 0, 0.004], [1.57, 0.052, 0.056, 0, 0.008]]), 0, 0);                                                                     /* neck and head */
      add(rings(many, [[1.497, 0.02, 0.03, 0, 0.03], [1.517, 0.048, 0.056, 0, 0.026], [1.56, 0.069, 0.084, 0, 0.015], [1.62, 0.08, 0.099, 0, 0.006], [1.69, 0.079, 0.097, 0, 0], [1.738, 0.052, 0.064, 0, -0.004], [1.754, 0.001, 0.001, 0, -0.004]]), 0, 0);
      add(rings(many, [[1.66, 0.083, 0.1, 0, -0.005], [1.7, 0.083, 0.1, 0, -0.005], [1.74, 0.062, 0.074, 0, -0.007], [1.766, 0.03, 0.036, 0, -0.008], [1.771, 0.001, 0.001, 0, -0.008]]), 0, 5); add(egg(many, 0, 1.645, -0.034, 0.081, 0.088, 0.078), 0, 5);  /* hair */
      add(rings(many, [[0.845, 0.172, 0.126], [0.95, 0.16, 0.111], [1.08, 0.158, 0.104], [1.22, 0.179, 0.114], [1.33, 0.19, 0.112], [1.395, 0.18, 0.098], [1.44, 0.128, 0.08], [1.472, 0.07, 0.064], [1.476, 0.05, 0.05]]), 0, 1);  /* shirt */
      add(rings(many, [[0.77, 0.12, 0.09], [0.82, 0.15, 0.106], [0.88, 0.15, 0.104], [0.97, 0.138, 0.09]]), 0, 2);                                                                    /* hips */
      [[-1, 1, 5], [1, 3, 7]].forEach(function (d) {
        const x = d[0] * 0.085, a = d[0] * 0.212;
        add(rings(few, [[0.45, 0.056, 0.058, x], [0.6, 0.07, 0.074, x], [0.78, 0.083, 0.09, x], [0.88, 0.078, 0.086, x], [0.93, 0.04, 0.05, x]]), d[1], 2);
        add(rings(few, [[0.05, 0.034, 0.038, x], [0.2, 0.043, 0.047, x], [0.36, 0.055, 0.06, x, -0.006], [0.47, 0.054, 0.056, x], [0.52, 0.03, 0.03, x]]), d[1] + 1, 4); add(rings(few, [[0.002, 0.043, 0.118, x, 0.052], [0.035, 0.045, 0.12, x, 0.05], [0.07, 0.036, 0.08, x, 0.022], [0.1, 0.03, 0.04, x, 0]]), d[1] + 1, 6);
        add(rings(few, [[1.065, 0.051, 0.053, a], [1.12, 0.049, 0.051, a], [1.24, 0.05, 0.052, a], [1.36, 0.055, 0.058, a * 0.98], [1.41, 0.046, 0.048, a * 0.93], [1.432, 0.012, 0.012, a * 0.88]]), d[2], 1);
        add(rings(few, [[0.86, 0.026, 0.028, a], [0.98, 0.035, 0.036, a], [1.09, 0.038, 0.039, a], [1.13, 0.03, 0.03, a]]), d[2] + 1, 0); add(egg(few, a, 0.812, 0.008, 0.024, 0.066, 0.038), d[2] + 1, 0);
      });
      add(rings(many, [[0.13, 0.265, 0.2], [0.5, 0.235, 0.17], [0.9, 0.2, 0.146], [1.2, 0.202, 0.136], [1.35, 0.205, 0.122], [1.42, 0.16, 0.096], [1.47, 0.072, 0.066]]), 9, 1);        /* gown */
      add(rings(many, [[1.648, 0.094, 0.112], [1.7, 0.096, 0.113], [1.757, 0.09, 0.104], [1.782, 0.066, 0.078], [1.788, 0.001, 0.001]]), 10, 3);                                       /* cap */
      let nv = 0; parts.forEach(p => { nv += p[0].attributes.position.count; });
      const P = [], M = [], W = [], I = []; let a = 0;
      parts.forEach(function (p) { P.push(...p[0].attributes.position.array); M.push(...p[0].attributes.normal.array); for (let i = 0; i < p[0].attributes.position.count; i++) W.push(p[1], p[2]); for (let i = 0; i < p[0].index.count; i++) I.push(a + p[0].index.getX(i)); a += p[0].attributes.position.count; p[0].dispose(); });
      const g = keep(new T3.BufferGeometry()); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(M, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(new Float32Array(nv * 3).fill(1), 3)); g.setAttribute('part', new T3.Float32BufferAttribute(W, 2)); g.setIndex(I);
      const own = {}; [['iSkin', 3], ['iTop', 3], ['iBot', 3], ['iCap', 3], ['iA', 4], ['iB', 4]].forEach(d => { own[d[0]] = new T3.InstancedBufferAttribute(new Float32Array(max * d[1]), d[1]); own[d[0]].setUsage(T3.DynamicDrawUsage); g.setAttribute(d[0], own[d[0]]); });
      const mat = K.stuff({});
      mat.onBeforeCompile = function (s) {
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
          attribute vec2 part; attribute vec3 iSkin, iTop, iBot, iCap; attribute vec4 iA, iB;
          vec3 fold(vec3 p, vec3 o, float a) { float s = sin(a), c = cos(a); vec3 q = p - o; return o + vec3(q.x, q.y * c + q.z * s, q.z * c - q.y * s); }
          vec3 pose(vec3 p, float k) {
            float ph = iA.x, st = iA.y, lift = iA.z, bow = iA.w, id = part.x, sit = iB.z; vec3 hip = vec3(0., .9, 0.) * k;
            if (id > 8.5 && id < 9.5) { if (iB.y < .5) return vec3(0., 1., 0.) * k; p.z += k * sin(ph) * st * .12 * (1.1 - p.y); return p; }
            if (id > 9.5 && iB.w < .5) return vec3(0., 1.5, 0.) * k;
            if (id > .5 && id < 4.5) {
              float side = id < 2.5 ? 1. : -1., low = mod(id, 2.);
              if (low < .5) p = fold(p, vec3(p.x, .48, 0.) * k + vec3(p.x, 0., 0.) * (1. - k), -mix(st * 1.5 * max(0., side * cos(ph)) + .04, 1.5, sit));
              return fold(p, vec3(p.x, .88, 0.) * k + vec3(p.x, 0., 0.) * (1. - k), mix(st * side * sin(ph), 1.5, sit));
            }
            if (id > 4.5 && id < 8.5) {
              float side = id < 6.5 ? -1. : 1., low = mod(id, 2.), one = lift < 0. ? (side > 0. ? -lift : .04) : lift; /* below 0 only one arm is lifted, and it is straight */
              if (low < .5) p = fold(p, vec3(p.x, 1.12, 0.) * k + vec3(p.x, 0., 0.) * (1. - k), lift < 0. && side > 0. ? .12 : mix(.25 + st * .4, .95, clamp(one, 0., 1.)));
              p = fold(p, vec3(p.x, 1.39, 0.) * k + vec3(p.x, 0., 0.) * (1. - k), mix(st * side * .8 * sin(ph), 2.35, one) + bow);
            }
            return fold(p, hip, -bow);
          }`)
          .replace('#include <color_vertex>', `#include <color_vertex>
          vColor = part.y < .5 ? iSkin : part.y < 1.5 ? iTop : part.y < 2.5 ? iBot : part.y < 3.5 ? iCap : part.y < 4.5 ? mix(iSkin, iBot, iB.x) : part.y < 5.5 ? vec3(.012, .009, .008) : mix(iSkin, vec3(.02, .015, .012), iB.x);`)
          .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = pose(objectNormal, 0.);')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = pose(transformed, 1.); transformed.y += abs(sin(iA.x)) * .035 * iA.y - .43 * iB.z;');
      };
      const mesh = new T3.InstancedMesh(g, mat, max); mesh.count = 0; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(T3.DynamicDrawUsage); scene.add(mesh); trash.push({ dispose: () => mesh.dispose() });
      /* a soft dark spot under each figure */
      const spot = K.picture(64, 64, (c, w) => { const r = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(20,16,10,.62)'); r.addColorStop(0.45, 'rgba(20,16,10,.38)'); r.addColorStop(1, 'rgba(20,16,10,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); });
      const flat = keep(new T3.PlaneGeometry(1, 1)); flat.rotateX(-Math.PI / 2);
      const shade = new T3.InstancedMesh(flat, keep(new T3.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: true })), max); shade.count = 0; shade.frustumCulled = false; shade.renderOrder = 1; scene.add(shade); trash.push({ dispose: () => shade.dispose() });
      const all = [], M4 = new T3.Matrix4(), q = new T3.Quaternion(), up = new T3.Vector3(0, 1, 0), p = new T3.Vector3(), s = new T3.Vector3(), nrm = new T3.Vector3(), c = new T3.Color(), qn = new T3.Quaternion();
      const SKIN = ['#4a2f20', '#3f281b', '#583a28', '#4f3322', '#35221a'];
      const C = {
        all, mesh,
        /** o: x, z, turn, top, bot, cap, skin, long, gown, sit, lift, bow, size, path, speed */
        add(o) {
          const i = all.length; if (i >= max) return null;
          o = Object.assign({ size: 0.95 + rnd() * 0.1, turn: 0, top: '#8a8577', bot: '#5b5347', skin: SKIN[i % 5], ph: rnd() * TAU, stride: 0, lift: 0, bow: 0, y: 0 }, o); all.push(o); o.n = i;
          own.iSkin.setXYZ(i, ...c.set(o.skin).toArray()); own.iTop.setXYZ(i, ...c.set(o.top).toArray()); own.iBot.setXYZ(i, ...c.set(o.bot).toArray()); own.iCap.setXYZ(i, ...c.set(o.cap || '#ffffff').toArray());
          own.iB.setXYZW(i, o.long ? 1 : 0, o.gown ? 1 : 0, o.sit ? 1 : 0, o.cap ? 1 : 0); mesh.count = shade.count = all.length; return o;
        },
        /** ground: height at a point; called for each picture */
        draw(ground) {
          all.forEach(function (o, i) {
            const y = o.y0 === undefined ? ground(o.x, o.z) : o.y0; o.y = y;
            mesh.setMatrixAt(i, M4.compose(p.set(o.x, y, o.z), q.setFromAxisAngle(up, o.turn), s.setScalar(o.size))); own.iA.setXYZW(i, o.ph, o.stride, o.lift, o.bow);
            const g = o.y0 === undefined ? ground : () => y, d = 0.5; nrm.set(g(o.x - d, o.z) - g(o.x + d, o.z), 2 * d, g(o.x, o.z - d) - g(o.x, o.z + d)).normalize(); qn.setFromUnitVectors(up, nrm);
            shade.setMatrixAt(i, M4.compose(p.set(o.x, y + 0.03, o.z), qn, s.setScalar(o.size < 0.01 ? 0 : o.gown || o.lift > 0.5 ? 1.5 : 1.15)));
          });
          mesh.instanceMatrix.needsUpdate = shade.instanceMatrix.needsUpdate = own.iA.needsUpdate = true;
        }
      };
      return C;
    };

    /* a way that is walked again and again. points: [x, z, seconds to wait there, carries a load from here on] */
    K.round = function (points, speed) {
      const legs = []; let all = 0;
      points.forEach(function (a, i) {
        const b = points[(i + 1) % points.length], wait = a[2] || 0, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (wait) { legs.push({ a, b, from: all, last: wait, still: true, load: !!points[(i + points.length - 1) % points.length][3] }); all += wait; }
        legs.push({ a, b, from: all, last: len / speed, load: !!a[3], turn: Math.atan2(b[0] - a[0], b[1] - a[1]) }); all += len / speed;
      });
      legs.forEach((l, i) => { if (l.still) l.turn = legs[(l.load ? i + legs.length - 1 : i + 1) % legs.length].turn; });
      return { all, at(t) { t = ((t % all) + all) % all; const l = legs.find(x => t < x.from + x.last) || legs[legs.length - 1], u = (t - l.from) / l.last; return { x: l.still ? l.a[0] : mix(l.a[0], l.b[0], u), z: l.still ? l.a[1] : mix(l.a[1], l.b[1], u), still: !!l.still, u, load: l.load, turn: l.turn }; } };
    };
    K.empty = () => { trash.forEach(x => { try { x.dispose(); } catch (e) { /* gone already */ } }); trash.length = groups.length = 0; };
    return K;
  };

  /* ================= the walk itself ================= */
  /** box: the element that holds the picture; tour: its texts; o: { memo, calm, open(i), closed(), kids } */
  N.walk = function (box, tour, o) {
    const memo = o.memo, calm = o.calm, touch = matchMedia('(pointer: coarse)').matches, cores = navigator.hardwareConcurrency || 4, room = navigator.deviceMemory || 8;
    const level = o.level !== undefined ? o.level : room <= 2 ? 0 : cores <= 4 || room <= 4 ? 1 : 2;
    const canvas = document.createElement('canvas'); canvas.className = 'tr-view'; canvas.setAttribute('aria-hidden', 'true');
    const gl = new T3.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.still });
    gl.outputEncoding = T3.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T3.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
    box.prepend(canvas);
    const scene = new T3.Scene(), eye = new T3.PerspectiveCamera(62, 1, 0.08, 1800), K = N.kit(scene, level, tour.i), P = N.scenes[tour.scene](K);
    const at = { x: P.start.x, z: P.start.z, y: 0, up: 1.62, yaw: P.start.yaw, tip: P.start.tip || 0 }; at.y = P.ground(at.x, at.z);
    if (memo.at) Object.assign(at, memo.at);

    /* ---------- names pinned to things ---------- */
    const pins = document.createElement('div'); pins.className = 'tr-pins'; box.append(pins);
    const stops = P.stops.map(function (s, i) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tr-pin'; b.innerHTML = '<i></i><span></span>'; b.lastChild.textContent = tour.stops[i].t; b.tabIndex = -1; b.style.visibility = 'hidden';
      b.addEventListener('click', () => go(i)); pins.append(b); return { ...s, i, b, p: new T3.Vector3(...s.at), w: 0, h: 0 };
    });
    const mark = new T3.Mesh(new T3.RingGeometry(0.34, 0.46, 28), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })); mark.visible = false; mark.renderOrder = 3; scene.add(mark);

    /* ---------- size and sharpness ---------- */
    let W = 0, H = 0, sharp = Math.min(devicePixelRatio || 1, level > 1 ? 2 : 1.5), shift = [0, 0];
    function fit() {
      const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; W = w; H = h;
      gl.setPixelRatio(sharp); gl.setSize(W, H, false);
      const wide = W / H; eye.aspect = wide; eye.fov = clamp(2 * Math.atan(Math.tan(37 * Math.PI / 180) / Math.sqrt(Math.max(0.55, wide))) * 180 / Math.PI, 48, 74); look();
      stops.forEach(s => { s.w = 0; }); draw = true; if (o.sized) o.sized();
    }
    /** the story covers a part of the picture: the middle of the view moves to the part that can be seen */
    function look() { if (shift[0] || shift[1]) eye.setViewOffset(W, H, shift[0], shift[1], W, H); else if (eye.view) eye.clearViewOffset(); eye.updateProjectionMatrix(); }

    /* ---------- walking ---------- */
    let draw = true, fly = null, aim = null, stuck = 0, current = -1;
    const keys = {}, pad = { x: 0, y: 0 };
    const free = (x, z) => P.free(x, z);
    function step(dx, dz) {
      const long = Math.hypot(dx, dz), n = Math.ceil(long / 0.2); let moved = 0;
      for (let k = 0; k < n; k++) {
        const x = at.x + dx / n, z = at.z + dz / n, y = P.ground(at.x, at.z), free = (u, v) => P.free(u, v) && Math.abs(P.ground(u, v) - y) < 0.45;   /* no step up a wall */
        if (free(x, z)) { at.x = x; at.z = z; moved++; } else if (free(x, at.z) && Math.abs(dx) > 0.001) { at.x = x; moved += 0.5; } else if (free(at.x, z) && Math.abs(dz) > 0.001) { at.z = z; moved += 0.5; }
      }
      return n ? moved / n : 1;
    }
    /* ---------- the way on foot, for places with walls: the shortest one over a net of points 25 cm apart, with its corners cut ---------- */
    let net = null; const NET = 0.25;
    function clear(ax, az, bx, bz) {
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.1)); let y = P.ground(ax, az);
      for (let k = 1; k <= n; k++) { const x = mix(ax, bx, k / n), z = mix(az, bz, k / n), v = P.ground(x, z); if (!free(x, z) || Math.abs(v - y) > 0.2) return false; y = v; }
      return true;
    }
    function road(from, to) {
      const [x0, z0, x1, z1] = P.foot, w = Math.round((x1 - x0) / NET) + 1, h = Math.round((z1 - z0) / NET) + 1, X = k => x0 + (k % w) * NET, Z = k => z0 + Math.floor(k / w) * NET;
      if (!net) { net = { ok: new Uint8Array(w * h), y: new Float32Array(w * h) }; for (let k = 0; k < w * h; k++) if (free(X(k), Z(k))) { net.ok[k] = 1; net.y[k] = P.ground(X(k), Z(k)); } }
      const near = function (q) {
        const i = Math.round((q.x - x0) / NET), j = Math.round((q.z - z0) / NET); let best = -1, long = 9;
        for (let b = -4; b < 5; b++) for (let a = -4; a < 5; a++) { const u = i + a, v = j + b, k = v * w + u; if (u < 0 || v < 0 || u >= w || v >= h || !net.ok[k]) continue; const d = Math.hypot(X(k) - q.x, Z(k) - q.z); if (d < long && clear(q.x, q.z, X(k), Z(k))) { long = d; best = k; } }
        return best;
      };
      const a = near(from), b = near(to); if (a < 0 || b < 0) return null;
      const cost = new Float32Array(w * h).fill(1e9), came = new Int32Array(w * h).fill(-1), done = new Uint8Array(w * h), heap = [], guess = k => Math.hypot(X(k) - X(b), Z(k) - Z(b));
      const push = (k, f) => { let i = heap.length; heap.push([f, k]); while (i) { const u = (i - 1) >> 1; if (heap[u][0] <= heap[i][0]) break; [heap[u], heap[i]] = [heap[i], heap[u]]; i = u; } };
      const pop = () => { const top = heap[0], end = heap.pop(); if (heap.length) { heap[0] = end; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top[1]; };
      cost[a] = 0; push(a, guess(a));
      while (heap.length) {
        const k = pop(); if (done[k]) continue; if (k === b) break; done[k] = 1; const i = k % w, j = (k - i) / w;
        for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) {
          if (!u && !v || i + u < 0 || j + v < 0 || i + u >= w || j + v >= h) continue; const m = k + v * w + u; if (!net.ok[m] || done[m] || Math.abs(net.y[m] - net.y[k]) > 0.45) continue;
          if (u && v && (!net.ok[k + u] || !net.ok[k + v * w])) continue; const c = cost[k] + Math.hypot(u, v) * NET; if (c < cost[m] - 1e-6) { cost[m] = c; came[m] = k; push(m, c + guess(m)); }
        }
      }
      if (came[b] < 0 && a !== b) return null;
      const cells = []; for (let k = b; k >= 0; k = came[k]) cells.push({ x: X(k), z: Z(k) }); cells.push({ x: from.x, z: from.z }); cells.reverse(); cells.push({ x: to.x, z: to.z });
      const way = [cells[0]]; for (let i = 0; i < cells.length - 1;) { let last = i + 1, miss = 0; for (let k = i + 2; k < cells.length && miss < 5; k++) { if (clear(cells[i].x, cells[i].z, cells[k].x, cells[k].z)) { last = k; miss = 0; } else miss++; } way.push(cells[last]); i = last; }
      let all = 0; way.forEach((q, i) => { if (i) all += Math.hypot(q.x - way[i - 1].x, q.z - way[i - 1].z); q.s = all; }); return { way, all };
    }
    const along = function (way, s) { let i = 1; while (i < way.length - 1 && way[i].s < s) i++; const a = way[i - 1], b = way[i], u = b.s > a.s ? clamp((s - a.s) / (b.s - a.s), 0, 1) : 1; return { x: mix(a.x, b.x, u), z: mix(a.z, b.z, u) }; };
    const round = a => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };

    /** points of a film, [seconds, x, y, z, yaw, tip], with the speed at each of them, so that the eye never jerks */
    const gently = function (l) { l.forEach((q, i) => { if (i) q[4] = l[i - 1][4] + round(q[4] - l[i - 1][4]); }); return l.map((q, i) => ({ q, v: q.map((x, k) => (i && i < l.length - 1 && k ? (l[i + 1][k] - l[i - 1][k]) / (l[i + 1][0] - l[i - 1][0]) : 0)) })); };
    /** to a stop: straight on foot over free ground, around the walls where there are some, else in a low arc over what is in the way */
    function go(i, quick) {
      const s = stops[i], e = s.eye, to = { x: e[0], z: e[1], y: P.ground(e[0], e[1]) + (e[2] || 0) };
      const d = [s.look[0] - to.x, s.look[1] - (to.y + at.up), s.look[2] - to.z];
      to.yaw = Math.atan2(-d[0], -d[2]); to.tip = clamp(Math.atan2(d[1], Math.hypot(d[0], d[2])), -1.2, 1.2);
      current = i; aim = null; mark.visible = false; memo.stop = i; (memo.seen = memo.seen || {})[i] = 1; stops[i].b.classList.add('seen');
      const far = Math.hypot(to.x - at.x, to.z - at.z); let shut = 0;
      for (let k = 1; k < 24; k++) if (!free(mix(at.x, to.x, k / 24), mix(at.z, to.z, k / 24))) shut++;
      const film = P.film && !calm && !quick ? P.film(at, to) : null, foot = P.foot && !film && !calm && !quick ? road(at, to) : null;
      if (film) fly = { film: gently([[0, at.x, at.y, at.z, at.yaw, at.tip], ...film]), t: 0, to };
      else if (foot && foot.all < 48) fly = { way: foot.way, all: foot.all, s: 0, to, speed: clamp(foot.all / 3, 2, P.brisk || 7.5), late: 0 };
      else if (calm || quick || P.foot) { Object.assign(at, to); fly = null; box.classList.add('blink'); setTimeout(() => box.classList.remove('blink'), 260); }
      else {
        let turn = (to.yaw - at.yaw) % TAU; if (turn > Math.PI) turn -= TAU; if (turn < -Math.PI) turn += TAU;
        fly = { from: { ...at }, to, turn, t: 0, last: clamp(far / 11 + Math.abs(turn) * 0.35, 0.9, shut ? 4.4 : 3.6), high: shut ? Math.max(5, (P.tall || 6) + 3) : 0 };
      }
      stand(); if (P.visit) { P.visit(i, calm); if (still && P.move) P.move(0, clock || 4); } o.open(i); draw = true;
    }
    function stand() { at.w = 1; }
    function look2(dx, dy) { at.yaw += dx; at.tip = clamp(at.tip + dy, -1.25, 1.25); draw = true; }

    /* a ray from the eye through a point of the picture to the ground */
    const ray = new T3.Raycaster(), v2 = new T3.Vector2(), v = new T3.Vector3();
    function hit(px, py) {
      ray.setFromCamera(v2.set(px / W * 2 - 1, 1 - py / H * 2), eye); const a = ray.ray.origin, d = ray.ray.direction; let last = null;
      const inch = P.fine || 0.25; for (let t = 0.3; t < 90; t += t < 14 ? inch : 0.25) { v.copy(a).addScaledVector(d, t); if (v.y <= P.ground(v.x, v.z)) return free(v.x, v.z) ? { x: v.x, z: v.z } : last; if (P.solid(v.x, v.y, v.z)) return last; if (free(v.x, v.z)) last = { x: v.x, z: v.z }; }
      return null;
    }
    const hands = new Map(); let press = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (e.button) return; box.focus({ preventScroll: true }); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* the finger is gone already */ }
      hands.set(e.pointerId, [e.clientX, e.clientY]); press = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 }; fly = null;
    });
    canvas.addEventListener('pointermove', function (e) {
      const was = hands.get(e.pointerId); if (!was) return; const dx = e.clientX - was[0], dy = e.clientY - was[1]; hands.set(e.pointerId, [e.clientX, e.clientY]);
      if (press) press.far += Math.abs(dx) + Math.abs(dy); if (press && press.far < 7) return; const turn = eye.fov * Math.PI / 180 / H * (touch ? 1.25 : 1);
      look2(dx * turn, dy * turn); hello();
    });
    const up = function (e) {
      if (!hands.delete(e.pointerId)) return;
      if (e.type === 'pointerup' && press && press.far < 7 && performance.now() - press.t < 600) {
        const r = canvas.getBoundingClientRect(), g = hit(e.clientX - r.left, e.clientY - r.top);
        if (g) { aim = g; stuck = 0; const y = P.ground(g.x, g.z); mark.position.set(g.x, y + 0.06, g.z); const n = 0.4, k = new T3.Vector3(P.ground(g.x - n, g.z) - P.ground(g.x + n, g.z), 2 * n, P.ground(g.x, g.z - n) - P.ground(g.x, g.z + n)).normalize(); mark.quaternion.setFromUnitVectors(new T3.Vector3(0, 0, 1), k); mark.visible = true; hello(); }
      }
      press = null;
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    const KEYS = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', ArrowRight: 'r', KeyA: 'sl', KeyD: 'sr', KeyQ: 'l', KeyE: 'r', PageUp: 'u', PageDown: 'd' };
    const keydown = function (e) { if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, .tr-story')) return; const k = KEYS[e.code]; if (!k) return; e.preventDefault(); keys[k] = 1; keys.fast = e.shiftKey; fly = null; aim = null; mark.visible = false; hello(); };
    const keyup = e => { const k = KEYS[e.code]; if (k) keys[k] = 0; keys.fast = e.shiftKey; }, blur = () => { Object.keys(keys).forEach(k => { keys[k] = 0; }); };
    box.addEventListener('keydown', keydown); box.addEventListener('keyup', keyup); box.addEventListener('focusout', blur); addEventListener('blur', blur);
    let greeted = false; const hello = () => { if (!greeted) { greeted = true; box.classList.add('moved'); } };

    /* ---------- one picture after the other ---------- */
    const frus = new T3.Frustum(), pm = new T3.Matrix4(), ndc = new T3.Vector3(); let clock = memo.clock || 0, still = calm, tick = 0, slowSum = 0, slowN = 0, light = level;
    function advance(dt) {
      if (fly && fly.way) { /* on foot, with the eyes a little ahead; at the end they turn to the stop */
        const f = fly, left = f.all - f.s, p = along(f.way, f.s), q = along(f.way, Math.min(f.all, f.s + 0.9)), long = Math.hypot(q.x - p.x, q.z - p.z), end = left < 1.1 || long < 0.05;
        const yaw = end ? f.to.yaw : Math.atan2(p.x - q.x, p.z - q.z), tip = end ? f.to.tip : clamp(Math.atan2(P.ground(q.x, q.z) - P.ground(p.x, p.z), long) * 0.6, -0.5, 0.3), d = round(yaw - at.yaw), e = tip - at.tip;
        at.yaw += clamp(d * Math.min(1, dt * 6), -3.4 * dt, 3.4 * dt); at.tip += clamp(e * Math.min(1, dt * 5), -1.6 * dt, 1.6 * dt);
        f.s = Math.min(f.all, f.s + Math.min(f.speed, 0.9 + f.s * 3, 0.5 + left * 2.4) * clamp(1.25 - Math.abs(end ? 0 : d) * 0.62, 0.22, 1) * dt); const n = along(f.way, f.s); at.x = n.x; at.z = n.z; at.y = mix(at.y, P.ground(at.x, at.z), Math.min(1, dt * 14));
        if (f.s >= f.all) { f.late += dt; if (Math.abs(d) < 0.006 && Math.abs(e) < 0.006 || f.late > 2.5) { Object.assign(at, f.to); fly = null; } } draw = true; return;
      }
      if (fly && fly.film) {
        const f = fly, l = f.film; f.t += dt; let i = 1; while (i < l.length - 1 && l[i].q[0] < f.t) i++; const a = l[i - 1], b = l[i], h = b.q[0] - a.q[0], u = clamp((f.t - a.q[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u;
        const [, x, y, z, yaw, tip] = a.q.map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * a.v[k] + (3 * u2 - 2 * u3) * b.q[k] + (u3 - u2) * h * b.v[k]); Object.assign(at, { x, y, z, yaw, tip }); if (f.t >= l[l.length - 1].q[0]) { Object.assign(at, f.to); fly = null; } draw = true; return;
      }
      if (fly) {
        fly.t = Math.min(1, fly.t + dt / fly.last); const u = ease(fly.t), f = fly.from, t = fly.to; at.x = mix(f.x, t.x, u); at.z = mix(f.z, t.z, u); at.yaw = f.yaw + fly.turn * u; at.tip = mix(f.tip, t.tip, u) - (fly.high ? Math.sin(Math.PI * u) * 0.28 : 0);
        at.y = mix(f.y, t.y, u) + fly.high * Math.sin(Math.PI * u); if (!fly.high) at.y = Math.max(at.y, P.ground(at.x, at.z)); if (fly.t >= 1) { at.y = t.y; at.tip = t.tip; fly = null; } draw = true; return;
      }
      const turn = (keys.l ? 1 : 0) - (keys.r ? 1 : 0), nod = (keys.u ? 1 : 0) - (keys.d ? 1 : 0); if (turn || nod) look2(turn * dt * 1.7, nod * dt); if (Math.abs(pad.x) > 0.12) look2(-pad.x * dt * 1.5, 0);
      let f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - pad.y, s = (keys.sr ? 1 : 0) - (keys.sl ? 1 : 0); const n = Math.hypot(f, s);
      const pace = P.pace ? P.pace(at.x, at.z) : 1;
      if (n > 0.05) {
        const go = (keys.fast ? 8 : 4.2) * pace * dt / Math.max(1, n), sn = Math.sin(at.yaw), cs = Math.cos(at.yaw); aim = null; mark.visible = false;
        step((-sn * f + cs * s) * go, (-cs * f - sn * s) * go); draw = true;
      } else if (aim) {
        const dx = aim.x - at.x, dz = aim.z - at.z, d = Math.hypot(dx, dz), go = Math.min(d, 5 * pace * dt); if (d < 0.25 || step(dx / d * go, dz / d * go) < 0.3 && (stuck += dt) > 0.35) { aim = null; mark.visible = false; } draw = true;
      }
      const y = P.ground(at.x, at.z); if (Math.abs(y - at.y) > 0.002) { at.y = mix(at.y, y, Math.min(1, dt * 12)); draw = true; }
    }
    function show() {
      eye.position.set(at.x, at.y + at.up, at.z); eye.rotation.set(at.tip, at.yaw, 0, 'YXZ'); eye.updateMatrixWorld();
      frus.setFromProjectionMatrix(pm.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse));
      K.groups.forEach(function (g) {
        const d = eye.position.distanceTo(g.ball.center) - g.ball.radius; let on = frus.intersectsSphere(g.ball) && !(g.gone && d > g.gone);
        if (on && g.face) on = g.face[0] * (eye.position.x - g.face[2]) + g.face[1] * (eye.position.z - g.face[3]) > -0.5;
        g.m.visible = on; if (on) { const q = g.box.distanceToPoint(eye.position); g.m.geometry = q < g.reach * (light > 1 ? 1.5 : light ? 1 : 0.55) ? g.near : g.far; }
      });
      if (P.draw) P.draw(eye, clock);
      gl.render(scene, eye);
    }
    /** which names can be seen from here, the nearest first; one that would lie on another one waits */
    function names() {
      const used = ctl.avoid.slice(), e = eye.position;
      stops.map(s => ({ s, d: e.distanceTo(s.p) })).sort((a, b) => (a.s.i === current ? -1 : b.s.i === current ? 1 : a.d - b.d)).forEach(function ({ s, d }) {
        ndc.copy(s.p).project(eye); let on = ndc.z < 1 && d < (s.far === undefined ? 48 : s.far) && Math.abs(ndc.x) < 1.05 && Math.abs(ndc.y) < 1.05 && d > 0.8;
        if (on) for (let k = 1, n = P.fine ? Math.max(26, Math.ceil(d / P.fine)) : 26; k < n; k++) { const t = k / n; if (P.solid(mix(e.x, s.p.x, t), mix(e.y, s.p.y, t), mix(e.z, s.p.z, t))) { on = false; break; } }
        if (on) {
          if (!s.w) { s.w = s.b.offsetWidth; s.h = s.b.offsetHeight; }
          const x = clamp((ndc.x + 1) / 2 * W, s.w / 2 + 4, W - s.w / 2 - 4), y = clamp((1 - ndc.y) / 2 * H, s.h + 6, H - 60), r = [x - s.w / 2 - 3, y - s.h - 4, x + s.w / 2 + 3, y + 2];
          if (used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1])) on = false; else { used.push(r); s.b.style.transform = 'translate(' + (x - s.w / 2).toFixed(1) + 'px,' + (y - s.h).toFixed(1) + 'px)'; }
        }
        if (s.on !== on) { s.on = on; s.b.style.visibility = on ? 'visible' : 'hidden'; }
      });
    }
    function frame(dt) {
      advance(dt); if (!still) { clock += dt; if (P.move) P.move(dt, clock); draw = true; }
      if (!draw) return; draw = false; show(); names(); if (o.moved && ++tick % 6 === 0) o.moved(at);
    }
    let run = 0, last = 0, seen = true, paused = false;
    const loop = function (now) {
      run = 0; if (paused || !seen || document.hidden) return; run = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; frame(dt);
      /* a slow device gets a plainer picture */
      if (dt < 0.1) { slowSum += dt; slowN++; } if (slowN >= 45) { const mean = slowSum / slowN; slowSum = slowN = 0; if (mean > 0.036 && (sharp > 0.8 || light)) { if (sharp > 1) sharp = Math.max(1, sharp - 0.35); else if (light) { light--; if (P.plain) P.plain(light); } else sharp = 0.75; again(); } }
    };
    /* a new size empties the picture, so it is drawn again at once */
    const again = function () { fit(); draw = false; show(); names(); };
    const wake = function () { if (!run && !paused && seen && !document.hidden) { last = performance.now(); slowSum = slowN = 0; run = requestAnimationFrame(loop); } };
    const eyeOn = 'IntersectionObserver' in window ? new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting; wake(); }) : null; if (eyeOn) eyeOn.observe(box);
    const size = 'ResizeObserver' in window ? new ResizeObserver(again) : null; if (size) size.observe(box); else addEventListener('resize', again);
    document.addEventListener('visibilitychange', wake);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); paused = true; if (!ctl.gone) o.lost(); });

    if (memo.seen) Object.keys(memo.seen).forEach(i => stops[i] && stops[i].b.classList.add('seen'));
    box.classList.toggle('night', !!P.night); if (P.move) P.move(0, clock || 4); fit(); gl.shadowMap.needsUpdate = true; K.groups.forEach(g => { g.m.visible = true; g.m.geometry = g.far; }); gl.render(scene, eye);
    const ctl = {
      /** parts of the picture that names must leave free, such as the buttons: [left, top, right, bottom] */
      avoid: [], redraw() { draw = true; },
      at, go, stops, get plan() { return P.below && at.y < P.below.under ? P.below : P.plan; }, get walking() { return !!fly; }, scene, eye, gl, place: P, level, pad(x, y) { pad.x = x; pad.y = y; if (x || y) { fly = null; hello(); } wake(); }, get current() { return current; }, set current(i) { current = i; if (P.visit) P.visit(i, calm); if (P.move) P.move(0, clock || 4); },
      /** the part of the picture that the story covers, in points: right and bottom */
      cover(right, bottom) { shift = [right / 2, bottom / 2]; look(); draw = true; if (paused) frame(0); },
      jump(x, z) { if (free(x, z)) { fly = null; aim = null; at.x = x; at.z = z; at.y = P.ground(x, z); draw = true; hello(); } },
      /** the people stand still, or go on */
      halt(on) { still = on || calm; },
      wake() { paused = false; wake(); }, pause() { paused = true; cancelAnimationFrame(run); run = 0; memo.at = { x: at.x, z: at.z, y: at.y, yaw: at.yaw, tip: at.tip }; memo.clock = clock; },
      frame, get clock() { return clock; }, set clock(c) { clock = c; if (P.move) P.move(0, c); draw = true; },
      stop() { if (ctl.gone) return; ctl.pause(); ctl.gone = true; if (eyeOn) eyeOn.disconnect(); if (size) size.disconnect(); else removeEventListener('resize', again); document.removeEventListener('visibilitychange', wake); removeEventListener('blur', blur); box.removeEventListener('keydown', keydown); box.removeEventListener('keyup', keyup); box.removeEventListener('focusout', blur); K.empty(); gl.dispose(); gl.forceContextLoss(); canvas.remove(); pins.remove(); }
    };
    return ctl;
  };
})();
