// xuMax.pk — MaxBot's clock studio (three.js)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const params = new URLSearchParams(location.search);
const TAU = Math.PI * 2, D2R = Math.PI / 180;

/* ------------------------------------------------------------------ helpers */
const std = (o) => new THREE.MeshStandardMaterial(o);
const phys = (o) => new THREE.MeshPhysicalMaterial(o);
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
function frameGeo(w, h, r, t, depth) {
  const rrect = (p, W, H, R) => { const x = -W / 2, y = -H / 2; p.moveTo(x + R, y); p.lineTo(x + W - R, y); p.quadraticCurveTo(x + W, y, x + W, y + R); p.lineTo(x + W, y + H - R); p.quadraticCurveTo(x + W, y + H, x + W - R, y + H); p.lineTo(x + R, y + H); p.quadraticCurveTo(x, y + H, x, y + H - R); p.lineTo(x, y + R); p.quadraticCurveTo(x, y, x + R, y); };
  const sh = new THREE.Shape(); rrect(sh, w, h, r);
  const hole = new THREE.Path(); rrect(hole, w - 2 * t, h - 2 * t, Math.max(.01, r - t)); sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -depth / 2); return g;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.draw = draw; t.userData.g = g;
  return t;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

/* ------------------------------------------------------------------ palette */
const COL = { ink: 0x05052a, navy: 0x0b0a44, indigo: 0x6340ff, or: 0xff6b45, or2: 0xff9a78, pink: 0xf9b8de, ok: 0x4fe0a6, lav: 0xb9b8e6 };
const M = {
  shell: phys({ color: 0x3427c6, roughness: .28, metalness: .05, clearcoat: 1, clearcoatRoughness: .1 }),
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

/* ------------------------------------------------------------------ renderer */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const coarse = matchMedia('(pointer: coarse)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping; // brand colours render exactly
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07062e);
scene.fog = new THREE.Fog(0x07062e, 16, 42);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .32;

const camera = new THREE.PerspectiveCamera(36, 16 / 9, .1, 120);

/* lights */
scene.add(new THREE.HemisphereLight(0x9d94ff, 0x0b0a44, .5));
const key = new THREE.DirectionalLight(0xfff1e6, 1.7);
key.position.set(7, 13, 9); key.castShadow = true;
key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
Object.assign(key.shadow.camera, { left: -12, right: 12, top: 10, bottom: -8, near: 1, far: 40 });
key.shadow.bias = -.0004; key.shadow.normalBias = .025; key.shadow.radius = 4;
scene.add(key);
const rimL = new THREE.DirectionalLight(0x6340ff, 1.2); rimL.position.set(-9, 7, -8); scene.add(rimL);
const fill = new THREE.DirectionalLight(0xff9a78, .35); fill.position.set(-6, 3, 10); scene.add(fill);

/* ------------------------------------------------------------------ room */
const floorTex = canvasTex(1024, 1024, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, '#1d1878'); gr.addColorStop(.12, '#15115f'); gr.addColorStop(.4, '#0b0940'); gr.addColorStop(1, '#07062e');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(160,150,255,.035)'; g.lineWidth = 1.5;
  for (let i = 0; i <= w; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
});
const floor = add(scene, new THREE.CircleGeometry(90, 128), std({ map: floorTex, roughness: .5, metalness: .15 }), { rx: -Math.PI / 2, cast: false });
// a round stage rug under the clock
add(scene, cyl(3.0, 3.0, .03, 96), std({ color: 0x1a1580, roughness: .8 }), { y: .015, z: -2.0, cast: false });
add(scene, tor(2.97, .03, TAU, 128), glow(0xff6b45, .9), { y: .03, z: -2.0, rx: Math.PI / 2, cast: false });

/* ------------------------------------------------------------------ textures */
const logoImg = new Image(); logoImg.src = 'logo.webp';
async function ready() {
  await Promise.all([logoImg.decode().catch(() => {}), document.fonts.load('700 64px Fredoka'), document.fonts.load('600 64px Fredoka'), document.fonts.load('500 64px Fredoka')]);
}
function dialTexture() {
  return canvasTex(2048, 2048, (g, N) => {
    const R = N / 2, s = R / 94; g.save(); g.translate(R, R);
    g.fillStyle = '#6340ff'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); // brand purple
    g.strokeStyle = '#ff6b45'; g.lineWidth = .8 * s; g.beginPath(); g.arc(0, 0, 91 * s, 0, TAU); g.stroke();
    g.strokeStyle = '#f5f4ff'; g.lineWidth = 2.2 * s; g.beginPath(); g.arc(0, 0, 63.2 * s, 0, TAU); g.stroke();
    g.fillStyle = '#0b0a44'; g.beginPath(); g.arc(0, 0, 62.1 * s, 0, TAU); g.fill(); // brand navy
    // logo, faded into the disc
    if (logoImg.naturalWidth) {
      const lw = 92 * s, lh = 69 * s, o = document.createElement('canvas'); o.width = lw; o.height = lh;
      const og = o.getContext('2d'); og.drawImage(logoImg, 0, 0, lw, lh);
      og.globalCompositeOperation = 'destination-in'; og.setTransform(lw, 0, 0, lh, 0, 0);
      const fg = og.createRadialGradient(.5, .52, 0, .5, .52, .56); fg.addColorStop(.62, '#fff'); fg.addColorStop(1, 'rgba(255,255,255,0)');
      og.fillStyle = fg; og.fillRect(0, 0, 1, 1);
      g.save(); g.beginPath(); g.arc(0, 0, 61.6 * s, 0, TAU); g.clip(); g.drawImage(o, -46 * s, -60 * s); g.restore();
    }
    g.setLineDash([1 * s, 2.4 * s]); g.strokeStyle = '#b9b8e6'; g.globalAlpha = .4; g.lineWidth = .5 * s; g.beginPath(); g.arc(0, 0, 58.5 * s, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * D2R, big = i % 5 === 0, r1 = (big ? 83.5 : 85.6) * s, r2 = 89 * s;
      g.strokeStyle = big ? '#ff9a78' : '#b9b8e6'; g.lineWidth = (big ? 2.2 : .8) * s; g.lineCap = 'round';
      g.beginPath(); g.moveTo(Math.sin(a) * r1, -Math.cos(a) * r1); g.lineTo(Math.sin(a) * r2, -Math.cos(a) * r2); g.stroke();
    }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let n = 1; n <= 12; n++) {
      const a = n * 30 * D2R, r = 75.5 * s;
      g.font = `600 ${(n % 3 ? 11.5 : 14) * s}px Fredoka`; g.fillStyle = '#f5f4ff';
      g.fillText(n, Math.sin(a) * r, -Math.cos(a) * r + .8 * s);
    }
    g.font = `700 ${12.5 * s}px Fredoka`; g.fillStyle = '#ff9a78'; g.fillText('Coming soon', 0, 31 * s);
    g.font = `500 ${5.6 * s}px Fredoka`; g.fillStyle = '#b9b8e6'; g.letterSpacing = `${1.6 * s}px`; g.fillText('XUMAX.PK', 0, 43 * s);
    g.restore();
  });
}

/* ------------------------------------------------------------------ the floor clock */
const CLOCK = { x: 0, z: -2.2, r: 2.25, cy: 2.72 };
const clock = grp(scene, CLOCK.x, 0, CLOCK.z);
const clockHands = {};
function buildClock() {
  const R = CLOCK.r, cy = CLOCK.cy;
  // plinth and feet
  const brandPurple = std({ color: 0x6340ff, roughness: .45, metalness: .1 }), brandNavy = std({ color: 0x0b0a44, roughness: .5, metalness: .3 });
  add(clock, box(3.6, .32, 1.5, .1), brandPurple, { y: .16 });
  add(clock, box(3.64, .04, 1.54, .02), glow(0xff6b45, 1.2), { y: .27 });
  add(clock, box(1.1, .55, .7, .08), brandNavy, { y: .55 });
  // back kickstand
  add(clock, box(.5, 2.4, .14, .06), M.metalDark, { y: 1.5, z: -.55, rx: -.32 });
  // body
  const face = grp(clock, 0, cy, 0);
  face.rotation.x = -.04;
  add(face, cyl(R + .16, R + .16, .42, 96), M.metal, { rx: Math.PI / 2 });
  add(face, cyl(R + .02, R + .02, .44, 96), brandNavy, { rx: Math.PI / 2, z: .005 });
  add(face, tor(R + .1, .09, TAU, 128), M.metal, { z: .23 });
  add(face, new THREE.CircleGeometry(R, 128), new THREE.MeshBasicMaterial({ map: dialTexture(), fog: false }), { z: .232, cast: false }); // unlit: the dial shows the exact brand colours
  // hands: groups pivot at the centre, pointing to 12 at rotation 0
  const handMat = phys({ color: 0xff6b45, metalness: .35, roughness: .25, clearcoat: 1, clearcoatRoughness: .1 });
  const mk = (len, w, z, m) => {
    const h = grp(face, 0, 0, z);
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, -len * .16); shape.lineTo(-w * .38, len * .92); shape.quadraticCurveTo(0, len * 1.02, w * .38, len * .92); shape.lineTo(w / 2, -len * .16); shape.quadraticCurveTo(0, -len * .2, -w / 2, -len * .16);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: .04, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3, curveSegments: 12 });
    add(h, geo, m, {});
    return h;
  };
  clockHands.h = mk(R * .5, .2, .25, handMat);
  clockHands.m = mk(R * .76, .13, .32, handMat);
  add(clockHands.m, sph(.055), handMat, { y: R * .745, z: .03 });
  clockHands.s = grp(face, 0, 0, .4);
  add(clockHands.s, box(.022, R * 1.04, .015, .005), glow(0xff3b1f, 1.1), { y: R * .36 });
  add(clockHands.s, cyl(.07, .07, .02, 32), glow(0xff3b1f, 1.1), { y: -R * .18, rx: Math.PI / 2 });
  add(face, sph(.12), M.metal, { z: .44 });
  add(face, sph(.045), glow(0xff6b45, 2), { z: .55 });
  clockHands.face = face;
  clockHands.len = R * .745;
}

/* ------------------------------------------------------------------ MaxBot */
// His face is drawn from the same SVG as the 2D MaxBot (visor area 30..90 x 30..66), so he looks the same everywhere.
const FACE_DEFS = `<defs>
<linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25217e"/><stop offset=".45" stop-color="#0a0838"/><stop offset="1" stop-color="#010019"/></linearGradient>
<radialGradient id="e" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fffaf5"/><stop offset=".35" stop-color="#ffc4a8"/><stop offset=".75" stop-color="#ff7a4d"/><stop offset="1" stop-color="#e2451e"/></radialGradient>
<radialGradient id="g"><stop offset="0" stop-color="#ff8a5c" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a5c" stop-opacity="0"/></radialGradient>
<linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1a6e"/><stop offset="1" stop-color="#0b0940"/></linearGradient></defs>`;
const EYES_OPEN = `<circle cx="48" cy="47" r="11" fill="url(#g)"/><circle cx="72" cy="47" r="11" fill="url(#g)"/>
<ellipse cx="48" cy="47" rx="6" ry="7" fill="url(#e)"/><ellipse cx="72" cy="47" rx="6" ry="7" fill="url(#e)"/>
<ellipse cx="48" cy="47.6" rx="4.2" ry="5" fill="none" stroke="#d2401c" stroke-width="1.2" opacity=".7"/><ellipse cx="72" cy="47.6" rx="4.2" ry="5" fill="none" stroke="#d2401c" stroke-width="1.2" opacity=".7"/>
<ellipse cx="48.3" cy="48" rx="2.2" ry="2.7" fill="#3b0c04" opacity=".85"/><ellipse cx="72.3" cy="48" rx="2.2" ry="2.7" fill="#3b0c04" opacity=".85"/>
<circle cx="46" cy="44.6" r="1.8" fill="#fff"/><circle cx="70" cy="44.6" r="1.8" fill="#fff"/>
<circle cx="50.3" cy="49.8" r=".8" fill="#fff" opacity=".85"/><circle cx="74.3" cy="49.8" r=".8" fill="#fff" opacity=".85"/>`;
const FACE_EYES = {
  open: EYES_OPEN,
  blink: EYES_OPEN + `<rect x="40.5" y="38.5" width="15" height="17.5" rx="6" fill="url(#l)"/><path d="M42.5 55.4h11" stroke="#6a60f4" stroke-width="1.1" stroke-linecap="round"/>
<rect x="64.5" y="38.5" width="15" height="17.5" rx="6" fill="url(#l)"/><path d="M66.5 55.4h11" stroke="#6a60f4" stroke-width="1.1" stroke-linecap="round"/>`,
  happy: `<circle cx="48" cy="46" r="9" fill="url(#g)"/><circle cx="72" cy="46" r="9" fill="url(#g)"/><path d="M41 50q7-9 14 0M65 50q7-9 14 0" fill="none" stroke="#ff9a78" stroke-width="3.4" stroke-linecap="round"/>`,
  sleep: `<path d="M41 47q7 5 14 0M65 47q7 5 14 0" fill="none" stroke="#8f86ff" stroke-width="3" stroke-linecap="round"/>`,
};
const FACE_MOUTH = {
  smile: `<path d="M52 58q8 6 16 0" fill="none" stroke="#f9b8de" stroke-width="3" stroke-linecap="round"/>`,
  o: `<ellipse cx="60" cy="59" rx="4" ry="5" fill="#2a0a1a" stroke="#f9b8de" stroke-width="2.4"/>`,
  flat: `<path d="M54 59.5h12" fill="none" stroke="#f9b8de" stroke-width="3" stroke-linecap="round"/>`,
};
const FACE_GLASS = `<ellipse cx="37" cy="58" rx="4" ry="2.2" fill="#f9b8de" opacity=".35"/><ellipse cx="83" cy="58" rx="4" ry="2.2" fill="#f9b8de" opacity=".35"/>
<path d="M35 34q14-3 30-1l-15 26q-9-1-14-6q-3-8-1-19z" fill="#fff" opacity=".06"/><path d="M71 32.5h5l-13 31h-4z" fill="#fff" opacity=".05"/>
<path d="M38 33.5q22-3 44 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".35"/>`;
const faceTex = {};
async function buildFaces() {
  const jobs = [];
  for (const e in FACE_EYES) for (const m in FACE_MOUTH) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 30 60 36" width="1000" height="600">${FACE_DEFS}<rect x="30" y="30" width="60" height="36" rx="14" fill="url(#v)"/>${FACE_EYES[e]}${FACE_MOUTH[m]}${FACE_GLASS}</svg>`;
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    jobs.push(img.decode().then(() => {
      const c = document.createElement('canvas'); c.width = 1000; c.height = 600; c.getContext('2d').drawImage(img, 0, 0);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faceTex[e + ':' + m] = t;
    }));
  }
  await Promise.all(jobs);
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
  // legs + feet (SVG: legs 13 wide from the hips at y122, orange feet 23 wide)
  B.legs = [];
  for (const sx of [-1, 1]) {
    const leg = grp(body, sx * .13, .28, 0);
    add(leg, cap(.062, .08), M.shell, { y: .19 - .28 });
    add(leg, cyl(.072, .072, .042, 24), M.metal, { y: .18 - .28 });
    add(leg, box(.23, .085, .2, .04), M.rim, { y: .055 - .28, z: .015 });
    add(leg, box(.232, .03, .204, .012), M.rubber, { y: .015 - .28, z: .015 });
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
  // torso
  add(body, box(.52, .42, .36, .13, 5), M.shell, { y: .45 });
  add(body, frameGeo(.535, .435, .15, .04, .07), M.rim, { y: .45, z: .0 });
  add(body, box(.33, .18, .03, .05), M.visor, { y: .43, z: .175 });
  [[-.088, 0xff6b45], [0, 0xf9b8de], [.088, 0x4fe0a6]].forEach(([x, c]) => add(body, box(.062, .075, .02, .015), glow(c, 1.6), { x, y: .43, z: .19 }));
  add(body, cyl(.09, .1, .1, 24), M.metal, { y: .71 });
  // head
  const head = grp(body, 0, 1.02, 0); B.head = head;
  add(head, box(.84, .6, .5, .22, 6), M.shell);
  add(head, frameGeo(.85, .61, .25, .045, .08), M.rim, { z: .0 });
  add(head, box(.68, .44, .06, .16, 5), M.visorFrame, { y: -.01, z: .235 });
  add(head, box(.62, .38, .06, .14, 5), M.visor, { z: .25 });
  B.faceMat = phys({ map: faceTex['open:smile'], emissive: 0xffffff, emissiveMap: faceTex['open:smile'], emissiveIntensity: .55, roughness: .12, clearcoat: 1, clearcoatRoughness: .05 });
  add(head, roundRectGeo(.6, .36, .14), B.faceMat, { z: .2815, cast: false });
  const earRib = std({ color: 0x8f3f6f, roughness: .5 });
  for (const sx of [-1, 1]) {
    add(head, cap(.07, .12), M.pink, { x: sx * .46 });
    for (const y of [.05, .015, -.02, -.055]) add(head, tor(.0705, .006, TAU, 28), earRib, { x: sx * .46, y, rx: Math.PI / 2, cast: false });
  }
  // antenna
  add(head, cyl(.05, .06, .04, 20), M.metal, { y: .31 });
  for (let i = 0; i < 4; i++) add(head, tor(.026, .008, TAU, 20), M.metal, { y: .345 + i * .022, rx: Math.PI / 2 + (i % 2 ? .25 : -.25) });
  const ant = grp(head, 0, .46, 0); B.ant = ant;
  const bulb = std({ color: 0xffb08a, emissive: 0xff6b45, emissiveIntensity: 2.2, roughness: .3 });
  add(ant, cap(.026, .1), bulb, { rz: Math.PI / 4 }); add(ant, cap(.026, .1), bulb, { rz: -Math.PI / 4 });
  // arms: shoulder → upper arm → elbow → forearm → hand
  B.arms = {};
  for (const [side, sx] of [['L', -1], ['R', 1]]) {
    const sh = grp(body, sx * .27, .58, 0);
    add(sh, sph(.068), M.metal);
    const upper = grp(sh);
    add(upper, cap(.046, .11), M.shell, { y: -.1 });
    const elbow = grp(upper, 0, -.19, 0);
    add(elbow, sph(.042), M.metal);
    add(elbow, cap(.043, .09), M.shell, { y: -.08 });
    add(elbow, sph(.052), M.rim, { y: -.165 });
    if (side === 'L') { add(elbow, cyl(.051, .051, .035, 24), M.rubber, { y: -.08 }); add(elbow, cyl(.03, .03, .012, 24), std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .6 }), { y: -.08, z: .05, rx: Math.PI / 2 }); }
    const hand = grp(elbow, 0, -.22, 0);
    add(hand, box(.085, .09, .05, .02), M.hand);
    for (let i = -1; i <= 1; i++) add(hand, cap(.014, .04), M.hand, { x: i * .026, y: -.065 });
    add(hand, cap(.014, .035), M.hand, { x: sx * -.05, y: -.02, rz: sx * -.6 });
    const grip = grp(hand, 0, -.07, .0);
    B.arms[side] = { sh, upper, elbow, hand, grip };
  }
  B.root.traverse((o) => { if (o.isMesh && o.castShadow == null) o.castShadow = true; });
  return B;
}

/* items MaxBot holds (attached to a hand's grip) */
function buildItems() {
  const I = {};
  const mug = new THREE.Group();
  add(mug, cyl(.05, .045, .11, 24), M.ceramic);
  add(mug, cyl(.051, .051, .025, 24), M.rim, { y: .005 });
  add(mug, cyl(.044, .044, .005, 24), M.coffee, { y: .052 });
  add(mug, tor(.03, .009, TAU, 20), M.ceramic, { x: .055 });
  I.mug = mug;
  const wrench = new THREE.Group();
  add(wrench, box(.03, .22, .015, .007), M.metal, { y: -.08 });
  add(wrench, tor(.035, .012, Math.PI * 1.5, 20), M.metal, { y: -.2, rz: Math.PI * .75 });
  I.wrench = wrench;
  const marker = new THREE.Group();
  add(marker, cyl(.014, .014, .13, 16), M.white, { y: -.04 }); add(marker, cyl(.015, .008, .03, 16), M.rim, { y: -.12 });
  I.marker = marker;
  const can = new THREE.Group();
  add(can, cyl(.07, .08, .16, 24), std({ color: 0x4fe0a6, roughness: .35, metalness: .2 }));
  add(can, cyl(.012, .02, .2, 12), std({ color: 0x4fe0a6, roughness: .35, metalness: .2 }), { x: .12, y: .05, rz: -1.0 });
  add(can, cyl(.03, .018, .03, 12), M.metal, { x: .205, y: .108, rz: -1.0 });
  add(can, tor(.06, .012, Math.PI, 20), std({ color: 0x4fe0a6, roughness: .35 }), { y: .08, rz: 0 });
  can.userData.spout = new THREE.Vector3(.215, .115, 0);
  I.can = can;
  const brush = new THREE.Group();
  add(brush, cyl(.01, .012, .2, 10), M.wood, { y: -.06 }); add(brush, cyl(.013, .013, .025, 10), M.metal, { y: -.17 });
  add(brush, new THREE.ConeGeometry(.014, .05, 10), std({ color: 0xff6b45, roughness: .6 }), { y: -.205, rx: Math.PI });
  I.brush = brush;
  const pal = new THREE.Group();
  const pg = new THREE.CircleGeometry(.12, 32); pg.rotateX(-Math.PI / 2);
  add(pal, pg, std({ color: 0xd8b48a, roughness: .7, side: THREE.DoubleSide }), { sx: 1.2 });
  [[0xff6b45, -.06, -.04], [0x4fe0a6, 0, -.07], [0x6340ff, .06, -.04], [0xf9b8de, .07, .03], [0xffc53d, -.07, .04]].forEach(([c, x, z]) => add(pal, sph(.018, 12, 8), std({ color: c, roughness: .4 }), { x, z, y: .004, sy: .35, cast: false }));
  I.palette = pal;
  I.dbL = new THREE.Group(); dumbbell(I.dbL, 0, 0, 0); I.dbR = new THREE.Group(); dumbbell(I.dbR, 0, 0, 0);
  I.mug2 = mug.clone();
  return I;
}

/* ------------------------------------------------------------------ stations */
const ST = {};
function station(id, x, z, ry) { const g = grp(scene, x, 0, z, ry); ST[id] = { id, g }; return ST[id]; }

function codeTexture() {
  return canvasTex(512, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b1866'); gr.addColorStop(1, '#03031c');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const cols = ['#ff6b45', '#8f86ff', '#4fe0a6', '#f9b8de', '#ffc53d', '#8f86ff', '#ff9a78', '#4fe0a6'];
    for (let i = 0; i < 9; i++) { g.fillStyle = cols[i % cols.length]; rr(g, 30 + (i % 3) * 26, 30 + i * 30, 120 + ((i * 73) % 220), 14, 7); g.fill(); }
    g.fillStyle = '#f5f4ff'; g.fillRect(30, 300 - 22, 12, 18);
  });
}
function buildDesk() {
  const S = station('desk', -4.1, .5, .38), g = S.g;
  const top = add(g, box(1.7, .06, .8, .025), M.desk, { y: .76 });
  for (const sx of [-1, 1]) add(g, box(.06, .74, .7, .02), M.indigoMatte, { x: sx * .78, y: .37 });
  add(g, box(1.5, .42, .03, .01), M.indigoMatte, { y: .5, z: .33 });
  add(g, box(1.52, .02, .035, .008), glow(0xff6b45, 1), { y: .72, z: .345 });
  // laptop facing MaxBot (back of the lid towards us)
  const lap = grp(g, .05, .79, -.2);
  add(lap, box(.5, .022, .34, .01), M.metal, { y: .011 });
  const lid = grp(lap, 0, .022, .16); lid.rotation.x = .26;
  add(lid, box(.5, .34, .016, .012), M.metal, { y: .17 });
  add(lid, new THREE.PlaneGeometry(.46, .3), std({ map: codeTexture(), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 }), { y: .17, z: -.0085, ry: Math.PI, cast: false });
  lid.children[1].material.emissiveMap = lid.children[1].material.map; lid.children[1].material.emissiveIntensity = 1.1;
  S.screenTex = lid.children[1].material.map; S.screenTex.wrapT = THREE.RepeatWrapping; S.screenLight = null;
  add(lid, cyl(.035, .035, .004, 32), glow(0xff6b45, 2.2), { y: .17, z: .0095, rx: Math.PI / 2, cast: false });
  const screenLight = new THREE.PointLight(0x8f86ff, .7, 1.6, 2); screenLight.position.set(.05, .98, -.48); g.add(screenLight);
  // mug, lamp, notebook
  const mug = buildItems().mug; mug.position.set(.42, .845, -.26); g.add(mug); S.mug = mug;
  add(g, box(.3, .02, .22, .006), std({ color: 0xffc53d, roughness: .6 }), { x: -.45, y: .8, z: .15, ry: .3 });
  const lamp = grp(g, -.42, .79, -.12, Math.PI);
  add(lamp, cyl(.09, .1, .03, 24), M.indigoMatte, { y: .015 });
  add(lamp, cyl(.012, .012, .42, 12), M.metal, { x: .05, y: .2, rz: -.25 });
  add(lamp, cyl(.012, .012, .32, 12), M.metal, { x: .2, y: .48, rz: -1.1 });
  add(lamp, cyl(.03, .11, .14, 24, true), phys({ color: 0xff6b45, side: THREE.DoubleSide, roughness: .3, clearcoat: 1 }), { x: .34, y: .52, rz: .5 });
  add(lamp, sph(.03), glow(0xfff1c4, 2.2), { x: .36, y: .48, cast: false });
  const spot = new THREE.SpotLight(0xffd9a8, 3, 3, .8, .6, 1.5); spot.position.set(-.78, 1.25, -.12); spot.target.position.set(-.5, .76, .15); g.add(spot, spot.target);
  // chair behind the desk
  const ch = grp(g, 0, 0, -.62);
  add(ch, box(.5, .07, .48, .03), M.rubber, { y: .5 });
  add(ch, box(.5, .55, .07, .04), M.rubber, { y: .85, z: -.24 });
  add(ch, cyl(.03, .03, .44, 12), M.metal, { y: .26 });
  for (let i = 0; i < 5; i++) add(ch, box(.03, .03, .32, .01), M.metal, { y: .05, ry: i * TAU / 5, z: 0 }).geometry.translate(0, 0, .16);
  S.seat = new THREE.Vector3(0, .54, -.62);
  return S;
}
function buildReel() {
  const S = station('reel', 3.9, -2.3, -.35), g = S.g;
  // ring light behind the spot
  const rl = grp(g, 0, 0, -.6);
  add(rl, cyl(.018, .018, 1.5, 12), M.metal, { y: .78 });
  for (let i = 0; i < 3; i++) { const l = add(rl, cyl(.014, .014, .55, 8), M.metal, { y: .22, ry: i * TAU / 3 }); l.rotation.z = .55; l.position.x = Math.cos(i * TAU / 3) * .12; l.position.z = Math.sin(i * TAU / 3) * .12; }
  add(rl, tor(.36, .045, TAU, 96), M.rubber, { y: 1.62 });
  add(rl, tor(.36, .03, TAU, 96), std({ color: 0xffffff, emissive: 0xfff4ea, emissiveIntensity: 3.4 }), { y: 1.62, z: .02, cast: false });
  const pl = new THREE.PointLight(0xfff1e0, 4, 4, 1.6); pl.position.set(0, 1.62, .25); rl.add(pl);
  // camera on a tripod, looking at the spot
  const cam = grp(g, -.95, 0, .95, Math.PI * .78);
  for (let i = 0; i < 3; i++) { const l = add(cam, cyl(.014, .014, 1.05, 8), M.metal, { y: .5 }); l.rotation.z = .22; l.rotation.y = i * TAU / 3; }
  add(cam, cyl(.03, .03, .1, 12), M.metal, { y: 1.02 });
  add(cam, box(.34, .22, .18, .04), M.rubber, { y: 1.18 });
  add(cam, cyl(.075, .085, .18, 32), M.black, { y: 1.18, z: .17, rx: Math.PI / 2 });
  add(cam, cyl(.06, .06, .01, 32), phys({ color: 0x2a2490, metalness: .4, roughness: .05, clearcoat: 1 }), { y: 1.18, z: .265, rx: Math.PI / 2, cast: false });
  S.rec = add(cam, sph(.02), glow(0xff3b3b, 3), { x: -.12, y: 1.27, z: .09, cast: false });
  add(cam, box(.18, .1, .02, .01), std({ map: canvasTex(128, 64, (gg, w, h) => { gg.fillStyle = '#05041c'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#4fe0a6'; gg.fillRect(12, 40, 80, 8); gg.fillStyle = '#ff9a78'; gg.font = '700 22px Fredoka'; gg.fillText('REC', 12, 28); }), emissive: 0xffffff, emissiveIntensity: .6 }), { y: 1.18, z: -.1, ry: Math.PI });
  // floor mark
  add(g, box(.5, .004, .06, 0), glow(0xff6b45, .9), { y: .004, ry: .78, cast: false }); add(g, box(.5, .004, .06, 0), glow(0xff6b45, .9), { y: .004, ry: -.78, cast: false });
  return S;
}
function boardTexture() {
  return canvasTex(1024, 620, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e6e4f6');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round';
    const boxT = (x, y, bw, bh, c, t, r = 22) => { g.strokeStyle = c; rr(g, x, y, bw, bh, r); g.stroke(); g.fillStyle = '#26245a'; g.font = '700 46px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + bw / 2, y + bh / 2 + 3); };
    const arrow = (pts, c = '#26245a') => { g.strokeStyle = c; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.lineTo(...p)); g.stroke(); const [a, b] = pts.slice(-2); const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); g.beginPath(); g.moveTo(b[0] - 26 * Math.cos(ang - .5), b[1] - 26 * Math.sin(ang - .5)); g.lineTo(...b); g.lineTo(b[0] - 26 * Math.cos(ang + .5), b[1] - 26 * Math.sin(ang + .5)); g.stroke(); };
    boxT(60, 70, 240, 110, '#ff6b45', 'IDEA'); arrow([[310, 125], [400, 125]]); boxT(410, 70, 260, 110, '#6340ff', 'BUILD');
    arrow([[680, 125], [820, 125], [820, 250]]);
    g.strokeStyle = '#1e9a62'; g.beginPath(); g.moveTo(820, 262); g.lineTo(920, 352); g.lineTo(820, 442); g.lineTo(720, 352); g.closePath(); g.stroke();
    g.fillStyle = '#26245a'; g.font = '700 40px Fredoka'; g.fillText('OK?', 820, 355);
    arrow([[710, 352], [560, 352]]); boxT(250, 300, 300, 110, '#d94a24', 'SHIP IT', 55);
    g.strokeStyle = '#f08ac0'; g.beginPath(); g.moveTo(820, 455); g.lineTo(820, 540); g.lineTo(120, 540); g.stroke();
    g.fillStyle = '#d94a24'; g.font = '700 40px Fredoka'; g.fillText('☕ repeat', 300, 500);
  });
}
function buildBoard() {
  const S = station('board', -3.9, -2.6, .3), g = S.g;
  for (const sx of [-1, 1]) {
    add(g, box(.05, 1.8, .05, .015), M.metal, { x: sx * .88, y: .92 });
    add(g, box(.08, .04, .55, .02), M.rubber, { x: sx * .88, y: .03 });
    for (const sz of [-1, 1]) add(g, cyl(.035, .035, .03, 16), M.black, { x: sx * .88, y: .035, z: sz * .25, rz: Math.PI / 2 });
  }
  add(g, box(1.84, 1.12, .05, .03), M.metal, { y: 1.35 });
  add(g, new THREE.PlaneGeometry(1.76, 1.04), std({ map: boardTexture(), roughness: .25, metalness: 0 }), { y: 1.35, z: .027, cast: false });
  add(g, box(1.5, .03, .1, .01), M.metal, { y: .78, z: .06 });
  add(g, cyl(.014, .014, .13, 12), M.rim, { x: .4, y: .805, z: .07, rz: Math.PI / 2 });
  add(g, cyl(.014, .014, .13, 12), glow(0x4fe0a6, .5), { x: .58, y: .805, z: .07, rz: Math.PI / 2 });
  return S;
}
function ladybug(parent, x, y, z, s = 1, ry = 0) {
  const b = grp(parent, x, y, z, ry); b.scale.setScalar(s);
  add(b, new THREE.SphereGeometry(.05, 24, 12, 0, TAU, 0, Math.PI / 2), M.red, { sy: .7 });
  add(b, sph(.024), M.black, { z: .05, y: .005 });
  for (const [px, pz] of [[-.022, .012], [.024, -.006], [-.014, -.026], [.016, .026]]) add(b, sph(.009), M.black, { x: px, y: .03, z: pz, sy: .4 });
  for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) add(b, cyl(.004, .004, .045, 6), M.black, { x: sx * .05, y: .0, z: (i - 1) * .025, rz: sx * 1.2 });
  return b;
}
function buildServer() {
  const S = station('server', 6.3, -2.7, -.5), g = S.g;
  add(g, box(.78, 2.0, .72, .04), M.dark, { y: 1.0 });
  add(g, box(.7, .03, .66, .01), M.metal, { y: 2.0 });
  const front = canvasTex(256, 640, (gg, w, h) => {
    gg.fillStyle = '#0a0830'; gg.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { const y = 18 + i * 77; gg.fillStyle = '#1b1866'; rr(gg, 12, y, w - 24, 64, 8); gg.fill(); gg.strokeStyle = '#2a2490'; gg.lineWidth = 3; gg.stroke(); gg.strokeStyle = '#2f2aa0'; for (let k = 0; k < 4; k++) { gg.beginPath(); gg.moveTo(28, y + 16 + k * 10); gg.lineTo(140, y + 16 + k * 10); gg.stroke(); } }
  });
  add(g, new THREE.PlaneGeometry(.7, 1.9), std({ map: front, roughness: .5, metalness: .3 }), { y: 1.0, z: .362, cast: false });
  S.leds = [];
  for (let i = 0; i < 8; i++) {
    const y = 1.95 - (18 + i * 77 + 32) / 640 * 1.9;
    const c = [0x4fe0a6, 0xff9a78, 0x4fe0a6][i % 3];
    S.leds.push(add(g, box(.03, .03, .01, .004), glow(c, 2.5), { x: .2, y, z: .37, cast: false }));
    S.leds.push(add(g, box(.03, .03, .01, .004), glow(i % 2 ? 0xff3b3b : 0x4fe0a6, 2.5), { x: .26, y, z: .37, cast: false }));
  }
  S.bugs = [ladybug(g, -.12, 1.35, .38, 1.3, 0), ladybug(g, .1, .9, .38, 1.3, .5), ladybug(g, -.05, .55, .38, 1.3, -.6)];
  S.bugs.forEach((b) => { b.rotation.x = Math.PI / 2; });
  return S;
}
function buildCoffee() {
  const S = station('coffee', -6.3, -2.4, .5), g = S.g;
  add(g, box(1.2, .9, .62, .03), M.indigoMatte, { y: .45 });
  add(g, box(1.26, .05, .68, .02), M.desk, { y: .925 });
  for (const sx of [-1, 1]) add(g, box(.56, .8, .01, .01), std({ color: 0x3a31cf, roughness: .5 }), { x: sx * .29, y: .45, z: .312 });
  for (const sx of [-1, 1]) add(g, cyl(.012, .012, .12, 12), M.metal, { x: sx * .05, y: .62, z: .33, rz: Math.PI / 2 });
  const mc = grp(g, .1, .95, -.03);
  add(mc, box(.5, .58, .42, .06), std({ color: 0x1d1a6e, roughness: .3, metalness: .5 }), { y: .29 });
  add(mc, box(.52, .06, .44, .03), M.metal, { y: .59 });
  add(mc, cyl(.09, .07, .2, 24), phys({ color: 0x5a2c14, transmission: .3, roughness: .2, transparent: true, opacity: .9 }), { x: -.12, y: .72 });
  add(mc, box(.2, .1, .01, .015), std({ map: canvasTex(128, 64, (gg, w, h) => { gg.fillStyle = '#05041c'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#ff9a78'; gg.font = '700 30px Fredoka'; gg.textAlign = 'center'; gg.fillText('☕ 2x', w / 2, 43); }), emissive: 0xffffff, emissiveIntensity: .9 }), { x: .1, y: .46, z: .215, cast: false });
  S.btn = add(mc, cyl(.025, .025, .02, 20), glow(0xff6b45, 1.6), { x: -.13, y: .46, z: .215, rx: Math.PI / 2 });
  add(mc, box(.2, .07, .12, .02), M.metal, { y: .3, z: .2 });
  add(mc, cyl(.018, .014, .05, 12), M.metal, { y: .245, z: .22 });
  add(mc, box(.24, .02, .16, .006), M.metal, { y: .02, z: .2 });
  const cup = buildItems().mug; cup.scale.setScalar(.9); cup.position.set(0, .085, .22); mc.add(cup); S.cup = cup;
  return S;
}
function buildBean() {
  const S = station('bean', -6.5, .6, .55), g = S.g;
  add(g, cyl(1.0, 1.0, .012, 64), std({ color: 0xf9b8de, roughness: .95 }), { y: .006, cast: false });
  const geo = new THREE.SphereGeometry(.62, 64, 40);
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let y = v.y; if (y < -.2) y = -.2 + (y + .2) * .15;        // flat bottom
    const back = Math.max(0, -v.z) * .55;                       // taller back
    const dent = Math.exp(-((v.x * v.x) / .08 + ((v.z - .05) ** 2) / .08)) * .22; // seat dent
    y = y * (.72 + back) - (y > 0 ? dent : 0);
    const wob = 1 + Math.sin(v.x * 9) * .015 + Math.sin(v.z * 11) * .015;
    p.setXYZ(i, v.x * 1.12 * wob, y + .2, v.z * wob);
  }
  geo.computeVertexNormals();
  add(g, geo, M.fabric, { y: .03 });
  S.seat = new THREE.Vector3(0, .5, .05);
  // side table with a mug
  const t = grp(g, .8, 0, .32);
  add(t, cyl(.2, .2, .03, 32), M.desk, { y: .45 }); add(t, cyl(.02, .02, .44, 12), M.metal, { y: .22 }); add(t, cyl(.14, .14, .02, 32), M.metal, { y: .01 });
  const m = buildItems().mug; m.position.set(0, .52, 0); t.add(m); S.mug = m;
  return S;
}
function leafGeo(len, wid) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(wid, len * .45, 0, len); s.quadraticCurveTo(-wid, len * .45, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 12); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -Math.abs(x) * .5 + Math.sin(y / len * Math.PI) * .04); }
  geo.computeVertexNormals(); return geo;
}
function buildPlant() {
  const S = station('plant', -2.5, 2.0, .2), g = S.g;
  add(g, cyl(.27, .2, .46, 40), M.terracotta, { y: .23 });
  add(g, tor(.27, .03, TAU, 40), M.rim, { y: .46, rx: Math.PI / 2 });
  add(g, cyl(.25, .25, .02, 32), std({ color: 0x3b2414, roughness: 1 }), { y: .44 });
  S.leaves = grp(g, 0, .45, 0);
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + (i % 2) * .3, tilt = .35 + (i % 3) * .2, len = .55 + (i % 4) * .12;
    const stem = grp(S.leaves, 0, 0, 0, a); stem.rotation.z = 0;
    const st = add(stem, cyl(.008, .012, len * .9, 8), M.stem, { y: len * .45 }); st.rotation.x = tilt; st.position.z = Math.sin(tilt) * len * .45; st.position.y = Math.cos(tilt) * len * .45;
    const lf = add(stem, leafGeo(len * .62, len * .3), M.green, { y: Math.cos(tilt) * len * .85, z: Math.sin(tilt) * len * .85, rx: tilt + .5 });
  }
  add(S.leaves, sph(.05), glow(0xf9b8de, .6), { y: .95, x: .08 }); add(S.leaves, sph(.022), glow(0xffc53d, 1), { y: .95, x: .08, z: .04 });
  return S;
}
function acScreenTexture() {
  const box = { state: 'broken' };
  const t = canvasTex(160, 80, (g, w, h) => {
    g.fillStyle = '#05052a'; rr(g, 0, 0, w, h, 14); g.fill();
    const st = box.state;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 50px Fredoka';
    g.fillStyle = st === 'ok' ? '#4fe0a6' : '#ff6b45'; g.fillText(st === 'ok' ? '22°' : 'E1', w / 2, h / 2 + 3);
  });
  t.userData.set = (state) => { if (box.state === state) return; box.state = state; t.userData.draw(t.userData.g, 160, 80); t.needsUpdate = true; };
  return t;
}
function buildAC(S, g) {
  // wall split AC above the leaking drain pipe
  const ac = grp(g, 0, 2.2, -.02); S.ac = ac;
  add(ac, box(1.06, .34, .27, .07, 4), M.white);
  add(ac, box(1.0, .012, .012, .004), glow(0xff6b45, 1.2), { y: .1, z: .136, cast: false });
  add(ac, box(.94, .055, .03, .02), std({ color: 0x0b0a44, roughness: .6 }), { y: -.11, z: .124 });
  S.flap = grp(ac, 0, -.085, .135);
  add(S.flap, box(.92, .016, .07, .006), M.white, { z: .03 });
  for (let i = 0; i < 9; i++) add(ac, box(.004, .04, .02, 0), M.metalDark, { x: -.4 + i * .1, y: -.11, z: .13, cast: false });
  S.acTex = acScreenTexture();
  add(ac, new THREE.PlaneGeometry(.15, .075), new THREE.MeshBasicMaterial({ map: S.acTex }), { x: .37, y: .02, z: .1355, cast: false });
  S.acLed = add(ac, sph(.012), glow(0xff6b45, 2.5), { x: .26, y: .02, z: .136, cast: false });
  add(ac, cyl(.03, .03, .01, 24), M.rim, { x: -.42, y: .02, z: .136, rx: Math.PI / 2, cast: false });
  for (const sx of [-1, 1]) add(ac, box(.06, .06, .05, .01), M.metalDark, { x: sx * .42, y: .19, z: -.1 });
  // cool air streaks (shown once it is fixed)
  S.air = grp(ac, 0, -.17, .2);
  const airMat = new THREE.MeshBasicMaterial({ color: 0xb9e6ff, transparent: true, opacity: .25, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 4; i++) add(S.air, new THREE.PlaneGeometry(.06, .35), airMat, { x: -.33 + i * .22, y: -.15, z: .08, rx: -.5, cast: false, recv: false });
  S.air.visible = false;
}
function buildPipe() {
  const S = station('pipe', 6.5, .2, -.7), g = S.g;
  add(g, box(1.3, 2.62, .12, .03), std({ color: 0x15115a, roughness: .8 }), { y: 1.31, z: -.2 });
  for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) add(g, box(.29, .2, .02, .02), std({ color: (r + c) % 2 ? 0x241e7e : 0x1f1a70, roughness: .85 }), { x: -.47 + c * .31 + (r % 2) * .15 - .07, y: .12 + r * .22, z: -.135, cast: false });
  const pm = M.metal;
  add(g, cyl(.07, .07, 1.06, 24), pm, { x: .1, y: 1.53, z: .05 });
  buildAC(S, g);
  add(g, cyl(.1, .1, .08, 24), M.metalDark, { x: .1, y: 1.0, z: .05 });
  add(g, cyl(.07, .07, .3, 24), pm, { x: .1, y: .8, z: .05 });
  add(g, tor(.15, .07, Math.PI / 2, 24), pm, { x: .25, y: .65, z: .05, rz: Math.PI });
  add(g, cyl(.07, .07, .5, 24), pm, { x: .62, y: .5, z: .05, rz: Math.PI / 2 });
  const wheel = grp(g, .1, 1.3, .16);
  add(wheel, tor(.1, .016, TAU, 32), glow(0xff6b45, .4)); add(wheel, box(.2, .02, .02, .008), M.rim); add(wheel, box(.02, .2, .02, .008), M.rim);
  add(g, cyl(.03, .03, .1, 12), M.metal, { x: .1, y: 1.3, z: .09, rx: Math.PI / 2 });
  S.drops = [0, 1, 2].map((i) => add(g, sph(.022), M.water, { x: .1, y: .9 - i * .2, z: .14, sy: 1.4, cast: false }));
  const bk = grp(g, .1, 0, .18);
  add(bk, cyl(.21, .17, .34, 32, true), std({ color: 0xffc53d, side: THREE.DoubleSide, roughness: .35, metalness: .3 }), { y: .17 });
  add(bk, cyl(.17, .17, .01, 32), M.bucket, { y: .005 });
  add(bk, cyl(.19, .19, .01, 32), M.water, { y: .25, cast: false });
  add(bk, tor(.21, .008, Math.PI, 24), M.metal, { y: .34 });
  add(g, cyl(.3, .3, .004, 32), phys({ color: 0x7fc8ff, roughness: .02, metalness: .2, transparent: true, opacity: .45 }), { x: .3, y: .003, z: .4, sx: 1.3, cast: false });
  return S;
}
function paintingTexture() {
  return canvasTex(512, 448, (g, w, h) => {
    g.fillStyle = '#fbfaff'; g.fillRect(0, 0, w, h);
    let gr = g.createLinearGradient(0, 0, 0, h * .7); gr.addColorStop(0, '#8f86ff'); gr.addColorStop(1, '#f9b8de');
    g.fillStyle = gr; g.globalAlpha = .85; g.fillRect(20, 20, w - 40, h * .62); g.globalAlpha = 1;
    g.fillStyle = '#ffc53d'; g.beginPath(); g.arc(360, 130, 54, 0, TAU); g.fill();
    g.fillStyle = '#4fe0a6'; g.beginPath(); g.moveTo(20, 330); g.quadraticCurveTo(160, 200, 290, 300); g.quadraticCurveTo(400, 240, w - 20, 290); g.lineTo(w - 20, h - 20); g.lineTo(20, h - 20); g.fill();
    g.fillStyle = '#1e9a62'; g.beginPath(); g.moveTo(20, 380); g.quadraticCurveTo(250, 300, w - 20, 370); g.lineTo(w - 20, h - 20); g.lineTo(20, h - 20); g.fill();
    g.strokeStyle = '#ff6b45'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(110, 360); g.lineTo(110, 300); g.stroke();
    g.fillStyle = '#ff6b45'; g.beginPath(); g.arc(110, 290, 18, 0, TAU); g.fill();
  });
}
function buildEasel() {
  const S = station('easel', 4.0, .5, -.4), g = S.g;
  const legM = M.wood;
  add(g, box(.05, 1.9, .05, .015), legM, { x: -.34, y: .92, rz: -.17 });
  add(g, box(.05, 1.9, .05, .015), legM, { x: .34, y: .92, rz: .17 });
  add(g, box(.05, 1.8, .05, .015), legM, { y: .86, z: -.36, rx: -.35 });
  add(g, box(.9, .05, .1, .015), legM, { y: .72, z: .04 });
  add(g, box(.86, .74, .04, .01), M.white, { y: 1.13, z: .05, rx: -.08 });
  add(g, new THREE.PlaneGeometry(.82, .7), std({ map: paintingTexture(), roughness: .7 }), { y: 1.13, z: .074, rx: -.08, cast: false });
  const st = grp(g, -.75, 0, .2);
  add(st, cyl(.2, .2, .03, 32), M.wood, { y: .5 }); for (let i = 0; i < 3; i++) { const l = add(st, cyl(.015, .015, .5, 8), M.metal, { y: .25 }); l.position.x = Math.cos(i * TAU / 3) * .1; l.position.z = Math.sin(i * TAU / 3) * .1; }
  [[0xff6b45, -.08], [0x4fe0a6, 0], [0x6340ff, .08]].forEach(([c, x]) => { add(st, cyl(.03, .03, .07, 16), M.ceramic, { x, y: .55, z: .05 }); add(st, cyl(.028, .028, .005, 16), std({ color: c, roughness: .3 }), { x, y: .587, z: .05 }); });
  return S;
}
function dumbbell(parent, x, y, z, r = .045) {
  const d = grp(parent, x, y, z);
  add(d, cyl(.015, .015, .26, 12), M.metal, { rz: Math.PI / 2 });
  for (const sx of [-1, 1]) add(d, cyl(r, r, .06, 20), M.rubber, { x: sx * .1, rz: Math.PI / 2 });
  return d;
}
function buildGym() {
  const S = station('gym', 2.9, 2.5, -.25), g = S.g;
  add(g, box(1.7, .04, .85, .02), M.indigoMatte, { y: .02 });
  add(g, box(1.72, .041, .06, .01), glow(0xff6b45, .9), { y: .021, z: .3 });
  const rack = grp(g, 1.15, 0, -.1, -.4);
  for (const sx of [-1, 1]) add(rack, box(.04, .7, .04, .01), M.metal, { x: sx * .2, y: .35 });
  add(rack, box(.44, .03, .25, .01), M.metal, { y: .32 }); add(rack, box(.44, .03, .25, .01), M.metal, { y: .62 });
  S.rackDb = [dumbbell(rack, 0, .37, 0), dumbbell(rack, 0, .67, 0, .04)];
  const kb = grp(g, -1.05, 0, .1);
  add(kb, sph(.13), M.rubber, { y: .13 }); add(kb, tor(.08, .02, Math.PI, 20), M.metal, { y: .24 });
  const bt = grp(g, -1.0, 0, -.3);
  add(bt, cyl(.05, .05, .24, 20), phys({ color: 0x7fc8ff, transmission: .5, roughness: .1, transparent: true, opacity: .85 }), { y: .12 });
  add(bt, cyl(.03, .035, .04, 16), M.rim, { y: .26 });
  return S;
}

/* ------------------------------------------------------------------ build all */
await ready();
await buildFaces();
buildClock();
const bot = buildBot(); scene.add(bot.root);
const items = buildItems();
[buildDesk, buildReel, buildBoard, buildServer, buildCoffee, buildBean, buildPlant, buildPipe, buildEasel, buildGym].forEach((f) => f());


/* ================================================================== behaviour */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const ease3 = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.random() * a.length | 0];
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const faceYaw = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const W = (S, x, y, z) => S.g.localToWorld(V(x, y, z));
const worldPos = (o) => o.getWorldPosition(V());
scene.updateMatrixWorld(true);

/* speech bubble */
const bub = document.getElementById('bub'); let bubT = 0;
function say(text, ms = 2600) { bub.innerHTML = text; bub.classList.add('show'); clearTimeout(bubT); bubT = setTimeout(() => bub.classList.remove('show'), ms); }

/* face */
const faceNow = { eyes: 'open', mouth: 'smile', blink: false };
function applyFace() {
  const e = faceNow.blink && faceNow.eyes === 'open' ? 'blink' : faceNow.eyes, t = faceTex[e + ':' + faceNow.mouth];
  if (bot.faceMat.map !== t) { bot.faceMat.map = t; bot.faceMat.emissiveMap = t; bot.faceMat.needsUpdate = true; }
}
function setFace(eyes, mouth) { if (eyes === faceNow.eyes && mouth === faceNow.mouth) return; faceNow.eyes = eyes; faceNow.mouth = mouth; applyFace(); }

/* two-bone arm IK in the body's space: T is where the wrist should go */
const L1 = .19, L2 = .22, DOWN = V(0, -1, 0);
const _a = V(), _b = V(), _c = V(), _n = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
function ikArm(side, T) {
  const A = bot.arms[side], S = A.sh.position, sx = side === 'L' ? -1 : 1;
  _a.subVectors(T, S); let d = _a.length(); if (d < 1e-4) return;
  _a.divideScalar(d); d = clamp(d, .08, L1 + L2 - .003);
  const ang = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  _b.set(sx * .55, -1, -.75);                       // the elbow points out, down and back
  _n.crossVectors(_a, _b); if (_n.lengthSq() < 1e-6) _n.set(1, 0, 0); _n.normalize();
  _c.copy(_a).applyAxisAngle(_n, ang);
  A.upper.quaternion.setFromUnitVectors(DOWN, _c);
  _b.copy(S).addScaledVector(_c, L1);                // the elbow
  _a.copy(T).sub(_b).normalize().applyQuaternion(_q.copy(A.upper.quaternion).invert());
  A.elbow.quaternion.setFromUnitVectors(DOWN, _a);
}
const REST = { L: V(-.34, .2, .07), R: V(.34, .2, .07) }, FLYP = { L: V(-.42, .32, -.12), R: V(.42, .32, -.12) };
const armCur = { L: REST.L.clone(), R: REST.R.clone() };
const held = { L: null, R: null };
function setItem(side, name) {
  if (held[side] === name) return; held[side] = name;
  const g = bot.arms[side].grip; g.clear(); g.quaternion.identity();
  if (name) g.add(items[name]);
}

/* bot body state */
const BOT = { pos: V(), yaw: 0, vel: V(), lean: 0, roll: 0, sit: 0, bean: 0, headY: 0, headX: 0, jet: 0 };
function freshPose() {
  return { L: null, R: null, Lw: null, Rw: null, itemL: null, itemR: null, upL: null, upR: null, eyes: 'open', mouth: 'smile', jets: false,
    sit: null, look: null, lean: 0, roll: 0, bob: 0, armK: 9 };
}

/* little effects */
const FX = [];
function spriteTex(draw) { const c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TEX = {
  z: spriteTex((g) => { g.font = '700 96px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b9b8e6'; g.fillText('z', 64, 70); }),
  ok: spriteTex((g) => { g.fillStyle = '#4fe0a6'; g.beginPath(); g.arc(64, 64, 54, 0, TAU); g.fill(); g.strokeStyle = '#05052a'; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(38, 66); g.lineTo(56, 84); g.lineTo(92, 44); g.stroke(); }),
};
const fxGeo = sph(1, 12, 8);
function fx(kind, pos, o = {}) {
  let m;
  if (kind === 'z' || kind === 'ok') { m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX[kind], transparent: true, depthWrite: false })); m.scale.setScalar(o.size || .16); }
  else {
    const col = { steam: 0xffffff, drop: 0x7fc8ff, sweat: 0xb9e6ff, spark: 0xffc53d }[kind];
    m = new THREE.Mesh(fxGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: kind === 'steam' ? .32 : .9, depthWrite: false }));
    m.scale.setScalar(o.size || .02);
  }
  m.position.copy(pos); scene.add(m);
  FX.push({ m, v: o.v || V(), g: o.g || 0, life: o.life || 1, t: 0, grow: o.grow || 0, a0: m.material.opacity, s0: m.scale.x });
}
function updateFX(dt) {
  for (let i = FX.length - 1; i >= 0; i--) {
    const f = FX[i]; f.t += dt; const k = f.t / f.life;
    if (k >= 1) { scene.remove(f.m); f.m.material.dispose(); FX.splice(i, 1); continue; }
    f.v.y += f.g * dt; f.m.position.addScaledVector(f.v, dt);
    f.m.scale.setScalar(f.s0 * (1 + f.grow * k)); f.m.material.opacity = f.a0 * (k < .8 ? 1 : (1 - k) / .2);
  }
}

/* ------------------------------------------------------------------ the props' own life */
const desk = ST.desk, reel = ST.reel, board = ST.board, server = ST.server, coffee = ST.coffee, bean = ST.bean, plant = ST.plant, pipe = ST.pipe, easel = ST.easel, gym = ST.gym;
server.bugs.forEach((b) => { b.userData.home = b.position.clone(); b.userData.alive = true; b.userData.hits = 0; b.userData.pop = 0; });
const liveBugs = () => server.bugs.filter((b) => b.userData.alive);
let rackBack = 0;
pipe.acBroken = true; pipe.leaking = true; let breakAt = 0;
const stream = add(coffee.cup.parent, cyl(.006, .006, .1, 8), M.coffee, { y: .2, z: .22, cast: false }); stream.visible = false;
function setAC(ok) { pipe.acBroken = !ok; pipe.acTex.userData.set(ok ? 'ok' : 'broken'); pipe.acLed.material.color.set(ok ? 0x4fe0a6 : 0xff6b45); pipe.acLed.material.emissive.set(ok ? 0x4fe0a6 : 0xff6b45); }
function propsTick(t, dt, pnow) {
  // rack bugs wriggle, or pop when bonked
  server.bugs.forEach((b, i) => {
    const u = b.userData;
    if (u.alive) { b.visible = true; b.scale.setScalar(1.3); b.rotation.z = Math.sin(t * 3 + i) * .6; b.position.x = u.home.x + Math.sin(t * .8 + i * 2) * .04; b.position.y = u.home.y + Math.cos(t * .6 + i) * .03; }
    else if (u.pop < 1) { u.pop = Math.min(1, u.pop + dt * 3); b.scale.setScalar(1.3 * (1 - ease(u.pop))); b.rotation.z += dt * 14; if (u.pop >= 1) b.visible = false; }
  });
  server.leds.forEach((l, i) => (l.visible = Math.sin(t * (2 + (i % 5)) + i * 1.7) > -.6));
  if (rackBack && pnow > rackBack && cur !== server) { server.bugs.forEach((b) => { b.userData.alive = true; b.userData.hits = 0; b.userData.pop = 0; }); rackBack = 0; }
  // AC and its leaking drain
  if (!pipe.acBroken && !pipe.leaking && !breakAt) breakAt = pnow + rnd(40000, 70000);
  if (breakAt && pnow > breakAt && cur !== pipe) { setAC(false); pipe.leaking = true; breakAt = 0; }
  pipe.flap.rotation.x = pipe.acBroken ? .05 : .35 + Math.sin(t * 1.3) * .25;
  pipe.air.visible = !pipe.acBroken; pipe.air.children.forEach((a, i) => (a.material.opacity = .12 + .12 * Math.sin(t * 3 + i)));
  pipe.acLed.visible = !pipe.acBroken || Math.floor(t * 2.5) % 2 === 0;
  pipe.drops.forEach((d, i) => { d.visible = pipe.leaking; const k = ((t * .9 + i / 3) % 1); d.position.y = .92 - k * k * .58; });
  // studio bits
  reel.rec.visible = Math.floor(t * 2) % 2 === 0;
  plant.leaves.rotation.z = Math.sin(t * .9) * .025; plant.leaves.rotation.x = Math.sin(t * .7) * .02;
}

/* ------------------------------------------------------------------ stations */
const sipCycle = (t, start, len) => { const k = (t % len) - start; return k; };
const STN = {
  desk: {
    S: desk, dur: [16, 26], say: ['Shipping features. Please hold.', 'Fixing one bug, making two.', 'Ctrl+S. Ctrl+S. Ctrl+S.', 'Who wrote this code? Oh. Me.'],
    spot: () => W(desk, 0, .34, -.62), yaw: () => desk.g.rotation.y,
    stop() { desk.mug.visible = true; },
    pose(t, P, dt) {
      P.sit = 'chair'; P.armK = 14;
      const k = sipCycle(t, 6, 10);           // 0..4 s of every 10 s: a sip
      if (k > 0 && k < 3.6) {
        if (k < .7 || k > 2.9) { P.Rw = worldPos(desk.mug).add(V(0, .03, 0)); desk.mug.visible = true; }
        else { desk.mug.visible = false; P.itemR = 'mug2'; P.upR = k > 1.1 && k < 2.6 ? .55 : 0; P.R = k > 1.1 && k < 2.6 ? V(.12, .86, .27) : V(.2, .55, .32); P.eyes = k > 1.1 && k < 2.6 ? 'happy' : 'open'; }
        P.L = V(-.13, .46 + .012 * Math.abs(Math.sin(t * 17)), .3);
      } else {
        P.L = V(-.13, .46 + .014 * Math.abs(Math.sin(t * 17)), .3); P.R = V(.13, .46 + .014 * Math.abs(Math.sin(t * 15 + 1)), .3);
        desk.screenTex.offset.y -= dt * .04;
      }
      P.look = W(desk, .05, .98, -.1);
    },
  },
  reel: {
    S: reel, dur: [12, 18], say: ['Hi guys, welcome back to my channel!', 'Don’t forget to like &amp; subscribe!', 'Take 47. Action!', 'Smash that bell. Gently.'],
    spot: () => W(reel, 0, 0, 0), yaw: () => faceYaw(W(reel, 0, 0, 0), W(reel, -.95, 0, .95)),
    pose(t, P) {
      const talk = t % 5 < 3.4;
      P.mouth = talk && Math.floor(t * 6) % 2 ? 'o' : 'smile'; P.eyes = t % 7 > 5.5 ? 'happy' : 'open';
      P.L = V(-.42, .62 + .12 * Math.sin(t * 2.4), .2); P.R = V(.42, .6 + .12 * Math.sin(t * 2.4 + 2), .22);
      if (t % 6 < 1.6) { P.R = V(.36 + .07 * Math.sin(t * 13), .96, .12); P.eyes = 'happy'; }
      P.bob = Math.sin(t * 2.4) * .012; P.look = W(reel, -.95, 1.2, .95);
    },
  },
  board: {
    S: board, dur: [12, 18], say: ['Step 1: coffee. Step 2: see step 1.', 'This flowchart is flawless.', 'Arrows. Lots of arrows.'],
    spot: () => W(board, -.98, .5, .5), yaw: () => faceYaw(W(board, -.98, 0, .5), W(board, -.25, 0, 0)),
    pose(t, P) {
      P.jets = true; P.itemR = 'marker'; P.armK = 7;
      const p = W(board, -.5 + .28 * Math.sin(t * 1.1), 1.28 + .2 * Math.sin(t * 2.3), .05);
      P.Rw = t % 6 > 4.8 ? null : p; if (t % 6 > 4.8) { P.eyes = 'happy'; P.R = V(.3, .9, .15); }
      P.L = V(-.36, .4, .1); P.look = p;
    },
  },
  server: {
    S: server, dur: [10, 14], say: ['Bugs! In MY server?', 'Bonk. Bonk. Fixed.', 'Who let the bugs in?'],
    can: () => liveBugs().length > 0,
    target() { const b = liveBugs()[0]; return b ? b : null; },
    spot() { const b = this.target(), h = b ? b.userData.home : V(0, 1.0, 0); const w = W(server, h.x + .55, 0, .95); w.y = server.g.localToWorld(h.clone()).y - .62; return w; },
    yaw() { const b = this.target(), h = b ? b.userData.home : V(0, 1, 0); return faceYaw(W(server, h.x + .55, 0, .95), W(server, h.x, 0, .3)); },
    start() { this.ph = 0; },
    pose(t, P, dt) {
      P.jets = true; P.itemR = 'wrench'; P.armK = 16;
      const b = this.target();
      if (!b) { P.eyes = 'happy'; P.R = V(.32, .95 + .05 * Math.sin(t * 9), .1); P.L = V(-.36, .5, .15); if (!this.doneAt) { this.doneAt = t; rackBack = performance.now() + rnd(30000, 55000); } if (t - this.doneAt > 1.6) endSoon(); return; }
      this.doneAt = 0;
      const prev = this.ph; this.ph = (this.ph + dt / .7) % 1;
      const hit = worldPos(b).add(new THREE.Vector3(.22, 0, .2).applyAxisAngle(V(0, 1, 0), server.g.rotation.y));
      P.Rw = this.ph < .5 ? null : hit; if (this.ph < .5) P.R = V(.34, .95, -.05);
      P.mouth = this.ph > .5 ? 'o' : 'smile'; P.look = worldPos(b);
      if (prev < .62 && this.ph >= .62) {
        fx('spark', worldPos(b), { v: V(rnd(-.6, .6), rnd(.3, 1), .5), g: -4, life: .35, size: .015 });
        if (++b.userData.hits >= 2) { b.userData.alive = false; fx('ok', worldPos(b).add(V(0, .1, .2)), { v: V(0, .5, 0), life: 1.1, size: .18 }); }
      }
    },
  },
  coffee: {
    S: coffee, dur: [13, 18], say: ['Fuel.', 'Coffee first, then the world.', 'Extra shot. Robot strength.'],
    spot: () => W(coffee, .66, .3, .62), yaw: () => faceYaw(W(coffee, .66, 0, .62), W(coffee, .05, 0, 0)),
    stop() { coffee.cup.visible = true; stream.visible = false; coffee.btn.material.emissiveIntensity = 1.6; },
    pose(t, P) {
      P.jets = true; const cupW = worldPos(coffee.cup);
      if (t < 1.4) { P.Rw = W(coffee, -.03, 1.41, .26); P.look = P.Rw; if (t > .9) coffee.btn.material.emissiveIntensity = 4; }
      else if (t < 4.6) { stream.visible = true; P.look = cupW; P.eyes = 'happy'; if (Math.random() < .2) fx('steam', cupW.clone().add(V(rnd(-.02, .02), .06, 0)), { v: V(0, .25, 0), life: 1.2, grow: 2, size: .02 }); coffee.btn.material.emissiveIntensity = 1.6; }
      else if (t < 5.6) { stream.visible = false; P.Rw = cupW.add(V(0, .03, 0)); if (t > 5.2) coffee.cup.visible = false; }
      else {
        coffee.cup.visible = false; P.itemR = 'mug2'; const k = (t - 5.6) % 3.4, up = k > .6 && k < 2.2;
        P.R = up ? V(.12, .86, .27) : V(.26, .5, .3); P.upR = up ? .55 : 0; P.eyes = up ? 'happy' : 'open';
        if (!up && Math.random() < .08) fx('steam', worldPos(bot.arms.R.grip).add(V(0, .08, 0)), { v: V(0, .2, 0), life: 1, grow: 2, size: .015 });
      }
    },
  },
  bean: {
    S: bean, dur: [14, 22], say: ['Zzz…', 'Just resting my circuits.', 'Five more minutes…'],
    spot: () => W(bean, .1, .3, .12), yaw: () => bean.g.rotation.y,
    stop() { bean.mug.visible = true; },
    start() { this.nz = 0; },
    pose(t, P) {
      P.sit = 'bean'; P.lean = -.32; P.eyes = 'sleep'; P.mouth = 'flat'; P.armK = 6;
      P.L = V(-.36, .3, .2); P.R = V(.36, .3, .2);
      const k = sipCycle(t, 7, 11);
      if (k > 0 && k < 3.4) {
        P.eyes = 'open'; P.mouth = 'smile';
        if (k < .8 || k > 2.7) { P.Rw = worldPos(bean.mug).add(V(0, .03, 0)); bean.mug.visible = true; }
        else { bean.mug.visible = false; P.itemR = 'mug2'; P.R = V(.12, .86, .27); P.upR = .55; P.eyes = 'happy'; }
      } else if (t > this.nz) { this.nz = t + 1.4; fx('z', worldPos(bot.head).add(V(.25, .35, 0)), { v: V(.12, .22, 0), life: 2.2, size: .14 }); }
    },
  },
  plant: {
    S: plant, dur: [11, 16], say: ['Grow, little buddy!', 'Hydration check.', 'Talking to plants is normal.'],
    spot: () => W(plant, .62, .32, .55), yaw: () => faceYaw(W(plant, .62, 0, .55), W(plant, 0, 0, 0)),
    pose(t, P) {
      P.jets = true; P.itemR = 'can'; P.armK = 6;
      const k = t % 4.2, pour = k > .8 && k < 3.2 ? ease(clamp((k - .8) / .5, 0, 1)) * ease(clamp((3.2 - k) / .5, 0, 1)) : 0;
      P.R = V(.24, .58 + pour * .08, .34); P.upR = { pour: pour * .75 }; P.L = V(-.34, .3, .12);
      P.look = W(plant, 0, .7, 0); P.eyes = pour > .5 ? 'happy' : 'open';
      if (pour > .6 && Math.random() < .5) { const sp = items.can.localToWorld(items.can.userData.spout.clone()); fx('drop', sp, { v: V(rnd(-.05, .05), -.2, rnd(-.05, .05)), g: -6, life: .45, size: .012 }); }
      plant.leaves.scale.y = 1 + pour * .03;
    },
  },
  pipe: {
    S: pipe, dur: [30, 30], say: ['Who installed this? Oh. Me.', 'Righty tighty!', 'AC first, then the leak.'],
    can: () => pipe.acBroken || pipe.leaking,
    phase: () => (pipe.acBroken ? 'ac' : pipe.leaking ? 'valve' : 'done'),
    spot() { const ph = this.phase(); return ph === 'ac' ? W(pipe, .5, 1.5, .78) : ph === 'valve' ? W(pipe, .48, .68, .75) : W(pipe, .55, .25, .9); },
    yaw() { const ph = this.phase(); return faceYaw(W(pipe, .5, 0, .78), W(pipe, ph === 'ac' ? .05 : .1, 0, .1)); },
    start() { this.t0 = 0; this.ph = null; },
    pose(t, P, dt) {
      P.jets = true; const ph = this.phase();
      if (ph !== this.ph) { this.ph = ph; this.t0 = t; }
      const k = t - this.t0;
      if (ph === 'ac') {
        P.itemR = 'wrench'; P.armK = 14; const hitP = W(pipe, .12, 2.1, .3);
        const sw = (k * 1.6) % 1; P.Rw = sw > .45 ? hitP : null; if (sw <= .45) P.R = V(.34, .95, .05);
        P.L = V(-.3, .85, .25); P.look = W(pipe, 0, 2.15, .1); P.mouth = 'o';
        if (sw > .55 && sw < .6 && k > .8) fx('spark', hitP, { v: V(rnd(-.6, .6), rnd(.2, .8), .4), g: -4, life: .3, size: .014 });
        if (k > 3.6 && BOT.pos.distanceTo(this.spot()) < .3) { setAC(true); fx('ok', W(pipe, .3, 2.45, .25), { v: V(0, .4, 0), life: 1.2, size: .2 }); say('AC fixed. Ahh, cool air.', 1800); }
      } else if (ph === 'valve') {
        P.armK = 12; const c = W(pipe, .1, 1.3, .2), a = k * 3;
        const off = (d) => new THREE.Vector3(Math.cos(a + d) * .09, Math.sin(a + d) * .09, 0).applyAxisAngle(V(0, 1, 0), pipe.g.rotation.y);
        P.Lw = c.clone().add(off(Math.PI)); P.Rw = c.clone().add(off(0));
        P.look = c; P.mouth = 'o';
        if (k > .6 && k < 3.4) wheelSpin(dt * 3);
        if (k > 3.4 && BOT.pos.distanceTo(this.spot()) < .3) { pipe.leaking = false; fx('ok', W(pipe, .25, 1.55, .3), { v: V(0, .4, 0), life: 1.2, size: .2 }); }
      } else { P.eyes = 'happy'; P.R = V(.3, .9, .2); P.L = V(-.3, .3, .1); if (k > 1.8) endSoon(); }
    },
  },
  easel: {
    S: easel, dur: [12, 18], say: ['A masterpiece in progress.', 'Happy little bugs.', 'Art is colourful debugging.'],
    spot: () => W(easel, .72, .3, .62), yaw: () => faceYaw(W(easel, .72, 0, .62), W(easel, 0, 0, 0)),
    pose(t, P) {
      P.jets = true; P.itemR = 'brush'; P.itemL = 'palette'; P.upL = 0; P.armK = 10;
      P.L = V(-.3, .45, .3);
      if (t % 7 > 5.4) { P.R = V(.3, .45, .2); P.eyes = 'happy'; P.look = W(easel, 0, 1.13, 0); return; }
      const p = W(easel, -.15 + .25 * Math.sin(t * .7), 1.12 + .18 * Math.sin(t * 1.3), .14), dab = .5 + .5 * Math.sin(t * 7);
      const sh = bot.arms.R.sh.getWorldPosition(V());
      P.Rw = sh.lerp(p, .82 + .18 * dab); P.look = p;
    },
  },
  gym: {
    S: gym, dur: [11, 16], say: ['One more rep!', 'Do robots need biceps? Yes.', 'Feel the burn. Literally.'],
    spot: () => W(gym, 0, .04, 0), yaw: () => gym.g.rotation.y,
    stop() { gym.rackDb.forEach((d) => (d.visible = true)); },
    start() { this.ns = 0; },
    pose(t, P) {
      gym.rackDb.forEach((d) => (d.visible = false));
      P.itemL = 'dbL'; P.itemR = 'dbR'; P.armK = 8;
      if (t % 9 > 6.5) { const up = .5 + .5 * Math.sin(t * 4); P.L = V(-.3, .62 + .3 * up, .06); P.R = V(.3, .62 + .3 * up, .06); P.mouth = up > .7 ? 'o' : 'smile'; P.bob = -.04 * (1 - up); }
      else { const c = Math.sin(t * 3.2); P.L = V(-.31, .3 + .34 * Math.max(0, c), .14 + .14 * Math.max(0, c)); P.R = V(.31, .3 + .34 * Math.max(0, -c), .14 + .14 * Math.max(0, -c)); P.mouth = Math.abs(c) > .8 ? 'o' : 'smile'; }
      P.eyes = t > 4 && t % 3 < 1 ? 'happy' : 'open';
      if (t > 3 && t > this.ns) { this.ns = t + .5; fx('sweat', worldPos(bot.head).add(V(rnd(-.4, .4), .25, .1)), { v: V(rnd(-.5, .5), .6, .2), g: -5, life: .7, size: .018 }); }
    },
  },
};
for (const id in STN) STN[id].id = id;
let wheel = null; pipe.g.traverse((o) => { if (!wheel && o.isGroup && o.children.length === 3 && o.position.y === 1.3) wheel = o; });
function wheelSpin(a) { if (wheel) wheel.rotation.z -= a; }

/* ------------------------------------------------------------------ scheduling */
let mode = 'work', cur = null, lastAct = null, curStart = 0, curEnd = 0, fly = null, clk = null, resume = null;
function endSoon() { curEnd = Math.min(curEnd, performance.now() + 300); }
function chooseNext() {
  const ids = Object.keys(STN).filter((id) => id !== lastAct && (!STN[id].can || STN[id].can()));
  if (liveBugs().length && lastAct !== 'server' && Math.random() < .3) return STN.server;
  if ((pipe.acBroken || pipe.leaking) && lastAct !== 'pipe' && Math.random() < .25) return STN.pipe;
  return STN[pick(ids)];
}
function startFly(toFn, yawFn, dur, then) { fly = { p0: BOT.pos.clone(), toFn, yawFn, t0: performance.now(), dur: dur * 1000, then }; mode = 'fly'; }
function goTo(S, pnow, keepMs) {
  if (cur && cur !== S && cur.stop) cur.stop();
  cur = S; lastAct = S.id;
  const dist = BOT.pos.distanceTo(S.spot());
  startFly(() => S.spot(), () => S.yaw(), clamp(dist / 3.4, 1.1, 2.8), (t) => arrive(S, t, keepMs));
}
function arrive(S, pnow, keepMs) {
  mode = 'work'; curStart = pnow;
  curEnd = pnow + (keepMs != null ? Math.max(keepMs, 3500) : rnd(S.dur[0], S.dur[1]) * 1000);
  if (S.start) S.start();
  if (keepMs == null && Math.random() < .55) say(pick(S.say));
}

/* ------------------------------------------------------------------ the clock and clock duty */
const PULL0 = 57.2;
function pullCurve(p) {
  if (p < .28) return .1 * Math.sin(p / .28 * Math.PI);   // a test tug
  if (p < .88) return 1.07 * ease((p - .28) / .6);         // the real pull, a touch too far
  return lerp(1.07, 1, ease((p - .88) / .12));             // settles on the minute
}
function clockAngles(now) {
  const d = new Date(now), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes(), h = d.getHours() % 12;
  const mp = !reduced && s >= PULL0 ? pullCurve((s - PULL0) / (60 - PULL0)) : 0;
  return { s: s * 6, m: (m + mp) * 6, h: (h + (m + mp) / 60) * 30, sec: s };
}
function setHands(a) { clockHands.s.rotation.z = -a.s * D2R; clockHands.m.rotation.z = -a.m * D2R; clockHands.h.rotation.z = -a.h * D2R; }
function grabSpot(deg) {
  const a = deg * D2R, T = clockHands.face.localToWorld(V(Math.sin(a) * clockHands.len, Math.cos(a) * clockHands.len, .36));
  const tan = V(Math.cos(a), -Math.sin(a), 0);           // the way the hand moves
  const root = T.clone().addScaledVector(tan, .34).add(V(0, -.6, .42)); root.y = Math.max(root.y, .08);
  return { root, T, yaw: Math.atan2(-tan.x * .9, 1), tan };
}
function startClock(now, B, pnow) {
  resume = cur ? { S: cur, left: mode === 'work' ? Math.max(0, curEnd - pnow) : null } : null;
  if (cur && cur.stop) cur.stop(); cur = null;
  clk = { B, phase: 'go' };
  say(pick(['Oh! Minute time!', 'Hold that thought.', 'Clock duty, brb!', 'Hands to move!']), 1800);
  const lead = Math.max(.6, (B - 3000 - now) / 1000), m = new Date(B - 1000).getMinutes();
  startFly(() => grabSpot(m * 6).root, () => grabSpot(m * 6).yaw, Math.min(lead, 2.4), () => { mode = 'clock'; clk.phase = 'hold'; });
}
function clockPose(a, now, P) {
  const g = grabSpot(a.m);
  if (now < clk.B) {
    BOT.pos.lerp(g.root, .5); BOT.yawWant = g.yaw;
    P.Lw = g.T; P.Rw = g.T; P.jets = true; P.mouth = 'o'; P.armK = 22; P.look = g.T;
    P.roll = clamp(g.tan.x, -1, 1) * (a.sec > PULL0 ? .14 : .05); P.lean = a.sec > PULL0 ? .08 : 0;
    if (a.sec >= PULL0) { P.bob = Math.sin(now / 55) * .008; P.eyes = a.sec > 59 ? 'happy' : 'open'; }
  } else {
    if (clk.phase !== 'watch') {
      clk.phase = 'watch';
      const tm = new Date(clk.B).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      setTimeout(() => say(pick([`<b>${tm}</b>. Right on time.`, `<b>${tm}</b> ✓`, `<b>${tm}</b>. Nailed it.`]), 2200), 450);
    }
    BOT.pos.lerp(g.root.clone().add(V(0, .18, .15)), .05); BOT.yawWant = g.yaw * .5;
    P.L = V(-.06, .82, .3); P.R = V(.36, .22, .05); P.jets = true; P.look = bot.arms.L.elbow.localToWorld(V(0, -.08, .05)); P.bob = Math.sin(now / 300) * .015;
  }
}

/* ------------------------------------------------------------------ applying a pose */
const _yawQ = new THREE.Quaternion(), _hq = new THREE.Quaternion(), Y = V(0, 1, 0), X = V(1, 0, 0);
function applyPose(P, dt, t) {
  // body
  BOT.sit = lerp(BOT.sit, P.sit === 'chair' ? 1 : 0, damp(6, dt)); BOT.bean = lerp(BOT.bean, P.sit === 'bean' ? 1 : 0, damp(6, dt));
  BOT.lean = lerp(BOT.lean, P.lean, damp(5, dt)); BOT.roll = lerp(BOT.roll, P.roll, damp(5, dt));
  BOT.jet = lerp(BOT.jet, P.jets ? 1 : 0, damp(8, dt));
  BOT.pos.y = Math.max(BOT.pos.y, 0); bot.root.position.copy(BOT.pos); bot.root.rotation.y = BOT.yaw;
  const hip = .3, ca = Math.cos(BOT.lean), sa = Math.sin(BOT.lean);
  bot.body.rotation.set(BOT.lean, 0, BOT.roll);
  bot.body.position.set(0, hip - (hip * ca) + P.bob + (P.jets ? Math.sin(t * 2.3) * .025 * BOT.jet : 0), -hip * sa);
  const legX = -1.45 * BOT.sit - 1.1 * BOT.bean + BOT.jet * (.12 + Math.sin(t * 2.3) * .05) * (1 - Math.max(BOT.sit, BOT.bean));
  bot.legs.forEach((l, i) => (l.rotation.x = legX + (BOT.bean > .5 ? (i ? .1 : -.1) : 0)));
  bot.jets.visible = BOT.jet > .05; bot.jets.scale.setScalar(Math.max(.05, BOT.jet)); bot.jetLight.intensity = 3 * BOT.jet;
  bot.jets.children.forEach((j, i) => (j.scale.y = .85 + Math.sin(t * 40 + i * 2) * .15));
  bot.jets.rotation.x = legX;
  // face
  setFace(P.eyes, P.mouth);
  // head looks at things
  bot.root.updateMatrixWorld(true);
  let hy = 0, hx = 0;
  if (P.look) { const l = bot.body.worldToLocal(P.look.clone()).sub(bot.head.position); hy = clamp(Math.atan2(l.x, Math.max(.05, l.z)), -.6, .6); hx = clamp(-Math.atan2(l.y, Math.hypot(l.x, l.z)), -.35, .35); }
  BOT.headY = lerp(BOT.headY, hy, damp(6, dt)); BOT.headX = lerp(BOT.headX, hx, damp(6, dt));
  bot.head.rotation.set(BOT.headX, BOT.headY, -BOT.roll * .3);
  bot.ant.rotation.z = Math.sin(t * 3) * .08 + BOT.roll * .5; bot.ant.rotation.x = BOT.lean * -.6;
  // arms
  for (const side of ['L', 'R']) {
    let want = P[side];
    const w = P[side + 'w']; if (w) want = bot.body.worldToLocal(w.clone());
    if (!want) want = P.jets && BOT.vel.length() > .6 ? FLYP[side] : REST[side];
    armCur[side].lerp(want, damp(P.armK, dt));
    ikArm(side, armCur[side]);
    setItem(side, P['item' + side]);
  }
  bot.root.updateMatrixWorld(true);
  // keep cups, cans and the palette upright
  for (const side of ['L', 'R']) {
    const up = P['up' + side], g = bot.arms[side].grip;
    if (up == null || !held[side]) continue;
    bot.arms[side].hand.getWorldQuaternion(_hq).invert();
    _yawQ.setFromAxisAngle(Y, BOT.yaw);
    if (typeof up === 'object') _yawQ.multiply(_q2.setFromAxisAngle(X, up.pour)).multiply(_q.setFromAxisAngle(Y, -Math.PI / 2));
    else if (up) _yawQ.multiply(_q2.setFromAxisAngle(X, -up));
    g.quaternion.copy(_hq.multiply(_yawQ));
  }
}

/* ------------------------------------------------------------------ camera */
const camState = { tx: 0, mx: 0, my: 0, px: 0, py: 0 };
addEventListener('pointermove', (e) => { camState.px = e.clientX / innerWidth * 2 - 1; camState.py = e.clientY / innerHeight * 2 - 1; });
const camView = params.get('cam');
const _tgt = V();
function placeCamera(dt, t) {
  const a = innerWidth / innerHeight, portrait = a < 1;
  if (camView === 'desk') { camera.fov = 30; camera.position.set(-2.6, 2.6, 5.4); camera.lookAt(-5.0, .95, 1.2); }
  else if (camView === 'right') { camera.fov = 32; camera.position.set(2.4, 3.0, 6.6); camera.lookAt(5.4, 1.25, -1.0); }
  else if (camView === 'bot') { camera.fov = 34; camera.position.copy(BOT.pos).add(V(1.3, 1.5, 3.1)); camera.lookAt(BOT.pos.x, BOT.pos.y + .8, BOT.pos.z); }
  else if (camView === 'clock') { camera.fov = 32; camera.position.set(1.8, 3.6, 7.8); camera.lookAt(-.4, 3.2, -1.6); }
  else {
    camera.fov = portrait ? 40 : 32;
    const halfW = portrait ? 3.3 : 7.3, hf = Math.atan(Math.tan(camera.fov * D2R / 2) * a);
    const dist = Math.max(portrait ? 9 : 11.2, halfW / Math.tan(hf));
    const want = portrait ? clamp(BOT.pos.x * .45, -3, 3) : clamp(BOT.pos.x * .07, -.45, .45);
    camState.tx = lerp(camState.tx, want, damp(portrait ? 1.4 : .8, dt));
    camState.mx = lerp(camState.mx, reduced ? 0 : camState.px, damp(2, dt)); camState.my = lerp(camState.my, reduced ? 0 : camState.py, damp(2, dt));
    const sway = reduced ? 0 : Math.sin(t * .07) * .35;
    _tgt.set(camState.tx, portrait ? 1.95 : 1.75, portrait ? -.4 : .1);
    camera.position.set(_tgt.x + .8 + sway + camState.mx * .6, _tgt.y + dist * (portrait ? .4 : .26) - camState.my * .3, _tgt.z + dist);
    camera.lookAt(_tgt);
  }
  camera.aspect = a; camera.updateProjectionMatrix();
}
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .4, .45, 1.15));
composer.addPass(new OutputPass());
function resize() { renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight); }
resize(); addEventListener('resize', resize);

/* bubble follows MaxBot's head */
const _p = V();
function placeBubble() {
  if (!bub.classList.contains('show')) return;
  _p.copy(BOT.pos).add(V(0, 1.78, 0)).project(camera);
  const x = clamp((_p.x + 1) / 2 * innerWidth, 90, innerWidth - 90), y = clamp((1 - _p.y) / 2 * innerHeight, 60, innerHeight - 10);
  bub.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
}

/* clicking MaxBot */
const ray = new THREE.Raycaster(), _m = new THREE.Vector2();
canvas.addEventListener('pointerdown', (e) => {
  _m.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(_m, camera);
  if (ray.intersectObject(bot.root, true).length) say(pick(['Hey! I’m working here.', 'Beep boop. Busy.', 'Tickles!', 'xuMax.pk is coming soon. I’m on it.']));
});

/* ------------------------------------------------------------------ main loop */
const want0 = (location.hash.match(/^#at=(\w+)/) || [])[1];
cur = STN[want0] || STN.desk; lastAct = cur.id;
BOT.pos.copy(cur.spot()); BOT.yaw = cur.yaw();
arrive(cur, performance.now()); if (reduced) curEnd = Infinity;
let last = performance.now(), blinkAt = 0;
document.addEventListener('visibilitychange', () => { last = performance.now(); });
function tick(pnow) {
  const dt = Math.min(.1, Math.max(0, (pnow - last) / 1000)); last = pnow;
  const t = pnow / 1000, now = Date.now(), a = clockAngles(now);
  setHands(a);
  propsTick(t, dt, pnow);
  const P = freshPose(); BOT.yawWant = BOT.yaw;
  // clock duty starts at :54
  if (!reduced) {
    const B = Math.ceil(now / 60000) * 60000;
    if (!clk && a.sec >= 54 && B - now > 300) startClock(now, B, pnow);
    if (clk && mode === 'clock' && now > clk.B + 2700) {
      clk = null;
      if (resume && resume.S && (!resume.S.can || resume.S.can())) goTo(resume.S, pnow, resume.left); else goTo(chooseNext(), pnow);
      resume = null;
    }
  }
  if (mode === 'fly' && fly) {
    const p = clamp((pnow - fly.t0) / fly.dur, 0, 1), e = ease3(p), to = fly.toFn(), p0 = fly.p0;
    const dist = p0.distanceTo(to), h = Math.min(1.8, .5 + dist * .22);
    const c1 = p0.clone().lerp(to, .2).add(V(0, h, 0)), c2 = p0.clone().lerp(to, .8).add(V(0, h * .75, 0));
    const u = 1 - e, np = p0.clone().multiplyScalar(u * u * u).addScaledVector(c1, 3 * u * u * e).addScaledVector(c2, 3 * u * e * e).addScaledVector(to, e * e * e);
    BOT.vel.copy(np).sub(BOT.pos).divideScalar(Math.max(dt, .001)); BOT.pos.copy(np);
    const sp = Math.hypot(BOT.vel.x, BOT.vel.z);
    BOT.yawWant = p > .72 || sp < .4 ? fly.yawFn() : Math.atan2(BOT.vel.x, BOT.vel.z);
    P.jets = true; P.lean = clamp(sp * .06, 0, .32); P.mouth = clk ? 'o' : 'smile'; P.armK = 6;
    if (p >= 1) { const th = fly.then; fly = null; BOT.vel.set(0, 0, 0); th(pnow); }
  } else if (mode === 'clock' && clk) {
    clockPose(a, now, P); BOT.vel.set(0, 0, 0);
  } else if (mode === 'work' && cur) {
    const tt = (pnow - curStart) / 1000;
    BOT.pos.lerp(cur.spot(), damp(4, dt)); BOT.yawWant = cur.yaw(); BOT.vel.set(0, 0, 0);
    cur.pose(tt, P, dt);
    if (!reduced && pnow > curEnd && !clk) goTo(chooseNext(), pnow);
  }
  BOT.yaw += angDiff(BOT.yaw, BOT.yawWant) * damp(mode === 'fly' ? 5 : 7, dt);
  if (pnow > blinkAt) { faceNow.blink = !faceNow.blink; blinkAt = pnow + (faceNow.blink ? 140 : rnd(2500, 5200)); applyFace(); }
  applyPose(P, dt, t);
  updateFX(dt);
  placeCamera(dt, t);
  composer.render();
  placeBubble();
  window.__bot = { mode, cur: cur && cur.id, clk: clk && clk.phase, x: BOT.pos.x, y: BOT.pos.y, z: BOT.pos.z, min: a.m };
  requestAnimationFrame(tick);
}
requestAnimationFrame((p) => { last = p; tick(p); document.getElementById('load').classList.add('gone'); window.__ready = true; });
