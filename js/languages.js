/* The third view of the page of the ethnic groups: the map of their languages, where each one is at home, coloured by language family. The areas stand in data/languages.json, made by work/languages/. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, bare = p => p.n.replace(/ \(.*\)/, '');
  const state = i => (i === 'fct' ? 'Abuja' : N.places[i].n);
  /* families: id, name, colour, great family. The map is a sheet of paper: its colours stay the same in the dark */
  const FAM = [
    ['bc', 'Benue-Congo', '#8cc8ee', 'Niger-Congo'], ['ij', 'Ijoid', '#f08a86', 'Niger-Congo'], ['ad', 'Adamawa', '#f3a45c', 'Niger-Congo'], ['ma', 'Mande', '#d9607a', 'Niger-Congo'], ['gu', 'Gur', '#f7c9cf', 'Niger-Congo'], ['kw', 'Kwa', '#b89a5a', 'Niger-Congo'],
    ['ch', 'Chadic', '#fbe06b', 'Afro-Asiatic'], ['se', 'Semitic', '#a58ad8', 'Afro-Asiatic'],
    ['sa', 'Saharan', '#6fbf83', 'Nilo-Saharan'], ['so', 'Songhay', '#2f9c8b', 'Nilo-Saharan'], ['cs', 'Central Sudanic', '#b5d99c', 'Nilo-Saharan'],
    ['no', 'No known relative', '#c9c9c9', 'On its own']
  ];
  N.langFam = FAM;
  const HUE = {}, NAME = {}; FAM.forEach(f => { NAME[f[0]] = f[1]; HUE[f[0]] = f[2]; });
  /* what can be laid over the languages: id, name, line, on at first */
  const LAYERS = N.langLayers = [
    ['dots', 'Small languages', 'A dot where only the place is known', 1], ['mix', 'Shared land', 'Stripes where two areas overlap', 1], ['fulani', 'Fulfulde', 'Also spoken here, beside the other languages', 0], ['shuwa-arabs', 'Shuwa Arabic', 'Also spoken here, beside the other languages', 0],
    ['states', 'States', 'The borders of the 36 states and Abuja', 0], ['rivers', 'Rivers', 'The Niger, the Benue and others', 1], ['towns', 'State capitals', 'To find your way', 0], ['parks', 'National parks', 'Large parks and reserves', 0]
  ];
  const MOST = 16;

  N.pages.languages = function (el, arg) {
    const kids = N.kids(), memo = N.memo, fresh = !memo.seen; let alive = true, leave = () => 0;
    el.innerHTML = '<div class="wrap page lm"><h1>Ethnic groups of Nigeria<span class="vh">: the language map</span></h1><p class="nat-lead">' + (kids
      ? 'Which language is at home where? Each colour is a family of languages. Zoom in, and small languages appear between the big ones. Press a language to read about it.'
      : 'Where each language is at home, coloured by language family. Six names fill half of the country. Zoom in between them, above all on the hills around Jos and along the Cross River, and hundreds more appear.') + '</p><div class="lm-in"><p class="wait">Opening the map.</p></div></div>';
    Promise.all([N.extra('languages.json'), N.nations(), N.extra('map.json')]).then(function (all) {
      if (!alive) return;
      const L = all[0], d = all[1], M = all[2], home = {}, dot = {};
      L.a.forEach((a, i) => a.p.forEach(p => { if (!home[p]) home[p] = 'a' + i; }));
      L.dots.forEach((p, i) => { dot[p[0]] = 'd' + i; });
      home.fulani = 'o-fulani';
      const f = memo.lm = memo.lm || { z: 1, x: L.w / 2, y: L.h / 2, on: LAYERS.filter(l => l[3]).map(l => l[0]), fam: '', pick: '', s: '' };
      const SID = {}; N.world.states.forEach(s => { SID[s.n.replace(/ State$/, '')] = s.i; });
      const outline = M.states.map(s => ({ i: SID[s.n] || (/fct|federal|abuja/i.test(s.n) ? 'fct' : N.slug(s.n)), d: s.d }));
      const used = new Set(L.a.map(a => a.f).concat(L.dots.map(p => p[1])));
      const count = {}; L.a.forEach(a => { count[a.f] = (count[a.f] || 0) + 1; }); L.dots.forEach(p => { count[p[1]] = (count[p[1]] || 0) + 1; });
      const great = [...new Set(FAM.map(x => x[3]))];
      N.$('.lm-in', el).innerHTML =
        '<form class="filters" autocomplete="off">' + N.nationViews('map') + '<label>Name<input type="search" name="q" list="lm-names" placeholder="A people or a language" enterkeyhint="search"></label><datalist id="lm-names"></datalist><label class="half">State<select name="s"><option value="">Every state</option>' + N.world.states.map(s => '<option value="' + s.i + '">' + esc(state(s.i)) + '</option>').join('') + '</select></label><button class="btn main">Find</button></form>' +
        '<div class="lm-grid"><div class="lm-map"><div class="lm-box" tabindex="0" role="application" aria-label="Map of the languages of Nigeria. Arrow keys move it, plus and minus zoom. The search field above and the list of names below lead to each language."><svg aria-hidden="true"><defs>' +
        '<pattern id="lm-p1" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.4" height="9" fill="#5c7d1e"/></pattern><pattern id="lm-p2" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="3.4" height="9" fill="#5b3da0"/></pattern><pattern id="lm-p3" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.6" height="8" fill="#33453b"/></pattern></defs>' +
        '<g class="lm-g"></g><g class="lm-t"></g></svg><div class="lm-ctl"><button type="button" class="btn" data-z="1.7" aria-label="Zoom in">+</button><button type="button" class="btn" data-z=".588" aria-label="Zoom out">&minus;</button><button type="button" class="btn" data-z="0">Whole map</button></div></div></div>' +
        '<aside class="lm-key"><div class="lm-say" role="status"></div><h2>Legend</h2><p class="small soft">' + (kids ? 'Press a family to see only that one.' : 'Press a family to see it alone. The number counts its names on the map.') + '</p>' + great.map(g => '<h3>' + g + '</h3><ul>' + FAM.filter(x => x[3] === g && used.has(x[0])).map(x => '<li><button type="button" data-f="' + x[0] + '" aria-pressed="false"><i style="background:' + x[2] + '"></i>' + x[1] + ' <span>' + count[x[0]] + '</span></button></li>').join('') + '</ul>').join('') +
        '<h3>' + (kids ? 'More to see' : 'More signs') + '</h3><ul class="lm-sw">' + LAYERS.map(l => '<li><label><input type="checkbox" value="' + l[0] + '"' + (f.on.includes(l[0]) ? ' checked' : '') + '><i class="lm-i ' + l[0] + '"></i><span>' + l[1] + '<small>' + l[2] + '</small></span></label></li>').join('') + '</ul>' +
        '<ul class="lm-no"><li><i style="background:#ece7d8"></i><span>No language named<small>' + (kids ? 'Forest, parks, or not known' : 'Forest, reserves, or land on which the sources say nothing') + '</small></span></li><li><b>?</b><span>In doubt<small>Two sources put it in different places</small></span></li><li><i class="part"></i><span>Dotted line<small>Between parts of one language</small></span></li></ul></aside></div>' + below(kids, L, d);
      const box = N.$('.lm-box', el), svg = N.$('svg', box), g = N.$('.lm-g', svg), text = N.$('.lm-t', svg), say = N.$('.lm-say', el), form = N.$('.filters', el), tip = document.createElement('div');
      tip.className = 'b-tip'; tip.hidden = true; el.append(tip);

      /* ---- the drawing: everything in units of the map; lines keep their width when the map grows */
      g.innerHTML = '<g transform="scale(.1)"><path class="blank" d="' + L.blank + '"/>' + L.a.map((a, i) => '<path class="ar" data-k="a' + i + '" data-f="' + a.f + '" fill="' + HUE[a.f] + '" d="' + a.d + '"/>').join('') +
        L.a.map((a, i) => (a.l ? '<path class="pt" data-f="' + a.f + '" d="' + a.l + '"/>' : '')).join('') +
        '<g data-l="mix">' + L.mix.map(m => '<path class="fill" fill="url(#lm-p3)" d="' + m[2] + '"/>').join('') + '</g><path data-l="fulani" class="fill" fill="url(#lm-p1)" d="' + L.over.fulani + '"/><path data-l="shuwa-arabs" class="fill" fill="url(#lm-p2)" d="' + L.over['shuwa-arabs'] + '"/></g>' +
        '<g data-l="rivers">' + M.lakes.map(r => '<path class="lake" d="' + r.d + '"/>').join('') + M.rivers.map(r => '<path class="riv' + (r.r > 4 ? ' low' : '') + '" d="' + r.d + '"/>').join('') + '</g>' +
        '<g data-l="states">' + M.states.map(s => '<path class="st" d="' + s.d + '"/>').join('') + '</g><path class="edge" d="' + M.outline + '"/><path class="st one" d=""/><g transform="scale(.1)"><path class="now" d=""/></g>';
      N.$('#lm-names', el).innerHTML = [...new Set(L.a.flatMap(a => [a.n].concat((a.s || []).map(s => s[0]))).concat(d.p.map(bare)))].sort((a, b) => (N.plain(a) < N.plain(b) ? -1 : 1)).map(n => '<option value="' + esc(n) + '">').join('');
      const shapes = N.$$('.ar', g), one = N.$('.st.one', g), now = N.$('.now', g);
      let W = 1, H = 1, k = 1, due = 0, fly = 0, lit = null, goal = null, book = null;
      const has = l => f.on.includes(l), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
      const pen = document.createElement('canvas').getContext('2d'), wide = {};
      const face = getComputedStyle(box).fontFamily, width = s => wide[s] || (pen.font = '700 100px ' + face, wide[s] = pen.measureText(s).width / 100);
      /** pixels for one unit of the map when all of it is in view */
      const whole = () => Math.min(W / L.w, H / L.h);
      const hold = function () {
        f.z = Math.max(1, Math.min(MOST, f.z)); k = whole() * f.z; const mx = Math.min(L.w / 2, W / 2 / k), my = Math.min(L.h / 2, H / 2 / k);
        f.x = Math.max(mx, Math.min(L.w - mx, f.x)); f.y = Math.max(my, Math.min(L.h - my, f.y)); box.style.touchAction = f.z > 1.02 ? 'none' : 'pan-y';
      };
      const px = (x, y) => [(x - f.x) * k + W / 2, (y - f.y) * k + H / 2];
      function draw() {
        due = 0; if (!alive) return; hold();
        g.setAttribute('transform', 'translate(' + (W / 2 - f.x * k).toFixed(2) + ' ' + (H / 2 - f.y * k).toFixed(2) + ') scale(' + k.toFixed(4) + ')');
        N.$$('pattern', svg).forEach(p => { const t = p.getAttribute('patternTransform').replace(/ scale.*/, ''); p.setAttribute('patternTransform', t + ' scale(' + (10 / k).toFixed(3) + ')'); });
        N.$$('[data-l]', g).forEach(x => { x.style.display = has(x.dataset.l) ? '' : 'none'; });
        svg.classList.toggle('far', k < 2.2);
        const boxes = [], out = [], least = 11;
        const put = function (s, x, y, size, cls, left) {
          const w = width(s) * size, h = size * 0.86, b = left ? [x, y - h / 2, x + w, y + h / 2] : [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
          if (b[2] < 0 || b[0] > W || b[3] < 0 || b[1] > H || boxes.some(o => b[0] < o[2] + 2 && b[2] > o[0] - 2 && b[1] < o[3] + 1 && b[3] > o[1] - 1)) return false;
          boxes.push(b); out.push('<text class="' + cls + '" x="' + x.toFixed(1) + '" y="' + (y + size * 0.35).toFixed(1) + '" style="font-size:' + size.toFixed(1) + 'px' + (left ? ';text-anchor:start' : '') + '">' + esc(s) + '</text>'); return true;
        };
        const fit = (s, r, most) => { const room = r * k; return Math.min(most, room * 1.5, 6.6 * room / width(s)); };
        const seen = a => !f.fam || a === f.fam, big = Math.max(20, Math.min(44, W / 23));
        const r = Math.min(6.5, 1.3 + k * 1.2);
        if (has('dots')) L.dots.forEach(function (o, i) { if (!seen(o[1])) return; const p = px(o[2], o[3]); if (p[0] < -9 || p[0] > W + 9 || p[1] < -9 || p[1] > H + 9) return; out.push('<circle class="dot' + (f.pick === 'd' + i ? ' on' : '') + '" data-k="d' + i + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + HUE[o[1]] + '"/>'); });
        /** a dot that a name would hide: names move up or down a little for it, small ones only */
        const clear = (s, x, y, size) => { if (k < 2 && !has('towns')) return y; const w = width(s) * size / 2 + r, h = size * 0.43 + r, near = v => (k >= 2 && has('dots') && L.dots.some(o => { if (!seen(o[1])) return false; const p = px(o[2], o[3]); return Math.abs(p[0] - x) < w && Math.abs(p[1] - v) < h; })) || (has('towns') && L.towns.some(o => { const p = px(o[1], o[2]); return Math.abs(p[0] - x) < w && Math.abs(p[1] - v) < h; })); return [0, 1, -1, 1.7, -1.7].map(m => y + m * size * 0.7).find(v => !near(v)) || y; };
        if (f.pick) { const t = spotOf(f.pick); if (t) { const p = px(t.x, t.y), s = Math.max(14, Math.min(big, fit(t.n, t.r, big))); put(t.n, p[0], p[1] - (t.dot ? 14 : 0), s, 'me'); } }
        L.a.forEach(function (a, i) {
          if (!seen(a.f) || f.pick === 'a' + i) return; const s = a.n + (a.q ? ' ?' : ''), size = fit(s, a.at[2], big), p = px(a.at[0], a.at[1]);
          if (size >= least) put(s, p[0], clear(s, p[0], p[1], size), size, size > 21 ? 'xl' : '');
        });
        if (has('towns')) L.towns.forEach(t => { const p = px(t[1], t[2]); if (p[0] < 0 || p[0] > W || p[1] < 0 || p[1] > H) return; if (k > 1 || /^(Lagos|Abuja|Kano|Port Harcourt|Maiduguri|Sokoto|Jos|Enugu)$/.test(t[0])) { out.push('<rect class="town" x="' + (p[0] - 3.5) + '" y="' + (p[1] - 3.5) + '" width="7" height="7"/>'); boxes.push([p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4]); put(t[0], p[0] + 7, p[1], 12.5, 'tn', 1); } });
        if (has('parks')) L.parks.forEach(t => { const p = px(t[1], t[2]); out.push('<path class="park" d="M' + p[0].toFixed(1) + ' ' + (p[1] - 9).toFixed(1) + 'l7 14h-14z"/>'); boxes.push([p[0] - 7, p[1] - 9, p[0] + 7, p[1] + 5]); if (k > 0.9) put(t[0], p[0] + 10, p[1], 12.5, 'pk', 1); });
        L.a.forEach(a => { if (a.s && seen(a.f)) a.s.forEach(s => { const size = Math.min(17, fit(s[0], s[3], 17)), p = px(s[1], s[2]); if (size >= least && s[0] !== a.n) put(s[0], p[0], p[1], size, 'sub'); }); });
        if (has('dots') && k > 3.4) L.dots.forEach((o, i) => { if (seen(o[1]) && f.pick !== 'd' + i) { const p = px(o[2], o[3]); put(bare(d.by[o[0]]), p[0] + r + 3, p[1], 12, 'dn', 1); } });
        text.innerHTML = out.join('');
      }
      const ask = () => { if (!due) due = requestAnimationFrame(draw); };
      const spotOf = function (key) {
        if (key[0] === 'a') { const a = L.a[+key.slice(1)]; return a && { n: a.n, x: a.at[0], y: a.at[1], r: a.at[2], a }; }
        if (key[0] === 'd') { const o = L.dots[+key.slice(1)]; return o && { n: bare(d.by[o[0]]), x: o[2], y: o[3], r: 0, dot: o }; }
        return null;
      };
      const size = function () { const w = box.clientWidth; if (!w) return; W = w; H = Math.round(w < 560 ? w * L.h / L.w * 1.12 : Math.min(w * L.h / L.w, Math.max(500, innerHeight - 140))); svg.setAttribute('width', W); svg.setAttribute('height', H); box.style.height = H + 'px'; draw(); };
      function glide(z, x, y) {
        cancelAnimationFrame(fly); const from = [f.z, f.x, f.y], t0 = performance.now(), time = calm() ? 0 : 450; z = Math.max(1, Math.min(MOST, z)); goal = [z, x, y];
        const step = function (t) { if (!alive) return; const u = time ? Math.min(1, (t - t0) / time) : 1, q = u * u * (3 - 2 * u); f.z = from[0] * Math.pow(z / from[0], q); f.x = from[1] + (x - from[1]) * q; f.y = from[2] + (y - from[2]) * q; draw(); if (u < 1) fly = requestAnimationFrame(step); else goal = null; };
        step(t0 + (time ? 0 : 1));
      }
      function zoomBy(m, e) {
        cancelAnimationFrame(fly); goal = null; if (!m) { f.s = ''; form.s.value = ''; line(); glide(1, L.w / 2, L.h / 2); return; }
        const z = Math.max(1, Math.min(MOST, f.z * m)), r = box.getBoundingClientRect(), mx = e ? e.clientX - r.left - W / 2 : 0, my = e ? e.clientY - r.top - H / 2 : 0, k2 = whole() * z;
        f.x += mx / k - mx / k2; f.y += my / k - my / k2; f.z = z; tip.hidden = true; ask();
      }
      const extent = function (path, scale) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', path); p.style.visibility = 'hidden'; svg.append(p); const b = p.getBBox(); p.remove(); return { x: (b.x + b.width / 2) * scale, y: (b.y + b.height / 2) * scale, w: b.width * scale, h: b.height * scale }; };
      const frame = (b, share, most) => glide(Math.min(most, share * W / b.w / whole(), share * H / b.h / whole()), b.x, b.y);
      function family() { shapes.forEach(s => s.classList.toggle('dim', !!f.fam && s.dataset.f !== f.fam)); N.$$('.pt', g).forEach(s => s.classList.toggle('dim', !!f.fam && s.dataset.f !== f.fam)); N.$$('[data-f]', N.$('.lm-key', el)).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f.fam)); }
      function line() { const s = outline.find(o => o.i === f.s); one.setAttribute('d', s ? s.d : ''); }

      /* ---- what the box under the map says */
      const people = i => '<a href="#n-' + i + '">' + esc(d.by[i].n) + '</a>';
      const path = (p, fam) => { const w = d.way(p).map(i => d.t[i][1]); return [...new Set(w.length > 3 ? [w[0], NAME[fam]].concat(w.slice(-2)) : w)].join(' › '); };
      const mixed = i => L.mix.filter(m => m[0] === i || m[1] === i).map(m => L.a[m[0] === i ? m[1] : m[0]].n);
      function doubt(a) {
        const q = a.q, near = q[1] || [];
        return q[0] === 'places' ? 'The Atlas of Nigerian Languages puts ' + (a.p.length > 1 ? 'at least one of them' : 'it') + ' in the local government ' + (near.length > 1 ? 'areas ' : 'area ') + N.list(near.map(esc)) + ', more than 15 km from here.' : q[0] === 'state' ? 'Our list of peoples puts it in ' + N.list(near.map(i => esc(state(i)))) + ', and this area lies outside.' : 'Glottolog, a catalogue of the world’s languages, places it more than 40 km from here.';
      }
      function tell(move) {
        const key = f.pick, t = key && spotOf(key);
        now.setAttribute('d', key[0] === 'a' ? L.a[+key.slice(1)].d : key === 'o-fulani' ? L.over.fulani : '');
        if (!key) { say.innerHTML = '<p class="soft">' + (kids ? 'Press a colour or a dot on the map.' : 'Press an area or a dot to read what is known about it.') + '</p>'; return; }
        const shut = '<button type="button" class="btn lite" data-shut="1">Close</button>';
        if (key.slice(0, 2) === 'n-') { const p = d.by[key.slice(2)]; say.innerHTML = '<h2>' + esc(bare(p)) + '</h2><p>' + (kids ? 'We do not know the exact place of this language.' : 'None of the sources gives a place for this language that is exact enough for the map. ' + (p.s.length ? 'It is listed in ' + N.list(p.s.map(i => esc(state(i)))) + '.' : '')) + '</p><p>' + people(p.i) + '</p><p>' + shut + '</p>'; return; }
        if (key === 'o-fulani') { say.innerHTML = '<h2>Fulfulde</h2><p>' + (kids ? 'The language of the Fulani. It is spoken in many places, next to other languages. That is why it has stripes and no colour of its own.' : 'The language of the Fulani has no area of its own on this map. It is spoken beside other languages over most of the north, by herders on the move and in towns, so it lies over them as stripes. It belongs to the Atlantic branch of Niger-Congo.') + '</p><p>' + people('fulani') + '</p><p>' + shut + '</p>'; return; }
        if (t.dot) {
          const p = d.by[t.dot[0]];
          say.innerHTML = '<h2><i style="background:' + HUE[t.dot[1]] + '"></i>' + esc(t.n) + '</h2><p>' + (kids ? 'A small language. The dot shows about where it is spoken.' : esc(path(p, t.dot[1])) + '. ' + (t.dot[4] ? 'No source draws its area. The dot stands in the middle of the local government area that the atlas names.' : 'No source draws its area. The dot stands where Glottolog places it.')) + (p.x ? ' The language is extinct or nearly so.' : '') + '</p><p>' + (kids ? 'Read more: ' : 'People: ') + people(p.i) + '</p><p>' + shut + '</p>'; return;
        }
        const a = t.a, i = +key.slice(1), p = a.p.map(x => d.by[x]), st = [...new Set(p.flatMap(x => x.s))], m = mixed(i);
        say.innerHTML = '<h2><i style="background:' + HUE[a.f] + '"></i>' + esc(a.n) + '</h2><p>' + (kids ? 'A language of the ' + NAME[a.f] + ' family.' : (p.length ? esc(path(p[0], a.f)) : 'Niger-Congo › Benue-Congo') + '.') + (p.length === 1 && p[0].x ? ' The language is extinct or nearly so.' : '') +
          (a.in != null ? ' Land where ' + esc(L.a[a.in].n) + ' is spoken lies all around it.' : '') + (m.length ? ' Part of the land is shared with ' + N.list(m.map(esc)) + '.' : '') + (a.s && !kids ? ' The dotted lines divide its parts: ' + N.list(a.s.map(s => esc(s[0]))) + '.' : '') + '</p>' +
          (a.q ? '<p class="lm-q"><b>In doubt.</b> ' + (kids ? 'The books do not agree on where this language is spoken.' : doubt(a)) + '</p>' : '') +
          '<p>' + (p.length ? (kids ? 'Read more: ' : p.length > 1 ? 'Peoples: ' : 'People: ') + N.list(a.p.map(people)) + (kids || !st.length ? '' : '. Listed in ' + N.list(st.map(s => '<a href="#s-' + s + '">' + esc(state(s)) + '</a>')) + '.') : 'The map we drew from names this language, but our list of 610 peoples holds no people of that name.') + '</p><p>' + (!move && f.z < 2 && a.at[2] < 12 ? '<button type="button" class="btn" data-near="1">Zoom to it</button> ' : '') + shut + '</p>';
      }
      function pick(key, move) {
        f.pick = key; tell(move);
        if (move) { const t = spotOf(key); if (key === 'o-fulani') { if (!has('fulani')) { f.on.push('fulani'); N.$('[value="fulani"]', el).checked = true; } glide(1, L.w / 2, L.h / 2); } else if (t && t.dot) glide(8, t.x, t.y); else if (t) frame(extent(t.a.d, 0.1), 0.45, 9); }
        ask();
      }
      const keyOf = i => home[i] || dot[i] || 'n-' + i;
      function find(q) {
        const w = N.plain(q); if (!w) return false;
        /* every name once: the plain letters, how much less it counts than the name on the map, and where it leads */
        if (!book) { book = []; const add = (s, less, key) => book.push([N.plain(s), less, key]); L.a.forEach((a, i) => { add(a.n, 0, 'a' + i); (a.s || []).forEach(s => add(s[0], 0.1, 'a' + i)); }); d.p.forEach(p => { add(bare(p), 0.05, keyOf(p.i)); [p.l].concat(p.o || [], p.a || [], p.b || []).forEach(s => add(s, 0.2, keyOf(p.i))); }); }
        let best = [0, '']; book.forEach(function (x) { const v = x[0], s = (v === w ? 3 : v.startsWith(w) ? 2 : (' ' + v).includes(' ' + w) ? 1 : 0) - x[1]; if (s > best[0]) best = [s, x[2]]; });
        if (!best[1]) return false; f.fam = ''; family(); pick(best[1], true); return true;
      }

      /* ---- hands */
      const under = e => { const t = document.elementFromPoint(e.clientX, e.clientY), x = t && t.closest && t.closest('[data-k]'); if (x && box.contains(x)) return x.dataset.k; return ''; };
      /** a finger is wider than a dot: the nearest dot within reach counts */
      const touchDot = function (e, reach) { if (!has('dots')) return ''; const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = '', near = reach; L.dots.forEach((o, i) => { if (f.fam && o[1] !== f.fam) return; const p = px(o[2], o[3]), a = Math.hypot(p[0] - x, p[1] - y); if (a < near) { near = a; best = 'd' + i; } }); return best; };
      const down = new Map(); let moved = 0, gap = 0;
      box.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; cancelAnimationFrame(fly); goal = null; if (e.pointerType === 'mouse') box.setPointerCapture(e.pointerId); down.set(e.pointerId, e); moved = 0; gap = 0; });
      box.addEventListener('pointermove', function (e) {
        if (!down.has(e.pointerId)) {
          if (e.pointerType !== 'mouse') return; const key = e.target.closest('button') ? '' : under(e), t = key && spotOf(key); tip.hidden = !t; box.style.cursor = t ? 'pointer' : f.z > 1.02 ? 'grab' : '';
          if (lit) lit.classList.remove('over'); lit = key[0] === 'a' ? shapes[+key.slice(1)] : null; if (lit) lit.classList.add('over');
          if (!t) return; const a = t.a, fam = a ? a.f : t.dot[1];
          tip.innerHTML = '<b>' + esc(t.n) + '</b><br>' + NAME[fam] + (a && a.q ? '<br>In doubt: sources differ' : '');
          const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, e.clientX + 16)) + 'px'; tip.style.top = (e.clientY + 18 + h > innerHeight ? e.clientY - h - 12 : e.clientY + 18) + 'px'; return;
        }
        const was = down.get(e.pointerId); down.set(e.pointerId, e); tip.hidden = true;
        if (down.size === 2) { const [a, b] = [...down.values()], s = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (gap) zoomBy(s / gap, { clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }); gap = s; moved = 99; return; }
        const dx = e.clientX - was.clientX, dy = e.clientY - was.clientY; moved += Math.abs(dx) + Math.abs(dy);
        if (f.z > 1.02 && moved > 5) { f.x -= dx / k; f.y -= dy / k; ask(); }
      });
      const up = function (e) {
        if (!down.has(e.pointerId)) return; down.delete(e.pointerId); gap = 0; if (e.type !== 'pointerup' || moved > 8) return;
        const key = touchDot(e, e.pointerType === 'mouse' ? 8 : k > 2 ? 18 : 9) || under(e); pick(key === f.pick ? '' : key);
      };
      box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
      box.addEventListener('pointerleave', () => { tip.hidden = true; if (lit) { lit.classList.remove('over'); lit = null; } });
      /* the wheel zooms, but while the whole map is in view it scrolls the page, unless Ctrl is held */
      box.addEventListener('wheel', function (e) { if (f.z <= 1.02 && !e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomBy(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006), e); }, { passive: false });
      box.addEventListener('dblclick', e => { if (!e.target.closest('button')) zoomBy(2, e); });
      box.addEventListener('keydown', function (e) {
        if (e.target !== box) return; const s = 70 / k, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
        if (m && f.z > 1.02) { f.x += m[0]; f.y += m[1]; ask(); e.preventDefault(); } if (e.key === '+' || e.key === '=') zoomBy(1.5); if (e.key === '-') zoomBy(0.667); if (e.key === '0') zoomBy(0); if (e.key === 'Escape' && f.pick) pick('');
      });
      N.$('.lm-ctl', box).addEventListener('click', e => { const b = e.target.closest('button'); if (b) zoomBy(+b.dataset.z); });
      say.addEventListener('click', e => { if (e.target.closest('[data-shut]')) { pick(''); box.focus({ preventScroll: true }); } if (e.target.closest('[data-near]')) pick(f.pick, true); });
      N.sent(form, () => { if (!form.q.value.trim()) form.q.focus(); else if (!find(form.q.value)) say.innerHTML = '<p>No language with that name on the map. Try another spelling, or <a href="#peoples">look through the list of ethnic groups</a>.</p>'; });
      form.q.addEventListener('input', e => { if (e.inputType === 'insertReplacementText' || !e.inputType) find(form.q.value); });
      form.s.value = f.s;
      /* the other two views open with the name and the state that stand here, and the tree at the people whose language is marked on the map */
      N.$('.nat-view', form).addEventListener('click', function (e) {
        const b = e.target.closest('button'), t = f.pick && spotOf(f.pick), v = b && b.dataset.v; if (!b || v === 'map') return;
        const one = v !== 'tree' || !f.pick ? '' : f.pick === 'o-fulani' ? 'fulani' : f.pick.startsWith('n-') ? f.pick.slice(2) : t.dot ? t.dot[0] : t.a.p.length === 1 ? t.a.p[0] : '';
        N.state.nat = one ? { view: v, s: d.by[one].s.includes(form.s.value) ? form.s.value : '' } : { view: v, q: form.q.value.trim(), s: form.s.value };
        N.go('peoples' + (one ? '-' + one : ''));
      });
      form.s.addEventListener('change', function () { f.s = form.s.value; line(); const s = outline.find(o => o.i === f.s); if (s) frame(extent(s.d, 1), 0.86, 9); else glide(1, L.w / 2, L.h / 2); });
      N.$('.lm-key', el).addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { f.fam = f.fam === b.dataset.f ? '' : b.dataset.f; if (f.pick) pick(''); family(); ask(); } });
      N.$('.lm-sw', el).addEventListener('change', e => { const v = e.target.value; f.on = f.on.filter(x => x !== v); if (e.target.checked) f.on.push(v); ask(); });
      const names = N.$('.lm-list', el); if (names) names.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; f.fam = ''; family(); pick(b.dataset.k, true); box.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); box.focus({ preventScroll: true }); });
      const seeSize = new ResizeObserver(() => { if (alive && box.clientWidth && box.clientWidth !== W) size(); }); seeSize.observe(box); const turn = () => { if (W > 560) size(); }; addEventListener('resize', turn);
      leave = () => { if (goal) [f.z, f.x, f.y] = goal; seeSize.disconnect(); removeEventListener('resize', turn); cancelAnimationFrame(fly); cancelAnimationFrame(due); };
      document.fonts.ready.then(() => { if (alive) { Object.keys(wide).forEach(x => delete wide[x]); ask(); } });
      family(); line(); size(); tell();
      if (arg && fresh) { if (d.by[arg]) pick(keyOf(arg), true); else { const s = outline.find(o => 'in-' + o.i === arg); if (s) { f.s = form.s.value = s.i; line(); f.on.includes('states') || 0; frame(extent(s.d, 1), 0.86, 9); } } }
    }).catch(e => { console.error(e); if (alive) N.$('.lm-in', el).innerHTML = '<p>The map did not load. Check the connection and open the page again.</p>'; });
    return () => { alive = false; leave(); };
  };

  /** every name on the map as a button, by family: the way in for keys and for those who cannot see the map */
  function list(L, d) {
    return '<details class="nat-more lm-list"><summary>All names on the map, by family</summary>' + FAM.map(function (x) {
      const v = L.a.map((a, i) => [a.n, 'a' + i, a.f]).concat(L.dots.map((o, i) => [bare(d.by[o[0]]), 'd' + i, o[1]])).filter(y => y[2] === x[0]).sort((a, b) => (N.plain(a[0]) < N.plain(b[0]) ? -1 : 1));
      return v.length ? '<h3>' + x[1] + '</h3><ul class="chips">' + v.map(y => '<li><button type="button" data-k="' + y[1] + '">' + esc(y[0]) + '</button></li>').join('') + '</ul>' : '';
    }).join('') + '</details>';
  }
  N.langText = below;
  function below(kids, L, d) {
    const a = (u, t) => '<a href="' + u + '">' + t + '</a>', doubts = L.a.filter(x => x.q).length;
    if (kids) return list(L, d) + '<div class="nat-text"><section><h2>Are the lines real?</h2><p>No. You will not find these lines on the ground. Many people speak two or three languages, and in a big city like Lagos or Abuja you can hear them all.</p></section><section><h2>Why are there so many around Jos?</h2><p>The middle of Nigeria has hills. Many small peoples live there close together, and each kept its own language.</p></section><section><h2>What does the question mark mean?</h2><p>Two books put that language in different places. We do not know who is right.</p></section><section><h2>Where is English?</h2><p>English is the language of schools and offices. It came with British rule and is used all over the country, so it has no colour.</p></section></div>';
    return list(L, d) + '<div class="nat-text"><section><h2>How sure the lines are</h2><p>No line here was measured on the ground. The areas come from the <i>Atlas of the World’s Languages</i> of 2007, drawn small and turned into data by researchers in 2025. Read a line as “about here”. Towns are mixed everywhere, and people move: years of fighting in the north-east and the Middle Belt have emptied villages that still have their colour on this map.</p>' +
      '<p>We compared each area with the places named in the <i>Atlas of Nigerian Languages</i> of 2019 and in Glottolog. For ' + doubts + ' names they do not agree. Those carry a question mark, and the text beside the map says what the other source holds. ' + L.dots.length + ' small languages have no area in any open source and stand as dots. ' + L.none.length + ' more could not be placed at all.</p></section>' +
      '<section><h2>What the map cannot show</h2><p>Hausa is spoken as a second language far beyond the yellow land, and English and Nigerian Pidgin nearly everywhere. An area says where a language is at home. It does not say who owns the land, who came first or how many live there, although maps like this one are used in all three quarrels.</p>' +
      '<p>Families also go by different names. Linguists still argue whether Nilo-Saharan and Adamawa are families at all. How the languages are related is told in ' + a('#peoples', 'the language tree') + '.</p></section>' +
      '<section><h2>Five hundred languages, and the school speaks one</h2><p>In 2022 the government of Muhammadu Buhari decided that children should be taught in their mother tongue in the first years of school. In November 2025 the government of Bola Tinubu cancelled that, three years after it was announced, and ordered English from the first class to the university. The Minister of Education, Tunji Alausa, blamed the mother tongue for failed examinations. “This is about evidence-based governance,” he said. The ' + a('https://fmino.gov.ng/fg-reaffirms-english-as-medium-of-instruction-launches-inclusive-language-policy-to-promote-national-unity/', 'government’s own statement') + ' also names too few books and too few trained teachers, which a government might have been expected to supply.</p>' +
      '<p>The Linguistic Association of Nigeria ' + a('https://globalvoices.org/2025/12/11/nigeria-scraps-mother-tongue-education-policy/', 'answered with a petition') + ' of 999 names: the step would “jeopardize educational inclusion and equity”. The Nigerian Academy of Education ' + a('https://guardian.ng/education/mother-tongue-ban-could-collapse-nigerian-education-nae/', 'called it') + ' “permanent recolonisation”. Pupils are still to learn at least one Nigerian language as a subject.</p></section>' +
      '<section><h2>Where the map comes from</h2><p>Drawn for this encyclopedia from open data. Language areas: Glottography Consortium (2025), ' + a('https://doi.org/10.5281/zenodo.15287258', 'dataset derived from Asher and Moseley 2007') + ', ' + a('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0') + ', described by ' + a('https://doi.org/10.1038/s41597-025-05828-6', 'Ranacher and others in Scientific Data') + '; here cut at the border of Nigeria, simplified, joined by people, and without a few shapes that were plainly out of place. Dots: ' + a('https://glottolog.org', 'Glottolog') + ', CC BY 4.0. Capitals and parks: Wikidata. Rivers: Natural Earth.</p></section></div>';
  }
})();
