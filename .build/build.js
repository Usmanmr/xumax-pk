// Builds xumax.pk: node .build/build.js   (writes index.html, mcm/ and mhm/ from cores.js, products/*/index.html, 404.html, privacy.html, sitemap.xml, robots.txt)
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
const href = (p) => (p.key === 'mcm' || p.key === 'mhm' ? `/${p.key}/` : `/products/${p.key}/`);
const cart = (p, cls = '', tag = 'span') => `<${tag} class="cart ${cls}" style="${pv(p)}">${ico(p.key)}<b>${p.code}</b></${tag}>`;

const page = ({ url, title, desc, body, cls = '', cur = '', head = '', scripts = [], index = true, image = '/img/og.png' }) => `<!DOCTYPE html>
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
<nav id="nav" aria-label="Main"><a href="/mcm/"${cur === 'mcm' ? ' aria-current="page"' : ''}>Campus</a><a href="/mhm/"${cur === 'mhm' ? ' aria-current="page"' : ''}>Hospital</a><a href="${cur === 'mcm' || cur === 'mhm' ? '' : '/'}#modules">Modules</a><a href="/#products">All products</a></nav>
<a class="btn sm" href="${cur === 'mcm' || cur === 'mhm' ? '' : '/'}#contact">Book a demo</a>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu"><i></i><i></i></button>
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap">
<div class="foot-a"><img src="/logo.webp" width="190" height="142" alt="xuMax interActive" loading="lazy"><p>Software for campuses, hospitals and the people who keep them running. Made in Faisalabad, Pakistan.</p></div>
<nav aria-label="Products"><h2>Products</h2><ul>${P.map((p) => `<li><a href="${href(p)}"><b>${p.code}</b> ${p.name}</a></li>`).join('')}</ul></nav>
<div class="foot-c"><h2>Talk to us</h2><p><a href="https://wa.me/${WA}">WhatsApp ${PHONE}</a><br><a href="mailto:${MAIL}">${MAIL}</a><br><a href="https://www.xumax.site">www.xumax.site</a></p></div>
<p class="legal">© ${new Date().getFullYear()} xuMax interActive. <a href="/privacy.html">Privacy</a></p>
</div></footer>
<script type="module" src="/${ver('js/site.js')}"></script>${scripts.map((f) => `\n<script type="module" src="/${ver(f)}"></script>`).join('')}
</body>
</html>
`;

/* ---------------------------------------------------------------- working demos: js/mcm.js and js/mhm.js bring them to life */
const campusTab = (id, name, rows, i) => `<div role="tabpanel" id="c-${id}" aria-labelledby="ct-${id}" class="cpanel"${i ? ' hidden' : ''}><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`;
const campuses = [['med', 'Medical college', [['Programme', 'MBBS, five years'], ['Runs in', 'Annual years, with curriculum blocks and modules'], ['Classes', 'Lecture, lab, small group, skills lab, ward'], ['Attendance counted by', 'Contact hours'], ['Sees', 'Its own students and staff only']]], ['nur', 'Nursing college', [['Programme', 'BS Nursing, four years'], ['Runs in', 'Semesters'], ['Classes', 'Lecture, skills lab, clinical duty'], ['Attendance counted by', 'Sessions'], ['Sees', 'Its own students and staff only']]], ['uni', 'University', [['Programme', 'Several departments and degrees'], ['Runs in', 'Semesters, with credit courses'], ['Classes', 'Lecture, tutorial, lab'], ['Attendance counted by', 'Sessions'], ['Sees', 'Its own students and staff only']]]];
const demos = {
  attendance: `<div class="demo reg" data-demo="attendance">
<div class="reg-list"><div class="d-head"><h3>Anatomy, Group B</h3><span data-k="class"></span></div><ul data-k="list"></ul><button type="button" class="btn dark" data-k="go">Submit class</button></div>
<div class="reg-plot"><div class="plot" data-k="plot" role="img" aria-label="Each student’s attendance this term against the 80% warning and the 75% rule"><span class="rule r80"><b>80% at risk</b></span><span class="rule"><b>75% shortage</b></span></div><p class="say" data-k="say" aria-live="polite">Zain and Sana sit right on the line. Tap a student to change their mark, then submit the class.</p></div></div>`,
  admission: `<div class="demo file" data-demo="admission"><div class="d-head"><h3 data-k="name">Hira Nawaz</h3><span>MBBS, first year</span></div>
<ol class="stages" data-k="stages"><li>Draft</li><li>Submitted</li><li>Verified</li><li>Active</li></ol>
<fieldset><legend>Documents in the file</legend><div data-k="docs"></div></fieldset>
<p class="say" data-k="say" aria-live="polite">Two papers are not in yet. Submit it anyway and see what happens.</p><div class="file-f"><p>Roll number <b data-k="roll">Not issued</b></p><button type="button" class="btn dark" data-k="go">Submit for verification</button></div></div>`,
  groups: `<div class="demo lab" data-demo="groups"><div class="d-head"><h3>Monday, 9:00, first year</h3><div class="seg" role="radiogroup" aria-label="Week" data-k="weeks"></div></div><div class="lanes" data-k="lanes"></div><div class="lab-f"><p class="say" data-k="say" aria-live="polite">Give Group A a different subject.</p><button type="button" class="btn dark" data-k="swap" hidden>Swap the two groups</button></div></div>`,
  campuses: `<div class="camp"><div class="seg" role="tablist" aria-label="Campuses">${campuses.map(([id, n], i) => `<button type="button" role="tab" id="ct-${id}" aria-controls="c-${id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${n}</button>`).join('')}<button type="button" role="tab" id="ct-all" aria-controls="c-all" aria-selected="false" tabindex="-1">Head office</button></div>${campuses.map(([id, n, r], i) => campusTab(id, n, r, i)).join('')}<div role="tabpanel" id="c-all" aria-labelledby="ct-all" class="cpanel" hidden><table><caption class="sr">Sample view for head office</caption><thead><tr><th scope="col">Sample day</th><th scope="col">Classes held</th><th scope="col">Present</th><th scope="col">Not marked yet</th></tr></thead><tbody><tr><th scope="row">Medical college</th><td>34</td><td>91%</td><td>2</td></tr><tr><th scope="row">Nursing college</th><td>18</td><td>94%</td><td>0</td></tr><tr><th scope="row">University</th><td>52</td><td>87%</td><td>5</td></tr></tbody></table></div></div>`,
  report: (t, s) => `<div class="sheet" data-demo="report"><div class="sheet-h"><b>${t}</b><span>${s}</span></div><dl data-k="rows"></dl><p data-k="note"></p></div>`,
  opd: `<div class="demo opd" data-demo="opd"><div class="desk"><h3>Reception</h3><label class="nm"><span>Patient</span><output data-k="next"></output></label><div class="seg col" role="radiogroup" aria-label="Doctor’s room" data-k="pick"></div><button type="button" class="btn" data-k="give">Give a token</button><p class="say" data-k="say" aria-live="polite">Pick a room and give this patient a token.</p></div><div class="rooms" data-k="rooms"></div></div>`,
  ward: `<div class="demo ward" data-demo="ward"><div class="d-head"><div class="seg" role="radiogroup" aria-label="Ward" data-k="wards"></div><dl><div><dt>Occupied</dt><dd data-k="occ"></dd></div><div><dt>Free</dt><dd data-k="free"></dd></div><div><dt>Cleaning</dt><dd data-k="cln"></dd></div></dl></div>
<div class="beds" data-k="beds"></div><div class="ward-foot"><p class="say" data-k="say" aria-live="polite"></p><button type="button" class="btn" data-k="admit"></button></div></div>`,
  theatre: `<div class="ot" data-demo="theatre"><div class="ot-a"><div class="seg" role="radiogroup" aria-label="Operation" data-k="ops"></div><div class="tl" data-k="tl"></div><p class="say" data-k="say" aria-live="polite">A hernia repair takes two hours. Find a gap long enough.</p></div><div class="stock"><h3>Store</h3><ul data-k="stock"></ul></div></div>`
};

/* ---------------------------------------------------------------- homepage */
const mods = [
  ['mvm', 'Buses and staff vans on the same record as your classes: who got on, where, and when.', 'Night shift pick and drop, with the time every nurse and doctor was dropped home.'],
  ['mwm', 'A dead projector or a leaking lab tap, reported by QR and tracked until it is fixed.', 'Ward, ICU and theatre faults, each with an owner, a deadline and a photo when it is done.'],
  ['mrm', 'Hostel rooms and beds linked to the student record, with night attendance by the warden.', 'Doctors’ and nurses’ residences: which rooms are full, and who lives where.']
];
const modSt = { mvm: 'Built. Runs on its own today, joins mCm and mHm next.', mwm: 'Live. Runs on its own today, joins mCm and mHm next.', mrm: 'Planned. Tell us how your hostel runs and help shape it.' };
const Cores = require('./cores.js')({ by, pv, ico, cart, arrow, st, mods, wa });
const faqs = (f, h) => `<section class="sec faq-s" id="faq"><div class="wrap faq"><h2>${h}</h2><div>${f.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>`;
const faqLd = (f) => ({ '@type': 'FAQPage', mainEntity: f.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
const contact = (h, p, pick) => `<section class="contact" id="contact"><div class="wrap">
<div class="ct"><h2>${h}</h2><p>${p}</p><p class="alt">Your message opens in WhatsApp, ready to send. Nothing is stored on this website. Prefer email? <a href="mailto:${MAIL}" data-mail>${MAIL}</a></p></div>
<form class="form" novalidate data-form>${pick ? `<fieldset class="pick"><legend>Which system do you need?</legend><div class="seg three" role="radiogroup" aria-label="Which system do you need?"><button type="button" role="radio" aria-checked="true" data-want="campus">Campus</button><button type="button" role="radio" aria-checked="false" tabindex="-1" data-want="hospital">Hospital</button><button type="button" role="radio" aria-checked="false" tabindex="-1" data-want="both">Both</button></div></fieldset>` : ''}<div class="pick"><span>Your request</span><div data-chips></div></div>
<label>Your name<input name="name" autocomplete="name" required></label><label>${pick ? 'College or hospital' : h.includes('campus') ? 'College or university' : 'Hospital'}<input name="org" autocomplete="organization" required></label><label class="full">What should we look at first? <span>Optional</span><textarea name="msg" rows="3"></textarea></label>
<p class="err" role="alert" hidden></p><button class="btn lg" type="submit">Send on WhatsApp ${arrow}</button></form>
</div></section>`;
const faq = [
  ['Are mCm and mHm one product or two?', 'Two. MaxCampusManager runs a college or university, MaxHospitalManager runs a hospital, and each is complete without the other. What they share is the modules.'],
  ['Are they ready to use?', 'Both are in development. mCm is being built with a medical college, a nursing college and a university in Faisalabad, and mHm from real hospital operations there. A demo shows each one on your own classes or wards.'],
  ['Do we have to take the modules?', 'No. Transport, maintenance and hostels are there for the day you need them.'],
  ['When can we plug the modules in?', 'MaxVehicleManager is built and MaxWorkManager is live, and both run on their own now. Joining them to mCm and mHm is our next step. MaxResidenceManager, the hostel module, is planned.'],
  ['We run a college and a teaching hospital.', 'Then you would have both systems. Tell us how yours are linked and we will plan them together.'],
  ['What does it cost?', 'It depends on how many campuses, wards and modules you run, so we quote after the demo. MaxWorkManager has its own public price at mwm.xumax.site.']
];
const sys = (p, h, list, img, alt, go) => `<article class="sys" style="${pv(p)}"><div class="sys-i">${shot(img, alt)}</div><div class="sys-h">${cart(p, 'md')}<div><h3>${p.name}</h3>${st(p)}</div></div><p>${h}</p><ul class="ticks">${list.map((x) => `<li>${x}</li>`).join('')}</ul><a class="more" href="${href(p)}">${go} ${arrow}</a></article>`;
const home = page({
  url: '/', title: 'xuMax.pk: campus management and hospital management software in Pakistan', cls: 'home',
  desc: 'Two complete systems from xuMax: MaxCampusManager for colleges and universities, and MaxHospitalManager for hospitals. Transport, maintenance and hostel modules plug into both.',
  head: `<link rel="preload" as="image" href="/img/bot/front.webp" type="image/webp">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', name: 'xuMax interActive', url: ORIGIN + '/', logo: ORIGIN + '/logo.webp', email: MAIL, telephone: PHONE, address: { '@type': 'PostalAddress', addressLocality: 'Faisalabad', addressCountry: 'PK' } }, faqLd(faq)] })}</script>
`,
  body: `<section class="duo" data-duo>
<h1><span class="da">Run your campus</span> <span class="na">Run your hospital</span></h1>
<div class="dt da" data-side="-1"><p>MaxCampusManager keeps every student, class and ward rotation on one record.</p><a class="btn lg dark" href="/mcm/">See MaxCampusManager ${arrow}</a></div>
<div class="dt na" data-side="1"><p>MaxHospitalManager follows every patient from reception to discharge.</p><a class="btn lg red" href="/mhm/">See MaxHospitalManager ${arrow}</a></div>
<a class="isle da" data-side="-1" href="/mcm/" tabindex="-1" aria-hidden="true"><img src="/img/isle-campus.webp" width="1100" height="1100" alt=""></a>
<a class="isle na" data-side="1" href="/mhm/" tabindex="-1" aria-hidden="true"><img src="/img/isle-hospital.webp" width="1100" height="1100" alt=""></a>
<div class="mb"><img src="/img/bot-front.webp" width="600" height="820" alt="MaxBot, the xuMax robot, hovering between the campus and the hospital"><canvas data-bot="front" aria-hidden="true"></canvas></div>
</section>

<section class="sec" id="systems"><div class="wrap">
<div class="sh"><h2>Two systems, each complete on its own</h2><p>A college is not a hospital, so we did not make one app pretend to be both.</p></div>
<div class="syss">${sys(by.mcm, 'For colleges, universities and groups with several campuses.', ['Admissions, with every document checked', 'Sections, lab groups and ward rotations', 'Attendance on the teacher’s phone', 'A warning at 80%, before the 75% rule', 'Separate campuses, one head office', 'Reports in PDF and Excel'], 'mcm-class', 'MaxCampusManager: marking a class on one screen', 'Everything in MaxCampusManager')}
${sys(by.mhm, 'For private hospitals, teaching hospitals and clinics with wards.', ['Registration and OPD tokens by room', 'Admission, transfer and discharge', 'A live bed board for every ward', 'Theatre bookings with consumables', 'Pharmacy and store stock', 'Daily reports that arrive by themselves'], 'mhm-beds', 'MaxHospitalManager: the live bed board', 'Everything in MaxHospitalManager')}</div>
</div></section>

<section class="sec tint" id="modules"><div class="wrap">
<div class="sh"><h2>Three modules that plug into either one</h2><p>Pick what you would add. Your choices go with your demo request.</p></div>
<div class="mods"><div class="mods-h" aria-hidden="true"><span></span><span>${ico('mcm')} With mCm</span><span>${ico('mhm')} With mHm</span></div>
${mods.map(([k, a, b]) => `<article class="mod" style="${pv(by[k])}"><div class="mod-a">${cart(by[k], 'md')}<div><h3><a href="/products/${k}/">${by[k].name}</a></h3><p>${modSt[k]}</p><button type="button" class="add" data-mod="${k}" aria-pressed="false"><span class="on">Added to your request</span><span class="off">Add to my request</span></button></div></div><p><b class="only-s">With mCm</b>${a}</p><p><b class="only-s">With mHm</b>${b}</p></article>`).join('\n')}</div>
</div></section>

<section class="sec" id="start"><div class="wrap">
<div class="sh"><h2>Bring your registers. We build around them.</h2></div>
<ol class="steps"><li><h3>Show us a normal day</h3><p>The attendance sheet, the bed whiteboard, the transport list. Send photos on WhatsApp if that is easier.</p></li><li><h3>See it on your own data</h3><p>We set up a demo with your classes or your wards, so you judge it on work you know.</p></li><li><h3>Start with the core, then plug in</h3><p>Run the campus or hospital system first. Add a module when that part of the day starts to hurt.</p></li></ol>
</div></section>

<section class="sec shelf-s" id="products"><div class="wrap">
<div class="sh"><h2>Nine products, and the tenth on the bench</h2><p>Everything xuMax has made under the Max name. Pull one off the shelf.</p></div>
<div class="shelf" role="tablist" aria-label="Products">${P.map((p, i) => `<button type="button" role="tab" id="t-${p.key}" aria-controls="p-${p.key}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''} class="cart spine" style="${pv(p)}">${ico(p.key)}<b>${p.code}</b><small>${p.role}</small></button>`).join('')}</div>
<div class="panels">${P.map((p, i) => `<div role="tabpanel" id="p-${p.key}" aria-labelledby="t-${p.key}" class="panel${p.tall ? ' tall' : ''}" style="${pv(p)}"${i ? ' hidden' : ''}><div class="panel-t"><h3>${p.name}</h3>${st(p)}<p>${p.one}</p><a class="btn dark" href="${href(p)}">Read about ${p.code} ${arrow}</a></div><div class="panel-i">${p.shots.length ? p.shots.slice(0, p.tall ? 3 : 1).map((s) => shot(s[0], p.name + ': ' + s[2])).join('') : cart(p, 'xl')}</div></div>`).join('\n')}</div>
</div></section>

${faqs(faq, 'Questions people ask first')}
${contact('Let’s look at your campus or hospital together', 'Tell us which system you need and we will set up a demo around it.', true)}`
});

/* ---------------------------------------------------------------- the two core apps */
const corePage = (k, C, d, h, p) => page({
  url: `/${k}/`, title: C.title, desc: C.desc, cur: k, cls: 'core ' + k, scripts: [`js/${k}.js`], image: `/img/og-${k}.png`,
  head: `<link rel="preload" as="image" href="/img/hero-${k === 'mcm' ? 'campus' : 'hospital'}.webp" type="image/webp">
<script type="importmap">{"imports":{"three":"/vendor/three.module.min.js"}}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'SoftwareApplication', name: by[k].name, applicationCategory: 'BusinessApplication', operatingSystem: by[k].os, description: C.desc, url: `${ORIGIN}/${k}/`, creator: { '@type': 'Organization', name: 'xuMax interActive' } }, faqLd(C.faq)] })}</script>
`,
  body: C.body(d) + `\n${faqs(C.faq, `Questions about ${by[k].code}`)}\n${contact(h, p)}\n</div>`
});
const R2 = demos.report;
const mcmPage = corePage('mcm', Cores.mcm, { ...demos, report: R2('Campus summary', 'Sample college, today') }, 'See it run your campus', 'Bring a batch list and a timetable. We set up the demo with your own classes.');
const mhmPage = corePage('mhm', Cores.mhm, { ...demos, report: R2('Hospital summary', 'Sample hospital, today') }, 'Bring your hospital onto one screen', 'Tell us your wards, theatres and OPD rooms. We set up the demo around them.');

/* ---------------------------------------------------------------- product pages */
const product = (p, i) => {
  const next = P[(i + 1) % P.length], core = false, mod = ['mvm', 'mwm', 'mrm'].includes(p.key);
  const ask = wa(`Hi xuMax, I would like to know more about ${p.name} (${p.code}).`);
  const primary = p.url ? `<a class="btn lg" href="${p.url}" target="_blank" rel="noopener">${p.urlLabel} ${arrow}</a><a class="txt" href="${ask}" target="_blank" rel="noopener">Ask on WhatsApp</a>` : `<a class="btn lg" href="${ask}" target="_blank" rel="noopener">${p.st === 'plan' ? 'Tell us about your hostel' : 'Ask for a demo on WhatsApp'} ${arrow}</a>`;
  return page({
    url: `/products/${p.key}/`, title: p.title + ' | xuMax.pk', desc: p.desc, cur: p.key, cls: 'prod',
    head: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'xuMax.pk', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: p.name, item: `${ORIGIN}/products/${p.key}/` }] }, { '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) }] })}</script>\n`,
    body: `<div class="pwrap" style="${pv(p)}">
<section class="ph"><div class="wrap"><div class="ph-t"><p class="ph-n"><a href="/#products">Products</a><span aria-hidden="true">/</span>${p.name} ${st(p)}</p><h1>${p.h1.replace(/<\/?em>/g, '')}</h1><p class="lead">${p.lead}</p><p class="cta">${primary}</p><p class="proof">${p.st === 'dev' ? p.note.replace(/^Built /, 'Being built ') : p.note}</p></div>
<div class="ph-v">${cart(p, 'xl')}</div></div></section>
${p.shots.length ? `<section class="sec${core ? '' : ' first'}"><div class="wrap"><div class="shots n${p.shots.length}${p.tall ? ' tall' : ''}">${p.shots.map(([f, t, s]) => `<figure><div>${shot(f, p.name + ': ' + s)}</div><figcaption><b>${t}</b>${s}</figcaption></figure>`).join('')}</div></div></section>` : ''}
<section class="sec"><div class="wrap two"><h2>${strip(p.howTitle)}</h2><ol class="steps v">${p.steps.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>
<section class="sec alt"><div class="wrap two"><h2>${strip(p.featTitle)}</h2><dl class="feats">${p.features.map(([, t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div></section>
${mod ? `<section class="sec"><div class="wrap two"><h2>Where it plugs in</h2><div class="pm">${['mcm', 'mhm'].map((k, j) => `<a href="/${k}/" style="${pv(by[k])}">${cart(by[k], 'md')}<span><b>${by[k].name}</b>${mods.find((m) => m[0] === p.key)[j + 1]}</span></a>`).join('')}</div></div></section>` : ''}
<section class="sec"><div class="wrap two"><h2>Made for</h2><p class="who">${p.who.map((w) => `<span>${w}</span>`).join(' ')}</p></div></section>
<section class="sec faq-s"><div class="wrap faq"><h2>Questions about ${p.code}</h2><div>${p.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>
<section class="pend"><div class="wrap"><div><h2>${p.ctaTitle || { mwm: 'See it on your own wards and blocks', mrm: 'Help us decide what it does first', myt: 'Put your playlist on', mxp: 'Want it in your city?', mft: 'Start with yourself and your parents' }[p.key] || (p.key === 'mcm' ? 'Want it for your campus?' : p.key === 'mhm' ? 'Bring your hospital onto one screen' : 'Want it for your work?')}</h2><p class="cta">${primary}</p></div>
<a class="nx" href="${href(next)}" style="${pv(next)}">${cart(next, 'md')}<span><small>Next on the shelf</small><b>${next.name}</b></span></a></div></section>
</div>`
  });
};

const out = (f, s) => { const t = path.join(root, f); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.writeFileSync(t, s); };
out('index.html', home); out('mcm/index.html', mcmPage); out('mhm/index.html', mhmPage);
P.forEach((p, i) => href(p).startsWith('/products/') && out(`products/${p.key}/index.html`, product(p, i)));
out('404.html', page({ url: '/404.html', index: false, title: 'Page not found | xuMax.pk', desc: 'This page does not exist.', cls: 'plain', body: `<section class="plain-s lost"><div class="wrap"><h1>Nothing is plugged in here</h1><p class="lead">The page has moved or never existed. These will get you back on track.</p><p class="cta"><a class="btn lg" href="/">Go to the homepage ${arrow}</a><a class="txt" href="/#products">See all products</a></p></div><canvas data-bot="back" role="img" aria-label="MaxBot from behind, showing the empty socket on his back"></canvas></section>` }));
out('privacy.html', page({ url: '/privacy.html', title: 'Privacy | xuMax.pk', desc: 'What xumax.pk does and does not do with your information.', cls: 'plain', body: `<section class="plain-s"><div class="wrap prose"><h1>Privacy</h1><p>This website has no accounts, no advertising and no analytics scripts.</p><h2>The demo form</h2><p>What you type in the form stays in your browser. Pressing the button opens WhatsApp with the message filled in, and it is sent only when you press send there. WhatsApp’s own privacy policy then applies.</p><h2>The working demos</h2><p>The working demos use made up names. Nothing you tap is saved.</p><h2>Our host and fonts</h2><p>Our hosting company keeps ordinary server logs and may set a cookie to tell people from bots. Fonts are loaded from Google Fonts, which receives your IP address when it delivers them.</p><h2>Questions</h2><p>Write to <a href="mailto:${MAIL}">${MAIL}</a>.</p></div></section>` }));
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...P.map(href), '/privacy.html'].map((u) => `<url><loc>${ORIGIN}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
console.log('built', 1 + P.length + 2, 'pages');
