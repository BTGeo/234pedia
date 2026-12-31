/* The timeline, the eight periods, the glossary and the page about the encyclopedia. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc;
  const chips = ids => { const l = (ids || []).map(i => N.byId[i]).filter(Boolean); return l.length ? N.chips(l) : ''; };
  /** the events that changed the map */
  const MAPS = ['1914-01-01', '1939-04-01', '1947-01-01', '1954-10-01', '1961-02-11', '1963-08-09', '1967-05-27', '1976-02-03', '1987-09-23', '1991-08-27', '1996-10-01'];
  /** the chapters of the history from 1914 to the Biafran war that tell of that day */
  const told = d => { const l = N.told.day(d); return l.length ? '<p class="tl-more">In the history: ' + l.join('; ') + '</p>' : ''; };
  /** the page of the coups tells more about that day */
  const coup = d => { const c = N.world.coups.find(x => x.d === d && x.y !== 'plot'); return c ? '<p class="tl-more"><a href="#coup-' + c.i + '">More about this coup, and all the others</a></p>' : ''; };
  const event = e => '<li' + (e.big ? ' class="big"' : '') + ' data-d="' + e.d + '"><span class="line"></span><time class="num">' + N.fmt(e.d) + '</time><div class="what"><b>' + esc(e.t) + '</b><p>' + N.rich(e.s) + (MAPS.includes(e.d) ? ' <a href="#b-' + e.d.slice(0, 4) + '">See the map of ' + e.d.slice(0, 4) + '</a>.' : '') + '</p>' + N.tied(e.u, 'Where:') + told(e.d) + coup(e.d) + N.paperLine(e.d) + N.tiedPage(e) + '<p class="tl-more small">' + N.sure(e.v, 'event', e.vn) + (N.kids() ? '' : ' ' + (e.x.length > 1 ? 'Sources: ' : 'Source: ') + e.x.map(x => '<a href="' + esc(x[1]) + '">' + esc(x[0]) + '</a>').join('; ')) + '</p>' + (e.p && e.p.length ? '<div style="margin-top:9px">' + chips(e.p) + '</div>' : '') + '</div></li>';
  const eraOf = d => N.world.eras.find(e => d >= N.num(e.a) && d < (e.b === 'now' ? 9999 : N.num(e.b))) || N.world.eras[N.world.eras.length - 1];

  N.pages.timeline = function (el) {
    const st = N.state.time = N.state.time || { big: N.kids() };
    if (N.state.event) st.big = false;
    const list = N.world.events.filter(e => !st.big || e.big);
    let era = null;
    el.innerHTML = '<div class="wrap page"><h1>Timeline</h1><p>' + list.length + ' events from 1914 to today. The years up to 1970 are told step by step in <a href="#history">the history from 1914 to the Biafran war</a>.</p><p><button type="button" class="btn" aria-pressed="' + !!st.big + '">Main events only</button></p><ol class="tl">' +
      list.map(function (e) { const x = eraOf(N.num(e.d) + 0.001), head = x !== era ? '<li class="era"><h2><a href="#e-' + x.i + '">' + esc(x.t) + '</a></h2></li>' : ''; era = x; return head + event(e); }).join('') + '</ol></div>';
    N.$('.btn', el).addEventListener('click', () => { st.big = !st.big; N.redraw(); });
    if (N.state.event) {
      const li = N.$('[data-d="' + N.state.event + '"]', el); N.state.event = '';
      if (li) requestAnimationFrame(() => requestAnimationFrame(() => { li.scrollIntoView({ block: 'center' }); li.style.background = 'var(--wash)'; }));
    }
  };

  N.pages.e = function (el, id) {
    const e = N.eras[id], kids = N.kids();
    if (!e) return N.pages.lost(el, id);
    const a = N.num(e.a), b = e.b === 'now' ? N.num('now') : N.num(e.b), at = N.world.eras.indexOf(e), prev = N.world.eras[at - 1], next = N.world.eras[at + 1];
    const R = N.rulers().filter(r => r.B > a + 0.01 && r.A < b - 0.01), govs = N.world.govs.filter(g => N.num(g.b) > a + 0.01 && N.num(g.a) < b - 0.01), events = N.world.events.filter(x => N.num(x.d) >= a - 0.001 && N.num(x.d) < b);
    const known = N.people.filter(p => p.x && p.t.some(t => t.A != null && t.B != null && Math.min(t.B, b) - Math.max(t.A, a) > 0.05)).sort((x, y) => x.r - y.r);
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#timeline">Timeline</a></p><h1>' + esc(e.t) + '</h1><p style="margin-top:10px" class="num">' + N.fmt(e.a) + ' to ' + (e.b === 'now' ? 'present' : N.fmt(e.b)) + '</p><div class="reign"></div><div class="story" style="margin-top:24px">' + N.paras(kids ? [e.k] : e.s) + '</div>' + N.told.box(a, b, 'These years, step by step') + N.tourLinks(id) +
      '<h2 style="margin:32px 0 0">Leaders</h2><ul class="top3">' + R.map(r => '<li><a href="#p-' + r.p.i + '">' + N.face(r.p) + '<span><b>' + esc(r.p.n) + '</b><small>' + esc(r.t.l) + ', ' + N.span(r.t.a, r.t.b).replace(/^in /, '') + '</small></span></a></li>').join('') + '</ul>' +
      '<h2 style="margin:20px 0 10px">Governments</h2><ul class="chips">' + govs.map(g => '<li><a href="#g-' + g.i + '">' + esc(g.t) + '</a></li>').join('') + '</ul>' +
      (known.length ? '<h2 style="margin:32px 0 10px">People to know</h2>' + N.chips(known.slice(0, 24)) : '') +
      (events.length ? '<h2 style="margin:32px 0 6px">What happened</h2><ol class="tl">' + events.filter(x => !kids || x.big).map(event).join('') + '</ol>' : '') +
      '<p class="tools">' + (prev ? '<a class="btn" href="#e-' + prev.i + '">Before: ' + esc(prev.t) + '</a>' : '') + (next ? '<a class="btn" href="#e-' + next.i + '">Next: ' + esc(next.t) + '</a>' : '') + '</p></div>';
    const box = N.$('.reign', el);
    box.innerHTML = '<canvas aria-hidden="true"></canvas><div class="links">' + R.map(r => { const x = Math.max(a, r.A), y = Math.min(b, r.B); return '<a href="#p-' + r.p.i + '" tabindex="-1" title="' + esc(r.p.n) + '" aria-label="' + esc(r.p.n) + '" style="left:' + (x - a) / (b - a) * 100 + '%;width:' + (y - x) / (b - a) * 100 + '%"></a>'; }).join('') + '</div>' + N.key(R, kids, kids ? 'Each strip is one leader. A wide strip means many years.' : 'Each strip is one leader, as wide as the time in power in this period.');
    N.weaveLater(box.firstChild, () => N.paint(box.firstChild, N.stripsOf(R, a, b, box.clientWidth), 2));
    N.paintLegend(el, 1);
  };

  N.pages.words = function (el) {
    const kids = N.kids(), list = N.world.words.slice().sort((x, y) => (x.w < y.w ? -1 : 1));
    el.innerHTML = '<div class="wrap page"><p class="crumb"><a href="#subject-dictionary">Dictionary</a></p><h1>Hard words</h1><p>' + list.length + ' words about government and history, explained. In the articles, press any word with a dotted line under it.</p>' + N.dictionaryBar('words') + '<p class="filters"><label>Find a word<input type="search" autocomplete="off"></label></p><div class="words">' +
      list.map(w => '<section class="word" data-w="' + esc(w.w) + '"><h2>' + esc(w.w) + '</h2><p>' + N.rich(kids ? w.k : w.s) + '</p></section>').join('') + '</div><p class="none" hidden>No word like that yet.</p></div>';
    const rows = N.$$('.word', el), find = N.$('input', el), memo = N.memo;
    const show = function () {
      const q = N.plain(memo.q = find.value); let n = 0;
      rows.forEach(r => { const on = N.plain(r.textContent).includes(q); r.hidden = !on; n += on; });
      N.$('.none', el).hidden = n > 0;
    };
    find.addEventListener('input', show);
    if (memo.q) { find.value = memo.q; show(); }
    if (N.state.word) {
      const row = rows.find(r => r.dataset.w === N.state.word); N.state.word = '';
      if (row) requestAnimationFrame(() => requestAnimationFrame(() => { row.scrollIntoView({ block: 'center' }); row.style.background = 'var(--wash)'; }));
    }
  };

  N.pages.about = function (el) {
    const T = N.terms, P = N.people, n = f => N.commas(T.filter(f).length), k = f => N.commas(P.filter(f).length), open = T.filter(t => t.c === 0), births = P.filter(p => p.b2 || p.d2);
    const li = t => '<li>' + N.linkTo(t) + ', ' + esc(t.l) + ' (' + N.span(t.a, t.b) + ')' + (t.k ? '. ' + esc(t.k[0].toUpperCase() + t.k.slice(1)) : '') + '</li>';
    el.innerHTML = `<div class="wrap page"><h1>About and sources</h1>
<div class="story" style="margin-top:18px">
<p>This is +234pedia, an encyclopedia of the people who have held power in Nigeria, and of the countries, companies, contracts and weapons around them. It also tells the <a href="#history">history from 1914 to the Biafran war</a> in 43 chapters and names the <a href="#peoples">ethnic groups</a> with a tree of their languages. It was made to help people of any age, in Nigeria or abroad, understand how the country has been governed and by whom.</p>
<p>It is an original work. The name, the design, the texts and the drawings were made for it. It takes its spirit from the disc encyclopedias that many families once had, but nothing in it is copied from them.</p></div>
<div class="clothkey" style="margin-top:22px"><h2>How to read the cloth</h2><p>Each strip is one leader or one government. The widths here are the same as on the first page.</p>${N.legend('Width', N.kids())}</div>
<div class="two" style="margin-top:36px"><div>
<h2>Two ways to read</h2><p>Standard pages are full articles with sources. Kids pages use short sentences and simple words. The switch is at the top of every page.</p>
${N.kids() ? '' : '<h2 style="margin-top:28px">Screen readers and keyboard</h2><p>The pages can be used with the programs that read a screen aloud, such as VoiceOver, TalkBack and NVDA, and with the keyboard alone.</p>'}
<h2 style="margin-top:28px">How the search answers</h2><p>The <a href="#find">search</a> reads every page of this encyclopedia and nothing else. An answer at the top of the results is put together from the same dates, offices and texts as the pages, and it links to the page behind it. It can misunderstand a question, so look at that page before you rely on it. When it is not sure, it shows pages and no answer. It works on your own device, and the encyclopedia sends what you type to nobody. Your last searches are kept in your browser until you clear them.</p>
<h2 style="margin-top:28px">How it writes about those in power</h2><p>No government has a say in what stands here. Each government has a part on <a href="#critics">what critics said</a>, whoever ruled at the time: the British, elected leaders or soldiers. An accusation is named as an accusation, with the person who made it and the source, and the answer of the government stands beside it where one was found. A second page shows <a href="#journalists">journalists</a> who spoke against governments and those who spoke for them.</p>
<h2 style="margin-top:28px">Where the cloth comes from</h2><p>The cloths follow three classic weaves of the Yoruba: sanyan, which is tan, alaari, which is crimson, and etu, which is dark indigo. The meanings given to the colours and the shapes were made up for this encyclopedia. They are not a tradition.</p>
<h2 style="margin-top:28px">The colours of the page</h2><p>Green and white are the colours of the flag of Nigeria. The gold is that of the national flower, Costus spectabilis, which is yellow. The colours of the cloth are separate from this and keep their own meaning.</p>
<h2 style="margin-top:28px">Who is in it</h2><p>${N.commas(P.length)} people with ${N.commas(T.length)} terms of office: leaders of the country, vice presidents, premiers, governors and their deputies, ministers, ministers of the regions, senators, the Presidents and Speakers of the National Assembly, the people around the President, the justices of the Supreme Court and the heads of three other federal courts. ${k(p => p.x)} of them have a biography written for this encyclopedia. The others have a short entry put together from the facts in the data.</p>
<p>The members of the House of Representatives that opened in June 2023 are named in the <a href="#assembly">hall of the National Assembly</a>, but have no articles yet.</p>
<p>Not in it yet: members of earlier Houses, the chief judges of the states, state commissioners, members of the state assemblies, local government chairs and military councils.</p>
</div><div>
<h2>How sure is it?</h2><p>Offices, dates and events carry a small mark, from “official record” to “only Wikipedia”. <a href="#sure">What the marks mean, and how many there are of each</a>.</p><table class="tbl"><tbody>
${N.sureOrder.filter(v => T.some(t => t.v === v)).map(v => '<tr><td>Terms: ' + N.sureMarks[v][0].toLowerCase().replace('wikipedia', 'Wikipedia') + '</td><td class="num">' + n(t => t.v === v) + '</td></tr>').join('\n')}
<tr><td>Terms with a missing date</td><td class="num">${n(t => t.d === 'm')}</td></tr>
<tr><td>Terms with a date worked out from other dates</td><td class="num">${n(t => t.d === 'e')}</td></tr>
<tr><td>People with a photo</td><td class="num">${k(p => p.ph)}</td></tr>
<tr><td>People with no Wikipedia page or life record found</td><td class="num">${k(p => !p.w)}</td></tr>
<tr><td>People whose sources give two dates of birth or death</td><td class="num">${births.length}</td></tr></tbody></table>
<p class="soft">The heads of state, most of the vice presidents and the British governors have been compared with official and first-hand sources: the London Gazette, the Colonial Office Lists, the Nigeria Year Books, speeches of the day and reports of governments. The other terms rest mostly on lists, many of them from Wikipedia, and have not been checked against the gazettes yet. If you hold a gazette or a newspaper of the day that says otherwise, trust it over this page.</p>
<h2 style="margin-top:28px" id="mistake">Found a mistake?</h2>
<p>${N.kids() ? 'Ask a grown-up to write to ' + N.mail() + ' for you. Say which page it is on and what is wrong.' : 'Write to ' + N.mail() + ' and say which page it is on, what is wrong, and where the right fact can be found. A newspaper of the day, a gazette or a book helps most.'}</p>
<p>${N.mailCopy()}</p>
<h2 style="margin-top:28px" id="named">Are you named here?</h2>
<p>${N.kids() ? 'If this encyclopedia says something about you or your family that is wrong, ask a grown-up to write to the same address.' : 'If a page about you is wrong or lacks your answer, write to the same address and say which sentence it is. It will be checked against its sources. What is wrong will be corrected, and an answer to an accusation will be added beside it. If you hold the rights to a picture or a text shown here, say so, and it will be credited as you wish or taken out.'}</p>
<h2 style="margin-top:28px" id="privacy">Your data</h2>
<p>${N.kids() ? 'You do not need a name or a password here. What you search for and save stays on your own device.' : '+234pedia has no accounts, no advertising and no trackers. What you search for and save stays in your own browser. The public site is hosted by GitHub, which <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages">logs the IP address of visitors for security</a>. If you write to us, we use your address only to answer you. The Share button sends nothing by itself: WhatsApp or X opens only when you press its name, and then its own rules apply.'}</p>
</div></div>
<h2 style="margin:40px 0 10px">Where the facts come from</h2>
<p style="max-width:61ch">The offices and dates come from public lists, mostly on <a href="https://en.wikipedia.org/">Wikipedia</a> (text under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>) and <a href="https://www.worldstatesmen.org/Nigeria.htm">WorldStatesmen</a>. Birth dates, birthplaces, schools and jobs come from <a href="https://www.wikidata.org/">Wikidata</a>, which is free of copyright, and from Wikipedia pages. The maps are drawn from the shapes of the local government areas made by the Geospatial Lab of the <a href="https://www.iita.org/">International Institute of Tropical Agriculture</a> in 2003, after the Administrative Map of Nigeria of Federal Surveys, 11th edition, 2000. The rivers and the land of the Southern Cameroons come from <a href="https://www.naturalearthdata.com/">Natural Earth</a>, which is in the public domain. The typeface is Atkinson Hyperlegible Next, made by the Braille Institute for readers with low vision, with letters added here for Nigerian names and the naira sign. The hooked letters of Hausa come from Andika. Both are under the Open Font License.</p>
<h2 style="margin:40px 0 10px">How the old borders were drawn</h2>
<p style="max-width:61ch">The <a href="#states">map with the slider</a> puts today’s 774 local government areas together again in the way they belonged together at each date. The lists of areas come from the laws that made the states, as printed in the government gazettes of <a href="https://archive.gazettes.africa/archive/ng/1967/ng-government-gazette-supplement-dated-1967-05-27-no-37-part-a.pdf">1967</a> and <a href="https://archive.gazettes.africa/archive/ng/1976/ng-government-gazette-supplement-dated-1976-03-17-no-14-part-a.pdf">1976</a>, and from lists of the states made later. The provinces follow the <a href="https://archive.org/details/nigeriahandbookc00nigeria">Nigeria Handbook of 1922</a>, the government’s yearly reports and the <a href="https://commons.wikimedia.org/wiki/File:Administrative_map_of_Nigeria_1965.jpg">official map of 1965</a>. Because old borders are drawn along the edges of today’s areas, very small changes may not show, and a few places are uncertain: the land around Lagos lagoon, the edges of the capital territory, and some villages that a commission moved in 1976. The six zones are younger than most of the states. On the page of the states, a state of the past has the colour of the zone in which most of its land lies today.</p>
<h2 style="margin:40px 0 10px">How the history was written</h2>
<p style="max-width:61ch">The <a href="#history">history from 1914 to the Biafran war</a> began with a document called “The challenge of Nigeria”, the written text of four videos. Every event in it was compared with other sources, above all with papers of the time: weekly reports of American observers, the Nigeria Year Books, reports of TIME magazine, the official record of the talks at Aburi and a police report on the first coup. Events that the document leaves out were added. Each event names its sources, and where they differ the page says so. The <a href="#h-war">map of the war</a> was put together from the days on which towns changed hands, and it is approximate. <a href="#h-sources">All the sources of the history</a> stand on a page of their own, and so does <a href="#h-dispute">what is still in dispute</a>.</p>
<h2 style="margin:40px 0 10px">Where the old newspapers come from</h2>
<p style="max-width:61ch">The front pages in <a href="#newspapers">Old newspapers</a> were read from scans of the National Library of Nigeria on <a href="https://commons.wikimedia.org/wiki/Category:PD_Nigeria_-_Newspaper">Wikimedia Commons</a>, and from pages of <a href="https://archivi.ng/">Archivi.ng</a>, an archive that keeps old Nigerian papers. They are shown as small pictures beside words written for this encyclopedia. What a paper claims is named as its claim, and what followed comes from other sources.</p>
<h2 style="margin:40px 0 10px">Where the pages on government come from</h2>
<p style="max-width:61ch">The left side of each page in <a href="#governed">How Nigeria is governed</a> was written from the text of the law itself: the Constitution of 1999 with its changes up to 2023, the Electoral Act 2026 and the bill on state police as it was sent to the states. The printed law on state police was not found by the end of 2026. The right side comes from judgments, official records and newspapers, and each event names them. Nothing here is legal advice, and a court may read a section in another way.</p>
<h2 style="margin:40px 0 10px">Where the prices of each year come from</h2>
<p style="max-width:61ch">The prices of petrol on <a href="#born">The year you were born</a> come from the government gazette of 15 October 1973, from radio and newspaper reports of the days on which the price changed, and since 2016 from the monthly surveys of the National Bureau of Statistics. The wages come from the laws on the minimum wage and from the yearly reports of the colonial government. The rise of prices and the number of people come from the World Bank, the value of the dollar up to 2023 from the Penn World Table. Each number names its source. Where none was found, the page says “not known” and nothing was guessed.</p>
<h2 style="margin:40px 0 10px">How the list of ethnic groups was made</h2>
<p style="max-width:61ch">The <a href="#peoples">610 peoples</a> come from three sources that were compared name by name: Roger Blench’s Atlas of Nigerian Languages (4th edition, 2019), read through the <a href="https://en.wikipedia.org/wiki/Languages_of_Nigeria">pages of Wikipedia</a> that copy its tables, the <a href="https://allafrica.com/stories/201705110011.html">list of 371 “tribes”</a> that the newspaper Vanguard printed in 2017, and <a href="https://glottolog.org">Glottolog</a>, a catalogue of the world’s languages (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), which also gives the branches of the tree. There is no official list, and other lists count fewer or more. States were brought up to date by hand where the atlas still names old ones. The page of each people says in how many sources it was found. The text of Wikipedia is under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, and so are the tables taken from it here.</p>
<h2 style="margin:40px 0 10px">How the language map was made</h2>
<p style="max-width:61ch">The <a href="#languages">map of the languages</a> was drawn for this encyclopedia from open data. The areas come from the Glottography Consortium (2025), <a href="https://doi.org/10.5281/zenodo.15287258">a dataset derived from the Atlas of the World’s Languages</a> of R. E. Asher and Christopher Moseley (2007), under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. They were cut at the border, simplified and joined by people. A few areas that were plainly misplaced were left out. Each was compared with the places in Blench’s atlas and in Glottolog, and where they do not agree the map shows a question mark. Small languages without an area stand as dots, at the place that Glottolog gives or in the middle of their local government area. Capitals and parks come from Wikidata.</p>
<h2 style="margin:40px 0 10px">How the dictionary was made</h2>
<p style="max-width:61ch">The list of everyday words was chosen for this encyclopedia, and the notes were written for it. The words of the <a href="#dictionary">nine languages</a> were compared with open word lists: <a href="https://github.com/google-research/url-nlp/tree/main/gatitos">GATITOS</a> by Google (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), the <a href="https://asjp.clld.org">ASJP Database</a> (CC BY 4.0), <a href="https://www.wikidata.org/wiki/Wikidata:Lexicographical_data">the word lists of Wikidata</a>, and for Igbo the dictionary of Kay Williamson as the Igbo API gives it. Not every word stands in two of them; a few common Hausa and Igbo words rest on general knowledge. No native speaker has read the lists yet. The <a href="#dictionary-count">numbers of the smaller languages</a> come from <a href="https://github.com/numeralbank/channumerals">Numeral Systems of the World’s Languages</a> by Eugene Chan and many helpers (CC BY 4.0), in the phonetic alphabet.</p>
<h2 style="margin:40px 0 10px">How the atlas was made</h2>
<p style="max-width:61ch">The maps of the <a href="#atlas">atlas</a> were computed and drawn for this encyclopedia from open data; no printed atlas was traced. Under each map stands where it comes from. The picture by day contains modified Copernicus Sentinel data (2025), processed by <a href="https://www.digitalearthafrica.org">Digital Earth Africa</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The lights by night are those of the VIIRS instruments of NOAA and NASA, on nights without a moon. Heights: public surveys such as SRTM. Rain: <a href="https://www.chc.ucsb.edu/data/chirps">CHIRPS</a>. Temperature: ERA5 of the Copernicus Climate Change Service and ECMWF; neither the European Commission nor ECMWF is responsible for the use made of it here. Ecoregions: <a href="https://ecoregions.appspot.com">RESOLVE</a>, CC BY 4.0. Rocks: US Geological Survey. The climates were worked out here from rain and temperature. The figures for each state come from surveys of the National Population Commission, the National Bureau of Statistics, UNICEF and Oxford. Such surveys ask a sample of homes, and two of them seldom agree.</p>
<h2 style="margin:40px 0 10px">How the hall was drawn</h2>
<p style="max-width:61ch">The <a href="#assembly">hall of the National Assembly</a> is a drawing, not the real seating plan. Its seats stand in the order of the states or of the parties. The senators and their parties are those of the lists used for their articles. The members of the House of Representatives come from the roll in the <a href="https://placng.org/i/wp-content/uploads/2025/06/House-of-Reps-votes-and-proceedings-Tuesday-13-June-2023.pdf">record of its first day, 13 June 2023</a>, kept by the Policy and Legal Advocacy Centre. The record prints one name twice, and the second place was corrected to <a href="https://nass.gov.ng/mps/single/282">Solomon Bob</a>. The names were compared with <a href="https://en.wikipedia.org/wiki/2023_Nigerian_House_of_Representatives_election">two</a> <a href="https://en.wikipedia.org/wiki/List_of_members_of_the_House_of_Representatives_of_Nigeria,_2023%E2%80%932027">lists</a> on Wikipedia, with the lists by state that <a href="https://orderpaper.ng/table_tags/10th-national-assembly-members">OrderPaper</a> made in 2024, and with news reports. At least one of them confirms 358 of the 359 names. For the seat of Binji and Silame in Sokoto State the second report names only the party. One party was corrected: the record gives the APC for Ismail Dalha Kusada of Katsina State, but he was <a href="https://www.pulse.ng/news/politics/pdp-wins-kankiakusadaingawa-federal-constituency-of-katsina-state/dpn09mk.amp">elected for the PDP</a>. Members who came or went later are not in it yet.</p>
<h2 style="margin:40px 0 10px" id="galaxy-made">How the galaxy was made</h2>
<p style="max-width:61ch">The <a href="#galaxy">galaxy</a> is a mind map of Nigeria in nine categories: country, organization, company, asset manager, government, person, contract, weapon and time. <span class="gx-n1">More than 450</span> entries and <span class="gx-n2">more than 1,200</span> connections were written for it one by one, from encyclopedia articles, news reports, company pages and government papers. Each of these connections names its source, and the names, numbers and dates in its sentence were compared with that source. The other connections come from the terms of office and the events in this encyclopedia.</p>
<p style="max-width:61ch">An unbroken line stands for something that a record shows. A broken line stands for a claim, or for something that people still dispute. A line is never a finding of guilt: it says only what its sentence says. Shares in companies change often, so each one carries its date.</p>
<p style="max-width:61ch">A theme runs across the nine categories. The first one is <a href="#galaxy-religion">religion</a>: churches, Muslim bodies, older beliefs, their leaders, and the events and laws that touched on faith. The faith of a politician is named only when that person also holds a religious office. Armed groups that speak in the name of a faith are not counted among its bodies.</p>
<p style="max-width:61ch">A star stands in the arm of its category, and in the ring of the period in which it enters the story of Nigeria. A bigger star has more connections, or held a higher office. Its exact place inside the ring has no meaning. The colours and the signs of the nine categories were chosen for this encyclopedia. This is a first set and not a full list, and it will grow.</p>
<details class="gxsrc"><summary>All the sources of the galaxy</summary><ol class="srcs"></ol></details>
<h2 style="margin:40px 0 10px">How the tours were built</h2>
<p style="max-width:61ch">The <a href="#tours">virtual tours</a> are models. Every place was put together from photos, reports and memories of its time. Each tour names its sources, and it says what is known, what is likely and what is a guess. The figures in them stand for nobody. The pictures are drawn on your own device with <a href="https://threejs.org/">three.js</a>, a free library (MIT licence, by the three.js authors). The places themselves were made for this encyclopedia.</p>
<h2 style="margin:40px 0 10px">Photos</h2>
<p style="max-width:61ch">The photos come from <a href="https://commons.wikimedia.org/">Wikimedia Commons</a>. Only photos that are free to use are here: they carry a free licence, or they are in the public domain. In Nigeria a photo enters the public domain 50 years after it was made public, but some other countries protect it for longer. The photos were cut and made smaller. One very dark photo, in the tour of the National Theatre, was also made brighter. Nothing else was changed. Some files there carry a free licence that is hard to believe. So a photo was left out when its page names a news site or a search engine as the source and shows no permission, when the uploader calls it their own work and nothing in the file shows that they took it, or when it was not clear which face in a group belongs to the person. If a file does not name the person, the article says so. People without a free photo have a cloth picture, with their initials woven into it.</p>
<details class="credits"><summary>Who made each photo of a person</summary><ul></ul></details>
<details class="credits-more"><summary>Who made each picture in the articles</summary><ul></ul></details>
<h2 style="margin:40px 0 10px">Full lists</h2>
<details class="srcbox"><summary>All the sources</summary><ol class="srcs"></ol></details>
<details><summary>The ${open.length} terms on which sources differ</summary><ul>${open.map(li).join('')}</ul></details>
<details><summary>The ${births.length} people with two dates of birth or death</summary><ul>${births.map(p => '<li><a href="#p-' + p.i + '">' + esc(p.n) + '</a>: ' + N.list([p.b2 && 'born ' + N.fmt(p.b) + ' or ' + N.fmt(p.b2), p.d2 && 'died ' + N.fmt(p.d) + ' or ' + N.fmt(p.d2)].filter(Boolean)) + '</li>').join('')}</ul></details>
</div>`;
    N.paintLegend(el, document.documentElement.clientWidth / (N.num('now') - 1914));
    N.$('.credits', el).addEventListener('toggle', function () {
      const list = N.$('ul', this);
      if (this.open && !list.firstChild) N.extra('photos.json').then(C => { list.innerHTML = P.filter(p => C[p.i]).map(p => '<li><a href="#p-' + p.i + '">' + esc(p.n) + '</a>: ' + N.photoBy(C[p.i]) + '</li>').join(''); }).catch(() => { list.innerHTML = '<li>The list did not load.</li>'; });
    });
    N.$('.credits-more', el).addEventListener('toggle', function () {
      const list = N.$('ul', this);
      if (this.open && !list.firstChild) N.extra('pictures.json').then(D => { list.innerHTML = N.pictureCredits(D); }).catch(() => { list.innerHTML = '<li>The list did not load.</li>'; });
    });
    N.graph().then(function (G) {
      if (!el.isConnected || !N.$('.gx-n1', el)) return;
      const own = G.all.filter(n => n.own), hand = new Set(G.all.flatMap(n => n.e.filter(e => !e.auto)));
      N.$('.gx-n1', el).textContent = 'The ' + N.commas(own.length); N.$('.gx-n2', el).textContent = 'the ' + N.commas(hand.size);
    }).catch(() => 0);
    N.$('.gxsrc', el).addEventListener('toggle', function () {
      const list = N.$('.srcs', this);
      if (this.open && !list.firstChild) N.graph().then(G => { list.innerHTML = G.src.map(s => '<li><a href="' + esc(s[1]) + '">' + esc(s[0]) + '</a></li>').join(''); }).catch(() => { list.innerHTML = '<li>The list did not load.</li>'; });
    });
    N.$('.srcbox', el).addEventListener('toggle', function () {
      const list = N.$('.srcs', this);
      if (this.open && !list.firstChild) N.extra('sources.json').then(S => { list.innerHTML = S.map(s => '<li><a href="' + esc(s[1]) + '">' + esc(s[0]) + '</a></li>').join(''); }).catch(() => { list.innerHTML = '<li>The list did not load.</li>'; });
    });
  };
})();
