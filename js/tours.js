/* Virtual tours: the list, and the page of one tour with a place that the reader can walk through.
   The library for 3D pictures, the walk and the place itself are loaded only when a tour is started. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, root = document.documentElement;
  N.scenes = N.scenes || {};

  /** every tour in the order it was asked for: name, place, time, one line (d Standard, k Kids), words for the search,
      the pages of states and periods that show a link to it. ready: 1 once the place is built */
  N.tours = [
    { i: 'pyramids', t: 'The groundnut pyramids', p: 'Kano', w: 'about 1965', ready: 1, near: ['kano', '1960-1966'],
      d: 'Between pyramids of thousands of sacks, past the men who stack them, and up to the top of a half-built one.', k: 'Pyramids made of sacks full of groundnuts! Climb one and look for the train.',
      band: 'The newest one leads to Kano in about 1965, between pyramids of thousands of sacks.', kidsBand: 'The newest place is Kano, with its pyramids of groundnuts.', go: 'Visit the groundnut pyramids',
      find: 'groundnut peanut pyramid sacks dantata dapge khapra beetle railway marketing board lorry clerk dala 3d walk' },
    { i: 'bunker', t: 'The bunker of Biafra', p: 'Umuahia', w: 'October 1968', ready: 1, near: ['abia', '1967-1970'],
      d: 'Through a little green house in a garden, down 43 steps, and into the rooms where a part of Biafra’s government worked under the ground.', k: 'A secret place under a garden, from the time of the war. Find the way in and go down the stairs!',
      band: 'The newest one goes down under a garden in Umuahia, into the bunker of Biafra, on an evening in October 1968.', kidsBand: 'The newest place is a secret one: the bunker under a garden in Umuahia.', go: 'Visit the bunker',
      find: 'ojukwu bunker umuahia underground subterranean office government okpara mbanefo onyemelukwe war museum tunnel stairs meeting room cell safe 3d walk' },
    { i: 'uli', t: 'Uli airstrip at night', p: 'Uli', w: 'April 1969', ready: 1, near: ['anambra', '1967-1970'],
      d: 'A road that became the airport of Biafra. Planes land in the dark, and the lamps burn for a few seconds only.', k: 'Planes with food land on a road, in the dark. Wait beside the lamps and watch one land!',
      band: 'The newest one leads to a road near Uli on a night in April 1969, where planes with food land in the dark.', kidsBand: 'The newest place is an airport on a road, at night.', go: 'Visit Uli at night',
      find: 'airstrip airport annabelle biafra airlift relief planes joint church aid caritas red cross dc-7 constellation c-97 runway sao tome stockfish salt bofors intruder kwashiorkor children gabon august martin graves 3d walk' },
    { i: 'independence', t: 'Independence night', p: 'Race Course, Lagos', w: '30 September 1960', ready: 1, near: ['lagos', '1960-1966'],
      d: 'Soldiers march under searchlights, a princess looks on, and at midnight the lights go out. When they come back, a new flag is flying.', k: 'It is midnight! The lights go out, and Nigeria gets its own flag. Watch it go up!',
      band: 'The newest one leads to the Race Course of Lagos on the night of 30 September 1960, where Nigeria becomes independent.', kidsBand: 'The newest place is Lagos in 1960, on the night when Nigeria became free.', go: 'Visit Independence night',
      find: 'independence night midnight flag union jack race course lagos princess alexandra robertson balewa awolowo ejoor akinkunmi tafawa balewa square tattoo anthem we hail thee fireworks 1 october 1960 highlife olaiya bbc hudson 3d walk' },
    { i: 'durbar', t: 'The Grand Durbar', p: 'Kaduna', w: 'February 1977', ready: 1, near: ['kaduna', '1970-1979'],
      d: 'Horses in quilts, camels, long trumpets and riders who charge at full speed, all for the guests of FESTAC. The tour also asks what it cost, and who had invented it.', k: 'Horses in colourful quilts, camels and riders with swords. Stand still when they race towards you!',
      band: 'The newest one leads to Kaduna in February 1977, where riders and camels from the whole North pass by the guests of FESTAC.', kidsBand: 'The newest place is a huge show of horses and camels in 1977.', go: 'Visit the Grand Durbar',
      find: 'durbar horses camels riders kaduna festac 1977 obasanjo emir sultan sokoto kano borno katsina umbrella kakaki trumpet dogarai guards quilted armour race course murtala square lugard jahi charge salute cavalry fela soyinka cost 3d walk' },
    { i: 'theatre', t: 'The National Theatre', p: 'Iganmu, Lagos', w: 'January 1977', ready: 1, near: ['lagos', '1970-1979'],
      d: 'An evening of FESTAC in the house that looks like a general’s hat: the lobby of carved wood, the great hall with a play on its stage, the talks, the films and the coloured glass. The tour also tells what it cost, who was against it and how it fell into decay.', k: 'A building that looks like the hat of a general! Inside, seven hunters walk to a magic mountain.',
      band: 'The newest one leads to Lagos in January 1977, through the halls of the National Theatre on an evening of FESTAC.', kidsBand: 'The newest place is a giant theatre that looks like a hat.', go: 'Visit the National Theatre',
      find: 'national theatre arts iganmu lagos festac 1977 general hat emokpae grillo fakeye osunde idia mask benin british museum alufa queen amina ekanem langbodo ogunyemi adelugba colloquium cinema stained glass carved panels varna bulgaria technoexportstroy cost squandermania wole soyinka centre obasanjo gowon yerima 3d walk' }
  ];
  const link = t => 'tour-' + t.i, where = t => t.p + ', ' + t.w, still = (t, large) => '<img src="' + N.photo({ i: 'tour-' + t.i }, large) + '" alt="" width="' + (large ? 1440 : 720) + '" height="' + (large ? 810 : 405) + '"' + (large ? '' : ' loading="lazy"') + '>';

  /** the link to the tours of a state or a period, for their pages */
  N.tourLinks = function (place) {
    const kids = N.kids(), all = N.tours.filter(t => t.ready && t.near.includes(place));
    return all.map(t => '<a class="tr-link" href="#' + link(t) + '">' + still(t) + '<span><small>' + (kids ? 'Walk around in it' : 'Virtual tour') + '</small><b>' + esc(t.t) + '</b><small>' + esc(where(t)) + '</small></span></a>').join('');
  };

  /** the newest tour, for the first page */
  N.tourBand = function (kids) {
    const t = N.tours.filter(x => x.ready).pop();
    return '<a class="tr-shot" href="#' + link(t) + '">' + still(t) + '</a><div><h2>' + (kids ? 'Walk around in the past' : 'Walk through the past') + '</h2><p>' + (kids ? 'Step into a picture and look around. ' + t.kidsBand : 'Virtual tours rebuild places of Nigerian history, so that you can walk about in them. ' + t.band) + '</p><p class="tr-to"><a class="btn main" href="#' + link(t) + '">' + t.go + '</a><a class="btn" href="#tours">All tours</a></p></div>';
  };

  N.pages.tours = function (el) {
    const kids = N.kids(), ready = N.tours.filter(t => t.ready), next = N.tours.filter(t => !t.ready);
    el.innerHTML = '<div class="wrap page trs"><h1>Virtual tours</h1><p class="tr-lead">' + (kids ? 'Step into a picture and walk around in it. You choose where to go!' : 'Walk through places of Nigerian history as they once were. Every place is a model, made for this encyclopedia from photos, reports and memories of its time. Each tour says what is known and what is a guess.') + '</p>' +
      '<ul class="tr-rows">' + ready.map(t => '<li><a href="#' + link(t) + '">' + still(t, true) + '<div><p class="tr-when num">' + esc(where(t)) + '</p><h2>' + esc(t.t) + '</h2><p>' + esc(kids ? t.k : t.d) + '</p><span class="btn main">Open the tour</span></div></a></li>').join('') + '</ul>' +
      (next.length ? '<section class="tr-soon"><h2>Coming next</h2><p>' + (kids ? 'These places are still being built.' : 'These places are being built, one after the other.') + '</p><ol>' + next.map(t => '<li><b>' + esc(t.t) + '</b> <span class="num">' + esc(where(t)) + '</span><p>' + esc(kids ? t.k : t.d) + '</p></li>').join('') + '</ol></section>' : '') + '</div>';
  };

  /* ---------- loading, only when a tour is started ---------- */
  const got = {};
  /** loads one script, once; the one-file copy carries it inside the page, as text */
  N.script = function (src) {
    return got[src] || (got[src] = new Promise(function (yes, no) {
      const s = document.createElement('script'), inside = document.getElementById(src);
      if (inside) { s.textContent = inside.textContent; document.head.append(s); yes(); return; }
      s.src = src; s.onload = () => yes(); s.onerror = () => { delete got[src]; s.remove(); no(new Error('did not load: ' + src)); }; document.head.append(s);
    }));
  };
  const load = id => N.script('js/three.min.js').then(() => N.script('js/walk.js')).then(() => N.script('js/tour-' + id + '.js'));
  const canDraw = function () { try { const g = document.createElement('canvas').getContext('webgl'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; } };

  /* ---------- the page of one tour ---------- */
  /** the walk that is open now: { id, memo, ctl, box, o }. It lives on when the same page is only drawn again, for Kids or Standard */
  let S = null;
  N.tourNow = () => S;
  N.pages.tour = function (el, id) {
    const T = N.tours.find(t => t.i === id && t.ready), memo = N.memo; let gone = false, page = null;
    if (!T) return N.pages.lost(el, 'tour-' + id);
    el.innerHTML = '<div class="wrap page tr"><p class="crumb"><a href="#tours">Virtual tours</a></p><h1>' + esc(T.t) + '</h1><div class="tr-in"><p class="wait">Opening the tour.</p></div></div>';
    N.extra('tour-' + id + '.json').then(D => { if (!gone) page = show(N.$('.tr-in', el), T, D, memo); })
      .catch(e => { console.error(e); if (!gone) N.$('.tr-in', el).innerHTML = '<p class="wait">The tour did not load. Check the connection and open the page again.</p>'; });
    return () => { gone = true; if (page) page.leave(); };
  };

  function show(el, T, D, memo) {
    const kids = N.kids(), n = D.stops.length, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, thumb = matchMedia('(pointer: coarse)').matches;
    const text = o => N.paras(kids ? o.k : o.s), from = r => r.map(x => '<a href="' + esc(D.src[x][2]) + '">' + esc(D.src[x][0]) + '</a>').join(', ');
    const figure = p => '<figure><img src="' + N.photo(p, true) + '" alt="" width="960" height="640" loading="lazy"><figcaption>' + esc(kids ? p.k : p.c) + ' <small>Photo: ' + N.photoBy(p) + '</small></figcaption></figure>';
    const guess = s => (/^Nothing/.test(s.g) ? '' : '<p class="tr-guess"><b>' + (kids ? 'We had to guess:' : 'A guess here:') + '</b> ' + esc(s.g) + '</p>');
    const SURE = [['known', 'Known', 'There are photos or reports of it.'], ['likely', 'Likely', 'Worked out from reports, photos or numbers.'], ['guess', 'A guess', 'Made up, so that the place is complete.']];
    el.innerHTML = '<p class="tr-when num">' + esc(D.p + ', ' + D.w) + '</p><p class="tr-lead">' + N.rich(kids ? D.k : D.s) + '</p>' +
      '<section class="tr-stage" aria-label="The tour"><div class="tr-box" tabindex="0" role="group" aria-label="The picture. Arrow keys walk and turn."></div>' +
      '<div class="tr-bar"><button type="button" class="btn" data-go="-1">Previous</button><p class="num"></p><button type="button" class="btn main" data-go="1">Next</button></div>' +
      '<div class="tr-story" tabindex="0" role="region" aria-label="The story of this place" aria-live="polite"></div></section>' +
      '<nav class="tr-stops" aria-label="All stops"><h2>' + n + ' stops</h2><ol>' + D.stops.map((s, i) => '<li><button type="button" data-stop="' + i + '"><span class="num">' + (i + 1) + '</span>' + esc(s.t) + '</button></li>').join('') + '</ol></nav>' +
      '<details class="tr-all"><summary>' + (kids ? 'Read all the stories' : 'Read the whole tour as text') + '</summary><div>' + D.stops.map((s, i) => '<section><h3><span class="num">' + (i + 1) + '</span> ' + esc(s.t) + '</h3>' + text(s) + guess(s) + (kids ? '' : '<p class="tr-from">From: ' + from(s.r) + '</p>') + '</section>').join('') + '</div></details>' +
      (D.photos.length ? '<section class="tr-photos"><h2>' + (kids ? 'Real photos' : D.h || 'Photos of the time') + '</h2><div>' + D.photos.map(figure).join('') + '</div></section>' : '') +
      '<section class="tr-sure"><h2>' + (kids ? 'What do we really know?' : 'What is known, and what is a guess') + '</h2><p>' + (kids ? 'Nobody can go back in time. So some things in this place are real, and some are made up.' : 'This is a model, not a photo. It was put together from what is written and pictured, and the gaps were filled with care.') + '</p><div>' +
      SURE.map(([k, t, d]) => { const l = D.sure.filter(x => x[0] === k); return l.length ? '<section class="' + k + '"><h3>' + t + '</h3><p>' + d + '</p><ul>' + l.map(x => '<li><b>' + esc(x[1]) + '.</b> ' + N.rich(x[2]) + '</li>').join('') + '</ul></section>' : ''; }).join('') + '</div></section>' +
      (D.q ? '<section class="tr-q"><h2>' + esc(D.q.t) + '</h2>' + text(D.q) + (kids ? '' : '<p class="tr-from">From: ' + from(D.q.r) + '</p>') + '</section>' : '') +
      (kids ? '' : '<details class="tr-src"><summary>The ' + D.src.length + ' sources</summary><ul class="srcs">' + D.src.map(s => '<li><a href="' + esc(s[2]) + '">' + esc(s[1]) + '</a></li>').join('') + '</ul></details>') +
      '<section class="tr-on"><h2>' + (kids ? 'More to read' : 'More on this place and time') + '</h2><ul class="chips">' + D.links.map(l => '<li><a href="#' + l[0] + '">' + esc(l[1]) + '</a></li>').join('') + '<li><a href="#tours">All tours</a></li></ul></section>';
    const $ = q => N.$(q, el), stage = $('.tr-stage'), story = $('.tr-story'), bar = $('.tr-bar'), count = $('.tr-bar p'), ways = N.$$('[data-go]', bar), list = N.$$('[data-stop]', el);
    let box = $('.tr-box'), big = false;

    /** the story of a stop, beside the picture; -1 is how to walk */
    function tell(i) {
      const s = D.stops[i], pic = s && D.photos.find(p => p.n === i);
      stage.classList.toggle('on', !!S);
      story.innerHTML = s ? '<p class="tr-n num">Stop ' + (i + 1) + ' of ' + n + '</p><h2>' + esc(s.t) + '</h2>' + text(s) + guess(s) + (kids ? '' : '<p class="tr-from">From: ' + from(s.r) + '</p>') + (pic ? figure(pic) : '')
        : '<h2>How to walk</h2><ul class="tr-how"><li><b>Look around:</b> drag the picture' + (thumb ? ' with one finger' : '') + '.</li><li><b>Walk:</b> press a place on the ground' + (thumb ? ', or use the round pad' : ', or use the arrow keys') + '.</li><li><b>Read:</b> press a name in the picture, or “Next”.</li></ul><p class="soft">' + (kids ? 'Take your time. Nothing can go wrong here.' : 'The picture is drawn on your own device. If it is slow, it makes itself simpler.') + '</p>';
      story.scrollTop = 0; count.innerHTML = s ? '<b>' + (i + 1) + '</b> of ' + n : '';
      ways[0].disabled = !(i > 0); ways[1].disabled = i >= n - 1;
      list.forEach((b, k) => { b.classList.toggle('now', k === i); b.classList.toggle('seen', !!(memo.walk && memo.walk.seen && memo.walk.seen[k])); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    }

    /* ---------- the picture before it moves, and what stands in its corners ---------- */
    function door(words, again) {
      box.innerHTML = still(T, true) + '<div class="tr-door">' + (words ? '<p class="tr-say">' + words + '</p>' : '') + (again === false ? '' : '<button type="button" class="btn main tr-start">' + (again || 'Start the tour') + '</button>') + (words ? '' : '<p class="tr-size">A model to walk through. It loads about 0.7&nbsp;MB.</p>') + '</div>';
      const b = N.$('.tr-start', box); if (b) b.addEventListener('click', () => start());
    }
    function start(i) {
      if (S) { if (i !== undefined) S.ctl.go(i); return; }
      if (!canDraw()) { door('This browser cannot draw the model. ' + (kids ? 'You can read all the stories below.' : 'The whole tour stands below as text, with photos.'), false); $('.tr-all').open = true; return; }
      const b = N.$('.tr-start', box); if (b) { if (b.disabled) return; b.disabled = true; b.textContent = 'Opening'; }
      shown();
      load(T.i).then(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)))).then(() => { if (box.isConnected && !S) { memo.on = 1; begin(i); } })
        .catch(e => { console.error(e); if (S) { S.ctl.stop(); S = null; } if (box.isConnected) door('The tour did not open. Check the connection and try again.', 'Try again'); });
    }
    /** the whole picture comes into view, with the first lines of its story */
    function shown() { const r = stage.getBoundingClientRect(), b = bar.getBoundingClientRect(); if (r.top < 60 || b.bottom > innerHeight - 40) stage.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); }
    function begin(i) {
      const walk = memo.walk = memo.walk || {}, back = walk.stop, o = { memo: walk, calm, open: tell, lost, moved: me, wide, sized: free };
      box.innerHTML = '<div class="tr-tools">' + (calm ? '' : '<button type="button" data-do="halt" aria-pressed="false">Pause</button>') + '<button type="button" data-do="plan" aria-pressed="false">Plan</button><button type="button" data-do="big" aria-pressed="false">Larger view</button></div>' +
        '<div class="tr-plan" hidden></div><div class="tr-pad"' + (thumb ? '' : ' hidden') + ' aria-hidden="true"><i></i></div><p class="tr-hint" aria-hidden="true">Drag to look around. Press the ground to walk there.</p>';
      const ctl = N.walk(box, { i: T.i, scene: T.i, stops: D.stops }, o); S = { id: T.i, memo, ctl, box, o }; if (walk.at || walk.moved) box.classList.add('moved');
      box.addEventListener('click', tools); pad(N.$('.tr-pad', box), ctl);
      if (memo.plan === undefined ? box.clientWidth > 760 : memo.plan) plan(true);
      if (i !== undefined) ctl.go(i, true); else { ctl.current = back || 0; (walk.seen = walk.seen || {})[back || 0] = 1; tell(back || 0); }
      if (memo.halt) halt(true); free(); ctl.wake(); if (!thumb && document.activeElement !== document.body) box.focus({ preventScroll: true });
    }
    function lost() { if (S) { S.ctl.pause(); S.ctl.stop(); S = null; } if (big) wide(false); door('The picture was lost. Your device may be short of memory.', 'Open it again'); tell(-1); }

    /* ---------- the buttons in the corner ---------- */
    /** names in the picture keep away from the buttons, the plan and the pad */
    function free() { if (!S) return; const r = box.getBoundingClientRect(); S.ctl.avoid = ['.tr-tools', '.tr-plan', '.tr-pad'].map(q => N.$(q, box)).filter(x => x && !x.hidden).map(x => { const a = x.getBoundingClientRect(); return [a.left - r.left - 4, a.top - r.top - 4, a.right - r.left + 4, a.bottom - r.top + 4]; }); S.ctl.redraw(); }
    const press = (what, on, words) => { const b = N.$('[data-do="' + what + '"]', box); if (b) { b.setAttribute('aria-pressed', on); if (words) b.textContent = words; } };
    function tools(e) { const b = e.target.closest('[data-do]'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; if (b.dataset.do === 'halt') halt(on); else if (b.dataset.do === 'plan') { memo.plan = on; plan(on); } else S.o.wide(on); }
    function halt(on) { memo.halt = on; S.ctl.halt(on); press('halt', on, on ? 'Go on' : 'Pause'); }
    let mine = null, drawn = null;
    /** the plan in the corner. A place with a lower floor has two of them; one that is longer from north to south lies on its side (turn) */
    function plan(on) {
      const p = N.$('.tr-plan', box); p.hidden = !on; press('plan', on); if (!on || p.firstChild && drawn === S.ctl.plan) { if (on) me(S.ctl.at); free(); return; }
      const P = drawn = S.ctl.plan, low = P.under !== undefined, [x0, z0, x1, z1] = P.box, w = P.turn ? z1 - z0 : x1 - x0, h = P.turn ? x1 - x0 : z1 - z0, dot = Math.max(w, h) / 70, high = S.ctl.place.below, here = S.ctl.stops.filter(s => !high || low === (s.at[1] < high.under));
      const shape = ([k, c, ...v]) => (k === 'r' ? '<rect class="' + c + '" x="' + (v[0] - v[2] / 2) + '" y="' + (v[1] - v[3] / 2) + '" width="' + v[2] + '" height="' + v[3] + '"' + (v[4] ? ' transform="rotate(' + v[4] + ' ' + v[0] + ' ' + v[1] + ')"' : '') + '/>' : k === 'c' ? '<circle class="' + c + '" cx="' + v[0] + '" cy="' + v[1] + '" r="' + v[2] + '"/>'
        : k === 'x' ? '<path class="' + c + '" d="M' + (v[0] - v[2]) + ' ' + (v[1] - v[2]) + 'h' + 2 * v[2] + 'v' + 2 * v[2] + 'h-' + 2 * v[2] + 'zl' + 2 * v[2] + ' ' + 2 * v[2] + 'm0-' + 2 * v[2] + 'l-' + 2 * v[2] + ' ' + 2 * v[2] + '"/>' : '<path class="' + c + '" d="M' + v.join(' ') + (k === 'p' ? 'z' : '') + '"/>');
      p.innerHTML = '<svg viewBox="' + (P.turn ? z0 + ' ' + -x1 : x0 + ' ' + z0) + ' ' + w + ' ' + h + '" role="img" aria-label="Plan of the place. The arrow is you. Press a place to go there."><g' + (P.turn ? ' transform="rotate(-90)"' : '') + '>' + P.shapes.map(shape).join('') + here.map(s => '<circle class="dot" cx="' + s.at[0] + '" cy="' + s.at[2] + '" r="' + dot + '" style="stroke-width:' + (dot * 0.68).toFixed(3) + '"/>').join('') + '<g class="me"><path d="M0-1.5L1 1.2L0 .6L-1 1.2z"/></g></g></svg>';
      p.style.aspectRatio = w + '/' + h; p.dataset.k = dot * 3.2; p.classList.toggle('low', low);
      p.firstChild.addEventListener('click', function (e) {
        const r = this.getBoundingClientRect(), a = (e.clientX - r.left) / r.width * w, b = (e.clientY - r.top) / r.height * h, x = P.turn ? x1 - b : x0 + a, z = P.turn ? z0 + a : z0 + b, free = (u, v) => S.ctl.place.free(u, v) && (!high || low === (S.ctl.place.ground(u, v) < high.under));
        for (let d = 0; d < 16; d += 0.8) for (let a = 0; a < 12; a++) { const u = x + Math.cos(a * Math.PI / 6) * d, v = z + Math.sin(a * Math.PI / 6) * d; if (free(u, v)) { S.ctl.jump(u, v); me(S.ctl.at); return; } }
      });
      me(S.ctl.at); free();
    }
    /** the arrow on the plan */
    function me(at) { const p = N.$('.tr-plan', box); if (!p || p.hidden || !p.firstChild) return; if (drawn !== S.ctl.plan) { plan(true); return; } mine = N.$('.me', p); mine.setAttribute('transform', 'translate(' + at.x.toFixed(2) + ' ' + at.z.toFixed(2) + ') rotate(' + (-at.yaw * 180 / Math.PI).toFixed(0) + ') scale(' + p.dataset.k + ')'); }

    /* ---------- the picture as large as the window ---------- */
    const rest = on => { for (let a = stage; a && a !== document.body; a = a.parentElement) [...a.parentElement.children].forEach(x => { if (x !== a && !/^(SCRIPT|STYLE)$/.test(x.tagName) && x.id !== 'say') x.inert = on; }); };
    let was = 0;
    function wide(on) {
      if (on === big) return; if (on) was = scrollY; big = on; stage.classList.toggle('big', on); root.classList.toggle('tr-full', on); rest(on); press('big', on, on ? 'Smaller view' : 'Larger view');
      if (on) { try { const p = stage.requestFullscreen && stage.requestFullscreen(); if (p && p.catch) p.catch(() => 0); } catch (e) { /* the window alone is large enough */ } } else {
        const back = () => { if (!big && stage.isConnected) { scrollTo({ top: was, behavior: 'instant' }); shown(); } }; back(); /* the page is long again: the reader is back where they were */
        const later = () => requestAnimationFrame(() => setTimeout(back, 60)); if (document.fullscreenElement) document.exitFullscreen().then(later).catch(() => 0); else later();
      }
    }
    const ended = () => { if (!document.fullscreenElement && big) wide(false); }, escape = e => { if (e.key === 'Escape' && big) { e.stopPropagation(); wide(false); } };
    document.addEventListener('fullscreenchange', ended); document.addEventListener('keydown', escape, true);

    bar.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && S) S.ctl.go(Math.max(0, Math.min(n - 1, S.ctl.current + +b.dataset.go))); });
    N.$('.tr-stops', el).addEventListener('click', function (e) { const b = e.target.closest('[data-stop]'); if (!b) return; start(+b.dataset.stop); shown(); });

    if (S && S.id === T.i && S.memo === memo) { /* the same walk, in other words */
      clearTimeout(S.off); box.replaceWith(S.box); box = S.box; Object.assign(S.o, { open: tell, lost, moved: me, wide, sized: free }); S.ctl.wake(); tell(S.ctl.current);
    } else { door(); tell(-1); if (memo.on) start(); }
    return {
      leave() {
        document.removeEventListener('fullscreenchange', ended); document.removeEventListener('keydown', escape, true); if (big) { rest(false); root.classList.remove('tr-full'); if (document.fullscreenElement) document.exitFullscreen().catch(() => 0); }
        if (S && S.box === box) { const s = S; s.ctl.pause(); s.off = setTimeout(() => { s.ctl.stop(); if (S === s) S = null; }, 0); }
      }
    };
  }

  /** the round pad for the thumb: up and down walk, left and right turn */
  function pad(p, ctl) {
    const knob = p.firstChild; let id = null;
    const set = (x, y) => { knob.style.transform = 'translate(' + x * 26 + 'px,' + y * 26 + 'px)'; ctl.pad(x, y); };
    const move = e => { if (e.pointerId !== id) return; const r = p.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2 - 16), y = (e.clientY - r.top - r.height / 2) / (r.height / 2 - 16); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } set(x, y); };
    p.addEventListener('pointerdown', e => { id = e.pointerId; try { p.setPointerCapture(id); } catch (x) { /* the finger is gone already */ } move(e); e.preventDefault(); });
    p.addEventListener('pointermove', move); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => p.addEventListener(k, e => { if (e.pointerId === id) { id = null; set(0, 0); } }));
  }
})();
