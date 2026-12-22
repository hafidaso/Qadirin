import { watchScene } from './sceneVisibility';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LOBBY, PORCH_X, RAMP, UPSTAIRS, type journey } from './office';

// Same colours as the map of Morocco: orange is what is missing.
const BARRIER = new THREE.Color('#e4572e');
const NEUTRAL = new THREE.Color('#cfd8cf');
const SPEED = 7; // metres per second

export type PartState = 'idle' | 'barrier' | 'done';

interface Part {
  before: THREE.Group;
  after: THREE.Group;
  mark: THREE.MeshStandardMaterial;
  anchor: THREE.Vector3;
  value: number;
  goal: number;
  tint: THREE.Color;
}

const paint = (color: string, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...more });

/** The whole scene without a renderer, so that a test can check it. */
export function buildOffice() {
  const scene = new THREE.Scene();
  const parts = new Map<string, Part>();
  const floor = paint('#f3f1e4');
  const wall = paint('#ffffff');
  const upper = paint('#dfe9e1');
  const wood = paint('#d9b98c');
  const dark = paint('#24413b');
  const leaf = paint('#57b69a');
  const done = paint('#0b7d6c');
  const yellow = paint('#f6b91a', { emissive: '#f6b91a', emissiveIntensity: 0.3 });
  const glass = paint('#a9d8d0', { transparent: true, opacity: 0.35, roughness: 0.2 });
  const skin = paint('#b97a56');

  const add = (to: THREE.Object3D, shape: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(shape, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = mat !== glass;
    mesh.receiveShadow = true;
    to.add(mesh);
    return mesh;
  };
  /** A box placed by the centre of its base. */
  const box = (to: THREE.Object3D, mat: THREE.Material, [w, h, d]: number[], [x, y, z]: number[]) =>
    add(to, new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z);
  const ring = (to: THREE.Object3D, mat: THREE.Material, radius: number, x: number, y: number, z: number) => {
    const mesh = add(to, new THREE.TorusGeometry(radius, 0.035, 8, 48), mat, x, y, z);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  };
  const part = (id: string, base: [number, number, number], anchor: [number, number, number]) => {
    const p: Part = {
      before: new THREE.Group(), after: new THREE.Group(), mark: paint('#cfd8cf'),
      anchor: new THREE.Vector3(...anchor), value: 0, goal: 0, tint: NEUTRAL.clone(),
    };
    p.before.position.set(...base);
    p.after.position.set(...base);
    p.before.userData.rule = p.after.userData.rule = id;
    scene.add(p.before, p.after);
    parts.set(id, p);
    return p;
  };

  // Building: a ground floor in front, the offices one storey up behind it, no roof.
  box(scene, floor, [14, LOBBY, 5], [0, 0, 1.5]);
  box(scene, upper, [9, UPSTAIRS, 5], [-2.5, 0, -3.5]);
  box(scene, upper, [3.6, UPSTAIRS, 5], [5.2, 0, -3.5]);
  box(scene, upper, [1.4, UPSTAIRS, 3.2], [2.7, 0, -4.4]);
  box(scene, floor, [1.4, LOBBY, 1.8], [2.7, 0, -1.9]);
  box(scene, wall, [14, 1.9, 0.15], [0, UPSTAIRS, -5.95]);
  box(scene, wall, [0.15, 1.9, 5], [-6.95, UPSTAIRS, -3.5]);
  box(scene, wall, [0.15, 1.2, 5], [-6.95, LOBBY, 1.5]);
  box(scene, wall, [10.2, 0.3, 0.15], [-1.9, LOBBY, 3.92]);
  box(scene, wall, [2.4, 0.3, 0.15], [5.8, LOBBY, 3.92]);
  box(scene, floor, [3, LOBBY, 1.6], [PORCH_X + 1.5, 0, 4.8]);
  box(scene, glass, [5.2, 0.95, 0.05], [-0.7 + 0.1, UPSTAIRS, -1.05]);
  box(scene, glass, [2.6, 0.95, 0.05], [-5.6, UPSTAIRS, -1.05]);
  box(scene, glass, [3.5, 0.95, 0.05], [5.2, UPSTAIRS, -1.05]);

  // Entrance
  const ramp = part('ramp-door', [0, 0, 0], [4, 1.1, 6.2]);
  for (const i of [0, 1, 2]) box(scene, ramp.mark, [2, LOBBY - i * 0.16, 0.3], [4, 0, 5.75 + i * 0.3]).userData.rule = 'ramp-door';
  const doorway = (to: THREE.Object3D, mat: THREE.Material, width: number) => {
    for (const side of [-1, 1]) box(to, mat, [0.14, 2.1, 0.2], [3.9 + side * (width / 2 + 0.07), LOBBY, 3.92]);
    box(to, mat, [width + 0.28, 0.14, 0.2], [3.9, LOBBY + 2.1, 3.92]);
  };
  doorway(ramp.before, ramp.mark, 0.75);
  doorway(ramp.after, done, 1.1);
  const from = PORCH_X - RAMP.length;
  const wedge = new THREE.Shape([[from, 0], [PORCH_X, 0], [PORCH_X, LOBBY]].map(([x, y]) => new THREE.Vector2(x, y)));
  add(ramp.after, new THREE.ExtrudeGeometry(wedge, { depth: RAMP.width, bevelEnabled: false }), done, 0, 0, 4.8 - RAMP.width / 2);
  for (let i = 0; i <= 6; i++) {
    const x = from + (RAMP.length * i) / 6;
    box(ramp.after, wall, [0.06, 0.9, 0.06], [x, (x - from) * RAMP.slope, 5.37]);
  }
  const rail = box(ramp.after, wall, [Math.hypot(RAMP.length, LOBBY), 0.07, 0.07], [from + RAMP.length / 2, LOBBY / 2 + 0.87, 5.37]);
  rail.rotation.z = Math.atan(RAMP.slope);

  const strip = part('tactile-bev', [0, 0, 0], [5.4, 0.5, 7]);
  box(strip.before, strip.mark, [2, 0.03, 0.6], [4, 0, 6.95]);
  box(strip.after, yellow, [2, 0.04, 0.6], [4, 0, 6.95]);
  for (let i = 0; i < 24; i++) box(strip.after, dark, [0.08, 0.04, 0.08], [3.12 + (i % 8) * 0.25, 0.04, 6.77 + Math.floor(i / 8) * 0.18]);
  for (const i of [0, 1, 2]) box(strip.after, yellow, [2, 0.02, 0.07], [4, LOBBY - i * 0.16, 5.86 + i * 0.3]);

  // The way up
  const lift = part('elevator-braille', [0, LOBBY, 0], [2.7, UPSTAIRS + 1.4, -1.1]);
  for (let i = 0; i < 16; i++) box(scene, lift.mark, [0.27, ((i + 1) * 2.6) / 16, 1.1], [0.765 - i * 0.27, LOBBY, -0.45]).userData.rule = 'elevator-braille';
  box(scene, upper, [0.85, 2.6, 1.1], [-3.84, LOBBY, -0.45]);
  box(lift.before, lift.mark, [1.4, 2.6, 0.12], [2.7, 0, -1.02]);
  box(lift.before, dark, [0.04, 1.9, 0.14], [2.7, 0, -1.01]);
  for (const x of [2.05, 3.35]) for (const z of [-1.05, -2.75]) box(lift.after, done, [0.1, 4.8, 0.1], [x, 0, z]);
  box(lift.after, done, [1.4, 0.12, 1.8], [2.7, 4.8, -1.9]);
  box(lift.after, glass, [0.04, 4.8, 1.6], [2.05, 0, -1.9]);
  box(lift.after, glass, [0.04, 4.8, 1.6], [3.35, 0, -1.9]);
  box(lift.after, yellow, [0.2, 0.35, 0.06], [3.6, 0.95, -0.95]);
  const cab = box(lift.after, yellow, [1.15, 0.06, 1.45], [2.7, 0, -1.9]);

  // Restroom
  box(scene, wall, [2.7, 1.1, 0.12], [-5.55, LOBBY, 1]);
  box(scene, wall, [0.12, 1.1, 1.5], [-4.2, LOBBY, 1.75]);
  box(scene, wall, [0.42, 0.42, 0.55], [-6.2, LOBBY, 1.65]);
  box(scene, wall, [0.5, 0.85, 0.2], [-6.2, LOBBY, 1.25]);
  const toilet = part('sanitary-turn', [0, LOBBY, 0], [-5.5, 1.9, 2.4]);
  box(toilet.before, toilet.mark, [0.12, 1.1, 2.8], [-5.5, 0, 2.45]);
  box(toilet.before, toilet.mark, [1.4, 1.1, 0.12], [-6.2, 0, 2.5]);
  ring(toilet.after, done, 0.75, -5.4, 0.04, 2.75);
  for (const x of [-6.6, -5.8]) { box(toilet.after, done, [0.07, 0.75, 0.07], [x, 0, 1.95]); box(toilet.after, done, [0.07, 0.07, 0.75], [x, 0.75, 1.65]); }
  box(toilet.after, done, [0.6, 0.12, 0.45], [-4.9, 0.73, 1.3]);

  // Hiba's desk
  const table = (to: THREE.Object3D, mat: THREE.Material, x: number, z: number, y: number) => {
    box(to, mat, [1.7, 0.07, 0.8], [x, y + 0.78, z]);
    for (const side of [-1, 1]) box(to, mat, [0.08, 0.78, 0.6], [x + side * 0.75, y, z]);
  };
  const screen = (to: THREE.Object3D, frame: THREE.Material, x: number, y: number, z: number) => {
    box(to, dark, [0.1, 0.2, 0.1], [x, y, z]);
    box(to, frame, [0.95, 0.6, 0.06], [x, y + 0.18, z]);
  };
  const desk = part('desk-height', [-3, UPSTAIRS, -4.3], [-1.6, UPSTAIRS + 0.2, -2.4]);
  box(desk.before, desk.mark, [1.9, 0.85, 0.8], [0, 0, 0]);
  table(desk.after, done, 0, 0, 0);
  ring(desk.after, done, 0.75, 0, 0.04, 1.1);
  const reader = part('screen-reader', [-3, UPSTAIRS + 0.85, -4.4], [-3.2, UPSTAIRS + 2, -4.4]);
  screen(reader.before, reader.mark, 0, 0, 0);
  screen(reader.after, dark, 0, 0, 0);
  [0.7, 0.5, 0.62].forEach((w, i) => box(reader.after, yellow, [w, 0.07, 0.02], [(w - 0.75) / 2, 0.62 - i * 0.15, 0.04]));
  add(reader.after, new THREE.TorusGeometry(0.17, 0.035, 8, 24, Math.PI), done, 0.68, 0.12, 0.15);

  // Customer desk: a phone, or a written channel
  table(scene, wood, 0.2, -4.4, UPSTAIRS);
  const chat = part('chat-email', [0.2, UPSTAIRS + 0.85, -4.4], [0.2, UPSTAIRS + 2, -4.4]);
  box(chat.before, chat.mark, [0.5, 0.14, 0.4], [0, 0, 0]);
  box(chat.before, chat.mark, [0.62, 0.1, 0.13], [0, 0.22, 0]);
  for (const x of [-0.25, 0.25]) box(chat.before, chat.mark, [0.12, 0.12, 0.15], [x, 0.13, 0]);
  screen(chat.after, wall, 0, 0, 0);
  box(chat.after, done, [0.5, 0.13, 0.02], [-0.15, 0.58, 0.04]);
  box(chat.after, yellow, [0.4, 0.13, 0.02], [0.2, 0.42, 0.04]);
  box(chat.after, done, [0.35, 0.1, 0.02], [-0.22, 0.27, 0.04]);

  // Meeting corner
  add(scene, new THREE.CylinderGeometry(0.75, 0.75, 0.07, 32), wood, 5.2, UPSTAIRS + 0.78, -3.7);
  box(scene, wood, [0.14, 0.78, 0.14], [5.2, UPSTAIRS, -3.7]);
  box(scene, dark, [1.9, 1.05, 0.06], [5.2, UPSTAIRS + 0.75, -5.8]);
  const alerts = part('captions-alerts', [0, UPSTAIRS, 0], [5.2, UPSTAIRS + 2.2, -5.7]);
  const horn = add(alerts.before, new THREE.ConeGeometry(0.28, 0.5, 20), alerts.mark, 5.2, 1.2, -5.5);
  horn.rotation.x = -Math.PI / 2;
  box(alerts.after, wall, [1.5, 0.13, 0.02], [5.2, 1.02, -5.75]);
  box(alerts.after, wall, [1.1, 0.13, 0.02], [5.2, 0.84, -5.75]);
  box(alerts.after, done, [0.07, 1.9, 0.07], [6.5, 0, -5.6]);
  add(alerts.after, new THREE.SphereGeometry(0.17, 20, 14), yellow, 6.5, 2, -5.6);

  // Instructions board and tutor
  const board = part('visual-coaching', [-5.6, UPSTAIRS, -5.4], [-5.6, UPSTAIRS + 1.9, -5.4]);
  for (const x of [-0.5, 0.5]) box(scene, wood, [0.07, 1.7, 0.07], [-5.6 + x, UPSTAIRS, -5.45]);
  box(board.before, board.mark, [1.3, 0.9, 0.06], [0, 0.75, 0]);
  for (let i = 0; i < 6; i++) box(board.before, dark, [1.1, 0.03, 0.02], [0, 0.85 + i * 0.13, 0.04]);
  box(board.after, wall, [1.3, 0.9, 0.06], [0, 0.75, 0]);
  box(board.after, done, [0.28, 0.28, 0.03], [-0.38, 1.06, 0.05]);
  add(board.after, new THREE.SphereGeometry(0.16, 20, 12), yellow, 0, 1.2, 0.04);
  add(board.after, new THREE.ConeGeometry(0.17, 0.3, 3), leaf, 0.4, 1.2, 0.05);

  /** Head and shoulders only: this stands for anyone. */
  const body = (to: THREE.Object3D, top: THREE.Material, seated: boolean) => {
    const y = seated ? 0.55 : 0.8;
    add(to, new THREE.CapsuleGeometry(0.2, 0.36, 6, 16), top, 0, y + 0.35, 0);
    add(to, new THREE.SphereGeometry(0.17, 20, 16), skin, 0, y + 0.9, 0.02);
    add(to, new THREE.SphereGeometry(0.19, 20, 16), dark, 0, y + 0.94, -0.04);
    if (seated) box(to, dark, [0.34, 0.16, 0.5], [0, 0.5, 0.25]);
    for (const side of [-1, 1]) box(to, dark, [0.13, seated ? 0.45 : 0.8, 0.15], [side * 0.1, 0.05, seated ? 0.45 : 0]);
  };
  const tutor = new THREE.Group();
  tutor.position.set(0.95, 0, 0.5);
  body(tutor, leaf, false);
  board.after.add(tutor);

  // Home, on the other side of the street
  box(scene, floor, [3, 0.1, 2.4], [-3.6, 0, 10.4]);
  const home = part('hybrid-work', [-3.6, 0.1, 10.4], [-3.6, 2.1, 9.8]);
  box(home.before, home.mark, [2.6, 0.5, 0.1], [0, 0, -1]);
  box(home.before, home.mark, [0.1, 0.5, 2], [-1.25, 0, 0]);
  box(home.after, wall, [2.6, 1.3, 0.1], [0, 0, -1]);
  box(home.after, wall, [0.1, 1.3, 2], [-1.25, 0, 0]);
  table(home.after, done, 0, -0.4, 0);
  screen(home.after, dark, 0, 0.85, -0.5);
  box(home.after, yellow, [0.8, 0.45, 0.02], [0, 1.1, -0.46]);

  const tree = (x: number, y: number, z: number, size: number) => {
    add(scene, new THREE.CylinderGeometry(0.06 * size, 0.08 * size, size, 8), wood, x, y + size / 2, z);
    add(scene, new THREE.IcosahedronGeometry(0.55 * size, 1), leaf, x, y + 1.25 * size, z);
  };
  tree(8.6, 0, 3.4, 1.5);
  tree(8.9, 0, -0.4, 1.9);
  tree(6.4, LOBBY, 0.2, 0.7);
  tree(-1.6, UPSTAIRS, -5.4, 0.7);

  // The person
  const chair = new THREE.Group();
  body(chair, yellow, true);
  for (const side of [-1, 1]) {
    const wheel = add(chair, new THREE.TorusGeometry(0.3, 0.04, 10, 32), dark, side * 0.3, 0.34, -0.05);
    wheel.rotation.y = Math.PI / 2;
    add(chair, new THREE.SphereGeometry(0.08, 12, 8), dark, side * 0.2, 0.08, 0.42);
  }
  box(chair, done, [0.5, 0.07, 0.5], [0, 0.42, 0.05]);
  box(chair, done, [0.5, 0.5, 0.06], [0, 0.45, -0.24]);
  const walker = new THREE.Group();
  body(walker, yellow, false);
  const person = new THREE.Group();
  person.add(chair, walker);
  person.scale.setScalar(1.15);
  scene.add(person);

  return { scene, parts, cab, person, chair, walker };
}

export interface OfficeModel {
  update(state: (rule: string) => PartState, way: ReturnType<typeof journey>): void;
  turn(radians: number): void;
  zoom(factor: number): void;
  reset(): void;
  dispose(): void;
}

/** Draws the office in `stage`. Throws when the browser has no WebGL. */
export function createOfficeModel(
  stage: HTMLElement,
  labels: Record<string, HTMLElement | null>,
  on: { pick: (rule: string) => void; stop: (moving: boolean) => void },
): OfficeModel {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true'); // the list beside the scene offers the same actions
  stage.prepend(canvas);

  const { scene, parts, cab, person, chair, walker } = buildOffice();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 300);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9cfc6', 1.9));
  const sun = new THREE.DirectionalLight('#fff3dc', 2.4);
  sun.position.set(-12, 20, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
  sun.shadow.normalBias = 0.04;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShadowMaterial({ color: '#0b3b34', opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(sun, ground);

  const trail = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#f6b91a' }));
  scene.add(trail);

  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = controls.enablePan = false;
  controls.minPolarAngle = 0.3;
  controls.maxPolarAngle = 1.35;
  canvas.style.touchAction = 'pan-y'; // a vertical swipe must still scroll the page

  const flight = { target: new THREE.Vector3(), position: new THREE.Vector3(), active: false };
  const corners = [-8.2, 9.4].flatMap((x) => [[0, 11.2], [0, -6], [UPSTAIRS + 2, -6]].map(([y, z]) => new THREE.Vector3(x, y, z)));
  const reset = () => {
    const direction = new THREE.Vector3(0.42, 0.8, 1).normalize();
    const probe = camera.clone();
    const target = new THREE.Vector3(0, 1, 2);
    let distance = 40;
    for (let i = 0; i < 8; i++) {
      probe.position.copy(target).addScaledVector(direction, distance);
      probe.lookAt(target);
      probe.updateMatrixWorld();
      const seen = new THREE.Box2();
      for (const c of corners) { const p = c.clone().project(probe); seen.expandByPoint(new THREE.Vector2(p.x, p.y)); }
      const middle = seen.getCenter(new THREE.Vector2());
      const size = seen.getSize(new THREE.Vector2());
      const half = Math.tan((camera.fov * Math.PI) / 360) * distance;
      target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(probe.matrixWorld, 0), middle.x * half * camera.aspect);
      target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(probe.matrixWorld, 1), middle.y * half);
      distance *= Math.max(size.x / 1.9, size.y / 1.75);
    }
    flight.target.copy(target);
    flight.position.copy(target).addScaledVector(direction, distance);
    flight.active = true;
    wake();
  };

  let path: THREE.Vector3[] = [];
  let reach = 0; // metres to the last point of the path
  let walked = 0;
  let moving: boolean | undefined;

  /** The point after `metres` on the path, and the points already passed. */
  const along = (metres: number) => {
    const passed = [path[0]];
    for (let i = 1; i < path.length; i++) {
      const step = path[i].distanceTo(path[i - 1]);
      if (metres < step) return { at: path[i - 1].clone().lerp(path[i], metres / step), passed, next: path[i] };
      metres -= step;
      passed.push(path[i]);
    }
    return { at: path[path.length - 1].clone(), passed, next: undefined };
  };

  const stand = (k: number) => {
    const { at, passed, next } = along(walked);
    person.position.copy(at);
    const ahead = next ?? (passed.length > 1 ? at.clone().add(new THREE.Vector3(0, 0, -1)) : undefined);
    if (ahead && Math.hypot(ahead.x - at.x, ahead.z - at.z) > 0.01) {
      const turn = Math.atan2(ahead.x - at.x, ahead.z - at.z) - person.rotation.y;
      person.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, k * 2.5);
    }
    const inLift = chair.visible && Math.abs(at.x - 2.7) < 0.1 && at.z < -1 && at.z > -2.7;
    cab.position.y = 0.03 + (inLift || at.y >= UPSTAIRS ? at.y - LOBBY : 0);

    trail.geometry.dispose();
    const line = [...passed, at].filter((p, i, all) => !i || p.distanceTo(all[i - 1]) > 0.02).map((p) => p.clone().setY(p.y + 0.07));
    const curve = new THREE.CurvePath<THREE.Vector3>();
    line.slice(1).forEach((p, i) => curve.add(new THREE.LineCurve3(line[i], p)));
    trail.visible = line.length > 1;
    trail.geometry = trail.visible ? new THREE.TubeGeometry(curve as unknown as THREE.Curve<THREE.Vector3>, line.length * 24, 0.06, 6) : new THREE.BufferGeometry();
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
    const taken: number[][] = [];
    const v = new THREE.Vector3();
    for (const [id, p] of parts) {
      const el = labels[id];
      if (!el) continue;
      v.copy(p.anchor).project(camera);
      const x = ((v.x + 1) / 2) * w, y = ((1 - v.y) / 2) * h;
      const box = [x - el.offsetWidth / 2, y - el.offsetHeight, x + el.offsetWidth / 2, y];
      const hidden = box[0] < 0 || box[2] > w || box[1] < 0 || box[3] > h || taken.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]);
      if (!hidden) taken.push(box);
      el.style.visibility = hidden ? 'hidden' : 'visible';
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    }
  };

  function draw(now: number) {
    const seconds = Math.min(0.05, (now - last) / 1000);
    const k = still ? 1 : 1 - Math.exp(-seconds * 4);
    last = now;
    let busy = false;
    for (const p of parts.values()) {
      p.value += (p.goal - p.value) * k;
      if (Math.abs(p.goal - p.value) < 0.003) p.value = p.goal; else busy = true;
      p.mark.color.lerp(p.tint, k);
      p.before.scale.y = Math.max(0.001, 1 - p.value);
      p.after.scale.y = Math.max(0.001, p.value);
      p.before.visible = p.value < 0.99;
      p.after.visible = p.value > 0.01;
    }
    const left = reach - walked;
    // The ramp and the lift are built before anyone uses them.
    if (left > 0 && !busy) walked = still ? reach : Math.min(reach, walked + SPEED * seconds);
    const walking = walked !== reach;
    if (path.length) stand(k);
    if (moving !== walking) on.stop((moving = walking));
    if (flight.active) {
      controls.target.lerp(flight.target, k);
      camera.position.lerp(flight.position, k);
      if (camera.position.distanceTo(flight.position) < 0.02) flight.active = false;
    }
    controls.update();
    renderer.render(scene, camera);
    drawLabels();
    settle = busy || walking || flight.active ? 40 : settle - 1; // a few more frames to finish the last turn
    frame = settle > 0 ? requestAnimationFrame(draw) : 0;
  }
  let settle = 0;
  controls.addEventListener('start', () => { flight.active = false; });
  controls.addEventListener('change', wake);

  const ray = new THREE.Raycaster();
  const ruleAt = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    for (let o: THREE.Object3D | null = ray.intersectObjects(scene.children)[0]?.object ?? null; o; o = o.parent) if (o.userData.rule) return o.userData.rule as string;
    return '';
  };
  let down = [0, 0];
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const rule = ruleAt(e);
    if (rule) on.pick(rule);
  });

  let ready = false;
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    reset();
    if (!ready) {
      camera.position.copy(flight.position).add(new THREE.Vector3(8, 10, 6));
      controls.target.copy(flight.target);
      ready = true;
    }
  });
  resize.observe(stage);

  return {
    update(state, way) {
      for (const [id, p] of parts) {
        const s = state(id);
        p.goal = s === 'done' ? 1 : 0;
        p.tint.copy(s === 'barrier' ? BARRIER : NEUTRAL);
      }
      if (!path.length || chair.visible !== way.wheels) walked = 0;
      chair.visible = way.wheels;
      walker.visible = !way.wheels;
      const points = way.points.map((p) => new THREE.Vector3(...p));
      reach = points.reduce((sum, p, i) => (i ? sum + p.distanceTo(points[i - 1]) : 0), 0);
      walked = Math.min(walked, reach);
      path = points;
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
      flight.position.copy(from.setLength(THREE.MathUtils.clamp(from.length() * factor, 12, 90))).add(controls.target);
      flight.active = true;
      wake();
    },
    reset,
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
