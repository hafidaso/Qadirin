import { watchScene } from './sceneVisibility';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PROVINCES } from '../data/provinces';
import shapesRaw from '../data/province_shapes.json';

const SHAPES = shapesRaw as unknown as Record<string, [number, number][][]>;
// Longitude is squeezed so that the country keeps its real proportions at 29° north.
const toX = (lon: number) => (lon + 7.5) * Math.cos((29 * Math.PI) / 180);
const toZ = (lat: number) => 29 - lat;
const HEIGHT = 3.4;
const BASE = 0.12;
const LOW = new THREE.Color('#f3f1e4');
const MIDDLE = new THREE.Color('#57b69a');
const HIGH = new THREE.Color('#054d45');
const GAP = new THREE.Color('#e4572e');
const OPEN = new THREE.Color('#f6b91a');

export type ProvinceState = 'served' | 'gap' | 'open';

interface Block {
  mesh: THREE.Mesh;
  pin: THREE.Mesh;
  cap: THREE.MeshStandardMaterial;
  side: THREE.MeshStandardMaterial;
  region: string;
  centre: THREE.Vector2;
  height: number;
  goal: { height: number; cap: THREE.Color; side: THREE.Color; pin: number };
}

export interface MoroccoModel {
  /** `load` is each region's people per centre as a share of today's highest value (0 to 1). */
  update(load: Record<string, number>, state: (province: string) => ProvinceState): void;
  focus(region: string): void;
  turn(radians: number): void;
  zoom(factor: number): void;
  dispose(): void;
}

function centreOf(ring: [number, number][]) {
  let area = 0, x = 0, y = 0;
  ring.forEach(([x1, y1], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length];
    const cross = x1 * y2 - x2 * y1;
    area += cross; x += (x1 + x2) * cross; y += (y1 + y2) * cross;
  });
  return { area: Math.abs(area), at: new THREE.Vector2(toX(x / (3 * area)), toZ(y / (3 * area))) };
}

/** Draws the country in `stage`. Throws when the browser has no WebGL. */
export function createMoroccoModel(
  stage: HTMLElement,
  labels: Record<string, HTMLElement | null>,
  on: { pick: (province: string) => void; hover: (province: string, x: number, y: number) => void },
): MoroccoModel {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true'); // the list beside the map offers the same actions
  stage.prepend(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9cfc6', 1.9));
  const sun = new THREE.DirectionalLight('#fff3dc', 2.6);
  sun.position.set(-11, 15, -5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 45 });
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: '#0b3b34', opacity: 0.22 }));
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  scene.add(table);

  const blocks = new Map<string, Block>();
  const pinShape = new THREE.CylinderGeometry(0.035, 0.035, 1, 10).translate(0, 0.5, 0);
  const headShape = new THREE.SphereGeometry(0.13, 20, 14);
  const pinPaint = new THREE.MeshStandardMaterial({ color: OPEN, roughness: 0.45, emissive: OPEN, emissiveIntensity: 0.25 });
  const line = new THREE.LineBasicMaterial({ color: '#12463f', transparent: true, opacity: 0.45 });
  for (const { nameFr, regionCode } of PROVINCES) {
    const rings = SHAPES[nameFr];
    const shapes = rings.map((ring) => new THREE.Shape(ring.map(([lon, lat]) => new THREE.Vector2(toX(lon), -toZ(lat)))));
    const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2);
    const cap = new THREE.MeshStandardMaterial({ color: LOW, roughness: 0.85 });
    const side = new THREE.MeshStandardMaterial({ color: LOW, roughness: 0.95 });
    const mesh = new THREE.Mesh(geometry, [cap, side]);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = nameFr;
    mesh.scale.y = 0.001;
    for (const ring of rings) {
      const points = ring.map(([lon, lat]) => new THREE.Vector3(toX(lon), 1.002, toZ(lat)));
      mesh.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), line));
    }
    const centre = rings.map(centreOf).sort((a, b) => b.area - a.area)[0].at;
    const pin = new THREE.Mesh(pinShape, pinPaint);
    const head = new THREE.Mesh(headShape, pinPaint);
    head.name = 'head';
    pin.add(head);
    pin.castShadow = head.castShadow = true;
    pin.position.set(centre.x, 0, centre.y);
    pin.scale.y = 0.001;
    pin.visible = false;
    scene.add(mesh, pin);
    blocks.set(nameFr, { mesh, pin, cap, side, region: regionCode, centre, height: 0, goal: { height: BASE, cap: LOW.clone(), side: LOW.clone(), pin: 0 } });
  }
  const meshes = [...blocks.values()].map((b) => b.mesh);

  const regionBox = (code: string) => {
    const box = new THREE.Box2();
    for (const b of blocks.values()) if (b.region === code) for (const ring of SHAPES[b.mesh.name]) for (const [lon, lat] of ring) box.expandByPoint(new THREE.Vector2(toX(lon), toZ(lat)));
    return box;
  };
  const anchors = Object.keys(labels).map((code) => {
    const own = [...blocks.values()].filter((b) => b.region === code);
    const middle = regionBox(code).getCenter(new THREE.Vector2());
    return { code, block: own.sort((a, b) => a.centre.distanceTo(middle) - b.centre.distanceTo(middle))[0] };
  });

  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = controls.enablePan = false;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = 1.3;
  canvas.style.touchAction = 'pan-y'; // a vertical swipe must still scroll the page

  const flight = { target: new THREE.Vector3(), position: new THREE.Vector3(), active: false };
  const probe = new THREE.PerspectiveCamera();
  /** Fills the stage with a region, or with the country when `region` is empty. */
  const place = (region: string) => {
    const corners = [...blocks.values()].filter((b) => !region || b.region === region).flatMap((b) =>
      SHAPES[b.mesh.name].flat().filter((_, i) => i % 4 === 0).flatMap(([lon, lat]) => [0, Math.max(0.4, b.goal.height)].map((y) => new THREE.Vector3(toX(lon), y, toZ(lat)))));
    // A slight turn on a wide stage: it fills the width and keeps the country easy to recognise.
    const turn = camera.aspect > 1 ? 0.3 : 0.1;
    const direction = new THREE.Vector3(Math.sin(turn) * 0.7, 0.85, Math.cos(turn) * 0.7).normalize();
    probe.copy(camera);
    const target = new THREE.Box3().setFromPoints(corners).getCenter(new THREE.Vector3());
    let distance = 20;
    const p = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      probe.position.copy(target).addScaledVector(direction, distance);
      probe.lookAt(target);
      probe.updateMatrixWorld();
      const seen = new THREE.Box2();
      for (const c of corners) { p.copy(c).project(probe); seen.expandByPoint(new THREE.Vector2(p.x, p.y)); }
      const middle = seen.getCenter(new THREE.Vector2());
      const size = seen.getSize(new THREE.Vector2());
      const half = Math.tan((camera.fov * Math.PI) / 360) * distance;
      target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(probe.matrixWorld, 0), middle.x * half * camera.aspect);
      target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(probe.matrixWorld, 1), middle.y * half);
      distance = Math.max(region ? 7 : 5, distance * Math.max(size.x / 1.8, size.y / 1.76));
    }
    flight.target.copy(target);
    flight.position.copy(target).addScaledVector(direction, distance);
    flight.active = true;
  };

  let frame = 0;
  let last = 0;
  let visible = true;
  const visibility = watchScene(stage, inView => {
    if (frame === -1) return;
    visible = inView;
    if (visible) wake();
    else { cancelAnimationFrame(frame); frame = 0; }
  });
  const wake = () => { if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };

  const drawLabels = () => {
    const { clientWidth: w, clientHeight: h } = stage;
    const taken: [number, number, number, number][] = [];
    const tools = stage.querySelector<HTMLElement>('.model-tools');
    if (tools) {
      const x = tools.offsetLeft, y = tools.offsetTop;
      taken.push([x - 4, y - 4, x + tools.offsetWidth + 4, y + tools.offsetHeight + 4]);
    }
    const v = new THREE.Vector3();
    [...anchors]
      .sort((a, b) => Number(b.code === focused) - Number(a.code === focused) || b.block.height - a.block.height)
      .forEach(({ code, block }) => {
        const el = labels[code];
        if (!el) return;
        v.set(block.centre.x, block.height + 0.15, block.centre.y).project(camera);
        const x = ((v.x + 1) / 2) * w, y = ((1 - v.y) / 2) * h;
        const box: [number, number, number, number] = [x - el.offsetWidth / 2, y - el.offsetHeight, x + el.offsetWidth / 2, y];
        const hidden = box[0] < 0 || box[2] > w || box[1] < 0 || box[3] > h || taken.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]);
        if (!hidden) taken.push(box);
        el.style.visibility = hidden ? 'hidden' : 'visible';
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      });
  };

  function draw(now: number) {
    const k = still ? 1 : 1 - Math.exp(-Math.min(0.05, (now - last) / 1000) * 3.2);
    last = now;
    let moving = false;
    for (const b of blocks.values()) {
      const { goal } = b;
      const pin = b.pin.scale.y > 0.01 ? b.pin.scale.y : 0;
      if (Math.abs(goal.height - b.height) > 0.002 || Math.abs(goal.pin - pin) > 0.004) moving = true;
      b.height += (goal.height - b.height) * k;
      b.mesh.scale.y = Math.max(0.001, b.height);
      b.cap.color.lerp(goal.cap, k);
      b.side.color.lerp(goal.side, k);
      const size = pin + (goal.pin - pin) * k;
      b.pin.visible = size > 0.02;
      b.pin.scale.y = Math.max(0.001, size);
      b.pin.position.y = b.height;
      const head = b.pin.children[0];
      head.position.y = 1;
      head.scale.y = 1 / Math.max(0.05, size);
    }
    if (flight.active) {
      controls.target.lerp(flight.target, k);
      camera.position.lerp(flight.position, k);
      if (camera.position.distanceTo(flight.position) < 0.01) flight.active = false;
    }
    controls.update();
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    drawLabels();
    frame = moving || flight.active ? requestAnimationFrame(draw) : 0;
  }
  let focused = '';
  controls.addEventListener('start', () => { flight.active = false; });
  controls.addEventListener('change', wake);

  const ray = new THREE.Raycaster();
  const provinceAt = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    return ray.intersectObjects(meshes, false)[0]?.object.name ?? '';
  };
  let down = [0, 0];
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const name = provinceAt(e);
    if (name) on.pick(name);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const name = e.buttons ? '' : provinceAt(e);
    canvas.style.cursor = name ? 'pointer' : 'grab';
    on.hover(name, e.offsetX, e.offsetY);
  });
  canvas.addEventListener('pointerleave', () => on.hover('', 0, 0));

  let ready = false;
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    place(focused);
    if (!ready) {
      // One entrance: the camera comes down while the regions rise.
      camera.position.copy(flight.position).add(new THREE.Vector3(5, 13, -3));
      controls.target.copy(flight.target);
      ready = true;
    }
    wake();
  });
  resize.observe(stage);

  return {
    update(load, state) {
      for (const [name, b] of blocks) {
        const s = state(name);
        b.goal.height = BASE + load[b.region] * HEIGHT;
        const tone = Math.sqrt(load[b.region]);
        b.goal.side.lerpColors(...(tone < 0.55 ? [LOW, MIDDLE, tone / 0.55] as const : [MIDDLE, HIGH, (tone - 0.55) / 0.45] as const));
        b.goal.cap.copy(s === 'gap' ? GAP : s === 'open' ? OPEN : b.goal.side);
        b.goal.pin = s === 'open' ? 1 : 0;
      }
      wake();
    },
    focus(region) {
      focused = region;
      place(region);
      wake();
    },
    turn(radians) {
      const from = (flight.active ? flight.position : camera.position).clone().sub(controls.target);
      flight.target.copy(controls.target);
      flight.position.copy(from.applyAxisAngle(new THREE.Vector3(0, 1, 0), radians)).add(controls.target);
      flight.active = true;
      wake();
    },
    zoom(factor) {
      const from = (flight.active ? flight.position : camera.position).clone().sub(controls.target);
      flight.target.copy(controls.target);
      flight.position.copy(from.setLength(THREE.MathUtils.clamp(from.length() * factor, 5, 60))).add(controls.target);
      flight.active = true;
      wake();
    },
    dispose() {
      cancelAnimationFrame(frame);
      frame = -1;
      visibility?.disconnect();
      resize.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const p of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) p.dispose();
      });
      renderer.dispose();
      canvas.remove();
    },
  };
}
