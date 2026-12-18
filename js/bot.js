// MaxBot. He is never modelled or redrawn: every part is cut out of the owner's character sheet (.build/cut-maxbot.js)
// and only moved here. Numbers are the sheet's own pixels. At rest he matches the sheet exactly.
const L = {"front":{"body":[0,0,467,520,303.42,705.17,442.28,492.47],"head":[0,524,744,446,171.78,285.62,704.61,422.39],"armL":[748,524,110,323,238.08,790.41,104.18,305.9],"armR":[862,524,113,323,703.08,790.41,107.02,305.9],"wave":[0,974,312,200,105.74,747.01,275.41,176.55],"ant":[316,974,243,170,410.44,126.52,230.14,161],"eyeR":[563,974,100,96,576.18,439.05,94.71,90.92],"eyeL":[667,974,98,95,376.35,439.99,92.81,89.97],"mouth":[769,974,127,62,458.74,530.91,120.28,58.72],"cheekR":[900,974,76,49,629.21,525.23,71.98,46.41],"cheekL":[980,974,62,48,342.25,529.02,58.72,45.46]},"quarter":{"body":[0,0,532,521,1054.71,704.22,503.84,493.42],"head":[0,525,659,445,979.89,284.68,624.11,421.44],"ant":[663,525,128,169,1232.75,125.57,121.22,160.05],"eyeL":[795,525,79,98,1267.79,438.1,74.82,92.81],"eyeR":[878,525,76,96,1432.58,439.99,71.98,90.92],"mouth":[958,525,108,65,1337.88,530.91,102.28,61.56],"cheekR":[1070,525,57,50,1475.2,526.18,53.98,47.35],"cheekL":[0,974,59,48,1231.81,528.07,55.88,45.46]},"back":{"body":[0,0,608,520,1765.76,705.17,575.81,492.47],"head":[0,524,742,447,1702.31,284.68,702.72,423.34],"ant":[746,524,105,167,2004.42,127.46,99.44,158.16]}};
const base = new URL('../img/bot/', import.meta.url), cache = {};
export const loadView = (v) => cache[v] || (cache[v] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + v + '.webp'; }));
const CX = { front: 524, quarter: 1318, back: 2053 }, NECK = { front: [524, 716], quarter: [1305, 712], back: [2053, 716] }, SPRING = { front: [523, 288], quarter: [1305, 287], back: [2053, 287] };
const JETS = { front: [[434, 1194], [614, 1194]], quarter: [[1238, 1194], [1390, 1183]], back: [[1965, 1194], [2142, 1194]] }, BALL = { L: [345, 782], R: [701, 782] };
const sin = Math.sin;
function flame(g, x, y, k) {
  g.save(); g.translate(x, y);
  for (const [w, h, a] of [[34, 96, [[0, 'rgba(255,154,120,.5)'], [.5, 'rgba(255,154,120,.2)'], [1, 'rgba(255,107,69,0)']]], [26, 70, [[0, 'rgba(255,210,120,.85)'], [.45, 'rgba(255,176,104,.6)'], [1, 'rgba(255,107,69,0)']]], [17, 44, [[0, '#fff8dc'], [.5, 'rgba(255,232,150,.9)'], [1, 'rgba(255,197,61,0)']]]]) {
    const H = h * k, q = g.createLinearGradient(0, 0, 0, H); a.forEach(([s, c]) => q.addColorStop(s, c)); g.fillStyle = q;
    g.beginPath(); g.moveTo(-w * .8, 0); g.bezierCurveTo(-w * 1.05, H * .34, -w * .42, H * .66, 0, H); g.bezierCurveTo(w * .42, H * .66, w * 1.05, H * .34, w * .8, 0); g.closePath(); g.fill();
  }
  g.restore();
}
/* Draw him with the middle of his boots at 0,0; one unit is one pixel of the sheet (he is 1075 tall, jets hang below).
   s: view, look [x,y] -1..1, blink 0..1, mood 'calm'|'happy'|'wow', tilt, ant, armL, armR (radians), wave 0..1, jet */
export function drawBot(g, img, s) {
  const v = s.view || 'front', P = L[v], part = (n, dx = 0, dy = 0) => { const p = P[n]; if (p) g.drawImage(img, p[0], p[1], p[2], p[3], p[4] + dx, p[5] + dy, p[6], p[7]); };
  const spin = ([x, y], a, f) => { g.save(); g.translate(x, y); g.rotate(a || 0); g.translate(-x, -y); f(); g.restore(); };
  g.save(); g.translate(-CX[v], -1197);
  if (s.jet !== 0) JETS[v].forEach(([x, y], i) => flame(g, x, y, (s.jet || 1) * (i ? .97 : 1)));
  if (v === 'front') { const up = s.wave > .5; if (!up) spin(BALL.L, s.armL, () => part('armL')); spin(BALL.R, s.armR, () => part('armR')); if (up) spin(BALL.L, s.hand || 0, () => part('wave')); }
  part('body');
  spin(NECK[v], s.tilt, () => {
    spin(SPRING[v], s.ant, () => part('ant')); part('head');
    if (v === 'back') return; const [lx, ly] = s.look || [0, 0], X = lx * 13, Y = ly * 11, mood = s.mood || 'calm';
    g.globalCompositeOperation = 'lighter'; part('cheekL'); part('cheekR'); part('mouth', X * .25, Y * .25);
    for (const n of ['eyeL', 'eyeR']) {
      const p = P[n], cx = p[4] + p[6] / 2, cy = p[5] + p[7] / 2, b = mood === 'wow' ? 1.12 : Math.max(.07, 1 - (s.blink || 0));
      if (mood === 'happy') { arcEye(g, img, p, cx, cy, v); continue; }
      g.save(); g.translate(cx + X, cy + Y); g.scale(mood === 'wow' ? 1.1 : 1, b); g.drawImage(img, p[0], p[1], p[2], p[3], -p[6] / 2, -p[7] / 2, p[6], p[7]); g.restore();
    }
    g.globalCompositeOperation = 'source-over';
  });
  g.restore();
}
// the ^ ^ eyes from his own happy render: peach pixels on the same LED grid
const arcs = new Map();
function arcEye(g, img, p, cx, cy, v) {
  let c = arcs.get(v); const w = v === 'quarter' ? 84 : 104, h = 74;
  if (!c) {
    const k = 4; c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const q = c.getContext('2d'), cell = 6; q.fillStyle = '#ffb668';
    for (let y = 0; y < c.height; y += cell) for (let x = 0; x < c.width; x += cell) { const X = (x + cell / 2 - c.width / 2) / k, Y = (y + cell / 2) / k, r = Math.hypot(X / (w * .385), (Y - 56) / 40), th = 12.5 / 40; if (Math.abs(r - 1) < th && Y < 58) q.fillRect(x, y, 5.2, 5.2); }
    arcs.set(v, c);
  }
  g.save(); g.shadowColor = 'rgba(255,107,69,.9)'; g.shadowBlur = 10; g.drawImage(c, cx - w / 2, cy - h / 2 - 4, w, h); g.restore();
}
/* his idle life: hover, breathe, blink, look. Returns the state for a moment in time. */
export function idle(t, o = {}) {
  const b = (t + (o.seed || 0)) % 4.3, w = o.wave || 0;
  return { view: o.view, mood: o.mood, look: o.look, jet: .92 + sin(t * 31) * .07 + sin(t * 47) * .05, tilt: sin(t * .9) * .018 + (o.tilt || 0), ant: sin(t * 2.6) * .07 + (o.sway || 0), armL: sin(t * 1.5) * .035, armR: -sin(t * 1.5 + .4) * .035, wave: w, hand: w ? sin(t * 8.5) * .13 : 0, blink: b < .07 ? b / .07 : b < .16 ? 1 - (b - .07) / .09 : 0 };
}
/* Put him on the page: <canvas data-bot="front">. He hovers, blinks and follows the pointer with his eyes. */
export async function mountBot(c, { reduced = false } = {}) {
  const view = c.dataset.bot || 'front', img = await loadView(view), g = c.getContext('2d'), st = { wave: 0, mood: 'calm', look: [0, 0] }; let want = [0, 0], vis = false, raf = 0, T = 0, last = 0, W = 0, H = 0;
  const size = () => { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = c.width = Math.round(c.clientWidth * d) || 1; H = c.height = Math.round(c.clientHeight * d) || 1; paint(); };
  const paint = () => { const k = H / 1230; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, W / 2, (1230 - 118 + (reduced ? 0 : sin(T * 1.7) * 9)) * k); drawBot(g, img, reduced ? { view, mood: st.mood, wave: st.wave } : idle(T, { view, ...st })); };
  const tick = (now) => { raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; const k = 1 - Math.exp(-9 * dt); st.look = [st.look[0] + (want[0] - st.look[0]) * k, st.look[1] + (want[1] - st.look[1]) * k]; paint(); run(); };
  const run = () => { if (!raf && vis && !document.hidden && !reduced) raf = requestAnimationFrame(tick); };
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { if (!vis || st.hold) return; const r = c.getBoundingClientRect(), cl = (n) => Math.max(-1, Math.min(1, n)); want = [cl((e.clientX - r.left - r.width / 2) / 420), cl((e.clientY - r.top - r.height * .35) / 360)]; }, { passive: true });
  new ResizeObserver(size).observe(c); new IntersectionObserver(([e]) => { vis = e.isIntersecting; last = performance.now(); run(); }).observe(c);
  document.addEventListener('visibilitychange', () => { last = performance.now(); run(); }); size(); c.classList.add('on');
  return { set(o) { if (o.look) { want = o.look; } Object.assign(st, { ...o, look: st.look }); if (reduced) paint(); else run(); } };
}
