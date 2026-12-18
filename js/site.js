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

/* ---------------------------------------------------------------- the request: which core app, which modules */
const NAME = { campus: ['mCm', 'MaxCampusManager', '#4cc3ff', '#05052a'], hospital: ['mHm', 'MaxHospitalManager', '#d42a3c', '#fff'], mvm: ['mVm', 'MaxVehicleManager', '#62e3b1', '#05052a', 'transport'], mwm: ['mWm', 'MaxWorkManager', '#2e63e6', '#fff', 'maintenance'], mrm: ['mRm', 'MaxResidenceManager', '#ff6b45', '#05052a', 'hostels'] };
const MODS = ['mvm', 'mwm', 'mrm'], form = $('[data-form]'), fixed = $('[data-core]')?.dataset.core;
// arrow keys move inside any group of radio buttons or tabs
const keys = (list, pick) => list.forEach((b, i) => b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = d ? (i + d + list.length) % list.length : e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : -1; if (n >= 0) { e.preventDefault(); pick(list[n]); list[n].focus(); } }));
if (form) {
  const req = { core: fixed || 'campus', mvm: false, mwm: false, mrm: false }; let world = null, touched = false;
  const cores = () => (req.core === 'both' ? ['campus', 'hospital'] : [req.core]), added = () => MODS.filter((m) => req[m]);
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const message = () => `Hi xuMax, I would like a demo of ${list(cores().map((k) => NAME[k][1]))}` + (added().length ? `, with ${list(added().map((m) => `${NAME[m][1]} (${NAME[m][4]})`))} as ${added().length > 1 ? 'modules' : 'a module'}` : '') + '.';
  const render = () => {
    $$('[data-mod]').forEach((b) => b.setAttribute('aria-pressed', req[b.dataset.mod]));
    $$('[data-want]').forEach((b) => { const on = b.dataset.want === req.core; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    $$('[data-demo-link]').forEach((a) => { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(message())}`; });
    $('[data-chips]').innerHTML = [...cores(), ...added()].map((k) => `<span class="chip" style="--c:${NAME[k][2]};--on:${NAME[k][3]}">${NAME[k][1]}</span>`).join('');
  };
  const set = (k, v) => { req[k] = v; render(); if (world && k !== 'core') world.set(k, v); };
  const toggle = (m) => { touched = true; set(m, !req[m]); };
  $$('[data-mod]').forEach((b) => b.addEventListener('click', () => toggle(b.dataset.mod)));
  const wants = $$('[data-want]'); wants.forEach((b) => b.addEventListener('click', () => set('core', b.dataset.want))); keys(wants, (b) => set('core', b.dataset.want));
  render();

  // the form writes the WhatsApp message; nothing leaves the page until the visitor sends it there
  const err = $('.err', form), where = () => ({ campus: 'your college or university', hospital: 'your hospital', both: 'your college or hospital' }[fixed || 'both']);
  const body = () => { const f = new FormData(form), v = (k) => (f.get(k) || '').trim(); return message() + (v('name') ? `\n\nName: ${v('name')}` : '') + (v('org') ? `\nInstitution: ${v('org')}` : '') + (v('msg') ? `\n\n${v('msg')}` : ''); };
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const bad = $$('[required]', form).filter((i) => { const b = !i.value.trim(); i.setAttribute('aria-invalid', b); return b; });
    err.hidden = !bad.length; if (bad.length) { err.textContent = bad.length > 1 ? `Add your name and ${where()}, so we know who is asking.` : bad[0].name === 'name' ? 'Add your name, so we know who is asking.' : `Add the name of ${where()}.`; bad[0].focus(); return; }
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(body())}`, '_blank', 'noopener');
  });
  form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
  $('[data-mail]').addEventListener('click', (e) => { e.currentTarget.href = `mailto:${MAIL}?subject=${encodeURIComponent('Demo request: ' + [...cores(), ...added()].map((k) => NAME[k][0]).join(' + '))}&body=${encodeURIComponent(body())}`; });

  // the 3D model replaces the still picture once it is ready
  if ($('#world')) {
    const pinBox = $('.pins'), pins = {};
    for (const m of MODS) { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'pin'; b.textContent = '+'; b.style.cssText = `--c:${NAME[m][2]};--on:${NAME[m][3]}`; b.addEventListener('click', () => toggle(m)); pinBox.append(b); pins[m] = b; }
    const start = async () => {
      try {
        const probe = document.createElement('canvas'); if (!probe.getContext('webgl2')) return;
        const [{ createWorld }] = await Promise.all([import('./world.js'), document.fonts.load('600 40px Fredoka').catch(() => {})]);
        world = await createWorld($('#world'), { core: fixed, reduced, onPins: (o) => { for (const m in o) { const [x, y, off] = o[m]; pins[m].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; pins[m].classList.toggle('off', !!off); } } });
        for (const m of MODS) if (req[m]) world.set(m, true);
        document.documentElement.classList.add('w3d'); window.__world = world;
        // show what the sockets are for: MaxBot plugs one module in and lifts it out again. The visitor’s own request is not touched
        if (!reduced) setTimeout(() => { if (touched || scrollY > innerHeight * .6) return; world.set('mvm', true); setTimeout(() => world.set('mvm', req.mvm), 5200); }, 1700);
      } catch (e) { console.warn('3D model not available, keeping the picture.', e); }
    };
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  }
}

/* ---------------------------------------------------------------- MaxBot on the page, and the two halves of the homepage */
const bots = $$('[data-bot]');
if (bots.length) import('./bot.js').then(async ({ mountBot }) => {
  for (const c of bots) {
    const bot = await mountBot(c, { reduced }).catch(() => null), duo = c.closest('[data-duo]'); if (!bot || !duo) continue; duo.classList.add('live'); window.__bot = bot;
    if (!reduced) { bot.set({ wave: 1, mood: 'happy' }); setTimeout(() => bot.set({ wave: 0, mood: 'calm' }), 2600); }
    $$('[data-side]', duo).forEach((h) => { const on = () => { duo.dataset.on = h.dataset.side; bot.set({ look: [+h.dataset.side, .35], tilt: h.dataset.side * .035, mood: 'happy', hold: true }); }, off = () => { delete duo.dataset.on; bot.set({ look: [0, 0], tilt: 0, mood: 'calm', hold: false }); }; h.addEventListener('pointerenter', on); h.addEventListener('pointerleave', off); h.addEventListener('focusin', on); h.addEventListener('focusout', off); });
  }
});

/* ---------------------------------------------------------------- tabs: the shelf and the campus switcher */
$$('[role=tablist]').forEach((box) => {
  const tabs = $$('[role=tab]', box), open = (t) => tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((t) => t.addEventListener('click', () => open(t))); keys(tabs, open);
});
