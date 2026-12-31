/* The atlas (#atlas): one map of Nigeria that can show many things, with a legend, a panel to change it, and the facts of any place that is pressed.
   Lines, areas and figures: data/atlas.json; rain, warmth and heights as small grey pictures: data/atlas-grid.json; photos/atlas-*.webp: day, night, relief, shadows.
   All made by work/atlas/. The words of each map stand in js/mapwords.js. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const state = i => (i === 'fct' ? 'Abuja (FCT)' : N.places[i].n), km = 1.319;   // one unit of the map in kilometres
  /* ---------- the maps: id, name, group, small picture of its colours, what lies on it at first ---------- */
  const MAPS = N.atlasMaps = [
    ['all', 'Everything', 'The country', ['#cfe3b4', '#f0dfa0', '#d9b27c', '#8fbcd8'], 'borders names caps towns rivers roads rail air parks land abroad'],
    ['political', 'States', 'The country', ['#7ccbcb', '#fae17c', '#f8b48c', '#c9c3f3'], 'borders names caps abroad'],
    ['physical', 'Land and rivers', 'The country', ['#8abc92', '#e9e5a8', '#cd985e', '#96685a'], 'rivers land abroad'],
    ['day', 'From space by day', 'From space', ['#d9b486', '#a97f55', '#3f6b4a', '#0e2d4a'], 'borders caps abroad'],
    ['night', 'From space by night', 'From space', ['#0c1430', '#14204a', '#c98a3c', '#ffe9b8'], 'borders caps abroad'],
    ['rain', 'Rain', 'Weather', ['#f4e6bd', '#a9d8b0', '#46a6b8', '#1b4f91'], 'borders caps abroad'],
    ['temp', 'Temperature', 'Weather', ['#5fa8c9', '#f7e08a', '#f09a4c', '#c0392f'], 'borders caps abroad'],
    ['climate', 'Climate', 'Weather', ['#ef8a62', '#f5c26b', '#9fd0ea', '#3f83c5'], 'borders caps abroad'],
    ['nature', 'Ecoregions', 'Nature', ['#ecd08f', '#d9c25f', '#a9bf4f', '#2e7d3b'], 'borders caps parks abroad'],
    ['rocks', 'Rocks and tremors', 'Nature', ['#eab3bf', '#a9cf8c', '#f5cf74', '#7b3f98'], 'borders caps shake shade abroad'],
    ['women', 'Figures for each state', 'The people', ['#dcebc0', '#a5d09a', '#3f9468', '#0b5638'], 'borders names abroad'],
    ['languages', 'Languages', 'The people', ['#8cc8ee', '#fbe06b', '#6fbf83', '#f08a86'], 'caps rivers abroad'],
    ['own', 'Your own map', 'Yours', ['#fff', '#e7efe9', '#008751', '#ffd866'], 'borders names abroad']
  ];
  const byMap = {}; MAPS.forEach(m => { byMap[m[0]] = m; });
  /* figures for each state: id, key in the data, name, name for Kids, unit, where the classes end, from pale to strong (bad 1: a high number is bad) */
  const GOOD = ['#f1f6dc', '#c6e0a6', '#86c08c', '#3f9468', '#0b5638'], BAD = ['#fdeed8', '#f9c99b', '#ee9468', '#cf5643', '#8a1f33'], MANY = ['#eaf2f7', '#bcd9e8', '#7fb4d2', '#3f7fb0', '#17467a'];
  const FIG = N.atlasFigures = [
    ['women', 'women', 'Women who can read, 2023-24', 'Women who can read', '%', [20, 40, 60, 80], GOOD],
    ['women-2021', 'mw', 'Women who can read, other survey, 2021', 'Women who can read, counted in 2021', '%', [20, 40, 60, 80], GOOD],
    ['men-2021', 'mm', 'Men who can read, 2021', 'Men who can read, counted in 2021', '%', [20, 40, 60, 80], GOOD],
    ['light', 'light', 'Homes with electricity, 2023-24', 'Homes with electric light', '%', [20, 40, 60, 80], GOOD],
    ['water', 'water', 'People with safe drinking water, 2023-24', 'People with clean water', '%', [40, 55, 70, 85], GOOD],
    ['poor', 'poor', 'People in poverty of many kinds, 2021', 'Poor people', '%', [10, 20, 40, 60], BAD],
    ['children', 'u5', 'Deaths of children under five, for each 1,000 born', '', '', [40, 70, 100, 130], BAD],
    ['stunted', 'stunt', 'Children too short for their age, 2023-24', 'Children who do not grow well', '%', [20, 30, 40, 50], BAD],
    ['births', 'kids', 'Children born to a woman, 2023-24', 'Children in a family', '', [3.5, 4.5, 5.5, 6.5], MANY],
    ['people', 'pop', 'People, estimate for 2022', 'How many people live there', '', [4e6, 5e6, 7e6, 1e7], MANY],
    ['crowded', 'dens', 'People for each square kilometre, 2022', 'How crowded it is', '', [150, 300, 600, 1000], MANY]
  ];
  const fig = i => FIG.find(f => f[0] === i);
  const ZONE = { nw: '#7ccbcb', ne: '#b4e6d3', nc: '#bcc47a', sw: '#fae17c', se: '#f8b48c', ss: '#c9c3f3' };
  const RAIN = { y: [400, 600, 800, 1000, 1250, 1500, 2000, 2500, 3000], m: [5, 25, 50, 100, 150, 200, 300, 400, 600], c: ['#f4e6bd', '#dfe3b0', '#bfdfae', '#94d0ae', '#66bdb6', '#46a2b8', '#3283b0', '#2866a3', '#214a8c', '#1c2f6b'] };
  const TEMP = { b: [18, 20, 22, 24, 26, 28, 30, 32, 34], c: ['#2f7fae', '#62abc8', '#9bcfd0', '#cfe6bd', '#f8eaa0', '#f8cd74', '#f3a653', '#e67a40', '#cf4b36', '#9c2130'] };
  const LOOK = {
    nature: { sahel: ['#ecd08f', 'Sahel acacia savanna'], sudan: ['#d9c25f', 'West Sudanian savanna'], guinea: ['#a9bf4f', 'Guinean forest-savanna'], lowland: ['#2e7d3b', 'Nigerian lowland forests'], crossniger: ['#7cbb6e', 'Cross-Niger transition forests'], crossriver: ['#0f5a4a', 'Cross-Sanaga-Bioko coastal forests'], swamp: ['#4f9f9c', 'Niger Delta swamp forests'], mangrove: ['#8d62b4', 'Mangroves'], jos: ['#b9794a', 'Jos Plateau grassland'], highland: ['#7a4326', 'Highland forests at Cameroon'], chad: ['#79bfe0', 'Lake Chad flooded savanna'], mandara: ['#cf8069', 'Mandara Plateau woodland'] },
    climate: { BWh: ['#ef8a62', 'Hot desert'], BSh: ['#f5c26b', 'Hot and half dry (steppe)'], Aw: ['#9fd0ea', 'Savanna: a wet and a dry season'], Am: ['#3f83c5', 'Monsoon: very wet, short dry season'], Cwb: ['#4fae6d', 'Cool highlands'] },
    rocks: { old: ['#eab3bf', 'The oldest rocks', 'granite and gneiss, over 540 million years'], ring: ['#c2405a', 'Granites of the Jos kind', 'rose from below in the age of the dinosaurs'], chalk: ['#a9cf8c', 'Layers of the Cretaceous', '145 to 66 million years; coal, salt'], tert: ['#f5cf74', 'Layers of the Tertiary', '66 to 3 million years'], young: ['#fbf2bd', 'Young sand and mud', 'under 3 million years, still growing'], fire: ['#7b3f98', 'Lava of old volcanoes', 'Biu Plateau, Jos Plateau'] }
  };
  /* what can be laid over a map */
  const LAYERS = [['borders', 'Borders of the states'], ['names', 'Names of the states'], ['caps', 'State capitals'], ['towns', 'Other towns'], ['rivers', 'Rivers and lakes'], ['land', 'Mountains and plains'], ['roads', 'Roads'], ['rail', 'Railways'], ['air', 'Airports'], ['parks', 'National parks'], ['shake', 'Earth tremors'], ['shade', 'Shadows of the hills'], ['grid', 'Lines of latitude and longitude'], ['abroad', 'Neighbouring countries']];
  const PENS = ['#008751', '#ffd866', '#c23b4e', '#3f83c5', '#8d62b4', '#f09a4c'];
  const HI = { day: 1, physical: 1, all: 1 }, DARK = { day: 1, night: 1 }, MOST = 14;

  /* ---------- the grids: a grey picture is a table of numbers ---------- */
  let grids = null;
  const numbers = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, i.width, i.height).data, a = new Float32Array(i.width * i.height); for (let n = 0; n < a.length; n++) a[n] = d[n * 4]; ok({ a, w: i.width, h: i.height }); }; i.onerror = no; i.src = src; });
  const loadGrids = () => grids || (grids = N.extra('atlas-grid.json').then(G => Promise.all([numbers(G.rain), numbers(G.temp), numbers(G.high)]).then(function (v) {
    const n = G.w * G.h, rain = [], temp = [], year = new Float32Array(n);
    for (let m = 0; m < 12; m++) { const r = new Float32Array(n), t = new Float32Array(n); for (let i = 0; i < n; i++) { r[i] = Math.pow(v[0].a[m * n + i] / 8, 2); t[i] = v[1].a[m * n + i] / 8 + 8; year[i] += r[i]; } rain.push(r); temp.push(t); }
    return { w: G.w, h: G.h, s: G.s, rain, temp, year, high: v[2].a, hw: v[2].w, hs: G.hs };
  })).catch(e => { grids = null; throw e; }));
  const read = function (a, w, h, x, y) { x = Math.max(0, Math.min(w - 1.001, x)); y = Math.max(0, Math.min(h - 1.001, y)); const i = x | 0, j = y | 0, u = x - i, v = y - j, n = j * w + i; return (a[n] * (1 - u) + a[n + 1] * u) * (1 - v) + (a[n + w] * (1 - u) + a[n + w + 1] * u) * v; };
  const cls = (b, v) => { let i = 0; while (i < b.length && v >= b[i]) i++; return i; };
  /** a picture of a grid in the colours of its classes, p pixels for one unit */
  function paintGrid(G, F, a, b, c, p) {
    const W = Math.round(F[2] * p), H = Math.round(F[3] * p), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), im = x.createImageData(W, H), px = new Uint32Array(im.data.buffer), col = c.map(q => { const n = parseInt(q.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; });
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) px[j * W + i] = col[cls(b, read(a, G.w, G.h, (i + 0.5) / p / G.s - 0.5, (j + 0.5) / p / G.s - 0.5))];
    x.putImageData(im, 0, 0); return cv.toDataURL('image/png');
  }

  N.pages.atlas = function (el, arg) {
    const kids = N.kids(), memo = N.memo, fresh = !memo.seen, words = N.mapWords(kids); let alive = true, leave = () => 0;
    el.innerHTML = '<div class="wrap page at"><h1>Atlas of Nigeria</h1><p class="nat-lead">' + (kids ? 'One country, many maps. Choose a map. Then press any place to find out what it is like there.' : 'One country in thirteen maps, drawn for this encyclopedia from open data. Choose one, change what lies on it, or press any place to read what is known about that spot.') + '</p><div class="at-in"><p class="wait">Opening the atlas.</p></div></div>';
    Promise.all([N.extra('atlas.json'), N.extra('map.json'), N.extra('languages.json'), loadGrids(), N.borders().catch(() => 0)]).then(function (all) {
      if (!alive) return;
      const A = all[0], M = all[1], L = all[2], G = all[3], F = A.F, SID = {}, dot = 'scale(.1)';
      Object.keys(A.st).forEach(i => { SID[A.st[i].n] = i; A.st[i].dens = A.st[i].pop / A.st[i].area; });
      const shapes = M.states.map(s => ({ i: SID[s.n] || 'fct', d: s.d })), HUE = {}, FNAME = {}; N.langFam.forEach(x => { HUE[x[0]] = x[2]; FNAME[x[0]] = x[1]; });
      const f = memo.at = memo.at || { m: 'all', fig: 'women', mo: { rain: -1, temp: 0 }, set: {}, op: 1, size: 1, z: 1, x: F[0] + F[2] / 2, y: F[1] + F[3] / 2, spot: null, s: '', only: '' };
      const own = N.state.atlasOwn = N.state.atlasOwn || { t: '', pen: 0, say: PENS.map(() => ''), of: {} };
      /** #atlas-rain-7, #atlas-poor, #atlas-in-kano */
      const go = function (a) { const m = /^([a-z]+)-(\d+)$/.exec(a), k = m && f.mo[m[1]] != null ? m[1] : a; if (byMap[k]) f.m = k; else if (fig(k)) f.m = 'women'; else return false; if (fig(k)) f.fig = k; if (m && k === m[1]) f.mo[k] = Math.min(12, +m[2]) - 1; return true; };
      if (arg && fresh) go(arg);
      const box0 = m => '<button type="button" data-m="' + m[0] + '" aria-pressed="false"><i style="background:linear-gradient(90deg,' + m[3].map((c, i) => c + ' ' + i * 25 + '% ' + (i + 1) * 25 + '%').join(',') + ')"></i>' + (kids && words[m[0]].n || m[1]) + '</button>';
      const groups = [...new Set(MAPS.map(m => m[2]))];
      N.$('.at-in', el).innerHTML =
        '<label class="at-choose">Choose a map<select>' + groups.map(g => '<optgroup label="' + g + '">' + MAPS.filter(m => m[2] === g).map(m => '<option value="' + m[0] + '">' + (kids && words[m[0]].n || m[1]) + '</option>').join('') + '</optgroup>').join('') + '</select></label>' +
        '<div class="at-pick" role="group" aria-label="Choose a map">' + groups.map(g => '<div><b>' + g + '</b><span>' + MAPS.filter(m => m[2] === g).map(box0).join('') + '</span></div>').join('') + '</div>' +
        '<div class="lm-grid at-grid"><div class="at-map"><div class="at-head"><h2></h2><div class="at-tune"></div></div><div class="lm-box at-box" tabindex="0" role="application" aria-label="Map of Nigeria. Arrow keys move it, plus and minus zoom, Enter reads the place in the middle."><svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g class="at-g"></g><g class="at-t"></g></svg><div class="lm-ctl"><button type="button" class="btn" data-z="1.7" aria-label="Zoom in">+</button><button type="button" class="btn" data-z=".588" aria-label="Zoom out">&minus;</button><button type="button" class="btn" data-z="0">Whole map</button></div><p class="at-hint" role="status" hidden></p></div>' +
        '<form class="filters at-find" autocomplete="off"><label>Go to a place<input type="search" name="q" list="at-names" placeholder="A town, state or mountain" enterkeyhint="search"></label><datalist id="at-names"></datalist><button class="btn main">Go</button><button type="button" class="btn" data-do="measure" aria-pressed="false">Measure a distance</button><button type="button" class="btn" data-do="picture">Save as a picture</button></form></div>' +
        '<aside class="lm-key at-key"><div class="at-say" role="status"></div><section class="at-leg"></section><details class="at-more"' + (memo.more === false || (memo.more == null && innerWidth < 901) ? '' : ' open') + '><summary>' + (kids ? 'Change the map' : 'Customize the map') + '</summary><ul class="lm-sw">' + LAYERS.map(l => '<li><label><input type="checkbox" value="' + l[0] + '"><i class="at-i i-' + l[0] + '"></i><span>' + l[1] + '</span></label></li>').join('') + '</ul>' +
        '<label class="at-set">Strength of the colours<input type="range" name="op" min="20" max="100" step="5"></label><label class="at-set">Size of the names<select name="size"><option value=".85">Small</option><option value="1">Normal</option><option value="1.3">Large</option></select></label><button type="button" class="btn lite" data-do="reset">Back to how it was</button></details></aside></div><div class="at-text"></div>';
      const $ = s => N.$(s, el), box = $('.at-box'), svg = N.$('svg', box), g = N.$('.at-g', svg), text = N.$('.at-t', svg), say = $('.at-say'), leg = $('.at-leg'), tune = $('.at-tune'), form = $('.at-find'), hint = $('.at-hint'), tip = document.createElement('div');
      tip.className = 'b-tip'; tip.hidden = true; el.append(tip);
      const cover = 'M' + F[0] + ' ' + F[1] + 'h' + F[2] + 'v' + F[3] + 'h' + -F[2] + 'z' + M.outline;
      const layers = () => f.set[f.m] || (f.set[f.m] = byMap[f.m][4].split(' ')), has = l => layers().includes(l);

      /* ---- the part under the lines: a photo, a grid or areas in colour ---- */
      let W = 1, H = 1, k = 1, due = 0, fly = 0, goal = null, theme = '', late = 0, meas = null, hiOn = false;
      const img = (href, id, more) => '<image' + (id ? ' id="' + id + '"' : '') + ' x="' + F[0] + '" y="' + F[1] + '" width="' + F[2] + '" height="' + F[3] + '" preserveAspectRatio="none" href="' + href + '"' + (more || '') + '/>';
      const pic = n => N.photo({ i: 'atlas-' + n }, true) || N.photo({ i: 'atlas-' + n.replace('-hi', '') }, true);
      const now = () => (f.m === 'women' ? fig(f.fig) : null), isGrid = () => f.m === 'rain' || f.m === 'temp';
      const gridOf = () => { const m = f.mo[f.m]; return f.m === 'rain' ? (m < 0 ? [G.year, RAIN.y, RAIN.c] : [G.rain[m], RAIN.m, RAIN.c]) : [G.temp[m], TEMP.b, TEMP.c]; };
      const areas = (list, key, look) => '<g transform="' + dot + '">' + list.map(a => '<path class="ar" data-c="' + a[0] + '" fill="' + look[a[0]][0] + '" fill-rule="evenodd" d="' + a[1] + '"/>').join('') + '</g>';
      function under() {
        if (f.m === 'all') return '<g opacity=".72">' + img(pic('relief'), 'at-photo') + '</g>';
        if (f.m === 'physical') return img(pic('relief'), 'at-photo');
        if (f.m === 'day' || f.m === 'night') return img(pic(f.m), 'at-photo');
        if (isGrid()) { const q = gridOf(); return img(paintGrid(G, F, q[0], q[1], q[2], 1), 'at-field'); }
        if (f.m === 'nature') return areas(A.eco, 'eco', LOOK.nature);
        if (f.m === 'climate') return areas(A.clim.filter(a => LOOK.climate[a[0]]), 'clim', LOOK.climate);
        if (f.m === 'rocks') return areas(A.geo, 'geo', LOOK.rocks);
        if (f.m === 'languages') return '<g transform="' + dot + '"><path fill="#ece7d8" d="' + L.blank + '"/>' + L.a.map(a => '<path class="ar lg" data-c="' + a.f + '" fill="' + HUE[a.f] + '" d="' + a.d + '"/>').join('') + '</g>';
        const q = now();
        return '<g>' + shapes.map(function (s) { const c = q ? cls(q[5], A.st[s.i][q[1]]) : f.m === 'political' ? N.zones.find(z => z[1] === N.places[s.i].z)[0] : own.of[s.i]; return '<path class="ar" data-c="' + (c == null ? '' : c) + '" data-s="' + s.i + '" fill="' + (q ? q[6][c] : f.m === 'political' ? ZONE[c] : c == null ? '#fbfaf5' : PENS[c]) + '" d="' + s.d + '"/>'; }).join('') + '</g>';
      }
      function build() {
        const dark = DARK[f.m], photo = dark || f.m === 'physical' || f.m === 'all'; hiOn = false;
        svg.classList.toggle('at-dark', !!dark); svg.classList.toggle('at-clear', f.m === 'physical'); box.style.background = f.m === 'night' ? '#050a18' : f.m === 'day' ? '#0e2d4a' : '';
        g.innerHTML = '<g class="at-base" style="opacity:' + f.op + '">' + under() + '</g>' +
          '<g data-l="shade" style="mix-blend-mode:multiply">' + img(pic('shade'), '', ' opacity=".75"') + '</g>' +
          (photo ? '' : '<g><path class="far" fill-rule="evenodd" style="opacity:' + (isGrid() ? 0.7 : 1) + '" d="' + cover + '"/><g transform="' + dot + '"><path class="sea" d="' + A.sea + '"/></g></g>') +
          '<g class="at-hide"><path fill-rule="evenodd" d="' + cover + '"/></g>' +
          '<g data-l="abroad"><g transform="' + dot + '"><path class="ab" d="' + A.abroad + '"/>' + (photo && f.m !== 'all' ? '' : '<path class="riv thin" d="' + A.rivfar + '"/>') + '</g></g>' +
          '<g data-l="rivers"><g transform="' + dot + '">' + A.rivers.map(r => '<path class="riv thin" d="' + r[1] + '"/>').join('') + '</g>' + M.rivers.map(r => '<path class="riv' + (r.r > 4 ? ' low' : '') + '" d="' + r.d + '"/>').join('') + '<g transform="' + dot + '"><path class="wat" d="' + A.water + '"/></g></g>' +
          '<g data-l="roads"><g transform="' + dot + '"><path class="road thin" d="' + A.roads[1] + '"/><path class="road" d="' + A.roads[0] + '"/></g></g><g data-l="rail"><g transform="' + dot + '"><path class="rail" d="' + A.rail + '"/><path class="rail ties" d="' + A.rail + '"/></g></g>' +
          '<g data-l="borders">' + M.states.map(s => '<path class="st" d="' + s.d + '"/>').join('') + '</g><path class="edge" d="' + M.outline + '"/><path class="st one" d=""/><g class="at-net"></g>';
        dim(); line();
      }
      const dim = () => N.$$('.ar', g).forEach(a => a.classList.toggle('dim', f.only !== '' && a.dataset.c !== f.only));
      const line = () => { const s = shapes.find(o => o.i === f.s); N.$('.st.one', g).setAttribute('d', s ? s.d : ''); };
      const redo = function () { const i = N.$('#at-field', g), q = gridOf(); if (i) i.setAttribute('href', paintGrid(G, F, q[0], q[1], q[2], 1)); clearTimeout(late); late = setTimeout(sharp, 260); };
      const sharp = function () { if (!alive || !isGrid()) return; const i = N.$('#at-field', g), q = gridOf(); if (i) i.setAttribute('href', paintGrid(G, F, q[0], q[1], q[2], 2)); };

      /* ---- names, in pixels of the screen ---- */
      const whole_ = N.$('[data-z="0"]', box), pen = document.createElement('canvas').getContext('2d'), wide = {}, face = getComputedStyle(box).fontFamily, width = s => wide[s] || (pen.font = '700 100px ' + face, wide[s] = pen.measureText(s).width / 100);
      const whole = () => Math.min(W / F[2], H / F[3]);
      const hold = function () { f.z = Math.max(1, Math.min(MOST, f.z)); k = whole() * f.z; const mx = Math.min(F[2] / 2, W / 2 / k), my = Math.min(F[3] / 2, H / 2 / k); f.x = Math.max(F[0] + mx, Math.min(F[0] + F[2] - mx, f.x)); f.y = Math.max(F[1] + my, Math.min(F[1] + F[3] - my, f.y)); box.style.touchAction = f.z > 1.02 ? 'none' : 'pan-y'; };
      const px = (x, y) => [(x - f.x) * k + W / 2, (y - f.y) * k + H / 2], back = (x, y) => [(x - W / 2) / k + f.x, (y - H / 2) / k + f.y];
      function draw() {
        due = 0; if (!alive) return; hold();
        g.setAttribute('transform', 'translate(' + (W / 2 - f.x * k).toFixed(2) + ' ' + (H / 2 - f.y * k).toFixed(2) + ') scale(' + k.toFixed(4) + ')');
        N.$$('[data-l]', g).forEach(x => { x.style.display = has(x.dataset.l) ? '' : 'none'; }); N.$('.at-hide', g).style.display = has('abroad') ? 'none' : '';
        svg.classList.toggle('farout', k < 0.75); whole_.hidden = f.z < 1.02;
        /* the sharp photo comes only when it would be seen */
        const ph = N.$('#at-photo', g); if (ph && !hiOn && HI[f.m] && k * Math.min(2, devicePixelRatio || 1) > 2.6) { hiOn = true; const n = pic((f.m === 'day' ? 'day' : 'relief') + '-hi'), i = new Image(), was = f.m; i.onload = () => { if (alive && was === f.m && N.$('#at-photo', g)) N.$('#at-photo', g).setAttribute('href', n); }; i.src = n; }
        const boxes = [], out = [], Z = f.size, phone = W < 560;
        const hit = b => boxes.some(o => b[0] < o[2] + 2 && b[2] > o[0] - 2 && b[1] < o[3] + 1 && b[3] > o[1] - 1), off = b => b[2] < 2 || b[0] > W - 2 || b[3] < 2 || b[1] > H - 2;
        const put = function (s, x, y, size, c, side, more) {
          size *= Z; const w = width(s) * size * (more || 1), h = size * 0.9, b = side === 1 ? [x, y - h / 2, x + w, y + h / 2] : side === -1 ? [x - w, y - h / 2, x, y + h / 2] : [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; if (off(b) || hit(b)) return false; boxes.push(b);
          out.push('<text class="' + c + '" x="' + x.toFixed(1) + '" y="' + (y + size * 0.35).toFixed(1) + '" style="font-size:' + size.toFixed(1) + 'px' + (side ? ';text-anchor:' + (side > 0 ? 'start' : 'end') : '') + '">' + esc(s) + '</text>'); return true;
        };
        const mark = (svgText, x, y, r) => { out.push(svgText); boxes.push([x - r, y - r, x + r, y + r]); };
        const place = (s, x, y, size, c, r) => put(s, x + r, y, size, c, 1) || put(s, x - r, y, size, c, -1) || put(s, x, y - r - size * 0.45, size, c) || put(s, x, y + r + size * 0.45, size, c);
        const each = (list, fn) => list.forEach(t => { const p = px(t[1], t[2]); if (p[0] > -6 && p[0] < W + 6 && p[1] > -6 && p[1] < H + 6) fn(t, p[0], p[1]); });
        if (f.spot) { const p = px(f.spot.x, f.spot.y); mark('<path class="pin" d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'l-9 -17a10.500 10.500 0 1 1 18 0z"/>', p[0], p[1] - 14, 13); }
        if (meas && meas.length) { const q = meas.map(m => px(m[0], m[1])); if (q[1]) out.push('<path class="ruler" d="M' + q[0].join(' ') + 'L' + q[1].join(' ') + '"/>'); q.forEach(p => out.push('<circle class="end" cx="' + p[0] + '" cy="' + p[1] + '" r="6"/>')); if (q[1]) put(Math.round(far(meas)) + ' km', (q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2 - 14, 17, 'me'); }
        /* marks first, so that no name covers them */
        const cap = has('caps') ? A.caps.filter(t => k > (phone ? 1.05 : 0.8) || t[3] < (k > 0.55 ? 2 : 1)) : [], town = has('towns') ? A.towns.filter(t => k > (t[3] === 1 ? 0.85 : 1.7)) : [];
        const capXY = [], townXY = [], airXY = [], parkXY = [], peakXY = [], shXY = [];
        each(cap, (t, x, y) => { mark(t[0] === 'Abuja' ? '<path class="cap" d="M' + x.toFixed(1) + ' ' + (y - 8).toFixed(1) + 'l2.300 5.100 5.600.6-4.200 3.700 1.200 5.500-4.900-2.800-4.900 2.800 1.200-5.500-4.200-3.700 5.600-.6z"/>' : '<rect class="cap" x="' + (x - 3.500).toFixed(1) + '" y="' + (y - 3.500).toFixed(1) + '" width="7" height="7"/>', x, y, t[0] === 'Abuja' ? 7 : 4); capXY.push([t, x, y]); });
        if (has('shake')) each(A.shake, (t, x, y) => { mark('<path class="quake" d="M' + (x - 9).toFixed(1) + ' ' + y.toFixed(1) + 'h4l2-6 4 12 2-6h5"/>', x, y, 7); shXY.push([t, x, y]); });
        each(town, (t, x, y) => { mark('<circle class="twn" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3"/>', x, y, 3); townXY.push([t, x, y]); });
        if (has('air')) each(A.air.filter(t => k > 1.15 || /LOS|ABV|KAN|PHC|ENU/.test(t[3])), (t, x, y) => { if (hit([x - 7, y - 7, x + 7, y + 7]) && (y -= 13, hit([x - 7, y - 7, x + 7, y + 7]))) return; mark('<path class="plane" d="M' + x.toFixed(1) + ' ' + (y - 8).toFixed(1) + 'c1 0 1.500 1 1.500 2.500v3l6 3.500v2l-6-2v3.500l2 1.500v1.500l-3.500-1-3.500 1v-1.500l2-1.500v-3.500l-6 2v-2l6-3.500v-3c0-1.500.5-2.500 1.500-2.500z"/>', x, y, 7); airXY.push([t, x, y]); });
        if (has('parks')) each(A.parks, (t, x, y) => { mark('<path class="park" d="M' + x.toFixed(1) + ' ' + (y - 9).toFixed(1) + 'l7 14h-14z"/>', x, y - 2, 7); parkXY.push([t, x, y]); });
        if (has('land')) each(A.peaks.filter((t, i) => !i || k > 1.4), (t, x, y) => { mark('<path class="peak" d="M' + x.toFixed(1) + ' ' + (y - 6).toFixed(1) + 'l6 10h-12z"/>', x, y - 1, 6); peakXY.push([t, x, y]); });
        capXY.filter(q => q[0][3] < 2).forEach(q => place(q[0][0], q[1], q[2], q[0][3] ? 13.5 : 15, 'tn', 8));
        if (has('names')) shapes.forEach(function (s) { const a = A.st[s.i], n = s.i === 'fct' ? 'FCT' : a.n, p = px(a.at[0], a.at[1]), room = a.at[2] * k, size = Math.min(23, room * 1.1, 5 * room / width(n) / 1.05); if (size * Z < 9.5 && k < 1.3 && f.m !== 'political' && has('caps')) return; if (n !== 'FCT' || k > 1.2 || !has('caps') || f.m === 'political') { const z = Math.max(phone ? 10 : 11, size); put(n, p[0], p[1], z, 'sn', 0, 1.06) || put(n, p[0], p[1] + z * 1.1, z, 'sn', 0, 1.06) || put(n, p[0], p[1] - z * 1.1, z, 'sn', 0, 1.06); } });
        shXY.forEach(q => place(q[0][0] + ', ' + q[0][3], q[1], q[2], 12.5, 'qn', 11));
        if (has('land')) A.land.filter(t => t[3] > 1 || k > 1.1).forEach(t => { const p = px(t[1], t[2]); put(t[0], p[0], p[1], t[3] === 3 ? Math.min(20, 11 + k * 3) : 13.5, 'ln' + (t[3] === 3 ? ' big' : '')); });
        peakXY.forEach(q => place(q[0][0], q[1], q[2], 12.5, 'pn', 8));
        capXY.filter(q => q[0][3] > 1).forEach(q => place(q[0][0], q[1], q[2], 12.5, 'tn', 7));
        parkXY.forEach(q => { if (k > (phone ? 1.1 : 0.85)) place(q[0][0], q[1], q[2], 12.5, 'pk', 10); });
        townXY.forEach(q => place(q[0][0], q[1], q[2], 12, 'dn', 6));
        if (has('rivers')) { A.rn.forEach(function (r) { if (r[4] && k < 1.05) return; const p = px(r[1], r[2]), s = (r[4] ? 12.5 : 15) * Z, w = width(r[0]) * s / 2, c = Math.abs(Math.cos(r[3] / 57.3)), n = Math.abs(Math.sin(r[3] / 57.3)), b = [p[0] - w * c - s * n / 2, p[1] - w * n - s * c / 2, p[0] + w * c + s * n / 2, p[1] + w * n + s * c / 2]; if (off(b) || hit(b)) return; boxes.push(b); out.push('<text class="rn" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + r[3] + ')" y="' + -4 + '" style="font-size:' + s.toFixed(1) + 'px">' + esc(r[0]) + '</text>'); }); A.waters.forEach(t => { if (k > (t[0] === 'Lake Chad' ? 0.6 : 1.5)) { const p = px(t[1], t[2]); put(t[0], p[0], p[1], 12.5, 'rn'); } }); }
        airXY.forEach(q => { if (k > 2.2) place(q[0][3], q[1], q[2], 11.5, 'an', 9); });
        if (has('abroad')) A.abn.forEach((t, i) => { const p = px(t[1], t[2]); if (p[0] < -30 || p[0] > W + 30) return; put(t[0], Math.max(width(t[0]) * 7 * Z, Math.min(W - width(t[0]) * 7 * Z, p[0])), p[1], i === 4 ? 15 : 13, i === 4 ? 'rn' : 'ab', 0, i === 4 ? 1 : 1.12); });
        if (has('grid')) net(out);
        text.innerHTML = out.join('');
      }
      const lonOf = x => A.geo0[0] + x / A.geo0[2], latOf = y => A.geo0[1] - y / A.geo0[3], xOf = l => (l - A.geo0[0]) * A.geo0[2], yOf = l => (A.geo0[1] - l) * A.geo0[3];
      function net(out) { const s = k > 3 ? 1 : 2; for (let l = 2; l < 17; l += s) { const x = px(xOf(l), 0)[0]; if (x > 12 && x < W - 12) out.push('<path class="deg" d="M' + x.toFixed(1) + ' 0V' + H + '"/><text class="dg" x="' + x.toFixed(1) + '" y="14">' + l + '° E</text>'); } for (let l = 2; l < 16; l += s) { const y = px(0, yOf(l))[1]; if (y > 24 && y < H - 8) out.push('<path class="deg" d="M0 ' + y.toFixed(1) + 'H' + W + '"/><text class="dg" style="text-anchor:start" x="5" y="' + (y - 4).toFixed(1) + '">' + l + '° N</text>'); } }
      const far = function (m) { const r = Math.PI / 180, a = latOf(m[0][1]) * r, b = latOf(m[1][1]) * r, d = (lonOf(m[1][0]) - lonOf(m[0][0])) * r, q = Math.pow(Math.sin((b - a) / 2), 2) + Math.cos(a) * Math.cos(b) * Math.pow(Math.sin(d / 2), 2); return 12742 * Math.asin(Math.sqrt(q)); };
      const ask = () => { if (!due) due = requestAnimationFrame(draw); };
      const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
      const size = function () { const w = box.clientWidth; if (!w) return; W = w; H = Math.round(w < 560 ? w * F[3] / F[2] : Math.min(w * F[3] / F[2], Math.max(480, innerHeight - 190))); svg.setAttribute('width', W); svg.setAttribute('height', H); box.style.height = H + 'px'; draw(); };
      function glide(z, x, y) { cancelAnimationFrame(fly); const from = [f.z, f.x, f.y], t0 = performance.now(), time = calm() ? 0 : 450; z = Math.max(1, Math.min(MOST, z)); goal = [z, x, y]; const step = function (t) { if (!alive) return; const u = time ? Math.min(1, (t - t0) / time) : 1, q = u * u * (3 - 2 * u); f.z = from[0] * Math.pow(z / from[0], q); f.x = from[1] + (x - from[1]) * q; f.y = from[2] + (y - from[2]) * q; draw(); if (u < 1) fly = requestAnimationFrame(step); else goal = null; }; step(t0 + (time ? 0 : 1)); }
      function zoomBy(m, e) { cancelAnimationFrame(fly); goal = null; if (!m) { f.s = ''; line(); glide(1, F[0] + F[2] / 2, F[1] + F[3] / 2); return; } const z = Math.max(1, Math.min(MOST, f.z * m)), r = box.getBoundingClientRect(), mx = e ? e.clientX - r.left - W / 2 : 0, my = e ? e.clientY - r.top - H / 2 : 0, k2 = whole() * z; f.x += mx / k - mx / k2; f.y += my / k - my / k2; f.z = z; tip.hidden = true; ask(); }

      /* ---- what is where ---- */
      const probe = document.createElement('canvas').getContext('2d'), P2 = {};
      const inside = (key, d, x, y) => probe.isPointInPath(P2[key] || (P2[key] = new Path2D(d)), x, y, 'evenodd');
      const at = {
        state: (x, y) => (shapes.find(s => inside('s' + s.i, s.d, x, y)) || {}).i, home: (x, y) => inside('ng', M.outline, x, y),
        of: (list, n, x, y) => (list.find((a, i) => inside(n + i, a[1], x * 10, y * 10)) || [])[0],
        lang: (x, y) => { for (let i = L.a.length - 1; i >= 0; i--) if (inside('l' + i, L.a[i].d, x * 10, y * 10)) return L.a[i]; return null; },
        rain: (m, x, y) => read(m < 0 ? G.year : G.rain[m], G.w, G.h, (x - F[0]) / G.s - 0.5, (y - F[1]) / G.s - 0.5), temp: (m, x, y) => read(G.temp[m], G.w, G.h, (x - F[0]) / G.s - 0.5, (y - F[1]) / G.s - 0.5),
        high: (x, y) => { const i = Math.round((x - F[0]) / G.hs - 0.5), j = Math.round((y - F[1]) / G.hs - 0.5); return G.high[j * G.hw + i] * 10; }
      };
      const mm = v => N.commas(v < 100 ? Math.round(v / 5) * 5 : v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50), figure = (q, v) => (q[1] === 'pop' ? (v / 1e6).toFixed(1) + ' million' : (q[1] === 'dens' ? N.commas(Math.round(v)) : v) + q[4]);
      /** the line at the pointer: the place and what this map says of it */
      function brief(x, y) {
        const s = at.state(x, y); if (!at.home(x, y) && !(DARK[f.m] || isGrid())) return ''; const q = now(), n = s ? state(s) : '', two = (a, b) => '<b>' + esc(a || 'Beyond the border') + '</b>' + (b || ''); if (!s && (q || /own|political/.test(f.m))) return '';
        if (q) return two(n, figure(q, A.st[s][q[1]])); if (f.m === 'rain') return two(n, 'about ' + mm(at.rain(f.mo.rain, x, y)) + ' mm'); if (f.m === 'temp') return two(n, at.temp(f.mo.temp, x, y).toFixed(0) + ' °C');
        if (f.m === 'nature') { const e = at.of(A.eco, 'e', x, y); return two(n, e && LOOK.nature[e][1]); } if (f.m === 'climate') { const e = at.of(A.clim, 'c', x, y); return two(n, e && LOOK.climate[e] && LOOK.climate[e][1]); } if (f.m === 'rocks') { const e = at.of(A.geo, 'g', x, y); return two(n, e && LOOK.rocks[e][1]); }
        if (f.m === 'languages') { const l = at.lang(x, y); return two(n, l && l.n); } if (f.m === 'physical' || f.m === 'all') return two(n, at.home(x, y) ? 'about ' + N.commas(at.high(x, y)) + ' m high' : ''); if (f.m === 'own') return two(n, own.of[s] != null ? esc(own.say[own.of[s]]) : ''); return two(n);
      }
      const bars = (v, top, cls_, unit, base) => '<svg viewBox="0 0 252 92" class="' + cls_ + '" role="img" aria-label="' + MON.map((m, i) => m + ' ' + Math.round(v[i]) + unit).join(', ') + '">' + v.map((q, i) => { const h = Math.max(1, (q - base) / (top - base) * 62); return '<rect x="' + (i * 21 + 2) + '" y="' + (76 - h).toFixed(1) + '" width="17" height="' + h.toFixed(1) + '" rx="2"><title>' + MON[i] + ': ' + Math.round(q) + unit + '</title></rect><text x="' + (i * 21 + 10.5) + '" y="89">' + MON[i][0] + '</text>' + (q === Math.max(...v) || q === Math.min(...v) && base ? '<text class="v" x="' + (i * 21 + 10.5) + '" y="' + (72 - h).toFixed(1) + '">' + Math.round(q) + '</text>' : ''); }).join('') + '</svg>';
      function tell() {
        const p = f.spot; if (!p) { say.innerHTML = f.m === 'own' ? '' : '<p class="soft">' + (kids ? 'Press a place on the map!' : 'Press any place to read its height, weather, soil and language.') + '</p>'; return; }
        const s = at.state(p.x, p.y), near = A.caps.concat(A.towns).map(t => [t[0], Math.hypot(t[1] - p.x, t[2] - p.y) * km]).sort((a, b) => a[1] - b[1])[0], r = MON.map((m, i) => at.rain(i, p.x, p.y)), t = MON.map((m, i) => at.temp(i, p.x, p.y)), eco = at.of(A.eco, 'e', p.x, p.y), cl = at.of(A.clim, 'c', p.x, p.y), ro = at.of(A.geo, 'g', p.x, p.y), lg = at.lang(p.x, p.y), shut = '<p><button type="button" class="btn lite" data-shut="1">Close</button></p>';
        if (!s) { say.innerHTML = '<h2>' + (at.home(p.x, p.y) ? 'On the water' : 'Beyond the border') + '</h2><p>' + (kids ? 'This place is not in Nigeria.' : 'The atlas tells only of places in Nigeria.') + '</p>' + shut; return; }
        const row = (a, b) => (b ? '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>' : ''), low = Math.floor(Math.min(...t) - 6);
        say.innerHTML = '<h2>' + esc(p.n || (near[1] < 9 ? near[0] : near[1] < 60 ? 'Near ' + near[0] : state(s))) + '</h2><p><a href="#s-' + s + '">' + (s === 'fct' ? 'Federal Capital Territory' : esc(N.places[s].n) + ' State') + '</a>' + (kids ? '' : ', ' + latOf(p.y).toFixed(1) + '° N, ' + lonOf(p.x).toFixed(1) + '° E') + '</p><dl class="sc-facts">' +
          row('Height', 'About ' + N.commas(at.high(p.x, p.y)) + ' m') + row(kids ? 'Rain' : 'Climate', LOOK.climate[cl] && (kids ? '' : LOOK.climate[cl][1])) + row('Nature', LOOK.nature[eco] && LOOK.nature[eco][1]) + row(kids ? '' : 'Rock below', !kids && LOOK.rocks[ro] ? LOOK.rocks[ro][1] : '') + row('Language', lg ? (lg.p.length === 1 ? '<a href="#languages-' + lg.p[0] + '">' + esc(lg.n) + '</a>' : esc(lg.n)) : '') + '</dl>' +
          '<h3>Rain, ' + mm(r.reduce((a, b) => a + b, 0)) + ' mm a year</h3>' + bars(r, Math.max(120, ...r), 'at-wet', ' mm', 0) + '<h3>Warmth, day and night together, in °C</h3>' + bars(t, Math.max(...t), 'at-hot', ' °C', low) + shut;
      }
      const setSpot = function (x, y, n, z) { f.spot = { x, y, n }; tell(); if (z) glide(z, x, y); else ask(); };
      function press(x, y) {
        if (meas) { if (meas.length === 2) meas = []; meas.push([x, y]); hint.textContent = meas.length === 1 ? 'Now press the other end.' : Math.round(far(meas)) + ' km in a straight line. Press again for a new one.'; ask(); return; }
        if (f.m === 'own') { const s = at.state(x, y); if (!s) return; if (own.of[s] === own.pen) delete own.of[s]; else own.of[s] = own.pen; const a = N.$('.ar[data-s="' + s + '"]', g); a.setAttribute('fill', own.of[s] == null ? '#fbfaf5' : PENS[own.of[s]]); N.say(state(s) + (own.of[s] == null ? ' is empty again' : ' is coloured')); return; }
        if (f.spot && Math.hypot(f.spot.x - x, f.spot.y - y) * k < 14) { f.spot = null; tell(); ask(); return; }
        setSpot(x, y);
      }

      /* ---- the legend: a list that is shown here and drawn again on a saved picture ---- */
      const range = (b, i, u) => (i === 0 ? 'under ' + N.commas(b[0]) + (u || '') : i === b.length ? N.commas(b[i - 1]) + (u || '') + ' and more' : N.commas(b[i - 1]) + ' to ' + N.commas(b[i]) + (u || ''));
      function model() {
        const q = now(), pc = (l, id) => { const a = l.find(z => z[0] === id); return a ? (a[2] < 1 ? 'under 1' : Math.round(a[2])) + '%' : ''; };
        if (q) return q[6].map((c, i) => ({ c, k: i, t: q[1] === 'pop' ? (i === 0 ? 'under 4 million' : i === 4 ? '10 million and more' : q[5][i - 1] / 1e6 + ' to ' + q[5][i] / 1e6 + ' million') : range(q[5], i, q[4]), n: shapes.filter(s => cls(q[5], A.st[s.i][q[1]]) === i).length + ' states' })).reverse();
        if (isGrid()) { const v = gridOf(); return v[2].map((c, i) => ({ c, t: range(v[1], i, f.m === 'rain' ? ' mm' : ' °C'), i })).filter(x => (f.m === 'temp' || f.mo.rain >= 0 ? used(v, x.i) : true)).reverse(); }
        if (f.m === 'political') return N.zones.map(z => ({ c: ZONE[z[0]], k: z[0], t: z[1], n: shapes.filter(s => N.places[s.i].z === z[1]).length + (z[0] === 'nc' ? ' with Abuja' : ' states') }));
        if (f.m === 'nature') return A.eco.filter(a => a[2] >= 0.1).sort((a, b) => b[2] - a[2]).map(a => ({ c: LOOK.nature[a[0]][0], k: a[0], t: LOOK.nature[a[0]][1], n: pc(A.eco, a[0]) }));
        if (f.m === 'climate') return Object.keys(LOOK.climate).map(i => ({ c: LOOK.climate[i][0], k: i, t: LOOK.climate[i][1], n: pc(A.clim, i) }));
        if (f.m === 'rocks') return A.geo.map(a => ({ c: LOOK.rocks[a[0]][0], k: a[0], t: LOOK.rocks[a[0]][1], s: kids ? '' : LOOK.rocks[a[0]][2], n: pc(A.geo, a[0]) }));
        if (f.m === 'languages') return N.langFam.filter(x => L.a.some(a => a.f === x[0])).map(x => ({ c: x[2], k: x[0], t: x[1] }));
        if (f.m === 'physical' || f.m === 'all') return [['#9c7156', '1,500 m and more'], ['#cd985e', '1,000 m'], ['#e2b875', '750 m'], ['#f0d592', '500 m'], ['#e9e5a8', '300 m'], ['#aace96', '100 m'], ['#8abc92', 'sea level']].map(x => ({ c: f.m === 'all' ? '#' + [1, 3, 5].map(i => Math.round(parseInt(x[0].slice(i, i + 2), 16) * 0.72 + parseInt('dfeaf0'.slice(i - 1, i + 1), 16) * 0.28).toString(16).padStart(2, '0')).join('') : x[0], t: x[1] }));
        if (f.m === 'night') return [['#fffbe8', 'Very bright: big cities and burning gas'], ['#ffd894', 'Bright: towns'], ['#96592a', 'Faint: villages and roads'], ['#111a30', 'No light that the satellite could see']].map(x => ({ c: x[0], t: x[1] }));
        if (f.m === 'day') return [['#e2bd8c', 'Dry land and bare fields'], ['#7a6440', 'Burnt or dark ground, dry woods'], ['#44694b', 'Trees and moist land'], ['#9fd8a8', 'Water full of mud'], ['#c8b7ac', 'Cities']].map(x => ({ c: x[0], t: x[1] }));
        return PENS.map((c, i) => ({ c, t: own.say[i], i })).filter(x => Object.values(own.of).includes(x.i));
      }
      /** the signs that lie on the map now, for the legend and for the saved picture: how to draw them on paper */
      const SIGN = { caps: ['sq', '#14211a'], towns: ['ring', '#14211a'], rivers: ['line', '#2f74b5', 3], roads: ['line', '#c0392b', 3], rail: ['line', '#2a2a2a', 6, [2, 4]], air: ['\u2708', '#4b2a7b'], parks: ['tri', '#0f6b35'], land: ['tri', '#6b3f1d'], shake: ['\u2307', '#b3123a'], borders: ['line', '#2b332e', 1.500], abroad: ['line', '#6f7d75', 1.500, [6, 4]] };
      const signs = () => LAYERS.filter(l => SIGN[l[0]] && has(l[0])).map(l => ({ s: l[0], t: { land: 'Mountain tops', abroad: 'Borders of other countries' }[l[0]] || l[1] }));
      const showSigns = () => { const b = $('.at-signs'); if (b) b.innerHTML = signs().map(x => '<li><span class="at-row"><i class="at-i i-' + x.s + '"></i><b>' + x.t + (x.s === 'caps' ? '<small>Abuja has a red star</small>' : '') + '</b></span></li>').join(''); };
      const used = function (v, i) { v[0].seen = v[0].seen || (function () { const s = new Set(); A.nodes = A.nodes || nodes(); A.nodes.forEach(n => s.add(cls(v[1], v[0][n]))); return s; })(); return v[0].seen.has(i); };
      const nodes = function () { const o = []; for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) if (at.home(F[0] + (i + 0.5) * G.s, F[1] + (j + 0.5) * G.s)) o.push(j * G.w + i); return o; };
      function legend() {
        if (f.m === 'own') {
          leg.innerHTML = '<h2>' + (kids ? 'Colour the map' : 'Your legend') + '</h2><p class="small soft">' + (kids ? 'Choose a colour. Then press a state. Write what the colour means.' : 'Choose a colour, press a state to fill it, and write what the colour means. Press again to empty it.') + '</p><label class="at-title">Name of your map<input type="text" name="title" maxlength="60" value="' + esc(own.t) + '" placeholder="Places I have been"></label><ul class="at-pens">' + PENS.map((c, i) => '<li><button type="button" data-pen="' + i + '" aria-pressed="' + (own.pen === i) + '" aria-label="Colour ' + (i + 1) + '" style="background:' + c + '"></button><input type="text" data-mean="' + i + '" maxlength="40" aria-label="What colour ' + (i + 1) + ' means" placeholder="What it means" value="' + esc(own.say[i]) + '"></li>').join('') + '</ul><label class="at-set">Or choose a state from the list<select name="fill"><option value="">State</option>' + N.world.states.map(s => '<option value="' + s.i + '">' + esc(state(s.i)) + '</option>').join('') + '</select></label><button type="button" class="btn lite" data-do="empty">Empty the map</button>'; return;
        }
        const v = model(), can = v.some(x => x.k != null);
        leg.innerHTML = '<h2>Legend</h2>' + (can ? '<p class="small soft">' + (kids ? 'Press a colour to see only that one.' : 'Press a line to see it alone.') + '</p>' : '') + '<ul>' + v.map(x => '<li>' + (x.k != null ? '<button type="button" data-f="' + x.k + '" aria-pressed="' + (f.only === String(x.k)) + '">' : '<span class="at-row">') + '<i style="background:' + x.c + '"></i><b>' + esc(x.t) + (x.s ? '<small>' + x.s + '</small>' : '') + '</b>' + (x.n ? '<span>' + x.n + '</span>' : '') + (x.k != null ? '</button>' : '</span>') + '</li>').join('') + '</ul><ul class="at-signs"></ul>' +
          (f.m === 'languages' ? '<p class="small"><a href="#languages">Open the full language map</a>, with every small language</p>' : ''); showSigns();
      }
      function tuner() {
        const q = now(), mo = f.mo[f.m];
        if (q) tune.innerHTML = '<label>Show<select name="fig">' + FIG.filter(x => !kids || x[3]).map(x => '<option value="' + x[0] + '"' + (x[0] === f.fig ? ' selected' : '') + '>' + (kids && x[3] || x[2]) + '</option>').join('') + '</select></label>';
        else if (isGrid()) tune.innerHTML = '<div class="at-quick">' + (f.m === 'rain' ? [[-1, 'Whole year'], [0, 'January'], [7, 'August']] : [[0, 'January'], [6, 'July'], [3, 'April']]).map(x => '<button type="button" class="btn lite" data-mo="' + x[0] + '" aria-pressed="' + (x[0] === mo) + '">' + x[1] + '</button>').join('') + '</div><label class="at-month"><span class="vh">Month</span><input type="range" name="mo" min="0" max="11" value="' + Math.max(0, mo) + '" aria-valuetext="' + (mo < 0 ? 'Whole year' : MON[mo]) + '"><span class="at-ticks" aria-hidden="true">' + MON.map(m => '<i>' + m[0] + '</i>').join('') + '</span></label>';
        else tune.innerHTML = '';
      }
      const titleOf = function () { const q = now(), w = words[f.m]; if (q) return kids && q[3] || q[2]; if (f.m === 'rain') return f.mo.rain < 0 ? 'Rain in a whole year' : 'Rain in ' + MON[f.mo.rain]; if (f.m === 'temp') return 'Temperature in ' + MON[f.mo.temp]; if (f.m === 'own') return own.t || 'Your own map'; return w.h; };
      function table() {
        const q = now(); if (!q) return ''; const v = shapes.map(s => [s.i, A.st[s.i][q[1]]]).sort((a, b) => b[1] - a[1]), top = v[0][1];
        return '<section class="at-rank"><h2>All states in order</h2><ol>' + v.map(x => '<li><a href="#s-' + x[0] + '">' + esc(state(x[0])) + '</a><span class="sc-lane"><i style="width:' + (x[1] / top * 100).toFixed(1) + '%;background:' + q[6][Math.max(1, cls(q[5], x[1]))] + '"></i></span><em class="num">' + figure(q, x[1]) + '</em></li>').join('') + '</ol></section>';
      }
      const plates = () => { const p = A.plates; return '<figure class="at-plates"><svg viewBox="0 0 ' + p.w + ' ' + p.h + '" role="img" aria-label="Map of Africa and the edges of its plate. Nigeria lies in the middle of the plate, far from every edge."><g transform="' + dot + '"><path class="l" d="' + p.land + '"/><path class="e" d="' + p.edge + '"/></g><circle cx="' + p.me[0] + '" cy="' + p.me[1] + '" r="6"/><text x="' + (p.me[0] + 10) + '" y="' + (p.me[1] - 6) + '">Nigeria</text></svg><figcaption>' + (kids ? 'The red lines are the edges of the big plates. Nigeria is far from all of them.' : 'The edges of the plates around Africa, in red. The nearest one runs under the Atlantic, nearly 2,000 km from Nigeria.') + '</figcaption></figure>'; };
      function prose() {
        const w = words[f.m], q = now(), more = q && words.fig[q[0]], src = (more && more.src || w.src || []).concat(w.base || []);
        $('.at-text').innerHTML = '<div class="nat-text at-words">' + (f.m === 'rocks' ? plates() : '') + (more ? more.p : w.p).map(p => '<section>' + (p[0] ? '<h2>' + p[0] + '</h2>' : '') + p.slice(1).map(t => '<p>' + N.rich(t) + '</p>').join('') + '</section>').join('') + '</div>' + table() +
          (kids ? '' : '<section class="at-src"><h2>Where this map comes from</h2><ul class="srcs">' + src.concat(words.always).map(x => '<li>' + (x[1] ? '<a href="' + x[1] + '">' + x[0] + '</a>' : x[0]) + (x[2] ? '. ' + x[2] : '') + '</li>').join('') + '</ul></section>');
      }
      /** everything that changes with the map */
      function show(first) {
        N.$$('[data-m]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === f.m)); $('.at-choose select').value = f.m; $('.at-head h2').textContent = titleOf(); if (!first) f.only = '';
        N.$$('.lm-sw input', el).forEach(i => { i.checked = has(i.value); }); build(); tuner(); legend(); tell(); prose(); if (isGrid()) { clearTimeout(late); late = setTimeout(sharp, 300); } if (!first) ask();
      }
      const address = () => { const a = f.m === 'women' ? f.fig : isGrid() && f.mo[f.m] >= 0 && !(f.m === 'temp' && !f.mo.temp) ? f.m + '-' + (f.mo[f.m] + 1) : f.m; N.moved('atlas' + (a === 'all' ? '' : '-' + a)); };
      const choose = m => { f.m = m; if (meas) measure(); if (m === 'own') f.spot = null; show(); address(); };

      /* ---- a picture to keep: the map as it stands, with its name, its legend and where it comes from ---- */
      const asData = src => (src.startsWith('data:') ? Promise.resolve(src) : fetch(src).then(r => r.blob()).then(b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); })));
      const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-opacity', 'stroke-linejoin', 'stroke-linecap', 'opacity', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'paint-order', 'vector-effect', 'letter-spacing', 'display', 'mix-blend-mode'];
      async function picture() {
        const c = svg.cloneNode(true), from = svg.querySelectorAll('*'), to = c.querySelectorAll('*'), S = Math.min(2.5, 2400 / W);
        from.forEach((e, i) => { const s = getComputedStyle(e); to[i].setAttribute('style', PROPS.map(p => p + ':' + s.getPropertyValue(p)).join(';')); });
        await Promise.all([...c.querySelectorAll('image')].map(i => (i.parentNode.style.display === 'none' ? (i.remove(), 0) : asData(i.getAttribute('href')).then(d => i.setAttribute('href', d)))));
        let font = ''; if (location.protocol !== 'file:') try { font = '@font-face{font-family:"At";font-weight:200 800;src:url(' + await asData('fonts/AtkinsonHyperlegibleNext.woff2') + ')}'; } catch (e) { /* the picture takes the letters of the device */ }
        c.setAttribute('viewBox', '0 0 ' + W + ' ' + H); c.setAttribute('width', W * S); c.setAttribute('height', H * S); c.insertAdjacentHTML('afterbegin', '<style>' + font + 'text{font-family:At,"Atkinson Hyperlegible Next",Arial,sans-serif}</style>');
        const im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); }); await new Promise(r => setTimeout(r, 120));
        const v = model().concat(signs()), pad = 28 * S, cols = W > 700 ? 3 : W > 480 ? 2 : 1, rows = Math.ceil(v.length / cols), top = 62 * S, foot = (rows * 26 + 58) * S, cv = document.createElement('canvas'), x = cv.getContext('2d'), F2 = '"Atkinson Hyperlegible Next", Arial, sans-serif'; cv.width = W * S; cv.height = H * S + top + foot;
        x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#10241a'; x.textBaseline = 'middle'; let z = 27; const T = titleOf(); do { x.font = '700 ' + z * S + 'px ' + F2; z--; } while (x.measureText(T).width > cv.width - pad * 1.4 && z > 12); x.fillText(T, pad * 0.7, top / 2); x.fillStyle = f.m === 'night' ? '#050a18' : '#dfeaf0'; x.fillRect(0, top, cv.width, H * S); x.drawImage(im, 0, top, W * S, H * S);
        v.forEach(function (l, i) { const a = pad * 0.7 + (i % cols) * (cv.width - pad) / cols, b = top + H * S + (22 + Math.floor(i / cols) * 26) * S; const g_ = l.s && SIGN[l.s]; x.save();
          if (!g_) { x.fillStyle = l.c; x.fillRect(a, b - 8 * S, 24 * S, 16 * S); x.strokeStyle = '#47594f'; x.lineWidth = S; x.strokeRect(a, b - 8 * S, 24 * S, 16 * S); }
          else { x.fillStyle = x.strokeStyle = g_[1]; x.beginPath(); if (g_[0] === 'line') { x.lineWidth = g_[2] * S; x.setLineDash((g_[3] || []).map(q => q * S)); x.moveTo(a, b); x.lineTo(a + 24 * S, b); x.stroke(); } else if (g_[0] === 'sq') x.fillRect(a + 7 * S, b - 5 * S, 10 * S, 10 * S); else if (g_[0] === 'ring') { x.lineWidth = 2 * S; x.arc(a + 12 * S, b, 5 * S, 0, 7); x.stroke(); } else if (g_[0] === 'tri') { x.moveTo(a + 12 * S, b - 8 * S); x.lineTo(a + 20 * S, b + 7 * S); x.lineTo(a + 4 * S, b + 7 * S); x.fill(); } else { x.font = '700 ' + 20 * S + 'px ' + F2; x.fillText(g_[0], a + 3 * S, b); } }
          x.restore(); x.fillStyle = '#10241a'; x.font = '500 ' + 15 * S + 'px ' + F2; x.fillText(l.t, a + 34 * S, b, (cv.width - pad) / cols - 40 * S); });
        x.fillStyle = '#47594f'; x.font = '400 ' + 13 * S + 'px ' + F2; x.fillText('+234pedia. ' + (words[f.m].by || ''), pad * 0.7, cv.height - 18 * S, cv.width - pad * 1.4); return cv.toDataURL('image/jpeg', 0.92);
      }
      async function save(b) {
        b.disabled = true; hint.hidden = false; hint.textContent = 'Making the picture…';
        try { const d = await picture(); if (!alive) return; const w = document.createElement('dialog'); w.className = 'at-save'; w.setAttribute('aria-label', 'Your picture'); w.innerHTML = '<img alt="' + esc(titleOf()) + '" src="' + d + '"><p><a class="btn main" download="' + (N.slug(titleOf()) || 'map') + '.jpg" href="' + d + '">Download</a><button type="button" class="btn">Close</button></p><p class="small soft">If nothing is downloaded, hold your finger on the picture, or press it with the right button, and save it.</p>'; el.append(w); w.addEventListener('close', () => { w.remove(); b.focus(); }); N.$('button', w).addEventListener('click', () => w.close()); w.showModal(); hint.hidden = !meas; }
        catch (e) { console.error(e); hint.textContent = 'The picture could not be made in this browser.'; }
        b.disabled = false;
      }
      function measure() { const b = N.$('[data-do="measure"]', form); meas = meas ? null : []; b.setAttribute('aria-pressed', !!meas); hint.hidden = !meas; hint.textContent = 'Press the place where you start.'; ask(); }

      /* ---- hands ---- */
      const places = {}; A.caps.concat(A.towns).forEach(t => { places[t[0]] = [t[1], t[2], 5]; }); A.peaks.concat(A.waters, A.land, A.parks).forEach(t => { const n = t[0].replace(/,.*m$/, ''); if (!places[n]) places[n] = [t[1], t[2], 4]; }); shapes.forEach(s => { places[s.i === 'fct' ? 'Abuja (FCT)' : A.st[s.i].n + ' State'] = [s.i]; });
      $('#at-names').innerHTML = Object.keys(places).sort((a, b) => (N.plain(a) < N.plain(b) ? -1 : 1)).map(n => '<option value="' + esc(n) + '">').join('');
      const extent = d => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.style.visibility = 'hidden'; svg.append(p); const b = p.getBBox(); p.remove(); return b; };
      const toState = i => { f.s = i; line(); const s = shapes.find(o => o.i === i), b = extent(s.d); glide(Math.min(9, 0.8 * W / b.width / whole(), 0.8 * H / b.height / whole()), b.x + b.width / 2, b.y + b.height / 2); };
      function find(q) { const w = N.plain(q); if (!w) return false; const n = Object.keys(places), hitName = n.find(x => N.plain(x) === w) || n.find(x => N.plain(x) === w + ' state') || (w.length > 2 && n.find(x => N.plain(x).startsWith(w))) || ''; if (!hitName) return false; const p = places[hitName]; if (typeof p[0] === 'string') { f.spot = null; tell(); toState(p[0]); } else { f.s = ''; line(); if (f.m === 'own') glide(p[2], p[0], p[1]); else setSpot(p[0], p[1], hitName, p[2]); } return true; }
      const down = new Map(); let moved = 0, gap = 0;
      box.addEventListener('pointerdown', e => { if (e.target.closest('button') || (e.pointerType === 'mouse' && e.button)) return; cancelAnimationFrame(fly); goal = null; down.set(e.pointerId, e); if (down.size === 1) moved = 0; if (f.z > 1.02 || down.size > 1) try { box.setPointerCapture(e.pointerId); } catch (x) { /* a finger that is gone */ } });
      box.addEventListener('pointermove', function (e) {
        const r = box.getBoundingClientRect();
        if (!down.has(e.pointerId)) { if (e.pointerType !== 'mouse' || e.target.closest('button')) { tip.hidden = true; return; } const p = back(e.clientX - r.left, e.clientY - r.top), t = brief(p[0], p[1]); tip.hidden = !t; if (t) { tip.innerHTML = t; tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, e.clientX + 16) + 'px'; tip.style.top = Math.min(innerHeight - tip.offsetHeight - 8, e.clientY + 18) + 'px'; } return; }
        const was = down.get(e.pointerId); down.set(e.pointerId, e); tip.hidden = true;
        if (down.size === 2) { const [a, b] = [...down.values()], s = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (gap) zoomBy(s / gap, { clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }); gap = s; moved = 99; return; }
        const dx = e.clientX - was.clientX, dy = e.clientY - was.clientY; moved += Math.abs(dx) + Math.abs(dy); if (f.z > 1.02 && moved > 5) { f.x -= dx / k; f.y -= dy / k; ask(); }
      });
      const up = function (e) { if (!down.has(e.pointerId)) return; down.delete(e.pointerId); gap = 0; if (e.type !== 'pointerup' || moved > 8) return; const r = box.getBoundingClientRect(), p = back(e.clientX - r.left, e.clientY - r.top); press(p[0], p[1]); };
      box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); box.addEventListener('pointerleave', () => { tip.hidden = true; });
      box.addEventListener('wheel', function (e) { if (f.z <= 1.02 && !e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomBy(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006), e); }, { passive: false });
      box.addEventListener('keydown', function (e) { if (e.target !== box) return; const s = 70 / k, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (m && f.z > 1.02) { f.x += m[0]; f.y += m[1]; ask(); e.preventDefault(); } if (e.key === '+' || e.key === '=') zoomBy(1.5); if (e.key === '-') zoomBy(0.667); if (e.key === '0') zoomBy(0); if (e.key === 'Enter') press(f.x, f.y); if (e.key === 'Escape' && f.spot) { f.spot = null; tell(); ask(); } });
      N.$('.lm-ctl', box).addEventListener('click', e => { const b = e.target.closest('button'); if (b) zoomBy(+b.dataset.z); });
      $('.at-pick').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) choose(b.dataset.m); }); $('.at-choose select').addEventListener('change', e => choose(e.target.value));
      say.addEventListener('click', e => { if (e.target.closest('[data-shut]')) { f.spot = null; tell(); ask(); box.focus({ preventScroll: true }); } });
      N.sent(form, () => { if (!form.q.value.trim()) form.q.focus(); else if (!find(form.q.value)) say.innerHTML = '<p>No place with that name in the atlas. Try a state or a larger town, or <a href="#find-' + N.slug(form.q.value).slice(0, 80) + '">search the encyclopedia</a>.</p>'; });
      form.q.addEventListener('input', e => { if (e.inputType === 'insertReplacementText' || !e.inputType) find(form.q.value); });
      form.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; if (b.dataset.do === 'measure') measure(); else save(b); });
      const month = m => { f.mo[f.m] = m; $('.at-head h2').textContent = titleOf(); N.$$('[data-mo]', tune).forEach(b => b.setAttribute('aria-pressed', +b.dataset.mo === m)); const i = N.$('[name=mo]', tune); if (m >= 0) i.value = m; i.setAttribute('aria-valuetext', m < 0 ? 'Whole year' : MON[m]); redo(); legend(); address(); };
      tune.addEventListener('input', e => { if (e.target.name === 'mo') month(+e.target.value); }); tune.addEventListener('change', e => { if (e.target.name === 'fig') { f.fig = e.target.value; show(); address(); N.$('select', tune).focus(); } }); tune.addEventListener('click', e => { const b = e.target.closest('[data-mo]'); if (b) month(+b.dataset.mo); });
      leg.addEventListener('click', function (e) {
        const b = e.target.closest('[data-f]'), p = e.target.closest('[data-pen]'); if (b) { f.only = f.only === b.dataset.f ? '' : b.dataset.f; N.$$('[data-f]', leg).forEach(x => x.setAttribute('aria-pressed', x.dataset.f === f.only)); dim(); }
        if (p) { own.pen = +p.dataset.pen; N.$$('[data-pen]', leg).forEach(x => x.setAttribute('aria-pressed', x === p)); } if (e.target.closest('[data-do="empty"]')) { own.of = {}; build(); ask(); }
      });
      leg.addEventListener('input', e => { if (e.target.name === 'title') { own.t = e.target.value.trim(); $('.at-head h2').textContent = titleOf(); } if (e.target.dataset.mean) own.say[+e.target.dataset.mean] = e.target.value.trim(); });
      leg.addEventListener('change', e => { if (e.target.name === 'fill' && e.target.value) { const a = A.st[e.target.value].at; press(a[0], a[1]); e.target.value = ''; } });
      const more = $('.at-more'); more.addEventListener('toggle', () => { memo.more = more.open; }); N.$('[name=op]', more).value = f.op * 100; N.$('[name=size]', more).value = String(f.size).replace(/^0/, '');
      more.addEventListener('input', e => { if (e.target.name === 'op') { f.op = e.target.value / 100; N.$('.at-base', g).style.opacity = f.op; } });
      more.addEventListener('change', e => { const v = e.target.value; if (e.target.type === 'checkbox') { f.set[f.m] = layers().filter(x => x !== v); if (e.target.checked) f.set[f.m].push(v); showSigns(); ask(); } if (e.target.name === 'size') { f.size = +v; ask(); } });
      more.addEventListener('click', e => { if (!e.target.closest('[data-do="reset"]')) return; delete f.set[f.m]; f.op = 1; f.size = 1; N.$('[name=op]', more).value = 100; N.$('[name=size]', more).value = '1'; show(); });
      const seeSize = new ResizeObserver(() => { if (alive && box.clientWidth && box.clientWidth !== W) size(); }); seeSize.observe(box); const turn = () => { if (W > 560) size(); }; addEventListener('resize', turn);
      leave = () => { if (goal) [f.z, f.x, f.y] = goal; seeSize.disconnect(); removeEventListener('resize', turn); cancelAnimationFrame(fly); cancelAnimationFrame(due); clearTimeout(late); };
      document.fonts.ready.then(() => { if (alive) { Object.keys(wide).forEach(x => delete wide[x]); ask(); } });
      show(true); size(); const st = /^in-(.+)$/.exec(arg || ''); if (fresh && st && A.st[st[1]]) toState(st[1]);
    }).catch(e => { console.error(e); if (alive) N.$('.at-in', el).innerHTML = '<p>The atlas did not load. Check the connection and open the page again.</p>'; });
    return () => { alive = false; leave(); };
  };
})();
