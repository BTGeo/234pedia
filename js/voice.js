/* Listening. Where data/recordings.json names a recording of a real person for a page, a button under the title plays it, and a bar at the
   foot of the page holds the controls (see the README, "Listening"). A page without a recording has no button.
   The voice of the reader's own device is switched off (DEVICE), as the person wished on 31 December 2026. */
(function () {
  'use strict';
  const N = window.Nigeriana, main = document.getElementById('main'), DEVICE = false, synth = DEVICE && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  /* the pages with something to listen to: articles, not menus, maps, games or lists of names */
  const PAGES = /^(p|s|g|e|h|n|j|journalists|critics|coups|coup|newspapers|paper|election|cases|case|sector|governed|rule|words|about|tour)$/;
  const mem = () => (N.store.voice = N.store.voice || {});

  /* ---------- what is read ---------- */
  const SKIP = '.sh, nav, button, form, input, select, textarea, svg, canvas, iframe, script, style, [hidden], [aria-hidden="true"], .vh, .crumb, .tools, .chips, .srcs, .cite, .cite + *, .pics, figure, .photo-by, .map, .hy-src, .hy-side, .side, .folk, .clothkey, .vo-line, .h-floor, .tr-stage, .tr-stops, .tr-from, .tr-src, .tr-on, .tr-photos, .credits, .srcbox, .gxsrc, .hy-no, .hy-with, .axis, .chain, .soft.small, p.small, ul.key, .keyline, .tl-more, .btn, .tr-link, .tr-to, label, thead, .hy-when span, .cp-chart, summary';
  const INLINE = /^(inline|contents|ruby)/;
  /* a row of a table, the dates of an office or a place with its day: small pieces that are said in one breath, with a comma between them */
  const ROW = 'tr, li, .meta, .hy-at, .hy-when', LONG = 'p, h1, h2, h3, h4, ul, ol, div, table';
  const comma = { data: ', ' }, point = { data: '. ' };
  /** the passages of a page in their order: each is one paragraph, heading or line of a list, with the pieces of text it is made of */
  function gather(root) {
    const out = [];
    const walk = function (el) {
      if (el.matches(SKIP) || (el.tagName === 'DETAILS' && !el.open)) return;
      const row = el.matches(ROW) && !el.querySelector(LONG);
      let run = [];
      const close = () => { if (run.some(t => /[\p{L}\d]/u.test(t.data))) out.push({ el, text: run }); run = []; };
      const flow = function (node) {
        node.childNodes.forEach(function (c) {
          if (c.nodeType === 3) { run.push(c); return; }
          if (c.nodeType !== 1) return;
          if (c.tagName === 'BR') { close(); return; }
          /* the button of a hard word stands in the middle of a sentence */
          if (!c.matches('.term') && c.matches(SKIP)) return;
          const how = getComputedStyle(c).display;
          if (how === 'none') return;
          if (c.matches('.term') || INLINE.test(how) || row) {
            const n = run.length, bold = c.tagName === 'B' && !n && el.tagName === 'P';
            if (row && n && !INLINE.test(how)) run.push(comma);
            flow(c);
            /* a bold word that opens a paragraph is its title: "What followed" */
            if (bold && !/[.:!?]\s*$/.test(c.textContent) && /^\s*["'“‘]?[\p{Lu}\d]/u.test(c.nextSibling ? c.nextSibling.textContent : '')) run.push(point);
          } else { close(); walk(c); }
        });
      };
      flow(el); close();
    };
    walk(root);
    /* a heading with nothing under it that could be read is left out */
    const deep = p => (/^H[1-6]$/.test(p.el.tagName) ? +p.el.tagName[1] : 9), list = out.map(split).filter(p => p.say.length);
    for (let i = list.length - 1; i > 0; i--) if (deep(list[i]) < 9 && (!list[i + 1] || deep(list[i + 1]) <= deep(list[i]))) list.splice(i, 1);
    return list;
  }
  /* a point after one of these does not end a sentence */
  const SHORT = /(?:^|[\s("“])(?:Dr|Mr|Mrs|Ms|St|Prof|Gen|Col|Lt|Maj|Brig|Capt|Sgt|Rev|Hon|Sen|Gov|No|Nos|vs|cf|ca|c|e\.g|i\.e|[A-Z])\.$/;
  /** cuts a passage into sentences, and very long sentences at a comma, because some voices stop after a quarter of a minute */
  function split(p) {
    const all = p.text.map(t => t.data).join(''), cuts = [0], rows = p.text.includes(comma), end = /[.!?]["'”’)]*\s+(?=["'“‘(]*[\p{Lu}\d])/gu;
    let m;
    while (!rows && (m = end.exec(all))) if (!SHORT.test(all.slice(0, m.index + 1))) cuts.push(m.index + m[0].length);
    cuts.push(all.length); p.say = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
      let a = cuts[i]; const b = cuts[i + 1];
      while (b - a > 240) {
        const part = all.slice(a, a + 220), at = Math.max(part.lastIndexOf(', '), part.lastIndexOf('; '), part.lastIndexOf(': '));
        const cut = a + (at > 60 ? at + 2 : part.lastIndexOf(' ') > 0 ? part.lastIndexOf(' ') + 1 : 220);
        p.say.push([a, cut]); a = cut;
      }
      p.say.push([a, b]);
    }
    p.all = all; p.say = p.say.filter(([a, b]) => /[\p{L}\d]/u.test(all.slice(a, b)));
    return p;
  }
  /** the words as a voice can say them. English voices spell out letters they do not know, so dots below, tone marks and hooks go */
  const HOOK = { 'ɓ': 'b', 'ɗ': 'd', 'ƙ': 'k', 'ƴ': 'y', 'Ɓ': 'B', 'Ɗ': 'D', 'Ƙ': 'K', 'Ƴ': 'Y' };
  const aloud = N.aloud = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[ɓɗƙƴƁƊƘƳ]/g, c => HOOK[c])
    .replace(/\+234pedia/g, 'plus 2 3 4 pedia').replace(/₦\s?([\d.,]*\d)( (?:thousand|million|billion|trillion))?/g, '$1$2 naira').replace(/\bN(\d[\d.,]*)( (?:thousand|million|billion|trillion))?/g, (a, n, k) => { const e = n.match(/[.,]*$/)[0]; return n.slice(0, n.length - e.length) + (k || '') + ' naira' + e; }).replace(/(\d)\s?[–—]\s?(\d)/g, '$1 to $2').replace(/(\s*,)+/g, ',').replace(/([.:!?]),/g, '$1').replace(/›/g, ',').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
  /** the place of a sentence on the page */
  function range(p, [a, b]) {
    const r = document.createRange(); let at = 0, open = false;
    while (b > a && /\s/.test(p.all[b - 1])) b--;
    while (a < b && /\s/.test(p.all[a])) a++;
    for (const t of p.text) {
      const n = t.data.length, real = t.nodeType === 3;
      if (real && !open && a < at + n) { r.setStart(t, Math.max(0, a - at)); open = true; }
      if (real && open) r.setEnd(t, Math.min(n, b - at));
      if (b <= at + n) break;
      at += n;
    }
    return r;
  }

  /* ---------- which voice ---------- */
  /* joke and robot voices that come with a Mac */
  const JOKE = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Organ|Pipe Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/;
  const LAND = { NG: 'Nigeria', GB: 'Britain', US: 'United States', ZA: 'South Africa', KE: 'Kenya', TZ: 'Tanzania', GH: 'Ghana', IN: 'India', AU: 'Australia', IE: 'Ireland', CA: 'Canada', NZ: 'New Zealand', SG: 'Singapore', HK: 'Hong Kong', PH: 'Philippines', SCOTLAND: 'Scotland' };
  const land = v => (v.lang.split(/[-_]/)[1] || '').toUpperCase();
  /** the English voices of this device: those from Nigeria first, then the one that the device itself would take */
  function voices() {
    if (!synth) return [];
    const all = synth.getVoices().filter(v => /^en\b/i.test(v.lang.replace('_', '-')) && !JOKE.test(v.name)), rank = v => (land(v) === 'NG' ? 0 : v.default ? 1 : land(v) === 'GB' ? 2 : 3);
    return all.map((v, i) => [v, i]).sort((x, y) => rank(x[0]) - rank(y[0]) || x[1] - y[1]).map(x => x[0]);
  }
  const voice = () => { const l = voices(); return l.find(v => v.voiceURI === mem().uri) || l[0] || null; };
  const named = v => v.name.replace(/^(Microsoft|Google) /, '').replace(/ Online \(Natural\)/, '').replace(/ - English.*$/, '').replace(/\s*\(.*\)$/, '') + (LAND[land(v)] ? ', ' + LAND[land(v)] : '') + (v.localService ? '' : ', online');

  /* ---------- the bar ---------- */
  const ICON = { play: 'M6 3.500V20.500L20.500 12Z', pause: 'M5 3.500H10V20.500H5ZM14 3.500H19V20.500H14Z', back: 'M19 4V20L8 12ZM4 4H7V20H4Z', on: 'M5 4V20L16 12ZM17 4H20V20H17Z', ear: 'M3 9V15H7L13 20V4L7 9ZM15.500 8.200A5 5 0 0 1 15.500 15.800M18 5A9 9 0 0 1 18 19' };
  const icon = k => '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="' + ICON[k] + '" fill="currentColor"' + (k === 'ear' ? ' stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill-opacity="1"' : '') + '/></svg>';
  const EAR = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 9V15H7L12.500 19.500V4.500L7 9Z" fill="currentColor"/><path d="M15.500 8.500A5 5 0 0 1 15.500 15.500M18 5.500A9 9 0 0 1 18 18.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const bar = document.createElement('section');
  bar.id = 'voice'; bar.className = 'vo'; bar.hidden = true; bar.setAttribute('aria-label', 'Reading aloud');
  bar.innerHTML = '<div class="vo-in"><div class="vo-keys"><button type="button" data-vo="back" aria-label="The passage before">' + icon('back') + '</button><button type="button" data-vo="play" class="big" aria-label="Pause">' + icon('pause') + '</button><button type="button" data-vo="on" aria-label="The next passage">' + icon('on') + '</button></div>' +
    '<div class="vo-say"><p class="vo-what"></p><p class="vo-tip"></p></div>' +
    '<div class="vo-more"><button type="button" class="vo-set" data-vo="set" aria-expanded="false" aria-controls="vo-set">Voice<span> and speed</span></button><button type="button" class="vo-end" data-vo="end">Stop</button></div>' +
    '<div id="vo-set" class="vo-pick" hidden><label>Speed <select class="vo-rate"><option value="0.7">Very slow</option><option value="0.85">Slow</option><option value="1">Normal</option><option value="1.25">Fast</option><option value="1.6">Very fast</option></select></label><label class="vo-who">Voice <select class="vo-voice"></select></label><p class="vo-note"></p></div></div>';
  document.getElementById('say').before(bar);
  const $ = s => bar.querySelector(s), what = $('.vo-what'), tip = $('.vo-tip'), key = $('[data-vo="play"]'), rate = $('.vo-rate'), who = $('.vo-voice'), set = $('#vo-set');
  const speed = () => mem().rate || (N.kids() ? 0.85 : 1);

  /* what is going on: list = passages, i = passage, k = sentence, on = being read now; the turn makes late answers of an old sentence void */
  let R = null, turn = 0, keep = null, sound = null, follow = true, tape = {};
  const buttons = () => N.$$('.vo-go').forEach(function (b) {
    const on = !!R && (R.stop === undefined) === !b.closest('.tr-story');
    b.setAttribute('aria-pressed', on); N.$('span', b).textContent = on ? 'Stop listening' : b.dataset.say;
  });
  function show(tipText) {
    bar.hidden = !R; document.documentElement.classList.toggle('vo-on', !!R); buttons();
    if (!R) return;
    key.innerHTML = icon(R.on ? 'pause' : 'play'); key.setAttribute('aria-label', R.on ? 'Pause' : 'Go on reading');
    what.textContent = R.title;
    if (tipText !== undefined) tip.innerHTML = tipText;
    $('[data-vo="back"]').disabled = !R.rec && !(R.i > 0 || R.k > 0); $('[data-vo="on"]').disabled = !R.rec && R.i >= R.list.length - 1;
  }
  function pick() {
    const l = voices(), v = voice(), rec = R && R.rec; rate.value = String([0.7, 0.85, 1, 1.25, 1.6].reduce((a, b) => (Math.abs(b - speed()) < Math.abs(a - speed()) ? b : a)));
    who.innerHTML = l.map((x, i) => '<option value="' + i + '"' + (x === v ? ' selected' : '') + '>' + N.esc(named(x)) + '</option>').join('') || '<option>The voice of this device</option>'; who.disabled = l.length < 2;
    $('.vo-who').hidden = !!rec;
    $('.vo-note').innerHTML = rec ? 'Read by ' + N.esc(R.rec.by || 'a person') + '. ' + (synth ? '<button type="button" class="vo-swap" data-vo="swap">Use the voice of this device</button>' : '') + (R.rec.cap && R.rec.cap.length ? '<details><summary>The words of the recording</summary><p>' + R.rec.cap.map(c => N.esc(c[1])).join(' ') + '</p></details>' : '')
      : 'The voice belongs to your device or browser, so names may sound wrong.' + (l.some(x => !x.localService) ? ' With a voice marked “online” the browser sends the text to its maker to be spoken.' : '') + (l.length && !l.some(x => land(x) === 'NG') ? ' A Nigerian voice appears here if your device has one.' : '');
  }
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', () => { if (!set.hidden) pick(); });

  /* ---------- the mark on the page ---------- */
  const paint = window.CSS && CSS.highlights && window.Highlight;
  let lit = null;
  function unmark() { if (paint) CSS.highlights.delete('vo'); if (lit) lit.classList.remove('vo-lit'); lit = null; }
  function mark(p, s) {
    unmark(); if (!p.el.isConnected) return;
    const r = s ? range(p, s) : null;
    if (paint && r) CSS.highlights.set('vo', new Highlight(r)); else { lit = p.el; lit.classList.add('vo-lit'); }
    let b = (r || p.el).getBoundingClientRect(); if (!b.height) b = p.el.getBoundingClientRect();
    const top = N.$('.hdr').getBoundingClientRect().bottom + 12, foot = innerHeight - bar.offsetHeight - 24, seen = b.top >= top && b.top < foot - 20;
    if (seen && b.bottom <= foot) { follow = true; return; }
    /* a reader who has moved on by hand is not pulled back, until the voice comes to where they are */
    if (!follow || p.el.closest('.tr-story')) return;
    scrollBy({ top: b.top - top - (foot - top) * 0.22, behavior: calm.matches ? 'auto' : 'smooth' });
  }
  ['wheel', 'touchmove'].forEach(k => addEventListener(k, e => { if (R && !bar.contains(e.target)) follow = false; }, { passive: true }));
  addEventListener('keydown', e => { if (R && /^(Arrow(Up|Down)|Page|Home|End| )/.test(e.key) && !bar.contains(e.target)) follow = false; });

  /* ---------- reading with the voice of the device ---------- */
  /** ends the sentence that is being said. Many phones cannot pause a voice, so a pause ends the sentence and going on says it again */
  function hush() { turn++; keep = null; if (synth && (synth.speaking || synth.pending)) synth.cancel(); if (sound) sound.pause(); }
  const mute = function (text) { if (!R) return; R.on = false; hush(); unmark(); show(text); };
  function say() {
    const mine = ++turn, p = R.list[R.i], s = p.say[R.k], u = new SpeechSynthesisUtterance(aloud(p.all.slice(s[0], s[1]))), v = voice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = speed(); keep = u; /* Chrome forgets a sentence that nothing points to, and then never says that it has ended */
    let begun = false;
    u.onstart = () => { begun = true; if (mine === turn && R.fresh) { R.fresh = false; show(TIP); } };
    u.onend = () => { if (mine === turn) next(); };
    u.onerror = function (e) {
      if (mine !== turn) return;
      mute(e.error === 'not-allowed' ? 'The browser wants a press first. Press the arrow.' : e.error === 'network' ? 'This voice needs the internet. Choose another under “Voice and speed”.' : NONE);
    };
    mark(p, s); show();
    synth.speak(u);
    /* a device without a voice says nothing at all: some browsers even claim to be speaking then */
    setTimeout(() => { if (mine === turn && !begun && (!synth.speaking || !synth.getVoices().length)) mute(NONE); }, 4000);
    setTimeout(() => { if (mine === turn && !begun) mute(NONE); }, 12000);
  }
  const NONE = 'No voice answered. This device may have no English voice yet. Look for “text to speech” in its settings.';
  const TIP = 'Press any paragraph to hear it from there.';
  function next() {
    if (R.k + 1 < R.list[R.i].say.length) R.k++;
    else if (R.i + 1 < R.list.length) { R.i++; R.k = 0; } else { over(); return; }
    say();
  }
  /** the end of a page: the history goes on with its next chapter if the reader wishes */
  function over() {
    const go = N.$('.hy-end a.on[href^="#h-"]', main), all = R.stop !== undefined ? 'Go to another stop to hear its story.' : 'That was the whole page.';
    turn++; R.on = false; R.done = true; R.i = R.k = 0; unmark();
    show(all + (go && (R.rec ? record(go.hash.slice(1)) : go.hash !== '#h-who') ? ' <button type="button" data-vo="chapter">Listen to the next chapter</button>' : ''));
  }
  function play() {
    if (!R) return;
    hush(); R.on = true; R.done = false;
    if (R.rec) { tapeOn(); return; }
    say();
  }
  function to(i, k) { R.i = Math.max(0, Math.min(R.list.length - 1, i)); R.k = k || 0; follow = true; play(); }
  function stop() {
    if (!R) return;
    const inside = bar.contains(document.activeElement);
    R = null; hush(); unmark(); set.hidden = true; $('[data-vo="set"]').setAttribute('aria-expanded', false); show();
    if (sound) { sound.removeAttribute('src'); sound = null; }
    const b = N.$('.vo-go', main); if (inside && b) b.focus({ preventScroll: true });
  }

  /* ---------- a recording of a real person ---------- */
  /* rec: { src, by, at: [[second, place]], cap: [[second, words]] }. A place is "e3" (event of a chapter), "p2" (paragraph) or "s4" (stop of a tour, from 1) */
  const record = raw => { const r = tape[raw]; return (r && r[N.kids() ? 'kids' : 'std']) || null; };
  const spot = s => (s[0] === 'e' ? N.$('#hy-' + s, main) : s[0] === 'p' ? (N.$('.story', main) || main).children[+s.slice(1) - 1] : null);
  function tapeOn() {
    if (!sound) {
      const a = sound = new Audio(), rec = R.rec; a.preload = 'auto'; a.src = rec.src;
      if (R.from) a.currentTime = R.from;
      const fail = function () { if (a !== sound) return; sound = null; if (!R) return; if (!synth) { mute('The recording did not load. Check the connection and press the arrow.'); return; } R.rec = null; pick(); N.say('The recording did not load. The voice of the device reads instead.'); play(); };
      a.addEventListener('error', fail); a.addEventListener('ended', () => { if (a === sound && R) over(); });
      a.addEventListener('timeupdate', function () {
        if (a !== sound || !R || !R.on) return;
        const t = a.currentTime, c = (rec.cap || []).filter(x => x[0] <= t).pop(), m = (rec.at || []).filter(x => x[0] <= t).pop();
        if (R.till && t >= R.till) { a.pause(); over(); return; }
        if (c && c !== R.cap) { R.cap = c; tip.textContent = c[1]; }
        if (m && m !== R.mark) { R.mark = m; const el = spot(m[1]); if (el) mark({ el }); }
      });
    }
    sound.playbackRate = speed();
    if (R.till && sound.currentTime >= R.till - 0.1 || sound.ended) sound.currentTime = R.from || 0;
    show(R.cap ? undefined : 'Read by ' + N.esc(R.rec.by || 'a person') + '.');
    const p = sound.play(); if (p) p.catch(e => { if (e.name === 'NotAllowedError') mute('The browser wants a press first. Press the arrow.'); });
  }
  /** the piece of a recording that belongs to one stop of a tour */
  function piece(rec, i) { const at = rec.at || [], n = at.findIndex(x => x[1] === 's' + (i + 1)); if (n < 0) return null; const e = at.slice(n + 1).find(x => x[1][0] === 's'); return { from: at[n][0], till: e ? e[0] : 0 }; }

  /* ---------- starting ---------- */
  let here = '', kind = '';
  function begin(stopOf) {
    const story = stopOf !== undefined ? N.$('.tr-story', main) : null, h = N.$('h1', main);
    hush(); if (sound) { sound.removeAttribute('src'); sound = null; }
    /* the texts of a tour stand in a part that is closed at first */
    if (kind === 'tour' && !story) { const d = N.$('.tr-all', main); if (d) d.open = true; }
    let rec = mem().device ? null : record(here), cut = null;
    if (rec && story) { cut = piece(rec, stopOf); if (!cut) rec = null; }
    const list = gather(story || main);
    if (!list.length || (!rec && !synth)) { stop(); return; }
    R = Object.assign({ list, i: 0, k: 0, on: true, fresh: true, rec, title: (story ? N.$('h2', story) : h).textContent.trim(), kids: N.kids() }, cut); if (story) R.stop = stopOf;
    follow = true; bar.hidden = false; pick(); show('Getting the voice ready.');
    play();
  }
  /** a chapter that still loads is waited for, a moment only */
  function ready(then) {
    let n = 0; const mine = here;
    (function look() {
      if (mine !== here) return;
      const s = N.$('.story', main);
      if ((N.$('.hy-load', main) || (s && !s.firstChild) || N.$('.tr-in > .wait', main)) && n++ < 40) { setTimeout(look, 100); return; }
      then();
    })();
  }
  const word = rec => (rec ? 'Listen to the recording' : N.kids() ? 'Read to me' : 'Listen to this page');
  const button = (text, cls) => '<button type="button" class="btn ' + (cls || '') + ' vo-go" aria-pressed="false" data-say="' + text + '">' + EAR + '<span>' + text + '</span></button>';
  const able = () => !!synth || !!record(here);
  function place() {
    const old = N.$('.vo-line', main); if (old) old.remove();
    const h = N.$('h1', main); if (!h || !PAGES.test(kind) || !able() || /^h-(events|who|war|sources)/.test(here)) return;
    let at = N.$('.hy-when', main) || h.closest('.art-head') || h; const p = at.nextElementSibling;
    if (at === h && p && p.tagName === 'P' && p.textContent.length < 90 && !p.matches('.wait')) at = p;
    at.insertAdjacentHTML('afterend', '<p class="vo-line">' + button(word(record(here))) + '</p>'); buttons();
  }
  N.voice = {
    /** called for every page that is drawn: how is 'stay' when it is the same page again, after a turn of the phone or another reading level */
    page(raw, page, how) {
      const same = raw === here && (how === 'stay' || how === 'late'), was = R; here = raw; kind = page; place();
      if (!was) return;
      if (was.next) { was.next = false; follow = true; ready(() => begin()); return; }
      if (!same || was.kids !== N.kids() || was.rec) { stop(); return; }
      if (was.stop !== undefined) return; /* the tour says itself what stands in its story */
      hush(); ready(() => { if (R !== was) return; const l = gather(main); was.list = l; was.i = Math.min(was.i, l.length - 1); was.k = Math.min(was.k, l[was.i].say.length - 1); if (was.on) play(); else show(); });
    },
    /** the button of one stop of a tour, and what happens when the reader comes to another stop */
    stopButton: i => (synth || record(here) && piece(record(here), i) ? '<p class="tools vo-stop">' + button(N.kids() ? 'Read to me' : 'Listen to this stop', 'lite') + '</p>' : ''),
    atStop(i) { if (R && R.stop !== undefined) { if (i < 0) stop(); else if (R.on || R.done) begin(i); else stop(); } buttons(); N.$$('.tr-story', main).forEach(s => s.setAttribute('aria-live', R ? 'off' : 'polite')); },
    stop, gather, now: () => R
  };
  main.addEventListener('click', function (e) {
    const b = e.target.closest('.vo-go');
    if (b) {
      const s = b.closest('.tr-story'), i = s ? +s.dataset.at : undefined;
      if (b.getAttribute('aria-pressed') === 'true') { stop(); return; }
      if (s) { s.setAttribute('aria-live', 'off'); begin(i); } else ready(() => begin());
      return;
    }
    /* a press on a paragraph goes on from there; links, buttons and marked text keep their own meaning */
    if (!R || R.rec || e.target.closest('a, button, input, select, textarea, summary, label, [role="button"], svg, canvas') || String(getSelection())) return;
    const n = R.list.findIndex(p => p.el === e.target || p.el.contains(e.target) && p.text.some(t => e.target.contains(t)));
    if (n >= 0) to(n);
  });
  bar.addEventListener('click', function (e) {
    const b = e.target.closest('[data-vo]'); if (!b || !R) return;
    switch (b.dataset.vo) {
      case 'play': if (R.on) { R.on = false; hush(); show(); } else { follow = true; play(); } break;
      case 'back': if (R.rec) { if (sound) sound.currentTime = Math.max(R.from || 0, sound.currentTime - 10); } else to(R.k ? R.i : R.i - 1); break;
      case 'on': if (R.rec) { if (sound) sound.currentTime += 10; } else to(R.i + 1); break;
      case 'end': stop(); break;
      case 'set': set.hidden = !set.hidden; b.setAttribute('aria-expanded', !set.hidden); if (!set.hidden) pick(); break;
      case 'swap': hush(); if (sound) { sound.removeAttribute('src'); sound = null; } R.rec = null; pick(); show(TIP); play(); break;
      case 'chapter': { const a = N.$('.hy-end a.on', main); if (a) { R.next = true; tip.textContent = 'Opening the next chapter.'; a.click(); } break; }
    }
  });
  rate.addEventListener('change', () => { mem().rate = +rate.value; N.keep(); if (!R) return; if (R.rec) { if (sound) sound.playbackRate = speed(); } else if (R.on) play(); });
  who.addEventListener('change', () => { const v = voices()[+who.value]; if (!v) return; mem().uri = v.voiceURI; N.keep(); if (R && R.on) play(); });
  addEventListener('pagehide', () => hush());
  N.extra('recordings.json').then(d => { tape = d.pages || {}; if (tape[here]) place(); }).catch(() => 0);
})();
