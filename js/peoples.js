/* The ethnic groups of Nigeria: the tree of their languages, the list from A to Z, and a page for each of them. The third view of the
   same page, the map, stands in languages.js, with an address of its own. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  const bare = p => p.n.replace(/ \(.*\)/, ''), state = i => (i === 'fct' ? 'Abuja' : N.places[i].n);
  const VANGUARD = 'https://allafrica.com/stories/201705110011.html';
  const FAM = { 'Niger-Congo': 'f-nc', 'Afro-Asiatic': 'f-aa', 'Nilo-Saharan': 'f-ns' };

  /** the file is fetched once, by the first page that needs it; N.nat is what it holds */
  N.nations = () => N.extra('peoples.json').then(function (d) {
    if (N.nat) return N.nat;
    d.by = {}; d.count = d.t.map(() => 0);
    d.p.forEach(function (p) {
      d.by[p.i] = p; p.key = N.plain([p.n, p.l].concat(p.o || [], p.a || [], p.b || []).join(' '));
      for (let i = p.t; i >= 0; i = d.t[i][0]) d.count[i]++;
    });
    d.way = p => { const o = []; for (let i = p.t; i > 0; i = d.t[i][0]) o.unshift(i); return o; };
    const at = new Map(d.p.map(p => [p, N.plain(p.n)])), folk = new Map(); d.p.sort((a, b) => (at.get(a) < at.get(b) ? -1 : 1));
    /** everyone in a branch */
    d.inside = function (i) { if (!folk.has(i)) folk.set(i, d.p.filter(function (p) { let k = p.t; while (k > 0 && k !== i) k = d.t[k][0]; return k === i; })); return folk.get(i); };
    return (N.nat = d);
  });
  const chip = p => '<li><a href="#n-' + p.i + '">' + esc(p.n) + '</a></li>';
  /** the names after the first ones */
  const rest = list => '<details class="nat-more"><summary>Show the other ' + list.length + '</summary><ul class="chips">' + list.map(chip).join('') + '</ul></details>';

  /* ---------- the tree ---------- */
  /** draws the tree of the peoples in list and returns it; open is the set of open branches, now an id to mark */
  function plant(box, list, open, now) {
    const d = N.nat, T = d.t, kids = T.map(() => []), folk = T.map(() => []), cnt = T.map(() => 0);
    list.forEach(p => { folk[p.t].push(p); for (let i = p.t; i >= 0; i = T[i][0]) cnt[i]++; });
    T.forEach((t, i) => { if (i && cnt[i]) kids[t[0]].push(i); });
    kids.forEach(k => k.sort((a, b) => cnt[b] - cnt[a] || (T[a][1] < T[b][1] ? -1 : 1)));
    /* a branch that leads only to one other branch is drawn as one step */
    const chain = function (i) { const c = [i]; while (i && kids[i].length === 1 && !folk[i].length) c.push(i = kids[i][0]); return c; };
    const W = box.parentElement.clientWidth, narrow = W < 720, lines = [], html = [], pen = document.createElement('canvas').getContext('2d');
    const make = function (i, c) {
      const ch = i ? chain(i) : [0], e = ch[ch.length - 1];
      if (i) { if (T[i][0] === 0) c = FAM[T[i][1]] || 'f-no'; } else c = 'f-all';
      const full = ch.map(j => T[j][1]).join(' › '), n = { id: e, c, full, name: full.length > 34 && ch.length > 2 ? T[ch[0]][1] + ' › … › ' + T[e][1] : full, up: i ? T[T[i][0]][1] : '', n: cnt[e], open: open.has(e), k: [] };
      if (n.open) n.k = kids[e].map(j => make(j, c)).concat(folk[e].map(p => ({ c, p, name: p.n, k: [] })));
      return n;
    };
    const thick = n => (narrow ? 2.5 : 1.5 + Math.sqrt(n) * 0.72).toFixed(1);
    const put = (n, x, y, extra) => '<li style="left:' + Math.round(x) + 'px;top:' + Math.round(y) + 'px' + (extra || '') + '" class="' + n.c + '">' + (n.p
      ? '<a href="#n-' + n.p.i + '"' + (n.p.i === now ? ' class="now"' : '') + '>' + esc(n.name) + (n.p.q ? '<b title="Exact branch not known"> ?</b>' : '') + '</a>'
      : '<button type="button" data-b="' + n.id + '" aria-expanded="' + n.open + '"' + (n.full === n.name ? '' : ' title="' + esc(n.full) + '"') + ' aria-label="' + esc(n.name + ' ' + n.n + (n.n === 1 ? ' people' : ' peoples') + (n.full === n.name ? '' : ', ' + n.full) + (n.up ? ', a branch of ' + n.up : '')) + '">' + esc(n.name) + ' <span>' + n.n + '</span></button>') + '</li>';
    const root = make(0); let y = 18, wide = 0;
    if (narrow) {
      /* on a narrow screen every name has a line of its own, and the branches run down the left side */
      box.innerHTML = '<ul class="slim"></ul>'; const ul = box.firstChild, flat = [];
      const walk = (n, x, up) => { const me = flat.push({ n, x, up }) - 1; n.k.forEach(k => walk(k, x + Math.min(20, W / 18), me)); };
      walk(root, 0, -1);
      ul.innerHTML = flat.map(f => put(f.n, f.x, 0, ';max-width:' + Math.round(W - f.x) + 'px')).join('');
      const high = [...ul.children].map(li => li.offsetHeight);
      flat.forEach(function (f, i) {
        f.y = y; ul.children[i].style.top = Math.round(y - 18) + 'px'; y += Math.max(34, high[i] + 2);
        if (f.up >= 0) { const u = flat[f.up], a = u.x + 16; lines.push([f.n.c, 2.5, 'M' + a + ',' + (u.y + 12) + 'V' + (f.y - 9) + 'Q' + a + ',' + f.y + ' ' + (a + 7) + ',' + f.y]); }
      });
      wide = W;
    } else {
      const face = getComputedStyle(box).fontFamily;
      const go = function (n, x) {
        pen.font = (n.p ? '400' : '700') + ' 16px ' + face;
        const w = pen.measureText(n.name + (n.p ? (n.p.q ? ' ?' : '') : '  ' + n.n)).width + (n.p ? 16 : 48), at = html.push('') - 1; let my;
        n.x = x; n.w = w; wide = Math.max(wide, x + w);
        if (n.k.length) {
          const nx = x + w + 34 + Math.min(60, n.k.length * 3), ys = n.k.map(k => go(k, nx)), a = x + w - 6, b = nx + 3, m = (a + b) / 2;
          my = (ys[0] + ys[ys.length - 1]) / 2;
          n.k.forEach((k, i) => lines.push([k.c, +thick(k.p ? 1 : k.n), 'M' + a.toFixed(1) + ',' + my + 'C' + m.toFixed(1) + ',' + my + ' ' + m.toFixed(1) + ',' + ys[i] + ' ' + b.toFixed(1) + ',' + ys[i]]));
        } else { my = y; y += n.p ? 30 : 36; }
        html[at] = put(n, x, my - 18); return my;
      };
      go(root, 0); box.innerHTML = '<ul>' + html.join('') + '</ul>';
    }
    box.style.height = Math.round(y) + 'px'; box.style.width = narrow ? '' : Math.ceil(wide) + 'px';
    box.insertAdjacentHTML('afterbegin', '<svg width="' + Math.ceil(wide) + '" height="' + Math.round(y) + '" aria-hidden="true">' + lines.reverse().sort((a, b) => b[1] - a[1]).map(l => '<path class="' + l[0] + '" stroke-width="' + l[1] + '" d="' + l[2] + '"/>').join('') + '</svg>');
    return root;
  }
  /** the branches that stand open at first */
  const usual = () => new Set(N.nat.t.map((t, i) => i).filter(i => !i || N.nat.t[i][0] === 0 || N.nat.count[i] >= 430));

  /* ---------- the page of all of them ---------- */
  /** the row of buttons that leads from one view to the other; the map has an address of its own, and what was asked goes along */
  N.nationViews = on => '<div class="nat-view" role="group" aria-label="How to show them">' + [['tree', 'Language tree'], ['az', 'A to Z'], ['map', 'Map']].map(v => '<button type="button" class="btn" data-v="' + v[0] + '" aria-pressed="' + (v[0] === on) + '">' + v[1] + '</button>').join('') + '</div>';
  N.pages.peoples = function (el, arg) {
    const kids = N.kids(), memo = N.memo, again = memo.seen; let alive = true, leave = () => 0;
    el.innerHTML = '<div class="wrap page nat"><h1>Ethnic groups of Nigeria</h1><p class="nat-lead">' + (kids
      ? 'Nigeria is home to hundreds of peoples. Many have a language of their own. This tree shows which languages belong together, like a family. Press a plus sign to open a branch, or look at the map.'
      : 'This list names 610 peoples, also called tribes or ethnic groups, and shows how their languages are related. Open a branch to follow a language family down to its smallest groups, read the names from A to Z, or see on the map where each language is at home.') + '</p><div class="nat-in"><p class="wait">Opening the tree.</p></div></div>';
    N.nations().then(function (d) {
      if (!alive) return;
      const f = memo.nat = memo.nat || Object.assign({ q: '', s: '', view: 'tree', open: null, az: '' }, N.state.nat), one = arg && d.by[arg];
      N.state.nat = null;
      if (one && !again) { f.open = [...usual()].concat(d.way(one)); f.view = 'tree'; }
      N.$('.nat-in', el).innerHTML = '<form class="filters" autocomplete="off">' + N.nationViews(f.view) + '<label>Name<input type="search" name="q" placeholder="A people or a language"></label><label class="half">State<select name="s"><option value="">Every state</option>' + N.world.states.map(s => '<option value="' + s.i + '">' + esc(state(s.i)) + '</option>').join('') + '</select></label></form>' +
        '<p class="count" role="status"></p><div class="nat-out"></div>' + below(d, kids);
      const form = N.$('.filters', el), out = N.$('.nat-out', el), count = N.$('.count', el);
      form.q.value = f.q; form.s.value = f.s;
      const pick = () => { const q = N.plain(f.q); return d.p.filter(p => (!f.s || p.s.includes(f.s)) && (!q || (' ' + p.key).includes(' ' + q) || (q.length > 3 && p.key.includes(q)))); };
      const opened = list => new Set(f.open || (list.length <= 120 ? d.t.map((t, i) => i) : usual()));
      let wait, tree = null;
      function draw(keep) {
        const list = pick(), old = N.$('.nat-box', el), left = old ? old.scrollLeft : memo.left || 0;
        N.$$('.nat-view button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === f.view));
        count.textContent = list.length ? list.length + (list.length === 1 ? ' people' : ' peoples') + (f.s ? ' in ' + (f.s === 'fct' ? 'Abuja' : state(f.s) + ' State') : '') + (f.view === 'tree' ? '. The number after a branch says how many peoples it holds.' : '') : 'No people with that name in the list. Try another spelling, or clear the state.';
        if (f.view === 'tree') {
          out.innerHTML = list.length ? '<p class="nat-do"><button type="button" class="btn lite" data-all="1">Open all</button><button type="button" class="btn lite" data-all="0">Close all</button></p><div class="nat-box"><div class="nat-tree"></div></div>' : '';
          if (!list.length) return;
          tree = plant(N.$('.nat-tree', out), list, opened(list), one && one.i);
          const box = N.$('.nat-box', out); if (keep || again) box.scrollLeft = left;
          /* an edge fades while there is more to see behind it */
          const edge = () => { const l = memo.left = box.scrollLeft; box.style.setProperty('--l', l > 12 ? '40px' : '0px'); box.style.setProperty('--r', box.scrollWidth - box.clientWidth - l > 12 ? '54px' : '0px'); };
          box.addEventListener('scroll', edge, { passive: true }); edge();
        } else {
          const by = {}; list.forEach(p => { const c = N.plain(p.n)[0].toUpperCase(); (by[c] = by[c] || []).push(p); });
          if (!by[f.az]) f.az = '';
          out.innerHTML = '<div class="az" role="group" aria-label="First letter">' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => '<button type="button" aria-pressed="' + (f.az === c) + '"' + (by[c] ? '' : ' disabled') + '>' + c + '</button>').join('') + '</div>' +
            Object.keys(by).filter(c => !f.az || c === f.az).map(c => '<section class="nat-az"><h2>' + c + '</h2><ul class="chips">' + by[c].map(chip).join('') + '</ul></section>').join('');
        }
      }
      form.addEventListener('input', function (e) { f[e.target.name] = e.target.value; f.open = null; memo.left = 0; clearTimeout(wait); wait = setTimeout(() => alive && draw(), e.target.name === 'q' ? 180 : 0); });
      form.addEventListener('submit', e => e.preventDefault());
      N.$('.nat-view', el).addEventListener('click', function (e) {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.v !== 'map') { f.view = b.dataset.v; draw(true); return; }
        /* the map opens at what was asked for here: one people, or a state */
        const list = pick(), q = N.plain(f.q), same = q && (list.length === 1 ? list[0] : list.find(p => N.plain(bare(p)) === q));
        N.go('languages' + (same ? '-' + same.i : f.s ? '-in-' + f.s : ''));
      });
      out.addEventListener('click', function (e) {
        const b = e.target.closest('[data-b]'), all = e.target.closest('[data-all]'), az = e.target.closest('.az button');
        if (az) { f.az = f.az === az.textContent ? '' : az.textContent; const c = az.textContent; draw(); N.$$('.az button', out).find(x => x.textContent === c).focus({ preventScroll: true }); }
        if (all) { f.open = all.dataset.all === '1' ? d.t.map((t, i) => i) : [0]; draw(); N.$('[data-all="' + all.dataset.all + '"]', out).focus({ preventScroll: true }); }
        if (b) {
          const set = opened(pick()), id = +b.dataset.b, top = b.getBoundingClientRect().top;
          if (set.has(id)) set.delete(id); else set.add(id);
          f.open = [...set]; draw(true);
          const n = N.$('[data-b="' + id + '"]', out); scrollBy(0, n.getBoundingClientRect().top - top); n.focus({ preventScroll: true });
          /* what has just opened moves into view when it lies too far to the right */
          const find = x => (x.id === id ? x : x.k.reduce((r, k) => r || find(k), null)), at = find(tree), box = N.$('.nat-box', out);
          if (at && at.k.length && at.k[0].w) { const end = Math.max(...at.k.map(k => k.x + k.w)) + 24; if (end > box.scrollLeft + box.clientWidth) box.scrollTo({ left: Math.min(at.x - 12, end - box.clientWidth), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
        }
      });
      draw();
      /* a turned phone or another width needs another drawing, and so do letters that arrive after it */
      const pen = document.createElement('canvas').getContext('2d'), redo = () => alive && f.view === 'tree' && draw(true);
      const size = () => ['700', '400'].reduce((n, w) => { pen.font = w + ' 16px ' + getComputedStyle(out).fontFamily; return n + pen.measureText('Niger-Congo Afizere').width; }, 0), first = size();
      let wide = innerWidth; const turn = () => { if (innerWidth !== wide) { wide = innerWidth; clearTimeout(wait); wait = setTimeout(redo, 150); } };
      addEventListener('resize', turn); leave = () => removeEventListener('resize', turn);
      document.fonts.ready.then(() => { if (size() !== first) redo(); });
      if (one && !again) { const a = N.$('.now', out); if (a) { const r = a.getBoundingClientRect(), box = N.$('.nat-box', out); scrollBy(0, r.top - innerHeight / 2); box.scrollLeft += r.left - box.clientWidth / 2; a.focus({ preventScroll: true }); } }
    }).catch(e => { console.error(e); if (alive) N.$('.nat-in', el).innerHTML = '<p>The list did not load. Check the connection and open the page again.</p>'; });
    return () => { alive = false; leave(); };
  };

  /** what stands under the tree */
  N.nationsText = below;
  function below(d, kids) {
    const n = f => d.p.filter(f).length, a = (u, t) => '<a href="' + u + '">' + t + '</a>';
    if (kids) return '<div class="nat-text"><section><h2>How many are there?</h2><p>Nobody knows for sure. The government does not ask people about it when it counts everyone. This list has 610 peoples. Other lists have fewer or more.</p></section>' +
      '<section><h2>What does the question mark mean?</h2><p>For ' + n(p => p.q) + ' peoples we do not know the exact branch of their language. They have a question mark.</p></section>' +
      '<section><h2>Is a language family like my family?</h2><p>A little. Languages in one family grew out of one older language, long ago. But people can change their language, so the tree does not tell who your ancestors were.</p></section></div>';
    return '<div class="nat-text"><section><h2>Why nobody knows the number</h2><p>Nigeria has no official list. Published counts run from 250 to over 400: ' + a('https://assets.publishing.service.gov.uk/media/57a08c97ed915d3cfd0014aa/wp18.pdf', 'a paper from Oxford') + ' names 250 as the usual figure and 374 as the count of Onigu Otite in 1990. The newspaper Vanguard printed ' + a(VANGUARD, 'a list of 371 “tribes”') + ' in 2017. Each count draws the line between a people and a branch of a people in another place.</p>' +
      '<p>Here a people is a group that at least one source lists under its own name, with a language or an identity of its own. If close relatives are taken as one, the 610 become 514. Many people prefer “people” or “ethnic group” to the word tribe.</p></section>' +
      '<section><h2>The question the census leaves out</h2><p>In 2005 the government of Olusegun Obasanjo decided that the next census would not ask about ethnic group or religion, as in 1991. The chairman of the National Population Commission, Samaila Makama, said this avoids a fight in which every group wants to look bigger.</p>' +
      '<p>Peter Akinola of the Christian Association of Nigeria told members to stay away from a count without the two questions, and the Conference of Islamic Organisations made a similar threat. Northern governors threatened a boycott if the questions were asked. (' + a('https://www.thenewhumanitarian.org/news/2005/08/08/planned-census-facing-boycott-threats', 'The New Humanitarian, 2005') + ')</p>' +
      '<p>For the census planned for May 2023 the commission left both questions out again, to keep quarrels away from the count. A few days before the start it was put off without a new date. The commission named the change of government and the mood after the elections as the reasons. Its former chairman Nasir Isa Kwarra said that nearly ₦200 billion had already been spent. Nigeria has not counted its people since 2006. (' + a('https://leadership.ng/2023-census-will-not-ask-questions-on-religion-ethnicity-npc', 'Leadership, 2022') + '; ' + a('https://21stcenturychronicle.com/revealed-why-census-was-postponed-npc', '21st Century Chronicle, 2023') + '; ' + a('https://allafrica.com/stories/202606300083.html', 'Vanguard, June 2026') + ')</p>' +
      '<p>Rita Izsák, the United Nations expert on minorities, came to Nigeria in 2014 and wrote that the country collects no data by ethnicity, religion or language. She asked for such data, with people free to say for themselves who they are. She also called the line that states draw between “indigenes” and “settlers” potentially damaging. (' + a('https://digitallibrary.un.org/record/793594/files/A_HRC_28_64_Add.2-EN.pdf', 'UN report, 2015') + ')</p></section>' +
      '<section><h2>What is still in doubt</h2><p>' + n(p => p.c.length === 1) + ' peoples are in only one source, and some of them may be a village or a dialect. For ' + n(p => p.q) + ' the exact branch of the language is not known; they have a question mark. ' + n(p => p.u) + ' live mainly in a neighbouring country, and ' + n(p => p.x) + ' have a language that is extinct or dying. Nothing has been checked with the communities themselves.</p>' +
      '<p>Many names in use were given by neighbours. Where the atlas says that a name should not be used, the page of that people says so.</p>' +
      '<p>A language tree shows how languages are related. It does not prove who a people descend from.</p></section>' +
      '<section><h2>Where scholars disagree</h2><p>Many books put most of these languages in the families Niger-Congo and Nilo-Saharan. ' + a('https://glottolog.org', 'Glottolog') + ', the catalogue this tree follows, does not accept the two as proven, only the groups inside them. It also places the Bendi, Yukuben, Tula and Waja languages, that of the Eloyi and that of the Laka of Lau in other groups than Roger Blench’s atlas does.</p>' +
      '<p>The names, states and places come mainly from that Atlas of Nigerian Languages (4th edition, 2019), read through ' + a('https://en.wikipedia.org/wiki/Languages_of_Nigeria', 'the pages of Wikipedia') + ' that copy its tables.</p></section></div>';
  }

  /* ---------- the page of one people ---------- */
  /** what the page of a people says first, and what it needs to know about the branches around it */
  function about(d, p, kids) {
    const way = d.way(p), top = d.t[way[0]][1], alone = top === 'No known relative', name = bare(p);
    /* the smallest branch that holds others too */
    let near = p.t; while (near > 0 && d.count[near] < 2) near = d.t[near][0];
    const kin = near > 0 && !alone ? d.inside(near).filter(x => x !== p) : [], few = kin.length <= 14, far = kin.length > 60;
    const st = p.s.map(i => '<a href="#s-' + i + '">' + esc(state(i)) + '</a>'), places = N.list(st) + (p.s.length > 1 ? '' : p.s[0] === 'fct' ? '' : ' State');
    const say = kids
      ? ['The ' + esc(name) + ' are one of the peoples of Nigeria. ' + (p.u ? 'Most of them live in another country, but some live in ' : 'They live in ') + places + '.', p.x ? 'Hardly anyone speaks their old language, ' + esc(p.l) + ', any more.' : 'Their language is called ' + esc(p.l) + '.' + (alone ? ' No other language in the world is known to be like it.' : far ? ' No other language in this list is close to it.' : few && kin.length ? ' It is a close relative of the ' + (kin.length > 1 ? 'languages' : 'language') + ' of the ' + N.list(kin.slice(0, 3).map(x => '<a href="#n-' + x.i + '">' + esc(bare(x)) + '</a>')) + '.' : '')]
      : ['The ' + esc(name) + ' are a people ' + (p.u ? 'with communities in ' : 'of ') + places + '. ' + (p.x ? 'Their language, ' + esc(p.l) + ', is extinct or dying, and they may now speak another one.' : alone ? 'Their language is ' + esc(p.l) + '.' : 'Their language, ' + esc(p.l) + ', belongs to the ' + esc(top) + ' family.') + (alone ? ' It has no known relative.' : '')].concat(p.k ? [esc(p.k)] : []);
    return { way, top, alone, name, near, kin, few, far, say };
  }
  /** the same sentences without links, for the search */
  N.nationSay = (p, kids) => about(N.nat, p, kids).say.map(s => s.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim());
  /** the states of a people in a few words */
  N.nationAt = p => (p.s.length > 3 ? p.s.slice(0, 2).map(state).join(', ') + ' and ' + (p.s.length - 2) + ' more states' : N.list(p.s.map(state)));

  N.pages.n = function (el, id) {
    let alive = true; const kids = N.kids();
    el.innerHTML = '<div class="wrap page"><p class="wait">Opening the page.</p></div>';
    N.nations().then(function (d) {
      if (!alive) return;
      const p = d.by[id]; if (!p) { N.pages.lost(el, 'n-' + id); return; }
      const { way, top, alone, name, near, kin, few, far, say } = about(d, p, kids);
      const facts = [[p.s.length > 1 ? 'States' : 'State', p.s.map(i => '<a href="#s-' + i + '">' + esc(state(i)) + '</a>').join(', ')], ['Language', esc(p.l)], ['Words', { hausa: 'hausa', igbo: 'igbo', yoruba: 'yoruba', fulani: 'fulfulde', kanuri: 'kanuri', tiv: 'tiv', efik: 'efik', isoko: 'isoko' }[p.i] ? '<a href="#dictionary-' + (p.i === 'fulani' ? 'fulfulde' : p.i) + '">In the dictionary</a>' : ''], ['Family', esc(top)], ['Also called', esc((p.o || []).join(', '))]].concat(kids ? [] : [['Avoid', p.a ? esc(p.a.join(', ')) + ' <span class="soft small">(not recommended by the atlas)</span>' : ''], ['Speakers', p.m ? esc(p.m) + ' <span class="soft small">(as the atlas reports it; old figures, not the population of today)</span>' : ''], ['Places', p.w ? esc(p.w) + ' <span class="soft small">(from the atlas; some areas and states have changed since)</span>' : '']]).filter(x => x[1]);
      const src = [p.z && ['https://en.wikipedia.org/wiki/' + encodeURIComponent(p.z.replace(/ /g, '_')), p.z + ', Wikipedia' + (p.c.includes('A') ? ', with the table of the Atlas of Nigerian Languages (2019)' : '')], p.g && ['https://glottolog.org/resource/languoid/id/' + p.g, 'The language in Glottolog'], p.c.includes('V') && [VANGUARD, 'Vanguard’s list of 371 “tribes”, 2017']].filter(Boolean);
      el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#peoples">Ethnic groups</a></p><h1>' + N.nice(p) + '</h1><div class="art" style="margin-top:22px"><div><div class="story">' + say.map(s => '<p>' + s + '</p>').join('') + '</div>' +
        (p.b ? '<h2>Branches of this people</h2><ul class="nat-b"><li>' + p.b.map(esc).join('</li><li>') + '</li></ul>' : '') +
        '<h2>' + (kids ? 'The family of the language' : 'Its place in the language tree') + '</h2>' + (alone ? '<p>This language stands alone. No relative of it is known.</p>' : '<ol class="nat-line ' + (FAM[top] || 'f-no') + '">' + way.map(i => '<li><span>' + esc(d.t[i][1]) + '</span><small>' + d.count[i] + (d.count[i] === 1 ? ' people' : ' peoples') + '</small></li>').join('') + '<li class="me"><span>' + esc(name) + '</span></li></ol>') +
        (p.q ? '<p>The exact branch is not known. This is the smallest group that is certain.</p>' : '') + '<p><a class="btn" href="#peoples-' + p.i + '">Show it in the tree</a> <a class="btn" href="#languages-' + p.i + '">Show it on the map</a></p>' +
        (kin.length ? '<h2>' + (kids ? 'Peoples with a related language' : 'Closest relatives by language') + '</h2>' + (far ? '<p>' + (kids ? 'No people in this list speaks a language that is close to theirs.' : 'No people in this list is close. The next wider branch, ' + esc(d.t[near][1]) + ', holds ' + kin.length + ' others.') + '</p>' : (few ? '' : '<p>All ' + kin.length + ' share the branch ' + esc(d.t[near][1]) + '.</p>') + '<ul class="chips">' + kin.slice(0, few ? 14 : 12).map(chip).join('') + '</ul>' + (few ? '' : rest(kin.slice(12)))) : '') +
        '</div><aside class="side"><section><h2>Facts</h2><dl class="facts">' + facts.map(f => '<dt>' + f[0] + '</dt><dd>' + f[1] + '</dd>').join('') + '</dl></section>' +
        (kids ? '' : '<section class="sure"><b>' + (p.c.length > 2 ? 'Found in three sources' : p.c.length === 2 ? 'Found in two sources' : 'Found in one source only') + '</b><p>' + (p.c.length > 1 ? 'The sources lean on each other in part, and nothing was checked with the community itself.' : 'This could be a people, or a village or dialect counted as one.') + '</p></section><section><h2>Sources</h2><ol class="srcs">' + src.map(s => '<li><a href="' + esc(s[0]) + '">' + esc(s[1]) + '</a></li>').join('') + '</ol></section>') + '</aside></div></div>';
      N.pictures(el, 'n-' + p.i);
    }).catch(e => { console.error(e); if (alive) el.innerHTML = '<div class="wrap page"><h1>The list did not load</h1><p>Check the connection and open the page again.</p></div>'; });
    return () => { alive = false; };
  };

  /** the peoples of a state, for the page of that state */
  N.stateNations = function (box, id) {
    N.nations().then(function (d) {
      if (!box.isConnected) return;
      const list = d.p.filter(p => p.s.includes(id)), t = id === 'fct' ? 'Abuja' : state(id) + ' State', first = list.length > 30 ? 24 : 30, one = list.length === 1;
      if (!list.length) return;
      const dl = N.$('.facts', box.closest('.page')); if (dl) dl.insertAdjacentHTML('beforeend', '<dt>Ethnic groups</dt><dd><button type="button" class="nat-jump">' + list.length + ' listed</button></dd>');
      if (dl) N.$('.nat-jump', dl).addEventListener('click', function () {
        const h = N.$('h2', box); h.focus({ preventScroll: true });
        h.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
      box.innerHTML = '<h2 tabindex="-1">Ethnic groups of ' + esc(t) + '</h2><p>' + (N.kids() ? (one ? 'This people has a home here.' : 'These peoples have a home here.') : (one ? 'One people is' : list.length + ' peoples are') + ' listed here by the sources, mostly after the places where the language is at home. Nigerians of many other groups live here too.') + ' <a href="#peoples">All ethnic groups</a>. <a href="#languages-in-' + id + '">Their languages on the map</a>.</p><ul class="chips">' + list.slice(0, first).map(chip).join('') + '</ul>' + (list.length > first ? rest(list.slice(first)) : '');
    }).catch(() => 0);
  };
})();
