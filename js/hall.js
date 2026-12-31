/* The hall of the National Assembly: every seat of the Senate or of the House of Representatives in a half circle, with a name on each. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  /* the six zones as they lie on the map: the west on the left, the north at the back, the east on the right */
  const ZONES = ['South West', 'North West', 'North Central', 'North East', 'South East', 'South South'];
  const OLD = { 'bendel-state': 'South South', 'gongola-state': 'North East' };
  const RIM = 20, WALK = 6, EDGE = 3, GAP = 1.4;
  let AISLE = 7;
  const LEAST = 12;  /* names in smaller letters than this are left out, and one part of the hall opens at a time */
  const COLOUR = { PDP: 1, NPP: 1, APC: 2, NPN: 2, NRC: 2, ANPP: 3, APP: 3, GNPP: 3, ADC: 3, SDP: 4, AD: 4, AC: 4, ACN: 4, UPN: 4, LP: 5, PRP: 5, PPA: 5, NNPP: 6, APGA: 7, CPC: 7 };
  const tone = N.partyTone = y => 'y' + (COLOUR[y] || 0);
  const PARTY = { APC: 'All Progressives Congress', PDP: 'Peoples Democratic Party', LP: 'Labour Party', NNPP: 'New Nigeria Peoples Party', APGA: 'All Progressives Grand Alliance', SDP: 'Social Democratic Party', ADC: 'African Democratic Congress', YPP: 'Young Progressives Party', ADP: 'Action Democratic Party', ANPP: 'All Nigeria Peoples Party', AD: 'Alliance for Democracy', AC: 'Action Congress', ACN: 'Action Congress of Nigeria', CPC: 'Congress for Progressive Change', PPA: 'Progressive Peoples Alliance', DPP: 'Democratic Peoples Party', NPN: 'National Party of Nigeria', UPN: 'Unity Party of Nigeria', NPP: 'Nigerian Peoples Party', GNPP: 'Great Nigeria Peoples Party', PRP: 'Peoples Redemption Party', NRC: 'National Republican Convention' };
  const rad = d => d * Math.PI / 180, f1 = x => x.toFixed(1), total = l => l.reduce((a, b) => a + b, 0);

  /* ---------- who sits where ---------- */
  /** the party that the list of this Assembly gives; the All Peoples Party became the ANPP */
  N.partyAt = (t, id) => ((t.u && t.u[id]) || (t.y || '').split(', ')[0]).replace(/^APP$/, 'ANPP') || 'not known';
  /** the Senate of one Assembly: each seat once, with the person who held it last */
  function senate(id) {
    const by = {}, asm = N.asms[id], open = N.num(asm.b) > N.num(N.today);
    /* a new Senate came in October 1983 and sat for three months; only two of its members are on record, so the hall shows the Senate of 1979 */
    N.terms.forEach(t => { if (t.o === 'sen' && (t.q || []).includes(id) && !(id === 'second' && t.A > 1983.5)) (by[t.j] = by[t.j] || []).push(t); });
    return Object.values(by).flatMap(function (l) {
      l.sort((x, y) => (x.A || 0) - (y.A || 0));
      /* the list of 1979 gives two districts to two people at the same time: each of them has a seat */
      return id === 'second' && l.length > 1 && l[0].A === l[1].A ? l.map(t => [t]) : [l];
    }).map(function (l) {
      const t = l[l.length - 1], p = N.byId[t.p], place = N.places[t.s] || {}, gone = open && t.b !== 'now';
      const name = p.n.replace(/ \(.*\)/, '');
      return { p: gone ? '' : t.p, n: gone ? '' : name, short: name.split(' ').pop(), y: gone ? '' : N.partyAt(t, id), j: t.j, s: t.s, sn: place.n || '', z: place.z || OLD[t.s] || '', all: l, gone };
    });
  }
  /** the House of Representatives on its first day */
  const house = rows => rows.map(function (r) {
    const place = N.places[r[0]];
    return { p: r[5], n: r[2], short: r[3], y: r[4], j: r[1], s: r[0], sn: place.n, z: place.z, gone: !r[2], note: r[6], rep: true };
  });

  /* ---------- where the seats stand ---------- */
  /** the largest letters with which every seat still has room for a name, and the rows that go with them */
  function plan(n, blocks, R, core, most) {
    for (let size = most; size >= LEAST; size -= 0.25) {
      const pitch = size * 1.05 + GAP, need = size * 5.1 + 14, fits = [];
      for (let rows = 2; rows <= 9; rows++) {
        const room = (R - core + WALK) / rows - WALK;
        if (room < need) break;
        /* long seats first; shorter ones leave a wider first row */
        for (let len = Math.min(room, size * 9.6 + 20); len >= need; len -= 2) {
          const from = R - rows * (len + WALK) + WALK;
          let k = 0;
          for (let i = 0; i < rows; i++) k += Math.floor((Math.PI * (from + i * (len + WALK)) - (blocks - 1) * AISLE - 2 * EDGE) / pitch);
          if (k >= n) { fits.push({ size, rows, len, from }); break; }
        }
      }
      /* a hall that is filled to the front, if there is one */
      if (fits.length) return fits.find(g => g.from < core * 1.3) || fits.sort((a, b) => a.from - b.from)[0];
    }
    return null;
  }
  /** a hall without names: more rows, short seats */
  function bare(n, blocks, R, core) {
    for (let rows = 4; rows <= 14; rows++) {
      const len = (R - core + 3) / rows - 3, pitch = len * 0.72;
      let k = 0;
      for (let i = 0; i < rows; i++) k += Math.floor((Math.PI * (core + i * (len + 3)) - (blocks - 1) * AISLE - 2 * EDGE) / pitch);
      if (k >= n) return { size: 0, rows, len, from: core, walk: 3 };
    }
    return { size: 0, rows: 14, len: (R - core) / 14 - 3, from: core, walk: 3 };
  }
  /** shares n seats among parts in proportion to their room */
  function share(n, room) {
    const all = total(room), raw = room.map(x => n * x / all), out = raw.map(Math.floor);
    raw.map((x, i) => [x - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, n - total(out)).forEach(x => out[x[1]]++);
    return out;
  }
  /** places for the blocks of a hall: for each block a list of [angle, radius, width in degrees], from left to right */
  function places(sizes, g) {
    const n = total(sizes), walk = g.walk || WALK, spots = [], cuts = [0];
    sizes.forEach(k => cuts.push(cuts[cuts.length - 1] + 180 * k / n));
    sizes.forEach(function (k, b) {
      const first = b === 0, last = b === sizes.length - 1, rows = Array.from({ length: g.rows }, (_, i) => g.from + i * (g.len + walk));
      const side = r => [cuts[b] + (first ? EDGE : AISLE / 2) / r * 57.2958, cuts[b + 1] - (last ? EDGE : AISLE / 2) / r * 57.2958];
      const list = [];
      share(k, rows.map(r => Math.max(0, (side(r)[1] - side(r)[0]) * r))).forEach(function (c, i) {
        const [a, z] = side(rows[i]), step = (z - a) / c;
        for (let q = 0; q < c; q++) list.push([a + step * (q + 0.5), rows[i], step]);
      });
      spots.push(list.sort((x, y) => x[0] - y[0] || x[1] - y[1]));
    });
    return { spots, cuts };
  }

  /* ---------- drawing ---------- */
  const at = (r, a) => f1(r * Math.cos(rad(a))) + ' ' + f1(r * Math.sin(rad(a)));
  const arc = (r, a, b) => 'M' + at(r, a) + 'A' + f1(r) + ' ' + f1(r) + ' 0 ' + (b - a > 180 ? 1 : 0) + ' 1 ' + at(r, b);
  const ring = (r1, r2, a, b) => arc(r2, a, b) + 'L' + at(r1, b) + 'A' + f1(r1) + ' ' + f1(r1) + ' 0 0 0 ' + at(r1, a) + 'Z';
  const pen = document.createElement('canvas').getContext('2d');
  const wide = (text, size) => { pen.font = '400 ' + size + 'px "Atkinson Hyperlegible Next", "Segoe UI", sans-serif'; return pen.measureText(text).width; };
  /** a desk with the name and, behind it, the back of the chair */
  function seatShape(r, len, step, named) {
    const half = x => (r + x) * Math.tan(rad(step / 2)) - GAP / 2, back = named ? 7 : 0, desk = len - (back ? back + 2.5 : 0), q = named ? 3 : 2;
    const box = (x1, x2) => { const a = half(x1), b = half(x2), k = Math.min(q, a * 0.8, (x2 - x1) / 2); return 'M' + f1(x1 + k) + ' ' + f1(-a) + 'L' + f1(x2 - k) + ' ' + f1(-b) + 'Q' + f1(x2) + ' ' + f1(-b) + ' ' + f1(x2) + ' ' + f1(-b + k) + 'L' + f1(x2) + ' ' + f1(b - k) + 'Q' + f1(x2) + ' ' + f1(b) + ' ' + f1(x2 - k) + ' ' + f1(b) + 'L' + f1(x1 + k) + ' ' + f1(a) + 'Q' + f1(x1) + ' ' + f1(a) + ' ' + f1(x1) + ' ' + f1(a - k) + 'L' + f1(x1) + ' ' + f1(-a + k) + 'Q' + f1(x1) + ' ' + f1(-a) + ' ' + f1(x1 + k) + ' ' + f1(-a) + 'Z'; };
    return [box(0, desk), back ? box(len - back, len) : '', desk];
  }
  /** the longest way to write a name that fits */
  function label(s, size, room) {
    if (s.gone) return ['empty', 0];
    const first = s.n.split(' ')[0].replace(/\.$/, ''), ways = [s.n, first + ' ' + s.short, first[0] + '. ' + s.short, s.short, s.short.split('-')[0]];
    const fit = ways.find(w => wide(w, size) <= room);
    if (fit) return [fit, 0];
    const last = wide(ways[3], size) * 0.8 <= room ? ways[3] : ways[4];
    return [last, room];
  }

  /** draws one hall into a box and says how it came out */
  function draw(box, o) {
    const W = o.wide || Math.floor(box.clientWidth), n = total(o.blocks.map(b => b.list.length)), many = o.blocks.length;
    AISLE = W < 1000 || n > 300 ? 6 : 10;
    let side = false, R = Math.min(W / 2, 620, 230 + n * 4) - RIM, g = plan(n, many, R, n > 300 ? 150 : Math.max(92, Math.min(R * 0.23, 126)), 15);
    if (!g && W < 760) { side = true; R = Math.min(W, 460, 230 + n * 4) - RIM; g = plan(n, many, R, 78, 14); }  /* on a phone the hall lies on its side, so that every name still fits */
    if (!g) { side = false; R = Math.min(W / 2, 440) - RIM; g = bare(n, many, R, Math.max(54, R * 0.24)); }
    const base = side ? -90 : 180, { spots, cuts } = places(o.blocks.map(b => b.list.length), g), out = R + RIM, named = g.size > 0;
    const well = g.from - WALK - 2, foot = named && !side ? 42 : 0, w = side ? out : 2 * out, h = side ? 2 * out : out + foot;  /* foot: the platform in front of the half circle */
    const rim = o.blocks.map(function (b, i) {
      const a = base + cuts[i] + (i ? 0.35 : 0), z = base + cuts[i + 1] - (i < many - 1 ? 0.35 : 0), room = rad(z - a) * (R + 9);
      const t = [b.t, b.brief].find(x => x && wide(x, 13) * 1.04 + 8 < room);
      return '<path class="rim" d="' + ring(R + 3, out, a, z) + '"/>' + (t ? '<path id="' + o.id + i + '" d="' + arc(R + 7, a, z) + '" fill="none"/><text class="zone"><textPath href="#' + o.id + i + '" startOffset="50%">' + esc(t) + '</textPath></text>' : '');
    });
    const seats = o.blocks.map((b, i) => b.list.map(function (s, k) {
      const [a, r, step] = spots[i][k], turn = base + a, left = Math.cos(rad(turn)) < -0.001, [d1, d2, desk] = seatShape(r, g.len, step, named);
      let text = '';
      if (named) {
        const [t, squeeze] = label(s, g.size, desk - 9);
        text = '<text' + (left ? ' transform="rotate(180)" x="' + f1(-desk + 5) + '"' : ' x="' + f1(desk - 5) + '" text-anchor="end"') + ' dy=".35em"' + (squeeze ? ' textLength="' + f1(squeeze) + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + esc(t) + '</text>';
      }
      const say = (s.gone ? 'Empty seat' : s.n) + ', ' + s.j + (s.rep ? ', ' + s.sn : '') + (s.gone ? '' : ', ' + s.y);
      return '<g class="seat ' + (s.gone ? 'empty' : tone(s.y)) + (s.lead ? ' lead' : '') + '" data-i="' + s.i + '"' + (named ? ' role="button" tabindex="-1" aria-label="' + esc(say) + '"' : '') + ' style="transform:rotate(' + turn.toFixed(2) + 'deg) translateX(' + f1(r) + 'px)"><path d="' + d1 + '"/>' + (d2 ? '<path class="back" d="' + d2 + '"/>' : '') + text + '</g>';
    }).join(''));
    box.innerHTML = '<div class="h-floor' + (side ? ' side' : '') + (named ? '' : ' bare') + '" style="width:' + w + 'px;height:' + h + 'px"><svg width="' + w + '" height="' + h + '" viewBox="' + (side ? '0 ' + -out : -out + ' ' + -out) + ' ' + w + ' ' + h + '"' + (named ? ' role="group" aria-label="' + esc(o.name) + '"' : ' aria-hidden="true"') + ' style="font-size:' + g.size + 'px"><path class="floor" d="' + ring(1, R + 3, base, base + 180) + '"/><path class="well" d="' + (foot ? 'M' + f1(-well) + ' 0' + arc(well, 180, 360).replace(/^M[^A]*/, '') + 'V' + foot + 'H' + f1(-well) + 'Z' : ring(1, well, base, base + 180)) + '"/>' +
      (named ? rim.join('') + seats.join('') : rim.map((x, i) => '<g class="part" data-b="' + i + '">' + x + seats[i] + '</g>').join('')) + '</svg><div class="h-chair" style="' + (side ? 'left:0;top:' + (out - well) + 'px;width:' + (well - 3) + 'px;height:' + 2 * well + 'px' : 'left:' + (out - well) + 'px;bottom:0;width:' + 2 * well + 'px;height:' + (well + foot) + 'px') + '"></div></div>';
    return { side, named, well, foot, size: g.size, chair: N.$('.h-chair', box) };
  }

  /* ---------- the part of a page ---------- */
  /** the hall of one Assembly, with its controls and its legend */
  N.hall = function (box, id) {
    const kids = N.kids(), asm = N.asms[id], A = N.num(asm.a), B = N.num(asm.b), open = B > N.num(N.today);
    const st = N.state.hall = N.state.hall || { house: 'senate', by: 'zone', part: 1, only: '' };
    const both = id === '10', inside = t => t.A != null && t.B != null && Math.min(t.B, B) - Math.max(t.A, A) > 0.02;
    const TIP = matchMedia('(hover: hover)').matches ? 'Point at a seat and its holder comes to the middle. Click to keep that person there, and click again to let go.' : 'Press a seat to see who holds it.';
    const SAY = id === 'second' ? (kids ? 'Every state sent five senators. ' : 'Every state had five senators, big or small. ') + 'The names are those of the Senate of 1979 to 1983. ' :
      open ? (kids ? 'Every state sends three senators, and the capital sends one. ' : 'Every state has three senators, big or small, and the capital territory has one. ') + 'The names are those of today. ' :
        (kids ? 'Every state sent three senators, and the capital sent one. ' : 'Every state had three senators, big or small, and the capital territory had one. ') + 'Each seat has the name of the person who held it last in this Assembly. ';
    const memo = N.memo;
    let eye = null, dead = false, seats = [], kept = memo.seat >= 0 ? memo.seat : -1, last = 0, halls = [];
    const pick = (what, list, name) => '<div class="h-pick" role="group" aria-label="' + name + '">' + list.map(x => '<button type="button" data-' + what + '="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
    box.innerHTML = '<div class="h-tools">' + (both ? pick('house', [['senate', 'Senate <span class="num">109</span>'], ['reps', 'House of Representatives <span class="num">360</span>']], 'Which house') : '') + pick('by', [['zone', 'By state'], ['party', 'By party']], 'Order of the seats') +
      '<label class="h-state">Show one state <select></select></label></div><p class="h-say"></p><div class="h-hall"></div><div class="h-more"></div><div class="h-card" hidden></div><div class="h-one"></div><ul class="legend h-legend"></ul><p class="soft small h-note"></p>' + (both ? '<details class="h-all"><summary>All the names as a list</summary><div></div></details>' : '');
    const $ = s => N.$(s, box), hall = $('.h-hall'), more = $('.h-more'), card = $('.h-card'), all = $('.h-all');
    const reps = () => both && st.house === 'reps', chief = o => N.offices[o].t.filter(inside).pop();
    const byState = l => l.slice().sort((x, y) => (x.sn < y.sn ? -1 : x.sn > y.sn ? 1 : x.j < y.j ? -1 : 1));
    function tally(list) {
      const c = {};
      list.forEach(s => { if (!s.gone) c[s.y] = (c[s.y] || 0) + 1; });
      return Object.entries(c).sort((a, b) => (a[0] === 'not known') - (b[0] === 'not known') || b[1] - a[1]);
    }
    /** the hall cut into blocks with aisles between them: the six zones, or the parties; a very large party can be cut in two */
    function blocks(list, most) {
      if (st.by === 'party') {
        const order = (x, y) => ZONES.indexOf(x.z) - ZONES.indexOf(y.z) || (x.sn < y.sn ? -1 : x.sn > y.sn ? 1 : x.j < y.j ? -1 : 1), out = [], small = [];
        tally(list).forEach(function ([y, k]) {
          const l = list.filter(s => s.y === y).sort(order), cut = Math.ceil(k / most);
          if (k < list.length * 0.035) { small.push(...l); return; }
          share(k, Array(cut).fill(1)).reduce((from, c, i) => { out.push({ t: y + (cut > 1 ? ' ' + (i + 1) : ''), list: l.slice(from, from + c) }); return from + c; }, 0);
        });
        small.push(...list.filter(s => s.gone));
        return out.concat(small.length ? [{ t: 'Others', list: small }] : []);
      }
      const rest = list.filter(s => !ZONES.includes(s.z));
      return ZONES.map(z => ({ t: z, brief: z.replace('North ', 'N. ').replace('South ', 'S. '), list: byState(list.filter(s => s.z === z)) })).filter(b => b.list.length).concat(rest.length ? [{ t: '', list: byState(rest) }] : []);
    }

    /** draws everything again; when only the order changes, the seats glide to their new places */
    function show(order) {
      const name = reps() ? 'Seats of the House of Representatives' : 'Seats of the Senate', was = new Map(order ? N.$$('[role=button].seat', box).map(g => [g.dataset.i, g.style.transform]) : []);
      box.classList.toggle('reps', reps());
      let b = blocks(seats, 999), whole = draw(hall, { id: 'rim', name, blocks: b });
      if (!whole.named && st.by === 'party') { b = blocks(seats, 92); whole = draw(hall, { id: 'rim', name, blocks: b }); }
      if (st.part !== 'all' && st.part >= b.length) st.part = 0;
      if (st.only && st.by === 'zone') st.part = Math.max(0, b.findIndex(x => x.list.some(s => s.s === st.only)));
      halls = [whole]; whole.rest = reps() ? lead('speaker', 'Speaker of the House') : lead('senate-president', 'President of the Senate');
      more.innerHTML = '';
      if (!whole.named) {
        const every = st.part === 'all', part = b[st.part], tab = (k, t, n) => '<button type="button" data-b="' + k + '" aria-pressed="' + (k === st.part) + '">' + t + ' <span class="num">' + n + '</span></button>';
        N.$$('.part', hall).forEach(x => x.classList.toggle('on', every || +x.dataset.b === st.part));
        more.innerHTML = '<div class="h-parts" role="group" aria-label="Part of the hall">' + b.map((x, i) => tab(i, x.t, x.list.length)).join('') + tab('all', 'All names', seats.length) + '</div><div class="h-hall' + (every ? ' wide" tabindex="0" role="region" aria-label="All names in one hall, slides sideways' : '') + '"></div>';
        const room = N.$('.h-hall', more), one = every ? draw(room, { id: 'part', name, blocks: blocks(seats, 999), wide: 1240 }) :
          draw(room, { id: 'part', name: name + ', ' + part.t, blocks: st.by === 'zone' ? [...new Set(part.list.map(s => s.sn))].map(x => ({ t: x, list: part.list.filter(s => s.sn === x) })) : [part] });
        one.rest = every ? whole.rest : '<b class="h-zone">' + part.t + '</b><small>' + part.list.length + ' seats</small>';
        whole.rest = '<b class="h-zone">' + seats.length + '</b><small>seats</small>';
        room.scrollLeft = (room.scrollWidth - room.clientWidth) / 2;
        halls.push(one);
      }
      glide(was);
      halls.forEach(rest);
      $('.h-say').textContent = reps() ? (kids ? 'A state with more people has more seats here. The names are those of the first day, 13 June 2023.' : 'A state with more people has more seats here. Names and parties are those of the first day of this House, 13 June 2023.') + (whole.named ? '' : st.part === 'all' ? ' Slide the large hall sideways to read all the names.' : ' Choose a part of the hall to read its names.') + ' ' + TIP : SAY + TIP;
      const none = seats.filter(s => s.gone).length;
      $('.h-legend').innerHTML = tally(seats).map(x => '<li><i class="' + tone(x[0]) + '"></i>' + esc(PARTY[x[0]] ? PARTY[x[0]] + ', ' + x[0] : x[0]) + ' <b class="num">' + x[1] + '</b></li>').join('') + (none ? '<li><i class="empty"></i>empty seat <b class="num">' + none + '</b></li>' : '') + (seats.some(s => s.lead) ? '<li><i class="lead"></i>' + (reps() ? 'Speaker and Deputy Speaker' : 'President and Deputy President of the Senate') + '</li>' : '');
      $('.h-note').innerHTML = 'This is a drawing, not the real seating plan. ' + (st.by === 'zone' ? 'The six zones lie as on the map: the west on the left, the north at the back, the east on the right. ' : '') + (reps() ? '' : 'In the real chamber the President of the Senate gives out the seats. ') + (reps() ? 'Later changes, by courts, by new elections or by a change of party, are not in it yet.' : 'The parties are those of the lists of this Assembly, which do not say when a senator changed party.');
      N.$$('[data-house]', box).forEach(x => x.setAttribute('aria-pressed', x.dataset.house === st.house));
      N.$$('[data-by]', box).forEach(x => x.setAttribute('aria-pressed', x.dataset.by === st.by));
      const first = N.$('[role=button].seat', box); if (first) first.setAttribute('tabindex', 0);
      only();
      if (all && all.open) list();
      if (kept >= 0) meet(kept, halls[halls.length - 1]);
    }
    function glide(was) {
      if (!was.size || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const l = N.$$('[role=button].seat', box).filter(g => was.has(g.dataset.i)).map(g => [g, g.style.transform]);
      l.forEach(function (x) { x[0].style.transition = 'none'; x[0].style.transform = was.get(x[0].dataset.i); });
      box.getBoundingClientRect();
      l.forEach(function (x) { x[0].style.transition = ''; x[0].style.transform = x[1]; });
    }
    /** every name by state, for people who would rather read than look */
    function list() {
      const by = {};
      byState(seats).forEach(s => { (by[s.s] = by[s.s] || []).push(s); });
      N.$('div', all).innerHTML = Object.keys(by).map(k => roll(k, by[k])).join('');
    }
    const roll = (s, l) => '<h3><a href="#s-' + s + '">' + esc(N.places[s].n) + '</a> <span class="soft num">' + l.length + (l.length === 1 ? ' seat' : ' seats') + '</span></h3><ul class="h-list">' + l.map(x => '<li><i class="' + (x.gone ? 'empty' : tone(x.y)) + '"></i><b>' + (x.p ? '<a href="#p-' + x.p + '">' + esc(x.n) + '</a>' : x.gone ? 'empty' : esc(x.n)) + '</b> <span class="soft">' + esc(x.j) + (x.gone ? '' : ', ' + esc(x.y)) + '</span></li>').join('') + '</ul>';
    function lead(office, title) {
      const t = chief(office), p = t && N.byId[t.p];
      return p ? '<a href="#p-' + p.i + '">' + N.face(p) + '<b>' + esc(p.n.replace(/ \(.*\)/, '')) + '</b></a><small>' + title + '</small>' : '';
    }
    /** the chair in the middle goes back to the one who presides */
    function rest(h) { sit(h, h.rest); }
    /** puts someone in the middle, in smaller letters or without a picture when the half circle has no room for more */
    function sit(h, html) {
      const c = h.chair; c.innerHTML = html;
      const box = c.getBoundingClientRect(), x = h.side ? box.left : box.left + box.width / 2, y = h.side ? box.top + box.height / 2 : box.bottom - h.foot, far = (a, b) => (h.side || b < y ? Math.hypot(a - x, b - y) : Math.abs(a - x));
      const inside = () => N.$$('b, small', c).every(function (e) {
        const r = document.createRange(); r.selectNodeContents(e);
        return [...r.getClientRects()].every(q => Math.max(far(q.left, q.top + 2), far(q.right, q.top + 2)) < h.well - 1);
      }) && N.$$('.face, canvas', c).every(e => { const q = e.getBoundingClientRect(); return !q.width || far(q.left + q.width / 2, q.top + q.height / 2) + q.width / 2 < h.well; });
      ['', ' snug', ' snug lean', ' snug lean tiny'].some(k => { c.className = 'h-chair' + k; return inside(); });
      N.faces(c);
    }
    /** lights up one state */
    function only() {
      const s = st.only, l = byState(seats.filter(x => x.s === s));
      N.$$('[role=button].seat', box).forEach(x => x.classList.toggle('dim', !!s && seats[x.dataset.i].s !== s));
      $('.h-one').innerHTML = s ? roll(s, l) : '';
    }
    /** the person on a seat steps to the middle of the hall, or onto a card at the foot of a phone */
    function meet(i, h) {
      const s = seats[i], p = s.p && N.byId[s.p], now = s.all && s.all[s.all.length - 1], old = (s.all || []).slice(0, s.gone ? undefined : -1);
      N.$$('.seat', box).forEach(x => { x.classList.toggle('same', seats[x.dataset.i].s === s.s); x.classList.toggle('here', +x.dataset.i === i); x.classList.toggle('kept', +x.dataset.i === kept); });
      const name = '<b>' + (s.gone ? 'Empty seat' : esc(s.n)) + '</b>', head = p ? '<a href="#p-' + p.i + '">' + N.face(p) + name + '</a>' : name;
      const seat = esc(s.j) + (s.rep ? ', ' + (s.s === 'fct' ? 'Abuja' : esc(s.sn)) : ''), party = s.gone ? '' : '<i class="' + tone(s.y) + '"></i>' + esc(s.y) + (now ? ', ' + N.span(now.a, now.b) : '');
      const before = s.note ? esc(s.note) : old.length ? 'before: ' + old.map(t => esc(N.byId[t.p].n.replace(/ \(.*\)/, ''))).join(', ') : '';
      const lines = '<small>' + (s.lead ? s.lead + ', ' : '') + seat + '</small>' + (party ? '<small>' + party + '</small>' : '');
      const mid = h.chair.getBoundingClientRect();
      if (h.side || mid.left < 0 || mid.right > innerWidth) { card.hidden = false; card.innerHTML = '<div>' + head + lines + (before ? '<small class="soft">' + before + '</small>' : '') + '</div><button type="button" class="h-shut" aria-label="Close">×</button>'; N.faces(card); }
      else sit(h, head + lines + (before && (h.well > 104 || s.gone) ? '<small>' + before + '</small>' : ''));
    }
    function drop() {
      kept = -1; card.hidden = true; halls.forEach(h => { if (h.named) rest(h); });
      N.$$('.seat', box).forEach(x => x.classList.remove('same', 'here', 'kept'));
    }
    /** after a click the other seats can still be pointed at; the person who was clicked comes back when the pointer reaches the middle or leaves the hall */
    function back() { if (!N.$('.seat.here.kept', box)) meet(kept, halls[halls.length - 1]); }
    const seatOf = e => (e.target.closest ? e.target.closest('[role=button].seat') : null), hallOf = g => halls.find(h => h.chair.parentNode.contains(g));
    box.addEventListener('pointerover', function (e) { const g = seatOf(e); if (e.pointerType !== 'mouse') return; if (g) meet(+g.dataset.i, hallOf(g)); else if (kept >= 0 && e.target.closest('.well, .h-chair')) back(); });
    box.addEventListener('pointerout', function (e) { if (e.pointerType === 'mouse' && e.target.closest('.h-floor') && !(e.relatedTarget && box.contains(e.relatedTarget) && e.relatedTarget.closest('.h-floor'))) { if (kept >= 0) back(); else drop(); } });
    box.addEventListener('click', function (e) {
      const g = seatOf(e), b = e.target.closest('[data-house],[data-by],[data-b],.h-shut');
      if (g) { const i = +g.dataset.i; if (kept === i) drop(); else { kept = i; meet(i, hallOf(g)); } return; }
      if (!b) return;
      if (b.classList.contains('h-shut')) drop();
      else if (b.dataset.house) { st.house = b.dataset.house; st.part = 1; st.by = 'zone'; kept = -1; card.hidden = true; load(); }
      else if (b.dataset.by) { st.by = b.dataset.by; if (st.part !== 'all') st.part = st.by === 'party' ? 0 : 1; show(true); }
      else { st.part = b.dataset.b === 'all' ? 'all' : +b.dataset.b; if (st.only) { st.only = ''; $('select').value = ''; } kept = -1; card.hidden = true; show(); const x = N.$('.h-parts [aria-pressed=true]', box); if (x && b.tagName === 'BUTTON') x.focus(); }
    });
    box.addEventListener('keydown', function (e) {
      const g = seatOf(e); if (!g) return;
      const l = N.$$('[role=button].seat', g.ownerSVGElement), go = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (go) { e.preventDefault(); const x = l[(l.indexOf(g) + go + l.length) % l.length]; g.setAttribute('tabindex', -1); x.setAttribute('tabindex', 0); x.focus(); kept = -1; meet(+x.dataset.i, hallOf(x)); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kept = +g.dataset.i; meet(kept, hallOf(g)); }
      if (e.key === 'Escape') drop();
    });
    if (all) all.addEventListener('toggle', () => { if (all.open && seats.length) list(); });
    $('select').addEventListener('change', e => { st.only = e.target.value; kept = -1; card.hidden = true; show(); });
    function load() {
      (reps() ? N.extra('house.json').then(house) : Promise.resolve(senate(id))).then(function (l) {
        if (dead) return;
        seats = l; seats.forEach((s, i) => { s.i = i; });
        (reps() ? [['speaker', 'Speaker of the House'], ['deputy-speaker', 'Deputy Speaker']] : [['senate-president', 'President of the Senate'], ['deputy-senate-president', 'Deputy President of the Senate']])
          .forEach(x => { const t = chief(x[0]), s = t && seats.find(z => z.p === t.p); if (s) s.lead = x[1]; });
        const names = {}; seats.forEach(s => { if (N.places[s.s]) names[s.s] = N.places[s.s].n; });
        if (st.only && !names[st.only]) st.only = '';
        $('select').innerHTML = '<option value="">all states</option>' + Object.keys(names).sort((x, y) => (names[x] < names[y] ? -1 : 1)).map(k => '<option value="' + k + '"' + (k === st.only ? ' selected' : '') + '>' + esc(names[k]) + '</option>').join('');
        show();
      }).catch(function (e) { console.error(e); hall.innerHTML = '<p>The hall did not load. The list of names is below.</p>'; });
    }
    load();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead && seats.length) show(); });
    if ('ResizeObserver' in window) { eye = new ResizeObserver(() => { const w = box.clientWidth; if (w && w !== last) { last = w; if (seats.length) show(); } }); eye.observe(box); }
    return () => { memo.seat = kept; dead = true; if (eye) eye.disconnect(); };
  };

  /** the hall with a menu above it: the reader takes any Assembly, or steps to the one before or after, and the hall changes in its place */
  N.halls = function (box, head) {
    const memo = N.memo, kids = N.kids(), l = N.world.asms, span = a => N.span(a.a, a.b);
    let at = l.findIndex(a => a.i === memo.asm), stop = null;
    if (at < 0) at = l.length - 1;
    const step = (d, name, path) => '<button type="button" data-step="' + d + '" aria-label="' + name + '" title="' + name + '"><svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></button>';
    box.innerHTML = '<div class="h-asm" role="group" aria-label="Which Assembly">' + step(-1, 'The Assembly before', 'M10 2 2 10l8 8') + '<select aria-label="Assembly in the hall">' + l.map((a, i) => '<option value="' + i + '">' + esc(a.t) + ', ' + span(a) + '</option>').reverse().join('') + '</select>' + step(1, 'The Assembly after', 'M2 2l8 8-8 8') + '</div><p class="h-about" aria-live="polite"></p><div></div>';
    const menu = N.$('select', box), steps = N.$$('[data-step]', box);
    function show() {
      const a = l[at], now = N.num(a.b) > N.num(N.today), room = document.createElement('div'); room.className = 'hall';
      menu.value = at; steps.forEach(b => b.setAttribute('aria-disabled', !l[at + +b.dataset.step]));
      head.textContent = now ? 'Who sits where' : 'Who sat where';
      N.$('.h-about', box).innerHTML = '<a href="#a-' + a.i + '">' + (kids ? 'Read about the ' : 'More about the ') + esc(a.t) + '</a>' + (now || a.i === 'first' ? '' : '. ' + (kids ? 'This hall shows the Senate. We do not have the names of its House of Representatives yet.' : 'This hall shows the Senate. The names of its House of Representatives are still to come.'));
      box.lastChild.replaceWith(room);  /* a new box each time, so that nothing of the hall before goes on listening */
      if (a.i === 'first') {
        const n = new Set(N.terms.filter(t => t.o === 'sen' && (t.q || []).includes(a.i)).map(t => t.p)).size;
        room.innerHTML = '<p class="h-say">' + (kids ? 'This Senate had 44 members, but we have found only ' + n + ' of their names. So there is no hall to show yet.' : 'This Senate had 44 members, and only ' + n + ' of them are on record here so far. That is too few for a hall.') + '</p>';
        stop = null;
      } else stop = N.hall(room, a.i);
    }
    function turn(i) {
      if (!l[i] || i === at) return;
      if (stop) stop();
      at = i; memo.asm = l[i].i; memo.seat = -1; show();
    }
    menu.addEventListener('change', () => turn(+menu.value));
    steps.forEach(b => b.addEventListener('click', () => turn(at + +b.dataset.step)));
    show();
    return () => { if (stop) stop(); };
  };
})();
