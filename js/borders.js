/* The borders since 1914: the shapes, what they were called on each day, the map with a slider on the page of the states, and the page about every change. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;

  /* ---------- names ---------- */
  const OWN = { 'southern-provinces': 'Southern Provinces', 'northern-cameroons': 'Northern Cameroons', kamerun: 'German Kamerun', cameroon: 'Cameroon' };
  /** the name of a part of the country; with a day, the name that it had on that day */
  N.unitName = function (u, day) {
    const p = N.places[u];
    if (day) {
      if (day < '1947-01-01' && /^(north|west|east)ern-region$/.test(u)) return p.n.replace('Region', 'Provinces');
      if (u === 'lagos' && day < '1967-05-27') return day < '1954-10-01' ? 'Colony of Lagos' : 'Federal Territory of Lagos';
      if (u === 'kwara' && day < '1968') return 'Central-West State';
    }
    return OWN[u] || (p ? p.n + (p.state && u !== 'fct' ? ' State' : '') : u);
  };
  const shortName = (u, day) => (u === 'fct' ? 'Abuja' : u === 'lagos' ? 'Lagos' : N.unitName(u, day).replace(/ State$/, ''));
  const SHORT = { 'northern-region': 'North', 'western-region': 'West', 'eastern-region': 'East', 'mid-western-region': 'Mid-West', 'southern-provinces': 'South' };
  const provName = p => p + ' Province';
  const abroad = u => !u || u === 'kamerun' || u === 'cameroon';
  const thisYear = +N.today.slice(0, 4), FIRST = 1914;
  /** the last day of a year, or today */
  const dayOf = y => (y >= thisYear ? N.today : y + '-12-31');

  /* ---------- the shapes: 75 pieces of land that always moved together, and the lines between them ---------- */
  let ready;
  N.borders = () => ready || (ready = N.extra('borders.json').then(prepare));
  function prepare(B) {
    const LAKE = B.cells.length - 1, last = (list, day) => list.filter(d => d <= day).pop() || list[0];
    /* a line is kept once, in tenths of a unit: its first point, then the steps; a negative number means the same line backwards */
    const lines = B.arcs.map(function (a) { const p = [[a[0], a[1]]]; for (let i = 2; i < a.length; i += 2) p.push([p[p.length - 1][0] + a[i], p[p.length - 1][1] + a[i + 1]]); return p; });
    const way = a => (a < 0 ? lines[~a].slice().reverse() : lines[a]);
    const walk = p => { let s = ''; for (let i = 1; i < p.length; i++) s += 'l' + (p[i][0] - p[i - 1][0]) + ' ' + (p[i][1] - p[i - 1][1]); return s; };
    const sides = B.arcs.map(() => []);
    B.cells.forEach((c, i) => c.r.forEach(r => r.forEach(a => sides[a < 0 ? ~a : a].push(i))));
    /** the outline of some pieces taken together: the lines that only one of them has, joined into rings */
    B.shape = function (list) {
      const edge = new Map(), from = {}, used = new Set(), at = p => p[0] + ',' + p[1];
      let d = '';
      list.forEach(i => B.cells[i].r.forEach(r => r.forEach(function (a) { const k = a < 0 ? ~a : a; if (edge.has(k)) edge.delete(k); else edge.set(k, a); })));
      edge.forEach(function (a) { const s = at(way(a)[0]); (from[s] = from[s] || []).push(a); });
      edge.forEach(function (a) {
        if (used.has(a)) return;
        let p = way(a);
        const s = at(p[0]);
        d += 'M' + p[0][0] + ' ' + p[0][1];
        while (a !== undefined) {
          used.add(a); d += walk(p);
          const e = at(p[p.length - 1]);
          a = e === s ? undefined : (from[e] || []).find(x => !used.has(x));
          if (a !== undefined) p = way(a);
        }
        d += 'z';
      });
      return d;
    };
    B.lines = list => list.map(i => 'M' + lines[i][0][0] + ' ' + lines[i][0][1] + walk(lines[i])).join('');
    B.home = i => i !== LAKE;
    /** the map on one day: the part and the province of each piece, and what each line stands for:
        o the edge of the country, u a border between two parts, p a border between two provinces */
    const kept = {}, dates = Object.keys(B.units).sort(), provs = Object.keys(B.from).sort();
    B.on = function (day) {
      const a = last(dates, day), b = last(provs, day), key = a + ' ' + b;
      if (kept[key]) return kept[key];
      const u = B.units[a].u, P = B.prov[B.from[b]], p = P && P.u, at = i => (i === undefined ? '' : i === LAKE ? 'lake' : abroad(u[i]) ? '' : u[i]), set = {};
      u.forEach((x, i) => { if (x) (set[x] = set[x] || []).push(i); });
      return (kept[key] = {
        key, u, p, set, ul: B.units[a].l, pl: P && P.l, from: B.from[b],
        kind: sides.map(function (s) {
          const x = at(s[0]), y = at(s[1]);
          return x === y ? (x && p && p[s[0]] !== p[s[1]] ? 'p' : '') : !x || !y ? 'o' : x === 'lake' || y === 'lake' ? '' : 'u';
        })
      });
    };
    const now = B.on(N.today), four = B.on('1963-12-31').u;
    B.todays = sides.map((s, i) => (s.length > 1 && now.u[s[0]] !== now.u[s[1]] && s.every(B.home) ? i : -1)).filter(i => i >= 0);
    /** the pieces of a state of today, or of a part of the past in the middle of its life */
    B.land = function (id) {
      const p = N.places[id];
      if (now.set[id]) return now.set[id];
      const mid = (N.num(p.a) + N.num(p.b)) / 2;
      return B.on(Math.floor(mid) + '-12-31').set[id] || B.on('1954-12-31').set[id] || [];
    };
    B.size = list => list.reduce((n, i) => n + B.cells[i].a, 0);
    /** the colour of a part: the region that most of its land was in when there were four */
    const OF = { 'northern-region': 'n', 'northern-cameroons': 'n', 'western-region': 'w', 'eastern-region': 'e', 'mid-western-region': 'd', 'southern-provinces': 's', 'southern-cameroons': 'x', kamerun: 'k', fct: 'f' };
    B.region = function (S, u) {
      if (OF[u]) return OF[u];
      if (u === 'lagos' && S.p) return 'f';
      const n = {};
      S.set[u].forEach(i => { n[four[i]] = (n[four[i]] || 0) + B.cells[i].a; });
      delete n.lagos;
      return OF[Object.keys(n).sort((x, y) => n[y] - n[x])[0]] || 'x';
    };
    /** the zone of today that most of the land of a state lies in; it sorts the states of the past as well */
    const zoned = {};
    B.zone = function (S, u) {
      const k = S.key + ' ' + u;
      if (zoned[k] === undefined) {
        const n = {};
        S.set[u].forEach(i => { const p = N.places[now.u[i]]; if (p && p.z) n[p.z] = (n[p.z] || 0) + B.cells[i].a; });
        const most = Object.keys(n).sort((x, y) => n[y] - n[x])[0];
        zoned[k] = (N.zones.find(z => z[1] === most) || [''])[0];
      }
      return zoned[k];
    };
    /** the class with the colour of a part on the page of the states: its zone, or its region while there were regions */
    B.tint = (S, u) => (S.p || abroad(u) ? 'r-' + B.region(S, u) : 'z-' + B.zone(S, u));
    /** the borders of states that also part two zones */
    B.seams = S => S.seams || (S.seams = S.kind.map((x, i) => (x === 'u' && B.zone(S, S.u[sides[i][0]]) !== B.zone(S, S.u[sides[i][1]]) ? i : -1)).filter(i => i >= 0));
    /** which parts some land lay in, with their shares, the largest first */
    B.within = function (list, S) {
      const n = {}, all = B.size(list);
      list.forEach(i => { n[S.u[i]] = (n[S.u[i]] || 0) + B.cells[i].a; });
      return Object.keys(n).sort((x, y) => n[y] - n[x]).map(u => [u, n[u] / all]);
    };
    /** the part of an earlier map that had nearly the same land, if there was one */
    B.like = function (W, S, u) {
      const mine = S.set[u];
      return Object.keys(W.set).find(function (v) { const both = B.size(mine.filter(i => W.u[i] === v)); return both / (B.size(mine) + B.size(W.set[v]) - both) > 0.85; });
    };
    B.moved = s => !['1960-10-01', '1966-05-24', '1970-01-15', '2026'].includes(s.d);
    B.steps.forEach(s => { s.y = +s.d.slice(0, 4); });
    /** what the parts of the country were, in a few words; short, for the little room in the sea */
    B.count = function (S, day, short) {
      const all = Object.keys(S.set).filter(u => !abroad(u)), st = all.filter(u => /-state$/.test(u) || (N.places[u] && N.places[u].state && u !== 'fct')).length;
      if (S.p && short) return day < '1939-04-01' ? 'North, South and Lagos' : day < '1951-06-29' ? 'North, West, East and Lagos' : day < '1954-10-01' ? 'Three regions' : (S.set['mid-western-region'] ? 'Four' : 'Three') + ' regions and Lagos';
      if (S.p) return day < '1939-04-01' ? 'North, South and the Colony of Lagos' : day < '1951-06-29' ? 'North, West, East and the Colony of Lagos' : day < '1954-10-01' ? 'Three regions: North, West and East' : (S.set['mid-western-region'] ? 'Four' : 'Three') + ' regions and the city of Lagos';
      return st + ' states' + (S.set.fct ? ' and Abuja' : '');
    };
    return B;
  }

  /* ---------- drawing ---------- */
  const pen = document.createElement('canvas').getContext('2d');
  const wide = (text, font) => { pen.font = font; return pen.measureText(text).width; };
  const halves = function (t) {
    const cuts = [...t].map((c, i) => (c === ' ' || c === '-' ? i : -1)).filter(i => i > 1).sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2));
    return cuts.length ? [t.slice(0, cuts[0] + 1).trim(), t.slice(cuts[0] + 1)] : null;
  };
  /** a name on one line or two, if it fits into [x, y, free width, free height]; k is how many pixels one unit of the map takes */
  function fit(name, at, k, px, font, others, edge = 1000) {
    for (const t of [[name], halves(name)]) {
      if (!t) continue;
      const w = Math.max(...t.map(x => wide(x, font))) / k, h = t.length * px * 1.12 / k, b = { t, x: Math.max(w / 2, Math.min(edge - w / 2, at[0])), y: at[1], w, h };
      if (others ? w <= at[2] * 1.9 && h <= at[3] * 1.5 && others.every(o => !hits(b, o, 3 / k)) : w <= at[2] * 1.04 && h <= at[3]) return b;
    }
    return null;
  }
  const words = (b, k, px, cls) => '<text class="' + cls + '" style="font-size:' + (px / k).toFixed(1) + 'px;stroke-width:' + (4 / k).toFixed(1) + 'px" y="' + (b.y - b.h / 2).toFixed(1) + '">' + b.t.map((t, i) => '<tspan x="' + b.x.toFixed(1) + '" y="' + (b.y - b.h / 2 + (i * 1.12 + 0.88) * px / k).toFixed(1) + '">' + esc(t) + '</tspan>').join('') + '</text>';
  /** how much two names cover each other, with a little air (in units of the map) around them */
  const hits = (a, b, air) => Math.max(0, Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2) + (air || 0)) * Math.max(0, Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2) + (air || 0));
  /** a place for the name of a large part where it covers as few names of provinces as it can */
  function clear(B, S, u, box, others, d) {
    const path = new Path2D(d), inside = (x, y) => pen.isPointInPath(path, x * 10, y * 10);
    let best = null;
    for (let y = 40; y < B.h; y += 22) for (let x = 60; x < B.w; x += 30) {
      const b = { ...box, x, y };
      if (![[-1, -1], [1, 1], [1, -1], [-1, 1], [0, 0], [0, -1], [0, 1]].every(q => inside(x + q[0] * b.w / 2, y + q[1] * b.h / 2))) continue;
      const cost = others.reduce((n, o) => n + (hits(b, o, 9) ? 4000 + hits(b, o, 9) : 0), 0) + Math.hypot(x - box.x, y - box.y) * 4;
      if (!best || cost < best.cost) best = { ...b, cost };
    }
    return best || box;
  }
  /** a small picture of the map in which every part has its own number, so that one can look up fast whose land a point is */
  function ground(B, S, d) {
    if (S.ground) return S.ground;
    const w = B.w / 2, h = Math.round(B.h / 2), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), all = Object.keys(d), code = {};
    c.width = w; c.height = h; g.scale(0.05, 0.05);
    all.forEach((u, i) => { const rgb = [(i * 97 + 40) % 256, (i * 57 + 90) % 256, (i * 151 + 20) % 256]; code[rgb.join()] = u; g.fillStyle = 'rgb(' + rgb.join() + ')'; g.fill(new Path2D(d[u])); });
    const px = g.getImageData(0, 0, w, h).data, own = new Array(w * h);
    for (let i = 0; i < own.length; i++) own[i] = px[i * 4 + 3] === 255 ? code[px[i * 4] + ',' + px[i * 4 + 1] + ',' + px[i * 4 + 2]] : undefined;
    return (S.ground = (x, y) => (x < 0 || y < 0 || x >= B.w || y >= B.h ? undefined : own[(y >> 1) * w + (x >> 1)]));
  }
  /** places for the names of all states at once. A name may stand anywhere on its own land, or partly over its edge. Names that cover each other look for
      other places, and a pair that keeps meeting weighs more each time, until all are free; if that fails, the smallest states go without their names */
  function settle(B, S, list, name, fixed, k, px, face, d) {
    const step = 4 / k, air = 3 / k, spots = {}, near = {}, heavy = {}, at = {}, land = ground(B, S, d);
    list.forEach(function (u) {
      const l = S.ul[u], on = (x, y) => land(x, y) === u, out = [];
      [[name(u)], halves(name(u))].forEach(function (t, two) {
        if (!t) return;
        const w = Math.max(...t.map(x => wide(x, face))) / k, h = t.length * px * 1.12 / k;
        for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) {
          const b = { t, x: l[0] + i * step, y: l[1] + j * step, w, h };
          if (b.x - w / 2 < 0 || b.x + w / 2 > B.w || b.y + h / 2 > B.h || fixed.some(o => hits(o, b, air)) || !on(b.x, b.y)) continue;
          let mine = 0;
          for (let q = -4; q <= 4; q++) for (let r = -1; r <= 1; r++) if (on(b.x + q * w / 8.5, b.y + r * h / 2.6)) mine++;
          if (mine > 10) out.push({ ...b, cost: (27 - mine) * 3 + Math.hypot(i, j) + two * 9 });
        }
      });
      spots[u] = out.sort((a, b) => a.cost - b.cost).slice(0, 150); at[u] = spots[u][0];
    });
    list = list.filter(u => at[u]).sort((a, b) => S.ul[b][2] * S.ul[b][3] - S.ul[a][2] * S.ul[a][3]);
    list.forEach(u => { near[u] = list.filter(v => v !== u && Math.abs(at[u].x - at[v].x) < 190 / k && Math.abs(at[u].y - at[v].y) < 150 / k); });
    const pair = (u, v) => (u < v ? u + v : v + u), met = (u, s) => near[u].filter(v => at[v] && hits(s, at[v], air));
    let clash = [];
    const calm = function () {
      for (let turn = 0; turn < 40; turn++) {
        clash = list.filter(u => at[u] && met(u, at[u]).length);
        if (!clash.length) return true;
        clash.forEach(function (u) {
          met(u, at[u]).forEach(v => { heavy[pair(u, v)] = (heavy[pair(u, v)] || 60) + 15; });
          let low = Infinity, to = at[u];
          spots[u].forEach(function (s) {
            if (s.cost >= low) return;
            const c = s.cost + met(u, s).reduce((n, v) => n + (heavy[pair(u, v)] || 60), 0);
            if (c < low) { low = c; to = s; }
          });
          at[u] = to;
        });
      }
      return false;
    };
    const gone = [];
    while (!calm()) { const u = clash.filter(u => u !== 'fct').pop() || clash[0]; gone.push(u); at[u] = null; }
    gone.reverse().forEach(function (u) { const was = { ...at }; at[u] = spots[u][0]; if (!calm()) Object.assign(at, was); });
    return list.filter(u => at[u]).map(u => [u, at[u]]);
  }
  let serial = 0;
  /** the inside of the map on one day. opt: day; k, pixels for one unit; was, the map before, to show what is new; news, whether new provinces count;
      zones colours the states by zone; fill(part) gives another colour; names; today, the lines of today's states; mark, pieces to outline; war, the land that Biafra claimed */
  function paint(B, S, opt) {
    const k = opt.k, W = opt.was && opt.was !== S ? opt.was : null, id = 'h' + (++serial), out = [];
    const pick = f => B.lines(S.kind.map((x, i) => (f(x, W ? W.kind[i] : x, i) ? i : -1)).filter(i => i >= 0));
    const line = (cls, d) => (d ? '<path class="' + cls + '" d="' + d + '"/>' : '');
    const cell = 70 / k;
    out.push('<defs><pattern id="' + id + '" width="' + cell + '" height="' + cell + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="weft" style="stroke-width:' + 28 / k + 'px" d="M0 ' + cell / 2 + 'H' + cell + '"/></pattern></defs>');
    const shapes = S.shapes = S.shapes || {};
    Object.keys(S.set).forEach(function (u) {
      if (u === 'cameroon') return;
      const d = shapes[u] = shapes[u] || B.shape(S.set[u]), fresh = W && !W.set[u] && !abroad(u) && !B.like(W, S, u);
      out.push('<path class="rg ' + (opt.fill ? 'q ' + opt.fill(u) : (opt.zones ? B.tint(S, u) + (N.places[u] ? ' go' : '') : 'r-' + B.region(S, u)) + (fresh ? ' new' : '')) + '" data-u="' + u + '" d="' + d + '"/>');
    });
    out.push(line('lake', B.shape([B.cells.length - 1])));
    const strip = B.mandate.filter(i => (S.u[i] === 'cross-river' ? /^1993-12|^1996/.test(S.key) && B.cells[i].l[0][0] === 'Bakassi' : S.u[i] && !abroad(S.u[i]) && opt.day >= '1916' && opt.day < '1961-10-01' && S.key < '1961-06' || S.u[i] === 'southern-cameroons'));
    if (strip.length && !opt.fill) out.push('<path style="fill:url(#' + id + ')" d="' + B.shape(strip) + '"/>');
    out.push('<g transform="scale(10)">' + B.rivers.map(d => '<path class="river" d="' + d + '"/>').join('') + B.lakes.map(d => '<path class="lake" d="' + d + '"/>').join('') + '</g>');
    if (S.p && opt.names && !opt.fill) out.push(line('ln-p', pick(x => x === 'p')));
    if (opt.today) out.push(line('ln-t', B.lines(B.todays)));
    out.push(line('ln-u', pick(x => x === 'u')), opt.zones && !S.p ? line('ln-z', B.lines(B.seams(S))) : '', line('ln-o', pick(x => x === 'o')));
    if (W) {
      out.push(line('ln-g', pick((x, y) => !x && (y === 'u' || y === 'o' || (y === 'p' && opt.news && S.p)))));
      const fresh = pick((x, y) => (x === 'u' && y !== 'u' && y !== 'o') || (x === 'o' && y !== 'o' && y !== 'u') || (x === 'p' && !y && opt.news));
      out.push(line('ln-s', fresh), line('ln-n', fresh));
    }
    if (opt.war) out.push('<path class="ln-war" d="' + B.shape(B.on('1966-12-31').set['eastern-region']) + '"/>');
    if (opt.mark && opt.mark.length) out.push('<path class="ln-m0" d="' + B.shape(opt.mark) + '"/><path class="ln-m" d="' + B.shape(opt.mark) + '"/>');
    let text = '';
    if (opt.names) {
      const big = S.p ? (k < 0.45 ? 16 : 19) : k < 0.45 ? 13 : 14, small = 13, face = S.p ? '700 ' + big + 'px "Atkinson Hyperlegible Next"' : '600 ' + big + 'px "Atkinson Hyperlegible Next"', put = [];
      const provinces = S.p && k > 0.45 && !opt.fill ? Object.keys(S.pl).filter(p => S.p.some((x, i) => x === p && !abroad(S.u[i]))).map(p => fit(p, S.pl[p], k, small, '400 ' + small + 'px "Atkinson Hyperlegible Next"')).filter(Boolean) : [];
      Object.keys(S.ul).filter(u => u !== 'cameroon').forEach(function (u) {
        const at = S.ul[u];
        if (u === 'lagos') { put.push(['sea', { t: ['Lagos'], x: at[0], y: at[1] + 21 / k, w: wide('Lagos', face) / k, h: 18 / k }]); return; }
        if (u === 'kamerun') { put.push(['pn', { t: ['German', 'Kamerun'], x: at[0], y: at[1], w: wide('Kamerun', '400 13px "Atkinson Hyperlegible Next"') / k, h: 29 / k }]); return; }
        if (u === 'fct') { const w = wide('Abuja', '600 13px "Atkinson Hyperlegible Next"') / k; if (w <= at[2] * 1.45) put.push(['cap', { t: ['Abuja'], x: at[0] - 3 / k, y: at[1] - 5 / k, w, h: 15 / k }]); return; }
        let b = fit(shortName(u, opt.day), at, k, big, face) || (S.p && SHORT[u] && fit(SHORT[u], at, k, big, face, put.map(x => x[1])));
        if (b && S.p && provinces.length && at[2] > 250) { const c = S.calm = S.calm || {}, q = u + k.toFixed(3); b = c[q] = c[q] || clear(B, S, u, b, provinces, shapes[u]); }
        const taken = put.map(x => x[1]), free = x => taken.every(o => !hits(o, x, 3 / k));
        if (b && !free(b)) { const c = clear(B, S, u, b, taken, shapes[u]); b = S.p || free(c) ? c : null; }
        if (b) put.push([u, b]);
      });
      if (S.u[B.bakassi] === 'cross-river') { const c = B.cells[B.bakassi].l[0]; put.push(['sea', { t: ['Bakassi'], x: c[1] + 10 / k, y: c[2] + 17 / k, w: wide('Bakassi', face) / k, h: 18 / k }]); }
      if (!S.p) {
        const name = u => shortName(u, opt.day), known = S.room = S.room || {}, q = [k.toFixed(3), wide('Akwa Ibom', face).toFixed(1)].concat(Object.keys(S.ul).map(name)).join('|'), sea = put.filter(x => x[0] === 'sea');
        if (!known[q]) known[q] = settle(B, S, Object.keys(S.ul).filter(u => !/^(cameroon|lagos)$/.test(u)), name, sea.map(x => x[1]).concat([{ x: B.w * 0.125, y: B.h * 0.93, w: B.w * 0.25, h: B.h * 0.14 }]), k, big, face, shapes).map(x => [x[0] === 'fct' ? 'cap' : x[0], x[1]]);
        put.splice(0, put.length, ...sea, ...known[q]);
      }
      text = provinces.filter(b => put.every(x => !hits(x[1], b, 5))).map(b => words(b, k, small, 'pn')).join('') + put.map(x => (x[0] === 'pn' || x[0] === 'cap' ? words(x[1], k, small, x[0]) : words(x[1], k, big, (S.p ? 'un' : 'sn') + (x[0] === 'sea' ? ' sea' : '')))).join('');
      if (opt.pin) text += '<g class="pin" transform="translate(' + opt.pin[0] + ' ' + opt.pin[1] + ') scale(' + 1 / k + ')"><circle r="7"/><circle r="2.5"/></g>';
    }
    return '<g transform="scale(.1)">' + out.join('') + '</g>' + text;
  }
  /** an empty map, with something that lies over it */
  const sheet = (B, label, over) => '<svg viewBox="0 0 ' + B.w + ' ' + B.h + '" role="img" aria-label="' + esc(label) + '"><g class="now"></g>' + (over || '') + '</svg>';
  /** one see-through shape for each piece of land, which feels the pointer */
  const feel = B => '<g class="feel" transform="scale(.1)">' + B.cells.map((c, i) => (B.home(i) ? '<path data-i="' + i + '" d="' + B.shape([i]) + '"/>' : '')).join('') + '</g>';
  /** a note that follows the pointer over a map; words(target) gives its text, or nothing. A finger gets no note */
  function noteOn(el, box, words) {
    const tip = document.createElement('div'); tip.className = 'b-tip'; tip.hidden = true; el.append(tip);
    box.addEventListener('pointermove', function (e) {
      const t = e.pointerType !== 'touch' && words(e.target);
      tip.hidden = !t;
      if (!t) return;
      tip.innerHTML = t;
      const w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, e.clientX + 16)) + 'px'; tip.style.top = (e.clientY + 18 + h > innerHeight ? e.clientY - h - 12 : e.clientY + 18) + 'px';
    });
    box.addEventListener('pointerleave', () => { tip.hidden = true; });
  }
  /** a map of one day in a box, with no slider */
  N.mapOf = function (box, B, S, opt) {
    if (!N.$('svg', box)) box.innerHTML = sheet(B, opt.label || 'Map of Nigeria in ' + opt.day.slice(0, 4));
    N.$('.now', box).innerHTML = paint(B, S, { k: (box.clientWidth || 300) / B.w, ...opt });
  };

  /* ---------- the slider: a strip of cloth in the colours of those who ruled, with a mark where borders moved ---------- */
  const share = y => (y - FIRST) / (thisYear - FIRST);
  const spot = y => 'left:calc(var(--thumb) / 2 + (100% - var(--thumb)) * ' + share(y).toFixed(4) + ')';
  const slider = function (B, id, y) {
    const years = [...new Set(B.steps.map(s => s.y))].map(v => [v, B.steps.some(s => s.y === v && B.moved(s))]);
    return '<div class="shed"><div class="marks" aria-hidden="true">' + years.map(v => '<i class="' + (v[1] ? '' : 'none') + '" data-v="' + v[0] + '" style="' + spot(v[0]) + '"></i>').join('') + '</div><canvas aria-hidden="true"></canvas>' +
      '<label class="vh" for="' + id + '">Year</label><input id="' + id + '" type="range" min="' + FIRST + '" max="' + thisYear + '" step="1" value="' + y + '">' +
      '<div class="scale num" aria-hidden="true">' + [FIRST, 1940, 1960, 1980, 2000, thisYear].map(v => '<span style="' + spot(v) + '">' + v + '</span>').join('') + '</div></div>';
  };
  /** the cloth under the slider: each stop of the slider shows the end of a year, so a day lies just before the stop of its year */
  function weave(box) {
    const c = N.$('canvas', box), w = c.clientWidth, now = N.num('now');
    N.paint(c, N.rules.map(function (r, i) {
      const at = d => Math.max(0, Math.min(1, share(d - 1))) * w, a = i ? at(N.num(r[0])) : 0, b = i + 1 < N.rules.length ? at(N.num(N.rules[i + 1][0])) : w;
      return { x: a, w: Math.max(1, b - a), kind: r[1], name: 'rule ' + r[0] };
    }).filter(s => s.x < w && now), 1);
  }

  /** the slider without marks, for the galaxy */
  N.yearSlider = { html: (id, y) => slider({ steps: [] }, id, y), cloth: weave };

  /* ---------- what a place belonged to, one line for each change ---------- */
  function story(B, i) {
    const days = [...new Set(Object.keys(B.units).concat(Object.keys(B.from), ['1947-01-01', '1968-01-01']))].filter(d => d !== '1960-01-01').sort(), out = [];
    days.forEach(function (d) {
      const S = B.on(d), u = S.u[i], p = S.p && S.p[i], text = N.unitName(u, d), prov = p && u !== 'kamerun' && u !== 'lagos' ? provName(p) : '';
      const was = out[out.length - 1];
      if (!was || was.text !== text || (was.prov !== prov && d < '1967')) out.push({ d, u, text, prov });
    });
    return out;
  }

  /** draws the map of one year into a sheet, unless it is there already. st: zones, whether states have the colours of the zones; today, whether to add the borders of today; place, a piece of land to outline */
  function draw(B, svg, y, st) {
    const day = dayOf(y), S = B.on(day), W = y > FIRST ? B.on(dayOf(y - 1)) : null, k = (svg.clientWidth || svg.parentNode.clientWidth) / B.w, news = B.steps.some(s => s.y === y && y !== 1960), war = y >= 1967 && y < 1970;
    const key = [S.key, W && W.key, k.toFixed(3), st.today, st.place && st.place.i, st.place && st.place.pin, war, news && S !== W, y === 1967].join('|'), fresh = key !== svg.drawn;
    if (fresh) {
      svg.drawn = key;
      N.$('.now', svg).innerHTML = paint(B, S, { day, k, was: W, news, names: true, zones: st.zones, today: st.today, war, mark: st.place ? [st.place.i] : null, pin: st.place && st.place.pin });
    }
    svg.setAttribute('aria-label', 'Map of Nigeria at the end of ' + y + ': ' + B.count(S, day) + '.');
    return { S, W, day, news, war, fresh };
  }
  const ruled = () => N.colours(['B', 'C', 'M'], 'The cloth shows who ruled:').replace(' bars', '').replace('</ul>', '<li><i class="tick"></i>borders moved</li></ul>');
  const li = (sw, t) => '<li>' + sw + '<span>' + t + '</span></li>', dash = c => '<svg class="smp" viewBox="0 0 34 16" aria-hidden="true"><path class="' + c + '" d="M1 8H33"/></svg>';
  /** the legend of the lines and patterns that a drawn map has; made is the class of a part that is new; today, whether the borders of today are drawn */
  function strokes(B, svg, y, m, made, today) {
    const S = m.S, strip = Object.keys(S.set).some(u => /cameroons$/.test(u)) || (y >= 1916 && y < 1961), both = S.u[B.bakassi] === 'cross-river';
    return '<ul class="key">' +
      (N.$('.rg.new', svg) ? li('<i class="' + made + ' new"></i>', 'strong colour: made this year') : '') + (N.$('.now .ln-n', svg) ? li(dash('ln-n'), 'new border this year') : '') + (N.$('.ln-g', svg) ? li(dash('ln-g'), 'border gone this year') : '') + (S.p ? li(dash('ln-p'), 'border of a province') : '') +
      (S.set.kamerun ? li('<i class="r-k"></i>', 'German colony') : '') + (strip ? li('<i class="hat"></i>', y === 1960 ? 'under Britain, not part of Nigeria' : 'run from Nigeria, but not part of it') : '') + (both ? li('<i class="hat"></i>', 'Bakassi, claimed by Nigeria and Cameroon') : '') + (m.war ? li(dash('ln-war'), 'land that Biafra claimed') : '') + (today ? li(dash('ln-t'), 'borders of today’s states') : '') + '</ul>';
  }
  /** the legend of a map in the colours of the regions, with its lines */
  function signs(B, svg, y, m, today) {
    const S = m.S, has = new Set(Object.keys(S.set).map(u => B.region(S, u))), old = !S.p;
    const name = { n: 'North', w: 'West', d: 'Mid-West', e: 'East', s: 'South', f: old ? 'Capital territory' : 'Lagos, run by the central government' };
    return '<ul class="key">' + (old ? '<li>Land of the old regions:</li>' : '') + ['n', 's', 'w', 'd', 'e', 'f'].filter(r => has.has(r)).map(r => li('<i class="r-' + r + '"></i>', name[r])).join('') + '</ul>' + strokes(B, svg, y, m, 'r-n', today);
  }
  /** names are placed by their width, so they are placed again if their letters arrive after the map */
  function lettered(svg, again) {
    const faces = ['700 19px "Atkinson Hyperlegible Next"', '600 14px "Atkinson Hyperlegible Next"', '400 13px "Atkinson Hyperlegible Next"'];
    if (document.fonts && !faces.every(x => document.fonts.check(x))) Promise.all(faces.map(x => document.fonts.load(x))).then(() => { if (svg.isConnected) { svg.drawn = ''; again(); } }, () => { /* the names stay where they are */ });
  }

  /** the parts of the country on a day, in the order of their names */
  const partsOf = (S, day) => Object.keys(S.set).filter(u => !abroad(u) && !/cameroons$/.test(u)).sort((a, b) => (N.unitName(a, day) < N.unitName(b, day) ? -1 : 1));
  const under = y => (y >= 1916 && y < 1961 ? '<p style="margin-top:14px"><b>' + (y === 1960 ? 'Under Britain, but not part of Nigeria:' : 'Run from Nigeria, but not part of it:') + '</b> ' + (y < 1954 ? 'the strip of the Cameroons.' : 'the Northern Cameroons and the <a href="#s-southern-cameroons">Southern Cameroons</a>.') + '</p>' : '');
  /** the provinces of the whole country, or of one of its parts */
  const provsOf = (S, u) => [...new Set(S.p.filter((p, i) => p && (u ? S.u[i] === u : !abroad(S.u[i]))))].sort().map(p => (p === 'Colony' ? 'the Colony' : p));

  /* ---------- the page about every change ---------- */
  const PROVINCES = { 1922: 'the Nigeria Handbook of 1922', 1926: 'the government’s reports for 1926 and 1932', 1934: 'the government’s report for 1932 and the split of Zaria in 1934', 1947: 'the government’s reports for 1932 and 1946', 1960: 'the official map of 1965. The years in which some of them were divided still have to be checked', 1965: 'the official map of 1965. The years in which some of them were divided still have to be checked' };
  N.pages.borders = N.pages.b = function (el, arg) {
    const st = N.state.borders = N.state.borders || { y: FIRST };
    if (/^\d{4}$/.test(arg)) st.y = Math.max(FIRST, Math.min(thisYear, +arg));
    el.innerHTML = '<div class="wrap page"><h1>How the map was made</h1><p class="wait">Opening the map.</p></div>';
    let off = null, gone = false;
    N.borders().then(B => { if (!gone) off = page(el, B, st, arg); }).catch(function (e) { console.error(e); if (!gone) el.innerHTML = '<div class="wrap page"><h1>How the map was made</h1><p>The map did not load. Check the connection and open the page again.</p></div>'; });
    return () => { gone = true; if (off) off(); };
  };
  function page(el, B, st, arg) {
    const kids = N.kids(), towns = [];
    B.cells.forEach((c, i) => c.l.forEach(l => towns.push({ n: l[0], i, x: l[1], y: l[2], s: c.s, go: c.s + '.' + N.slug(l[0]), t: l[0] + ', ' + (c.s === 'fct' ? 'Abuja' : N.places[c.s].n) })));
    if (/\./.test(arg)) { const t = towns.find(x => x.go === arg); if (t) st.place = { i: t.i, pin: [t.x, t.y], n: t.t, lga: true }; }
    el.innerHTML = '<div class="wrap page borders"><div class="b-left"><div class="b-map"><div class="b-sea"><p class="b-year"><b class="num"></b> <span></span></p><div class="map">' + sheet(B, 'Map', feel(B)) + '</div></div><p class="b-spot small"></p>' + slider(B, 'by', st.y) +
      '<div class="b-go"><button type="button" class="btn lite"></button><button type="button" class="btn"></button></div></div><div class="b-key">' + ruled() + '<div></div></div></div>' +
      '<div class="b-right"><div class="b-head"><h1>How the map was made</h1><p>' + (kids ? 'Move the slider and watch Nigeria grow from two big halves to 36 states.' : 'Move the slider from 1914 to today to see how the provinces, regions and states were formed.') + '</p></div><div class="b-tell"></div><div class="b-parts"></div></div></div>' +
      '<div class="wrap page b-more"><div class="two" id="follow"><section><h2>Follow your own place</h2><p>' + (kids ? 'Type the name of your local government area. You will see what it was part of long ago.' : 'Choose one of the 774 local government areas and see what it has been part of since 1914.') + '</p><label for="lga">Local government area</label><input id="lga" class="b-find" list="lgas" placeholder="Such as ' + (kids ? 'Ikeja' : 'Lokoja') + '" autocomplete="off"><datalist id="lgas">' + towns.slice().sort((a, b) => (a.t < b.t ? -1 : 1)).map(t => '<option value="' + esc(t.t) + '">').join('') + '</datalist></section><section class="b-place"></section></div>' +
      '<h2 style="margin-top:44px">Every change since 1914</h2><p>' + (kids ? 'Press a year to see its map.' : 'Every state on today’s map was made by a military government. Elected leaders made only one new part, the Mid-West, in 1963.') + '</p><table class="tbl b-all"><thead><tr><th>Date</th><th>What happened</th><th>The parts of Nigeria after it</th></tr></thead><tbody>' + B.steps.map(s => '<tr><td class="in"><button type="button" class="b-to" data-y="' + s.y + '">' + N.fmt(s.d) + '</button></td><td><i class="b-dot ' + s.r.toLowerCase() + '" title="' + N.kindName[s.r] + '"></i>' + esc(s.t) + '</td><td>' + esc(B.count(B.on(s.d.length < 10 ? s.d + (s.d.length < 5 ? '-12-31' : '-31') : s.d), s.d)) + '</td></tr>').join('') + '</tbody></table>' +
      '<p class="small soft" style="margin-top:18px">Old borders are drawn along the edges of today’s local government areas, so very small changes may not show. The shapes of the areas come from the Geospatial Lab of the International Institute of Tropical Agriculture (2003), after the Administrative Map of Nigeria of Federal Surveys (2000). <a href="#about">More about the sources</a>.</p></div>';
    const $ = s => N.$(s, el), box = $('.b-map .map'), range = $('#by'), svg = N.$('svg', box), shed = $('.shed');
    const link = (u, day) => { const n = esc(N.unitName(u, day)); return N.places[u] ? '<a href="#s-' + u + '">' + n + '</a>' : n; };

    function map() {
      const m = draw(B, svg, st.y, st);
      if (m.fresh) $('.b-key > div').innerHTML = signs(B, svg, st.y, m, st.today) + '<p><button type="button" class="btn lite b-now" aria-pressed="' + !!st.today + '">Show today’s borders</button></p>' + (m.S.p ? '<p class="small soft">Provinces from ' + PROVINCES[m.S.from] + '.</p>' : '');
      return m.S;
    }
    /** what became of what: for each part that lost land or its name, where its land went */
    function moves(W, S, of, before, after) {
      const n = {}, all = {}, made = {}, name = of === 'u' ? N.unitName : p => (p === 'Colony' ? 'the Colony' : provName(p)), out = [];
      B.cells.forEach(function (c, i) {
        const a = W[of][i], b = S[of][i];
        if (!a || !b || !B.home(i) || a === 'cameroon') return;
        all[a] = (all[a] || 0) + c.a; made[b] = (made[b] || 0) + c.a; (n[a] = n[a] || {})[b] = (n[a][b] || 0) + c.a;
      });
      const put = (u, d) => (of === 'u' ? link(u, d) : esc(name(u, d)));
      const note = function (a, u) {
        const t = u === a ? (made[a] > all[a] * 1.05 ? 'larger' : made[a] < all[a] * 0.995 ? 'smaller' : name(a, before) !== name(a, after) ? 'new name' : '') : of === 'u' && !abroad(u) && !abroad(a) && B.like(W, S, u) === a ? 'new name' : '';
        return t && ' <span class="soft">(' + t + ')</span>';
      };
      Object.keys(n).forEach(function (a) {
        const to = Object.keys(n[a]).sort((x, y) => (y === a) - (x === a) || n[a][y] - n[a][x]);
        if (to.length === 1 && to[0] === a && name(a, before) === name(a, after)) return;
        const big = to.filter(u => n[a][u] >= all[a] * 0.09 || n[a][u] > made[u] / 2), few = to.filter(u => !big.includes(u));
        out.push([all[a], '<tr><td>' + put(a, before) + '</td><td>' + big.map(u => put(u, after) + note(a, u)).join(', ') + (few.length ? '<br><span class="soft">and a small part to</span> ' + few.map(u => put(u, after)).join(', ') : '') + '</td></tr>']);
      });
      return out.sort((x, y) => y[0] - x[0]).map(x => x[1]).join('');
    }
    function tell(S) {
      const y = st.y, day = dayOf(y), W = y > FIRST ? B.on(dayOf(y - 1)) : S, before = dayOf(y - 1), here = B.steps.filter(s => s.y === y), past = B.steps.filter(s => s.y < y).pop(), base = B.steps.filter(s => s.y <= y && B.moved(s)).pop();
      let rows = y > FIRST ? moves(W, S, 'u', before, day) : '';
      if (S.p && W.p && here.length && y !== 1960) rows += moves(W, S, 'p', before, day);
      $('.b-tell').innerHTML = (here.length ? '' : '<p class="b-still">' + (rows ? 'Only a name changed in ' + y + '.' : 'Nothing changed on this map in ' + y + '. It is still the map of ' + base.y + '.') + '</p>') +
        (here.length ? here : [past]).map(s => '<section' + (here.length ? '' : ' class="old"') + '><p class="b-date num">' + (here.length ? '' : 'The last entry: ') + N.fmt(s.d) + '</p><h2>' + esc(s.t) + '</h2>' + (kids ? '<p>' + esc(s.k) + '</p>' : N.paras(s.s) + '<p class="small soft">' + (s.u.length > 1 ? 'Sources: ' : 'Source: ') + s.u.map(u => '<a href="' + esc(u[1]) + '">' + esc(u[0]) + '</a>').join('; ') + '</p>') + (s.y === 1967 ? '<p><a href="#h-war">' + (kids ? 'See the war on a map' : 'See the war that followed on a map, month by month') + '</a></p>' : '') + '</section>').join('') +
        (rows ? '<table class="tbl b-was"><thead><tr><th>Before</th><th>After</th></tr></thead><tbody>' + rows + '</tbody></table>' : '');
      $('.b-parts').innerHTML = '<h2>The parts of Nigeria in ' + y + '</h2><ul class="chips">' + partsOf(S, day).map(u => '<li>' + (N.places[u] ? '<a href="#s-' + u + '">' : '<span>') + '<i class="r-' + B.region(S, u) + '"></i>' + esc(N.unitName(u, day)) + (N.places[u] ? '</a>' : '</span>') + '</li>').join('') + '</ul>' +
        under(y) + (S.p ? '<p style="margin-top:14px"><b>Provinces:</b> ' + provsOf(S).join(', ') + '.</p>' : '');
    }
    /** the line under the map: what the chosen place was part of in this year */
    function spotLine(S) {
      const p = st.place, day = dayOf(st.y);
      if (!p) { $('.b-spot').innerHTML = kids ? 'Press a place to see what it was part of.' : 'Press a place to follow it through the years.'; return; }
      const u = S.u[p.i], pr = S.p && S.p[p.i];
      $('.b-spot').innerHTML = '<b>' + esc(p.n) + '</b> in ' + st.y + ': ' + (pr && u !== 'kamerun' ? (pr === 'Colony' ? '' : esc(provName(pr)) + ', ') : '') + esc(N.unitName(u, day)) + '. <a href="#follow">Its whole story</a>';
    }
    function place() {
      const p = st.place;
      if (!p) { $('.b-place').innerHTML = '<p class="soft">' + (kids ? 'You can also press any place on the map.' : 'A place that you choose here or on the map gets a table of its own.') + '</p>'; return; }
      const c = B.cells[p.i], names = c.l.map(l => l[0]), more = names.length - 14;
      $('.b-place').innerHTML = '<h3 tabindex="-1">' + esc(p.n) + '</h3><table class="tbl"><thead><tr><th>From</th><th>It was part of</th></tr></thead><tbody>' + story(B, p.i).map(r => '<tr><td class="in"><button type="button" class="b-to" data-y="' + r.d.slice(0, 4) + '">' + r.d.slice(0, 4) + '</button></td><td>' + (N.places[r.u] ? '<a href="#s-' + r.u + '">' + esc(r.text) + '</a>' : esc(r.text)) + (r.prov ? ', <span class="soft">' + esc(r.prov) + '</span>' : '') + '</td></tr>').join('') + '</tbody></table>' +
        (names.length ? '<p class="small soft">' + (names.length > 1 ? 'These local government areas have always moved together: ' + esc(names.slice(0, 14).join(', ')) + (more > 0 ? ' and ' + more + ' more' : '') + '.' : 'This piece of land is the local government area of ' + esc(names[0]) + '.') + '</p>' : '') + '<p><button type="button" class="btn lite b-drop">Stop following</button></p>';
    }
    function show() {
      const y = st.y, S = map(), years = [...new Set(B.steps.map(s => s.y))], back = years.filter(v => v < y).pop(), on = years.find(v => v > y), b = N.$$('.b-go button', el);
      if (+range.value !== y) range.value = y;
      const news = B.steps.filter(s => s.y === y).map(s => s.t);
      range.setAttribute('aria-valuetext', y + ', ' + (news.length ? N.list(news) + '. ' : 'no change. ') + B.count(S, dayOf(y)));
      $('.b-year b').textContent = y; $('.b-year span').textContent = B.count(S, dayOf(y), true);
      [[b[0], back, 'Back to '], [b[1], on, 'On to ']].forEach(x => { x[0].disabled = !x[1]; x[0].textContent = x[1] ? x[2] + x[1] : x[2] === 'On to ' ? 'This is today' : 'The first map'; x[0].dataset.y = x[1] || ''; });
      N.$$('.marks i', el).forEach(i => i.classList.toggle('on', +i.dataset.v === y));
      tell(S); spotLine(S);
    }
    const go = function (y, look) { st.y = Math.max(FIRST, Math.min(thisYear, y)); show(); keep(); if (look && box.getBoundingClientRect().top < 0) $('.b-map').scrollIntoView({ block: 'start' }); };
    const keep = () => N.moved('b-' + st.y);
    range.addEventListener('input', () => { st.y = +range.value; show(); });
    range.addEventListener('change', keep);
    const choose = function (i, pin, n, lga) { st.place = i == null ? null : { i, pin, n, lga }; map(); spotLine(B.on(dayOf(st.y))); place(); };
    el.addEventListener('click', act);
    function act(e) {
      const to = e.target.closest('[data-y]'), a = e.target.closest('a[href="#follow"]');
      if (a) { e.preventDefault(); $('#follow').scrollIntoView({ block: 'start' }); $('.b-place h3').focus({ preventScroll: true }); return; }
      if (to && to.dataset.y) { go(+to.dataset.y, !to.closest('.b-go')); return; }
      if (e.target.closest('.b-drop')) { $('#lga').value = ''; choose(null); return; }
      if (e.target.closest('.b-now')) { st.today = !st.today; map(); $('.b-now').focus(); return; }
      const p = e.target.closest('.feel path');
      if (p) { const i = +p.dataset.i, s = B.cells[i].s; if (st.place && st.place.i === i && !st.place.lga) choose(null); else choose(i, null, s === 'southern-cameroons' ? 'This land, now in Cameroon' : 'This land, now ' + (B.on(N.today).u[i] === 'cameroon' ? 'in Cameroon' : N.unitName(s)), false); }
    }
    /* the name of the place under the pointer */
    noteOn(el, box, function (at) {
      const p = at.closest('.feel path');
      if (!p) return '';
      const i = +p.dataset.i, day = dayOf(st.y), S = B.on(day), u = S.u[i], pr = S.p && S.p[i], t = B.on(N.today).u[i];
      return '<b>' + esc(pr && u !== 'kamerun' ? (pr === 'Colony' ? 'Lagos and its colony' : provName(pr)) : N.unitName(u, day)) + '</b>' + (pr && u !== 'kamerun' ? esc(N.unitName(u, day)) + '<br>' : '') + (N.unitName(t) === N.unitName(u, day) ? '' : 'Today ' + esc(N.unitName(t)));
    });
    const find = $('#lga');
    if (st.place && st.place.lga) find.value = st.place.n;
    const seek = function () { const t = towns.find(x => N.plain(x.t) === N.plain(find.value)) || (towns.filter(x => N.plain(x.n) === N.plain(find.value)).length === 1 && towns.find(x => N.plain(x.n) === N.plain(find.value))); if (t) { choose(t.i, [t.x, t.y], t.t, true); return true; } return false; };
    find.addEventListener('input', function () { const o = towns.some(x => x.t === find.value); if (o && seek()) $('.b-map').scrollIntoView({ block: 'start' }); });
    find.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (seek()) $('.b-map').scrollIntoView({ block: 'start' }); else { const same = towns.filter(x => N.plain(x.n) === N.plain(find.value)); N.say(same.length ? 'More than one area has this name: ' + N.list(same.map(x => x.t)) + '.' : 'No area with that name. Choose one from the list.'); } } });
    /* the size of the letters depends on the size of the map */
    const eye = 'ResizeObserver' in window ? new ResizeObserver(() => { map(); weave(shed); }) : null;
    weave(shed); show(); place();
    lettered(svg, map);
    if (eye) eye.observe(svg);
    return () => { if (eye) eye.disconnect(); el.removeEventListener('click', act); };
  }

  /* ---------- four small maps that show how the map grew; each leads to the big map in its year ---------- */
  const STOPS = [[1914, 'North, South and Lagos', 'North and South'], [1954, 'Three regions', 'Three regions'], [1967, 'Twelve states', 'Twelve states'], [1996, '36 states and Abuja', '36 states']];
  /** open(year) and close are the tags around each map; short, whether its words have little room */
  N.stops = (open, close, short) => '<ul class="four">' + STOPS.map(x => '<li>' + open(x[0]) + '<span class="map mini" data-map="' + x[0] + '" aria-hidden="true"></span><b class="num">' + x[0] + '</b><span>' + x[short ? 2 : 1] + '</span>' + close + '</li>').join('') + '</ul>';
  N.drawStops = box => N.borders().then(B => N.$$('[data-map]', box).forEach(function (d) { const day = d.dataset.map + '-12-31'; if (d.isConnected) N.mapOf(d, B, B.on(day), { day, zones: true }); }));

  /* ---------- the map of Nigeria on the page of the states, with its slider ---------- */
  N.statesMap = function (el, arg) {
    const $ = s => N.$(s, el), kids = N.kids(), st = { y: /^\d{4}$/.test(arg) ? Math.max(FIRST, Math.min(thisYear, +arg)) : thisYear };
    let eye = null, gone = false;
    N.borders().then(function (B) {
      if (gone) return;
      const box = $('.b-map'), years = [...new Set(B.steps.map(s => s.y))];
      box.innerHTML = '<div class="b-live"><div class="b-sea"><p class="b-year"><b class="num"></b> <span></span></p><div class="map">' + sheet(B, 'Map', '<path class="lit" transform="scale(.1)"/>') + '</div></div>' + slider(B, 'zy', st.y) + '</div>' + N.stops(y => '<button type="button" data-y="' + y + '">', '</button>', true);
      $('.b-key').innerHTML = ruled() + '<div></div>';
      const range = $('#zy'), svg = $('.b-live svg'), lit = N.$('.lit', svg), stops = N.$$('.four button', el), step = N.$$('.b-step button', el), parts = $('.b-parts');
      let S;
      /** the first two sentences of a change, or only the titles of two changes in one year; the whole text is on the page about every change */
      const first = (t, n) => (t.match(/.+?\.(?= [A-Z]|$)/g) || [t]).slice(0, n).join('');
      const warLink = '<a href="#h-war">' + (kids ? 'See the war on a map' : 'See the war on a map, month by month') + '</a>';
      const more = y => '<a href="#b-' + y + '">' + (kids ? 'Read more' : 'More about this change') + '</a>';
      const tell = (s, many, late) => '<section' + (late ? ' class="old"' : '') + '>' + (late || many ? '<p class="b-date num">' + (late ? 'The last one: ' : '') + N.fmt(s.d) + '</p>' : '') + '<h2>' + esc(s.t) + '</h2>' + (many ? '' : '<p>' + (kids ? esc(s.k) : N.rich(first(s.s[0], 2))) + ' ' + more(s.y) + '</p>') + (s.y === 1967 ? '<p>' + warLink + '</p>' : '') + '</section>';
      /** the parts of that year: states under their zones, with Abuja last, or regions with their provinces, from north to south */
      function list(y, day) {
        const place = u => (S.p ? 'nswdef'.indexOf(B.region(S, u)) : u === 'fct' ? 1 : 0), units = partsOf(S, day).sort((a, b) => place(a) - place(b)), made = new Set(N.$$('.rg.new', svg).map(p => p.dataset.u));
        if (!S.p) return '<h2>' + (kids ? 'The states' + (y < 1996 ? ' in ' + y : '') : y < 1996 ? 'The states in ' + y + ', by the zones of today' : 'The states by zone') + '</h2>' +
          N.zoneList(z => units.filter(u => B.zone(S, u) === z), u => (made.has(u) ? '<i class="' + B.tint(S, u) + ' new"></i>' : '') + esc(shortName(u, day)) + (made.has(u) ? '<span class="vh">, made this year</span>' : ''));
        return '<h2>The parts of Nigeria in ' + y + '</h2>' + units.map(function (u) {
          const n = esc(N.unitName(u, day)), p = u === 'lagos' ? [] : provsOf(S, u);
          return '<section class="zone"><h3><i class="' + B.tint(S, u) + (made.has(u) ? ' new' : '') + '"></i>' + (N.places[u] ? '<a href="#s-' + u + '" data-u="' + u + '">' + n + '</a>' : n) + '</h3>' + (p.length ? '<p>' + p.length + ' provinces: ' + esc(p.join(', ')) + '.</p>' : '') + '</section>';
        }).join('') + under(y);
      }
      function show() {
        const y = st.y, m = draw(B, svg, y, { zones: true }), here = B.steps.filter(s => s.y === y), back = years.filter(v => v < y).pop(), on = years.find(v => v > y);
        S = m.S; light('');
        if (m.fresh) $('.b-key > div').innerHTML = strokes(B, svg, y, m, S.p ? 'r-n' : 'z-nw');
        if (+range.value !== y) range.value = y;
        range.setAttribute('aria-valuetext', y + ', ' + (here.length ? N.list(here.map(s => s.t)) + '. ' : 'no change. ') + B.count(S, m.day));
        $('.b-year b').textContent = y; $('.b-year span').textContent = B.count(S, m.day, true);
        $('.b-step p').textContent = here.length > 1 ? 'Two changes in ' + y : here.length ? N.fmt(here[0].d) : 'No change in ' + y;
        [[step[0], back, 'Back to '], [step[1], on, 'On to ']].forEach(x => { x[0].disabled = !x[1]; x[0].textContent = x[1] ? x[2] + x[1] : x[2] === 'On to ' ? 'Today' : 'The start'; x[0].dataset.y = x[1] || ''; });
        $('.b-text').innerHTML = here.length > 1 ? here.map(s => tell(s, true)).join('') + '<p>' + more(y) + '</p>' : tell(here[0] || B.steps.filter(s => s.y < y).pop(), false, !here.length);
        parts.innerHTML = list(y, m.day) + (y < thisYear ? '<p class="b-then"><a href="#day" data-day="' + m.day + '">See who was in charge at the end of ' + y + '</a></p>' : '');
        const at = STOPS.filter(x => x[0] <= y).pop();
        stops.forEach(b => b.setAttribute('aria-pressed', +b.dataset.y === at[0]));
        N.$$('.marks i', box).forEach(i => i.classList.toggle('on', +i.dataset.v === y));
      }
      /** outlines a part on the map and marks its name in the list, whichever of the two the pointer is on */
      function light(u) {
        if (u && S.shapes[u]) lit.setAttribute('d', S.shapes[u]); else lit.removeAttribute('d');
        N.$$('[data-u]', parts).forEach(a => a.classList.toggle('on', a.dataset.u === u));
      }
      const keep = () => N.moved(st.y === thisYear ? 'states' : 'states-' + st.y), partAt = e => { const g = e.target.closest('.rg'); return g ? g.dataset.u : ''; };
      range.addEventListener('input', () => { st.y = +range.value; show(); });
      range.addEventListener('change', keep);
      el.firstChild.addEventListener('click', function (e) {
        const b = e.target.closest('[data-y]'), d = e.target.closest('[data-day]'), g = e.target.closest('.b-live .rg.go');
        if (d) N.state.day = { d: d.dataset.day };
        if (g) N.go('s-' + g.dataset.u);
        if (!b || !b.dataset.y) return;
        st.y = +b.dataset.y; show(); keep();
        if (!b.closest('.b-step') && box.getBoundingClientRect().top < N.$('.hdr').offsetHeight) box.scrollIntoView({ block: 'start' });
      });
      svg.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') light(partAt(e)); });
      svg.addEventListener('pointerleave', () => light(''));
      ['pointerover', 'focusin'].forEach(k => parts.addEventListener(k, e => { const a = e.pointerType !== 'touch' && e.target.closest('[data-u]'); light(a ? a.dataset.u : ''); }));
      ['pointerleave', 'focusout'].forEach(k => parts.addEventListener(k, () => light('')));
      noteOn(el, svg, function (at) {
        const g = at.closest('.rg'), z = g && !S.p && !abroad(g.dataset.u) && N.zones.find(x => x[0] === B.zone(S, g.dataset.u));
        return g ? '<b>' + esc(N.unitName(g.dataset.u, dayOf(st.y))) + '</b>' + (z ? z[1] : '') : '';
      });
      weave(box); show(); lettered(svg, show); N.drawStops(box);
      if ('ResizeObserver' in window) { eye = new ResizeObserver(() => { show(); weave(box); }); eye.observe(svg); }
    }).catch(function (e) { console.error(e); if (!gone) $('.b-map').innerHTML = '<p>The map did not load. Check the connection and open the page again.</p>'; });
    return () => { gone = true; if (eye) eye.disconnect(); };
  };

  /* ---------- the small slider on the page of a state or of a former part ---------- */
  N.smallBorders = function (box, id) {
    const memo = N.memo;
    return N.borders().then(function (B) {
      if (!box.isConnected) return;
      const p = N.places[id], land = B.land(id);
      if (!land.length) { box.remove(); return; }
      let y = memo.y || (p.state ? thisYear : Math.max(FIRST, N.year(p.b) - 1));
      box.innerHTML = '<p class="b-year"><b class="num"></b></p><div class="map mini">' + sheet(B, 'Map') + '</div>' + slider(B, 'sy', y) + '<p class="b-spot" aria-live="polite"></p>' + N.colours(['B', 'C', 'M'], 'Who ruled:').replace(' bars', '');
      const $ = s => N.$(s, box), range = $('#sy'), svg = $('svg');
      function show() {
        const day = dayOf(y), S = B.on(day), in_ = B.within(land, S).filter(x => x[1] > 0.045 || B.size(S.set[x[0]].filter(i => land.includes(i))) > B.size(S.set[x[0]]) / 2), name = x => { const n = N.unitName(x[0], day); return (/(Region|Provinces|Territory|Cameroons)$|^(Colony|Federal Territory) of/.test(n) ? 'the ' : '') + n; };
        N.$('.now', svg).innerHTML = paint(B, S, { day, k: svg.clientWidth / B.w, mark: land });
        $('.b-year b').textContent = y; range.setAttribute('aria-valuetext', y);
        const whole = in_.length === 1 && in_[0][0] === id, n = whole ? name(in_[0]) : '', are = (/(Provinces|Cameroons)$/.test(n) ? 'These are ' : 'This is ') + esc(n);
        const has = u => in_.some(x => x[0] === u), other = ['fct', 'cameroon'].filter(has), parts = in_.length > 6 ? N.list([in_.length - other.length + ' states'].concat(other.map(u => (u === 'fct' ? 'the Federal Capital Territory' : 'Cameroon')))) : '';
        $('.b-spot').innerHTML = (whole && y === thisYear ? are + ' today. Move the slider to see what its land was part of.' : whole ? are + ' in ' + y + '.' : parts ? 'In ' + y + ' this land was shared by ' + parts + '.' : 'In ' + y + ' this land was part of ' + N.list(in_.map(x => esc(name(x)))) + '.') + ' <a href="#states-' + y + '">See the whole map of ' + y + '</a>';
        svg.setAttribute('aria-label', 'Map of Nigeria in ' + y + ' with the land of ' + p.n + ' outlined');
      }
      range.addEventListener('input', () => { y = memo.y = +range.value; show(); });
      weave($('.shed')); show();
    }).catch(function (e) { console.error(e); box.innerHTML = '<p class="soft">The map did not load.</p>'; });
  };
})();
