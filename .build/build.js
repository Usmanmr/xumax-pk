// Builds xumax.pk: node .build/build.js   (writes index.html, products/*/index.html, 404.html, privacy.html, sitemap.xml, robots.txt)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), P = require('./products.js'), by = Object.fromEntries(P.map((p) => [p.key, p]));
const ORIGIN = 'https://xumax.pk', WA = '923238886848', PHONE = '+92 323 888 6848', MAIL = 'cto@xumax.site';
const ver = (f) => f + '?v=' + crypto.createHash('md5').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 8);
const wa = (m) => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
const strip = (s) => s.replace(/<[^>]+>/g, '');
const attr = (s) => strip(s).replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;');
const ico = (k, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="/img/icons.svg#${k}"/></svg>`;
const arrow = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10.5 5.5 15 10l-4.5 4.5"/></svg>';
const dims = {}; // webp sizes, so images never shift the page
for (const f of fs.readdirSync(path.join(root, 'img/products'))) { const b = fs.readFileSync(path.join(root, 'img/products', f)); const t = b.toString('latin1', 12, 16); dims[f] = t === 'VP8 ' ? [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff] : t === 'VP8L' ? (() => { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; })() : [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; }
const shot = (f, alt, o = '') => `<img src="/img/products/${f}.webp" width="${dims[f + '.webp'][0]}" height="${dims[f + '.webp'][1]}" alt="${attr(alt)}" loading="lazy" decoding="async"${o}>`;
const pv = (p) => `--c:${p.c};--d:${p.d};--on:${p.on}`;
const st = (p) => `<span class="st st-${p.st}">${p.status}</span>`;
const cart = (p, cls = '', tag = 'span') => `<${tag} class="cart ${cls}" style="${pv(p)}">${ico(p.key)}<b>${p.code}</b></${tag}>`;

const page = ({ url, title, desc, body, cls = '', cur = '', head = '', index = true, image = '/img/og.png' }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${attr(desc)}">${index ? `\n<link rel="canonical" href="${ORIGIN}${url}">` : '\n<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#f5f4ff">
<meta property="og:type" content="website"><meta property="og:site_name" content="xuMax.pk"><meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(desc)}"><meta property="og:url" content="${ORIGIN}${url}"><meta property="og:image" content="${ORIGIN}${image}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@500;700;800&display=swap">
<link rel="stylesheet" href="/${ver('css/site.css')}">
${head}</head>
<body${cls ? ` class="${cls}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap bar">
<a class="brand" href="/" aria-label="xuMax.pk home"><img src="/favicon.svg" width="34" height="34" alt=""><span>xuMax<i>.pk</i></span></a>
<nav id="nav" aria-label="Main"><a href="/products/mcm/"${cur === 'mcm' ? ' aria-current="page"' : ''}>Campus</a><a href="/products/mhm/"${cur === 'mhm' ? ' aria-current="page"' : ''}>Hospital</a><a href="/#modules">Modules</a><a href="/#products">All products</a><a href="/#start">How we work</a></nav>
<a class="btn sm" href="/#contact">Book a demo</a>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu"><i></i><i></i></button>
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap">
<div class="foot-a"><img src="/logo.webp" width="190" height="142" alt="xuMax interActive" loading="lazy"><p>Software for campuses, hospitals and the people who keep them running. Made in Faisalabad, Pakistan.</p></div>
<nav aria-label="Products"><h2>Products</h2><ul>${P.map((p) => `<li><a href="/products/${p.key}/"><b>${p.code}</b> ${p.name}</a></li>`).join('')}</ul></nav>
<div class="foot-c"><h2>Talk to us</h2><p><a href="https://wa.me/${WA}">WhatsApp ${PHONE}</a><br><a href="mailto:${MAIL}">${MAIL}</a><br><a href="https://www.xumax.site">www.xumax.site</a></p></div>
<p class="legal">© ${new Date().getFullYear()} xuMax interActive. <a href="/privacy.html">Privacy</a></p>
</div></footer>
<script type="module" src="/${ver('js/site.js')}"></script>
</body>
</html>
`;

/* ---------------------------------------------------------------- working demos, used on the homepage and on the product page */
const demoCampus = `<div class="demo reg" data-demo="campus" style="${pv(by.mcm)}">
<div class="reg-list"><div class="d-head"><h3>MBBS Year 3, Group B</h3><span data-k="class">Class 41</span></div><ul data-k="list"></ul>
<button type="button" class="btn dark" data-k="go">Submit class 41</button></div>
<div class="reg-plot"><div class="plot" data-k="plot" role="img" aria-label="Each student’s attendance this term against the 75% rule"><span class="rule"><b>75%</b></span></div><p class="say" data-k="say" aria-live="polite">Tap a few students absent, then submit the class.</p></div>
</div>`;
const demoHospital = `<div class="demo ward" data-demo="hospital" style="${pv(by.mhm)}">
<div class="d-head"><h3>Ward 3, Medical</h3><dl><div><dt>Occupied</dt><dd data-k="occ">5</dd></div><div><dt>Free</dt><dd data-k="free">2</dd></div><div><dt>Cleaning</dt><dd data-k="cln">1</dd></div></dl></div>
<div class="beds" data-k="beds"></div>
<div class="ward-foot"><p class="say" data-k="say" aria-live="polite">Tap a bed to discharge, clean and free it.</p><button type="button" class="btn" data-k="admit">Admit a patient</button></div>
</div>`;

/* ---------------------------------------------------------------- homepage */
const mods = [
  ['mvm', 'Buses and staff vans on the same record as your classes: who got on, where, and when.', 'Night shift pick and drop, with the time every nurse and doctor was dropped home.'],
  ['mwm', 'A dead projector or a leaking lab tap, reported by QR and tracked until it is fixed.', 'Ward, ICU and theatre faults, each with an owner, a deadline and a photo when it is done.'],
  ['mrm', 'Hostel rooms and beds linked to the student record, with night attendance by the warden.', 'Doctors’ and nurses’ residences: which rooms are full, and who lives where.']
];
const modSt = { mvm: 'Built. Runs on its own today, joins mCm and mHm next.', mwm: 'Live. Runs on its own today, joins mCm and mHm next.', mrm: 'Planned. Tell us how your hostel runs and help shape it.' };
const faq = [
  ['Are mCm and mHm ready to use?', 'Both are in development. mCm is being built with a medical college, a nursing college and a university in Faisalabad, and mHm from real hospital operations there. A demo shows them working on your own classes or wards.'],
  ['Do we have to take every module?', 'No. Start with the campus or the hospital system by itself. Add transport, maintenance or hostels when you need them.'],
  ['When can we plug the modules in?', 'MaxVehicleManager is built and MaxWorkManager is live, and both run on their own now. Joining them to mCm and mHm is our next step. MaxResidenceManager, the hostel module, is planned.'],
  ['We run a college and a teaching hospital. Does that work?', 'Yes, that is the kind of group we have in mind. mCm and mHm come from the same family, so tell us how yours are linked and we will plan both together.'],
  ['Can it follow the forms and registers we use now?', 'Yes. Bring them to the demo. We set the system up around how your institution already works.'],
  ['Does it work on phones?', 'Yes. Attendance is made to be taken on a teacher’s phone, and technicians work from the browser on theirs.'],
  ['What does it cost?', 'It depends on how many campuses, wards and modules you run, so we quote after the demo. MaxWorkManager has its own public price at mwm.xumax.site.']
];
const tag = 'Attendance sits in one register. Beds are on a whiteboard. Vans run on a WhatsApp group. The hostel list is in someone’s diary. Put them on one system and they start answering each other.';
const home = page({
  url: '/', title: 'xuMax.pk: campus and hospital management software in Pakistan', cls: 'home',
  desc: 'Run your whole campus or hospital on one system. MaxCampusManager and MaxHospitalManager, with transport, maintenance and hostel modules to plug in when you need them.',
  head: `<link rel="preload" as="image" href="/img/hero-campus.webp" type="image/webp">
<script type="importmap">{"imports":{"three":"/vendor/three.module.min.js"}}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', name: 'xuMax interActive', url: ORIGIN + '/', logo: ORIGIN + '/logo.webp', email: MAIL, telephone: PHONE, address: { '@type': 'PostalAddress', addressLocality: 'Faisalabad', addressCountry: 'PK' } }, { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] })}</script>
`,
  body: `<section class="hero" data-core="campus">
<div class="stage"><img class="poster" data-for="campus" src="/img/hero-campus.webp" width="1400" height="1148" alt="A model of a campus on a board, with three empty sockets for modules and MaxBot the robot beside it" fetchpriority="high"><img class="poster" data-for="hospital" src="/img/hero-hospital.webp" width="1400" height="1148" alt="" loading="lazy"><canvas id="world" aria-hidden="true"></canvas><div class="pins" aria-hidden="true"></div></div>
<div class="wrap hero-t">
<h1>Run your whole <span class="flip"><span class="w" data-w="campus">campus</span><span class="w" data-w="hospital" aria-hidden="true">hospital</span></span> on&nbsp;one&nbsp;system</h1>
<p class="lead" data-lead="campus">Start with MaxCampusManager for students, classes and attendance. Plug in transport, maintenance and hostels when you need them.</p>
<p class="lead" data-lead="hospital" hidden>Start with MaxHospitalManager for OPD, wards and beds. Plug in transport, maintenance and hostels when you need them.</p>
<p class="cta"><a class="btn lg" data-demo-link href="${wa('Hi xuMax, I would like a demo of MaxCampusManager.')}" target="_blank" rel="noopener">Book a demo on WhatsApp ${arrow}</a></p>
<p class="proof">Being built with a medical college, a nursing college and a university in Faisalabad.</p>
</div>
<div class="wrap dockw"><div class="dock" role="group" aria-label="Build your setup">
<div class="seg" role="radiogroup" aria-label="Start with"><button type="button" role="radio" aria-checked="true" data-core-btn="campus">${ico('mcm')}Campus</button><button type="button" role="radio" aria-checked="false" tabindex="-1" data-core-btn="hospital">${ico('mhm')}Hospital</button></div>
${mods.map(([k]) => `<button type="button" class="plug" data-mod="${k}" aria-pressed="false" style="${pv(by[k])}"><span class="sock">${ico(k)}</span><span><b>${by[k].role}</b><small>${by[k].code}</small></span><em></em></button>`).join('\n')}
</div><p class="setup" aria-live="polite" data-setup></p></div>
</section>

<section class="sec" id="campus"><div class="wrap">
<div class="sh"><h2>Catch a falling student while there is still time to act</h2><p>MaxCampusManager keeps student records, classes and attendance for every campus. Mark someone absent below and watch where they land against the 75% rule.</p></div>
${demoCampus}
<div class="under"><ul class="pts"><li><b>Every campus, kept separate</b> Each college sees its own students. Management sees them all.</li><li><b>Clinical rotations too</b> Group attendance for hospital postings, as well as classrooms.</li><li><b>Reports without a spreadsheet</b> By class, section or campus.</li></ul><a class="more" href="/products/mcm/">See everything in MaxCampusManager ${arrow}</a></div>
</div></section>

<section class="sec hosp" id="hospital"><div class="wrap">
<div class="sh"><h2>See every bed in the hospital without calling the ward</h2><p>MaxHospitalManager follows the patient from the OPD desk to discharge, and the bed board keeps up by itself. Run Ward 3 for a minute.</p></div>
${demoHospital}
<div class="under"><ul class="pts"><li><b>OPD and IPD</b> Register once, give a doctor’s room, admit, transfer, discharge.</li><li><b>Theatre and stores</b> OT bookings, consumables and pharmacy stock.</li><li><b>Reports that arrive by themselves</b> OPD, IPD, occupancy and stock, every day.</li></ul><a class="more" href="/products/mhm/">See everything in MaxHospitalManager ${arrow}</a></div>
</div></section>

<section class="tag" aria-label="Why one system"><div class="wrap"><p class="sr">${tag}</p><p class="words" aria-hidden="true">${tag.split(' ').map((w) => `<span>${w}</span>`).join(' ')}</p></div></section>

<section class="sec" id="modules"><div class="wrap">
<div class="sh"><h2>Three modules, and where each one fits</h2><p>Pick what you would add. Your choices go with your demo request.</p></div>
<div class="mods"><div class="mods-h" aria-hidden="true"><span></span><span>${ico('mcm')} On a campus</span><span>${ico('mhm')} In a hospital</span></div>
${mods.map(([k, a, b]) => `<article class="mod" style="${pv(by[k])}"><div class="mod-a">${cart(by[k], 'md')}<div><h3><a href="/products/${k}/">${by[k].name}</a></h3><p>${modSt[k]}</p><button type="button" class="add" data-mod="${k}" aria-pressed="false"><span class="on">Added to your setup</span><span class="off">Add to your setup</span></button></div></div><p><b class="only-s">On a campus</b>${a}</p><p><b class="only-s">In a hospital</b>${b}</p></article>`).join('\n')}</div>
</div></section>

<section class="sec shelf-s" id="products"><div class="wrap">
<div class="sh"><h2>Nine products, and the tenth on the bench</h2><p>Everything xuMax has made under the Max name. Pull one off the shelf.</p></div>
<div class="shelf" role="tablist" aria-label="Products">${P.map((p, i) => `<button type="button" role="tab" id="t-${p.key}" aria-controls="p-${p.key}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''} class="cart spine" style="${pv(p)}">${ico(p.key)}<b>${p.code}</b><small>${p.role}</small></button>`).join('')}</div>
<div class="panels">${P.map((p, i) => `<div role="tabpanel" id="p-${p.key}" aria-labelledby="t-${p.key}" class="panel${p.tall ? ' tall' : ''}" style="${pv(p)}"${i ? ' hidden' : ''}><div class="panel-t"><h3>${p.name}</h3>${st(p)}<p>${p.one}</p><a class="btn dark" href="/products/${p.key}/">Read about ${p.code} ${arrow}</a></div><div class="panel-i">${p.shots.length ? p.shots.slice(0, p.tall ? 3 : 1).map((s) => shot(s[0], p.name + ': ' + s[2])).join('') : cart(p, 'xl')}</div></div>`).join('\n')}</div>
</div></section>

<section class="sec" id="start"><div class="wrap">
<div class="sh"><h2>Bring your registers. We build around them.</h2></div>
<ol class="steps"><li><h3>Show us a normal day</h3><p>The attendance sheet, the bed whiteboard, the transport list. Send photos on WhatsApp if that is easier.</p></li><li><h3>See it on your own data</h3><p>We set up a demo with your classes or your wards, so you judge it on work you know.</p></li><li><h3>Start with the core, then plug in</h3><p>Run the campus or hospital system first. Add a module when that part of the day starts to hurt.</p></li></ol>
</div></section>

<section class="sec faq-s" id="faq"><div class="wrap faq"><h2>Questions people ask first</h2><div>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>

<section class="contact" id="contact"><div class="wrap">
<div class="ct"><h2>Let’s look at your campus or hospital together</h2><p>Your message opens in WhatsApp, ready to send. Nothing is stored on this website.</p><p class="alt">Prefer email? <a href="mailto:${MAIL}" data-mail>${MAIL}</a></p></div>
<form class="form" novalidate data-form><div class="pick"><span>Your setup</span><div data-chips></div></div>
<label>Your name<input name="name" autocomplete="name" required></label><label>College or hospital<input name="org" autocomplete="organization" required></label><label class="full">What should we look at first? <span>Optional</span><textarea name="msg" rows="3"></textarea></label>
<p class="err" role="alert" hidden></p><button class="btn lg" type="submit">Send on WhatsApp ${arrow}</button></form>
</div></section>`
});

/* ---------------------------------------------------------------- product pages */
const product = (p, i) => {
  const next = P[(i + 1) % P.length], core = p.key === 'mcm' || p.key === 'mhm', mod = ['mvm', 'mwm', 'mrm'].includes(p.key);
  const ask = wa(`Hi xuMax, I would like to know more about ${p.name} (${p.code}).`);
  const primary = p.url ? `<a class="btn lg" href="${p.url}" target="_blank" rel="noopener">${p.urlLabel} ${arrow}</a><a class="txt" href="${ask}" target="_blank" rel="noopener">Ask on WhatsApp</a>` : `<a class="btn lg" href="${ask}" target="_blank" rel="noopener">${p.st === 'plan' ? 'Tell us about your hostel' : 'Ask for a demo on WhatsApp'} ${arrow}</a>`;
  return page({
    url: `/products/${p.key}/`, title: p.title + ' | xuMax.pk', desc: p.desc, cur: p.key, cls: 'prod',
    head: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'xuMax.pk', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: p.name, item: `${ORIGIN}/products/${p.key}/` }] }, { '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) }] })}</script>\n`,
    body: `<div class="pwrap" style="${pv(p)}">
<section class="ph"><div class="wrap"><div class="ph-t"><p class="ph-n"><a href="/#products">Products</a><span aria-hidden="true">/</span>${p.name} ${st(p)}</p><h1>${p.h1.replace(/<\/?em>/g, '')}</h1><p class="lead">${p.lead}</p><p class="cta">${primary}</p><p class="proof">${p.st === 'dev' ? p.note.replace(/^Built /, 'Being built ') : p.note}</p></div>
<div class="ph-v">${cart(p, 'xl')}</div></div></section>
${core ? `<section class="sec first"><div class="wrap"><div class="sh"><h2>${p.key === 'mcm' ? 'Take a class right here' : 'Run a ward right here'}</h2><p>${p.key === 'mcm' ? 'Sample students, real arithmetic. Anyone below the 75% line is flagged when you submit.' : 'Sample patients. Discharge a bed, clean it, then admit the next one.'}</p></div>${p.key === 'mcm' ? demoCampus : demoHospital}</div></section>` : ''}
${p.shots.length ? `<section class="sec${core ? '' : ' first'}"><div class="wrap"><div class="shots n${p.shots.length}${p.tall ? ' tall' : ''}">${p.shots.map(([f, t, s]) => `<figure><div>${shot(f, p.name + ': ' + s)}</div><figcaption><b>${t}</b>${s}</figcaption></figure>`).join('')}</div></div></section>` : ''}
<section class="sec"><div class="wrap two"><h2>${strip(p.howTitle)}</h2><ol class="steps v">${p.steps.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>
<section class="sec alt"><div class="wrap two"><h2>${strip(p.featTitle)}</h2><dl class="feats">${p.features.map(([, t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div></section>
${core ? `<section class="sec"><div class="wrap two"><h2>Modules that plug in next</h2><div class="pm">${mods.map(([k, a, b]) => `<a href="/products/${k}/" style="${pv(by[k])}">${cart(by[k], 'md')}<span><b>${by[k].name}</b>${p.key === 'mcm' ? a : b}</span></a>`).join('')}</div></div></section>` : ''}
${mod ? `<section class="sec"><div class="wrap two"><h2>Where it plugs in</h2><div class="pm">${['mcm', 'mhm'].map((k, j) => `<a href="/products/${k}/" style="${pv(by[k])}">${cart(by[k], 'md')}<span><b>${by[k].name}</b>${mods.find((m) => m[0] === p.key)[j + 1]}</span></a>`).join('')}</div></div></section>` : ''}
<section class="sec"><div class="wrap two"><h2>Made for</h2><p class="who">${p.who.map((w) => `<span>${w}</span>`).join(' ')}</p></div></section>
<section class="sec faq-s"><div class="wrap faq"><h2>Questions about ${p.code}</h2><div>${p.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>
<section class="pend"><div class="wrap"><div><h2>${p.ctaTitle || { mwm: 'See it on your own wards and blocks', mrm: 'Help us decide what it does first', myt: 'Put your playlist on', mxp: 'Want it in your city?', mft: 'Start with yourself and your parents' }[p.key] || (p.key === 'mcm' ? 'Want it for your campus?' : p.key === 'mhm' ? 'Bring your hospital onto one screen' : 'Want it for your work?')}</h2><p class="cta">${primary}</p></div>
<a class="nx" href="/products/${next.key}/" style="${pv(next)}">${cart(next, 'md')}<span><small>Next on the shelf</small><b>${next.name}</b></span></a></div></section>
</div>`
  });
};

const out = (f, s) => { const t = path.join(root, f); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.writeFileSync(t, s); };
out('index.html', home); P.forEach((p, i) => out(`products/${p.key}/index.html`, product(p, i)));
out('404.html', page({ url: '/404.html', index: false, title: 'Page not found | xuMax.pk', desc: 'This page does not exist.', cls: 'plain', body: `<section class="plain-s"><div class="wrap"><h1>Nothing is plugged in here</h1><p class="lead">The page has moved or never existed. These will get you back on track.</p><p class="cta"><a class="btn lg" href="/">Go to the homepage ${arrow}</a><a class="txt" href="/#products">See all products</a></p></div></section>` }));
out('privacy.html', page({ url: '/privacy.html', title: 'Privacy | xuMax.pk', desc: 'What xumax.pk does and does not do with your information.', cls: 'plain', body: `<section class="plain-s"><div class="wrap prose"><h1>Privacy</h1><p>This website has no accounts, no advertising and no analytics scripts.</p><h2>The demo form</h2><p>What you type in the form stays in your browser. Pressing the button opens WhatsApp with the message filled in, and it is sent only when you press send there. WhatsApp’s own privacy policy then applies.</p><h2>The working demos</h2><p>The attendance and ward demos use made up names. Nothing you tap is saved.</p><h2>Our host and fonts</h2><p>Our hosting company keeps ordinary server logs and may set a cookie to tell people from bots. Fonts are loaded from Google Fonts, which receives your IP address when it delivers them.</p><h2>Questions</h2><p>Write to <a href="mailto:${MAIL}">${MAIL}</a>.</p></div></section>` }));
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...P.map((p) => `/products/${p.key}/`), '/privacy.html'].map((u) => `<url><loc>${ORIGIN}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
console.log('built', 1 + P.length + 2, 'pages');
