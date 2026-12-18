// Product content for xumax.pk. The seven pages that exist on xumax.site come from apps-data.json (the owner's own copy);
// the rest is below. Statuses must stay true: nothing is called live or built unless it is.
const base = require('./apps-data.json');
const S = {
  live: 'Live', built: 'Built', dev: 'In development', plan: 'Planned'
};
const ink = '#05052a', white = '#ffffff';
const extra = {
  mcm: { on: ink, st: 'dev', role: 'Campus', one: 'Student records, classes and daily attendance for every campus, with a warning before anyone drops below 75%.',
    shots: [['mcm-class', 'Mark the class', 'Every student’s term attendance on one screen'], ['mcm-flags', 'Below 75% flagged', 'Students at risk show up the moment you submit'], ['mcm-campus', 'Every campus, kept separate', 'Switch campus; management sees them all']] },
  mhm: { on: white, st: 'dev', role: 'Hospital', faqFix: { 'Does it connect to other Max apps?': 'That is the plan. MaxVehicleManager will handle staff pick and drop, MaxWorkManager the maintenance complaints, and MaxResidenceManager the hostels, each as a module you can add.' }, one: 'OPD, wards, live beds, theatre schedules, pharmacy stock and daily reports on one screen.',
    shots: [['mhm-beds', 'Live bed board', 'Occupied, free and cleaning beds for the whole ward'], ['mhm-admit', 'Admit and discharge', 'Beds move from patient to cleaning to free'], ['mhm-opd', 'OPD token queue', 'Call the next patient from the same screen']] },
  mvm: { on: ink, st: 'built', role: 'Transport', note: 'Works on its own today. Joins MaxCampusManager and MaxHospitalManager as a module next.', featFix: { Connects: 'Next: one shared staff list with MaxCampusManager and MaxHospitalManager.' }, one: 'Company vehicles and staff pick and drop, with the time and place of every pickup on record.',
    faqFix: { 'Can it use our staff list?': 'Yes. It works from your own list today. Sharing one list with MaxCampusManager and MaxHospitalManager is the next step.' },
    shots: [['mvm-route', 'The morning route', 'Stops, staff and the van on one map'], ['mvm-pickups', 'Every pickup logged', 'Time and passenger, tapped by the driver'], ['mvm-done', 'Route complete', 'Who travelled, when, and in which vehicle']] },
  mwm: { code: 'mWm', name: 'MaxWorkManager', c: '#2e63e6', d: '#142f8c', on: white, st: 'live', role: 'Maintenance', sector: 'Maintenance', os: 'Web, any phone browser',
    url: 'https://mwm.xumax.site', urlLabel: 'Open mwm.xumax.site',
    one: 'Maintenance by area and department. Staff report by QR, technicians finish with three buttons.',
    title: 'MaxWorkManager: maintenance and complaint software', desc: 'MaxWorkManager replaces maintenance WhatsApp groups: report a fault by QR, assign it in one tap, fix it with three buttons, and see every area live.',
    h1: 'Every fault gets <em>an owner and a deadline</em>', lead: 'Maintenance by area and department. Staff report by QR with a photo or voice note, department heads assign in one tap, and technicians finish with three buttons: Start, Photo, Done.',
    note: 'Live now, with a working demo and its price at <a href="https://mwm.xumax.site">mwm.xumax.site</a>.',
    howTitle: 'From fault to fixed', steps: [['Report', 'Scan a QR or open a link. Add a photo or a voice note.'], ['Assign', 'The department head picks one of their technicians.'], ['Fix', 'The technician taps Start, Photo, Done.'], ['Track', 'Management sees every area live, with reports.']],
    featTitle: 'What it does', features: [['', 'Area by area', 'Buildings, blocks, wards or branches. Each area runs on its own.'], ['', 'Departments assign their own', 'Civil, Electrical, IT, HVAC, Plumbing. Heads pick from their own team.'], ['', 'Deadlines on every job', 'Response times per issue type, and overdue jobs stand out.'], ['', 'On hold stays visible', 'Jobs waiting on a part or a purchase approval never vanish.'], ['', 'Reports that matter', 'Which areas fail most, and which department is slowest.'], ['', 'Access by role', 'Everyone sees only their own area or department.']],
    who: ['Hospitals', 'Colleges and universities', 'School chains', 'Banks', 'Hotels and restaurants', 'Factories', 'Malls and plazas', 'Housing societies'],
    faq: [['Is it ready?', 'Yes. MaxWorkManager is live, and you can try the full demo at mwm.xumax.site without signing up.'], ['Do technicians need training?', 'No. They use three large buttons in the phone’s browser: Start, Photo, Done.'], ['Does it work inside mCm and mHm?', 'It runs on its own today. Joining it to MaxCampusManager and MaxHospitalManager as a module is the next step.']],
    shots: [['mwm-home', 'Every area in one hub', 'Faults come in from any ward, block or branch'], ['mwm-demo', 'Report, assign, fix, track', 'The dashboard and the technician’s phone, side by side']] },
  mrm: { code: 'mRm', name: 'MaxResidenceManager', c: '#ff6b45', d: '#c23f1d', on: ink, st: 'plan', role: 'Hostel', sector: 'Hostels', os: 'Planned for web and phone',
    one: 'The hostel module: which rooms are full, who sleeps where, and who is in tonight.',
    title: 'MaxResidenceManager: the hostel module', desc: 'MaxResidenceManager is the planned hostel module for MaxCampusManager and MaxHospitalManager: rooms, beds, residents and nightly attendance.',
    h1: 'Know who is in <em>every hostel room</em>', lead: 'The hostel module for MaxCampusManager and MaxHospitalManager. Rooms, beds and residents in one place, linked to the students and staff you already have on record.',
    note: 'Planned. We are deciding what goes in first, so tell us how your hostel runs.',
    howTitle: 'How we see it working', steps: [['Add the building', 'Blocks, floors, rooms and beds, set up once.'], ['Give out beds', 'Place a student or staff member in a free bed.'], ['Mark the night', 'The warden marks who is in, floor by floor.'], ['See it all', 'Management sees full and free rooms across every hostel.']],
    featTitle: 'What we plan to cover', features: [['', 'Rooms and beds', 'Full, free and under repair, for each block and floor.'], ['', 'Residents', 'Linked to the student or staff record, so nothing is typed twice.'], ['', 'Night attendance', 'A quick check by the warden, in the same style as class attendance.'], ['', 'Faults', 'A broken geyser goes to maintenance through MaxWorkManager.']],
    who: ['College and university hostels', 'Nursing hostels', 'Doctors’ residences', 'Staff housing'],
    faq: [['Can we use it now?', 'Not yet. It is planned as a module. Message us and you can help decide what it does first.'], ['Will it work without mCm or mHm?', 'It is designed as a module for them. If you only need hostel software, tell us and we will talk it through.']], shots: [] },
  mxp: { on: white, st: 'built', stLabel: 'Coming to Android', role: 'Home services', url: 'https://www.xumax.site/mxp/', urlLabel: 'Read the full MaxPerts story',
    one: 'Hire a nearby plumber, electrician or AC technician and track them live. Workers pay no commission.',
    faqPick: ['Is MaxPerts available now?', 'How much do workers pay?', 'How are workers verified?', 'What keeps hirers safe?', 'Where does it launch?'], whoDrop: ['Investors backing Pakistani startups'],
    shots: [['mxp-home', 'Pick a trade', 'Six launch trades and MaxPerts online nearby'], ['mxp-offers', 'Offers come in', 'Verified MaxPerts reply with price, distance and ETA'], ['mxp-code', 'Track, then start code', 'Live map and SOS until the job starts'], ['mxp-worker', 'The worker’s app, in Urdu', 'Online switch, earnings and 0% commission']], tall: true },
  mam: { on: ink, st: 'built', role: 'Clinics', one: 'The doctor’s whole day on one screen: book a free slot, call the next patient in.',
    shots: [['mam-day', 'The whole day', 'Booked, free and seen slots at a glance'], ['mam-now', 'Call the next patient', 'One tap and the list moves on'], ['mam-book', 'Book a free slot', 'The front desk fills a gap in seconds']] },
  mom: { on: ink, st: 'built', role: 'Online sellers', one: 'Orders, payments and delivery for shops that sell on WhatsApp, Instagram and Facebook.',
    shots: [['mom-order', 'Order from a WhatsApp group', 'A secure payment link in the same chat'], ['mom-packed', 'Paid and packed', 'The order moves on by itself once paid'], ['mom-delivered', 'Delivered', 'Every order numbered and tracked to the door']] },
  mft: { on: ink, st: 'live', role: 'Families', url: 'https://mft.xumax.site/', urlLabel: 'Open mft.xumax.site', one: 'A private family shajra with photos, and every relation named in Urdu and English.',
    faqPick: ['Who can see my tree?', 'Are there ads? Is our data sold?', 'Can I write names in Urdu?', 'What do I need to start?', 'Can I print it?'], featMax: 6,
    shots: [['mft-home', 'Your family on one canvas', 'Every person with a photo, linked to their parents and children'], ['mft-person', 'See where anyone fits', 'Tap a person for their place in the family'], ['mft-phone', 'On your phone too', 'The same tree, sized for a small screen']] },
  myt: { code: 'mYt', name: 'MaxYoutify', c: '#b9835a', d: '#6f4528', on: ink, st: 'live', role: 'Music', sector: 'Music', os: 'Web, installs like an app',
    url: 'https://myt.xumax.site', urlLabel: 'Open myt.xumax.site', one: 'Your Spotify playlist on a vinyl turntable, or any of nine looks, with the YouTube video in sync.',
    title: 'MaxYoutify: a retro player for Spotify and YouTube', desc: 'MaxYoutify gives your Spotify playlist a makeover: nine looks from vinyl turntable to hologram, with synced YouTube videos.',
    h1: 'Your playlist, <em>on a turntable</em>', lead: 'MaxYoutify gives your Spotify playlist a makeover: nine looks, from a vinyl turntable to a hologram, with the matching YouTube video playing in sync.',
    note: 'Live now at <a href="https://myt.xumax.site">myt.xumax.site</a>. Made for fun, and to show what we do with an interface.',
    howTitle: 'Press play', steps: [['Open it', 'Go to myt.xumax.site in any modern browser.'], ['Connect Spotify', 'Pick one of your playlists.'], ['Choose a look', 'Nine of them, from vinyl turntable to hologram.']],
    featTitle: 'What it does', features: [['', 'Nine looks', 'Each one is a different machine from a different era.'], ['', 'Video in sync', 'The YouTube video plays along with the song.'], ['', 'Installs like an app', 'Add it to your home screen or desktop.']],
    who: ['Anyone with a Spotify playlist', 'People who miss their turntable'], faq: [['What do I need?', 'A Spotify account with a playlist in it. Open myt.xumax.site, connect the account and pick one.']], shots: [['myt-home', 'The turntable and the television', 'Two pieces of furniture, one playlist']] }
};
const order = ['mcm', 'mhm', 'mwm', 'mvm', 'mrm', 'mam', 'mom', 'mxp', 'mft', 'myt'];
module.exports = order.map((key) => {
  const p = { key, ...(base[key] || {}), ...extra[key] };
  if (p.faqPick) p.faq = p.faq.filter((f) => p.faqPick.includes(f[0]));
  if (p.faqFix) p.faq = p.faq.map(([q, a]) => [q, p.faqFix[q] || a]);
  if (p.featFix) p.features = p.features.map(([i, t, d]) => [i, t, p.featFix[t] || d]);
  if (p.whoDrop) p.who = p.who.filter((w) => !p.whoDrop.includes(w));
  if (p.featMax) p.features = p.features.slice(0, p.featMax);
  if (!p.title) p.title = p.name + ': ' + { mcm: 'attendance and student records for colleges', mhm: 'OPD, wards and beds for hospitals', mvm: 'staff transport and company vehicles', mam: 'appointments for doctors and clinics', mom: 'orders and delivery for online sellers', mxp: 'verified home services in Pakistan', mft: 'a private family shajra' }[key];
  p.status = p.stLabel || S[p.st]; return p;
});
