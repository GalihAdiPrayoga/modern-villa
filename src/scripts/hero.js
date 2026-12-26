import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import modelUrl from '../assets/modern-villa.glb?url';

const pin = document.querySelector('.pin'), stage = document.querySelector('.stage');
const plan = stage.querySelector('.plan'), nav = stage.querySelector('.nav');
const canvas = stage.querySelector('canvas'), clock = stage.querySelector('.clock'), time = clock.querySelector('.time'), arrows = stage.querySelector('.arrows');
const caps = [...stage.querySelectorAll('.cap')].map(el => ({ el, t: el.dataset.t.split(',').map(Number) }));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const { lerp, clamp, smoothstep, smootherstep } = THREE.MathUtils;

// --- Adegan ---
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;   // menjaga warna pucat tetap bersih
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 300);
const sky = new THREE.HemisphereLight('#eaf4ff', '#d8d2c6', 2);
const sun = new THREE.DirectionalLight('#fff', 2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = .04;
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 80 });
const lamps = [[-3.5, 2.6, .8], [2.4, 2.6, .6], [5.6, 2.8, 1], [4.8, 5.8, 1.6], [0, 5.8, 1.5]].map(p => {
  const l = new THREE.PointLight('#ffb765', 0, 9); l.position.set(...p); return l;
});
scene.add(sky, sun, sun.target, ...lamps);

const model = (await new GLTFLoader().loadAsync(modelUrl)).scene;
const part = Object.fromEntries(['Atap', 'Lantai2', 'TerasAtap', 'PintuDepan'].map(n => [n, model.getObjectByName(n)]));
let glass;
model.traverse(o => {
  if (!o.isMesh) return;
  o.castShadow = o.receiveShadow = o.material.name !== 'Kaca';
  if (o.material.name === 'Kaca') glass = o.material;
});
glass.emissive.set('#ffb04d');
scene.add(model);

// --- Label ruang: teks di titik `at`, panah menuju perabot di titik `to` (koordinat model, meter) ---
const svg = n => document.createElementNS('http://www.w3.org/2000/svg', n);
const names = JSON.parse(stage.dataset.rooms);   // teks sesuai bahasa halaman, dari i18n.js
const rooms = [
  { floor: 2, key: 'terrace', at: [-5.6, 5, -7], to: [-4.8, 4, .8] },
  { floor: 2, key: 'study', at: [.2, 7, -6.5], to: [2.2, 5.45, 2] },
  { floor: 2, key: 'kids', at: [9.4, 5, -5.2], to: [5.6, 4.1, -3] },
  { floor: 2, key: 'main', at: [6.6, .1, 6.4], to: [5.9, 4.1, 1.6] },
  { floor: 1, key: 'kitchen', at: [-4.4, 4, -7], to: [-3.7, 1.25, -2] },
  { floor: 1, key: 'bath', at: [3, 4, -7], to: [2.4, 2.3, -2.82] },
  { floor: 1, key: 'living', at: [-8.7, 1, 1.4], atTall: [-3.4, .1, 6.3], to: [-4.75, .8, -.1] },
  { floor: 1, key: 'dining', at: [6.2, .3, 5.4], to: [2.7, 1.1, .8] },
].map(r => {
  const el = Object.assign(document.createElement('div'), { className: 'room', innerHTML: `<b>${names[r.key][0]}</b>${names[r.key][1]}` });
  const line = svg('path'); line.setAttribute('marker-end', 'url(#tip)');
  stage.append(el); arrows.append(line);
  return { ...r, el, line, at: new THREE.Vector3(...r.at), atTall: new THREE.Vector3(...(r.atTall ?? r.at)), to: new THREE.Vector3(...r.to) };
});
const v3 = new THREE.Vector3();
const screen = p => { v3.copy(p).project(camera); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };

function drawRoom({ el, line, at, atTall, to, w, h }, v) {
  el.style.opacity = line.style.opacity = v;
  if (v <= 0) return;
  let [x, y] = screen(tall ? atTall : at); const [tx, ty] = screen(to);
  x = clamp(x, w / 2 + 12, W - w / 2 - 12); y = clamp(y, h / 2 + 12, H - h / 2 - 12);
  el.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px)`;
  // panah mulai dari tepi teks, melengkung sedikit, dan memanjang mengikuti v
  const dx = tx - x, dy = ty - y;
  const k = Math.min((w / 2 + 8) / Math.abs(dx || 1e-6), (h / 2 + 5) / Math.abs(dy || 1e-6), .9);
  const sx = x + dx * k, sy = y + dy * k, ex = lerp(sx, tx, v), ey = lerp(sy, ty, v);
  const bend = .12 * Math.sign(dx);
  line.setAttribute('d', `M${sx} ${sy}Q${(sx + ex) / 2 + (ey - sy) * bend} ${(sy + ey) / 2 - (ex - sx) * bend} ${ex} ${ey}`);
}

// --- Jalur kamera: satu kurva mulus lewat titik kunci, jadi tidak ada gerak berhenti-mulai ---
const path = [ // progres, putaran, kemiringan, jarak, target x, target y
  [0,    .55, .50, 1,    0,   2.4],
  [.10,  .36, .56, .98,  0,   2.5],
  [.22, -.12, .84, .84,  .6,  3.2],
  [.36, -.18, .88, .82,  .6,  3.2],
  [.50,  .02, .94, .78, -.3,  1],
  [.64,  .14, .94, .78, -.3,  1],
  [.80,  .42, .52, .98,  0,   2.4],
  [1,    .62, .44, .94,  0,   2.4],
];
const cam = new THREE.CubicInterpolant(path.map(k => k[0]), path.flatMap(k => k.slice(1)), 5, new Float32Array(5));

// jam pada progres scroll: subuh dilewati pelan, pagi ke siang lebih cepat
const hours = new THREE.LinearInterpolant([0, .05, .16, .3, 1], [4, 4.5, 6, 7.5, 12], 1, new Float32Array(1));

// lapisan naik dulu, baru melesat ke belakang sampai keluar layar
function lift(node, v) {
  node.position.set(0, 13 * v, -26 * v * v);
  node.visible = v < .999;
}

// --- Satu fungsi: progres scroll (0..END) -> seluruh keadaan adegan ---
const END = 1.62;                 // 0..1 = satu hari, 1..END = rumah menjadi denah
const TOP = 3.2;                  // tinggi puncak dinding lantai bawah; bidang tempat denah digambar
const DEG = Math.PI / 180;
const FREE = .03;                 // selama progres di bawah ini, hero bisa diputar
let intro = calm.matches ? 0 : 1; // 1..0: gerak pembuka, sekali saat halaman dibuka
let spin = 0, W = 1, H = 1, base = 50, tall = false;
function apply(p) {
  const roof = smootherstep(p, .09, .23) - smootherstep(p, .70, .82) + smootherstep(p, 1.08, 1.26);
  const upper = smootherstep(p, .37, .51) - smootherstep(p, .64, .76);
  const terrace = smootherstep(p, .39, .53) - smootherstep(p, .65, .775);
  lift(part.Atap, roof); lift(part.Lantai2, upper); lift(part.TerasAtap, terrace);
  part.PintuDepan.rotation.y = (smoothstep(p, .48, .56) - smoothstep(p, .66, .74)) * 1.4 + smoothstep(p, 1.3, 1.4) * Math.PI / 2;

  // menjadi denah: lantai atas bergeser ke sebelah lantai bawah (ke depan bila layar tinggi)
  const k = smootherstep(p, 1.1, 1.42), side = smootherstep(p, 1.2, 1.42);
  const [sx, sz] = tall ? [0, 13.2] : [15.5, 0];
  if (side) for (const n of [part.Lantai2, part.TerasAtap]) n.position.set(sx * side, 5 * Math.sin(Math.PI * side) + (TOP - 6.3) * side, sz * side);

  // malam -> subuh (hangat, matahari rendah) -> pagi -> siang (matahari tinggi)
  const night = 1 - smoothstep(p, .05, .16), dawn = smoothstep(p, .07, .14) - smoothstep(p, .2, .36), open = Math.max(roof, upper);
  const a = lerp(.32, 1.45, clamp((p - .06) / .9, 0, 1) ** .7);
  sun.position.set(Math.cos(a) * 24, Math.sin(a) * 22 + 2, 13 + open * 12).lerp(v3.set(-12, 20, 16), night).lerp(v3.set(sx * .5 - 7, 30, sz * .5 + 9), k);
  sun.target.position.set(sx * .5 * k, 0, sz * .5 * k);
  sun.color.set('#fffaf3').lerp(v3c.set('#ffb483'), dawn).lerp(v3c.set('#9db8ff'), night);
  sun.intensity = lerp(2.3, .45, night);
  sky.color.set('#eaf4ff').lerp(v3c.set('#ffe6d6'), dawn).lerp(v3c.set('#8a9bc0'), night);
  sky.intensity = lerp(2.1, .5, night);
  // lampu menyala bergantian saat halaman dibuka, lalu padam bergantian saat subuh
  lamps.forEach((l, i) => l.intensity = 30 * smoothstep(1 - intro, .25 + i * .12, .5 + i * .12) * (1 - smoothstep(p, .08 + i * .015, .13 + i * .015)));
  glass.emissiveIntensity = night * .55 * smoothstep(1 - intro, .3, 1);

  let [turn, tilt, dist, tx, ty] = cam.evaluate(Math.min(p, 1));
  if (calm.matches) turn = -.2;
  turn -= intro * .7;
  turn += spin * (1 - smootherstep(p, 0, .1));             // putaran pengunjung kembali ke jalur saat mulai scroll
  // tinggi bidang pandang (meter) diinterpolasi terpisah dari fov: fov menyempit = perspektif merata jadi denah
  const s = tall ? Math.min(W * .9 / 14.2, H * .7 / 25.2) : Math.min(W * .88 / 29.7, H * .6 / 12);   // px per meter
  const view = lerp(2 * base * (tall ? lerp(1, dist, .8) : dist) * Math.tan(13 * DEG), H / s, k);
  camera.fov = lerp(26, 3, smootherstep(p, 1.14, 1.42));
  const d = view / 2 / Math.tan(camera.fov / 2 * DEG);
  turn = lerp(turn, 0, k); tilt = lerp(tilt, Math.PI / 2 - 1e-4, k);
  tx = lerp(tx, tall ? .4 : 8.15, k); ty = lerp(ty, TOP, k);
  const tz = lerp(1, tall ? 6.6 : .9, k);
  camera.near = Math.max(1, d - 80); camera.far = d + 120;
  camera.setViewOffset(W, H, tall ? 0 : -W * .18 * (1 - k), tall ? H * .14 * (1 - k) : 0, W, H);   // ruang untuk teks
  camera.position.set(tx + Math.sin(turn) * d * Math.cos(tilt), ty * k + d * Math.sin(tilt), Math.cos(turn) * d * Math.cos(tilt) + tz);
  camera.lookAt(tx, ty, tz);
  camera.updateMatrixWorld();

  // garis denah menempel pada puncak dinding, lalu model 3D memudar
  plan.style.visibility = p > 1.4 ? 'visible' : 'hidden';
  if (p > 1.4) {
    const [ox, oy] = screen(v3.set(0, TOP, 0)), m = screen(v3.set(1, TOP, 0))[0] - ox;
    plan.children[0].setAttribute('transform', `translate(${ox} ${oy}) scale(${m})`);
    plan.children[1].setAttribute('transform', `translate(${ox + sx * m} ${oy + sz * m}) scale(${m})`);
    plan.style.setProperty('--draw', smoothstep(p, 1.41, 1.5));
    plan.style.setProperty('--ink-in', smoothstep(p, 1.48, 1.54));
  }
  canvas.style.opacity = 1 - smoothstep(p, 1.45, 1.53);
  clock.style.opacity = 1 - smoothstep(p, 1.06, 1.12);
  const free = p < FREE;
  stage.classList.toggle('free', free); canvas.tabIndex = free ? 0 : -1; nav.inert = p > .003;

  stage.style.setProperty('--night', night); stage.style.setProperty('--dawn', dawn);
  for (const { el, t } of caps) {
    const enter = smoothstep(p, t[0], t[0] + .035), leave = smoothstep(p, t[1], t[1] + .035), v = enter * (1 - leave);
    el.style.opacity = v; el.inert = v < .5;
    el.style.transform = calm.matches ? '' : `translateY(${(1 - enter) * 32 - leave * 32}px)`;
  }
  const show = { 2: [.21, .355], 1: [.51, .625] };
  rooms.forEach((r, i) => {                                // muncul bergantian
    const [s, e] = show[r.floor], n = (i % 4) * .008;
    drawRoom(r, smoothstep(p, s + n, s + n + .03) * (1 - smoothstep(p, e, e + .02)));
  });
  const m = Math.round(hours.evaluate(clamp(p, 0, 1))[0] * 60);
  time.textContent = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  clock.dataset.phase = m < 300 ? 'night' : m < 375 ? 'dawn' : m < 630 ? 'morning' : 'noon';   // batas: 05.00, 06.15, 10.30
  renderer.render(scene, camera);
}
const v3c = new THREE.Color();

// --- Scroll -> progres, dihaluskan; render hanya saat ada perubahan ---
const target = () => {
  const r = pin.getBoundingClientRect();
  return clamp(-r.top / (r.height - H), 0, 1) * END;
};
// --- Hero: putar model 360 derajat dengan geser atau tombol panah, selama belum di-scroll ---
let grab = null, speed = 0;       // speed = sisa dorongan setelah dilepas (radian/detik)
function rotate(by) {
  spin = Math.atan2(Math.sin(spin + by), Math.cos(spin + by));   // -180..180, jadi kembalinya lewat sisi terdekat
  canvas.setAttribute('aria-valuenow', Math.round(spin / DEG + 360) % 360);
  wake();
}
stage.addEventListener('pointerdown', e => {
  if (now >= FREE || e.button || !e.isPrimary || e.target.closest('a')) return;
  grab = { x: e.clientX, t: e.timeStamp }; speed = 0;
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', e => {
  if (!grab || !e.isPrimary) return;
  const by = (grab.x - e.clientX) / Math.min(W, 900) * Math.PI * 1.5, dt = Math.max(e.timeStamp - grab.t, 8) / 1000;
  speed = lerp(speed, clamp(by / dt, -3, 3), .4);
  grab = { x: e.clientX, t: e.timeStamp };
  rotate(by);
});
const release = e => {
  if (!grab || !e.isPrimary) return;
  if (calm.matches || e.timeStamp - grab.t > 80) speed = 0;
  grab = null; wake();
};
stage.addEventListener('pointerup', release);
stage.addEventListener('pointercancel', release);
canvas.addEventListener('keydown', e => {
  const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (by && now < FREE) { e.preventDefault(); speed = 0; rotate(by * 15 * DEG); }
});

let shown = 0, now = 0, last = 0, raf = 0, slow = 0, dpr = Math.min(devicePixelRatio, 2);
function tick(time) {
  const dt = Math.min((time - last) / 1000, .5), to = target(); last = time;
  // perangkat lambat: turunkan resolusi supaya gerakan tetap mulus
  slow = dt > .03 ? slow + 1 : 0;
  if (slow > 12 && dpr > 1) { dpr = Math.max(1, dpr - .5); slow = 0; renderer.setPixelRatio(dpr); }
  now = calm.matches ? to : THREE.MathUtils.damp(now, to, 8, dt);
  if (Math.abs(to - now) < .0002) now = to;
  if (speed && !grab) { rotate(speed * dt); speed *= Math.exp(-3 * dt); if (Math.abs(speed) < .02) speed = 0; }
  if (now > FREE) intro = 0;
  if (intro) { shown += dt; intro = 1 - smootherstep(shown, 0, 2.6); }
  apply(now);
  raf = !intro && now === to && (grab || !speed) ? 0 : requestAnimationFrame(tick);
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

function resize() {
  if (!stage.clientWidth || !stage.clientHeight) return;   // tab latar belakang belum punya ukuran
  W = stage.clientWidth; H = stage.clientHeight; tall = W < H;
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  base = tall ? Math.max(44, 38 / camera.aspect) : Math.max(50, 82 / camera.aspect);
  for (const r of rooms) { r.w = r.el.offsetWidth; r.h = r.el.offsetHeight; }
  now = target(); apply(now);
}
addEventListener('scroll', wake, { passive: true });
new ResizeObserver(resize).observe(stage);
document.fonts?.ready.then(resize);
wake();
