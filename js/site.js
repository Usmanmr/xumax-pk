// xumax.pk page behaviour: the setup builder (shared by the hero, the modules section and the form), the two working demos, the shelf.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA = '923238886848', MAIL = 'cto@xumax.site';

/* menu */
const burger = $('.burger'), nav = $('#nav');
const menu = (o) => { burger.setAttribute('aria-expanded', o); nav.classList.toggle('open', o); document.body.style.overflow = o ? 'hidden' : ''; };
burger.addEventListener('click', () => menu(burger.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => e.target.closest('a') && menu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
matchMedia('(min-width: 1061px)').addEventListener('change', () => menu(false));

/* ---------------------------------------------------------------- the setup */
const hero = $('.hero');
if (hero) {
  const NAME = { campus: ['mCm', 'MaxCampusManager', '#4cc3ff', '#05052a'], hospital: ['mHm', 'MaxHospitalManager', '#d42a3c', '#fff'], mvm: ['mVm', 'MaxVehicleManager', '#62e3b1', '#05052a', 'transport'], mwm: ['mWm', 'MaxWorkManager', '#2e63e6', '#fff', 'maintenance'], mrm: ['mRm', 'MaxResidenceManager', '#ff6b45', '#05052a', 'hostels'] };
  const setup = { core: 'campus', mvm: false, mwm: false, mrm: false }, MODS = ['mvm', 'mwm', 'mrm']; let world = null, touched = false;
  const picked = () => [setup.core, ...MODS.filter((m) => setup[m])];
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const message = () => `Hi xuMax, I would like a demo of ${NAME[setup.core][1]}` + (picked().length > 1 ? `, with ${list(picked().slice(1).map((m) => `${NAME[m][1]} (${NAME[m][4]})`))} as ${picked().length > 2 ? 'modules' : 'a module'}` : '') + '.';
  const render = () => {
    hero.dataset.core = setup.core;
    $$('.flip .w').forEach((w) => w.toggleAttribute('aria-hidden', false) || (w.dataset.w === setup.core ? w.removeAttribute('aria-hidden') : w.setAttribute('aria-hidden', 'true')));
    $$('[data-lead]').forEach((p) => { p.hidden = p.dataset.lead !== setup.core; });
    $$('[data-core-btn]').forEach((b) => { const on = b.dataset.coreBtn === setup.core; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    $$('[data-mod]').forEach((b) => b.setAttribute('aria-pressed', setup[b.dataset.mod]));
    $('[data-demo-link]').href = `https://wa.me/${WA}?text=${encodeURIComponent(message())}`;
    $('[data-setup]').innerHTML = `Your request covers <b>${list(picked().map((k) => NAME[k][0]))}</b>`;
    $('[data-chips]').innerHTML = picked().map((k) => `<span class="chip" style="--c:${NAME[k][2]};--on:${NAME[k][3]}">${NAME[k][1]}</span>`).join('');
    $('.hero .proof').textContent = setup.core === 'campus' ? 'Being built with a medical college, a nursing college and a university in Faisalabad.' : 'Being built from real hospital operations in Faisalabad.';
  };
  const set = (k, v) => { setup[k] = v; render(); world && world.set(k, v); };
  const toggle = (m) => { touched = true; set(m, !setup[m]); };
  $$('[data-mod]').forEach((b) => b.addEventListener('click', () => toggle(b.dataset.mod)));
  const seg = $$('[data-core-btn]');
  seg.forEach((b) => b.addEventListener('click', () => { touched = true; set('core', b.dataset.coreBtn); }));
  $('.seg').addEventListener('keydown', (e) => { if (/^Arrow/.test(e.key)) { e.preventDefault(); const n = seg.find((b) => b.getAttribute('aria-checked') !== 'true'); touched = true; set('core', n.dataset.coreBtn); n.focus(); } });
  render();

  // the form writes the WhatsApp message; nothing leaves the page until the visitor sends it there
  const form = $('[data-form]'), err = $('.err', form);
  const body = () => { const f = new FormData(form), v = (k) => (f.get(k) || '').trim(); return message() + (v('name') ? `\n\nName: ${v('name')}` : '') + (v('org') ? `\nInstitution: ${v('org')}` : '') + (v('msg') ? `\n\n${v('msg')}` : ''); };
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const bad = $$('[required]', form).filter((i) => { const b = !i.value.trim(); i.setAttribute('aria-invalid', b); return b; });
    err.hidden = !bad.length; if (bad.length) { err.textContent = bad.length > 1 ? 'Add your name and your college or hospital, so we know who is asking.' : bad[0].name === 'name' ? 'Add your name, so we know who is asking.' : 'Add the name of your college or hospital.'; bad[0].focus(); return; }
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(body())}`, '_blank', 'noopener');
  });
  form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
  $('[data-mail]').addEventListener('click', (e) => { e.currentTarget.href = `mailto:${MAIL}?subject=${encodeURIComponent('Demo request: ' + picked().map((k) => NAME[k][0]).join(' + '))}&body=${encodeURIComponent(body())}`; });

  // the 3D model replaces the still picture once it is ready
  const pinBox = $('.pins'), pins = {};
  for (const m of MODS) { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'pin'; b.textContent = '+'; b.style.cssText = `--c:${NAME[m][2]};--on:${NAME[m][3]}`; b.addEventListener('click', () => toggle(m)); pinBox.append(b); pins[m] = b; }
  const start = async () => {
    try {
      const probe = document.createElement('canvas'); if (!probe.getContext('webgl2')) return;
      const [{ createWorld }] = await Promise.all([import('./world.js'), document.fonts.load('600 40px Fredoka').catch(() => {})]);
      world = await createWorld($('#world'), { reduced, onPins: (o) => { for (const m in o) { const [x, y, off] = o[m]; pins[m].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; pins[m].classList.toggle('off', !!off); } } });
      for (const k in setup) if (setup[k]) world.set(k, setup[k]);
      document.documentElement.classList.add('w3d'); window.__world = world;
      // show what the sockets are for: MaxBot plugs the first module in, unless the visitor is already choosing
      if (!reduced) setTimeout(() => { if (!touched && scrollY < innerHeight * .6) set('mvm', true); }, 1500);
    } catch (e) { console.warn('3D model not available, keeping the picture.', e); }
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
}

/* ---------------------------------------------------------------- attendance demo */
$$('[data-demo=campus]').forEach((root) => {
  const k = (n) => $(`[data-k=${n}]`, root), START = [['Ayesha', 37], ['Bilal', 33], ['Zain', 30], ['Fatima', 35], ['Usama', 31], ['Maryam', 36], ['Noor', 32], ['Sana', 30]];
  let held = 40, s = START.map(([n, p]) => ({ n, p, ab: false }));
  const pct = (x) => x.p / held * 100, y = (v) => (100 - Math.min(100, Math.max(v, 58))) / (100 - 100 * 7 / 12) ; // 75% sits at 60% of the height
  k('list').innerHTML = s.map((x, i) => `<li><button type="button" data-i="${i}" aria-pressed="false"><span>${x.n}</span><i></i><em>Present</em></button></li>`).join('');
  const dots = s.map((x, i) => { const d = document.createElement('span'); d.className = 'dot'; d.textContent = x.n; d.style.left = 8 + i / (s.length - 1) * 84 + '%'; k('plot').append(d); return d; });
  const btns = $$('[data-i]', root);
  const draw = () => {
    const h = k('plot').clientHeight;
    s.forEach((x, i) => { const v = pct(x); btns[i].setAttribute('aria-pressed', x.ab); $('em', btns[i]).textContent = x.ab ? 'Absent' : 'Present'; $('i', btns[i]).textContent = v.toFixed(1) + '%'; const top = v >= 75 ? (100 - v) / 25 * .6 * h - 8 : h * .6 + (75 - v) / 17 * h * .4; dots[i].style.transform = `translateY(${Math.min(h - 50, Math.max(8, top - (v >= 75 ? 34 : -12)))}px)`; dots[i].classList.toggle('low', v < 75); });
    k('class').textContent = k('go').dataset.n = `Class ${held + 1}`; k('go').textContent = `Submit class ${held + 1}`;
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) { const x = s[b.dataset.i]; x.ab = !x.ab; b.setAttribute('aria-pressed', x.ab); $('em', b).textContent = x.ab ? 'Absent' : 'Present'; return; }
    const before = s.filter((x) => pct(x) < 75).map((x) => x.n); held++; s.forEach((x) => { if (!x.ab) x.p++; x.ab = false; });
    const low = s.filter((x) => pct(x) < 75), fresh = low.filter((x) => !before.includes(x.n)); draw();
    k('say').innerHTML = low.length ? `<b>${low.map((x) => `${x.n} (${pct(x).toFixed(1)}%)`).join(', ').replace(/, ([^,]+)$/, ' and $1')}</b> ${low.length > 1 ? 'are' : 'is'} below 75%. ${fresh.length ? 'Flagged now, while there are classes left to attend.' : 'Still flagged until attendance recovers.'}` : 'Saved. Everyone is at 75% or above. Zain and Sana are closest to the line.';
  });
  new ResizeObserver(draw).observe(k('plot')); draw();
});

/* ---------------------------------------------------------------- ward demo */
$$('[data-demo=hospital]').forEach((root) => {
  const k = (n) => $(`[data-k=${n}]`, root), NEW = ['Akram', 'Shazia', 'Tariq', 'Nasreen', 'Imran', 'Farzana', 'Yousaf', 'Rukhsana']; let n = 0;
  const beds = [['occ', 'Rashid'], ['free'], ['occ', 'Parveen'], ['cln'], ['occ', 'Khalid'], ['occ', 'Saima'], ['free'], ['occ', 'Nadeem']].map(([s, p]) => ({ s, p }));
  const TXT = { occ: (b) => b.p, free: () => 'Free', cln: () => 'Being cleaned' };
  k('beds').innerHTML = beds.map((b, i) => `<button type="button" class="bed" data-i="${i}"><span><b>Bed ${i + 1}</b><span></span></span></button>`).join('');
  const el = $$('.bed', root), count = (s) => beds.filter((b) => b.s === s).length;
  const draw = () => { beds.forEach((b, i) => { el[i].dataset.s = b.s; $('span span', el[i]).textContent = TXT[b.s](b); }); for (const s of ['occ', 'free', 'cln']) k(s).textContent = count(s); };
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return; let say;
    if (t.dataset.i) {
      const i = +t.dataset.i, b = beds[i];
      if (b.s === 'occ') { say = `${b.p} is discharged. Housekeeping has been told to clean bed ${i + 1}.`; b.s = 'cln'; b.p = ''; }
      else if (b.s === 'cln') { b.s = 'free'; say = `Bed ${i + 1} is clean. Reception can see it is free.`; }
      else { b.s = 'occ'; b.p = NEW[n++ % NEW.length]; say = `${b.p} is admitted to bed ${i + 1}.`; }
    } else {
      const i = beds.findIndex((b) => b.s === 'free');
      if (i < 0) say = count('cln') ? `No free bed. Finish cleaning bed ${beds.findIndex((b) => b.s === 'cln') + 1} first.` : 'The ward is full. Discharge a patient to free a bed.';
      else { beds[i].s = 'occ'; beds[i].p = NEW[n++ % NEW.length]; say = `${beds[i].p} is admitted to bed ${i + 1}. Occupancy is ${Math.round(count('occ') / beds.length * 100)}%.`; }
    }
    draw(); k('say').textContent = say;
  });
  draw();
});

/* ---------------------------------------------------------------- the shelf */
const tabs = $$('.shelf [role=tab]');
const open = (t, focus) => { tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); if (focus) t.focus(); };
tabs.forEach((t, i) => { t.addEventListener('click', () => open(t)); t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); open(tabs[(i + d + tabs.length) % tabs.length], true); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); open(tabs[e.key === 'Home' ? 0 : tabs.length - 1], true); } }); });

/* the dark statement lights up word by word as it crosses the screen */
const words = $$('.words span');
if (words.length && !reduced) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.style.transitionDelay = (words.indexOf(e.target) % 6) * 45 + 'ms'; e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -34% 0px' }); words.forEach((w) => io.observe(w)); }
