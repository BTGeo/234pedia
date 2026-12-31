/* Draws woven strip cloth, thread by thread.
   Three classic Yoruba cloths carry the meaning everywhere in the encyclopedia:
   sanyan (tan) = British rule, alaari (crimson) = civilians, etu (dark indigo) = soldiers.
   The width of a strip is time in power, and the shape woven into it tells how the leader came to power. */
(function () {
  'use strict';
  const N = window.Nigeriana;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const CLOTHS = {
    B: { base: '#c4a47c', lines: ['#ebdfc9', '#9a7850', '#7b5c3b', '#d8c19f'], inlay: ['#fbf6ec', '#8c2233', '#5b4128'], strong: '#7d1c2c' },
    C: { base: '#9d1f37', lines: ['#c64a5e', '#6d1023', '#ecccba', '#b5324a'], inlay: ['#f8ebe0', '#f1c9ae', '#1c2653'], strong: '#fbeee4' },
    M: { base: '#19234d', lines: ['#31437f', '#93b8df', '#0d1430', '#27356a'], inlay: ['#d6e4f5', '#8fb5de', '#c23a52'], strong: '#dfeafa' },
    G: { base: '#1f6b52', lines: ['#4a9a7e', '#0f4735', '#d8ead9', '#2f8064'], inlay: ['#eef6ea', '#bfe0cb', '#12382c'], strong: '#eef6ea' }
  };
  for (const c of Object.values(CLOTHS)) { c.base = hex(c.base); c.lines = c.lines.map(hex); c.inlay = c.inlay.map(hex); c.strong = hex(c.strong); }

  /* The shapes woven into the cloth. Each one tells how a leader came to power.
     f says whether the thread crossing at column u, row v is laid in. Every shape is 23 threads wide; tall is its height and h adds some room below. */
  const mid = u => Math.abs(u - 11);
  const SHAPES = {
    /* Government House: sent by Britain */
    B: { tall: 19, h: 20, f: (u, v) => v < 2 || (v > 3 && v < 6) || (v < 17 && v >= 6 && mid(u) % 4 < 2) || (v >= 17 && v < 19) },
    /* star: election */
    E: { tall: 23, h: 26, f: (u, v) => { const x = mid(u), y = Math.abs(v - 11); return v < 23 && ((x <= 2 && y <= 11) || (y <= 2 && x <= 11) || (Math.abs(x - y) <= 1 && x <= 8)); } },
    /* arrows: coup */
    C: { tall: 20, h: 24, f: (u, v) => v < 20 && (mid(u) <= 1 || (v % 10 < 5 && mid(u) <= (v % 10) + 2)) },
    /* hourglass: handover */
    H: { tall: 18, h: 20, f: (u, v) => v < 18 && mid(u) <= Math.abs(9 - v) * 0.9 + 1 },
    /* lozenge: only in the cloth of the quiz, where it stands for nothing */
    Q: { tall: 21, h: 24, f: (u, v) => { const d = mid(u) + Math.abs(v - 10); return v < 21 && d <= 10 && d !== 6 && d !== 5; } }
  };
  const HOW = { B: ['Sent by Britain', 'Sent from Britain'], E: ['Election', 'Won a vote'], C: ['Coup', 'Took power by force'], H: ['Handover', 'Stepped in'] };

  /** the recipe for one strip: which warp stripes and which motifs, always the same for the same name */
  function recipe(kind, name) {
    const rnd = N.random(N.seed(name)), c = CLOTHS[kind], pick = a => a[Math.floor(rnd() * a.length)];
    const half = [];
    let at = 0;
    const edge = 2 + Math.floor(rnd() * 3);
    while (at < 90) {
      const plain = 3 + Math.floor(rnd() * 9);
      half.push([at, plain, null]); at += plain;
      const lines = 1 + Math.floor(rnd() * 3), col = pick(c.lines);
      for (let i = 0; i < lines; i++) { half.push([at, 1 + (rnd() < 0.35 ? 1 : 0), col]); at += 2 + Math.floor(rnd() * 2); }
    }
    return { c, edge, half, gap: 12 + Math.floor(rnd() * 22), start: Math.floor(rnd() * 24) };
  }
  const light = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  /** the colour of every warp thread; where a shape goes, between the threads left and right, no stripe comes close to the colour of the shape */
  function warpColours(r, n, left, right) {
    const out = new Array(n).fill(r.c.base), mid = (n - 1) / 2;
    for (const [from, len, col] of r.half) {
      if (!col) continue;
      const near = Math.abs(light(col) - light(r.c.strong)) < 60;
      for (let k = from + r.edge; k < from + r.edge + len; k++) { if (k <= mid && !(near && k >= left - 1 && k <= right)) { out[k] = col; out[n - 1 - k] = col; } }
    }
    if (n > 5) { out[0] = r.c.lines[1]; out[n - 1] = r.c.lines[1]; }
    return out;
  }

  /**
   * Weave cloth into an ImageData buffer.
   * strips: [{x, w, kind, name, shape, mask}] in device pixels; shape is a letter of SHAPES; th = thread width in device pixels.
   * mask, when given, is {n, m, on(u, v)}: a picture woven in place of the repeating motifs.
   */
  function weave(img, strips, th) {
    const W = img.width, H = img.height, px = img.data, rows = Math.ceil(H / th);
    for (const s of strips) {
      const r = recipe(s.kind, s.name), n = Math.max(1, Math.round(s.w / th)), noise = N.random(N.seed(s.name + '#'));
      const rowTone = Array.from({ length: rows }, () => 0.95 + noise() * 0.1), colTone = Array.from({ length: n }, () => 0.94 + noise() * 0.12);
      /* the plan of shapes down the strip: full size, half size in a narrow strip, none in a very narrow one */
      const band = new Array(rows).fill(null), shape = s.mask || n < 15 ? null : SHAPES[s.shape], z = n >= 26 ? 1 : 2, panel = z === 1 ? 23 : n & 1 ? 11 : 12, left = Math.floor((n - panel) / 2);
      const warp = warpColours(r, n, shape ? left : n, left + panel);
      if (shape) {
        const lay = y => { for (let v = 0; v * z < shape.h && y + v < rows; v++) if (y + v >= 0) band[y + v] = [v * z]; };
        const few = rows > 90 ? 0 : Math.max(1, Math.floor(rows / (shape.tall / z + 8)));
        /* short cloth holds whole shapes, evenly spaced; long cloth repeats them from edge to edge */
        if (few) for (let i = 0; i < few; i++) lay(Math.round(rows / few * (i + 0.5) - shape.tall / z / 2));
        else for (let y = r.start - 24; y < rows; y += Math.ceil(shape.h / z) + Math.ceil(r.gap / z)) lay(y);
      }
      const x1 = Math.min(W, Math.round(s.x + s.w));
      for (let y = 0; y < H; y++) {
        const v = Math.floor(y / th), fy = y - v * th;
        for (let x = Math.max(0, Math.round(s.x)); x < x1; x++) {
          const u = Math.max(0, Math.min(n - 1, Math.floor((x - s.x) / th))), fx = Math.round(x - s.x - u * th);
          let c = warp[u], tone, up = ((u + v) & 1) === 0, laid = false;
          if (s.mask) laid = s.mask.on(u, v, n, rows);
          else if (band[v] && u >= left && u < left + panel) laid = shape.f(z === 1 ? u - left : (u - left) * 2 + (panel & 1), band[v][0]);
          if (laid) {
            c = s.mask ? r.c.inlay[0] : r.c.strong;
            tone = rowTone[v] * (v & 1 ? 0.9 : 1.03);
            if (th > 1 && fy === th - 1) tone *= 0.84;
          } else {
            tone = colTone[u] * rowTone[v] * (up ? 1.05 : 0.86);
            if (th > 2 && fx === th - 1) tone *= 0.88;
          }
          /* soft folds, so that the cloth hangs and does not lie flat like a print */
          tone *= 1 + 0.055 * Math.sin(x / (46 * th) + Math.sin(y / (70 * th)) * 0.7) + 0.03 * Math.sin(x / (17 * th) + 1.7);
          const d = x - Math.round(s.x);
          if (d === 0) tone *= 0.55; else if (d === 1) tone *= 0.8; else if (x === x1 - 1) tone *= 0.75;
          const i = (y * W + x) * 4;
          px[i] = c[0] * tone; px[i + 1] = c[1] * tone; px[i + 2] = c[2] * tone; px[i + 3] = 255;
        }
      }
    }
    return img;
  }
  const ratio = () => Math.min(2, Math.max(1, Math.round((window.devicePixelRatio || 1) * 2) / 2));

  /** fill a canvas with strips; strips are given in CSS pixels */
  function paint(canvas, strips, thread) {
    const k = ratio(), w = canvas.clientWidth || Number(canvas.getAttribute('width')), h = canvas.clientHeight || Number(canvas.getAttribute('height'));
    if (!w || !h) return;
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    const g = canvas.getContext('2d');
    const img = g.createImageData(canvas.width, canvas.height);
    weave(img, strips.map(s => ({ ...s, x: s.x * k, w: s.w * k })), Math.max(1, Math.round((thread || 2) * k)));
    g.putImageData(img, 0, 0);
  }

  /* ---------- pictures woven from letters and shapes ---------- */
  const small = document.createElement('canvas');
  /** draw something at the size of the thread grid and read it back as a pattern of threads */
  function maskOf(n, m, draw) {
    small.width = n; small.height = m;
    const g = small.getContext('2d', { willReadFrequently: true });
    g.clearRect(0, 0, n, m); g.fillStyle = '#000'; g.strokeStyle = '#000'; g.save(); draw(g, n, m); g.restore();
    const d = g.getImageData(0, 0, n, m).data;
    return { on: (u, v) => u < n && v < m && d[(v * n + u) * 4 + 3] > 110 };
  }
  N.initials = function (name) {
    const w = name.replace(/\(.*?\)/g, '').replace(/\b(Alhaji|Chief|Sir|II|Jr)\b\.?/g, '').split(/[\s-]+/).filter(Boolean);
    return ((w[0] || '')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
  };
  N.kindOf = function (p) {
    const t = N.headline(p).t;
    if (t.o === 'colgov' || t.o === 'colreg') return 'B';
    return t.y === 'Military' ? 'M' : 'C';
  };

  /** a person's own cloth, with the initials woven into it; for someone who has no entry p holds just a name and a kind of cloth.
      With p.text the cloth carries those letters instead, such as a year; a space in them begins a new line */
  N.portrait = function (canvas, p) {
    const w = canvas.clientWidth || 160, h = canvas.clientHeight || 200, th = w < 90 ? 1 : 2;
    const n = Math.round(w / th), m = Math.ceil(h / th), rows = (p.text || N.initials(p.n)).split(' '), text = rows.reduce((a, b) => (b.length > a.length ? b : a));
    const mask = maskOf(n, m, function (g) {
      const size = Math.min(m * (rows.length > 1 ? 0.41 : 0.62), (n * 0.86) / (text.length * 0.62));
      g.font = '800 ' + size + 'px "Atkinson Hyperlegible Next", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      rows.forEach((r, i) => g.fillText(r, n / 2, m * 0.53 + (i - (rows.length - 1) / 2) * size * 0.88));
      const edge = Math.round(m * 0.1);
      for (let u = 0; u < n; u++) for (let v = 0; v < 6; v++) if (Math.abs(((u + 3) % 8) - 4) === v % 5) { g.fillRect(u, edge - 3 + v, 1, 1); g.fillRect(u, m - edge - 3 + v, 1, 1); }
    });
    const k = ratio(), t = Math.max(1, Math.round(th * k));
    canvas.width = n * t; canvas.height = m * t;
    const g = canvas.getContext('2d'), img = g.createImageData(canvas.width, canvas.height);
    weave(img, [{ x: 0, w: canvas.width, kind: p.kind || N.kindOf(p), name: p.n, mask }], t);
    g.putImageData(img, 0, 0);
  };

  /** the pictures on the nine doorways; each draws in a box 40 wide and 30 high */
  const PICTURES = {
    people: g => { for (const [x, s] of [[9, 0.8], [31, 0.8], [20, 1.15]]) { g.beginPath(); g.arc(x, 14 - 4 * s, 4.2 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, 26, 7.4 * s, 9 * s, 0, Math.PI, 0); g.fill(); } },
    states: (g, map) => { if (!map) return; const k = 29 / map.h; g.translate(20 - map.w * k / 2, 0.5); g.scale(k, k); g.fill(new Path2D(map.outline)); },
    governments: g => { g.fillRect(8, 18, 24, 3); g.fillRect(10, 21, 3, 8); g.fillRect(27, 21, 3, 8); for (const x of [6, 13, 20, 27, 34]) { g.beginPath(); g.arc(x, 9, 2.4, 0, 7); g.fill(); g.fillRect(x - 2.6, 12, 5.2, 4); } },
    assembly: g => { for (const [r, c] of [[5, 5], [9.5, 9], [14, 13]]) for (let i = 0; i < c; i++) { const a = Math.PI * i / (c - 1); g.beginPath(); g.arc(20 - Math.cos(a) * r * 1.25, 25 - Math.sin(a) * r * 1.5, 1.7, 0, 7); g.fill(); } },
    timeline: g => { g.fillRect(1, 14, 38, 2.4); for (const [x, up] of [[6, 1], [15, 0], [24, 1], [33, 0]]) { g.beginPath(); g.arc(x, 15, 3, 0, 7); g.fill(); g.fillRect(x - 1, up ? 4 : 15, 2, 11); g.fillRect(x - 3, up ? 3 : 25, 6, 2.4); } },
    day: g => { g.fillRect(9, 5, 22, 4.5); g.fillRect(13, 1.5, 2.6, 5); g.fillRect(24.4, 1.5, 2.6, 5); g.fillRect(9, 11, 2, 17); g.fillRect(29, 11, 2, 17); g.fillRect(9, 26.4, 22, 2); for (let i = 0; i < 6; i++) g.fillRect(13.4 + (i % 3) * 5, 13 + Math.floor(i / 3) * 6, 3.4, 3.8); },
    galaxy: g => { let a = 0; for (let i = 0; i < 60; i++) { a += 0.21; const r = 1 + i * 0.24; g.fillRect(20 + Math.cos(a) * r * 1.25 - 0.7, 15 + Math.sin(a) * r - 0.7, i % 5 ? 1.5 : 2.8, i % 5 ? 1.5 : 2.8); } },
    quiz: g => { g.font = '800 31px "Atkinson Hyperlegible Next", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 20, 17); },
    words: g => { g.font = '800 21px "Atkinson Hyperlegible Next", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A a', 20, 17); }
  };
  N.door = function (canvas, id, kind, map) {
    const w = canvas.clientWidth, h = canvas.clientHeight, th = 2;
    if (!w) return;
    const n = Math.round(w / th), m = Math.ceil(h / th);
    const mask = maskOf(n, m, function (g) {
      const k = Math.min(n / 46, m / 38);
      g.translate(n / 2 - 20 * k, m / 2 - 15 * k); g.scale(k, k); PICTURES[id](g, map);
    });
    const k = ratio(), t = Math.max(1, Math.round(th * k));
    canvas.width = n * t; canvas.height = m * t;
    const g = canvas.getContext('2d'), img = g.createImageData(canvas.width, canvas.height);
    weave(img, [{ x: 0, w: canvas.width, kind, name: 'door ' + id, mask }], t);
    g.putImageData(img, 0, 0);
  };

  /** cloth made of terms: one strip for each, as wide as the time in office */
  N.stripsOf = function (list, from, to, width) {
    const s = width / (to - from);
    return list.map(t => ({ x: (Math.max(from, t.A) - from) * s, w: Math.max(1, (Math.min(to, t.B) - Math.max(from, t.A)) * s), kind: t.kind, name: t.name, shape: t.how }));
  };
  /** how long a year is in a list of cloths: the longest cloth, 47 years, fills the row but for the room that is spared for words */
  N.perYear = (row, spare) => (row.clientWidth - spare) / 47;
  /** the small cloth in a row of a list: as long as the years it stands for */
  N.strip = function (c, list, from, to, spare) {
    c.style.width = Math.max(16, (to - from) * N.perYear(c.parentNode, spare)) + 'px';
    paint(c, N.stripsOf(list, from, to, c.clientWidth), 1);
  };

  /* ---------- the legend ---------- */
  N.how = (how, kids) => HOW[how] ? HOW[how][kids ? 1 : 0] : '';
  /** what colour, width and shape mean; side is Width for hanging cloth and Length for cloth that lies along a row */
  N.legend = function (side, kids) {
    const li = (sw, text) => '<li><canvas data-sw="' + sw + '" aria-hidden="true"></canvas><span>' + text + '</span></li>';
    const part = (t, s, items) => '<div><h3>' + t + '</h3><p>' + s + '</p><ul>' + items.join('') + '</ul></div>';
    return '<div class="howto">' +
      part('Colour', 'Who ruled', [li('B', 'British rule'), li('C', 'Civilians'), li('M', 'Soldiers')]) +
      part(side, kids ? 'How many years' : 'Time in power', [li('C,,1', '1 year'), li('C,,8', '8 years')]) +
      part('Shape', kids ? 'How the leader got the job' : 'How the leader came to power', [li('B,B', N.how('B', kids)), li('C,E', N.how('E', kids)), li('M,C', N.how('C', kids)), li('M,H', N.how('H', kids) + (kids ? ' when the last leader died or left' : ', when the last leader died or left'))]) + '</div>';
  };
  /** the colours alone; with a label the key belongs to plain bars and takes their shades */
  N.colours = (kinds, label) => '<ul class="key' + (label ? ' bars' : '') + '">' + (label ? '<li>' + label + '</li>' : '') + [['B', 'British rule'], ['C', 'Civilians'], ['M', 'Soldiers']].filter(x => kinds.includes(x[0])).map(x => '<li><i class="' + x[0].toLowerCase() + '"></i>' + x[1] + '</li>').join('') + '</ul>';
  /** the short legend right under a cloth: what a strip stands for, and only the colours and shapes that the cloth has */
  N.key = function (list, kids, text) {
    const shapes = [['B', 'B'], ['E', 'C'], ['C', 'M'], ['H', 'M']].filter(x => list.some(t => t.how === x[0]));
    return '<p class="keyline">' + text + '</p>' + N.colours(list.map(t => t.kind)) +
      (shapes.length ? '<ul class="key shapes"><li>' + (kids ? 'How the leader got the job:' : 'How the leader came to power:') + '</li>' + shapes.map(x => '<li><canvas data-sw="' + x[1] + ',' + x[0] + '" aria-hidden="true"></canvas><span>' + N.how(x[0], kids) + '</span></li>').join('') + '</ul>' : '');
  };
  N.paintLegend = function (el, perYear) {
    N.$$('[data-sw]', el).forEach(function (c) {
      const [kind, shape, years] = c.dataset.sw.split(',');
      if (years) c.style.width = Math.max(2, years * perYear) + 'px';
      paint(c, [{ x: 0, w: c.clientWidth, kind, name: 'legend ' + c.dataset.sw, shape }], 1);
    });
  };
  N.paint = paint;
  N.cloths = CLOTHS;
  /** the fringe along the lower edge of a hanging cloth */
  N.fringe = function (canvas, strips) {
    const k = ratio(), w = canvas.clientWidth, h = canvas.clientHeight, g = canvas.getContext('2d');
    canvas.width = w * k; canvas.height = h * k; g.scale(k, k); g.lineWidth = 1.1;
    for (const s of strips) {
      const c = CLOTHS[s.kind], rnd = N.random(N.seed(s.name + 'f'));
      for (let x = s.x + 1; x < s.x + s.w - 0.5; x += 2.2) {
        const col = rnd() < 0.3 ? c.lines[Math.floor(rnd() * 4)] : c.base, len = h * (0.45 + rnd() * 0.5), sway = (rnd() - 0.5) * 4;
        g.strokeStyle = 'rgb(' + col + ')'; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + sway, len * 0.6, x + sway * 1.3, len); g.stroke();
      }
    }
  };
})();
