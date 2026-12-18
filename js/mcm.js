// The working demos on the MaxCampusManager page. Sample people, real arithmetic. The report at the bottom adds up what you did.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const demo = (n) => { const root = $(`[data-demo=${n}]`); return [root, (k) => $(`[data-k=${k}]`, root)]; };
const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const day = { classes: 12, absent: new Set(), risk: [], short: [], admitted: ['Danish Aziz'], moves: 0 };

/* ---------------------------------------------------------------- attendance */
{
  const [root, k] = demo('attendance');
  const MARK = { P: 'Present', A: 'Absent', L: 'Late', E: 'Excused', M: 'Medical' }, next = { P: 'A', A: 'L', L: 'E', E: 'M', M: 'P' };
  const s = [['Ayesha', 37], ['Bilal', 34], ['Zain', 30], ['Fatima', 35], ['Usama', 34], ['Maryam', 36], ['Noor', 32], ['Sana', 30]].map(([n, p]) => ({ n, p, held: 40, m: 'P' })); let no = 41;
  const pct = (x) => x.p / x.held * 100;
  k('list').innerHTML = s.map((x, i) => `<li><button type="button" data-i="${i}" data-m="P"><span>${x.n}</span><i></i><em>Present</em></button></li>`).join('');
  const btn = $$('[data-i]', root), dots = s.map((x, i) => { const d = document.createElement('span'); d.className = 'dot'; d.textContent = x.n; d.style.left = 8 + i / (s.length - 1) * 84 + '%'; k('plot').append(d); return d; });
  // 100% at the top, 80% just under half way, 75% at the solid line
  const y = (v, h) => (v >= 80 ? (100 - v) / 20 * .46 : v >= 75 ? .46 + (80 - v) / 5 * .22 : .68 + (75 - v) / 17 * .32) * h;
  const draw = () => {
    const h = k('plot').clientHeight; k('class').textContent = `Class ${no}`; k('go').textContent = `Submit class ${no}`;
    s.forEach((x, i) => { const v = pct(x); $('i', btn[i]).textContent = v.toFixed(1) + '%'; dots[i].style.transform = `translateY(${Math.min(h - 46, Math.max(10, y(v, h) - 13))}px)`; dots[i].dataset.z = v < 75 ? 'short' : v < 80 ? 'risk' : 'ok'; });
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) { const x = s[b.dataset.i]; x.m = next[x.m]; b.dataset.m = x.m; $('em', b).textContent = MARK[x.m]; return; }
    // late counts as attended; excused and medical are left out of the count, which is one of the rules a campus can choose
    const was = new Set(s.filter((x) => pct(x) < 75).map((x) => x.n)); no++; day.classes++;
    s.forEach((x, i) => { if (x.m === 'A') day.absent.add(x.n); if (x.m === 'P' || x.m === 'L') { x.p++; x.held++; } else if (x.m === 'A') x.held++; x.m = 'P'; btn[i].dataset.m = 'P'; $('em', btn[i]).textContent = 'Present'; });
    const f = (x) => `${x.n} (${pct(x).toFixed(1)}%)`; day.short = s.filter((x) => pct(x) < 75); day.risk = s.filter((x) => pct(x) >= 75 && pct(x) < 80); draw();
    k('say').innerHTML = day.short.length ? `<b>Shortage: ${list(day.short.map(f))}.</b> ${day.short.some((x) => !was.has(x.n)) ? 'Flagged today, while there are classes left to attend.' : 'Still flagged until attendance recovers.'}` : `Saved and submitted. ${day.risk.length ? `At risk: ${list(day.risk.map(f))}.` : 'Nobody is at risk.'}`;
    report();
  });
  day.risk = s.filter((x) => pct(x) < 80); new ResizeObserver(draw).observe(k('plot'));
}

/* ---------------------------------------------------------------- admission */
{
  const [root, k] = demo('admission'), DOCS = ['Matric certificate', 'FSc certificate', 'MDCAT result', 'CNIC or B-Form', 'Domicile', 'Photographs'];
  const NEW = [['Hira Nawaz', [0, 1, 2, 3]], ['Hamza Tariq', [0, 1, 2, 3, 5]], ['Mahnoor Ali', [0, 1, 2, 3, 4, 5]], ['Saad Iqbal', [0, 3, 4, 5]]]; let who = 0, st = 0, have = new Set(), roll = 147;
  k('docs').innerHTML = DOCS.map((d, i) => `<label><input type="checkbox" data-d="${i}"><span>${d}</span></label>`).join('');
  const box = $$('input', root), go = k('go'), say = (t) => { k('say').innerHTML = t; };
  const draw = () => {
    $$('li', k('stages')).forEach((l, i) => { l.className = i < st || st === 3 ? 'done' : i === st ? 'now' : ''; if (i === st) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    box.forEach((b, i) => { b.checked = have.has(i); b.disabled = st > 1; }); go.textContent = ['Submit for verification', 'Check the documents', 'Activate the student', 'Open the next file'][st];
  };
  const load = () => { have = new Set(NEW[who % NEW.length][1]); st = 0; k('name').textContent = NEW[who % NEW.length][0]; k('roll').textContent = 'Not issued'; draw(); };
  box.forEach((b, i) => b.addEventListener('change', () => { b.checked ? have.add(i) : have.delete(i); }));
  go.addEventListener('click', () => {
    const miss = DOCS.filter((_, i) => !have.has(i)).map((d, i) => (i && !/^(CNIC|MDCAT|FSc)/.test(d) ? d.toLowerCase() : d)), first = NEW[who % NEW.length][0].split(' ')[0];
    if (st === 0) { st = 1; say('Submitted. The campus office can now see the file and check each original.'); }
    else if (st === 1) { if (miss.length) { st = 0; say(`<b>Returned: ${list(miss)} missing.</b> Tick ${miss.length > 1 ? 'them' : 'it'} when the original${miss.length > 1 ? 's are' : ' is'} seen, then submit again.`); } else { st = 2; say('Verified. Every original has been seen, and the record shows who checked it.'); } }
    else if (st === 2) { st = 3; const n = `MBBS-26-${roll++}`; k('roll').textContent = n; day.admitted.push(NEW[who % NEW.length][0]); say(`<b>${first} is active.</b> Roll number ${n} is issued, and ${first} is on the Group B register from the next class.`); report(); }
    else { who++; load(); say(`${NEW[who % NEW.length][0]}’s file is open.`); return; }
    draw();
  });
  load();
}

/* ---------------------------------------------------------------- parallel groups */
{
  const [root, k] = demo('groups'), SUB = [['Anatomy', 'Dr Saeed', 'the dissection hall'], ['Physiology', 'Dr Amna', 'Lab 2'], ['Biochemistry', 'Dr Farooq', 'Lab 3']], G = ['A', 'B', 'C'];
  let week = 0, at = [0, 1, 2], clash = null;
  k('weeks').innerHTML = [1, 2, 3].map((w, i) => `<button type="button" role="radio" data-w="${i}" aria-checked="${!i}"${i ? ' tabindex="-1"' : ''}>Week ${w}</button>`).join('');
  k('lanes').innerHTML = G.map((g, i) => `<section class="lane" data-g="${i}"><h4>Group ${g}</h4><p data-who></p><div role="radiogroup" aria-label="Subject for Group ${g}">${SUB.map((x, j) => `<button type="button" role="radio" data-s="${j}">${x[0]}</button>`).join('')}</div></section>`).join('');
  const lanes = $$('.lane', root), say = (t) => { k('say').innerHTML = t; };
  const draw = () => {
    lanes.forEach((l, i) => { l.dataset.sub = at[i]; l.classList.toggle('bad', !!clash && clash.includes(i)); $('[data-who]', l).textContent = `${SUB[at[i]][1]}, ${SUB[at[i]][2]}`; $$('button', l).forEach((b, j) => { b.setAttribute('aria-checked', j === at[i]); b.tabIndex = j === at[i] ? 0 : -1; }); });
    $$('[data-w]', root).forEach((b, i) => { b.setAttribute('aria-checked', i === week); b.tabIndex = i === week ? 0 : -1; }); k('swap').hidden = !clash;
  };
  const turn = (w) => { week = w; at = [0, 1, 2].map((i) => (i + w) % 3); clash = null; say(w ? `Week ${w + 1}. Every group has moved on one subject, with the same teachers and rooms.` : 'Week 1. Give Group A a different subject.'); draw(); };
  const pick = (i, j) => { if (j === at[i]) return; const o = at.indexOf(j); clash = [i, o]; say(`<b>Clash at 9:00.</b> ${SUB[j][1]} is already with Group ${G[o]} in ${SUB[j][2]}.`); draw(); };
  root.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.w) turn(+b.dataset.w); else if (b.dataset.s) pick(+b.closest('.lane').dataset.g, +b.dataset.s); });
  k('swap').addEventListener('click', () => { const [i, o] = clash; [at[i], at[o]] = [at[o], at[i]]; clash = null; day.moves++; say(`Swapped. Group ${G[i]} has ${SUB[at[i]][0]} and Group ${G[o]} has ${SUB[at[o]][0]}. Both registers follow.`); draw(); $$('button', lanes[i])[at[i]].focus(); report(); });
  $$('[role=radiogroup]', root).forEach((g) => { const bs = $$('button', g); bs.forEach((b, i) => b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; n.focus(); n.click(); } })); });
  draw();
}

/* ---------------------------------------------------------------- the report */
function report() {
  const [, k] = demo('report'), p = (x) => `${x.n} ${(x.p / x.held * 100).toFixed(1)}%`, none = '<i>None</i>';
  const rows = [['Classes marked', day.classes || none], ['Absent today', list([...day.absent]) || none], ['Shortage, below 75%', list(day.short.map(p)) || none], ['At risk, 75 to 80%', list(day.risk.map(p)) || none], ['Students admitted', list(day.admitted) || none], ['Group changes', day.moves || none]];
  k('rows').innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  k('note').textContent = 'Starts from a sample morning, then counts what you did on this page.';
}
report();
