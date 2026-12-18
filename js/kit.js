// xuMax 3D kit: shape helpers, brand materials and MaxBot (same model as the clock studio in scene.js)
import * as THREE from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
const TAU = Math.PI * 2;
const std = (o) => new THREE.MeshStandardMaterial(o);
const phys = (o) => new THREE.MeshPhysicalMaterial(o);
const V0 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const glow = (color, k = 2) => std({ color, emissive: color, emissiveIntensity: k, roughness: .4 });
function add(parent, geo, material, o = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(o.x || 0, o.y || 0, o.z || 0);
  m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  if (o.s != null) m.scale.setScalar(o.s); else m.scale.set(o.sx || 1, o.sy || 1, o.sz || 1);
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  parent.add(m); return m;
}
function grp(parent, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const box = (w, h, d, r = .02, seg = 3) => (r > 0 ? new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)) : new THREE.BoxGeometry(w, h, d));
const cyl = (rt, rb, h, seg = 32, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
const sph = (r, w = 32, h = 18) => new THREE.SphereGeometry(r, w, h);
const cap = (r, len, seg = 16) => new THREE.CapsuleGeometry(r, len, 8, seg);
const tor = (R, r, arc = TAU, seg = 48) => new THREE.TorusGeometry(R, r, 14, seg, arc);
function frameGeo(w, h, r, t, depth, bev = .012) {
  const rrect = (p, W, H, R) => { const x = -W / 2, y = -H / 2; p.moveTo(x + R, y); p.lineTo(x + W - R, y); p.quadraticCurveTo(x + W, y, x + W, y + R); p.lineTo(x + W, y + H - R); p.quadraticCurveTo(x + W, y + H, x + W - R, y + H); p.lineTo(x + R, y + H); p.quadraticCurveTo(x, y + H, x, y + H - R); p.lineTo(x, y + R); p.quadraticCurveTo(x, y, x + R, y); };
  const sh = new THREE.Shape(); rrect(sh, w, h, r);
  const hole = new THREE.Path(); rrect(hole, w - 2 * t, h - 2 * t, Math.max(.01, r - t)); sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -depth / 2); return g;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.draw = draw; t.userData.g = g;
  return t;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

const COL = { ink: 0x05052a, navy: 0x0b0a44, indigo: 0x6340ff, or: 0xff6b45, or2: 0xff9a78, pink: 0xf9b8de, ok: 0x4fe0a6, lav: 0xb9b8e6 };
const M = {
  boot: phys({ color: 0xf0603a, roughness: .25, clearcoat: 1, clearcoatRoughness: .08 }),
  sole: std({ color: 0x2c2448, roughness: .8 }),
  panel: phys({ color: 0x26235e, roughness: .35, clearcoat: .6 }),
  screen: phys({ color: 0x06050c, roughness: .1, clearcoat: 1 }),
  earSlot: std({ color: 0xb8667f, roughness: .6 }),
  antX: phys({ color: 0xff9c8a, emissive: 0xff7a62, emissiveIntensity: .9, roughness: .25, transmission: .25, thickness: .05, clearcoat: 1 }),
  handMetal: std({ color: 0xc9c8d8, metalness: .85, roughness: .28 }),
  gold: std({ color: 0xe0b24a, metalness: 1, roughness: .25 }),
  socket: std({ color: 0x1a1640, roughness: .5 }),
  shell: phys({ color: 0x2e2b86, roughness: .28, metalness: .05, clearcoat: 1, clearcoatRoughness: .1 }),
  rim: phys({ color: 0xff6b45, roughness: .3, clearcoat: 1, clearcoatRoughness: .15 }),
  visor: phys({ color: 0x05041c, roughness: .06, metalness: .3, clearcoat: 1, clearcoatRoughness: .02 }),
  visorFrame: phys({ color: 0x0d0a52, roughness: .2, clearcoat: 1 }),
  metal: std({ color: 0xe9e7ff, metalness: 1, roughness: .2 }),
  metalDark: std({ color: 0x55538f, metalness: .9, roughness: .32 }),
  pink: phys({ color: 0xf9b8de, roughness: .35, clearcoat: .7 }),
  eye: std({ color: 0xffb592, emissive: 0xff5a2a, emissiveIntensity: 2.6, roughness: .25 }),
  eyeHi: std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2 }),
  mouth: std({ color: 0xf9b8de, emissive: 0xf9b8de, emissiveIntensity: 1.4 }),
  cheek: std({ color: 0xf9b8de, transparent: true, opacity: .45, emissive: 0xf9b8de, emissiveIntensity: .4 }),
  hand: std({ color: 0xf1f0ff, metalness: .55, roughness: .28 }),
  rubber: std({ color: 0x1b1838, roughness: .9 }),
  dark: std({ color: 0x14134a, roughness: .5, metalness: .4 }),
  white: std({ color: 0xf6f5ff, roughness: .45 }),
  desk: std({ color: 0xcfcde6, roughness: .4 }),
  indigoMatte: std({ color: 0x2a2490, roughness: .55, metalness: .2 }),
  wood: std({ color: 0xb4825a, roughness: .6 }),
  green: phys({ color: 0x2fc98a, roughness: .45, side: THREE.DoubleSide, sheen: .5, sheenColor: new THREE.Color(0x9ff5d2) }),
  stem: std({ color: 0x1e7a4f, roughness: .6 }),
  terracotta: std({ color: 0xff7a52, roughness: .7 }),
  fabric: phys({ color: 0xff6b45, roughness: .85, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(0xffc2a8) }),
  water: phys({ color: 0x9fd8ff, roughness: .05, transmission: .6, thickness: .2, transparent: true, opacity: .85 }),
  bucket: std({ color: 0xffc53d, roughness: .4, metalness: .3 }),
  red: phys({ color: 0xe5484d, roughness: .25, clearcoat: 1 }),
  black: std({ color: 0x15142a, roughness: .4 }),
  ceramic: phys({ color: 0xfafaff, roughness: .25, clearcoat: .6 }),
  coffee: std({ color: 0x5a2c14, roughness: .2 }),
};

// His face is an LED dot-matrix screen, matched to the MaxBot render: peach arc eyes, rose cheeks, pink smile.
const FACE_W = 1000, FACE_H = 600;
function drawFeatures(g, eyes, mouth) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  const eyeCol = g.createLinearGradient(0, 150, 0, 340); eyeCol.addColorStop(0, '#ffd6b0'); eyeCol.addColorStop(1, '#ff9858');
  for (const cx of [338, 662]) {
    const cy = 262;
    if (eyes === 'open' || eyes === 'happy') { g.strokeStyle = eyeCol; g.lineWidth = eyes === 'happy' ? 48 : 42; g.beginPath(); g.arc(cx, cy + 75, 122, Math.PI + .36, TAU - .36); g.stroke(); }
    else if (eyes === 'round') { g.fillStyle = eyeCol; g.beginPath(); g.ellipse(cx, cy, 66, 84, 0, 0, TAU); g.fill(); g.fillStyle = '#fff6ec'; g.beginPath(); g.arc(cx - 20, cy - 30, 19, 0, TAU); g.fill(); }
    else if (eyes === 'blink') { g.strokeStyle = eyeCol; g.lineWidth = 34; g.beginPath(); g.moveTo(cx - 92, cy + 22); g.lineTo(cx + 92, cy + 22); g.stroke(); }
    else if (eyes === 'sleep') { g.strokeStyle = '#d98a5e'; g.lineWidth = 34; g.beginPath(); g.arc(cx, cy - 45, 112, .42, Math.PI - .42); g.stroke(); }
  }
  g.fillStyle = eyes === 'happy' ? 'rgba(232,92,118,.95)' : 'rgba(196,72,96,.85)';
  for (const cx of [165, 835]) { g.beginPath(); g.ellipse(cx, 385, 62, 40, 0, 0, TAU); g.fill(); }
  const mCol = g.createLinearGradient(0, 380, 0, 500); mCol.addColorStop(0, '#ffc6ee'); mCol.addColorStop(1, '#f08cd0');
  g.strokeStyle = mCol; g.fillStyle = mCol;
  if (mouth === 'smile') { g.lineWidth = 40; g.beginPath(); g.moveTo(392, 402); g.quadraticCurveTo(500, 505, 608, 402); g.stroke(); }
  else if (mouth === 'o') { g.lineWidth = 30; g.beginPath(); g.ellipse(500, 438, 44, 54, 0, 0, TAU); g.stroke(); }
  else { g.lineWidth = 34; g.beginPath(); g.moveTo(430, 432); g.lineTo(570, 432); g.stroke(); }
}
function ledFace(eyes, mouth) {
  const W = FACE_W, H = FACE_H;
  const A = document.createElement('canvas'); A.width = W; A.height = H; const ga = A.getContext('2d'); drawFeatures(ga, eyes, mouth);
  const px = ga.getImageData(0, 0, W, H).data;
  const C = document.createElement('canvas'); C.width = W; C.height = H; const g = C.getContext('2d');
  let gr = g.createRadialGradient(W * .5, H * .45, 40, W * .5, H * .5, W * .62); gr.addColorStop(0, '#1d1a2c'); gr.addColorStop(1, '#07060e');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); g.filter = 'blur(16px)'; g.globalAlpha = .5; g.drawImage(A, 0, 0); g.restore();
  const P = 12, R = 4.5;
  for (let y = P / 2; y < H; y += P) for (let x = P / 2; x < W; x += P) {
    const i = ((y | 0) * W + (x | 0)) * 4, a = px[i + 3] / 255;
    g.fillStyle = a > .08 ? `rgba(${px[i]},${px[i + 1]},${px[i + 2]},${Math.min(1, a * 1.15)})` : 'rgba(70,64,110,.16)';
    g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
  }
  gr = g.createLinearGradient(0, 0, 0, H * .5); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(W * .4, -H * .02, W * .58, H * .42, -.06, 0, TAU); g.fill();
  const t = new THREE.CanvasTexture(C); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const faceTex = {};
async function buildFaces() {
  for (const e of ['open', 'round', 'happy', 'sleep', 'blink']) for (const m of ['smile', 'o', 'flat']) faceTex[e + ':' + m] = ledFace(e, m);
}
function roundRectGeo(w, h, r) {
  const sh = new THREE.Shape(), x = -w / 2, y = -h / 2;
  sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(sh, 16), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return g;
}
// SVG anatomy (120x150 units, feet at y=150) → metres: x=(u-60)/100, y=(150-v)/100
function buildBot() {
  const B = { root: new THREE.Group() };
  const body = grp(B.root); B.body = body;
  const screw = (parent, x, y, z, ry = 0, rx = 0) => { const s = grp(parent, x, y, z); s.rotation.set(rx, ry, 0); add(s, cyl(.013, .013, .006, 16), M.metal, { rx: Math.PI / 2, cast: false }); add(s, box(.018, .003, .003, 0), M.metalDark, { z: .0035, rz: .6, cast: false }); return s; };
  // legs: indigo, a silver ring, glossy orange boots with navy soles
  B.legs = [];
  for (const sx of [-1, 1]) {
    const leg = grp(body, sx * .13, .28, 0);
    add(leg, cyl(.052, .052, .17, 24), M.shell, { y: -.06 });
    add(leg, cyl(.057, .057, .03, 24), M.metal, { y: -.135 });
    add(leg, box(.2, .11, .24, .05, 4), M.boot, { y: -.215, z: .02 });
    add(leg, box(.205, .028, .245, .012), M.sole, { y: -.266, z: .02 });
    B.legs.push(leg);
  }
  // jets
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa04a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  B.jets = grp(body);
  for (const sx of [-1, 1]) {
    const j = grp(B.jets, sx * .13, -.02, .02);
    add(j, new THREE.ConeGeometry(.05, .3, 20), flameMat, { y: -.15, rx: Math.PI, cast: false, recv: false });
    add(j, new THREE.ConeGeometry(.026, .17, 16), coreMat, { y: -.08, rx: Math.PI, cast: false, recv: false });
  }
  B.jetLight = new THREE.PointLight(0xff8a4a, 0, 3, 2); B.jetLight.position.set(0, -.15, .1); body.add(B.jetLight);
  // torso: indigo with an orange bezel front and back, screws, chest panel with three buttons
  add(body, box(.52, .42, .36, .13, 5), M.shell, { y: .45 });
  add(body, frameGeo(.52, .42, .14, .014, .04, .007), M.rim, { y: .45, z: .158 });
  add(body, frameGeo(.52, .42, .14, .014, .04, .007), M.rim, { y: .45, z: -.158 });
  for (const [x, y] of [[-.2, .6], [.2, .6], [-.2, .3], [.2, .3]]) screw(body, x, y, .182);
  add(body, box(.33, .17, .03, .05), M.panel, { y: .43, z: .175 });
  B.chest = [[-.088, 0xff7a4a], [0, 0xf29ac8], [.088, 0x7fe0b0]].map(([x, c]) => add(body, box(.064, .068, .026, .016), phys({ color: c, emissive: c, emissiveIntensity: .35, roughness: .2, clearcoat: 1 }), { x, y: .43, z: .19 }));
  // back: navy plate, screws, speaker grille, gold charging socket
  const back = grp(body, 0, .45, -.18); back.rotation.y = Math.PI;
  add(back, box(.44, .34, .02, .1), M.panel, { z: .004 });
  for (const [x, y] of [[-.17, .12], [.17, .12], [-.17, -.12], [.17, -.12]]) screw(back, x, y, .016);
  add(back, cyl(.052, .052, .012, 32), M.metal, { y: .07, z: .016, rx: Math.PI / 2 });
  const holes = [[0, 0]]; for (let r = 1; r <= 2; r++) for (let k = 0; k < r * 6; k++) holes.push([Math.cos(k / (r * 6) * TAU) * r * .015, Math.sin(k / (r * 6) * TAU) * r * .015]);
  holes.forEach(([x, y]) => add(back, cyl(.0045, .0045, .004, 8), M.black, { x, y: .07 + y, z: .023, rx: Math.PI / 2, cast: false }));
  add(back, cyl(.058, .058, .01, 32), M.panel, { y: -.07, z: .014, rx: Math.PI / 2 });
  add(back, tor(.048, .011, TAU, 40), M.gold, { y: -.07, z: .022 });
  add(back, cyl(.04, .04, .006, 32), M.socket, { y: -.07, z: .019, rx: Math.PI / 2, cast: false });
  for (const x of [-.018, .018]) { add(back, tor(.009, .003, TAU, 16), M.gold, { x, y: -.07, z: .023, cast: false }); add(back, cyl(.0075, .0075, .004, 12), M.black, { x, y: -.07, z: .022, rx: Math.PI / 2, cast: false }); }
  B.socket = V0(0, .38, -.21);
  add(body, cyl(.08, .09, .1, 24), M.metal, { y: .71 });
  for (const y of [.69, .73]) add(body, tor(.083, .006, TAU, 24), M.metalDark, { y, rx: Math.PI / 2, cast: false });
  // head: indigo shell, orange bezel round the front, indigo face plate with screws and side slots, black LED screen
  const head = grp(body, 0, 1.02, 0); B.head = head;
  add(head, box(.84, .6, .5, .2, 6), M.shell);
  add(head, frameGeo(.842, .602, .2, .016, .045, .008), M.rim, { z: .215 });
  add(head, box(.8, .56, .04, .17, 5), M.shell, { z: .232 });
  for (const [x, y] of [[-.345, .225], [.345, .225], [-.345, -.225], [.345, -.225]]) screw(head, x, y, .257);
  for (const sx of [-1, 1]) for (const dx of [0, .016]) add(head, box(.006, .14, .006, .002), M.panel, { x: sx * (.362 + dx), y: .0, z: .256, cast: false });
  add(head, box(.67, .41, .03, .13, 5), M.screen, { z: .255 });
  B.faceMat = phys({ map: faceTex['open:smile'], emissive: 0xffffff, emissiveMap: faceTex['open:smile'], emissiveIntensity: .95, roughness: .08, clearcoat: 1, clearcoatRoughness: .04 });
  add(head, roundRectGeo(.645, .385, .12), B.faceMat, { z: .2705, cast: false });
  // pink ear cups with vent slots
  for (const sx of [-1, 1]) {
    const ear = grp(head, sx * .455, -.01, 0);
    add(ear, box(.1, .27, .27, .05, 4), M.pink);
    for (const y of [-.06, -.02, .02, .06]) { add(ear, box(.07, .014, .01, .005), M.earSlot, { y, z: .133, cast: false }); add(ear, box(.01, .014, .15, .005), M.earSlot, { x: sx * .048, y, cast: false }); }
  }
  // antenna: top button, a metal spring, a glowing salmon X
  add(head, box(.13, .05, .12, .022), M.shell, { y: .3 });
  const helix = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU * 6; helix.push(V0(Math.cos(a) * .024, .32 + i / 120 * .15, Math.sin(a) * .024)); }
  add(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix), 240, .0055, 8), M.metal);
  const ant = grp(head, 0, .52, 0); B.ant = ant;
  add(ant, cap(.03, .1), M.antX, { rz: Math.PI / 4 }); add(ant, cap(.03, .1), M.antX, { rz: -Math.PI / 4 });
  // arms: metal shoulder ball, indigo upper arm with an orange stripe, metal elbow, indigo forearm, orange cuff, metal hand with orange fingertips
  B.arms = {};
  for (const [side, sx] of [['L', -1], ['R', 1]]) {
    const sh = grp(body, sx * .27, .6, 0);
    add(sh, sph(.056), M.metal);
    const upper = grp(sh);
    add(upper, cap(.042, .1), M.shell, { y: -.095 });
    add(upper, cyl(.0445, .0445, .022, 20), M.rim, { y: -.1 });
    const elbow = grp(upper, 0, -.19, 0);
    add(elbow, sph(.045), M.metal);
    add(elbow, cyl(.028, .028, .012, 20), M.metalDark, { x: sx * .042, rz: Math.PI / 2 });
    add(elbow, cap(.04, .08), M.shell, { y: -.085 });
    add(elbow, cyl(.05, .046, .045, 24), M.rim, { y: -.17 });
    if (side === 'L') { add(elbow, cyl(.044, .044, .03, 24), M.rubber, { y: -.07 }); add(elbow, cyl(.026, .026, .012, 24), std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .6 }), { y: -.07, z: .042, rx: Math.PI / 2 }); }
    const hand = grp(elbow, 0, -.22, 0);
    add(hand, box(.08, .08, .045, .018), M.handMetal);
    for (let i = -1; i <= 1; i++) { add(hand, cap(.013, .04), M.handMetal, { x: i * .025, y: -.062 }); add(hand, sph(.015, 12, 8), M.rim, { x: i * .025, y: -.09 }); }
    add(hand, cap(.013, .03), M.handMetal, { x: sx * -.05, y: -.02, rz: sx * -.6 }); add(hand, sph(.015, 12, 8), M.rim, { x: sx * -.064, y: -.042 });
    if (side === 'L') add(hand, sph(.011, 12, 8), glow(0x4fe0a6, 2.4), { x: .0, y: .012, z: .024, cast: false });
    const grip = grp(hand, 0, -.07, .0);
    B.arms[side] = { sh, upper, elbow, hand, grip };
  }
  B.root.traverse((o) => { if (o.isMesh && o.castShadow == null) o.castShadow = true; });
  return B;
}


export { THREE, TAU, std, phys, V0, glow, add, grp, box, cyl, sph, cap, tor, frameGeo, canvasTex, rr, roundRectGeo, COL, M, faceTex, buildFaces, buildBot };
