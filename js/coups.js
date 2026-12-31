/* Every coup, coup attempt and alleged plot in one place (work/txt/coups.txt). */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  /* the three kinds. A plot known only from an accusation is never counted among the coups */
  const KINDS = [
    ['fell', 'The government fell', 'The leaders lost power', 'The government fell'],
    ['failed', 'Tried and failed', 'They tried, and it failed', 'Tried and failed'],
    ['plot', 'Plots and accusations', 'Somebody was accused', 'Accusation']
  ];
  const kindOf = y => KINDS.find(k => k[0] === y);
  const mark = y => '<i class="cp-m ' + y + '" aria-hidden="true"></i>';
  /** the coups and plots under one government, for its page and for the search */
  N.coupsOf = g => N.world.coups.filter(c => c.g === g);
  N.coupLinks = list => '<ul class="chips cp-chips">' + list.map(c => '<li><a href="#coup-' + c.i + '">' + mark(c.y) + esc(c.t) + ' <span class="soft num">' + esc(c.d.slice(0, 4)) + '</span></a></li>').join('') + '</ul>';

  /* ---------- the picture: who ruled since 1960, and a mark for every entry in one row for each kind ---------- */
  const FROM = 1960;
  function bands(to) {
    const out = [];
    for (let y = FROM + 0.8; y < to; y += 1 / 24) {
      const k = N.rule(y), last = out[out.length - 1];
      if (last && last.k === k) last.b = y + 1 / 24; else out.push({ k, a: last ? last.b : y, b: y + 1 / 24 });
    }
    return out;
  }
  function chart(box, kids) {
    const to = N.num(N.today) + 0.6, at = y => (y - FROM) / (to - FROM) * 100;
    box.innerHTML = '<div class="cp-rows">' + KINDS.map(k => '<div class="cp-row"><span>' + mark(k[0]) + k[kids ? 2 : 1] + '</span><div class="cp-lane" data-k="' + k[0] + '">' +
      N.world.coups.filter(c => c.y === k[0]).map(c => '<a href="#coup-' + c.i + '" tabindex="-1" data-x="' + at(N.num(c.d)) + '" title="' + esc(c.t + ', ' + c.w) + '">' + mark(c.y) + '</a>').join('') + '</div></div>').join('') +
      '<div class="cp-row rule"><span>Who ruled</span><div class="cp-lane">' + bands(to).map(b => '<b class="' + b.k + '" style="left:' + at(b.a) + '%;width:' + (at(b.b) - at(b.a)) + '%"></b>').join('') + '</div></div>' +
      '<div class="cp-row years"><span></span><div class="cp-lane num">' + [1960, 1970, 1980, 1990, 2000, 2010, 2020].map(y => '<em style="left:' + at(y) + '%">' + y + '</em>').join('') + '</div></div></div>' +
      '<p class="cp-key small soft"><span><b class="C"></b>Civilians</span><span><b class="M"></b>Soldiers</span></p>';
    /* marks that would lie on each other move apart, a little to the right of their day */
    const lay = () => N.$$('.cp-lane[data-k]', box).forEach(function (l) {
      let last = -99; const w = l.clientWidth;
      N.$$('a', l).forEach(function (a) { const x = Math.max(a.dataset.x / 100 * w, last + 15); a.style.left = x + 'px'; last = x; });
    });
    lay(); addEventListener('resize', lay);
    return () => removeEventListener('resize', lay);
  }

  /* ---------- one entry ---------- */
  function entry(c, kids) {
    const S = N.world.coupsrc, fact = (n, v) => (v ? '<div><dt>' + n + '</dt><dd>' + N.rich(v) + '</dd></div>' : '');
    return '<li id="coup-' + c.i + '" tabindex="-1" data-k="' + c.y + '"><span class="num">' + esc(c.w) + '</span><div><h3>' + esc(c.t) + '</h3><p class="cp-kind">' + mark(c.y) + kindOf(c.y)[kids ? 2 : 3] + N.sure(c.v, 'event', N.sureNote(c)) + '</p>' +
      '<p>' + N.rich(kids ? c.k : c.s) + '</p>' +
      (kids ? '' : '<dl class="cp-facts">' + fact('Against', c.fa) + fact(c.y === 'plot' ? 'Accused' : 'By', c.fb) + fact('Deaths', c.fd) + fact('How it ended', c.fo) + '</dl>' +
        (c.c ? '<p class="crit-a"><b>' + (c.y === 'plot' ? 'The other side' : 'What was said') + '</b> ' + N.rich(c.c) + '</p>' : '') + (c.q ? '<p class="crit-a"><b>Not certain</b> ' + N.rich(c.q) + '</p>' : '')) +
      '<p class="small">' + (c.h ? 'In the history: ' + c.h.map(h => '<a href="#h-' + h[0] + '">' + esc(h[1]) + '</a>').join('; ') + '. ' : '') + '<a href="#g-' + c.g + '">' + esc(N.govs[c.g].t) + '</a></p>' +
      (kids ? '' : '<p class="soft small">' + (c.x.length > 1 ? 'Sources: ' : 'Source: ') + c.x.map(x => '<a href="' + esc(S[x][1]) + '">' + esc(S[x][0]) + '</a>').join('; ') + '</p>') + '</div></li>';
  }

  N.pages.coups = function (el, id) {
    const kids = N.kids(), memo = N.memo, L = N.world.coups, n = k => L.filter(c => c.y === k).length;
    const word = k => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n(k)] || n(k), Word = k => String(word(k)).replace(/^./, x => x.toUpperCase());
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#governments">Governments</a></p><h1>Coups and plots</h1><p style="max-width:57ch;margin-top:10px">' +
      (kids ? 'A {{Coup|coup}} is when a group, mostly soldiers, takes power by force. Nobody votes. It happened in Nigeria ' + word('fell') + ' times. Other groups tried and failed, and many people were accused of planning a coup.'
        : 'Since 1960 a government of Nigeria has fallen to soldiers ' + word('fell') + ' times. ' + Word('failed') + ' more attempts were made and failed. In ' + word('plot') + ' other cases somebody was accused of a plot, or one witness told of it. Those are kept apart here, because some were never proved and some were very likely made up.').replace(/\{\{Coup\|coup\}\}/, N.rich('{{Coup|coup}}')) + '</p>' +
      (kids ? '' : '<p style="max-width:57ch">Soldiers ruled for about 29 of the years between 1966 and 1999. At least 122 people were executed after trials over four of these cases, in 1967, 1976, 1986 and 1990. Most of the trials were held in secret.</p>') +
      '<div class="cp-chart"></div><div class="chips cp-pick" role="group" aria-label="Show">' + [['', 'All', 'All']].concat(KINDS).map(k => '<button type="button" data-k="' + k[0] + '">' + (k[0] ? mark(k[0]) : '') + k[kids ? 2 : 1] + ' <span class="soft num" style="margin-left:7px">' + (k[0] ? n(k[0]) : L.length) + '</span></button>').join('') + '</div>' +
      '<h2 class="vh">The list</h2><ul class="crit cp-list">' + L.map(c => entry(c, kids)).join('') + '</ul>' +
      (kids ? '' : '<h2 style="margin:44px 0 6px">Warnings and rumours</h2><p style="max-width:57ch">Here nobody is known to have planned anything. They are not counted above.</p><ul class="crit">' + N.world.coupwarn.map(c => '<li><span class="num">' + esc(c.w) + '</span><div><p>' + N.rich(c.s) + '</p><p class="soft small">Source: <a href="' + esc(c.x[1]) + '">' + esc(c.x[0]) + '</a></p></div></li>').join('') + '</ul>' +
        '<h2 style="margin:44px 0 6px">What is left out</h2><p style="max-width:57ch">Attempts to leave Nigeria are not coups. The republic that <a href="#star-isaac-boro">Isaac Boro</a> declared in the Niger Delta in 1966 and the war over <a href="#star-biafra">Biafra</a> stand in the <a href="#history">history</a>. The attack in Ibadan in 2024 is listed because it was aimed at the seat of a government. The <a href="#star-benin-coup">failed coup in Benin Republic</a> of 2025, which Nigerian troops helped to stop, is in the galaxy. If a case is missing, write to the address at the foot of this page.</p>') + '</div>';
    const off = chart(N.$('.cp-chart', el), kids), rows = N.$$('.cp-list > li', el), picks = N.$$('.cp-pick button', el);
    const show = function (k) {
      memo.kind = k;
      rows.forEach(r => { r.hidden = !!k && r.dataset.k !== k; });
      N.$$('.cp-lane[data-k]', el).forEach(l => l.parentNode.classList.toggle('off', !!k && l.dataset.k !== k));
      picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    };
    picks.forEach(b => b.addEventListener('click', () => show(b.dataset.k)));
    show(memo.kind || '');
    /* one entry from a link or from the search: the page opens at that place, unless the reader came back to another one */
    const row = id && document.getElementById('coup-' + id);
    if (row) setTimeout(function () { if (row.isConnected && window.scrollY < 2) { row.focus({ preventScroll: true }); row.scrollIntoView({ block: 'start' }); } }, 0);
    /* a mark in the picture leads down the same page, as a step of its own for the button Back */
    N.$('.cp-chart', el).addEventListener('click', function (e) {
      const a = e.target.closest('a'), to = a && document.getElementById(a.hash.slice(1));
      if (!to) return;
      e.preventDefault(); if (to.hidden) show('');
      N.jump(a.hash.slice(1)); to.focus({ preventScroll: true }); to.scrollIntoView({ block: 'start' });
    });
    return off;
  };
  N.pages.coup = N.pages.coups;
})();
