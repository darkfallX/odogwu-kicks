// The 3D shoes. One WebGL renderer draws every shoe and copies the picture into a
// small canvas on the page. The photo underneath stays until the 3D shoe is ready,
// and simply stays for good if 3D cannot run.

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const slots = new Set(), cache = {};
let T, renderer, scene, camera, ruler, shadow, sun, wall, started, broken = !!navigator.connection?.saveData;

const script = src => new Promise((ok, no) => {
  document.head.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: no }));
});

const start = () => started ||= (async () => {
  if (broken) throw new Error('3D is off');
  await script('vendor/three.min.js');
  T = window.THREE;
  renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.setClearColor(0, 0);
  renderer.domElement.addEventListener('webglcontextlost', giveUp);
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(18, 1, .1, 30);
  ruler = new T.OrthographicCamera(-1, 1, 1, -1, .1, 12);
  scene.add(new T.HemisphereLight(0xffffff, 0xcfcfcf, 2.5));
  const back = new T.DirectionalLight(0xffffff, .9);
  back.position.set(-2, 1.5, -2.5);
  scene.add(back);
  // The gallery light. It follows the pointer and throws the shoe's own shadow on the wall behind.
  sun = new T.DirectionalLight(0xffffff, 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(320, 320);
  sun.shadow.radius = 6;
  sun.shadow.blurSamples = 8;
  sun.shadow.bias = -.012; // stops the curved wall shading itself
  Object.assign(sun.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: .5, far: 7 });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;
  wall = new T.Mesh(cove(), new T.ShadowMaterial({ opacity: .17 }));
  wall.receiveShadow = true;
  scene.add(sun, sun.target, wall);
  shadow = softShadow();
})().catch(e => { broken = true; throw e; });

function giveUp() {
  broken = true;
  for (const s of [...slots]) s.fail();
}

// Floor and wall in one curved sheet, like a photo studio, so shadows bend without a seam.
function cove() {
  const line = [[1.1, 0]], bend = .34, back = -.62;
  for (let i = 0; i <= 14; i++) {
    const a = i / 14 * Math.PI / 2;
    line.push([back + bend - Math.sin(a) * bend, bend - Math.cos(a) * bend]);
  }
  line.push([back, 4]);
  const at = [], tri = [];
  line.forEach(([z, y], i) => {
    at.push(-3.5, y - .005, z, 3.5, y - .005, z);
    if (i) { const n = i * 2; tri.push(n - 2, n - 1, n, n, n - 1, n + 1); }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  geo.setIndex(tri);
  geo.computeVertexNormals();
  return geo;
}

function softShadow() {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = 256;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [at, a] of [[0, .62], [.45, .3], [.8, .05], [1, 0]]) g.addColorStop(at, `rgba(0,0,0,${a})`);
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new T.CanvasTexture(c);
}

const bytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer;

const load = id => cache[id] ||= (async () => {
  // Ask for the shoe's files while three.js is still on its way.
  Object.assign(new Image(), { crossOrigin: 'anonymous', src: `shoes/${id}.jpg` });
  const [d] = await Promise.all([
    fetch(`shoes/${id}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }),
    start()
  ]);
  const map = await new T.TextureLoader().loadAsync(`shoes/${id}.jpg`);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const geo = new T.BufferGeometry(), attr = (a, n) => new T.BufferAttribute(a, n, true);
  geo.setAttribute('position', attr(new Int16Array(bytes(d.p)), 3));
  geo.setAttribute('normal', attr(new Int8Array(bytes(d.n)), 3));
  geo.setAttribute('uv', attr(new Uint16Array(bytes(d.u)), 2));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(d.i)), 1));
  const shoe = new T.Mesh(geo, new T.MeshStandardMaterial({ map, roughness: .78, metalness: 0, side: T.DoubleSide }));
  shoe.scale.setScalar(32767 / 32000);
  shoe.castShadow = true;
  const floor = new T.Mesh(new T.PlaneGeometry(1.12, d.w * 1.6),
    new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, opacity: .8 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.004;
  floor.renderOrder = -1;
  const group = new T.Group();
  group.add(shoe, floor);
  group.userData = { height: d.h, width: d.w };
  group.visible = false;
  scene.add(group);
  return group;
})().catch(e => { delete cache[id]; throw e; });

// Keep memory low on phones: forget shoes that no slot is showing.
function trim() {
  for (const id of Object.keys(cache)) {
    if (Object.keys(cache).length < 7) return;
    if ([...slots].some(s => s.id === id || s.spin?.id === id)) continue;
    const old = cache[id];
    delete cache[id];
    old.then(group => {
      if ([...slots].some(s => s.group === group)) return;
      scene.remove(group);
      const { geometry, material } = group.children[0];
      geometry.dispose(); material.map.dispose(); material.dispose();
    }, () => {});
  }
}

const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
const FULL = Math.PI * 2;
const WIDE = 1.5;      // the canvas is wider than its slot, so a long shadow is never cut off
let most = 1.6e6;      // most pixels in one canvas; drops by itself on a slow computer

// Where the light stands, -1 left to 1 right. A mouse moves it; on touch screens, scrolling does.
let lamp = -.7;
if (!still) {
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { lamp = e.clientX / innerWidth * 2 - 1; wake(); } }, { passive: true });
  if (matchMedia('(hover: none)').matches) addEventListener('scroll', () => { lamp = Math.sin(scrollY / 420 - .4); wake(); }, { passive: true });
}

// The photos on screen load before any 3D does, so a slow connection never shows an empty
// room. Photos waiting to be scrolled to do not hold it up, and nor does a stuck one.
const photos = () => Promise.race([
  Promise.all([...document.images].filter(i => !i.complete && i.loading !== 'lazy').map(i => new Promise(r => ['load', 'error'].forEach(e => i.addEventListener(e, r))))),
  new Promise(r => setTimeout(r, 6000))
]);

export class Slot {
  // flat: { unit, left, base } in CSS pixels draws the shoe to measure, with no perspective.
  // ry, rx: turn and tilt. rest: the angle a colour change lands on. idle: slow spin speed.
  constructor(el, id, { ry = 0, rx = .1, rest = ry, zoom = 1, idle = 0, drag = false, speed = 3.2, flat = null, wide = flat ? 1 : WIDE, onFail } = {}) {
    Object.assign(this, { el, id, rest, idle, speed, flat, wide, onFail, ry, rx, zoom, toRy: ry, toRx: rx, toZoom: zoom, seen: true, stale: true, lamp: still ? lamp : 1.3 });
    this.shown = new Promise(r => this.ready = r);
    slots.add(this);
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-hidden', 'true');
    this.pen = this.canvas.getContext('2d');
    this.canvas.style.cssText = `left:${(1 - wide) * 50}%;width:${wide * 100}%`;
    el.append(this.canvas);
    sizes.observe(el);
    // Load a little early, but only draw what is really on screen.
    this.near = new IntersectionObserver(list => list.at(-1).isIntersecting && !this.group && this.show(this.id), { rootMargin: '100px 25%' });
    this.watch = new IntersectionObserver(list => { this.seen = list.at(-1).isIntersecting; wake(); });
    this.near.observe(el);
    this.watch.observe(el);
    if (drag) this.hold();
  }

  // A new canvas size is slow to make. While a box is on the move the old one is stretched
  // (render() allows for that), and the sharp one is made when it stops.
  fit(moving) {
    const w = this.el.offsetWidth * this.wide, h = this.el.offsetHeight;
    if (!w || !h) return;
    this.shape = w / h;
    clearTimeout(this.settle);
    if (moving && this.group && !this.flat) {
      this.settle = setTimeout(() => { if (!this.gone && this.fit()) paintAll([this]); }, 160);
      return this.stale = true;
    }
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(most / (w * h)));
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    return this.stale = true;
  }

  async show(id, spin) {
    this.id = id;
    try {
      await photos();
      const group = await load(id);
      if (this.id !== id || this.gone) return;
      if (spin && this.group && !still) {
        const to = Math.round((this.toRy - this.rest) / FULL) * FULL + this.rest + FULL;
        this.spin = { t: 0, from: this.ry, to, group };
      } else {
        this.group = group;
        this.paint();
        this.el.classList.add('on');
        this.ready(true);
      }
      trim();
      wake();
    } catch { this.fail(); }
  }

  fail() {
    if (this.gone) return;
    this.stop();
    this.el.classList.remove('on');
    this.ready(false);
    this.onFail?.();
  }

  turn(ry, rx = this.toRx, zoom = this.toZoom) {
    Object.assign(this, { toRy: ry, toRx: rx, toZoom: zoom, stale: true });
    if (still) Object.assign(this, { ry, rx, zoom });
    wake();
  }

  hold() {
    const { el } = this;
    let from = null;
    const touched = () => { this.idle = 0; el.classList.add('used'); };
    el.classList.add('hold');
    el.tabIndex = 0;
    el.addEventListener('pointerdown', e => {
      from = { x: e.clientX, y: e.clientY, ry: this.toRy, rx: this.toRx };
      try { el.setPointerCapture(e.pointerId); } catch {}
    });
    el.addEventListener('pointermove', e => {
      if (!from || this.gone) return;
      touched();
      this.spin = null;
      this.turn(from.ry + (e.clientX - from.x) / el.offsetWidth * 5.2,
        Math.max(-.1, Math.min(1.35, from.rx + (e.clientY - from.y) / 340)));
    });
    for (const end of ['pointerup', 'pointercancel']) el.addEventListener(end, () => from = null);
    el.addEventListener('keydown', e => {
      const by = { ArrowLeft: -.4, ArrowRight: .4 }[e.key];
      if (!by || this.gone) return;
      e.preventDefault();
      touched();
      this.turn(this.toRy + by);
    });
  }

  step(dt) {
    if (!this.group) return false;
    if (this.spin) {
      const s = this.spin;
      s.t += dt / 1.5;
      const at = ease(Math.min(1, s.t));
      this.ry = this.toRy = s.from + (s.to - s.from) * at;
      if (at > .5) this.group = s.group; // swap colours while the shoe is mid-turn
      if (s.t >= 1) this.spin = null;
      return true;
    }
    if (this.idle && !still) this.toRy += this.idle * dt;
    const f = 1 - Math.exp(-dt * this.speed);
    let moved = this.stale;
    for (const [now, to] of [['ry', 'toRy'], ['rx', 'toRx'], ['zoom', 'toZoom']]) {
      const gap = this[to] - this[now];
      if (Math.abs(gap) > .0004) { this[now] += gap * f; moved = true; }
    }
    if (Math.abs(lamp - this.lamp) > .002) { this.lamp += (lamp - this.lamp) * (1 - Math.exp(-dt * 2.4)); moved = true; }
    return moved;
  }

  paint() { paintAll([this]); }

  // Draw into the shared picture, `x` pixels from its left edge.
  render(x) {
    const { width: w, height: h } = this.canvas;
    renderer.setViewport(x, 0, w, h);
    renderer.setScissor(x, 0, w, h);
    this.group.visible = true;
    this.group.rotation.y = this.ry;
    sun.position.set(this.lamp * 2.6, 1.5, 2.9);
    wall.visible = this.rx < 1;
    renderer.render(scene, this.flat ? this.measure(w, h) : this.frame());
    this.group.visible = false;
    this.stale = false;
  }

  frame() {
    camera.aspect = this.shape;
    // Same framing as a 4:3 photo with object-fit: contain, so photo and 3D line up.
    const reach = 2 * Math.tan(camera.fov * Math.PI / 360);
    const d = Math.max(this.wide / camera.aspect, .75) / .88 / reach / this.zoom + .16;
    const mid = this.group.userData.height * .47;
    camera.position.set(0, mid + Math.sin(this.rx) * d, Math.cos(this.rx) * d);
    camera.lookAt(0, mid, 0);
    camera.updateProjectionMatrix();
    return camera;
  }

  // The heel sits exactly `left` pixels in, and the shoe is exactly `unit` pixels long.
  measure(w, h) {
    const k = w / this.el.offsetWidth, { unit, left, base } = this.flat, px = unit * this.zoom * k;
    const low = -this.group.userData.width / 2 * Math.sin(this.rx);
    ruler.left = -.5 - left * k / px;
    ruler.right = ruler.left + w / px;
    ruler.bottom = low - base * k / px;
    ruler.top = ruler.bottom + h / px;
    ruler.position.set(0, Math.sin(this.rx) * 4, Math.cos(this.rx) * 4);
    ruler.lookAt(0, 0, 0);
    ruler.updateProjectionMatrix();
    return ruler;
  }

  stop() {
    if (this.gone) return;
    this.gone = true;
    slots.delete(this);
    sizes.unobserve(this.el);
    this.near.disconnect();
    this.watch.disconnect();
    this.canvas.remove();
  }
}

// Every shoe on screen is drawn side by side in one picture, then copied out. Reading
// that picture is the slow part, so it happens once a frame and the picture stays small.
let roomy = 0;
const sizes = new ResizeObserver(list => {
  const changed = [...slots].filter(s => list.some(e => e.target === s.el) && s.fit(true));
  for (const s of changed) s.resized = true;
  paintAll(changed);
});

function paintAll(list) {
  list = list.filter(s => s.group && s.canvas.width && s.canvas.height && !s.gone);
  if (broken || !list.length) return;
  const w = list.reduce((sum, s) => sum + s.canvas.width, 0), h = Math.max(...list.map(s => s.canvas.height));
  const size = renderer.getSize(new T.Vector2());
  roomy = size.x * size.y > w * h * 1.4 ? roomy + 1 : 0;
  if (size.x < w || size.y < h || roomy > 12) { renderer.setSize(Math.ceil(w / 128) * 128, Math.ceil(h / 64) * 64, false); roomy = 0; }
  renderer.setScissorTest(true);
  let x = 0;
  for (const s of list) { s.render(x); x += s.canvas.width; }
  x = 0;
  for (const s of list) {
    const { width, height } = s.canvas;
    s.pen.clearRect(0, 0, width, height);
    s.pen.drawImage(renderer.domElement, x, renderer.domElement.height - height, width, height, 0, 0, width, height);
    x += width;
  }
}

let awake = false, last = 0, frames = 0, slow = 0;

// Smooth beats sharp: if most of a second's frames are late, draw fewer pixels from then on.
function keepUp(ms) {
  if (ms > 24) slow++;
  if (++frames < 50) return;
  const late = slow > 30;
  frames = slow = 0;
  if (!late || most < 8e5) return;
  most *= .7;
  renderer.setSize(1, 1, false);
  for (const s of slots) s.fit();
  paintAll([...slots].filter(s => s.seen));
}

function loop(now) {
  keepUp(now - last);
  const dt = Math.min(.05, (now - last) / 1000 || .016);
  last = now;
  let busy = false;
  const due = [];
  for (const s of slots) {
    if (!s.seen) continue;
    const moved = s.step(dt);
    // While its box is changing size, the resize itself redraws the shoe.
    if (moved && !s.resized) due.push(s);
    if (moved && s.resized) s.stale = true;
    s.resized = false;
    if (moved || (s.idle && !still && s.group)) busy = true;
  }
  paintAll(due);
  if (busy) requestAnimationFrame(loop); else awake = false;
}
function wake() {
  if (awake) return;
  awake = true;
  last = performance.now();
  requestAnimationFrame(loop);
}
