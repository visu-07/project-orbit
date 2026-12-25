import * as THREE from 'three';
import './style.css';
import { formatRealTime, getRealPlanetAngle, type PlanetName } from './realtime';

type BodyConfig = {
  name: string; description: string; color: number; radius: number;
  orbit: number; period: number; tilt: number; sizeLabel: string;
};

const bodies: BodyConfig[] = [
  { name: 'Mercury', description: 'The smallest planet', color: 0xaaa39a, radius: 0.22, orbit: 4.1, period: 0.24, tilt: 0.03, sizeLabel: 'Small rocky world' },
  { name: 'Venus', description: 'A world of thick clouds', color: 0xd8b77c, radius: 0.34, orbit: 5.7, period: 0.62, tilt: 0.06, sizeLabel: 'Terrestrial planet' },
  { name: 'Earth', description: 'Our home planet', color: 0x3d8ee8, radius: 0.38, orbit: 7.5, period: 1, tilt: 0.08, sizeLabel: 'Terrestrial planet' },
  { name: 'Mars', description: 'The red planet', color: 0xc96f4d, radius: 0.29, orbit: 9.5, period: 1.88, tilt: 0.04, sizeLabel: 'Terrestrial planet' },
  { name: 'Jupiter', description: 'The giant of the system', color: 0xd4a77e, radius: 0.9, orbit: 13.2, period: 11.86, tilt: 0.02, sizeLabel: 'Gas giant' },
  { name: 'Saturn', description: 'The ringed planet', color: 0xd9c18d, radius: 0.76, orbit: 17.2, period: 29.4, tilt: 0.13, sizeLabel: 'Gas giant' },
  { name: 'Uranus', description: 'An ice giant tipped on its side', color: 0x83d5d5, radius: 0.56, orbit: 21.2, period: 84, tilt: 0.24, sizeLabel: 'Ice giant' },
  { name: 'Neptune', description: 'A distant blue world', color: 0x416de0, radius: 0.54, orbit: 25.0, period: 165, tilt: 0.07, sizeLabel: 'Ice giant' }
];

const sceneHost = document.querySelector<HTMLDivElement>('#scene')!;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050812);
scene.fog = new THREE.FogExp2(0x050812, 0.006);

const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 500);
camera.position.set(0, 20, 38);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
sceneHost.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x8da5d6, 0.65));
const sunLight = new THREE.PointLight(0xffe1ad, 1800, 180, 1.4);
scene.add(sunLight);

const sun = new THREE.Mesh(
  new THREE.SphereGeometry(1.55, 48, 48),
  new THREE.MeshBasicMaterial({ color: 0xffc46b })
);
scene.add(sun);
const sunGlow = new THREE.Mesh(
  new THREE.SphereGeometry(2.1, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xffa43c, transparent: true, opacity: 0.09, side: THREE.BackSide })
);
scene.add(sunGlow);

const starGeometry = new THREE.BufferGeometry();
const starPositions = new Float32Array(2600 * 3);
for (let i = 0; i < 2600; i++) {
  const r = 90 + Math.random() * 180;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPositions[i * 3 + 1] = r * Math.cos(phi);
  starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xc8d9ff, size: 0.22, sizeAttenuation: true }));
scene.add(stars);

const orbitGroup = new THREE.Group();
scene.add(orbitGroup);
const planetGroup = new THREE.Group();
scene.add(planetGroup);

type BodyObject = { config: BodyConfig; pivot: THREE.Group; mesh: THREE.Mesh; label: THREE.Sprite };
const bodyObjects: BodyObject[] = [];

function makeLabel(text: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '600 24px Arial';
  ctx.fillStyle = '#dce7ff';
  ctx.textAlign = 'center';
  ctx.fillText(text.toUpperCase(), 128, 40);
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(2.4, 0.6, 1);
  return sprite;
}

for (const config of bodies) {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(a) * config.orbit, 0, Math.sin(a) * config.orbit));
  }
  const orbit = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: 0x526482, transparent: true, opacity: 0.34 })
  );
  orbitGroup.add(orbit);

  const pivot = new THREE.Group();
  planetGroup.add(pivot);
  const material = new THREE.MeshStandardMaterial({ color: config.color, roughness: 0.86, metalness: 0.02 });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(config.radius, 40, 32), material);
  mesh.position.set(config.orbit, 0, 0);
  mesh.rotation.z = config.tilt;
  pivot.add(mesh);

  if (config.name === 'Saturn') {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(config.radius * 1.25, config.radius * 1.85, 64),
      new THREE.MeshBasicMaterial({ color: 0xcdbb91, side: THREE.DoubleSide, transparent: true, opacity: 0.62 })
    );
    ring.rotation.x = Math.PI / 2.35;
    mesh.add(ring);
  }
  const label = makeLabel(config.name);
  label.position.set(config.orbit, config.radius + 0.9, 0);
  pivot.add(label);
  bodyObjects.push({ config, pivot, mesh, label });
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let selected = bodyObjects[2];
let paused = false;
const SPEED_STEPS = [1, 60, 3600, 86400, 604800, 2592000];
let speedIndex = 0;
let timeScale = SPEED_STEPS[speedIndex];
let simulationTime = Date.now();

function formatSpeed(): string {
  if (timeScale === 1) return '1.0×';
  if (timeScale < 86400) return `${timeScale.toLocaleString()}×`;
  return `${timeScale / 86400} days/s`;
}

let cameraTarget = new THREE.Vector3(0, 0, 0);
let cameraDistance = 38;
let dragging = false;
let previousPointer = { x: 0, y: 0 };
let spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(cameraTarget));

function focusBody(body: BodyObject) {
  selected = body;
  document.querySelector('#planet-name')!.textContent = body.config.name.toUpperCase();
  document.querySelector('#planet-desc')!.textContent = body.config.description;
  document.querySelectorAll<HTMLButtonElement>('.body-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.body === body.config.name);
  });
}

const bodyList = document.querySelector<HTMLDivElement>('#body-list')!;
for (const body of bodyObjects) {
  const button = document.createElement('button');
  button.className = 'body-item';
  button.dataset.body = body.config.name;
  button.innerHTML = `<span class="body-dot" style="--body-color:#${body.config.color.toString(16).padStart(6, '0')}"></span><span>${body.config.name}</span><span class="body-arrow">↗</span>`;
  button.addEventListener('click', () => focusBody(body));
  bodyList.appendChild(button);
}
focusBody(selected);

renderer.domElement.addEventListener('pointerdown', e => {
  dragging = true;
  previousPointer = { x: e.clientX, y: e.clientY };
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - previousPointer.x;
  const dy = e.clientY - previousPointer.y;
  spherical.theta -= dx * 0.005;
  spherical.phi = THREE.MathUtils.clamp(spherical.phi + dy * 0.005, 0.12, Math.PI - 0.12);
  previousPointer = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('pointerup', () => { dragging = false; });
renderer.domElement.addEventListener('wheel', e => {
  cameraDistance = THREE.MathUtils.clamp(cameraDistance + e.deltaY * 0.025, 8, 110);
}, { passive: true });
renderer.domElement.addEventListener('click', e => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(bodyObjects.map(b => b.mesh));
  if (hits.length) {
    const found = bodyObjects.find(b => b.mesh === hits[0].object);
    if (found) focusBody(found);
  }
});

document.querySelector('#pause')!.addEventListener('click', () => {
  paused = !paused;
  document.querySelector('#pause')!.textContent = paused ? '▶ RESUME' : 'Ⅱ PAUSE';
});
document.querySelector('#slower')!.addEventListener('click', () => {
  speedIndex = Math.max(0, speedIndex - 1);
  timeScale = SPEED_STEPS[speedIndex];
});
document.querySelector('#faster')!.addEventListener('click', () => {
  speedIndex = Math.min(SPEED_STEPS.length - 1, speedIndex + 1);
  timeScale = SPEED_STEPS[speedIndex];
});
document.querySelector('#reset')!.addEventListener('click', () => {
  simulationTime = Date.now();
  speedIndex = 0;
  timeScale = SPEED_STEPS[speedIndex];
  paused = false;
  document.querySelector('#pause')!.textContent = 'Ⅱ PAUSE';
});
document.querySelector<HTMLInputElement>('#orbits-toggle')!.addEventListener('change', e => {
  orbitGroup.visible = (e.target as HTMLInputElement).checked;
});
document.querySelector<HTMLInputElement>('#stars-toggle')!.addEventListener('change', e => {
  stars.visible = (e.target as HTMLInputElement).checked;
});
document.querySelector<HTMLInputElement>('#labels-toggle')!.addEventListener('change', e => {
  bodyObjects.forEach(b => b.label.visible = (e.target as HTMLInputElement).checked);
});
document.querySelector('#help-btn')!.addEventListener('click', () => document.querySelector('#help-modal')!.classList.remove('hidden'));
document.querySelector('#close-help')!.addEventListener('click', () => document.querySelector('#help-modal')!.classList.add('hidden'));

const clock = new THREE.Clock();
function resize() {
  const width = sceneHost.clientWidth;
  const height = sceneHost.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
window.addEventListener('resize', resize);
resize();
document.querySelector('#loading')!.classList.add('done');

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  if (!paused) simulationTime += delta * timeScale * 1000;
  const simulationDate = new Date(simulationTime);
  for (const body of bodyObjects) {
    const angle = getRealPlanetAngle(body.config.name as PlanetName, simulationDate);
    body.pivot.rotation.y = angle;
    body.mesh.rotation.y += delta * 0.25;
  }
  const targetPosition = selected.mesh.getWorldPosition(new THREE.Vector3());
  cameraTarget.lerp(targetPosition, 0.025);
  const desired = new THREE.Vector3().setFromSphericalCoords(cameraDistance, spherical.phi, spherical.theta).add(cameraTarget);
  camera.position.lerp(desired, 0.08);
  camera.lookAt(cameraTarget);
  document.querySelector('#sim-time')!.textContent = formatRealTime(simulationDate);
  document.querySelector('#time-scale')!.textContent = formatSpeed();
  document.querySelector('#speed-label')!.textContent = paused ? 'PAUSED' : timeScale === 1 ? 'LIVE · REAL TIME' : 'FAST FORWARD';
  const p = camera.position;
  document.querySelector('#coordinates')!.textContent = `X ${p.x.toFixed(1)} · Y ${p.y.toFixed(1)} · Z ${p.z.toFixed(1)}`;
  renderer.render(scene, camera);
}
animate();
