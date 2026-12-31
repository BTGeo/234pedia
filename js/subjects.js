/* The nine subjects: what stands under each, their menus in the top bar and in the contents, and a page for each of them.
   Nothing lives here only: every entry leads to a page of its own, and one page may stand under several subjects.
   A new page is added by one line in a group below. checks/subjects.js opens every link and says which lead nowhere. */
(function () {
  'use strict';
  const N = window.Nigeriana, esc = N.esc, GAMES = N.games.map(g => ['game-' + g[0], g[1], g[2], g[3]]);

  /* An entry is the address of a section, whose name and line are taken from js/app.js, or
     [address, name, line, line for Kids (where it differs), { ev: day in the timeline, std: 1 }]. std: only in Standard, because the
     Kids version of that page does not tell of it. What a line says must stand on the page to which it leads (checks/subjectwords.js).
     A group is { t: name, v: entries }, with page: 1 when it stands on the page of the subject but not in the menu, and instead of v
     chips: a function that gives short links [address, name, word in the list], zones: 1 for the states, or
     html: a function that gives a part of its own, with draw for what has to be drawn in it. soon: what is still missing, said openly on the page. */
  const S = N.subjects = [
    { i: 'history', n: 'History', d: 'M3 0H21L12 12ZM12 12 21 24H3Z',
      s: 'What happened in Nigeria, who ruled, and who paid for it.', k: 'What happened long ago, and who was in charge.',
      g: [
        { t: 'The story', v: ['history', ['h-war', 'The war on a map', 'The Biafran war, month by month: who held which land'], 'timeline', 'day', 'born', ['states', 'The history of each state', 'Choose a state and read what happened there and who led it', 'Choose a state and read its part of the story'], ['galaxy-time', 'Days that changed Nigeria', 'The events in the galaxy, and what they are connected with']] },
        { t: 'Eight periods', page: 1, html: kids => N.periods(kids), draw: box => N.drawPeriods(box) },
        { t: 'Older than Nigeria', v: [['star-benin-kingdom', 'Kingdom of Benin', 'A great walled capital and famous workers in brass', 'Old and rich, and famous for its brass art'], ['star-oyo-empire', 'Oyo Empire', 'The largest state of the Yoruba, strong through its horsemen'], ['star-kanem-bornu', 'Kanem-Bornu Empire', 'More than a thousand years at Lake Chad'], ['star-sokoto-caliphate', 'Sokoto Caliphate', 'The largest state of West Africa in the 1800s'], ['star-nri-kingdom', 'Kingdom of Nri', 'An old Igbo kingdom, ruled by a priest who had no army'], ['star-aro-confederacy', 'Aro Confederacy', 'Traders and priests with an oracle, grown rich from the slave trade', 'Traders and priests. People came from far away to ask their oracle']] },
        { t: 'Who ruled, and how', v: ['governments', ['o-leaders', 'Leaders of Nigeria', 'Everyone who led the country, in order'], 'elections', 'coups', 'critics', 'journalists', 'newspapers'] },
        { t: 'Go there yourself', v: ['tours', ['tour-independence', 'Independence night', 'Lagos, 30 September 1960: the lights go out, and a new flag goes up'], ['tour-bunker', 'The bunker of Biafra', 'Umuahia, October 1968: down 43 steps, under a garden'], ['tour-uli', 'Uli airstrip at night', 'April 1969: planes with food land on a road in the dark'], ['tour-pyramids', 'The groundnut pyramids', 'Kano, about 1965: between pyramids of thousands of sacks']] },
        { t: 'How Britain took over', page: 1, v: [['star-berlin-1884', 'The Berlin Conference', 'European states agreed on rules for taking Africa. No African was at the table', 'European countries shared out Africa. No African was asked'], ['star-lagos-colony', 'Lagos Colony', 'The first piece of Nigeria that Britain ruled'], ['star-jaja', 'Jaja of Opobo', 'Invited to talks by a British consul, and arrested', 'A rich king whom the British tricked and sent away'], ['star-nana-olomu', 'Nana Olomu', 'British warships destroyed his town in 1894'], ['star-benin-1897', 'The fall of Benin City', 'A British force burnt the city in 1897 and carried off its art'], ['star-sokoto-1903', 'The fall of Sokoto', 'The end of the largest state of West Africa, in 1903'], ['star-flora-shaw', 'Where the name comes from', 'Flora Shaw proposed “Nigeria” in a newspaper in 1897', 'Flora Shaw came up with it in 1897']] },
        { t: 'Found in the ground', page: 1, v: [['s-ondo', 'A skeleton of more than 11,000 years', 'Found at Iwo Eleru, near Akure. In Ondo State', '', { std: 1 }], ['s-yobe', 'The oldest boat known in Africa', 'About 8,000 years old. In Yobe State'], ['s-kaduna', 'The clay figures of Nok', 'Made more than two thousand years ago. In Kaduna State', '', { std: 1 }], ['s-anambra', 'The bronzes of Igbo-Ukwu', 'More than a thousand years old. In Anambra State']] },
        { t: 'More on the years from 1914 to 1970', page: 1, v: [['h-who', 'Who was who', 'Leaders, officers and people from abroad, and what became of them'], ['h-events', 'Everything by date', 'Every event of these years in one list'], ['h-dispute', 'What is in dispute', 'Numbers and stories on which the sources do not agree']] }
      ],
      soon: 'The kingdoms and empires before 1914 have no chapters yet, only a short entry each in the galaxy.', ks: 'The old kingdoms have no chapters yet, only short pages.' },

    { i: 'geography', n: 'Geography', d: 'M0 20 8 6 13 14 17 8 24 20ZM0 22H24V24H0Z',
      s: 'The map of Nigeria, how it was drawn, and the land under it.', k: 'Maps, states, rivers and mountains.',
      g: [
        { t: 'The atlas', v: [['atlas', 'Atlas of Nigeria', 'Thirteen maps with a legend, and a panel to change them', 'Thirteen maps. Change them as you like'], ['atlas-physical', 'Mountains and rivers', 'How high the land is, and where the water runs', 'Where it is high and where it is low'], ['atlas-day', 'From space by day', 'Forest, sand and the sharp edges of the parks', 'Green forest and dry sand'], ['atlas-night', 'From space by night', 'Cities, and the burning gas that is brighter', 'Where the lights are'], ['atlas-rain', 'Rain', 'In the whole year, and month by month', 'Watch it move from month to month'], ['atlas-temp', 'Temperature', 'January, July and the months between', 'Where it is hot and where it is cool'], ['atlas-climate', 'Climate', 'Five kinds, from monsoon to desert'], ['atlas-women', 'Who can read', 'And ten more figures for each state, from light to poverty', 'And how people live in each state'], ['atlas-own', 'Your own map', 'Colour the states and save the picture', 'Colour the states yourself']] },
        { t: 'Maps', v: ['states', 'borders', ['elections', 'How each state voted', 'Twelve elections on the map, from 1959 to 2023', 'Who was ahead in which state'], ['h-war', 'The war on a map', 'Who held which land in the Biafran war'], ['timeline', 'What happened where', 'Every event since 1914, with the states it touched', '', { std: 1 }]] },
        { t: 'How the map was made', page: 1, html: kids => '<p>' + (kids ? 'Nigeria began with two big halves. Today it has 36 states. Press a map, then move the slider yourself.' : 'Two halves in 1914, three regions in 1954, twelve states in 1967, thirty-six since 1996. Open a map and move the slider through the years.') + '</p>' + N.stops(y => '<a href="#states-' + y + '">', '</a>'), draw: box => N.weaveLater(N.$('.four', box), () => N.drawStops(box).catch(() => 0)) },
        { t: 'What the land gives', page: 1, v: [['sector-farming', 'Farming', 'Yams, cassava, cocoa and those who grow them'], ['sector-livestock', 'Livestock', 'Cattle, milk and the quarrel over grass', 'Cows, goats and chickens'], ['sector-fishing', 'Fishing', 'From canoes in the creeks to catfish ponds'], ['sector-forests', 'Forests and wood', 'Timber, charcoal and the rosewood that went to China', 'Trees, and why there are fewer of them']] },
        { t: 'Land and water', v: [['s-kogi', 'Where the two rivers meet', 'The Niger and the Benue join in Kogi State'], ['s-taraba', 'The highest ground', 'The mountain Chappal Waddi, in Taraba State'], ['s-bayelsa', 'Creeks of the Niger Delta', 'Rivers and mangrove trees, in Bayelsa State', 'Some children there go to school by canoe'], ['s-plateau', 'The cool Jos Plateau', 'High land where strawberries grow, in Plateau State', 'One of the coolest places. Sometimes hailstones fall'], ['s-borno', 'At Lake Chad', 'The far north-east, in Borno State', '', { std: 1 }], ['s-yobe', 'Grassland and dunes', 'The dry north, in Yobe State', '', { std: 1 }]] },
        { t: 'The largest and the smallest', v: [['s-niger', 'Niger State', 'The largest state by land'], ['s-lagos', 'Lagos State', 'The smallest by land, with the biggest city'], ['s-fct', 'Abuja', 'The capital, planned first and then built']] },
        { t: 'Other countries', v: [['galaxy-country', 'Countries in Nigeria’s story', 'Those that ruled, armed, fought, lent to or bought from Nigeria', 'Those that had a part in it'], ['star-benin-republic', 'Benin', 'The neighbour in the west'], ['star-niger-republic', 'Niger', 'The neighbour in the north'], ['star-chad', 'Chad', 'The neighbour in the north-east, across the lake'], ['star-cameroon', 'Cameroon', 'The neighbour in the east']] },
        { t: 'Under the ground', page: 1, v: [['sector-mining', 'Mining', 'Tin, coal, gold and lithium: who dug them, and what was left behind', 'Tin, coal, gold and more'], ['sector-oil', 'The oil of the Niger Delta', 'From Oloibiri in 1956 to today, and what it did to the land', 'Where it was found, and what it did to the land'], ['star-shell', 'Oil', 'Shell found enough to sell at Oloibiri in 1956', 'Shell found it in 1956'], ['s-enugu', 'Coal', 'The city of Enugu grew up around its mines', 'Enugu is called the Coal City'], ['s-zamfara', 'Gold', 'In Zamfara State'], ['s-ebonyi', 'Salt', 'Made for hundreds of years in Ebonyi State, which has lead and zinc too', 'Made from lake water, in Ebonyi State'], ['s-plateau', 'Tin', 'Its mines brought people from all over the country, in Plateau State', '', { std: 1 }], ['s-nasarawa', 'Lithium, barite and marble', 'In Nasarawa State', '', { std: 1 }], ['s-ondo', 'Bitumen', 'Large deposits, in Ondo State', '', { std: 1 }]] },
        { t: 'The six zones and their states', page: 1, zones: 1 },
        { t: 'Regions and states that are gone', page: 1, chips: () => N.world.former.map(s => ['s-' + s.i, s.n]) }
      ],
      soon: 'Articles on the rivers, the mountains and the cities are still to be written. The large map of the languages stands with the <a href="#languages">ethnic groups</a>.', ks: 'Pages about the rivers, the mountains and the cities are still to come. The big map of the languages is with the <a href="#languages">ethnic groups</a>.' },

    { i: 'people-places', n: 'People and places', d: 'M12 0 17.5 5.75 12 11.5 6.5 5.75ZM12 11.5 23 24H1Z',
      s: 'Who holds power and money in Nigeria, who its peoples are, and where they live.', k: 'Leaders, peoples and the places where they live.',
      g: [
        { t: 'People', v: ['people', ['galaxy-person', 'More people in the galaxy', 'Writers, traders, preachers and others who shaped events'], 'compare'] },
        { t: 'How Nigeria is governed', page: 1, chips: kids => N.world.rule.map(r => ['rule-' + r[0], r[N.kids() ? 2 : 1]]) },
        { t: 'Government and politics', v: ['governed', 'governments', 'elections', 'assembly', 'cases', 'cost', 'casenet', 'critics', 'journalists', 'coups', ['galaxy-organization', 'Parties, unions and other bodies', 'Those who march, vote, pray or fight together']] },
        { t: 'Peoples and beliefs', v: ['peoples', 'languages', ['galaxy-religion', 'Religion', 'Churches, Muslim bodies, older beliefs and their leaders']] },
        { t: 'Places', v: ['states', 'borders', 'tours'] },
        { t: 'Money and business', v: ['sectors', ['galaxy-company', 'Companies', 'Firms that trade, drill, build, bank and arm', 'Businesses, from oil firms to phone networks'], ['galaxy-contract', 'Contracts and treaties', 'Licences, loans, building deals and payments', 'Deals and promises that were signed'], ['galaxy-asset-manager', 'Asset managers', 'Firms and funds that hold shares for others', 'Firms that look after other people’s money'], ['star-cbn', 'The central bank', 'The bank of the state and of all other banks', 'The bank that makes the naira'], ['star-stock-exchange', 'The stock exchange', 'Where shares are bought and sold since 1960', 'Where people buy small parts of companies']] },
        { t: 'Industries and sectors', page: 1, chips: () => N.world.sect.map(s => ['sector-' + s[0], s[2]]) },
        { page: 1, cls: 'gx gx-home', html: kids => N.menuMap(kids), draw: box => N.wired(N.$('.mm', box)) },
        { t: 'Kings and emirs', page: 1, v: [['star-sultan-saad', 'Sa’ad Abubakar III', 'The Sultan of Sokoto, once an army officer', 'The Sultan of Sokoto, once a soldier'], ['star-sanusi-lamido-sanusi', 'Muhammadu Sanusi II', 'Emir of Kano, who lost the throne in 2020 and got it back in 2024', 'Emir of Kano, who once ran the central bank'], ['p-adesoji-aderemi', 'Adesoji Aderemi', 'Ooni of Ife for fifty years, and the first African to govern a region'], ['star-siddiq-abubakar', 'Siddiq Abubakar III', 'Sultan of Sokoto for fifty years'], ['star-ovonramwen', 'Ovonramwen', 'The Oba of Benin whose city was burnt'], ['star-jaja', 'Jaja of Opobo', 'Sold as a slave, later the king of a town of his own', 'Once a slave, later a rich king']] },
        { t: 'Offices, one holder after another', page: 1, chips: () => [['o-leaders', 'Leaders of Nigeria'], ['o-vice', 'Vice presidents'], ['o-senate-president', 'Senate Presidents'], ['o-speaker', 'Speakers']].concat(N.benches.map(c => ['o-' + c[1], c[2]]), N.chiefs.map(c => ['o-' + c[1], c[2]]), [['o-finance', 'Ministers of Finance'], ['o-petroleum', 'Ministers of Petroleum'], ['o-agriculture', 'Ministers of Agriculture'], ['o-justice-attorney-general', 'Attorneys General'], ['o-foreign-affairs', 'Ministers of Foreign Affairs'], ['governments', 'All ministries']]) }
      ],
      soon: 'Most of the people here held a public office. Scientists, artists, athletes and business people are few so far.', ks: 'Most people here worked in the government. More artists, scientists and athletes are still missing.' },

    { i: 'science-nature', n: 'Science and nature', d: 'M12 11 3 9 1 1 9 3ZM12 11 21 9 23 1 15 3ZM11 11H13V24H11Z',
      s: 'Wild places, the power of rivers and oil, and people of medicine and science.', k: 'Animals, forests, rivers and clever doctors.',
      g: [
        { t: 'Wild places', v: [['s-bauchi', 'Elephants at Yankari', 'One of the best places to see them, in Bauchi State'], ['s-cross-river', 'The Cross River gorilla', 'One of the rarest, in the forest of Cross River State'], ['s-jigawa', 'Birds from Europe', 'They come to the wetlands of Jigawa State'], ['s-taraba', 'The largest national park', 'Gashaka-Gumti, in Taraba State', '', { std: 1 }], ['s-ekiti', 'A warm and a cold spring', 'Side by side at Ikogosi, in Ekiti State'], ['star-susanne-wenger', 'The holy forest of Osogbo', 'And the artist who kept land dealers out of it', 'And the artist who saved it']] },
        { t: 'The Earth below and the sky above', v: [['atlas-nature', 'Ecoregions', 'What would grow where, if it had been left standing', 'What grows where'], ['atlas-climate', 'Climate', 'Five kinds, from monsoon to desert'], ['atlas-rocks', 'Rocks and tremors', 'Far from the edge of the plate, and yet it shakes', 'How old the stones are, and where the ground shakes'], ['atlas-night', 'Nigeria by night', 'As seen by a satellite']] },
        { t: 'Doctors and scientists', v: [['star-ameyo-adadevoh', 'Ameyo Adadevoh', 'The doctor who stopped Ebola in Lagos in 2014', 'The brave doctor who stopped Ebola in Lagos'], ['p-olikoye-ransome-kuti', 'Olikoye Ransome-Kuti', 'A children’s doctor. By 1990, in his time as minister, most young children were being vaccinated', 'A children’s doctor who had millions of babies vaccinated'], ['star-beko-ransome-kuti', 'Beko Ransome-Kuti', 'A doctor of the poor, given a life sentence by a military court', 'A doctor who fought for human rights'], ['p-dora-akunyili', 'Dora Akunyili', 'A professor of pharmacy who fought fake medicines', 'She stopped people from selling fake medicines'], ['p-babagana-umara-zulum', 'Babagana Zulum', 'A professor of irrigation engineering who became a governor', 'A professor who became a governor'], ['p-goodluck-jonathan', 'Goodluck Jonathan', 'A doctor of zoology who became President', 'He studied animals and became President'], ['p-rilwanu-lukman', 'Rilwanu Lukman', 'A mining engineer who led OPEC', 'An engineer who knew all about mines and oil']] },
        { t: 'Power, oil and minerals', v: [['sector-electricity', 'Electricity', 'Why so little of it arrives', 'Why the light goes off'], ['star-kainji', 'Kainji Dam', 'The first great dam on the Niger', 'A huge wall across the River Niger'], ['star-zungeru', 'Zungeru dam', 'The second largest, built with a Chinese loan', 'A big dam that Chinese companies built'], ['star-mambilla', 'Mambilla dam', 'Planned for more than 40 years, and still not built'], ['star-shell', 'The first oil', 'Shell found enough to sell at Oloibiri in 1956', 'Shell found it in 1956'], ['star-nlng', 'Gas that travels by ship', 'The plant on Bonny Island'], ['s-enugu', 'Coal under Enugu', 'The city that grew up around its mines', 'People used to dig it there']] },
        { t: 'Health and learning', v: [['sector-health', 'Health care', 'Who pays for it, and why doctors leave', 'Doctors, nurses and Ebola'], ['sector-schools', 'Schools and universities', 'From the first university to 18 million children out of school', 'Who goes to school, and who cannot'], ['sector-technology', 'Start-ups', 'Young firms that send money by telephone', 'Clever firms that send money by phone'], ['h-first-war', 'The influenza that came by ship', 'A chapter on the years from 1914 to 1919'], ['star-trovan-1996', 'The Trovan drug test', 'Pfizer tried a new drug on sick children in Kano. Eleven died; it denied any wrong', 'A new medicine was tried on sick children in Kano'], ['s-oyo', 'The first university', 'At Ibadan, in Oyo State'], ['star-mission-schools', 'Schools built by churches', 'The oldest secondary school opened in 1859', 'Many of the first schools were'], ['star-asuu', 'The union of university teachers', 'And its long strikes for money'], ['o-health', 'Ministers of Health', 'Everyone who held the post'], ['o-education', 'Ministers of Education', 'Everyone who held the post']] },
        { t: 'More ministers', page: 1, chips: () => [['o-science-and-technology', 'Science and Technology'], ['o-environment', 'Environment'], ['o-water-resources', 'Water Resources'], ['o-power', 'Power'], ['o-petroleum', 'Petroleum'], ['o-agriculture', 'Agriculture'], ['o-mines-and-steel', 'Mines and Steel'], ['o-solid-minerals', 'Solid Minerals']] }
      ],
      wait: ['wild animals, plants, medicine and inventions.', 'wild animals, plants and inventions.'],
      soon: 'Articles on wild animals, plants, medicine and inventions are still to be written.', ks: 'Pages about wild animals, plants and inventions are still to be written.' },

    { i: 'arts-literature', n: 'Arts and literature', d: 'M18 0 24 6 12 17 7 12ZM6 13.500 10.500 18 8 24H0Z',
      s: 'Writers, musicians and makers, and what those in power thought of them.', k: 'Books, music, theatre and beautiful old things.',
      g: [
        { t: 'Writers', v: [['star-chinua-achebe', 'Chinua Achebe', 'The writer of Things Fall Apart'], ['star-wole-soyinka', 'Wole Soyinka', 'The Nobel Prize in 1986, and 22 months in Yakubu Gowon’s prisons before it', 'He won the Nobel Prize in 1986'], ['star-christopher-okigbo', 'Christopher Okigbo', 'A poet who fell in the civil war', 'A great poet who died in the civil war'], ['star-nana-asmau', 'Nana Asma’u', 'A poet of the 1800s who trained women as teachers', 'A poet and a princess'], ['star-ken-saro-wiwa', 'Ken Saro-Wiwa', 'A writer who spoke up for his people, until Sani Abacha’s government had him hanged', 'A writer who spoke up for his people'], ['p-dennis-osadebay', 'Dennis Osadebay', 'A poet who became President of the Senate', 'A poet and a lawyer']] },
        { t: 'Film, music and stage', v: [['sector-film', 'Nollywood', 'How Nigerian film grew from video tapes', 'How films are made in Nigeria'], ['sector-music', 'Music', 'From juju and highlife to Afrobeats'], ['star-fela-kuti', 'Fela Kuti', 'The inventor of Afrobeat, arrested about 200 times', 'His songs made fun of soldiers and leaders'], ['tour-theatre', 'The National Theatre', 'Walk through its halls on an evening of 1977'], ['timeline', 'FESTAC', 'The great festival of 1977, in the timeline', '', { ev: '1977-01-15' }], ['tour-durbar', 'The Grand Durbar', 'Horses, camels and long trumpets, and what they cost', 'Horses, camels and riders'], ['star-chris-okotie', 'Chris Okotie', 'A pop singer who became a pastor']] },
        { t: 'Art and craft', v: [['s-edo', 'The brass of Benin', 'Some of the finest art in the world, in Edo State', 'Heads and pictures, hundreds of years old'], ['star-benin-1897', 'How it was taken', 'Thousands of works, carried off in 1897', 'British soldiers took it in 1897'], ['s-anambra', 'The bronzes of Igbo-Ukwu', 'More than a thousand years old, in Anambra State'], ['s-osun', 'The heads of Ile-Ife', 'Bronze and clay, in Osun State', '', { std: 1 }], ['s-imo', 'Mbari houses', 'Clay figures in honour of the earth, in Imo State', 'Houses full of painted clay statues'], ['s-kwara', 'The stone people of Esie', 'And the potters of Ilorin, in Kwara State', 'Nobody knows who made them'], ['s-kano', 'Indigo dye pits', 'Still in use, in Kano State', 'Where cloth is dyed dark blue']] },
        { t: 'Newspapers', v: [['sector-media', 'Newspapers, radio and television', 'A loud press, from 1859 to digital television', 'From the first newspaper to television'], 'newspapers', 'journalists', ['s-ogun', 'The first newspaper', 'Iwe Irohin, printed at Abeokuta in 1859', '', { std: 1 }], ['h-youth', 'Newspapers and the Youth Movement', 'A chapter on the 1930s'], ['star-dele-giwa', 'Dele Giwa', 'A founder of Newswatch, killed by a parcel bomb in 1986. Nobody has been convicted', 'A journalist who was killed by a bomb'], ['star-frederick-forsyth', 'Frederick Forsyth', 'A reporter whose first book was about Biafra', 'A British reporter in the civil war'], ['o-information', 'Ministers of Information', 'Those who answered the papers']] },
        { t: 'More ministers', page: 1, chips: () => [['o-culture-and-tourism', 'Culture and Tourism'], ['o-culture', 'Culture'], ['o-social-development-and-culture', 'Social Development and Culture']] }
      ],
      wait: ['painting, fashion, cooking, singers and actors.', 'painting, fashion, cooking and singers.'],
      soon: 'Articles on painting, fashion and cooking are still to be written, and so are those on most singers and actors.', ks: 'Pages about painting, fashion, cooking and most singers are still to be written.' },

    { i: 'sports-recreation', n: 'Sports and recreation', d: 'M5 0H19V8L14 13V18H18V24H6V18H10V13L5 8ZM0 2H3V8L0 5ZM24 2H21V8L24 5Z',
      s: 'Champions, festivals and days out.', k: 'Champions, festivals and fun places to visit.',
      g: [
        { t: 'People in sport', v: [['star-ifeajuna', 'Emmanuel Ifeajuna', 'He won gold in the high jump in 1954, and led the coup in Lagos in January 1966', 'He won Africa’s first gold medal in the high jump'], ['p-samuel-ogbemudia', 'Samuel Ogbemudia', 'The governor who made his state the strongest in Nigerian sport', 'A governor who loved sport'], ['p-louis-edet', 'Louis Edet', 'Head of the police, and for a time chairman of the football association', '', { std: 1 }]] },
        { t: 'Festivals', v: [['s-kebbi', 'The fishing festival of Argungu', 'Thousands jump into the river together, in Kebbi State'], ['s-cross-river', 'The carnival of Calabar', 'Each December, in Cross River State', '', { std: 1 }], ['s-osun', 'The festival of Osogbo', 'Each August, in Osun State', '', { std: 1 }], ['star-isese-day', 'Isese Day', 'On 20 August, for the old Yoruba gods'], ['tour-durbar', 'The Grand Durbar', 'Stand beside the riders of 1977']] },
        { t: 'Days out', v: [['s-akwa-ibom', 'Ibeno Beach', 'On the Atlantic coast, in Akwa Ibom State', 'One of the long sandy beaches of Akwa Ibom State'], ['s-bauchi', 'The springs of Yankari', 'Warm water to swim in, in Bauchi State', '', { std: 1 }], ['s-ogun', 'Olumo Rock', 'A shelter from war in the 1830s, at Abeokuta in Ogun State', 'A giant rock that you can climb, in Ogun State'], ['s-adamawa', 'Sukur', 'A hilltop kingdom and World Heritage Site, in Adamawa State', 'An old stone kingdom, high in the hills'], ['s-nasarawa', 'The Farin Ruwa falls', 'In Nasarawa State', '', { std: 1 }]] },
        { t: 'Who was in charge', v: [['o-sports', 'Ministers of Sports', 'Everyone who held the post'], ['o-youth-and-sports', 'Ministers of Youth and Sports', 'When the two were one ministry'], ['o-culture-and-tourism', 'Ministers of Culture and Tourism', 'Everyone who held the post']] }
      ],
      wait: ['football, the Olympic Games, boxing and athletics.', 'football and the Olympic Games.'],
      soon: 'Articles on football, the Olympic Games, boxing and athletics are still to be written.', ks: 'Pages about football and the Olympic Games are still to be written.' },

    { i: 'games', n: 'Games', d: 'M0 0H8V8H0ZM16 0H24V8H16ZM8 8H16V16H8ZM0 16H8V24H0ZM16 16H24V24H16Z',
      s: 'A quiz, the Yoruba game of ayo, and four more to play with maps, dates and words.', k: 'Play, guess and explore.',
      g: [
        { t: 'Play', v: ['quiz', ...GAMES, ['!', 'A random article', 'Open one of the people by chance', 'Meet someone new']] },
        { t: 'Try something out', v: ['born', ['day', 'Your birthday', 'Pick any date since 1914 and see who was in charge'], ['borders', 'Your own place', 'See what it was part of in every year since 1914'], 'compare', ['h-war', 'The slider of the war', 'Move it, and watch the front line change', 'Move it, and see how the war went']] },
        { t: 'Explore', v: ['tours', 'galaxy', ['assembly', 'The hall of the National Assembly', 'Point at a seat and see who sits there']] }
      ],
      soon: 'There is no game yet on animals, food, music or sport: the articles on them come first.', ks: 'There is no game yet about animals, food, music or sport.' },

    { i: 'dictionary', n: 'Dictionary', d: 'M0 3 11 6V23L0 20ZM24 3 13 6V23L24 20Z',
      s: 'Words in Nigerian languages, hard words and short names.', k: 'How do you say it? What does it mean?',
      g: [
        { t: 'Nigerian languages', v: [['dictionary', 'All nine languages', 'More than two hundred everyday words, side by side', 'More than two hundred words'], ['dictionary-hausa', 'Hausa', 'Sannu! Words of the North, and how to read them', 'Sannu! That is hello'], ['dictionary-igbo', 'Igbo', 'Nnọọ! Words of the East, and how to read them', 'Nnọọ! That is welcome'], ['dictionary-yoruba', 'Yoruba', 'Ẹ káàbọ̀! Words of the West, and how to read them', 'Ẹ káàbọ̀! That is welcome'], ['dictionary-count', 'Count to ten', 'In more than two hundred languages']] },
        { t: 'Five more languages', page: 1, chips: () => [['dictionary-fulfulde', 'Fulfulde'], ['dictionary-kanuri', 'Kanuri'], ['dictionary-tiv', 'Tiv'], ['dictionary-efik', 'Efik'], ['dictionary-isoko', 'Isoko']] },
        { t: 'English in Nigeria', v: [['dictionary-spoken', 'Nigerian English and Pidgin', 'Wahala, owanbe, go-slow: what they mean and where they come from', 'What do wahala and go-slow mean?'], ['dictionary-pidgin', 'Everyday Pidgin', 'How far? The common words in Pidgin', 'How far? That is hello'], ['dictionary-short', 'Short names', 'What letters such as NAFDAC, JAMB and EFCC stand for', 'What do NAFDAC and JAMB stand for?'], ['words', 'Hard words', 'The words of politics and history, explained']] },
        { t: 'Where the languages belong', v: [['peoples', 'Language tree', 'Which languages belong together'], ['languages', 'Language map', 'Where each of them is spoken']] },
        { t: 'All the hard words', page: 1, chips: () => N.world.words.slice().sort((a, b) => (a.w < b.w ? -1 : 1)).map(w => ['words', w.w, w.w]) }
      ],
      soon: 'Nine languages are a beginning; Nigeria has more than five hundred. Edo, Ibibio, Ijaw, Nupe, Igala and Idoma come next. The recordings of the words are still to be made.', ks: 'Nigeria has more than five hundred languages, and nine are here. More will come, and so will voices that say the words.' },

    { i: 'kids', n: 'Kids', d: 'M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9Z',
      s: 'Every page also has a Kids version, with shorter texts in simple words.', k: 'Start here!',
      g: [
        { t: 'Look around', v: [['tours', 'Walk through the past', 'Climb a pyramid of groundnuts or see a new flag go up'], ['states', 'The map of Nigeria', 'Press a state and read about it'], ['galaxy', 'The galaxy', 'Follow the lines from star to star']] },
        { t: 'Find out', v: [['history', 'The story of Nigeria', 'How it began, in short chapters'], ['governed', 'Who decides in Nigeria?', 'Whose job is it? A hole in the street, a dirty market'], ['peoples', 'The peoples of Nigeria', 'A family tree of languages, and a map'], ['dictionary', 'How do you say it?', 'Words in Hausa, Igbo, Yoruba and six more languages'], ['words', 'Hard words', 'What they mean']] },
        { t: 'Play', v: ['quiz', ...GAMES, ['born', 'The year you were born', 'Who was in charge? What did petrol cost?'], ['day', 'Your birthday', 'Who led Nigeria on the day you were born?'], ['!', 'Surprise me', 'Meet someone new']] },
        { t: 'Did you know?', page: 1, v: 'states' }
      ] }
  ];
  const by = {}; S.forEach(s => { by[s.i] = s; });

  /** the subject under which each section stands in the first place: its menu is marked while the reader is there */
  const HOME = { history: 'history', timeline: 'history', day: 'history', born: 'history', tours: 'history', coups: 'history', newspapers: 'history', states: 'geography', borders: 'geography', atlas: 'geography', people: 'people-places', peoples: 'people-places', languages: 'people-places', governments: 'people-places', governed: 'people-places', elections: 'people-places', assembly: 'people-places', cases: 'people-places', cost: 'people-places', casenet: 'people-places', sectors: 'people-places', critics: 'people-places', journalists: 'people-places', compare: 'people-places', quiz: 'games', words: 'dictionary', dictionary: 'dictionary', 'dictionary-spoken': 'dictionary', 'dictionary-short': 'dictionary', 'dictionary-count': 'dictionary', word: 'dictionary' };
  HOME.game = 'games'; GAMES.forEach(g => { HOME[g[0]] = 'games'; });
  N.subjectOf = (page, arg) => (page === 'subject' ? arg : HOME[page] || '');

  /* A subject that has no articles of its own yet has `wait`: what is on the way, in Standard and in Kids. It says "Coming soon" wherever it is named, its menu is a short note, and its page
     gathers what the rest of the encyclopedia tells until then (`s` and `k` say what that is). When its articles come, take `wait` away and look at `s`, `k`, `soon` and `ks` again.
     `more` is for a subject that can be used and will grow: the heading of its last part, which its menu says too */
  const LATER = 'Coming soon', name = s => (s.wait ? '<span class="sj-nm">' + s.n + ' <small>' + LATER + '</small></span>' : s.n);
  /** the line of a subject, as words and with the mark */
  N.subjectLine = (s, kids) => (s.wait ? LATER + ': ' + s.wait[kids ? 1 : 0] : kids ? s.k : s.s);
  const line = (s, kids) => (s.wait ? '<span class="sj-tag">' + LATER + '</span><span class="sj-what">: ' + s.wait[kids ? 1 : 0] + '</span>' : kids ? s.k : s.s);
  const sign = (s, cls) => '<svg class="' + (cls || 'sj-sign') + '" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' + s.d + '"/></svg>';
  /** an entry in full: { go, n, s, ev, word } */
  function entry(x) {
    if (typeof x === 'string') { const a = N.sections().find(y => y[0] === x); return { go: x, n: a[1], s: a[2] }; }
    return Object.assign({ go: x[0], n: x[1], s: (N.kids() && x[3]) || x[2] }, x[4]);
  }
  const link = (e, inner, cls) => (e.go === '!' ? '<button type="button" data-lucky' : '<a href="#' + e.go + '"' + (e.ev ? ' data-ev="' + e.ev + '"' : '') + (e.word ? ' data-word="' + esc(e.word) + '"' : '')) + (cls ? ' class="' + cls + '"' : '') + '>' + inner + (e.go === '!' ? '</button>' : '</a>');
  /* what a press on an entry means besides its address; it runs before the address changes */
  function press(e) {
    const a = e.target.closest('a, button'); if (!a) return;
    if (a.dataset.lucky != null) { N.go('p-' + N.people[Math.floor(Math.random() * N.people.length)].i); return; }
    if (a.dataset.ev) N.state.event = a.dataset.ev;
    if (a.dataset.word) N.state.word = a.dataset.word;
    /* the page that is open already gets drawn anew, or nothing would happen */
    if (a.hash && a.hash === location.hash && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); N.go(a.hash.slice(1), true); }
  }

  /* ---------- the menus ---------- */
  const groups = s => s.g.filter(g => !g.page).map(g => '<div><h3>' + g.t + '</h3><ul>' + g.v.map(entry).map(e => '<li' + (e.std ? ' class="std"' : '') + '>' + link(e, esc(e.n)) + '</li>').join('') + '</ul></div>').join('');
  const all = s => '<a class="sj-all" href="#subject-' + s.i + '">' + sign(s) + '<span>' + (s.i === 'kids' ? 'The page for kids' : 'All of ' + s.n) + '</span></a>';

  const note = s => '<div class="sj-note"><p class="sj-later">' + sign(s) + LATER + '</p><p>' + s.soon + '</p><p><a href="#subject-' + s.i + '">What you can read until then</a></p></div>';
  const inside = s => (s.wait ? note(s) : all(s) + '<div class="sj-cols">' + groups(s) + '</div>' + (s.more ? '<p class="sj-grow">' + s.more + '.</p>' : ''));

  /** the row in the top bar: a button for each subject, with its menu under it, and the galaxy */
  N.subjectBar = function (nav) {
    nav.innerHTML = '<ul class="sj-bar">' + S.map(s => '<li><button type="button" data-sj="' + s.i + '" aria-expanded="false" aria-controls="sj-' + s.i + '">' + name(s) + '<svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1 5 5 9 1" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button><div class="sj-menu" id="sj-' + s.i + '" hidden><div class="sj-in">' + inside(s) + '</div></div></li>').join('') + '<li><a href="#galaxy">Galaxy</a></li></ul>';
    const buttons = N.$$('[data-sj]', nav), menu = b => b.nextElementSibling;
    const shut = function (back) {
      buttons.forEach(b => { if (b.getAttribute('aria-expanded') !== 'true') return; b.setAttribute('aria-expanded', 'false'); menu(b).hidden = true; if (back) b.focus(); });
    };
    N.shutMenus = shut;
    nav.addEventListener('click', function (e) {
      const b = e.target.closest('[data-sj]');
      if (b) { const on = b.getAttribute('aria-expanded') === 'true'; shut(); if (!on) { b.setAttribute('aria-expanded', 'true'); menu(b).hidden = false; menu(b).scrollTop = 0; } return; }
      if (e.target.closest('a, button')) { press(e); shut(); }
    });
    document.addEventListener('pointerdown', e => { if (!nav.contains(e.target)) shut(); });
    nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) shut(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(true); });
    if ('ResizeObserver' in window) new ResizeObserver(() => document.documentElement.style.setProperty('--navh', nav.offsetHeight + 'px')).observe(nav);
  };

  /* rows of js/app.js, [address, name, line], in the order of their names */
  const az = list => list.slice().sort((a, b) => a[1].localeCompare(b[1], 'en'));
  /** the foot of every page: each section under its subject (HOME), the subjects and their sections from A to Z. Last comes what belongs to no subject alone.
      A new section needs nothing here, only its line in js/app.js and its subject in HOME */
  N.subjectFoot = function (rows) {
    const part = (go, name, list) => '<div><h2><a href="#' + go + '">' + name + '</a></h2><ul>' + az(list).map(r => '<li><a href="#' + r[0] + '">' + r[1] + '</a></li>').join('') + '</ul></div>';
    return az(S.map(s => ['subject-' + s.i, s.n, rows.filter(r => HOME[r[0]] === s.i)])).filter(x => x[2].length).map(x => part(...x)).join('') +
      part('home', '+234pedia', rows.filter(r => !HOME[r[0]]).concat([['subjects', 'All subjects']]));
  };

  /** the contents, for phones and tablets: the subjects open one by one, and every page from A to Z stands below them */
  N.subjectSheet = function (rows) {
    const one = id => { const x = rows.find(r => r[0] === id); return '<a href="#' + id + '">' + x[1] + '</a>'; };
    return '<p class="sj-quick">' + ['home', 'galaxy', 'find', 'notebook', 'about'].map(one).join('') + '</p>' +
      S.map(s => '<details data-sj="' + s.i + '"><summary>' + sign(s) + name(s) + '</summary>' + inside(s) + '</details>').join('') +
      '<details class="sj-every"><summary>Every page from A to Z</summary><ul>' + az(rows).map(r => '<li><a href="#' + r[0] + '">' + r[1] + '<small>' + r[2] + '</small></a></li>').join('') + '</ul></details>';
  };
  N.subjectPress = press;
  /** marks the subject of the page that is open */
  N.subjectMark = function (id, sheet) {
    setTimeout(function () { const on = N.$('.sj-bar button.on'), bar = on && on.closest('.sj-bar'); if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = on.parentNode.offsetLeft - 40; }, 0);
    N.$$('.sj-bar [data-sj]').forEach(b => b.classList.toggle('on', b.dataset.sj === id));
    N.$$('details[data-sj]', sheet).forEach(d => { d.open = d.dataset.sj === id; });
  };

  /* ---------- the nine subjects as a network map, for the first page ---------- */
  /** Nigeria in the middle, which leads on into the galaxy, and an arm for each subject; css/site.css makes nine buttons of it on a phone */
  N.subjectMap = function (kids) {
    const arm = s => '<li class="mm-g' + (s.wait ? ' later' : '') + '"><a href="#subject-' + s.i + '"><span class="orb">' + sign(s) + '</span><span class="say"><b>' + s.n + '</b><small>' + line(s, kids) + '</small></span></a></li>', side = (c, list) => '<ul class="mm-col ' + c + '">' + list.map(arm).join('') + '</ul>';
    return '<div class="mm root fan sj-map"><svg class="mm-wires" aria-hidden="true"></svg>' + side('l', S.slice(0, 5)) +
      '<a class="mm-mid" href="#galaxy"><span class="orb"></span><span class="mm-name"><b>Nigeria</b><small>Enter the galaxy</small></span></a>' + side('r', S.slice(5)) + '</div>';
  };

  /* ---------- a page for each subject ---------- */
  /** a person is shown with a face, and a tour with a picture of its place */
  function row(e) {
    const p = /^p-/.test(e.go) && N.byId[e.go.slice(2)], t = /^tour-/.test(e.go) ? e.go : e.go === 'tours' ? 'tour-theatre' : '';
    return '<li>' + link(e, (p ? N.face(p) : t ? '<img src="' + N.photo({ i: t }) + '" alt="" width="720" height="405" loading="lazy">' : '') + '<span><b>' + esc(e.n) + '</b><small>' + esc(e.s) + '</small></span>', p ? 'has-face' : t ? 'has-pic' : '') + '</li>';
  }
  function group(g, h) {
    let inner;
    const chips = list => '<ul class="chips">' + list.map(c => '<li>' + link({ go: c[0], word: c[2] }, esc(c[1])) + '</li>').join('') + '</ul>';
    if (g.html) inner = g.html(N.kids());
    else if (g.chips) inner = chips(g.chips());
    else if (g.zones) inner = '<div class="sj-zones">' + N.zones.map(z => '<div><h3>' + z[1] + '</h3>' + chips(N.world.states.filter(s => s.z === z[1]).map(s => ['s-' + s.i, s.i === 'fct' ? 'Abuja' : s.n])) + '</div>').join('') + '</div>';
    else {
      /* six facts from the pages of the states, other ones every day */
      const rnd = g.v === 'states' && N.random(N.seed('kids' + N.today)), list = rnd ? N.world.states.map(s => [rnd(), s]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => ({ go: 's-' + x[1].i, n: x[1].n, s: x[1].k })) : g.v.map(entry).filter(e => !(N.kids() && e.std));
      inner = '<ul class="sj-list">' + list.map(row).join('') + '</ul>';
    }
    return '<section' + (g.cls ? ' class="' + g.cls + '"' : '') + '>' + (g.t ? '<' + h + '>' + g.t + '</' + h + '>' : '') + inner + '</section>';
  }
  N.pages.subject = function (el, id) {
    const s = by[id], kids = N.kids();
    if (!s) return id ? N.pages.lost(el, 'subject-' + id) : N.pages.subjects(el);
    const level = s.i === 'kids' ? '<p><button type="button" class="btn main" data-level="' + (kids ? 'std' : 'kids') + '">' + (kids ? 'Back to the Standard pages' : 'Turn on the Kids pages') + '</button></p>' : '';
    /* whoever has begun to read the history finds the chapter to go on with */
    const next = s.i === 'history' ? N.told.next() : null, on = next === null ? '' : '<p><a class="btn main" href="#h-' + N.world.chapters[next].i + '">Go on with chapter ' + (next + 1) + '</a></p>';
    el.innerHTML = '<div class="wrap page sj"><p class="crumb"><a href="#subjects">Subjects</a></p><h1>' + sign(s) + s.n + '</h1>' + (s.wait ? '<div class="sj-wait"><h2>' + LATER + '</h2><p>' + (kids ? s.ks : s.soon) + '</p></div><h2>What you can read until then</h2><p class="sj-lead">' : '<p class="sj-lead">') + (kids ? s.k : s.s) + '</p>' + level + on +
      s.g.map(g => group(g, s.wait ? 'h3' : 'h2')).join('') + (s.soon && !s.wait ? '<section class="sj-soon"><h2>' + (s.more || 'Still missing') + '</h2><p>' + (kids ? s.ks : s.soon) + '</p></section>' : '') +
      '<nav class="sj-more" aria-label="Other subjects"><h2>Other subjects</h2><ul class="chips">' + S.filter(x => x !== s).map(x => '<li><a href="#subject-' + x.i + '">' + name(x) + '</a></li>').join('') + '</ul></nav></div>';
    const parts = N.$$('.sj > section', el); s.g.forEach((g, i) => { if (g.draw) g.draw(parts[i]); });
    N.$('.sj', el).addEventListener('click', function (e) {
      const b = e.target.closest('[data-level]');
      if (b) N.level(b.dataset.level, true); else press(e);
    });
  };
  /* nine sections with a piece of cloth over each, woven in a pattern of its own: [address, colour of the cloth] */
  const DOORS = [['people', 'C'], ['states', 'M'], ['governments', 'B'], ['assembly', 'M'], ['timeline', 'B'], ['day', 'C'], ['galaxy', 'M'], ['quiz', 'C'], ['words', 'B']];
  N.pages.subjects = function (el) {
    const kids = N.kids();
    el.innerHTML = '<div class="wrap page sj"><h1>Subjects</h1><p class="sj-lead">' + (kids ? 'Pick one and see what is in it.' : 'The encyclopedia began with government, and that is still its fullest part. The peoples and their languages came next. Science, the arts and sport are coming soon.') + '</p>' +
      '<ul class="sj-tiles">' + S.map(s => '<li><a href="#subject-' + s.i + '">' + sign(s) + '<span><b>' + s.n + '</b><small>' + line(s, kids) + '</small></span></a></li>').join('') + '</ul>' +
      '<section><h2>Nine more ways in</h2><ul class="doors">' + DOORS.map(([id]) => { const n = N.nav.find(x => x[0] === id); return '<li><a href="#' + id + '"><canvas data-door="' + id + '" aria-hidden="true"></canvas><b>' + n[1] + '</b><span>' + n[2] + '</span></a></li>'; }).join('') + '</ul></section></div>';
    N.extra('map.json').then(map => N.$$('[data-door]', el).forEach(d => N.weaveLater(d, () => N.door(d, d.dataset.door, DOORS.find(x => x[0] === d.dataset.door)[1], map)))).catch(() => 0);
  };
})();
