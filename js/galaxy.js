/* The galaxy: every entry is a star in one of nine arms, and a press on a star opens its mind map. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, TAU = Math.PI * 2, SKY = '#06170f', thisYear = new Date().getFullYear();
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bare = n => n.n.replace(/ \(.*\)/, '');

  /* ---------- the frame that all pages of the galaxy share ---------- */
  const chip = (c, on, sign, cls) => '<li' + (cls || '') + '><a href="#galaxy-' + c.i + '"' + (on ? ' aria-current="page"' : '') + ' style="--c:' + c.c + '">' + sign + '<b>' + c.n + '</b></a></li>';
  const catList = on => '<ul>' + N.cats.map((c, k) => chip(c, k === on, N.motif(k))).join('') + '</ul>';
  /* after the nine categories come the themes, which run across them; a theme has the number 9 and up */
  const THEME = 9, themeList = on => '<div class="gx-theme"><span>Theme</span><ul class="themes">' + N.themes.map((c, t) => chip(c, THEME + t === on, N.themeMark(t))).join('') + '</ul></div>';
  function frame(title, on) {
    return '<div class="gx"><div class="gx-in"><header class="gx-top"><div>' + title + '</div><form class="find gx-find" role="search" autocomplete="off"><label class="vh" for="gxq">Find a star</label><input id="gxq" type="search" placeholder="Find a star by name" role="combobox" aria-expanded="false" aria-controls="gxh" aria-autocomplete="list"><div id="gxh" class="hits" role="listbox" aria-label="Stars" hidden></div></form></header>' +
      '<nav class="gx-cats" aria-label="The nine categories, and a theme that runs across them">' + catList(on) + themeList(on) + '</nav>' +
      '<div class="gx-main"></div><aside class="gx-side" aria-label="About this part of the galaxy"></aside></div></div>';
  }
  const started = el => N.searchBox(N.$('#gxq', el), N.$('#gxh', el), list => list.map(x => ({ ...x, go: N.starOf(x), ev: '', word: '' })).filter(x => x.go));
  const failed = el => { const m = N.$('.gx-main', el); if (m) m.innerHTML = '<p class="wait">The galaxy did not load. Check the connection and open the page again.</p>'; };

  /* ---------- where the stars stand: an arm for each category, a ring for each period ---------- */
  const RING = [0.155, 0.27, 0.335, 0.385, 0.435, 0.505, 0.675, 0.737, 0.87, 1], TURN = 1.7, WIDE = 150, THIN = (360 - WIDE) / 8;
  const ARM = []; [6, 7, 8, 0, 1, 2, 3, 4].forEach((k, i) => { ARM[k] = [255 + i * THIN, 255 + (i + 1) * THIN]; }); ARM[5] = [105, 255];
  const spin = (deg, r) => { const a = deg * Math.PI / 180 - TURN * (1 - r); return [Math.sin(a) * r, -Math.cos(a) * r]; };
  const rate = s => s.n.d + (s.n.p && s.n.p.r <= 0 ? 4 : 0) + (s.n.g ? 3 : 0);
  let S = null;
  function stars(G) {
    if (S) return S;
    const eras = N.world.eras.map(e => N.num(e.a)); S = [];
    G.cats.forEach(function (list, k) {
      const [from, to] = ARM[k], gap = k === 5 ? 3 : 2.4, rings = {};
      list.filter(n => n.i !== 'nigeria').sort((a, b) => a.A - b.A || b.d - a.d).forEach(n => { const z = eras.filter(a => a <= n.A + 0.001).length; (rings[z] = rings[z] || []).push(n); });
      Object.keys(rings).forEach(function (z) {
        const m = rings[z], r0 = RING[z] + 0.008, r1 = RING[+z + 1] - 0.008, rnd = N.random(N.seed(k + 'ring' + z)), off = rnd(), wide = to - from - 2 * gap, room = Math.sqrt((r1 * r1 - r0 * r0) / 2 * wide * Math.PI / 180 / m.length) * 0.62;
        m.forEach(function (n, i) {
          const u = (i + 0.5) / m.length, r = Math.max(r0, Math.min(r1, Math.sqrt(r0 * r0 + u * (r1 * r1 - r0 * r0)) + (rnd() - 0.5) * Math.min(room, (r1 - r0) * 0.5)));
          const v = Math.max(0, Math.min(1, ((i * 0.61803399 + off) % 1) + (rnd() - 0.5) * room / r / (wide * Math.PI / 180))), [x, y] = spin(from + gap + v * wide, r);
          const high = n.p ? (n.p.r <= 0 ? 3.1 : n.p.r <= 2 ? 2.3 : n.p.r <= 5 ? 1.8 : n.p.r <= 7 ? 1.45 : 1.15) : 0;
          S.push({ n, x, y, r, s: Math.max(high, n.d ? 2 + Math.sqrt(n.d) * 1.05 : n.p ? 0 : n.g || n.era ? 3 : n.ev ? 1.9 : 2.1) });
        });
      });
    });
    S.by = {}; S.forEach(s => { S.by[s.n.i] = s; });
    S.links = []; S.forEach(s => s.n.e.forEach(e => { if (!e.auto && e.a === s.n && S.by[e.b.i]) S.links.push([s, S.by[e.b.i], e]); }));
    S.names = S.slice().sort((a, b) => rate(b) - rate(a));
    S.small = S.slice().sort((a, b) => a.s - b.s);
    return S;
  }

  /* soft light along the arms, drawn once at a small size */
  let cloud = null;
  function clouds() {
    if (cloud) return cloud;
    const c = cloud = document.createElement('canvas'), size = 520, m = size / 2, R = m / 1.25, g = c.getContext('2d');
    c.width = c.height = size; g.globalCompositeOperation = 'lighter';
    ARM.forEach(function (a, k) {
      const n = k === 5 ? 9 : 2, col = N.cats[k].c;
      for (let j = 0; j < n; j++) for (let r = 0.2; r <= 1.02; r += 0.045) {
        const [x, y] = spin(a[0] + (a[1] - a[0]) * (j + 0.5) / n, r), w = R * (0.055 + 0.1 * r), h = g.createRadialGradient(m + x * R, m + y * R, 0, m + x * R, m + y * R, w);
        h.addColorStop(0, col + (k === 5 ? '17' : '1f')); h.addColorStop(1, col + '00'); g.fillStyle = h; g.fillRect(m + x * R - w, m + y * R - w, w * 2, w * 2);
      }
    });
    return c;
  }
  const halo = {};
  function glow(k) {
    if (halo[k]) return halo[k];
    const c = halo[k] = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64;
    const h = g.createRadialGradient(32, 32, 0, 32, 32, 32); h.addColorStop(0, N.cats[k].c + 'aa'); h.addColorStop(0.35, N.cats[k].c + '44'); h.addColorStop(1, N.cats[k].c + '00');
    g.fillStyle = h; g.fillRect(0, 0, 64, 64); return c;
  }
  const signs = [], sign = k => signs[k] || (signs[k] = new Path2D(N.cats[k].d));

  /* ---------- the galaxy itself ---------- */
  N.pages.galaxy = function (el, arg) {
    const theme = N.themeAt(arg), only = theme >= 0 ? THEME + theme : arg ? N.catAt[arg] : -1, kids = N.kids();
    if (only === undefined) return N.pages.lost(el, 'galaxy-' + arg);
    const cat = only < 0 ? null : N.cats[only] || N.themes[theme];
    el.innerHTML = frame(cat ? '<p class="crumb"><a href="#galaxy">Galaxy</a></p><h1>' + cat.n + '</h1><p>' + (kids ? cat.k : cat.s) + '.</p>'
      : '<h1>Galaxy</h1><p>' + (kids ? 'Who and what has been powerful in Nigeria? Press a star to see what it is joined to.' : 'Who and what has held power in Nigeria, and how it is all connected. Press a star to open its map.') + '</p>', only);
    N.$('.gx-main', el).innerHTML = '<div class="gx-sky" tabindex="0" role="application" aria-label="The galaxy. Arrow keys move it, plus and minus zoom. The lists and the search box on this page open every star."><canvas></canvas><div class="gx-tip" hidden></div><div class="gx-ctl"><button type="button" class="btn" data-z="1.5" aria-label="Closer">+</button><button type="button" class="btn" data-z="0.667" aria-label="Further away">\u2212</button><button type="button" class="btn" data-z="0">Whole sky</button></div></div><div class="gx-year"></div>';
    started(el);
    let gone = false, stop = null;
    N.graph().then(G => { if (!gone) stop = sky(el, G, only); }).catch(e => { console.error(e); if (!gone) failed(el); });
    return () => { gone = true; if (stop) stop(); };
  };

  function sky(el, G, only) {
    stars(G);
    /* the stars of this page, and for a theme those that a written connection joins to one of them */
    const themed = only >= THEME, inn = only < 0 ? () => true : themed ? n => !!n.f : n => n.c === only, kin = new Set();
    if (themed) S.links.forEach(l => { const a = l[0].n, b = l[1].n; if (inn(a) !== inn(b)) kin.add(inn(a) ? b.i : a.i); });
    const kids = N.kids(), st = N.state.sky = N.state.sky || { t: thisYear }, memo = N.memo;
    /* the view before the flight to a star, and the view at the end of a flight */
    let left = null, goal = null, zoom = 1, ox = 0, oy = 0, fly = 0, W = 0, H = 0, R = 1, k = 1, wx = 1, hover = null, due = false, tags = [], alive = true, edge = 6;
    const box = N.$('.gx-sky', el), canvas = N.$('canvas', box), tip = N.$('.gx-tip', box), g = canvas.getContext('2d');
    const px = s => [W / 2 + (s.x - ox) * k * wx, H / 2 + (s.y - oy) * k];
    /** 2: there in the chosen year, 1: past by then, 0: not yet */
    const lit = n => (st.t >= thisYear ? 2 : n.A >= st.t + 1 ? 0 : n.B == null || n.B >= st.t ? 2 : 1);
    const ask = () => { if (!due) { due = true; requestAnimationFrame(draw); } };

    function size() {
      const d = Math.min(2, devicePixelRatio || 1);
      W = box.clientWidth; H = box.clientHeight; if (!W) return;
      canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      edge = W < 620 || innerWidth < 1100 ? 6 : 30; const side = W / 2 - 128 - edge; /* the names of the arms stand beside the stars */
      R = W >= 620 ? Math.min(side * 1.2, H / 2 - 44) : Math.min(W / 2 - 26, H / 2 - 26);
      wx = W >= 620 ? Math.min(1.42, side / R) : 1; /* wider than high where there is room */
      draw();
    }
    function draw() {
      due = false;
      if (!canvas.isConnected || !W) return;
      k = R * zoom; tags = [];
      const cx = W / 2 - ox * k * wx, cy = H / 2 - oy * k, wide = W >= 620, focus = hover && lit(hover.n) ? hover : null;
      g.globalAlpha = 1; g.fillStyle = SKY; g.fillRect(0, 0, W, H);
      g.globalAlpha = only < 0 ? 1 : 0.45; g.drawImage(clouds(), cx - 1.25 * k * wx, cy - 1.25 * k, 2.5 * k * wx, 2.5 * k); g.globalAlpha = 1;

      /* the rings: a new period began here */
      g.strokeStyle = 'rgba(200,228,212,.55)'; g.lineWidth = 1; g.setLineDash([1.5, 5]);
      RING.slice(1, -1).forEach(r => { g.beginPath(); g.ellipse(cx, cy, r * k * wx, r * k, 0, 0, TAU); g.stroke(); });
      g.setLineDash([]);

      /* threads */
      const near = focus && new Set(focus.n.e.map(e => N.other(e, focus.n).i));
      const path = (a, b) => { const [x0, y0] = px(a), [x1, y1] = px(b), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; g.moveTo(x0, y0); g.quadraticCurveTo(mx + (cx - mx) * 0.24, my + (cy - my) * 0.24, x1, y1); };
      for (let c = 0; c < 9; c++) {
        g.beginPath();
        for (const l of S.links) if ((l[0].n.d < l[1].n.d ? l[0] : l[1]).n.c === c && lit(l[0].n) && lit(l[1].n) && (only < 0 || inn(l[0].n) || inn(l[1].n)) && (st.t >= thisYear || l[2].A == null || l[2].A < st.t + 1)) path(l[0], l[1]);
        g.strokeStyle = N.cats[c].c; g.globalAlpha = focus ? 0.08 : only < 0 ? 0.27 : 0.26; g.lineWidth = 0.9; g.stroke();
      }
      g.globalAlpha = 1;
      if (focus) focus.n.e.forEach(function (e) {
        const o = S.by[N.other(e, focus.n).i]; if (!o || !lit(o.n)) return;
        g.beginPath(); path(focus, o); g.strokeStyle = N.cats[o.n.c].c; g.lineWidth = e.auto ? 0.8 : 1.8; g.globalAlpha = e.auto ? 0.5 : 1; if (e.q) g.setLineDash([5, 5]); g.stroke(); g.setLineDash([]);
      });

      /* the middle */
      const mid = Math.max(30, 0.128 * k), h = g.createRadialGradient(cx, cy, 0, cx, cy, mid * 2.1);
      h.addColorStop(0, 'rgba(255,244,220,.95)'); h.addColorStop(0.42, 'rgba(255,238,205,.85)'); h.addColorStop(0.5, 'rgba(255,226,170,.35)'); h.addColorStop(1, 'rgba(255,226,170,0)');
      g.globalAlpha = 1; g.fillStyle = h; g.beginPath(); g.arc(cx, cy, mid * 2.1, 0, TAU); g.fill();

      /* stars, the small ones first */
      const grow = Math.min(2.6, Math.max(0.66, Math.sqrt(k / 330)));
      for (const s of S.small) {
        const l = lit(s.n); if (!l) continue;
        const [x, y] = px(s); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
        const a = (inn(s.n) ? 1 : kin.has(s.n.i) ? 0.5 : themed ? 0.11 : 0.17) * (l === 2 ? 1 : 0.34) * (focus && s !== focus && !near.has(s.n.i) ? 0.3 : 1), q = s.s * grow;
        g.globalAlpha = a;
        if (q > 3 && a > 0.3) g.drawImage(glow(s.n.c), x - q * 3, y - q * 3, q * 6, q * 6);
        g.fillStyle = N.cats[s.n.c].c; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill();
        if (q > 2.6) { g.globalAlpha = a * 0.9; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, q * 0.42, 0, TAU); g.fill(); }
      }
      g.globalAlpha = 1;
      if (focus) { const [x, y] = px(focus); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, focus.s * grow + 4, 0, TAU); g.stroke(); }

      /* names, as many as fit without touching; the word in the middle and the arms come first */
      const boxes = [], clash = b => boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      const put = function (text, x, y, font, colour) {
        g.font = font; const w = g.measureText(text).width / 2 + 4, b = [x - w, y - 14, x + w, y + 5];
        if (clash(b) || b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2) return false;
        boxes.push(b); g.lineWidth = 4; g.strokeStyle = 'rgba(6,23,15,.88)'; g.lineJoin = 'round'; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y); return true;
      };
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      const fs = Math.min(44, mid * 0.5); g.font = '800 ' + fs + 'px "Atkinson Hyperlegible Next", sans-serif'; g.fillStyle = '#10241a'; g.fillText('Nigeria', cx, cy + fs * 0.3); boxes.push([cx - mid, cy - mid, cx + mid, cy + mid]);
      tags.push([cx - mid, cy - mid, cx + mid, cy + mid, 'star-nigeria']);
      const arms = []; /* the names of the arms are placed first, then moved apart where two would touch */
      N.cats.forEach(function (c, i) {
        if (only >= 0 && !themed && only !== i) return;
        const [ux, uy] = spin((ARM[i][0] + ARM[i][1]) / 2, 1), side = Math.abs(ux) < 0.42 ? 0 : Math.sign(ux);
        g.font = '700 17px "Atkinson Hyperlegible Next", sans-serif'; const tw = wide ? g.measureText(c.n).width + 25 : 18, reach = wide ? 1.035 : 1.075;
        let x = cx + ux * k * wx * reach - (side < 0 ? tw : side ? 0 : tw / 2), y = cy + uy * k * reach + (uy > 0.7 ? 17 : uy < -0.7 ? -3 : 6);
        if (zoom < 1.02) { x = Math.max(edge, Math.min(W - tw - edge, x)); y = Math.max(18, Math.min(H - 8, y)); }
        arms.push({ c, i, x, y, tw });
      });
      for (let pass = 0; pass < 3; pass++) for (const a of arms) for (const b of arms) {
        const d = a.x + a.tw + 26 - b.x; if (a === b || a.x > b.x || d <= 0 || Math.abs(a.y - b.y) > 28) continue;
        a.x -= d / 2; b.x += d / 2;
        if (zoom < 1.02) { a.x = Math.max(edge, a.x); b.x = Math.min(W - b.tw - edge, b.x); }
      }
      arms.forEach(function ({ c, i, x, y, tw }) {
        g.font = '700 17px "Atkinson Hyperlegible Next", sans-serif'; const b = [x - 5, y - 18, x + tw + 5, y + 8]; if (b[2] < 0 || b[0] > W || b[3] < 0 || b[1] > H) return;
        boxes.push(b); tags.push([b[0], b[1] - 8, b[2], b[3] + 8, only === i ? 'galaxy' : 'galaxy-' + c.i]);
        if (wide) { g.fillStyle = 'rgba(6,23,15,.62)'; g.beginPath(); if (g.roundRect) g.roundRect(b[0] - 4, b[1], b[2] - b[0] + 8, b[3] - b[1], 13); else g.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]); g.fill(); }
        g.save(); g.translate(x, y - 14); g.scale(0.75, 0.75); g.fillStyle = c.c; g.fill(sign(i), 'evenodd'); g.restore();
        if (wide) { g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(c.n, x + 25, y); g.textAlign = 'center'; }
      });
      RING.slice(1, -1).forEach(function (r, i) { if (r * k < mid * 1.5) return; const [x, y] = spin(333.7, r); put(String(N.year(N.world.eras[i].a)), cx + x * k * wx, cy + y * k + 4, '13px "Atkinson Hyperlegible Next", sans-serif', '#b5d8c5'); });
      const label = s => { const n = bare(s.n); return n.length > 30 ? n.slice(0, 28).trim() + '…' : n; };
      const most = Math.round((W * H) / (only < 0 ? 17000 : 11000)) + 12, floor = only >= 0 || zoom > 2.2 ? 0 : zoom > 1.4 ? 2 : wide ? 6 : 11;
      const list = focus ? focus.n.e.slice().sort((a, b) => N.weight(b, focus.n) - N.weight(a, focus.n)).map(e => S.by[N.other(e, focus.n).i]).filter(Boolean).slice(0, 40) : S.names;
      if (focus) { const [x, y] = px(focus); boxes.push([x - 14, y - 14, x + 14, y + 14]); }
      for (const s of list) {
        if (boxes.length > most) break;
        if (!lit(s.n) || (!focus && !inn(s.n)) || (!focus && rate(s) < floor)) continue;
        const [x, y] = px(s); if (x < 0 || y < 0 || x > W || y > H) continue;
        const font = (s.n.d > 13 ? '700 15px' : '14px') + ' Andika, sans-serif', ink = lit(s.n) === 2 ? '#f1faf5' : '#a4c3b3';
        put(label(s), x, y - s.s * grow - 5, font, ink) || put(label(s), x, y + s.s * grow + 16, font, ink);
      }
    }

    /* ---------- moving about ---------- */
    const hold = () => { ox = Math.max(-1, Math.min(1, ox)); oy = Math.max(-1, Math.min(1, oy)); box.style.touchAction = zoom > 1.02 ? 'none' : 'pan-y'; };
    function zoomBy(f, e) {
      cancelAnimationFrame(fly); goal = null;
      if (!f) { glide(1, 0, 0); return; }
      const z = Math.min(16, Math.max(1, zoom * f)), r = canvas.getBoundingClientRect(), mx = e ? e.clientX - r.left - W / 2 : 0, my = e ? e.clientY - r.top - H / 2 : 0;
      ox += (mx / k - mx / (R * z)) / wx; oy += my / k - my / (R * z); zoom = z; if (z === 1) { ox = oy = 0; } hold(); note(null); ask();
    }
    /** a soft flight to another part of the sky */
    function glide(z, x, y, after) {
      cancelAnimationFrame(fly); const from = [zoom, ox, oy], t0 = performance.now(), time = calm() ? 0 : 420; note(null); goal = [z, x, y];
      const step = function (now) {
        if (!alive) return;
        const t = time ? Math.max(0, Math.min(1, (now - t0) / time)) : 1, q = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        zoom = from[0] * Math.pow(z / from[0], q); ox = from[1] + (x - from[1]) * q; oy = from[2] + (y - from[2]) * q; hold(); draw();
        if (t < 1) fly = requestAnimationFrame(step); else { goal = null; if (after) after(); }
      };
      fly = requestAnimationFrame(step);
    }
    /** the arm of one category fills the sky */
    function home(now) {
      if (only < 0 || themed) return;
      const mine = S.filter(s => s.n.c === only && s.s > 1.5), xs = mine.map(s => s.x), ys = mine.map(s => s.y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
      const z = Math.max(1, Math.min(3.4, (W - 90) / ((b - a) * R * wx), (H - 90) / ((d - c) * R)));
      if (now) { zoom = z; ox = (a + b) / 2; oy = (c + d) / 2; hold(); draw(); } else glide(z, (a + b) / 2, (c + d) / 2);
    }
    const open = s => { left = goal || [zoom, ox, oy]; if (calm()) N.go('star-' + s.n.i); else glide(Math.max(zoom * 1.5, 2.4), s.x, s.y, () => N.go('star-' + s.n.i)); };
    const at = function (e, reach) {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, d = reach;
      for (const s of S) { if (!lit(s.n) || !(inn(s.n) || kin.has(s.n.i))) continue; const [a, b] = px(s), q = Math.hypot(a - x, b - y) - s.s * 1.6; if (q < d) { d = q; best = s; } }
      return best;
    };
    const tagAt = e => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = tags.find(b => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]); return t ? t[4] : ''; };
    /** the small note beside a star */
    function note(s, touch) {
      hover = s; tip.hidden = !s; if (!s) return;
      const d = s.n.e.length, [x, y] = px(s);
      tip.innerHTML = '<b>' + esc(bare(s.n)) + '</b><span>' + N.motif(s.n.c) + esc(N.starLine(s.n)) + '</span><small>' + N.commas(d) + (d === 1 ? ' connection' : ' connections') + '</small>' + (touch ? '<a class="btn" href="#star-' + s.n.i + '">Open its map</a>' : '');
      const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(6, Math.min(W - w - 6, x - w / 2)) + 'px'; tip.style.top = (y + 18 + h > H ? Math.max(6, y - h - 16) : y + 16) + 'px';
      tip.classList.toggle('touch', !!touch);
    }
    const down = new Map(); let moved = 0, gap = 0;
    box.addEventListener('pointerdown', function (e) { if (e.target.closest('button, a, .gx-tip')) return; if (e.pointerType === 'mouse') box.setPointerCapture(e.pointerId); down.set(e.pointerId, e); moved = 0; gap = 0; });
    box.addEventListener('pointermove', function (e) {
      if (!down.has(e.pointerId)) {
        if (e.pointerType !== 'mouse' || e.target.closest('button, a, .gx-tip')) return;
        const t = tagAt(e), s = t ? null : at(e, 11); box.style.cursor = s || t ? 'pointer' : zoom > 1.02 ? 'grab' : '';
        if (s !== hover) { note(s); ask(); } return;
      }
      const was = down.get(e.pointerId); down.set(e.pointerId, e);
      if (down.size === 2) {
        const [a, b] = [...down.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (gap) zoomBy(d / gap, { clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }); gap = d; moved = 99; return;
      }
      const dx = e.clientX - was.clientX, dy = e.clientY - was.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (zoom > 1.02 && moved > 5) { ox -= dx / k / wx; oy -= dy / k; hold(); if (hover) note(null); ask(); }
    });
    const up = function (e) {
      if (!down.has(e.pointerId)) return; down.delete(e.pointerId); gap = 0;
      if (e.type !== 'pointerup' || moved > 8) return;
      const t = tagAt(e), mouse = e.pointerType === 'mouse', s = t && (mouse || !at(e, 4)) ? null : at(e, mouse ? 11 : 22);
      if (s && (mouse || hover === s)) open(s); else if (s) { note(s, true); ask(); } else if (t) N.go(t); else if (hover) { note(null); ask(); }
    };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('pointerleave', e => { if (hover && e.pointerType === 'mouse') { note(null); ask(); } });
    /* the wheel zooms, but while the whole sky is in view it scrolls the page */
    box.addEventListener('wheel', function (e) { if (zoom <= 1.02 && (e.deltaY > 0 || window.scrollY > 4)) return; e.preventDefault(); zoomBy(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006), e); }, { passive: false });
    N.$('.gx-ctl', box).addEventListener('click', e => { const b = e.target.closest('button'); if (b) zoomBy(+b.dataset.z); });
    box.addEventListener('keydown', function (e) {
      if (e.target !== box) return;
      const step = 60 / k, m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (m && zoom > 1.02) { ox += m[0]; oy += m[1]; hold(); ask(); e.preventDefault(); }
      if (e.key === '+' || e.key === '=') zoomBy(1.4); if (e.key === '-') zoomBy(0.714); if (e.key === '0') zoomBy(0);
    });

    /* ---------- the slider ---------- */
    const years = N.$('.gx-year', el);
    years.innerHTML = '<p class="gx-now" aria-live="polite"></p>' + N.yearSlider.html('gxy', st.t) + N.colours(['B', 'C', 'M'], 'The cloth shows who ruled:').replace(' bars', '');
    const slide = N.$('#gxy', years), said = N.$('.gx-now', years);
    function told() {
      const mine = S.filter(s => inn(s.n)), self = only < 0 ? 1 : 0, all = mine.filter(s => lit(s.n)).length + self, now = mine.filter(s => lit(s.n) === 2).length + self, whole = st.t >= thisYear;
      said.innerHTML = '<b class="num">' + (whole ? '1914 to today' : st.t) + '</b> <span>' + (whole ? (kids ? 'Move the slider back to see how small the galaxy once was.' : 'All ' + N.commas(all) + ' stars. Move the slider back in time and watch the galaxy shrink.')
        : N.commas(all) + ' stars so far. ' + (kids ? N.commas(now) + ' bright ones were there in that year.' : 'The ' + N.commas(now) + ' bright ones were in power, at work or in force that year.')) + '</span>';
      slide.setAttribute('aria-valuetext', whole ? 'today, all stars' : st.t + ', ' + all + ' stars');
    }
    slide.addEventListener('input', () => { st.t = +slide.value; if (hover && !lit(hover.n)) note(null); told(); ask(); });
    told();

    side(el, G, only);
    let eye = null; size(); if (memo.view) { [zoom, ox, oy] = memo.view; hold(); draw(); } else home(calm()); N.yearSlider.cloth(years);
    if ('ResizeObserver' in window) { eye = new ResizeObserver(() => { if (Math.abs(box.clientWidth - W) > 1 || Math.abs(box.clientHeight - H) > 1) { size(); home(true); N.yearSlider.cloth(years); } }); eye.observe(box); }
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 20px "Atkinson Hyperlegible Next"'), document.fonts.load('14px "Atkinson Hyperlegible Next"')]).then(() => { if (alive) ask(); }).catch(() => 0);
    return () => { memo.view = left || goal || [zoom, ox, oy]; alive = false; cancelAnimationFrame(fly); if (eye) eye.disconnect(); };
  }

  /* ---------- the panel beside the sky ---------- */
  const item = (n, line, count) => '<li><a href="#star-' + n.i + '">' + (n.p ? N.face(n.p) : N.motif(n.c)) + '<span><b>' + esc(bare(n)) + '</b><small>' + esc(line) + '</small></span>' + (count ? '<i class="num" title="connections">' + n.e.length + '</i>' : '') + '</a></li>';
  const START = [['royal-niger-company', 'The company that sold its powers over Nigeria to Britain'], ['biafra', 'Who armed and fed the two sides of the war'], ['opl-245', 'One oil block, two companies and years in court'], ['abacha-loot', 'The money that came back from foreign banks'], ['debt-deal', 'How most of the foreign debt went away'], ['aliko-dangote', 'The richest person in Africa and what he owns'], ['foreign-debt', 'Whom Nigeria owes today'], ['super-tucano', 'Aircraft bought for the war in the north-east']];
  function side(el, G, only) {
    const box = N.$('.gx-side', el), kids = N.kids(), more = N.memo.more = N.memo.more || [];
    if (only < 0) {
      box.innerHTML = '<section><h2>' + (kids ? 'Follow one idea' : 'Follow a theme') + '</h2><ul class="gx-list">' + N.themes.map((t, i) => '<li><a href="#galaxy-' + t.i + '">' + N.themeMark(i) + '<span><b>' + t.n + '</b><small>' + (kids ? t.k : t.s) + '</small></span><i class="num" title="stars">' + G.all.filter(n => n.f).length + '</i></a></li>').join('') + '</ul></section>' +
        '<section><h2>' + (kids ? 'Start here' : 'Good places to start') + '</h2><ul class="gx-list">' + START.filter(x => G.by[x[0]]).map(x => item(G.by[x[0]], x[1])).join('') + '</ul></section>' +
        '<section class="gx-how"><h2>' + (kids ? 'How it works' : 'How to read the galaxy') + '</h2><ul>' +
        '<li><i class="dot"></i><span>' + (kids ? 'Each star is a person, a company, a deal or a thing that happened.' : 'Each star is one entry. The bigger ones have more connections, or held a higher office.') + '</span></li>' +
        '<li><i class="ring"></i><span>' + (kids ? 'Old stars are in the middle. New ones are at the edge.' : 'Near the middle is early, the edge is today. Each dotted ring is the start of a new period.') + '</span></li>' +
        '<li><i class="line"></i><span>' + (kids ? 'A line joins two stars that have something to do with each other.' : 'A line joins two entries. An unbroken line stands for something that a record shows.') + '</span></li>' +
        '<li><i class="line broken"></i><span>' + (kids ? 'A broken line means that people do not agree on it.' : 'A broken line stands for a claim, or for something in dispute.') + '</span></li></ul></section>' +
        '<section><h2>What is in it</h2><p>' + (kids ? 'The galaxy has ' + N.commas(G.all.length) + ' stars.' : N.commas(G.all.length) + ' entries: ' + N.commas(N.people.length) + ' people who held office, ' + N.commas(G.all.filter(n => n.own).length) + ' entries written for the galaxy, and the governments, states, periods and events of the encyclopedia. ' + N.commas(S.links.length) + ' connections were written one by one, each with its source. The rest come from the posts that people held. <a href="#about">How it was made</a>') + '</p></section>';
      N.faces(box); return;
    }
    if (only >= THEME) {
      const all = G.all.filter(n => n.f), rank = (a, b) => b.d - a.d || (N.plain(a.n) < N.plain(b.n) ? -1 : 1), done = new Set();
      box.innerHTML = '<div class="gx-sort"><p><b class="num">' + N.commas(all.length) + '</b> stars</p></div>' +
        '<p>' + (kids ? 'These stars stand in different arms of the galaxy. Here they shine together. The softer stars are the people and things they are joined to.' : 'These stars stand in different arms of the galaxy, and here they shine together. The softer stars are the governments, politicians, events and countries that they are joined to.') + '</p>' +
        '<div class="gx-all">' + N.themes[only - THEME].parts.map(function (p) {
          const mine = all.filter(n => !done.has(n) && p[1](n)).sort(p[0].startsWith('Events') ? (a, b) => a.A - b.A : rank); mine.forEach(n => done.add(n));
          /* a long group shows its first five, and a button brings the rest */
          const long = mine.length > 7;
          return mine.length ? '<h2>' + p[0] + ' <i class="num">' + mine.length + '</i></h2><ul class="gx-list">' + mine.map((n, i) => { const li = item(n, N.starLine(n), true); return long && i > 4 ? li.replace('<li>', '<li hidden>') : li; }).join('') + '</ul>' + (long ? '<button type="button" class="gx-more">Show all ' + mine.length + '</button>' : '') : '';
        }).join('') + '</div>' +
        '<p class="small">' + (kids ? 'We tell the religion of a leader only when that leader also has a job in it.' : 'The galaxy names the faith of a politician only when that person also holds a religious office. Armed groups that speak in the name of a faith are not counted as bodies of that faith. Their own maps show whom they attacked.') + '</p>';
      N.$$('.gx-more', box).forEach(function (b, i) {
        const all = () => { const rest = N.$$('li[hidden]', b.previousElementSibling); rest.forEach(x => { x.hidden = false; }); b.remove(); return rest[0]; };
        if (more.includes(i)) all(); else b.addEventListener('click', () => { const next = all(); more.push(i); N.faces(box); N.$('a', next).focus({ preventScroll: true }); });
      });
      N.faces(box); return;
    }
    const all = G.cats[only].filter(n => n.i !== 'nigeria'), k = N.cats[only].i, by = N.state.skySort || 'most';
    const sorts = { most: (a, b) => b.e.length - a.e.length || b.d - a.d || (a.p && b.p ? a.p.r - b.p.r : 0) || (a.n < b.n ? -1 : 1), name: (a, b) => (N.plain(a.n) < N.plain(b.n) ? -1 : 1), year: (a, b) => a.A - b.A };
    const parts = k === 'government' ? [['Federal governments', n => n.g, 'year'], ['Kingdoms, assembly and courts', n => n.own, 'year'], ['States', n => n.s && !n.old, 'name'], ['Regions and states of the past', n => n.old, 'year']] : k === 'time' ? [['Periods', n => n.era, 'year'], ['Events', n => !n.era, 'year']] : [['', () => true]];
    const list = sort => parts.map(function (p) {
      const mine = all.filter(p[1]).sort(sorts[p[2] || sort]), few = k === 'person' ? mine.slice(0, 60) : mine;
      return (p[0] ? '<h2>' + p[0] + ' <i class="num">' + mine.length + '</i></h2>' : '') + '<ul class="gx-list">' + few.map(n => item(n, N.starLine(n), true)).join('') + '</ul>';
    }).join('');
    box.innerHTML = '<div class="gx-sort"><p><b class="num">' + N.commas(all.length) + '</b> stars</p>' + (parts.length === 1 ? '<div class="read" role="group" aria-label="Order of the list">' + [['most', 'Most joined'], ['name', 'A to Z'], ['year', 'By year']].map(x => '<button type="button" data-sort="' + x[0] + '" aria-pressed="' + (x[0] === by) + '">' + x[1] + '</button>').join('') + '</div>' : '') + '</div><div class="gx-all">' + list(by) + '</div>' +
      (k === 'person' ? '<p class="small">These are the first 60. The search box finds all ' + N.commas(all.length) + ', and the <a href="#people">People page</a> sorts them by office and state.</p>' : '');
    N.faces(box);
    N.$$('[data-sort]', box).forEach(b => b.addEventListener('click', function () { N.state.skySort = b.dataset.sort; N.$$('[data-sort]', box).forEach(x => x.setAttribute('aria-pressed', x === b)); N.$('.gx-all', box).innerHTML = list(b.dataset.sort); N.faces(box); }));
  }

  /* ---------- the mind map of one star ---------- */
  N.pages.star = function (el, id) {
    el.innerHTML = frame('<p class="crumb"><a href="#galaxy">Galaxy</a></p>', -1); started(el);
    N.$('.gx-main', el).innerHTML = '<p class="wait">Opening the map.</p>';
    let gone = false, stop = null; const seen = N.memo.seen;
    N.graph().then(function (G) {
      if (gone) return;
      const n = G.by[id];
      if (n) stop = mind(el, G, n, seen); else { el.innerHTML = ''; N.pages.lost(el, 'star-' + id); }
    }).catch(e => { console.error(e); if (!gone) failed(el); });
    return () => { gone = true; if (stop) stop(); };
  };
  const lifespan = function (n) { const [b, d] = n.w.split('..'); return b && d ? N.year(b) + ' to ' + N.year(d) : b ? 'Born ' + N.fmt(b) : d ? 'Died ' + N.fmt(d) : ''; };

  /** the wires from the middle of a map to its leaves: a fan on wide screens, a stem with branches on narrow ones */
  N.wires = function (map, first) {
    const two = map.classList.contains('fan'), wires = N.$('.mm-wires', map), b = map.getBoundingClientRect(), o = N.$('.mm-mid .orb', map).getBoundingClientRect(), cx = o.left + o.width / 2 - b.left, cy = o.top + o.height / 2 - b.top, paths = []; if (!b.width) return;
    wires.setAttribute('viewBox', '0 0 ' + b.width + ' ' + b.height); wires.setAttribute('width', b.width); wires.setAttribute('height', b.height);
    const add = (d, c, id, cls) => paths.push('<path' + (id ? ' data-e="' + id + '"' : '') + ' class="' + cls + '"' + (cls ? '' : ' pathLength="1"') + ' style="stroke:' + c + ';--n:' + paths.length + '" d="' + d + '"/>'), r = Math.round;
    let stem = o.bottom - b.top + 4;
    N.$$('.mm-g', map).forEach(function (sec) {
      const c = sec.dataset.k ? N.cats[+sec.dataset.k].c : 'var(--thread)', dots = N.$$('.orb', sec); let y = 0;
      dots.forEach(function (d) {
        const q = d.getBoundingClientRect(), a = d.closest('a'), cls = /\b(q|later)\b/.test(a.parentNode.className) ? 'q' : ''; y = q.top + q.height / 2 - b.top;
        if (two) { const x = q.left - b.left > cx ? q.left - b.left : q.right - b.left, dx = x - cx; add('M' + r(cx) + ' ' + r(cy) + 'C' + [cx + dx * 0.55, cy, x - dx * 0.42, y, x, y].map(r).join(' '), c, a.dataset.e, cls); }
        else add('M' + r(cx) + ' ' + r(y - 14) + 'q0 14 14 14H' + r(q.left - b.left), c, a.dataset.e, cls);
      });
      if (!two && dots.length) { add('M' + r(cx) + ' ' + r(stem) + 'V' + r(y - 14), c, '', 'stem'); stem = y - 14; }
    });
    wires.innerHTML = paths.join(''); map.classList.toggle('grow', !!first && !calm());
  };

  /** draws the wires of a map, and draws them anew whenever it gets another size */
  N.wired = function (map) { N.wires(map, false); if ('ResizeObserver' in window) new ResizeObserver(() => { if (map.isConnected) N.wires(map, false); }).observe(map); };

  /** the galaxy as a part of the page of People and places: Nigeria in the middle, and an arm for each of the nine categories. Phones get nine buttons */
  N.menuMap = function (kids) {
    const arm = (c, k) => '<section class="mm-g" style="--c:' + c.c + '" data-k="' + k + '"><ul><li><a href="#galaxy-' + c.i + '" data-e="' + k + '"><span class="orb">' + N.motif(k) + '</span><span class="say"><b>' + c.n + '</b><small>' + esc(kids ? c.k : c.s) + '</small></span></a></li></ul></section>', arms = N.cats.map(arm);
    return '<header><div><h2>' + (kids ? 'How it is all connected' : 'The Nigerian mind map') + '</h2><p>' + (kids ? 'People, companies, countries and deals are all joined together. Pick a branch and follow it.' : 'Who and what has held power in Nigeria, and how it is all connected. Follow a branch, or enter the galaxy and see every star at once.') + '</p></div><p class="gx-go"><a class="btn main" href="#galaxy">Enter the galaxy</a><a class="btn" href="#galaxy-religion">' + N.themeMark(0) + 'Theme: religion</a></p></header>' +
      '<div class="mm root fan"><svg class="mm-wires" aria-hidden="true"></svg><a class="mm-mid" href="#galaxy" aria-label="Nigeria: enter the galaxy"><span class="orb">' + N.motif(0) + '</span><span class="mm-name"><b>Nigeria</b></span></a><div class="mm-col l">' + arms.slice(4).join('') + '</div><div class="mm-col r">' + arms.slice(0, 4).join('') + '</div></div>' +
      '<nav class="gx-cats" aria-label="The nine categories">' + catList(-1) + '</nav>';
  };

  function mind(el, G, n, seen) {
    const kids = N.kids(), main = N.$('.gx-main', el), panel = N.$('.gx-side', el), cat = N.cats[n.c], root = n.i === 'nigeria';
    N.$('.crumb', el).innerHTML = '<a href="#galaxy">Galaxy</a>, <a href="#galaxy-' + cat.i + '">' + cat.n + '</a>' + (n.f ? ', <a href="#galaxy-' + N.themes[0].i + '">' + N.themes[0].n + '</a>' : '');
    N.$$('.gx-cats a', el).forEach(a => { if (a.getAttribute('href') === '#galaxy-' + cat.i) a.setAttribute('aria-current', 'true'); });

    /* connections, by category; the middle of the galaxy is joined to its nine arms */
    const links = root ? N.cats.map((c, k) => ({ a: n, b: { c: k, n: c.n }, l: ['', kids ? c.k : c.s], auto: 'root', to: 'galaxy-' + c.i, m: '' })) : n.e.slice();
    const mates = n.p ? N.colleagues(n.p).filter(p => !links.some(e => N.other(e, n).i === p.i)) : [];
    const groups = N.cats.map((c, k) => ({ k, c, all: links.filter(e => N.other(e, n).c === k).sort((a, b) => N.weight(b, n) - N.weight(a, n)) }));
    mates.slice(0, 5).forEach(m => groups[5].all.push({ a: n, b: G.by[m.i], l: ['', 'in office at the same time'], auto: 'mate', A: 9999 }));
    const full = groups.filter(x => x.all.length), all = full.flatMap(x => x.all), open = N.memo.open = N.memo.open || {}; let two = false;
    const time = (a, b) => (a.A == null ? 9998 : a.A) - (b.A == null ? 9998 : b.A);

    const line = root ? 'The country in the middle of it all' : N.starLine(n), dates = root || n.era ? '' : n.c === 5 ? lifespan(n) : N.when(n.w).replace(/^./, x => x.toUpperCase());
    /* an amount that the words already give is not said twice */
    const own = n.s ? new RegExp(' of (the )?' + n.n.replace(/[^\w ]/g, '.')) : null, link = e => (own ? N.relation(e, n).replace(own, '') : N.relation(e, n));
    const told = e => { const d = e.m.match(/[\d.,]*\d/); return d && N.relation(e, n).includes(d[0].replace(/\.0+$/, '')); };
    const leaf = function (e) { const o = N.other(e, n); return '<li class="' + (e.q ? 'q' : '') + '"><a href="#' + (e.to || 'star-' + o.i) + '" data-e="' + all.indexOf(e) + '"><span class="orb">' + (o.p ? N.face(o.p) : N.motif(o.c)) + '</span><span class="say"><b>' + esc(bare(o)) + '</b><small>' + esc(link(e)) + (e.m && !told(e) ? ', <em>' + esc(e.m) + '</em>' : '') + '</small></span></a></li>'; };
    main.innerHTML = '<div class="mm' + (root ? ' root' : '') + '" style="--c:' + cat.c + '"><svg class="mm-wires" aria-hidden="true"></svg><div class="mm-mid"><span class="orb">' + (n.p ? N.face(n.p, true) : N.motif(n.c)) + '</span><div class="mm-name"><h1>' + esc(bare(n)) + '</h1><p>' + esc(line) + '</p></div></div><div class="mm-col l"></div><div class="mm-col r"></div></div>' +
      '<ul class="mm-key">' + (root ? '' : '<li><i class="line"></i>a record shows it</li>') + (links.some(e => e.q) ? '<li><i class="line broken"></i>claimed, or in dispute</li>' : '') + '</ul>';
    const map = N.$('.mm', main), cols = N.$$('.mm-col', main);

    function lay(first) {
      two = main.clientWidth >= 660; map.classList.toggle('fan', two);
      let cap = 9; const few = x => (x.all.length <= cap + 1 ? x.all.length : cap), seen = x => (open[x.k] ? Math.min(60, x.all.length) : few(x));
      /* the groups are shared out so that both sides are about as long; the first half stands on the right, as the arms run in the sky */
      const share = function (h) { const sum = h.reduce((s, x) => s + x, 0); let cut = h.length, best = 1e9, run = 0; h.forEach((x, i) => { run += x; const d = Math.abs(sum - 2 * run); if (d < best) { best = d; cut = i + 1; } }); return [cut, (sum + best) / 2]; };
      /* and each group shows fewer entries at first when the map would not fit in the window */
      const room = Math.max(8, Math.min(12, (innerHeight - 250) / 62)), long = () => (two ? share(full.map(x => few(x) + 0.85))[1] > room : full.reduce((s, x) => s + few(x), 0) > 14);
      while (cap > (full.length > 6 ? 2 : 3) && long()) cap--;
      const html = full.flatMap(function (x) {
        const show = x.all.slice(0, seen(x)).sort(time), more = x.all.length - show.length, half = two && full.length === 1 && show.length > 3 ? Math.ceil(show.length / 2) : show.length;
        const part = (list, head) => ({ h: list.length + 0.85, t: '<section class="mm-g" style="--c:' + x.c.c + '" data-k="' + x.k + '">' + (root ? '' : head) + '<ul>' + list.map(leaf).join('') + '</ul></section>' });
        const head = '<div class="mm-h"><h2>' + esc(x.c.n) + '</h2>' + (more ? (open[x.k] ? '<span>' + N.commas(more) + ' more in the records</span>' : '<button type="button" data-more="' + x.k + '">' + N.commas(more) + ' more</button>') : '') + '</div>';
        /* a star with one kind of connection has them on both sides */
        return half < show.length ? [part(show.slice(0, half), head), part(show.slice(half), '<div class="mm-h"><h2>' + esc(x.c.n) + '</h2></div>')] : [part(show, head)];
      });
      const cut = two ? share(html.map(x => x.h))[0] : html.length;
      cols[1].innerHTML = html.slice(0, cut).map(x => x.t).join(''); cols[0].innerHTML = html.slice(cut).map(x => x.t).join('');
      /* on a phone the text of the star stands beside the stem, before the leaves */
      if (two) panel.prepend(about); else N.$('.mm-mid', map).after(about);
      N.faces(map); wire(first);
    }
    const wire = first => N.wires(map, first);

    /* ---------- what the records say ---------- */
    const src = x => { const s = G.src[x]; return s ? '<a href="' + esc(s[1]) + '">' + esc(s[0]) + '</a>' : ''; };
    const olds = list => list.flatMap(s => s.x).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3).map(x => '<a data-src="' + x + '" href="#about">Source ' + (x + 1) + '</a>');
    const from = refs => (kids || !refs.length ? '' : '<p class="from">' + (refs.length === 1 ? 'Source: ' : 'Sources: ') + refs.join('; ') + '</p>');
    function rec(e) {
      const o = N.other(e, n), y = e.auto ? '' : N.when(e.w), said = e.t ? [e.t] : (e.says || []).slice(0, 4).map(s => s.t), more = (e.more || []).map(s => s.t).filter(t => t !== e.t).slice(0, 3);
      return '<li data-r="' + all.indexOf(e) + '" class="' + (e.q ? 'q' : '') + '"><h4>' + N.motif(o.c) + '<a href="#star-' + o.i + '">' + esc(bare(o)) + '</a></h4>' + (e.auto && e.auto !== 'event' ? '' : '<p class="rel">' + esc(N.relation(e, n)) + (y ? ', ' + y : '') + (e.m && !told(e) ? ', <em>' + esc(e.m) + '</em>' : '') + '</p>') +
        (e.q ? '<p class="doubt">' + (kids ? 'Not everyone agrees on this.' : 'Claimed, or in dispute') + '</p>' : '') + said.concat(more).map(t => '<p>' + N.rich(t) + '</p>').join('') + from((e.x || []).map(src).concat(olds((e.says || []).concat(e.more || [])))) + '</li>';
    }
    function recs(x) {
      const own = x.all.filter(e => e.auto !== 'mate'), hand = own.filter(e => !e.auto).sort(time), rest = own.filter(e => e.auto), some = rest.slice(0, open['r' + x.k] ? 9999 : hand.length > 6 ? 0 : 6).sort(time), more = rest.length - some.length;
      return own.length ? '<section class="gx-recs" data-k="' + x.k + '"><h3>' + esc(x.c.n) + ' <i class="num">' + N.commas(own.length) + '</i></h3><ul>' + hand.concat(some).map(rec).join('') + '</ul>' + (more ? '<button type="button" class="btn lite" data-rest="' + x.k + '">Show ' + N.commas(more) + ' more</button>' : '') + '</section>' : '';
    }
    const page = n.go && !root ? '<p><a class="btn" href="#' + n.go + '"' + (n.ev ? ' data-ev="' + n.ev.d + '"' : '') + '>' + (n.p ? 'Read the article' : n.ev ? 'See it in the timeline' : 'Open its page') + '</a></p>' : '';
    /* the chapters of the history from 1914 to the Biafran war in which this star has a part */
    const past = root ? [] : n.p ? N.told.person(n.i) : N.told.star(n.i), tale = n.ev ? N.told.day(n.ev.d) : past.slice(0, 6).map(x => '<a href="#h-' + x[0].i + '">' + esc(x[0].t) + '</a>');
    const book = tale.length ? '<p class="gx-hist">In the history from 1914 to the Biafran war: ' + tale.join('; ') + (past.length > 6 ? ' and ' + (past.length - 6) + ' more' : '') + (/\?<\/a>$/.test(tale[tale.length - 1]) && past.length < 7 ? '' : '.') + '</p>' : '';
    panel.innerHTML = '<section class="gx-about">' + (dates && !line.includes(dates.replace(/^\D+/, '').slice(0, 4)) ? '<p class="gx-date num">' + esc(dates) + '</p>' : '') + '<div class="gx-text">' + (n.p && n.p.x ? '' : N.starText(n, kids)) + '</div>' + (n.own ? from((n.own.x || []).map(src)) : '') + page + book + '</section>' +
      (root ? '<section><h2>' + (kids ? 'Big stars' : 'The best connected stars') + '</h2><ul class="gx-list">' + G.all.filter(x => x !== n).sort((a, b) => b.d - a.d).slice(0, 12).map(x => item(x, N.starLine(x))).join('') + '</ul></section>'
        : '<section><h2>' + (kids ? 'What we know' : 'What the records say') + '</h2>' + (n.e.length ? '' : '<p>No connection has been written down for this star yet.</p>') + '<div class="gx-all">' + full.map(recs).join('') + '</div></section>') +
      (mates.length ? '<section><h2>' + (kids ? 'Worked at the same time' : 'In office at the same time') + '</h2><ul class="chips">' + mates.slice(0, 14).map(p => '<li><a href="#star-' + p.i + '">' + esc(p.n.replace(/ \(.*\)/, '')) + '</a></li>').join('') + '</ul></section>' : '');
    const tell = s => { const t = N.$('.gx-text', el); if (t) t.innerHTML = N.starText(n, kids, s); };
    if (n.p && n.p.x) N.extra('stories.json').then(a => tell(a.find(x => x.i === n.i))).catch(() => tell(null));
    const names = () => { if (N.$('[data-src]', panel)) N.extra('sources.json').then(function (S) { N.sources = S; N.$$('[data-src]', panel).forEach(a => { const s = S[+a.dataset.src]; a.textContent = s[0]; a.href = s[1]; a.removeAttribute('data-src'); }); }).catch(() => 0); };
    const about = N.$('.gx-about', panel); about.addEventListener('click', e => { const ev = e.target.closest('[data-ev]'); if (ev) N.state.event = ev.dataset.ev; });
    names(); lay(!seen);

    /* the wire, the leaf and the record of one connection light up together */
    const show = i => { map.classList.toggle('one', i !== ''); N.$$('[data-e]', map).forEach(x => x.classList.toggle('on', x.dataset.e === i)); N.$$('[data-r]', panel).forEach(x => x.classList.toggle('on', x.dataset.r === i)); };
    const over = (box, sel, key) => { ['pointerover', 'focusin'].forEach(k => box.addEventListener(k, e => { if (e.pointerType === 'touch') return; const a = e.target.closest(sel); show(a ? a.dataset[key] : ''); })); ['pointerleave', 'focusout'].forEach(k => box.addEventListener(k, () => show(''))); };
    over(map, 'a[data-e]', 'e'); over(panel, '[data-r]', 'r');
    map.addEventListener('click', function (e) {
      const b = e.target.closest('[data-more]'); if (!b) return;
      const key = +b.dataset.more, sel = '.mm-g[data-k="' + key + '"] a', had = N.$$(sel, map).length; open[key] = true; lay(false);
      const a = N.$$(sel, map)[had]; if (a) a.focus({ preventScroll: true });
    });
    panel.addEventListener('click', function (e) {
      const b = e.target.closest('[data-rest]');
      if (b) { const x = full.find(q => q.k === +b.dataset.rest), sec = b.closest('section'), t = document.createElement('div'); open['r' + x.k] = true; t.innerHTML = recs(x); sec.replaceWith(t.firstChild); names(); }
    });
    let eye = null, wide = main.clientWidth;
    if ('ResizeObserver' in window) { eye = new ResizeObserver(() => { if (Math.abs(main.clientWidth - wide) > 1) { wide = main.clientWidth; lay(false); } else wire(false); }); eye.observe(map); }
    return () => { if (eye) eye.disconnect(); };
  }
})();
