// Module 1 · เลี้ยวอิเล็กตรอน — isometric magnet-placement game.
// Rendering & input only; all physics lives in physics.js.
import * as THREE from 'three';
import { Simulation, predict, beam, bendRadius, C, E_CHARGE } from './physics.js';
import { LEVELS, simConfig } from './levels.js';
import { floorMaterial, fieldMaterial, glowPointsMaterial, glowTexture } from './shaders.js';

const BEAM_Y = 0.55;          // visual height of the beam plane [m]
const DS = 0.002;             // physics step: 2 mm of path (fixed dt = DS / v)
const MAX_STEPS_FRAME = 8000;
const $ = (id) => document.getElementById(id);
const deg = (r) => (r * 180) / Math.PI;
const rad = (d) => (d * Math.PI) / 180;

// ------------------------------------------------------------------ renderer
const stageEl = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
stageEl.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#070b12');

// Isometric orthographic camera: azimuth 45° (+k·90°), elevation 35.264°.
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);
const cam = {
  target: new THREE.Vector3(0, 0, 0),
  az: Math.PI / 4, azGoal: Math.PI / 4,
  el: Math.atan(1 / Math.SQRT2), elGoal: Math.atan(1 / Math.SQRT2),
  zoom: 40, zoomGoal: 40,
};
function updateCamera() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.left = -w / 2 / cam.zoom; camera.right = w / 2 / cam.zoom;
  camera.top = h / 2 / cam.zoom; camera.bottom = -h / 2 / cam.zoom;
  const d = 60;
  camera.position.set(
    cam.target.x + d * Math.cos(cam.el) * Math.sin(cam.az),
    cam.target.y + d * Math.sin(cam.el),
    cam.target.z + d * Math.cos(cam.el) * Math.cos(cam.az),
  );
  camera.lookAt(cam.target);
  camera.updateProjectionMatrix();
}

// ------------------------------------------------------------------ lights & floor
scene.add(new THREE.HemisphereLight('#cfe4ff', '#1a2233', 1.6));
scene.add(new THREE.AmbientLight('#ffffff', 0.35));
const sun = new THREE.DirectionalLight('#ffffff', 1.6);
sun.position.set(6, 14, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 });
scene.add(sun, sun.target);

const floorMat = floorMaterial();
const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), floorMat);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);
const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShadowMaterial({ opacity: 0.45 }));
shadowCatcher.rotation.x = -Math.PI / 2;
shadowCatcher.position.y = 0.002;
shadowCatcher.receiveShadow = true;
scene.add(shadowCatcher);

const levelGroup = new THREE.Group();
scene.add(levelGroup);

// ------------------------------------------------------------------ materials
const M = {
  steel: new THREE.MeshStandardMaterial({ color: '#5d6b80', metalness: 0.35, roughness: 0.45 }),
  steelTop: new THREE.MeshStandardMaterial({ color: '#5d6b80', metalness: 0.35, roughness: 0.45, transparent: true, opacity: 0.3, depthWrite: false }),
  copper: new THREE.MeshStandardMaterial({ color: '#d98a45', metalness: 0.5, roughness: 0.35 }),
  copperTop: new THREE.MeshStandardMaterial({ color: '#c8783a', metalness: 0.8, roughness: 0.35, transparent: true, opacity: 0.4, depthWrite: false }),
  concrete: new THREE.MeshStandardMaterial({ color: '#8a919c', roughness: 0.9 }),
  hazard: new THREE.LineBasicMaterial({ color: '#ffcf4a', transparent: true, opacity: 0.7 }),
  gun: new THREE.MeshStandardMaterial({ color: '#8fa3bd', metalness: 0.7, roughness: 0.3 }),
  invisible: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
};
const COL = { N: new THREE.Color('#d94351'), S: new THREE.Color('#3f7be0'), off: new THREE.Color('#4a5568') };
const GLOW = glowTexture();

// ------------------------------------------------------------------ state
const state = {
  levelIdx: 0, level: null, stage: 0,
  magnets: [], inventory: 0, nextId: 1,
  selected: null, placing: null, dragging: null, panning: null,
  predictOn: true, predictDirty: true, speed: 4,
  hintsShown: 0,
};
let progress = {};
try { progress = JSON.parse(localStorage.getItem('beamline.m1.progress') || '{}'); } catch { progress = {}; }
const saveProgress = () => { try { localStorage.setItem('beamline.m1.progress', JSON.stringify(progress)); } catch { /* ignore */ } };

// ------------------------------------------------------------------ labels (HTML overlay)
const labelLayer = $('labels');
const labels = new Set();
function addLabel(text, cls, pos) {
  const el = document.createElement('div');
  el.className = 'lbl ' + cls;
  el.textContent = text;
  labelLayer.appendChild(el);
  const l = { el, pos: pos.clone() };
  labels.add(l);
  return l;
}
function removeLabel(l) { if (!l) return; l.el.remove(); labels.delete(l); }
const _v = new THREE.Vector3();
function updateLabels() {
  const w = window.innerWidth, h = window.innerHeight;
  for (const l of labels) {
    _v.copy(l.pos).project(camera);
    l.el.style.left = ((_v.x + 1) / 2) * w + 'px';
    l.el.style.top = ((1 - _v.y) / 2) * h + 'px';
  }
}

// ------------------------------------------------------------------ magnet object
function makeMagnetObject(L, W) {
  const g = new THREE.Group();
  // No side plate: both sides of the gap stay open so the beam and photons can leave
  // either way (simplified look; the physics only uses the hard-edge field box).
  const body = new THREE.Group();
  g.add(body);
  const gap = 0.3, poleH = 0.16, yokeT = 0.16;
  const lowTop = BEAM_Y - gap / 2;
  const box = (w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = !mat.transparent;
    m.receiveShadow = true;
    body.add(m);
    return m;
  };
  // lower yoke + pole
  box(L, lowTop - poleH, W + 2 * yokeT, M.steel, 0, (lowTop - poleH) / 2, 0);
  const lowPoleMat = new THREE.MeshStandardMaterial({ color: COL.off, metalness: 0.3, roughness: 0.5, emissive: COL.off, emissiveIntensity: 0.15 });
  box(L, poleH, W, lowPoleMat, 0, lowTop - poleH / 2, 0);
  // upper pole + yoke (semi-transparent so the beam stays visible)
  const upBot = BEAM_Y + gap / 2;
  const upPoleMat = new THREE.MeshStandardMaterial({ color: COL.off, metalness: 0.3, roughness: 0.5, transparent: true, opacity: 0.35, depthWrite: false, emissive: COL.off, emissiveIntensity: 0.15 });
  box(L, poleH, W, upPoleMat, 0, upBot + poleH / 2, 0);
  box(L, 0.14, W + 2 * yokeT, M.steelTop, 0, upBot + poleH + 0.07, 0);
  // coils at both ends
  for (const sx of [-1, 1]) {
    box(0.1, poleH + 0.04, W + 0.08, M.copper, sx * (L / 2 + 0.05), lowTop - poleH / 2, 0);
    box(0.1, poleH + 0.04, W + 0.08, M.copperTop, sx * (L / 2 + 0.05), upBot + poleH / 2, 0);
  }
  // field region (GLSL)
  const fMat = fieldMaterial();
  const field = new THREE.Mesh(new THREE.BoxGeometry(L, gap, W), fMat);
  field.position.y = BEAM_Y;
  field.renderOrder = 2;
  g.add(field);
  // selection outline on the floor
  const selGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(L + 0.3, W + 0.6));
  const sel = new THREE.LineSegments(selGeo, new THREE.LineBasicMaterial({ color: '#4cc3ff' }));
  sel.rotation.x = -Math.PI / 2;
  sel.position.y = 0.01;
  sel.visible = false;
  g.add(sel);
  // pick proxy
  const hit = new THREE.Mesh(new THREE.BoxGeometry(L + 0.2, 1.2, W + 0.5), M.invisible);
  hit.position.y = 0.6;
  g.add(hit);
  levelGroup.add(g);
  return { group: g, body, lowPoleMat, upPoleMat, fMat, sel, hit };
}

function createMagnet(spec) {
  const m = {
    id: state.nextId++,
    x: spec.x, z: spec.z, angle: spec.angle ?? 0,
    length: spec.length, width: spec.width,
    B: spec.B ?? 0, lockPos: !!spec.lockPos,
    preset: spec.lockPos ? { x: spec.x, z: spec.z, angle: spec.angle ?? 0 } : null, // level-placed magnet
  };
  m.obj = makeMagnetObject(m.length, m.width);
  m.obj.hit.userData.magnet = m;
  m.label = addLabel('', 'mag', new THREE.Vector3());
  state.magnets.push(m);
  syncMagnet(m);
  return m;
}

function syncMagnet(m) {
  const o = m.obj;
  o.group.position.set(m.x, 0, m.z);
  o.group.rotation.y = m.angle;
  o.fMat.uniforms.uB.value = m.B;
  const up = m.B > 0, off = Math.abs(m.B) < 1e-6;
  // B up (+y): field lines leave the N pole at the bottom and enter the S pole on top.
  const low = off ? COL.off : up ? COL.N : COL.S;
  const high = off ? COL.off : up ? COL.S : COL.N;
  o.lowPoleMat.color.copy(low); o.lowPoleMat.emissive.copy(low);
  o.upPoleMat.color.copy(high); o.upPoleMat.emissive.copy(high);
  o.sel.visible = state.selected === m;
  m.label.pos.set(m.x, 1.25, m.z);
  m.label.el.textContent = `${off ? '' : up ? '↑ ' : '↓ '}${m.B.toFixed(3)} T${m.lockPos ? ' 🔒' : ''}`;
  m.label.el.className = 'lbl mag ' + (off ? '' : up ? 'up' : 'down') + (state.selected === m ? ' sel' : '');
}

function removeMagnet(m) {
  levelGroup.remove(m.obj.group);
  m.obj.group.traverse((c) => { if (c.geometry) c.geometry.dispose(); });
  removeLabel(m.label);
  state.magnets = state.magnets.filter((x) => x !== m);
  if (state.selected === m) select(null);
}

// ------------------------------------------------------------------ level scenery
let sceneryLabels = [];
let targetFx = null;
let fixedObjs = [];      // septum / kicker of the injection line
let kickFlash = 0;       // seconds the kicker field stays visible after a bunch passes

function paintPoles(o, B) {
  const up = B > 0, off = Math.abs(B) < 1e-6;
  const low = off ? COL.off : up ? COL.N : COL.S;
  const high = off ? COL.off : up ? COL.S : COL.N;
  o.lowPoleMat.color.copy(low); o.lowPoleMat.emissive.copy(low);
  o.upPoleMat.color.copy(high); o.upPoleMat.emissive.copy(high);
}

function buildScenery(level) {
  // electron gun / injection point
  const s = level.start;
  const gun = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.0, 24), M.gun);
  body.rotation.z = Math.PI / 2;
  body.position.set(-0.75, BEAM_Y, 0);
  body.castShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 12, 32), new THREE.MeshBasicMaterial({ color: '#4cc3ff' }));
  ring.rotation.y = Math.PI / 2;
  ring.position.set(-0.24, BEAM_Y, 0);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.6, BEAM_Y - 0.2, 0.3), M.steel);
  stand.position.set(-0.75, (BEAM_Y - 0.2) / 2, 0);
  stand.castShadow = true;
  gun.add(body, ring, stand);
  const gunHolder = new THREE.Group();
  gunHolder.position.set(s.x, 0, s.z);
  gunHolder.rotation.y = s.heading;
  gunHolder.add(gun);
  levelGroup.add(gunHolder);
  sceneryLabels.push(addLabel('แหล่งอิเล็กตรอน', 'src', new THREE.Vector3(s.x - Math.cos(s.heading) * 0.8, 1.25, s.z + Math.sin(s.heading) * 0.8)));

  if (level.goalType === 'ring') {
    const P = level.injection || s;
    sceneryLabels.push(addLabel('จุดฉีด', 'tgt', new THREE.Vector3(P.x, 1.1, P.z)));
    // marker drawn at beam height (the beam flies BEAM_Y above the floor) + faint floor shadow
    const inj = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.17, 40), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    inj.rotation.x = -Math.PI / 2;
    inj.position.set(P.x, BEAM_Y, P.z);
    const injShadow = inj.clone();
    injShadow.material = new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.18 });
    injShadow.position.y = 0.012;
    levelGroup.add(inj, injShadow);
    // closure gate: ±posTol across the beam at the injection point
    const tol = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, level.ringTol.posTol * 2), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.6 }));
    tol.position.set(P.x, BEAM_Y, P.z);
    tol.rotation.y = P.heading;
    levelGroup.add(tol);
    targetFx = { mesh: inj, base: 1 };
  } else {
    const t = level.target;
    const tg = new THREE.Group();
    tg.position.set(t.x, 0, t.z);
    const disc = new THREE.Mesh(new THREE.RingGeometry(t.r - 0.06, t.r, 48), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = BEAM_Y; // same height as the beam, so what you see is what the physics checks
    const discShadow = new THREE.Mesh(disc.geometry, new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.15, side: THREE.DoubleSide }));
    discShadow.rotation.x = -Math.PI / 2;
    discShadow.position.y = 0.012;
    tg.add(discShadow);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, 2.2, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
    pillar.position.y = 1.1;
    tg.add(disc, pillar);
    if (t.heading !== undefined) {
      const ap = new THREE.Group();
      ap.rotation.y = t.heading;
      const torus = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 12, 40), new THREE.MeshStandardMaterial({ color: '#ffd34d', emissive: '#ffb000', emissiveIntensity: 0.6 }));
      torus.rotation.y = Math.PI / 2;
      torus.position.y = BEAM_Y;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, BEAM_Y - 0.3, 0.08), M.steel);
      post.position.y = (BEAM_Y - 0.3) / 2;
      // arrow on the floor showing the required direction
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 3), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.6 }));
      arrow.rotation.z = -Math.PI / 2;
      arrow.position.set(-t.r - 0.35, BEAM_Y, 0);
      ap.add(torus, post, arrow);
      tg.add(ap);
    }
    levelGroup.add(tg);
    targetFx = { mesh: disc, base: 1 };
    sceneryLabels.push(addLabel(t.heading !== undefined ? 'ช่องรับลำแสง' : 'เป้า', 'tgt', new THREE.Vector3(t.x, 2.0, t.z)));
  }

  // shielding walls
  for (const o of level.obstacles) {
    const h = 1.1;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(o.length, h, o.width), M.concrete);
    mesh.position.set(o.x, h / 2, o.z);
    mesh.rotation.y = o.angle;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), M.hazard);
    mesh.add(edges);
    levelGroup.add(mesh);
  }

  // fixed injection magnets (septum, pulsed kicker): not editable by the player
  fixedObjs = [];
  for (const f of level.fixed || []) {
    const o = makeMagnetObject(f.length, f.width);
    o.group.position.set(f.x, 0, f.z);
    o.group.rotation.y = f.angle;
    paintPoles(o, f.B);
    o.fMat.uniforms.uB.value = f.pulsed ? 0 : f.B;
    o.hit.visible = false;
    fixedObjs.push({ f, o });
    const tag = f.pulsed ? `${f.name} · พัลส์` : f.name;
    sceneryLabels.push(addLabel(`${tag} ${f.B.toFixed(2)} T`, 'src', new THREE.Vector3(f.x, 1.25, f.z)));
  }

  // girders (ring level): where the dipoles should sit
  for (const gd of level.girders) {
    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(gd.length, 0.02, gd.width));
    const line = new THREE.LineSegments(geo, new THREE.LineDashedMaterial({ color: '#4cc3ff', dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.7 }));
    line.computeLineDistances();
    line.position.set(gd.x, 0.02, gd.z);
    line.rotation.y = gd.angle;
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(gd.length, gd.width), new THREE.MeshBasicMaterial({ color: '#4cc3ff', transparent: true, opacity: 0.06, depthWrite: false }));
    fill.rotation.x = -Math.PI / 2;
    line.add(fill);
    levelGroup.add(line);
  }
}

// ------------------------------------------------------------------ beam visuals
const electron = new THREE.Group();
const eCore = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: '#e8f7ff' }));
const eGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: '#7fd0ff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
eGlow.scale.set(0.9, 0.9, 1);
// depth cues: a drop line from the electron to the floor and a dot where it lands
const dropLine = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -BEAM_Y, 0)]),
  new THREE.LineBasicMaterial({ color: '#7fd6ff', transparent: true, opacity: 0.6 }));
const dropDot = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: '#7fd6ff', transparent: true, opacity: 0.5 }));
dropDot.rotation.x = -Math.PI / 2;
dropDot.position.y = -BEAM_Y + 0.015;
electron.add(eCore, eGlow, dropLine, dropDot);
electron.visible = false;
scene.add(electron);

const arrowV = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.9, 0x46e3a0, 0.18, 0.1);
const arrowF = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.7, 0xff9a3c, 0.18, 0.1);
arrowV.visible = arrowF.visible = false;
scene.add(arrowV, arrowF);

const TRAIL_MAX = 12000;
const trailPos = new Float32Array(TRAIL_MAX * 3);
const trailAlpha = new Float32Array(TRAIL_MAX);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3).setUsage(THREE.DynamicDrawUsage));
trailGeo.setAttribute('aAlpha', new THREE.BufferAttribute(trailAlpha, 1).setUsage(THREE.DynamicDrawUsage));
trailGeo.setDrawRange(0, 0);
const trailMat = glowPointsMaterial('#4cc3ff', 0.16);
const trailPoints = new THREE.Points(trailGeo, trailMat);
trailPoints.frustumCulled = false;
const trailLine = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: '#7fd6ff', transparent: true, opacity: 0.85 }));
trailLine.frustumCulled = false;
// floor shadow of the trail: same buffer, shifted down to the floor
const trailShadow = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: '#4cc3ff', transparent: true, opacity: 0.3 }));
trailShadow.position.y = 0.015 - BEAM_Y;
trailShadow.frustumCulled = false;
scene.add(trailPoints, trailLine, trailShadow);
let trailCount = 0;

const PH_MAX = 1500;
const phPos = new Float32Array(PH_MAX * 3);
const phAlpha = new Float32Array(PH_MAX);
const phDir = new Float32Array(PH_MAX * 2);
const phLife = new Float32Array(PH_MAX);
const phGeo = new THREE.BufferGeometry();
phGeo.setAttribute('position', new THREE.BufferAttribute(phPos, 3).setUsage(THREE.DynamicDrawUsage));
phGeo.setAttribute('aAlpha', new THREE.BufferAttribute(phAlpha, 1).setUsage(THREE.DynamicDrawUsage));
const phMat = glowPointsMaterial('#ffd34d', 0.32);
const photons = new THREE.Points(phGeo, phMat);
photons.frustumCulled = false;
scene.add(photons);
let phNext = 0;
const PH_RANGE = 9; // metres a photon is drawn before fading

function emitPhoton(x, z, vx, vz) {
  const i = phNext; phNext = (phNext + 1) % PH_MAX;
  const n = Math.hypot(vx, vz);
  phPos[i * 3] = x; phPos[i * 3 + 1] = BEAM_Y; phPos[i * 3 + 2] = z;
  phDir[i * 2] = vx / n; phDir[i * 2 + 1] = vz / n;
  phLife[i] = PH_RANGE; phAlpha[i] = 1;
}
function advancePhotons(dist) {
  for (let i = 0; i < PH_MAX; i++) {
    if (phLife[i] <= 0) continue;
    phPos[i * 3] += phDir[i * 2] * dist;
    phPos[i * 3 + 2] += phDir[i * 2 + 1] * dist;
    phLife[i] -= dist;
    phAlpha[i] = phLife[i] <= 0 ? 0 : Math.min(1, phLife[i] / 3);
  }
  phGeo.attributes.position.needsUpdate = true;
  phGeo.attributes.aAlpha.needsUpdate = true;
}
function clearPhotons() { phLife.fill(0); phAlpha.fill(0); phGeo.attributes.aAlpha.needsUpdate = true; }

// predicted path
let predLine = null;
const predEnd = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.16, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
predEnd.rotation.x = -Math.PI / 2;
predEnd.visible = false;
scene.add(predEnd);
let lastPrediction = null;

function recomputePrediction() {
  state.predictDirty = false;
  if (predLine) { scene.remove(predLine); predLine.geometry.dispose(); predLine = null; }
  predEnd.visible = false;
  if (!state.predictOn) return;
  const cfg = simConfig(state.level, state.stage, state.magnets);
  const res = predict(cfg, { ds: 0.004, sampleEvery: 5, maxPath: state.level.goalType === 'ring' ? 80 : 40 });
  lastPrediction = res;
  const n = res.pts.length / 2;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = res.pts[i * 2]; arr[i * 3 + 1] = BEAM_Y; arr[i * 3 + 2] = res.pts[i * 2 + 1]; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const good = res.status === 'win';
  predLine = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: good ? '#46e3a0' : '#ffffff', dashSize: 0.16, gapSize: 0.1, transparent: true, opacity: 0.55 }));
  predLine.computeLineDistances();
  predLine.frustumCulled = false;
  const predShadow = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: good ? '#46e3a0' : '#ffffff', dashSize: 0.16, gapSize: 0.1, transparent: true, opacity: 0.22 }));
  predShadow.position.y = 0.015 - BEAM_Y;
  predShadow.frustumCulled = false;
  predLine.add(predShadow);
  scene.add(predLine);
  predEnd.position.set(res.pts[(n - 1) * 2], BEAM_Y, res.pts[(n - 1) * 2 + 1]);
  predEnd.material.color.set(good ? '#46e3a0' : '#ff6b7a');
  predEnd.visible = true;
}

// effects
const effects = [];
function burst(x, z, color, size = 1) {
  const mesh = new THREE.Mesh(new THREE.RingGeometry(0.2 * size, 0.28 * size, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, BEAM_Y, z);
  scene.add(mesh);
  effects.push({ mesh, t: 0, dur: size < 1 ? 0.6 : 1.0 });
}

// ------------------------------------------------------------------ run control
const run = { active: false, sim: null, acc: 0, lastTrailS: 0, lastPhS: 0, v0: 0, ended: false, ringWinShown: false };

function clearTrail() {
  trailCount = 0;
  trailGeo.setDrawRange(0, 0);
}

// Pressing Fire starts a continuous train of electron bunches. Every bunch is its
// own Simulation that reads the live magnet list, so the player can tune B, move
// or rotate magnets while the train runs and see the effect on the next bunches.
const TRAIN_MAX = 200;
const trainPos = new Float32Array(TRAIN_MAX * 3);
const trainAlpha = new Float32Array(TRAIN_MAX);
const trainGeo = new THREE.BufferGeometry();
trainGeo.setAttribute('position', new THREE.BufferAttribute(trainPos, 3).setUsage(THREE.DynamicDrawUsage));
trainGeo.setAttribute('aAlpha', new THREE.BufferAttribute(trainAlpha, 1).setUsage(THREE.DynamicDrawUsage));
trainGeo.setDrawRange(0, 0);
const trainMat = glowPointsMaterial('#9fe0ff', 0.45);
const trainPoints = new THREE.Points(trainGeo, trainMat);
trainPoints.frustumCulled = false;
scene.add(trainPoints);
const train = {
  active: false, sims: [], acc: 0, sinceSpawn: 0, spacing: 1, max: 30, // spacing in metres of path
  delivered: 0, lost: 0, won: false, lead: null, lastToast: -1e9,
};
const HIST_MAX = 2400; // trail points kept per bunch (x,z pairs)
// One drawn photon per 3° of bending. A real electron emits on average
// N = (5 / 2√3) α γ ≈ 25 photons per radian at 1.2 GeV (≈ 1.3 per 3°), so the
// rate ∝ |B| is physical; each dot stands for the photons of one electron.
const PH_DTHETA = (3 * Math.PI) / 180;

/** Bunch spacing from the slider. In the ring, the count is set so the train fills one lap evenly. */
function applySpacing() {
  const el = $('spacing');
  const sp = el ? parseFloat(el.value) : 1; // tolerate a stale cached index.html
  train.spacing = sp;
  train.max = state.level.goalType === 'ring'
    ? Math.max(1, Math.min(TRAIN_MAX, Math.floor((state.level.ringLength || 32.4) / sp)))
    : TRAIN_MAX;
  if ($('spacingVal')) $('spacingVal').textContent = `${sp.toFixed(1)} m · ${(sp / C * 1e9).toFixed(1)} ns`;
}

function setFireButton(running) {
  $('btnFire').innerHTML = running ? '■ หยุด <kbd>Space</kbd>' : '▶ ยิงอิเล็กตรอน <kbd>Space</kbd>';
  $('btnFire').classList.toggle('stop', running);
}

function fire() {
  if (state.placing) cancelPlacing();
  hideResult();
  clearTrail();
  clearPhotons();
  const ring = state.level.goalType === 'ring';
  Object.assign(train, {
    active: true, sims: [], acc: 0, sinceSpawn: Infinity, delivered: 0, lost: 0,
    won: false, lead: null, lastToast: -1e9,
  });
  applySpacing();
  run.ended = false;
  $('hud').hidden = false;
  setFireButton(true);
  state.predictDirty = true;
}

/** Pause the train (keepTrail) or clear everything. */
function stopRun(keepTrail = true) {
  train.active = false;
  run.active = false;
  setFireButton(false);
  arrowV.visible = arrowF.visible = false;
  if (!keepTrail) {
    train.sims = [];
    train.lead = null;
    trainGeo.setDrawRange(0, 0);
    clearTrail();
    clearPhotons();
    electron.visible = false;
    $('hud').hidden = true;
  }
  state.predictDirty = true;
}

function loseBunch(sim, kind) {
  train.lost++;
  burst(sim.x[0], sim.x[2], '#ff6b7a', 0.45);
  const now = performance.now();
  if (now - train.lastToast < 3000) return;
  train.lastToast = now;
  let msg = sim.reason;
  if (kind === 'miss') {
    const c = sim.closure;
    msg = `กลับมาที่จุดฉีดแล้ว แต่คลาดด้านข้าง ${(c.lateral * 100).toFixed(1)} cm และมุม ${deg(c.angle).toFixed(2)}° · ต้องไม่เกิน ${(state.level.ringTol.posTol * 100).toFixed(0)} cm และ ${deg(state.level.ringTol.angTol).toFixed(0)}°`;
  } else if (sim.lost) {
    msg = 'bunch เบี่ยงออกจากวงหลังวนหลายรอบ เพราะวงนี้ยังไม่มี quadrupole ช่วยโฟกัส';
  } else if (kind === 'out' && state.level.goalType === 'target') {
    msg += ' · ดูทิศที่เลี้ยว แล้วลองปรับขนาดหรือเครื่องหมายของ B';
  }
  toast('✗ ' + msg, 3000);
}

function stepTrain(frameDt) {
  const ring = state.level.goalType === 'ring';
  train.acc += (frameDt * state.speed) / DS;   // accumulator → fixed dt steps
  let n = Math.min(Math.floor(train.acc), 4000);
  train.acc -= Math.floor(train.acc);
  const dist = n * DS;
  let winSim = null;
  while (n-- > 0) {
    train.sinceSpawn += DS;
    if (train.sinceSpawn >= train.spacing && train.sims.length < train.max) {
      const sim = new Simulation(simConfig(state.level, state.stage, state.magnets), DS);
      sim._bendAcc = 0;
      sim._v0 = sim.speedNow;
      sim._hist = [sim.x[0], sim.x[2]];
      sim._histS = 0;
      train.sims.push(sim);
      train.sinceSpawn = 0;
    }
    for (let i = train.sims.length - 1; i >= 0; i--) {
      const sim = train.sims[i];
      const st = sim.step();
      if (sim.kicking) kickFlash = 0.15;
      // Photons per unit path ∝ 1/ρ = |B|/Bρ, so emit one dot per fixed bend angle.
      if (sim.B[1] !== 0) {
        sim._bendAcc += (DS * Math.abs(sim.B[1])) / sim.b.brho;
        if (sim._bendAcc >= PH_DTHETA) { emitPhoton(sim.x[0], sim.x[2], sim.v[0], sim.v[2]); sim._bendAcc -= PH_DTHETA; }
      }
      if (sim.s - sim._histS >= 0.03) {
        sim._hist.push(sim.x[0], sim.x[2]);
        sim._histS = sim.s;
        if (sim._hist.length > HIST_MAX * 2) sim._hist.splice(0, 800);
      }
      let remove = false;
      if (ring) {
        if (st === 'win' && !train.won) { train.won = true; winSim = sim; }
        const miss = st === 'running' && sim.laps >= 1;
        if (sim.lost || (st !== 'running' && st !== 'win') || miss) { remove = true; loseBunch(sim, miss ? 'miss' : st); }
      } else if (st === 'win') {
        remove = true;
        train.delivered++;
        burst(sim.x[0], sim.x[2], '#ffd34d', 0.5);
        if (!train.won) { train.won = true; winSim = sim; }
      } else if (st !== 'running') {
        remove = true;
        loseBunch(sim, st);
      }
      if (remove) {
        train.sims.splice(i, 1);
        if (sim === train.lead) train.lead = null;
      }
    }
  }
  advancePhotons(dist);
  if (!train.lead) train.lead = train.sims[0] || null;   // follow the oldest bunch

  const k = train.sims.length;
  for (let i = 0; i < k; i++) {
    const sim = train.sims[i];
    trainPos[i * 3] = sim.x[0]; trainPos[i * 3 + 1] = BEAM_Y; trainPos[i * 3 + 2] = sim.x[2];
    trainAlpha[i] = sim === train.lead ? 0 : 1;   // the lead is drawn by the electron object
  }
  trainGeo.setDrawRange(0, k);
  trainGeo.attributes.position.needsUpdate = true;
  trainGeo.attributes.aAlpha.needsUpdate = true;

  // trail = history of the lead bunch, so it always shows the current layout
  const lead = train.lead;
  if (lead) {
    const h = lead._hist;
    trailCount = Math.min(h.length / 2, TRAIL_MAX);
    const off = h.length / 2 - trailCount;
    for (let i = 0; i < trailCount; i++) {
      trailPos[i * 3] = h[(off + i) * 2]; trailPos[i * 3 + 1] = BEAM_Y; trailPos[i * 3 + 2] = h[(off + i) * 2 + 1];
      trailAlpha[i] = 0.3 + 0.7 * Math.exp(-(trailCount - i) / 300);
    }
    trailGeo.setDrawRange(0, trailCount);
    trailGeo.attributes.position.needsUpdate = true;
    trailGeo.attributes.aAlpha.needsUpdate = true;
    electron.visible = true;
    updateElectronVisual(lead);
    updateHud(lead);
  } else {
    electron.visible = false;
    arrowV.visible = arrowF.visible = false;
  }
  $('hudN').textContent = ring ? `${k} bunch ในวง` : `${k} วิ่ง · ${train.delivered} ถึงเป้า`;
  if (winSim) onWin(winSim);
}

function updateElectronVisual(sim) {
  electron.position.set(sim.x[0], BEAM_Y, sim.x[2]);
  const v = new THREE.Vector3(sim.v[0], 0, sim.v[2]).normalize();
  arrowV.position.copy(electron.position);
  arrowV.setDirection(v);
  arrowV.visible = true;
  const By = sim.B[1];
  if (By !== 0) {
    // F = q v × B with B = (0, By, 0):  v × B = (−vz·By, 0, vx·By)
    const f = new THREE.Vector3(-sim.v[2] * By, 0, sim.v[0] * By).multiplyScalar(Math.sign(sim.b.q)).normalize();
    arrowF.position.copy(electron.position);
    arrowF.setDirection(f);
    arrowF.setLength(0.35 + 0.35 * Math.min(1, Math.abs(By) / 2), 0.16, 0.1);
    arrowF.visible = true;
  } else arrowF.visible = false;
}

function updateHud(sim) {
  $('hudS').textContent = sim.s.toFixed(2) + ' m';
  $('hudT').textContent = (sim.t * 1e9).toFixed(2) + ' ns';
  const vRatio = sim.speedNow / C;
  const drift = Math.abs(sim.speedNow - sim._v0) / sim._v0;
  $('hudV').textContent = vRatio.toFixed(9) + (drift < 1e-12 ? ' (คงที่)' : '');
  $('hudB').textContent = sim.B[1].toFixed(3) + ' T';
  const F = Math.abs(E_CHARGE * sim.speedNow * sim.B[1]);
  $('hudF').textContent = F === 0 ? '0 N' : F.toExponential(2) + ' N';
}

function onWin(sim) {
  const L = state.level;
  burst(sim.x[0], sim.x[2], '#46e3a0');
  const last = state.stage >= L.stages.length - 1;
  if (last) { progress[L.id] = true; saveProgress(); renderTabs(); }
  let text = '';
  if (L.goalType === 'ring') {
    const c = sim.closure;
    text = `อิเล็กตรอนเลี้ยวครบ 360° กลับมาที่จุดฉีด คลาดด้านข้าง ${(c.lateral * 100).toFixed(1)} cm มุม ${deg(c.angle).toFixed(2)}° ใช้เวลา 1 รอบ ${(sim.t * 1e9).toFixed(1)} ns (${(1 / sim.t / 1e6).toFixed(1)} ล้านรอบต่อวินาที)`;
  } else {
    text = `ระยะทาง ${sim.s.toFixed(2)} m ในเวลาจริง ${(sim.t * 1e9).toFixed(2)} ns · อัตราเร็วเปลี่ยนไป ${(Math.abs(sim.speedNow - sim._v0) / sim._v0).toExponential(1)} เท่า (คือไม่เปลี่ยน)`;
  }
  showResult({
    ok: true,
    title: last ? `ผ่านด่าน ${L.id}: ${L.title}` : `ขั้นที่ ${state.stage + 1} สำเร็จ`,
    text,
    lesson: last ? L.lesson : '',
    next: last ? (state.levelIdx < LEVELS.length - 1 ? 'ด่านถัดไป →' : null) : `ไปขั้นที่ ${state.stage + 2} →`,
    onNext: last ? () => loadLevel(state.levelIdx + 1) : () => setStage(state.stage + 1),
    watch: true,
  });
}

// ------------------------------------------------------------------ result modal & toast
let resultNext = null;
let resultWatch = false;
function showResult({ ok, title, text, lesson, next, onNext, watch = false }) {
  resultWatch = watch;
  $('resRetry').textContent = watch ? 'ดูขบวนอิเล็กตรอนต่อ' : 'ลองอีกครั้ง';
  $('resIcon').textContent = ok ? '✓' : '✗';
  $('resIcon').className = 'result-icon' + (ok ? '' : ' bad');
  $('resTitle').textContent = title;
  $('resText').textContent = text;
  $('resLesson').textContent = lesson || '';
  $('resNext').hidden = !next;
  $('resNext').textContent = next || '';
  resultNext = onNext;
  $('result').hidden = false;
}
function hideResult() { $('result').hidden = true; }
$('resRetry').onclick = () => { hideResult(); if (!resultWatch) stopRun(false); };
$('result').addEventListener('pointerdown', (e) => { if (e.target === $('result')) hideResult(); });
$('resNext').onclick = () => { hideResult(); resultNext && resultNext(); };

let toastTimer = 0;
function toast(msg, ms = 2500) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

// ------------------------------------------------------------------ UI: panels
function renderTabs() {
  const nav = $('levelTabs');
  nav.innerHTML = '';
  LEVELS.forEach((L, i) => {
    const b = document.createElement('button');
    b.innerHTML = `${L.id}. ${L.title}${progress[L.id] ? ' <span class="done">✓</span>' : ''}`;
    if (i === state.levelIdx) b.classList.add('active');
    b.onclick = () => loadLevel(i);
    nav.appendChild(b);
  });
}

function renderBrief() {
  const L = state.level;
  $('lvlNo').textContent = `ด่าน ${L.id} / ${LEVELS.length}`;
  $('lvlTitle').textContent = L.title;
  $('lvlBrief').textContent = L.brief;
  $('lvlGoal').textContent = L.goal;
  const sb = $('stageBadge');
  const st = L.stages[state.stage];
  sb.hidden = !st.intro;
  sb.textContent = st.intro || '';
  const ol = $('hintList');
  ol.innerHTML = '';
  L.hints.slice(0, state.hintsShown).forEach((h) => { const li = document.createElement('li'); li.textContent = h; ol.appendChild(li); });
  $('btnHint').hidden = state.hintsShown >= L.hints.length;
}

function fmtSmall(x) {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  return `${(x / 10 ** e).toFixed(2)}×10${sup(e)}`;
}
function sup(n) { return String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] ?? (c === '-' ? '⁻' : c)).join(''); }

function renderBeam() {
  const b = beam(state.level.stages[state.stage].E);
  $('beamReadout').innerHTML = `
    <dt>พลังงาน E</dt><dd>${b.E.toFixed(2)} GeV</dd>
    <dt>โมเมนตัม p</dt><dd>${b.p.toFixed(4)} GeV/c</dd>
    <dt>γ = E / mₑc²</dt><dd>${b.gamma.toFixed(0)}</dd>
    <dt>1 − β</dt><dd>${fmtSmall(1 - b.beta)}</dd>
    <dt>Bρ = 3.3356 p</dt><dd>${(3.3356 * b.p).toFixed(3)} T·m</dd>`;
  $('scaleBadge').textContent = `โหมดปรับ scale · เวลาช้าลง ${fmtSmall(C / state.speed)} เท่า · ระยะ (m) และ γ เป็นค่าจริง`;
}

function renderInspector() {
  const m = state.selected;
  $('invSection').hidden = state.level.inventory === 0;
  $('invCount').textContent = state.inventory;
  $('btnAdd').disabled = state.inventory <= 0 || run.active;
  $('magSection').hidden = !m;
  $('selectHint').hidden = !!m;
  if (!m) return;
  $('magName').textContent = `#${state.magnets.indexOf(m) + 1}`;
  $('bRange').value = m.B;
  if (document.activeElement !== $('bNum')) $('bNum').value = m.B.toFixed(3);
  const b = beam(state.level.stages[state.stage].E);
  const rho = m.B === 0 ? Infinity : bendRadius(b.p, m.B);
  let bend = 'ไม่เลี้ยว (B = 0)';
  if (rho !== Infinity) {
    const dirTxt = m.B > 0 ? 'ซ้าย' : 'ขวา';
    bend = m.length / rho >= 1 ? `วนในแม่เหล็ก (ρ < L)` : `≈ ${deg(Math.asin(m.length / rho)).toFixed(1)}° ไปทาง${dirTxt}`;
  }
  $('magReadout').innerHTML = `
    <dt>รัศมีวงเลี้ยว ρ</dt><dd>${rho === Infinity ? '∞' : rho.toFixed(3) + ' m'}</dd>
    <dt>มุมเลี้ยว*</dt><dd>${bend}</dd>
    <dt>ความยาว L</dt><dd>${m.length.toFixed(2)} m</dd>
    <dt>มุมวาง</dt><dd>${deg(m.angle).toFixed(1)}°</dd>
    <dt class="small" style="grid-column:1/-1">*ถ้าเข้าตั้งฉากกับหน้าแม่เหล็ก: sin θ = L/ρ</dt>`;
  $('btnRotL').disabled = $('btnRotR').disabled = m.lockPos;
  $('btnDel').disabled = m.lockPos || !!m.preset;
  $('btnLock').hidden = !m.preset;
  $('btnLock').textContent = m.lockPos ? '🔓 ปลดล็อกตำแหน่ง' : '🔒 คืนตำแหน่งเดิมและล็อก';
  $('btnApplyAll').hidden = state.magnets.length < 2;
}

function select(m) {
  const prev = state.selected;
  state.selected = m;
  if (prev && prev.obj) syncMagnet(prev);
  if (m) syncMagnet(m);
  renderInspector();
}

function setB(m, B) {
  m.B = Math.max(-2, Math.min(2, Math.round(B * 1000) / 1000));
  syncMagnet(m);
  renderInspector();
  state.predictDirty = true;
}

function setStage(i) {
  stopRun(false);
  state.stage = i;
  renderBrief();
  renderBeam();
  renderInspector();
  state.predictDirty = true;
  const intro = state.level.stages[i].intro;
  if (intro) toast(intro, 4000);
}

// ------------------------------------------------------------------ level loading
function fitView(L) {
  // Fit the arena's projected footprint into the free area of the window.
  const b = L.bounds;
  const free = { w: Math.max(320, window.innerWidth - (window.innerWidth > 900 ? 640 : 40)), h: Math.max(260, window.innerHeight - 200) };
  cam.target.set((b.minX + b.maxX) / 2, 0, (b.minZ + b.maxZ) / 2);
  cam.zoom = cam.zoomGoal = 40;
  updateCamera();
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, z] of [[b.minX, b.minZ], [b.maxX, b.minZ], [b.minX, b.maxZ], [b.maxX, b.maxZ]]) {
    _v.set(x, 0, z).project(camera);
    minX = Math.min(minX, _v.x); maxX = Math.max(maxX, _v.x); minY = Math.min(minY, _v.y); maxY = Math.max(maxY, _v.y);
  }
  const wPx = ((maxX - minX) / 2) * window.innerWidth, hPx = ((maxY - minY) / 2) * window.innerHeight;
  cam.zoomGoal = cam.zoom = 40 * Math.min(free.w / wPx, free.h / hPx);
  cam.zoomGoal = Math.max(12, Math.min(140, cam.zoomGoal));
}

function loadLevel(i) {
  stopRun(false);
  hideResult();
  for (const m of [...state.magnets]) removeMagnet(m);
  for (const l of sceneryLabels) removeLabel(l);
  sceneryLabels = [];
  while (levelGroup.children.length) {
    const c = levelGroup.children.pop();
    c.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  }
  state.levelIdx = i;
  state.level = LEVELS[i];
  state.stage = 0;
  state.magnets = [];
  state.selected = null;
  state.placing = null;
  state.inventory = state.level.inventory;
  state.hintsShown = 0;
  const L = state.level;
  for (const p of L.preplaced) createMagnet(p);
  buildScenery(L);
  floorMat.uniforms.uBounds.value.set(L.bounds.minX, L.bounds.minZ, L.bounds.maxX, L.bounds.maxZ);
  fitView(L);
  state.predictOn = L.predictDefault;
  $('chkPredict').checked = state.predictOn;
  renderTabs();
  renderBrief();
  renderBeam();
  renderInspector();
  state.predictDirty = true;
  if (L.preplaced.length) select(state.magnets[0]);
  const intro = L.stages[0].intro;
  if (intro) toast(intro, 4000);
}

// ------------------------------------------------------------------ input
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function floorPoint(cx, cy, y = 0) {
  ndc.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  groundPlane.constant = -y;
  const p = new THREE.Vector3();
  return raycaster.ray.intersectPlane(groundPlane, p) ? p : null;
}
function pickMagnet(cx, cy) {
  ndc.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(state.magnets.map((m) => m.obj.hit), false);
  return hits.length ? hits[0].object.userData.magnet : null;
}

function snapPosition(m, x, z) {
  const L = state.level;
  if (L.girders.length) {
    let best = null, bd = 0.9;
    for (const g of L.girders) {
      const taken = state.magnets.some((o) => o !== m && Math.hypot(o.x - g.x, o.z - g.z) < 0.05);
      if (taken) continue;
      const d = Math.hypot(g.x - x, g.z - z);
      if (d < bd) { bd = d; best = g; }
    }
    if (best) return { x: best.x, z: best.z, angle: best.angle, snapped: true };
  }
  return { x: Math.round(x * 4) / 4, z: Math.round(z * 4) / 4, angle: m.angle, snapped: false };
}

function moveMagnet(m, x, z) {
  const s = snapPosition(m, x, z);
  m.x = s.x; m.z = s.z; m.angle = s.angle;
  syncMagnet(m);
  renderInspector();
  state.predictDirty = true;
}

function startPlacing() {
  if (state.inventory <= 0) return;
  const sz = state.level.magnetSize;
  const c = cam.target;
  const m = createMagnet({ x: c.x, z: c.z, angle: 0, length: sz.length, width: sz.width, B: 0 });
  state.inventory--;
  state.placing = m;
  select(m);
  stageEl.className = 'placing';
  toast('คลิกบนพื้นเพื่อวางแม่เหล็ก · Q / E หมุน · Esc ยกเลิก');
}
function cancelPlacing() {
  if (!state.placing) return;
  removeMagnet(state.placing);
  state.placing = null;
  state.inventory++;
  stageEl.className = '';
  renderInspector();
}

const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  if (state.placing) {
    state.placing = null;
    stageEl.className = '';
    renderInspector();
    state.predictDirty = true;
    return;
  }
  const m = run.active ? null : pickMagnet(e.clientX, e.clientY);
  if (m) {
    select(m);
    if (!m.lockPos) {
      const p = floorPoint(e.clientX, e.clientY, 0);
      state.dragging = { m, dx: m.x - p.x, dz: m.z - p.z };
      stageEl.className = 'grabbing';
    }
  } else {
    if (!run.active) select(null);
    state.panning = { x: e.clientX, y: e.clientY };
    stageEl.className = 'grabbing';
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (state.placing) {
    const p = floorPoint(e.clientX, e.clientY, 0);
    if (p) moveMagnet(state.placing, p.x, p.z);
    return;
  }
  if (state.dragging) {
    const p = floorPoint(e.clientX, e.clientY, 0);
    if (p) moveMagnet(state.dragging.m, p.x + state.dragging.dx, p.z + state.dragging.dz);
    return;
  }
  if (state.panning) {
    const a = floorPoint(state.panning.x, state.panning.y);
    const b = floorPoint(e.clientX, e.clientY);
    if (a && b) { cam.target.x += a.x - b.x; cam.target.z += a.z - b.z; }
    state.panning = { x: e.clientX, y: e.clientY };
    return;
  }
  const m = run.active ? null : pickMagnet(e.clientX, e.clientY);
  stageEl.className = m && !m.lockPos ? 'grab' : '';
});
canvas.addEventListener('pointerup', () => {
  if (state.dragging || state.panning) stageEl.className = '';
  state.dragging = null;
  state.panning = null;
});
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  cam.zoomGoal = Math.max(12, Math.min(140, cam.zoomGoal * Math.exp(-e.deltaY * 0.0015)));
}, { passive: false });

function rotateSelected(dir, fine) {
  const m = state.selected;
  if (!m || m.lockPos || run.active) return;
  const step = rad(fine ? 1 : 15);
  m.angle = Math.round((m.angle + dir * step) / step) * step;
  syncMagnet(m);
  renderInspector();
  state.predictDirty = true;
}
function deleteSelected() {
  const m = state.selected;
  if (!m || m.lockPos || m.preset || run.active) return;
  if (state.placing === m) { cancelPlacing(); return; }
  removeMagnet(m);
  state.inventory++;
  renderInspector();
  state.predictDirty = true;
}
function rotateView(dir) { cam.azGoal += dir * Math.PI / 2; }
function toggleFire() { if (train.active) stopRun(true); else fire(); }

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement && e.target.type === 'number') return;
  const k = e.key.toLowerCase();
  if (e.code === 'Space') { e.preventDefault(); toggleFire(); }
  else if (k === 'q') rotateSelected(1, e.shiftKey);
  else if (k === 'e') rotateSelected(-1, e.shiftKey);
  else if (k === 'delete' || k === 'backspace') deleteSelected();
  else if (k === 'escape') { if (state.placing) cancelPlacing(); else { select(null); hideResult(); $('help').hidden = true; } }
  else if (k === '[') rotateView(-1);
  else if (k === ']') rotateView(1);
  else if (k === 'r') stopRun(false);
  else if (k === 't') toggleTopView();
});

// panel controls
$('btnFire').onclick = toggleFire;
$('btnReset').onclick = () => stopRun(false);
$('btnAdd').onclick = startPlacing;
$('btnRotL').onclick = () => rotateSelected(1, false);
$('btnRotR').onclick = () => rotateSelected(-1, false);
$('btnDel').onclick = deleteSelected;
$('btnLock').onclick = () => {
  const m = state.selected;
  if (!m || !m.preset || run.active) return;
  if (m.lockPos) {
    m.lockPos = false;
    toast('ปลดล็อกแล้ว ลากย้ายหรือหมุน (Q / E) ได้ · ด่านนี้ออกแบบให้ปรับแค่ B', 3500);
  } else {
    Object.assign(m, m.preset, { lockPos: true });
  }
  syncMagnet(m);
  renderInspector();
  state.predictDirty = true;
};
$('btnHint').onclick = () => { state.hintsShown++; renderBrief(); };
$('btnApplyAll').onclick = () => {
  const B = state.selected.B;
  for (const m of state.magnets) { m.B = B; syncMagnet(m); }
  state.predictDirty = true;
  toast(`ตั้ง B = ${B.toFixed(3)} T ให้แม่เหล็กทั้ง ${state.magnets.length} ตัว`);
};
$('bRange').addEventListener('input', (e) => state.selected && setB(state.selected, parseFloat(e.target.value)));
$('bNum').addEventListener('change', (e) => { const v = parseFloat(e.target.value); if (state.selected && Number.isFinite(v)) setB(state.selected, v); });
document.querySelectorAll('.b-steps button').forEach((b) => {
  b.onclick = () => state.selected && setB(state.selected, state.selected.B + parseFloat(b.dataset.db));
});
$('chkPredict').addEventListener('change', (e) => { state.predictOn = e.target.checked; state.predictDirty = true; });
$('spacing')?.addEventListener('input', applySpacing);
$('speed').addEventListener('input', (e) => { state.speed = parseFloat(e.target.value); renderBeam(); });
$('btnViewL').onclick = () => rotateView(-1);
$('btnViewR').onclick = () => rotateView(1);
const ISO_EL = Math.atan(1 / Math.SQRT2), TOP_EL = rad(89.9);
function toggleTopView() {
  const top = cam.elGoal < TOP_EL - 0.01;
  cam.elGoal = top ? TOP_EL : ISO_EL;
  cam.azGoal += top ? -Math.PI / 4 : Math.PI / 4; // top view: grid axis-aligned, beam runs left→right
  $('btnTop').classList.toggle('on', top);
  $('btnTop').textContent = top ? '3D' : '2D';
}
$('btnTop').onclick = toggleTopView;
$('btnZoomIn').onclick = () => (cam.zoomGoal = Math.min(140, cam.zoomGoal * 1.2));
$('btnZoomOut').onclick = () => (cam.zoomGoal = Math.max(12, cam.zoomGoal / 1.2));
$('btnHelp').onclick = () => ($('help').hidden = false);
$('helpClose').onclick = () => ($('help').hidden = true);

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  updateCamera();
});

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  cam.az += (cam.azGoal - cam.az) * Math.min(1, dt * 8);
  cam.el += (cam.elGoal - cam.el) * Math.min(1, dt * 8);
  cam.zoom += (cam.zoomGoal - cam.zoom) * Math.min(1, dt * 10);
  updateCamera();
  trailMat.uniforms.uZoom.value = cam.zoom;
  phMat.uniforms.uZoom.value = cam.zoom;

  for (const m of state.magnets) m.obj.fMat.uniforms.uTime.value = time;
  if (targetFx) {
    const s = 1 + 0.08 * Math.sin(time * 3);
    targetFx.mesh.scale.set(s, s, s);
  }
  for (let i = effects.length - 1; i >= 0; i--) {
    const fx = effects[i];
    fx.t += dt;
    const k = fx.t / fx.dur;
    fx.mesh.scale.setScalar(1 + k * 5);
    fx.mesh.material.opacity = 1 - k;
    if (k >= 1) { scene.remove(fx.mesh); fx.mesh.geometry.dispose(); effects.splice(i, 1); }
  }

  trainMat.uniforms.uZoom.value = cam.zoom;
  if (train.active) stepTrain(dt);
  for (const { f, o } of fixedObjs) {
    o.fMat.uniforms.uTime.value = time;
    if (f.pulsed) o.fMat.uniforms.uB.value = kickFlash > 0 ? f.B : 0;
  }
  kickFlash = Math.max(0, kickFlash - dt);
  if (state.predictDirty) recomputePrediction();
  eGlow.material.opacity = 0.75 + 0.25 * Math.sin(time * 12);

  renderer.render(scene, camera);
  updateLabels();
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ boot
updateCamera();
loadLevel(0);
try { if (!localStorage.getItem('beamline.m1.seenHelp')) { $('help').hidden = false; localStorage.setItem('beamline.m1.seenHelp', '1'); } } catch { $('help').hidden = false; }
frame();

// expose for debugging in the console
window.__m1 = { state, run, train, LEVELS };
