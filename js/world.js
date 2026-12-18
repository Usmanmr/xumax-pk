// The hero model of each core app: its building on a board (campus by day, hospital at night) and three sockets MaxBot plugs modules into.
import { RoomEnvironment } from './RoomEnvironment.js';
import { THREE, TAU, std, phys, V0, add, grp, box, cyl, sph, cap, tor, canvasTex, rr, M } from './kit.js';
import { loadView, drawBot, idle } from './bot.js';

let NIGHT = false;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const outCubic = (k) => 1 - Math.pow(1 - k, 3), inOut = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const outBack = (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
const damp = (l, dt) => 1 - Math.exp(-l * dt);

const C = { mcm: 0x4cc3ff, mhm: 0xd42a3c, mvm: 0x62e3b1, mwm: 0x2e63e6, mrm: 0xff6b45 };
const W = {
  white: std({ color: 0xfbfaff, roughness: .7 }), stone: std({ color: 0xe4e0fb, roughness: .8 }), navy: phys({ color: 0x1a1763, roughness: .4, clearcoat: .5 }),
  board: phys({ color: 0x0b0a44, roughness: .35, clearcoat: .8 }), lawn: std({ color: 0x5fd6a4, roughness: .9 }), lawnD: std({ color: 0x3dbd88, roughness: .9 }),
  path: std({ color: 0xf1eeff, roughness: .9 }), road: std({ color: 0x35327a, roughness: .9 }), line: std({ color: 0xf5f4ff, roughness: .8 }),
  glass: phys({ color: 0x6fa8ff, roughness: .15, clearcoat: 1 }), trunk: std({ color: 0x9a6a48, roughness: .9 }), rimL: phys({ color: 0x6340ff, roughness: .35, clearcoat: .8 }),
};
const col = (c, o = {}) => phys({ color: c, roughness: .42, clearcoat: .6, ...o });

/* ---------------------------------------------------------------- little parts */
function tree(g, x, z, s = 1) { const t = grp(g, x, 0, z); t.scale.setScalar(s); add(t, cyl(.035, .045, .22, 10), W.trunk, { y: .11 }); add(t, sph(.19, 18, 12), W.lawnD, { y: .36, sy: 1.15 }); add(t, sph(.12, 14, 10), W.lawn, { x: .1, y: .48, z: .05 }); return t; }
function pawn(g, c, s = 1) { const p = grp(g); p.scale.setScalar(s); add(p, cap(.052, .1, 12), col(c), { y: .1 }); add(p, sph(.05, 14, 10), std({ color: 0xe9b48f, roughness: .7 }), { y: .25 }); return p; }
function facade(w, h, cols, rows, o = {}) {
  const lit = []; for (let i = 0; i < cols * rows; i++) lit.push(o.lit ? (i * 7 + 3) % 5 < 2 : false);
  const t = canvasTex(Math.round(w * 200), Math.round(h * 200), (g, W0, H0) => {
    g.fillStyle = o.wall || '#fbfaff'; g.fillRect(0, 0, W0, H0);
    const cw = W0 / cols, ch = H0 / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      g.fillStyle = lit[r * cols + c] ? '#ffc53d' : (o.glass || '#5b57c9'); rr(g, c * cw + cw * .2, r * ch + ch * .22, cw * .6, ch * .56, 5); g.fill();
      if (!lit[r * cols + c]) { g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(c * cw + cw * .2, r * ch + ch * .62); g.lineTo(c * cw + cw * .55, r * ch + ch * .22); g.lineTo(c * cw + cw * .72, r * ch + ch * .22); g.lineTo(c * cw + cw * .2, r * ch + ch * .78); g.fill(); }
    }
    if (o.band) { g.fillStyle = o.band; g.fillRect(0, H0 - 10, W0, 10); }
  });
  if (o.lit) t.userData.em = canvasTex(Math.round(w * 200), Math.round(h * 200), (g, W0, H0) => { g.fillStyle = '#000'; g.fillRect(0, 0, W0, H0); const cw = W0 / cols, ch = H0 / rows; lit.forEach((on, i) => { if (on) { g.fillStyle = '#ffc53d'; rr(g, i % cols * cw + cw * .2, (i / cols | 0) * ch + ch * .22, cw * .6, ch * .56, 5); g.fill(); } }); });
  t.userData.flip = () => { const i = Math.random() * lit.length | 0; lit[i] = !lit[i]; t.userData.draw(t.userData.g, t.image.width, t.image.height); t.needsUpdate = true; const e = t.userData.em; if (e) { e.userData.draw(e.userData.g, e.image.width, e.image.height); e.needsUpdate = true; } };
  return t;
}
function block(g, w, h, d, tex, o = {}) { // a building block with window textures on its four sides
  const side = std({ map: tex, roughness: .6, ...(NIGHT && tex.userData.em ? { emissive: 0xffffff, emissiveMap: tex.userData.em, emissiveIntensity: .95 } : {}) }), cap0 = o.top || W.stone;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, cap0, cap0, side, side]);
  m.position.set(o.x || 0, (o.y || 0) + h / 2, o.z || 0); m.castShadow = m.receiveShadow = true; g.add(m);
  add(g, box(w + .08, .07, d + .08, .02), o.roof || W.white, { x: o.x || 0, y: (o.y || 0) + h + .02, z: o.z || 0 });
  return m;
}
function label(txt, bg, fg, w = .9, h = .3) {
  const t = canvasTex(Math.round(w * 340), Math.round(h * 340), (g, W0, H0) => { g.fillStyle = bg; rr(g, 0, 0, W0, H0, H0 * .24); g.fill(); g.fillStyle = fg; g.font = `600 ${H0 * .62}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W0 / 2, H0 * .54); });
  return new THREE.MeshBasicMaterial({ map: t, transparent: true });
}

/* ---------------------------------------------------------------- tiles (3.5 x 3.5, top at y 0) */
const T = 3.5;
function tileBase(color, top) {
  const g = new THREE.Group();
  add(g, box(T, .34, T, .16, 4), col(color), { y: -.17 });
  add(g, box(T - .22, .06, T - .22, .03), top, { y: .0 });
  for (const x of [-.16, .16]) add(g, cyl(.05, .05, .16, 16), M.gold, { x, y: -.4 });
  g.userData.tick = [];
  const c = grp(g, 0, .03, 0); g.userData.c = c; return g;
}
function campus() {
  const g = tileBase(C.mcm, W.lawn), c = g.userData.c;
  add(c, box(.62, .02, 1.75, .005), W.path, { x: .15, y: .01, z: .85, cast: false }); add(c, box(3.1, .02, .4, .005), W.path, { y: .012, z: .55, cast: false });
  const tw = facade(1.1, .95, 4, 3), b = grp(c, .15, 0, -.75);
  block(b, .98, .95, .8, tw, { x: -.98 }); block(b, .98, .95, .8, tw, { x: .98 });
  block(b, 1.05, 1.12, .95, facade(1, 1.1, 3, 3), { roof: W.white });
  // portico, steps, pediment
  for (let i = 0; i < 3; i++) add(b, box(1.06 - i * .05, .06, .46 - i * .11, .01), W.white, { y: .03 + i * .06, z: .66 - i * .04 });
  for (let i = 0; i < 4; i++) add(b, cyl(.045, .052, .74, 16), W.white, { x: -.39 + i * .26, y: .55, z: .68 });
  add(b, box(1.02, .09, .36, .02), W.white, { y: .95, z: .62 });
  const sh = new THREE.Shape(); sh.moveTo(-.54, 0); sh.lineTo(.54, 0); sh.lineTo(0, .3); sh.closePath();
  add(b, new THREE.ExtrudeGeometry(sh, { depth: .34, bevelEnabled: false }), col(C.mcm), { y: 1.0, z: .46 });
  // clock tower
  block(b, .5, .62, .5, facade(.5, .6, 1, 1), { y: 1.16 });
  const dial = canvasTex(128, 128, (q) => { q.fillStyle = '#6340ff'; q.beginPath(); q.arc(64, 64, 62, 0, TAU); q.fill(); q.strokeStyle = '#f5f4ff'; q.lineWidth = 6; q.beginPath(); q.arc(64, 64, 54, 0, TAU); q.stroke(); q.lineCap = 'round'; q.lineWidth = 9; q.strokeStyle = '#ff9a78'; q.beginPath(); q.moveTo(64, 64); q.lineTo(64, 24); q.moveTo(64, 64); q.lineTo(90, 78); q.stroke(); });
  add(b, new THREE.CircleGeometry(.18, 40), new THREE.MeshBasicMaterial({ map: dial }), { y: 1.48, z: .256, cast: false });
  add(b, new THREE.CircleGeometry(.18, 40), new THREE.MeshBasicMaterial({ map: dial }), { x: .256, y: 1.48, ry: Math.PI / 2, cast: false });
  add(b, new THREE.SphereGeometry(.27, 28, 14, 0, TAU, 0, Math.PI / 2), col(C.mcm), { y: 1.84 }); add(b, cyl(.012, .012, .4, 8), M.metal, { y: 2.26 });
  const flag = add(b, new THREE.PlaneGeometry(.34, .2, 10, 1), std({ color: 0x6340ff, side: THREE.DoubleSide, roughness: .7 }), { x: .18, y: 2.36 }); flag.userData.dyn = true; const fp = flag.geometry.attributes.position, fx0 = Array.from({ length: fp.count }, (_, i) => fp.getX(i));
  g.userData.tick.push((t) => { for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin(fx0[i] * 14 - t * 6) * .035 * (fx0[i] + .17) * 3); fp.needsUpdate = true; });
  tree(c, -1.35, .05); tree(c, -1.3, 1.25, 1.15); tree(c, 1.35, 1.2, .95); tree(c, .95, 1.42, .75); tree(c, -.65, 1.4, .8);
  const cols = [0x6340ff, 0xff6b45, 0x2e63e6, 0xffffff, 0xff9a78, 0x4cc3ff];
  for (let i = 0; i < 7; i++) { const p = pawn(c, cols[i % 6]); const ph = i / 7, sp = .035 + i % 3 * .008; g.userData.tick.push((t) => walk(p, (ph + t * sp) % 1, [[-1.5, .55], [-.1, .52], [.02, 1.6], [.28, 1.6], [.3, .62], [1.5, .6], [1.5, .46], [.15, .46], [-1.5, .44]])); }
  return g;
}
function hospital() {
  const g = tileBase(C.mhm, W.stone), c = g.userData.c;
  add(c, box(3.1, .02, .62, .005), W.road, { y: .012, z: 1.2, cast: false }); add(c, box(1.3, .025, 1.0, .005), W.lawn, { x: -.95, y: .012, z: .42, cast: false });
  block(c, 1.15, 2.25, 1.1, facade(1.1, 2.2, 4, 6, { glass: '#4a78d8', lit: true }), { x: .72, z: -.75 });
  block(c, 1.75, 1.05, .98, facade(1.7, 1, 6, 3, { glass: '#4a78d8' }), { x: -.72, z: -.8 });
  const red = col(C.mhm), cross = (p, x, y, z, ry, s) => { const q = grp(p, x, y, z, ry); q.scale.setScalar(s); add(q, box(.5, .17, .07, .02), red); add(q, box(.17, .5, .07, .02), red); };
  cross(c, .72, 2.72, -.42, Math.PI / 4, 1.1); add(c, cyl(.03, .03, .2, 10), M.metal, { x: .72, y: 2.4, z: -.42 });
  add(c, cyl(.42, .42, .05, 40), W.navy, { x: -.85, y: 1.13, z: -.8 }); add(c, tor(.33, .02, TAU, 40), W.line, { x: -.85, y: 1.165, z: -.8, rx: Math.PI / 2 }); // helipad
  for (const x of [-.09, .09]) add(c, box(.05, .012, .26, .002), W.line, { x: -.85 + x, y: 1.165, z: -.8 }); add(c, box(.16, .012, .05, .002), W.line, { x: -.85, y: 1.165, z: -.8 });
  add(c, box(1.1, .08, .62, .03), red, { x: .72, y: .62, z: .06 }); for (const x of [.26, 1.18]) add(c, cyl(.03, .03, .6, 10), W.white, { x, y: .3, z: .28 });
  add(c, box(.5, .46, .04, .01), W.glass, { x: .72, y: .25, z: -.17 });
  // ambulance
  const a = grp(c, 0, 0, 1.2); add(a, box(.62, .32, .3, .05), W.white, { x: -.06, y: .25 }); add(a, box(.2, .22, .28, .05), W.white, { x: .32, y: .2 }); add(a, box(.06, .1, .25, .01), W.glass, { x: .4, y: .25 }); add(a, box(.64, .05, .31, .01), red, { x: -.06, y: .24 });
  const lamp = add(a, box(.12, .06, .16, .02), std({ color: 0xff5a6a, emissive: 0xff2a40, emissiveIntensity: 1.2 }), { x: .18, y: .44 });
  for (const x of [-.22, .28]) for (const z of [-.15, .15]) add(a, cyl(.07, .07, .05, 18), M.rubber, { x, y: .07, z, rx: Math.PI / 2 });
  g.userData.tick.push((t) => { const k = (t * .07) % 1, x = k < .4 ? lerp(-1.35, .7, inOut(k / .4)) : k < .7 ? .7 : lerp(.7, 1.3, inOut((k - .7) / .3)); a.position.x = x; a.scale.setScalar(clamp(Math.min(k * 14, (1 - k) * 14), .001, 1)); lamp.material.emissiveIntensity = Math.sin(t * 9) > 0 ? 2 : .2; });
  tree(c, -1.4, .1, .9); tree(c, -1.35, .75); tree(c, -.55, .62, .75);
  const cols = [0xffffff, 0x4cc3ff, 0xffffff, 0xff9a78, 0x62e3b1];
  for (let i = 0; i < 5; i++) { const p = pawn(c, cols[i]); const ph = i / 5; g.userData.tick.push((t) => walk(p, (ph + t * .04) % 1, [[-.2, .78], [.55, .74], [.7, .1], [.9, .1], [1.0, .76], [1.5, .78], [1.5, .84], [-.2, .86]])); }
  return g;
}
function walk(p, k, pts) {
  let L = 0; const seg = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(l); L += l; }
  let d = k * L, i = 0; while (d > seg[i] && i < seg.length - 1) { d -= seg[i]; i++; }
  const a = pts[i], b = pts[(i + 1) % pts.length], f = seg[i] ? d / seg[i] : 0;
  p.position.set(lerp(a[0], b[0], f), Math.abs(Math.sin(k * 320)) * .022, lerp(a[1], b[1], f)); p.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
}
function vehicles() { // mVm: a loop road, a van and its stops
  const g = tileBase(C.mvm, W.lawn), c = g.userData.c, R = .82, S = .42;
  const ring = new THREE.Shape(), hole = new THREE.Path(), q = (p, s, r) => { p.moveTo(-s + r, -s); p.lineTo(s - r, -s); p.quadraticCurveTo(s, -s, s, -s + r); p.lineTo(s, s - r); p.quadraticCurveTo(s, s, s - r, s); p.lineTo(-s + r, s); p.quadraticCurveTo(-s, s, -s, s - r); p.lineTo(-s, -s + r); p.quadraticCurveTo(-s, -s, -s + r, -s); };
  q(ring, 1.5, .7); q(hole, .86, .3); ring.holes.push(hole);
  add(c, new THREE.ShapeGeometry(ring, 16), W.road, { y: .018, rx: -Math.PI / 2, cast: false });
  const path = (k) => { const s = 1.18, r = .5, st = 2 * (s - r), arc = Math.PI * r / 2, L = 4 * (st + arc); let d = (k % 1) * L, e = 0; while (d > st + arc) { d -= st + arc; e++; } let x, z, a; if (d < st) { x = -s + r + d; z = s; a = 0; } else { const f = (d - st) / r; x = s - r + Math.sin(f) * r; z = s - r + Math.cos(f) * r; a = f; } const t = e * Math.PI / 2; return [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t), a + t]; };
  for (let i = 0; i < 20; i++) { const [x, z, a] = path(i / 20); add(c, box(.16, .01, .035, .002), W.line, { x, y: .026, z, ry: a, cast: false }); }
  const van = grp(c), vb = col(C.mvm);
  add(van, box(.72, .34, .36, .08, 4), vb, { y: .29 }); add(van, box(.56, .16, .37, .03), W.glass, { x: .02, y: .36 }); add(van, box(.05, .16, .29, .02), W.glass, { x: .345, y: .34 }); add(van, box(.73, .06, .37, .02), W.white, { y: .19 });
  for (const x of [-.22, .22]) for (const z of [-.18, .18]) add(van, cyl(.08, .08, .06, 18), M.rubber, { x, y: .08, z, rx: Math.PI / 2 });
  g.userData.tick.push((t) => { const s = t * .052, n = 4, k = s * n, f = k - Math.floor(k), e = (Math.floor(k) + inOut(clamp(f * 1.35, 0, 1))) / n; const [x, z, a] = path(e + .06); van.position.set(x, .03 + Math.abs(Math.sin(t * 16)) * .006, z); van.rotation.y = a; });
  for (let i = 0; i < 4; i++) { const [x, z, a] = path(i / 4 + .06), s = grp(c, x * .58, 0, z * .58, a); add(s, cyl(.018, .018, .5, 8), M.metal, { y: .25 }); add(s, cyl(.1, .1, .03, 24), M.rim, { y: .54, rx: Math.PI / 2 }); const p = pawn(c, [0x6340ff, 0xff9a78, 0x4cc3ff, 0xffffff][i]); p.position.set(x * .5 + .12, 0, z * .5); }
  add(c, box(.7, .05, .5, .02), vb, { y: .5 }); for (const x of [-.28, .28]) add(c, cyl(.02, .02, .48, 8), W.white, { x, y: .24, z: -.16 }); add(c, box(.56, .06, .16, .02), W.trunk, { y: .16, z: -.1 });
  return g;
}
function works() { // mWm: the workshop
  const g = tileBase(C.mwm, W.stone), c = g.userData.c, blue = col(C.mwm);
  const wall = std({ map: facade(2, .7, 5, 1, { glass: '#8db0ff' }), roughness: .6 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(2.2, .78, 1.15), [wall, wall, W.stone, W.stone, wall, wall]); m.position.set(-.3, .39, -.75); m.castShadow = m.receiveShadow = true; c.add(m);
  for (let i = 0; i < 3; i++) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(.73, 0); s.lineTo(0, .4); s.closePath(); add(c, new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false }), blue, { x: -1.4 + i * .735, y: .78, z: -1.35, sy: .7 }); }
  add(c, box(.62, .58, .04, .01), blue, { x: -.3, y: .29, z: -.17 }); for (let i = 0; i < 4; i++) add(c, box(.58, .015, .05, .002), W.white, { x: -.3, y: .12 + i * .13, z: -.16, cast: false });
  // gear
  const gear = grp(c, 1.2, .78, -.35, Math.PI / 4); add(gear, tor(.26, .09, TAU, 30), M.rim); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(gear, box(.13, .15, .14, .02), M.rim, { x: Math.cos(a) * .37, y: Math.sin(a) * .37, rz: a + Math.PI / 2 }); }
  add(c, cyl(.04, .05, .5, 12), M.metal, { x: 1.2, y: .25, z: -.35 }); g.userData.tick.push((t) => { gear.rotation.z = t * .8; });
  // the AC on a bench, its fan, and the technician
  const ac = grp(c, .55, 0, .75, .35); add(ac, box(.86, .58, .4, .05), W.white, { y: .42 }); add(ac, cyl(.22, .22, .02, 32), W.navy, { x: -.14, y: .42, z: .2, rx: Math.PI / 2 }); const fan = grp(ac, -.14, .42, .22); for (let i = 0; i < 4; i++) add(fan, box(.18, .05, .012, .004), M.metal, { x: Math.cos(i * TAU / 4) * .1, y: Math.sin(i * TAU / 4) * .1, rz: i * TAU / 4 }); add(ac, box(.74, .13, .34, .02), W.trunk, { y: .07 });
  const ok = add(ac, sph(.035, 12, 8), std({ color: 0x4fe0a6, emissive: 0x4fe0a6, emissiveIntensity: 1.2 }), { x: .3, y: .58, z: .2 });
  g.userData.tick.push((t) => { const on = (t % 7) > 2.6; fan.rotation.z -= on ? .35 : .01; ok.material.color.set(on ? 0x4fe0a6 : 0xff6b45); ok.material.emissive.set(on ? 0x4fe0a6 : 0xff6b45); });
  const p = pawn(c, C.mwm, 1.5); add(p, new THREE.SphereGeometry(.056, 14, 8, 0, TAU, 0, Math.PI / 2), M.bucket, { y: .262 }); g.userData.tick.push((t) => { const b = (t % 7) < 2.6; p.position.set(-.15, b ? Math.abs(Math.sin(t * 8)) * .03 : 0, 1.0); p.rotation.y = 1.5 + (b ? Math.sin(t * 8) * .2 : 0); });
  const tb = grp(c, -.95, 0, .85, .4); add(tb, box(.42, .22, .22, .03), M.rim, { y: .11 }); add(tb, box(.2, .03, .04, .01), M.metal, { y: .3 });
  for (const [x, z] of [[-1.35, 1.3], [1.4, 1.35]]) { add(c, cyl(.02, .1, .28, 18), M.rim, { x, y: .15, z }); add(c, box(.24, .025, .24, .01), M.rim, { x, y: .02, z }); }
  return g;
}
function residence() { // mRm: the hostel
  const g = tileBase(C.mrm, W.lawn), c = g.userData.c, or = col(C.mrm);
  const f = facade(1.5, 1.8, 5, 5, { glass: '#4a46a8', lit: true, wall: '#fff6f1' }); block(c, 1.6, 1.85, .95, f, { x: -.35, z: -.8, roof: or });
  const f2 = facade(.9, 1.1, 3, 3, { glass: '#4a46a8', lit: true, wall: '#fff6f1' }); block(c, .95, 1.1, 1.5, f2, { x: .98, z: -.5, roof: or });
  let nx = 0; g.userData.tick.push((t) => { if (t > nx) { nx = t + .7; f.userData.flip(); f2.userData.flip(); } });
  for (let i = 1; i < 5; i++) add(c, box(1.5, .025, .14, .005), or, { x: -.35, y: i * .37, z: -.28 });
  add(c, box(.4, .46, .05, .01), or, { x: -.35, y: .23, z: -.32 });
  const b = add(c, new THREE.PlaneGeometry(.95, .3), label('Hostel', '#ff6b45', '#05052a', .95, .3), { x: -.35, y: 2.12, z: -.4, cast: false }); add(c, cyl(.015, .015, .25, 6), M.metal, { x: -.65, y: 1.98, z: -.42 }); add(c, cyl(.015, .015, .25, 6), M.metal, { x: -.05, y: 1.98, z: -.42 });
  // washing line
  for (const x of [-1.3, .35]) add(c, cyl(.02, .02, .62, 8), M.metal, { x, y: .31, z: .75 }); add(c, box(1.65, .01, .01, 0), W.navy, { x: -.475, y: .6, z: .75 });
  [0x6340ff, 0xffffff, 0xff9a78, 0x4cc3ff, 0xf9b8de].forEach((k, i) => { const s = add(c, box(.2, .26, .015, .005), col(k), { x: -1.1 + i * .31, y: .46, z: .75 }); g.userData.tick.push((t) => { s.rotation.x = Math.sin(t * 2 + i) * .16; }); });
  add(c, box(.5, .02, 1.2, .005), W.path, { x: -.35, y: .01, z: .3, cast: false }); tree(c, 1.2, 1.15, 1.05); tree(c, .7, 1.38, .75); tree(c, -1.4, 1.4, .8);
  const p1 = pawn(c, 0x6340ff), p2 = pawn(c, 0xff9a78); g.userData.tick.push((t) => { walk(p1, (t * .05) % 1, [[-.35, -.2], [-.3, 1.05], [.6, 1.0], [.7, 1.05], [-.25, 1.1]]); walk(p2, (t * .05 + .5) % 1, [[-.35, -.2], [-.4, 1.15], [-1.2, 1.1], [-.45, 1.05]]); });
  return g;
}

/* Merge every static mesh under its nearest moving ancestor, one mesh per material, to keep draw calls low on phones. */
function bake(root, dyn) {
  root.updateMatrixWorld(true); const groups = new Map(), gone = [], set = new Set([root, ...dyn]), inv = new Map(), m4 = new THREE.Matrix4();
  root.traverse((o) => {
    if (!o.isMesh || dyn.has(o)) return; let a = o.parent; while (!set.has(a)) a = a.parent;
    if (!inv.has(a)) inv.set(a, a.matrixWorld.clone().invert()); m4.multiplyMatrices(inv.get(a), o.matrixWorld);
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(m4), multi = Array.isArray(o.material);
    for (const r of multi ? g.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }]) {
      const mat = multi ? o.material[r.materialIndex] : o.material, key = a.id + '|' + mat.id + '|' + o.castShadow + o.receiveShadow;
      if (!groups.has(key)) groups.set(key, { a, mat, c: o.castShadow, r: o.receiveShadow, parts: [] }); groups.get(key).parts.push([g, r.start, r.count]);
    }
    gone.push(o);
  });
  gone.forEach((o) => o.parent.remove(o));
  for (const { a, mat, c, r, parts } of groups.values()) {
    const n = parts.reduce((x, q) => x + q[2], 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let i = 0;
    for (const [g, s, k] of parts) { const A = g.attributes; P.set(A.position.array.subarray(s * 3, (s + k) * 3), i * 3); N.set(A.normal.array.subarray(s * 3, (s + k) * 3), i * 3); if (A.uv) U.set(A.uv.array.subarray(s * 2, (s + k) * 2), i * 2); i += k; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    const m = new THREE.Mesh(g, mat); m.castShadow = c; m.receiveShadow = r; a.add(m);
  }
}
function moving(g) { // whatever the tile's own animation moves stays separate
  const at = new Map(), dyn = new Set(), sig = (o) => [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()].map((v) => v.toFixed(4)).join();
  for (const t of [0, .9, 1.7, 3.3, 6.1, 11]) { g.userData.tick.forEach((f) => f(t)); g.traverse((o) => { const s = sig(o); if (at.has(o) && at.get(o) !== s) dyn.add(o); else at.set(o, s); if (o.userData.dyn) dyn.add(o); }); }
  dyn.add(g.userData.c); return dyn;
}

/* ---------------------------------------------------------------- the world */
export async function createWorld(canvas, { core = 'campus', solo = false, reduced = false, onPins, onSettle, still = false } = {}) {
  NIGHT = core === 'hospital'; const coarse = matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = NIGHT ? .3 : .42; pm.dispose();
  scene.add(NIGHT ? new THREE.HemisphereLight(0xb9b8ff, 0x4a3fd0, .95) : new THREE.HemisphereLight(0xffffff, 0xb0a6ff, .72));
  const key = NIGHT ? new THREE.DirectionalLight(0xc9c6ff, 1.15) : new THREE.DirectionalLight(0xfff3ea, 1.75); key.position.set(3, 11, 7); key.castShadow = true; key.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); key.shadow.bias = -.0005; key.shadow.normalBias = .03; key.shadow.radius = 5; scene.add(key);
  const fill = new THREE.DirectionalLight(NIGHT ? 0xff9a78 : 0x8f7bff, .7); fill.position.set(-8, 5, -3); scene.add(fill);
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 80);

  const world = grp(scene);
  add(scene, new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: NIGHT ? 0x030220 : 0x2a1f8f, opacity: NIGHT ? .55 : .2 }), { y: -1.02, rx: -Math.PI / 2, cast: false });
  // the board: one big socket for the core app, three smaller ones for modules, gold pins
  const KC = 1.36, KM = .7, SLOT = { core: V0(-1.28, .1, -1.28), mrm: V0(2.42, -.1, -1.28), mvm: V0(-1.28, -.1, 2.42), mwm: V0(2.42, -.1, 2.42) };
  if (!solo) { add(world, box(7.9, .62, 7.9, .3, 5), NIGHT ? phys({ color: 0x2a2296, roughness: .35, clearcoat: .8 }) : W.board, { y: -.69 }); add(world, box(8.02, .12, 8.02, .05), W.rimL, { y: -.95, recv: false }); }
  const ghost = {};
  for (const k in SLOT) {
    if (solo) break; const s = grp(world, SLOT[k].x, -.37, SLOT[k].z), q = k === 'core' ? KC : KM; s.scale.set(q, 1, q);
    add(s, box(T - .04, .03, T - .04, .014), std({ color: NIGHT ? 0x1a1570 : 0x15125c, roughness: .6 }), { cast: false });
    for (const x of [-.2, .2]) { add(s, tor(.1, .026, TAU, 28), M.gold, { x, y: .02, rx: Math.PI / 2, cast: false }); add(s, cyl(.075, .075, .02, 20), M.black, { x, y: .012, cast: false }); }
    if (k !== 'core') {
      const t = canvasTex(512, 512, (q) => { q.clearRect(0, 0, 512, 512); q.strokeStyle = '#' + C[k].toString(16).padStart(6, '0'); q.lineWidth = 12; q.setLineDash([36, 28]); q.lineCap = 'round'; rr(q, 24, 24, 464, 464, 56); q.stroke(); });
      ghost[k] = add(s, new THREE.PlaneGeometry(T - .1, T - .1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), { y: .024, rx: -Math.PI / 2, cast: false });
    }
  }
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffc53d }), pulses = [];
  const route = { mvm: [V0(-1.28, 0, 1.62), V0(-1.28, 0, .7)], mrm: [V0(1.62, 0, -1.28), V0(.7, 0, -1.28)], mwm: [V0(1.5, 0, 1.5), V0(.75, 0, .75)] };
  const links = {};
  for (const k in route) { const g = links[k] = grp(world); const [a, b] = route[k]; const d = b.clone().sub(a); const br = add(g, box(d.length(), .07, .16, .03), M.gold, { x: (a.x + b.x) / 2, y: .1, z: (a.z + b.z) / 2, ry: -Math.atan2(d.z, d.x) }); br.castShadow = false; for (let i = 0; i < 2; i++) { const s = add(g, sph(.055, 12, 8), pulseMat, { cast: false }); pulses.push({ s, a, b, o: i / 2, g }); } g.visible = false; }

  const main = NIGHT ? hospital() : campus(), mods = solo ? {} : { mvm: vehicles(), mwm: works(), mrm: residence() };
  for (const g of [main, ...Object.values(mods)]) bake(g, moving(g));
  main.position.copy(SLOT.core); main.scale.setScalar(KC); world.add(main); if (solo) { main.position.set(0, 0, 0); main.scale.setScalar(1); }
  for (const k in mods) { mods[k].position.copy(SLOT[k]); mods[k].scale.setScalar(KM); world.add(mods[k]); mods[k].visible = false; }

  // MaxBot: his own artwork on a card that always faces the camera, so he never stops looking like himself
  const VIEWS = solo ? {} : { front: await loadView('front'), quarter: await loadView('quarter') };
  const BH = 2.7, U = BH / 1075, CW = 900, CH = 1250, cardC = document.createElement('canvas'), cg = cardC.getContext('2d'), cardT = new THREE.CanvasTexture(cardC);
  cardT.colorSpace = THREE.SRGBColorSpace; cardT.generateMipmaps = false; cardT.minFilter = THREE.LinearFilter;
  const card = new THREE.Mesh(new THREE.PlaneGeometry(CW * U, CH * U).translate(0, (CH / 2 - 125) * U, 0), new THREE.MeshBasicMaterial({ map: cardT, transparent: true, depthWrite: false })); card.renderOrder = 5; card.visible = !solo; scene.add(card);
  const glowT = canvasTex(128, 128, (q) => { const r = q.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(20,12,90,.55)'); r.addColorStop(1, 'rgba(20,12,90,0)'); q.clearRect(0, 0, 128, 128); q.fillStyle = r; q.fillRect(0, 0, 128, 128); });
  const blob = add(scene, new THREE.PlaneGeometry(2.1, 1.5), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false }), { rx: -Math.PI / 2, cast: false }); blob.renderOrder = 1; blob.visible = !solo;
  const va = V0(), vb = V0(), vc = V0(), vn = V0();
  function paintBot(s) { const k = cardC.height / CH; cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, cardC.width, cardC.height); cg.setTransform(k, 0, 0, k, cardC.width / 2, (CH - 125) * k); drawBot(cg, VIEWS[s.view], s); cardT.needsUpdate = true; }

  /* state */
  const want = { mvm: false, mwm: false, mrm: false }, have = { mvm: false, mwm: false, mrm: false };
  const home = V0(6.35, -.55, 1.15), B = { pos: V0(9, 4, 5), roll: 0, view: 'front', look: [0, 0], happy: 0, wave: 0 };
  let job = null, t = 0, az = .785, azT = .785, drag = null, px = 0, py = 0, sx = 0, sy = 0, vis = true, raf = 0, last = 0, rise = reduced || still ? 1 : 0;
  const sparks = []; const sg = sph(.05, 8, 6);
  function burst(p, c) { if (reduced) return; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffc53d : c, transparent: true })); m.position.copy(p); world.add(m); const a = i / 12 * TAU; sparks.push({ m, v: V0(Math.cos(a) * 2.3, 1.6 + Math.random(), Math.sin(a) * 2.3), t: 0 }); } }
  const snap = () => { for (const k in mods) { have[k] = want[k]; mods[k].visible = want[k]; mods[k].position.copy(SLOT[k]); links[k].visible = want[k]; ghost[k].visible = !want[k]; } };

  function nextJob() { for (const k of ['mvm', 'mwm', 'mrm']) if (want[k] !== have[k]) { job = { k, add: want[k], t: 0, from: B.pos.clone(), hit: false }; return; } }
  function step(dt) {
    t += dt;
    if (rise < 1) { rise = Math.min(1, rise + dt / .8); main.userData.c.scale.y = Math.max(.001, outBack(rise)); }
    if (solo) { main.userData.tick.forEach((f) => f(t)); place(); return; }
    if (!job) nextJob();
    const target = va; let mood = B.happy > 0 ? 'happy' : 'calm', view = 'front', look = [sx, sy];
    if (job) {
      const j = job, m = mods[j.k], S = SLOT[j.k]; j.t += dt; const off = 1.15; look = [0, 1];
      if (j.add) { // fly up, come down with the module, click it in
        const a = clamp(j.t / .42, 0, 1), b = clamp((j.t - .42) / .72, 0, 1); mood = 'wow';
        const y = lerp(6.2, 0, inOut(b)); m.visible = a > .35 || b > 0; m.position.set(S.x, S.y + y, S.z); m.rotation.y = lerp(.5, 0, outCubic(b)); ghost[j.k].visible = true;
        B.pos.lerpVectors(j.from, vc.set(S.x, y + off, S.z), inOut(a));
        if (b >= 1 && !j.hit) { j.hit = true; have[j.k] = true; links[j.k].visible = true; ghost[j.k].visible = false; m.rotation.y = 0; burst(V0(S.x, .2, S.z), C[j.k]); B.happy = 1.8; B.wave = 1.3; job = null; onSettle && onSettle(j.k, true); }
      } else { // lift it out and away
        const a = clamp(j.t / .4, 0, 1), b = clamp((j.t - .4) / .55, 0, 1); links[j.k].visible = false; ghost[j.k].visible = true;
        const y = lerp(0, 8, b * b); m.position.set(S.x, S.y + y, S.z); vc.set(S.x, y + off, S.z); B.pos.lerpVectors(j.from, vc, inOut(a));
        if (b >= 1) { have[j.k] = false; m.visible = false; job = null; onSettle && onSettle(j.k, false); }
      }
      target.copy(B.pos);
    } else {
      target.set(home.x, home.y + Math.sin(t * 1.5) * .1, home.z).applyAxisAngle(vn.set(0, 1, 0), az - .785);
      const k = reduced ? 1 : damp(3.6, dt); B.pos.lerp(target, k);
    }
    B.happy -= dt; B.wave -= dt; const v = vb.copy(B.pos).sub(card.position).divideScalar(Math.max(dt, .001)), side = v.x * Math.cos(az) - v.z * Math.sin(az);
    if (!job && side > 1.1) view = 'quarter'; // on the way back he turns towards where he is going
    B.roll = lerp(B.roll, clamp(side * -.03, -.26, .26), damp(7, dt)); B.look = B.look.map((n, i) => lerp(n, clamp(look[i], -1, 1), damp(8, dt)));
    card.position.copy(B.pos); card.quaternion.copy(camera.quaternion); card.rotateZ(B.roll); const over = Math.abs(B.pos.x) < 3.9 && Math.abs(B.pos.z) < 3.9; blob.position.set(B.pos.x, over ? .02 : -1, B.pos.z); blob.material.opacity = clamp(1 - B.pos.y * .18, 0, 1) * (over ? .5 : .7);
    paintBot(reduced || still ? { view: 'front', mood: 'calm', wave: B.waveOn ? 1 : 0 } : idle(t, { view, mood, look: B.look, wave: B.wave > 0 && !job ? 1 : 0 }));
    for (const k in mods) if (mods[k].visible) mods[k].userData.tick.forEach((f) => f(t)); main.userData.tick.forEach((f) => f(t));
    pulses.forEach((p) => { if (p.g.visible) { p.s.position.lerpVectors(p.a, p.b, (t * .9 + p.o) % 1); p.s.position.y = .17; } });
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt; s.v.y -= 7 * dt; s.m.position.addScaledVector(s.v, dt); s.m.material.opacity = 1 - s.t / .6; if (s.t > .6) { world.remove(s.m); s.m.material.dispose(); sparks.splice(i, 1); } }
    for (const k in ghost) ghost[k].material.opacity = .65 + Math.sin(t * 2.4) * .3;
    // camera
    if (!drag) azT = lerp(azT, .785, damp(1.1, dt)); sx = lerp(sx, px, damp(5, dt)); sy = lerp(sy, py, damp(5, dt));
    az = lerp(az, azT + (reduced ? 0 : sx * .07), reduced ? 1 : damp(8, dt)); place();
  }
  let Wd = 1, Hd = 1;
  function place() {
    const el = .56 - sy * .03, half = Math.tan(camera.fov * Math.PI / 360), asp = Wd / Hd, dist = solo ? Math.max(2.75 / (half * asp), 2.75 / half) : Math.max(6.1 / (half * asp), 4.6 / half);
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist); const cy = solo ? .8 : .4; camera.position.y += cy; camera.lookAt(0, cy, 0);
    if (!solo) { const h = Math.round(clamp(CH * U / (2 * dist * half) * Hd * renderer.getPixelRatio(), 320, coarse ? 800 : 1250)); if (Math.abs(h - cardC.height) > 12) { cardC.height = h; cardC.width = Math.round(h * CW / CH); cardT.dispose(); } }
  }
  function pins() { if (!onPins) return; const o = {}; for (const k in mods) { va.copy(SLOT[k]); va.y = .1; va.project(camera); o[k] = [(va.x * .5 + .5) * Wd, (-va.y * .5 + .5) * Hd, have[k] || (job && job.k === k)]; } onPins(o); }
  function size() { const r = canvas.parentElement.getBoundingClientRect(); Wd = Math.max(1, r.width); Hd = Math.max(1, r.height); renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2)); renderer.setSize(Wd, Hd, false); camera.aspect = Wd / Hd; camera.updateProjectionMatrix(); place(); draw(); }
  function draw() { renderer.render(scene, camera); pins(); }
  function frame(now) { raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; step(dt); draw(); run(); }
  function run() { if (!raf && vis && !document.hidden && !reduced) raf = requestAnimationFrame(frame); }
  const still1 = () => { snap(); B.pos.copy(home); card.position.copy(home); t = Math.max(t, 5.2); for (let i = 0; i < 3; i++) step(.016); draw(); };

  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, a: azT, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag && e.pointerId === drag.id) { const d = (e.clientX - drag.x) / Wd * 2.6, a = drag.a - d - .785; azT = .785 + Math.sign(a) * 1.15 * (1 - Math.exp(-Math.abs(a) / 1.15)); if (reduced) { az = azT; place(); draw(); } } });
  for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { drag = null; });
  if (!coarse) addEventListener('pointermove', (e) => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  new ResizeObserver(size).observe(canvas.parentElement);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; last = performance.now(); run(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { last = performance.now(); run(); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.documentElement.classList.remove('w3d'); });

  const api = {
    set(k, v) { want[k] = v; if (reduced) still1(); else run(); },
    debug: () => ({ want: { ...want }, have: { ...have }, job: job && job.k, bot: B.pos.toArray().map((n) => +n.toFixed(2)), sparks: sparks.length, info: renderer.info.render }),
    still({ wave, ...state }, yaw) { B.waveOn = wave; Object.assign(want, state); if (yaw != null) az = azT = yaw; still1(); }, camera,
  };
  card.position.copy(B.pos); size(); if (reduced) still1(); else { last = performance.now(); run(); }
  return api;
}
