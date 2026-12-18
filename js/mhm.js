// The working demos on the MaxHospitalManager page. They share one sample hospital: a patient admitted from the OPD waits for a bed,
// a theatre case uses up the store, and the report at the bottom adds it all up.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const demo = (n) => { const root = $(`[data-demo=${n}]`); return [root, (k) => $(`[data-k=${k}]`, root)]; };
const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const radios = (root, pick) => $$('[role=radiogroup]', root).forEach((g) => { const bs = $$('[role=radio]', g); bs.forEach((b, i) => b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; n.focus(); n.click(); } })); });
const check = (bs, i) => bs.forEach((b, j) => { b.setAttribute('aria-checked', i === j); b.tabIndex = i === j ? 0 : -1; });
const day = { opd: 46, admitted: 7, discharged: 5, cases: 3 }, WARD = ['Medical', 'Surgical', 'Gynaecology'], waiting = [];
const NAMES = ['Khalid', 'Shazia', 'Tariq', 'Nasreen', 'Imran', 'Farzana', 'Yousaf', 'Rukhsana', 'Asif', 'Samina', 'Waqas', 'Bushra', 'Naveed', 'Zubaida']; let nm = 0; const fresh = () => NAMES[nm++ % NAMES.length];
let drawWard, drawStore;

/* ---------------------------------------------------------------- reception and the OPD */
{
  const [root, k] = demo('opd'), R = [{ n: 'Medicine', r: 'Room 4', c: 'M', no: 13, now: ['Rashid', 'M11'], q: [['Parveen', 'M12'], ['Adnan', 'M13']] }, { n: 'Surgery', r: 'Room 7', c: 'S', no: 6, now: ['Saima', 'S5'], q: [['Nadeem', 'S6']] }, { n: 'Gynaecology', r: 'Room 9', c: 'G', no: 9, now: ['Uzma', 'G8'], q: [['Kiran', 'G9']] }]; let sel = 0, next = fresh();
  k('pick').innerHTML = R.map((x, i) => `<button type="button" role="radio" data-r="${i}"><b>${x.n}</b><small>${x.r}</small></button>`).join('');
  k('rooms').innerHTML = R.map((x, i) => `<section class="room" data-i="${i}"><h3>${x.n}<small>${x.r}</small></h3><div class="now"></div><ol></ol><div class="room-b"><button type="button" class="btn sm dark" data-a="next">Call next</button><button type="button" class="btn sm ghost" data-a="admit">Admit</button></div></section>`).join('');
  const say = (t) => { k('say').textContent = t; }, rooms = $$('.room', root), pick = $$('[data-r]', root);
  const draw = () => {
    check(pick, sel); k('next').textContent = next;
    rooms.forEach((el, i) => { const x = R[i]; $('.now', el).innerHTML = x.now ? `<span>With the doctor</span><b>${x.now[1]}</b>${x.now[0]}` : '<span>With the doctor</span><b class="empty">Empty</b>Call the next token'; $('ol', el).innerHTML = x.q.length ? x.q.slice(0, 4).map(([n, t]) => `<li><b>${t}</b>${n}</li>`).join('') : '<li class="none">Nobody waiting</li>'; $('[data-a=next]', el).disabled = !x.q.length && !x.now; $('[data-a=next]', el).textContent = x.q.length ? 'Call next' : 'Finish'; $('[data-a=admit]', el).disabled = !x.now; });
  };
  pick.forEach((b, i) => b.addEventListener('click', () => { sel = i; draw(); }));
  k('give').addEventListener('click', () => { const x = R[sel], t = x.c + ++x.no; x.q.push([next, t]); day.opd++; const ahead = x.q.length - 1; say(`${next} has token ${t} for ${x.r}. ${ahead ? `${ahead} ahead in the queue.` : 'Next in line.'}`); next = fresh(); draw(); report(); });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return; const i = +b.closest('.room').dataset.i, x = R[i], was = x.now;
    if (b.dataset.a === 'admit') { waiting.push({ n: was[0], w: i }); say(`${was[0]} needs a bed in the ${WARD[i]} ward. The ward already knows, see below.`); }
    x.now = x.q.shift() || null; if (b.dataset.a === 'next') say(x.now ? `Token ${x.now[1]}: ${x.now[0]}, please go to ${x.r}.` : `${x.r} is empty. Give someone a token.`);
    draw(); drawWard(); report(); if (b.disabled) rooms[i].querySelector('button:not(:disabled)')?.focus();
  });
  radios(root); draw();
}

/* ---------------------------------------------------------------- the wards */
const beds = [['Akbar', '', 'Zahida', '~', 'Ghulam', 'Salma', '', 'Riaz'], ['Javed', 'Rehana', '', 'Bashir', '~', 'Iqra', 'Munir', ''], ['Sadia', '', 'Mehwish', 'Anam', '~', '', 'Hafsa', 'Rabia']].map((w) => w.map((p) => ({ s: p === '~' ? 'cln' : p ? 'occ' : 'free', p: p === '~' ? '' : p })));
const total = (s) => beds.flat().filter((b) => b.s === s).length;
{
  const [root, k] = demo('ward'); let w = 0;
  k('wards').innerHTML = WARD.map((n, i) => `<button type="button" role="radio" data-w="${i}">${n}</button>`).join('');
  k('beds').innerHTML = beds[0].map((_, i) => `<button type="button" class="bed" data-i="${i}"><span><b>Bed ${i + 1}</b><span></span></span></button>`).join('');
  const el = $$('.bed', root), tabs = $$('[data-w]', root), say = (t) => { k('say').innerHTML = t; }, queue = () => waiting.filter((x) => x.w === w);
  const status = () => { const q = queue(); return q.length ? `<b>${list(q.map((x) => x.n))}</b> ${q.length > 1 ? 'are' : 'is'} waiting for a bed in the ${WARD[w]} ward.` : `Nobody is waiting for the ${WARD[w]} ward. Tap a bed, or admit someone from the front desk.`; };
  drawWard = (keep) => {
    check(tabs, w); tabs.forEach((t, i) => { const n = waiting.filter((x) => x.w === i).length; t.innerHTML = WARD[i] + (n ? ` <em>${n}</em><span class="sr"> waiting</span>` : ''); });
    beds[w].forEach((b, i) => { el[i].dataset.s = b.s; $('span span', el[i]).textContent = b.s === 'occ' ? b.p : b.s === 'cln' ? 'Being cleaned' : 'Free'; });
    for (const s of ['occ', 'free', 'cln']) k(s).textContent = beds[w].filter((b) => b.s === s).length;
    k('admit').textContent = queue().length ? `Give ${queue()[0].n} a bed` : 'Admit from the front desk'; if (!keep) say(status());
  };
  const put = (i) => { const q = queue()[0], n = q ? q.n : fresh(); if (q) waiting.splice(waiting.indexOf(q), 1); beds[w][i] = { s: 'occ', p: n }; day.admitted++; say(`${n} is admitted to bed ${i + 1}. The record from the front desk is already open on the ward.`); };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.w) { w = +b.dataset.w; drawWard(); return; }
    if (b.dataset.i) {
      const i = +b.dataset.i, x = beds[w][i];
      if (x.s === 'occ') { say(`${x.p} is discharged. Housekeeping has been told to clean bed ${i + 1}.`); beds[w][i] = { s: 'cln', p: '' }; day.discharged++; }
      else if (x.s === 'cln') { x.s = 'free'; say(`Bed ${i + 1} is clean. Reception can see it is free.`); } else put(i);
    } else {
      const i = beds[w].findIndex((x) => x.s === 'free');
      if (i < 0) { const c = beds[w].findIndex((x) => x.s === 'cln'); say(c < 0 ? 'The ward is full. Discharge a patient first.' : `No free bed. Bed ${c + 1} is waiting to be cleaned, so tap it when it is done.`); } else put(i);
    }
    drawWard(true); report();
  });
  radios(root); drawWard();
}

/* ---------------------------------------------------------------- theatre and store */
const store = [['Suture packs', 22, 12, 40], ['Surgical gloves', 64, 30, 120], ['Gauze packs', 38, 20, 80], ['IV fluid bags', 16, 10, 40], ['Spinal needles', 6, 4, 20]].map(([n, v, low, max]) => ({ n, v, low, max }));
{
  const [root, k] = demo('theatre'), OPS = [['Appendix', 1, [3, 8, 5, 2, 0]], ['C section', 1, [4, 10, 8, 3, 1]], ['Hernia repair', 2, [3, 8, 4, 2, 1]]], H0 = 8, HN = 8; let op = 2;
  const cases = [{ t: 0, h: 8, n: 2, p: 'Gall bladder' }, { t: 0, h: 12, n: 1, p: 'Appendix' }, { t: 1, h: 10, n: 2, p: 'Fracture' }], hr = (h) => `${h > 12 ? h - 12 : h}:00`;
  k('ops').innerHTML = OPS.map(([n, h], i) => `<button type="button" role="radio" data-o="${i}">${n}<small>${h} hour${h > 1 ? 's' : ''}</small></button>`).join('');
  const ops = $$('[data-o]', root), say = (t) => { k('say').innerHTML = t; };
  const draw = () => {
    check(ops, op);
    k('tl').innerHTML = `<div class="hrs" aria-hidden="true"><span></span>${Array.from({ length: HN }, (_, i) => `<span>${hr(H0 + i)}</span>`).join('')}</div>` + [0, 1].map((t) => `<div class="row"><b>OT ${t + 1}</b>${Array.from({ length: HN }, (_, i) => `<button type="button" class="slot" style="--c:${i + 2}" data-t="${t}" data-h="${H0 + i}" aria-label="Theatre ${t + 1}, ${hr(H0 + i)}"${cases.some((c) => c.t === t && H0 + i >= c.h && H0 + i < c.h + c.n) ? ' hidden' : ''}></button>`).join('')}${cases.filter((c) => c.t === t).map((c) => `<span class="case${c.me ? ' me' : ''}" style="--c:${c.h - H0 + 2};--n:${c.n}">${c.p}</span>`).join('')}</div>`).join('');
  };
  drawStore = () => { k('stock').innerHTML = store.map((x, i) => `<li class="${x.v <= x.low ? 'low' : ''}"><span>${x.n}</span><b>${x.v}</b><i style="--v:${Math.max(0, Math.min(1, x.v / x.max))};--l:${x.low / x.max}"></i>${x.v <= x.low ? `<button type="button" data-s="${i}">Receive ${x.max - x.v}</button>` : ''}</li>`).join(''); };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) { op = +b.dataset.o; draw(); ops[op].focus(); say(`${OPS[op][0]} takes ${OPS[op][1] > 1 ? 'two hours' : 'one hour'}. Tap a free hour.`); return; }
    if (b.dataset.s) { const x = store[b.dataset.s]; say(`${x.max - x.v} ${x.n.toLowerCase()} received and counted.`); x.v = x.max; drawStore(); report(); return; }
    const t = +b.dataset.t, h = +b.dataset.h, [n, len, use] = OPS[op], hit = cases.find((c) => c.t === t && h < c.h + c.n && h + len > c.h);
    if (hit) { say(`<b>Not enough time.</b> OT ${t + 1} has the ${hit.p.toLowerCase()} case at ${hr(hit.h)}, and this one needs ${len} hours.`); return; }
    if (h + len > H0 + HN) { say(`<b>Too late in the day.</b> A ${n.toLowerCase()} would run past ${hr(H0 + HN)}.`); return; }
    const short = store.filter((x, i) => x.v < use[i]); if (short.length) { say(`<b>Not enough ${list(short.map((x) => x.n.toLowerCase()))}.</b> Receive stock first.`); return; }
    cases.push({ t, h, n: len, p: n, me: true }); day.cases++; const before = new Set(store.filter((x) => x.v <= x.low)); store.forEach((x, i) => { x.v -= use[i]; }); const low = store.filter((x) => x.v <= x.low && !before.has(x));
    say(`${n} is booked in OT ${t + 1} at ${hr(h)}. ${low.length ? `<b>${list(low.map((x) => x.n))} ${low.length > 1 ? 'are' : 'is'} now low.</b>` : 'The store has set its supplies aside.'}`); draw(); drawStore(); report();
  });
  radios(root); draw(); drawStore();
}

/* ---------------------------------------------------------------- the report */
function report() {
  const [, k] = demo('report'), occ = total('occ'), n = beds.flat().length, low = store.filter((x) => x.v <= x.low).map((x) => x.n);
  k('rows').innerHTML = [['OPD patients', day.opd], ['Admitted', day.admitted], ['Discharged', day.discharged], ['Beds occupied', `${occ} of ${n}, ${Math.round(occ / n * 100)}%`], ['Waiting for a bed', list(waiting.map((x) => x.n)) || '<i>Nobody</i>'], ['Theatre cases', day.cases], ['Low stock', list(low) || '<i>Nothing</i>']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  k('note').textContent = 'Starts from a sample morning, then counts what you did on this page.';
}
report();
