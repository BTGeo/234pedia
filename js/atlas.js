/* The small map in an article, and the page that shows who was in charge on any day. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;

  /** the states of today whose land lay mostly in a former region or state */
  N.heirs = id => N.world.states.filter(s => s.was.some(w => w[0] === id && w[1] >= 50));

  const broken = box => e => { console.error(e); box.innerHTML = '<p class="soft">The map did not load.</p>'; };
  /** a small map of the states of today, with some places in colour */
  N.map = function (box, places) {
    return N.extra('map.json').then(function (M) {
      if (!box.isConnected) return;
      const pick = new Set();
      places.forEach(function (x) {
        /* a former region is shown by the states that its land is in today */
        if (!N.places[x] || N.places[x].state) pick.add(x); else N.heirs(x).forEach(h => pick.add(h.i));
      });
      box.innerHTML = '<svg viewBox="0 0 ' + M.w + ' ' + M.h + '" role="img" aria-label="' + esc('Map of Nigeria showing ' + N.list(places.map(u => N.unitName(u)))) + '">' + M.states.map(function (s) {
        const id = s.n === 'FCT' ? 'fct' : N.slug(s.n);
        return '<path class="st' + (pick.has(id) ? ' pick' : '') + '" d="' + s.d + '"><title>' + esc(N.unitName(id)) + '</title></path>';
      }).join('') + '</svg>';
    }).catch(broken(box));
  };

  /* ---------- who was in charge on any day ---------- */
  const stateHead = function (unit, d) {
    const posts = [];
    ['premier', 'gov', 'regov'].forEach(o => (N.posts[o + ':' + unit] || []).forEach(t => { if (t.A != null && t.B != null && t.A <= d && (t.b === 'now' || d < t.B)) posts.push(t); }));
    return posts;
  };
  const PRESETS = [['1914-01-01', 'Amalgamation'], ['1960-10-01', 'Independence'], ['1967-05-30', 'Biafra declared'], ['1979-10-01', 'Second Republic'], ['1993-06-12', 'The 12 June election'], ['1999-05-29', 'Return to democracy'], ['now', 'Today']];
  /** arg: a day of the year such as 12-31, which opens the page at the last time it came and shows what happened on it */
  N.pages.day = function (el, arg) {
    const st = N.state.day = N.state.day || { d: '1979-10-01' }, fresh = !N.memo.seen, md = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(arg) && arg !== '02-29' ? arg : '';
    if (md && fresh) st.d = (+N.today.slice(0, 4) - (md > N.today.slice(5) ? 1 : 0)) + '-' + md;
    const list = '<section class="today day-list"></section>';
    el.innerHTML = '<div class="wrap page"><h1>Any day</h1>' + (md ? list : '') + '<p>Move the slider or pick a date. The page shows who led the country, who ran each part of it, and what else had just happened.</p>' +
      '<div class="pickers"><label>Date<input type="date" class="date" min="1914-01-01" max="' + N.today + '"></label><button type="button" class="btn lite" data-by="-1">A year back</button><button type="button" class="btn lite" data-by="1">A year on</button></div>' +
      '<label class="vh" for="dayr">Year</label><input id="dayr" type="range" min="1914" max="' + N.num('now').toFixed(3) + '" step="0.0833">' +
      '<ul class="chips">' + PRESETS.map(x => '<li><button type="button" data-d="' + (x[0] === 'now' ? N.today : x[0]) + '">' + x[1] + '</button></li>').join('') + '</ul>' +
      '<p class="when" aria-live="polite"></p><p class="rule"></p><ul class="top3"></ul><div class="map-two' + (md ? '' : ' day-two') + '"><div><div class="map fill day-map"></div><p class="small soft note"></p></div><div class="who"></div>' + (md ? '' : list) + '</div><section class="np-day"></section></div>';
    const $ = s => N.$(s, el), range = $('#dayr'), date = $('.date');
    const iso = y => { const Y = Math.floor(y), D = new Date(Date.UTC(2000, 0, 1 + Math.round((y - Y) * 366))); return Y + '-' + String(D.getUTCMonth() + 1).padStart(2, '0') + '-' + String(Math.min(D.getUTCDate(), D.getUTCMonth() === 1 ? 28 : 31)).padStart(2, '0'); };
    let land = null, told = '', wait = 0;
    /** the same day in every year on record: the six lines that weigh most, and all of them folded under these */
    function years(day) {
      const at = day.slice(5); if (at === told) return; told = at;
      const n = N.dayLines(at).length, name = N.fmt(day).replace(/ \d+$/, '');
      $('.day-list').innerHTML = '<h2>On ' + name + ', year by year</h2>' + (n ? N.dayList(at, 6) + (n > 6 ? '<details><summary>All ' + n + ' entries for ' + name + '</summary>' + N.dayList(at) + '</details>' : '') : '<p>Nothing is on record for this day of the year.</p>');
      N.dayLinks($('.day-list'));
    }
    const tip = (u, d, day) => { const t = stateHead(u, d); return N.unitName(u, day) + (t.length ? ': ' + t.map(x => N.byId[x.p].n + ' (' + x.l + ')').join(', ') : ''); };
    function show(from) {
      const day = st.d > N.today ? N.today : st.d, d = N.num(day) + 0.0005, rule = N.rule(d);
      if (from !== range) range.value = d;
      if (from !== date) date.value = day;
      N.$$('[data-d]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.d === day));
      /* while the slider moves, the list waits until it stands still */
      clearTimeout(wait); if (from === range) wait = setTimeout(() => { if (el.contains(range)) { years(day); N.papersOn(day, $('.np-day')); } }, 180); else years(day);
      $('.when').textContent = N.fmt(day); $('.np-day').dataset.d = day; if (from !== range) N.papersOn(day, $('.np-day')); else $('.np-day').innerHTML = '';
      const era = N.world.eras.find(e => N.num(e.a) <= d && d < (e.b === 'now' ? 9999 : N.num(e.b)));
      $('.rule').innerHTML = '<b>' + N.kindName[rule] + '.</b> ' + (era ? 'This day falls in the period “<a href="#e-' + era.i + '">' + esc(era.t) + '</a>”.' : '');
      const top = N.on(N.offices.leaders.t, d).concat(N.on(N.offices.vice.t, d), N.on(N.offices['senate-president'].t, d), N.on(N.offices.speaker.t, d));
      $('.top3').innerHTML = top.length ? top.map(t => { const p = N.byId[t.p]; return '<li><a href="#p-' + p.i + '">' + N.face(p) + '<span><b>' + esc(p.n) + '</b><small>' + esc(t.l) + '</small></span></a></li>'; }).join('') : '<li>No leader of the country is on record for this day.</li>';
      N.faces($('.top3'));
      /* the map */
      const kind = function (u) { const t = stateHead(u, d), x = t.find(y => y.o !== 'regov') || t[0]; return x ? N.kindOfTerm(x).toLowerCase() : rule === 'B' && u !== 'fct' ? 'b' : ''; };
      if (!land) return;
      const S = land.on(day), units = Object.keys(S.set).filter(u => u !== 'cameroon' && u !== 'kamerun');
      N.mapOf($('.map'), land, S, { day, names: true, fill: kind, label: 'Map of the parts of Nigeria on this day; the table names them' });
      N.$$('.rg', $('.map')).forEach(g => { g.innerHTML = '<title>' + esc(tip(g.dataset.u, d, day)) + '</title>'; });
      $('.note').innerHTML = 'See <a href="#b-' + day.slice(0, 4) + '">how the borders came about</a>.' + (d < N.num('1976-02-03') ? ' Old borders are drawn along the edges of today’s local government areas, so very small differences do not show.' : '');
      const list = units.sort((x, y) => (N.unitName(x, day) < N.unitName(y, day) ? -1 : 1));
      $('.who').innerHTML = '<h2>' + (day < '1947' ? 'The parts of Nigeria' : day < '1967-05-27' ? 'Regions' : 'States') + '</h2><table class="tbl"><tbody>' + list.map(function (u) {
        const t = stateHead(u, d);
        return '<tr><td>' + (N.places[u] ? '<a href="#s-' + u + '">' + esc(N.unitName(u, day)) + '</a>' : esc(N.unitName(u, day))) + '</td><td>' + (t.length ? t.map(x => '<a href="#p-' + x.p + '">' + esc(N.byId[x.p].n.replace(/ \(.*\)/, '')) + '</a>' + (t.length > 1 ? ' <span class="soft small">' + (x.o === 'premier' ? 'premier' : 'governor') + '</span>' : '')).join('<br>') : '<span class="soft">' + (u === 'fct' || u === 'lagos' && day < '1967-05-27' ? 'run by the central government' : u === 'northern-cameroons' ? 'run together with the North' : 'no one on record') + '</span>') + '</td></tr>';
      }).join('') + '</tbody></table>' + (function () {
        const past = N.world.events.filter(e => N.num(e.d) <= d).slice(-3).reverse(), next = N.world.events.find(e => N.num(e.d) > d);
        return '<h2 style="margin-top:28px">Around this time</h2><ul>' + past.map(e => '<li>' + N.fmt(e.d) + ': ' + esc(e.t) + '</li>').join('') + (next ? '<li class="soft">Next, ' + N.fmt(next.d) + ': ' + esc(next.t) + '</li>' : '') + '</ul>';
      })();
    }
    range.addEventListener('input', () => { st.d = iso(+range.value); show(range); });
    date.addEventListener('change', () => { if (/^\d{4}-\d\d-\d\d$/.test(date.value) && date.value >= '1914-01-01') { st.d = date.value; show(date); } });
    el.firstChild.addEventListener('click', function (e) {
      const b = e.target.closest('button');
      if (b && b.dataset.d) { st.d = b.dataset.d; show(); }
      if (b && b.dataset.by) { const y = Math.min(N.today.slice(0, 4), Math.max(1914, +st.d.slice(0, 4) + +b.dataset.by)); st.d = y + st.d.slice(4); if (st.d.endsWith('02-29')) st.d = y + '-02-28'; show(); }
      const g = e.target.closest('.rg');
      if (g && N.places[g.dataset.u]) N.go('s-' + g.dataset.u);
    });
    show();
    N.borders().then(B => { land = B; if (el.contains(date)) show(); }).catch(broken($('.map')));
  };
})();
