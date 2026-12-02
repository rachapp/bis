// Level definitions for Module 1. Every level is built from an exact
// "solution" path (straights + bends) so the target is guaranteed reachable;
// test.html checks that each solution really wins in the physics core.
import { beam, BRHO_COEF, dirOf, leftOf } from './physics.js';

const deg = (d) => (d * Math.PI) / 180;

/** Walk a path of straights and bends, producing exact magnet layouts. */
class PathBuilder {
  constructor(x, z, heading, E) {
    this.x = x; this.z = z; this.h = heading;
    this.p = beam(E).p;
    this.magnets = [];
  }
  straight(len) {
    const d = dirOf(this.h);
    this.x += d[0] * len; this.z += d[2] * len;
    return this;
  }
  /** Rectangular magnet whose entry face is perpendicular to the beam. */
  bendPerp(theta, L, W, extra = {}) {
    const sg = Math.sign(theta), a = Math.abs(theta);
    const rho = L / Math.sin(a);
    const d = rho * (1 - Math.cos(a));
    const f = dirOf(this.h), n = leftOf(this.h);
    this.magnets.push({
      x: this.x + f[0] * L / 2 + sg * n[0] * d / 2,
      z: this.z + f[2] * L / 2 + sg * n[2] * d / 2,
      angle: this.h, length: L, width: W,
      B: (sg * BRHO_COEF * this.p) / rho,
      ...extra,
    });
    this.x += f[0] * L + sg * n[0] * d;
    this.z += f[2] * L + sg * n[2] * d;
    this.h += theta;
    return this;
  }
  /** Rectangular magnet whose exit face is perpendicular to the outgoing beam (e.g. a septum parallel to the stored orbit). */
  bendExitPerp(theta, L, W, extra = {}) {
    const sg = Math.sign(theta), a = Math.abs(theta);
    const rho = L / Math.sin(a);
    const d = rho * (1 - Math.cos(a));
    const axis = this.h + theta;
    const f = dirOf(axis), n = leftOf(axis);
    this.magnets.push({
      x: this.x + f[0] * L / 2 - sg * n[0] * d / 2,
      z: this.z + f[2] * L / 2 - sg * n[2] * d / 2,
      angle: axis, length: L, width: W,
      B: (sg * BRHO_COEF * this.p) / rho,
      ...extra,
    });
    this.x += f[0] * L - sg * n[0] * d;
    this.z += f[2] * L - sg * n[2] * d;
    this.h += theta;
    return this;
  }
  /** Rectangular magnet with symmetric entry/exit (θ/2 each side), as in a ring. */
  bendSym(theta, L, W) {
    const sg = Math.sign(theta), a = Math.abs(theta);
    const rho = L / (2 * Math.sin(a / 2));
    const sag = rho * (1 - Math.cos(a / 2));
    const axis = this.h + theta / 2;
    const f = dirOf(axis), n = leftOf(axis);
    const qx = this.x + f[0] * L, qz = this.z + f[2] * L;
    this.magnets.push({
      x: (this.x + qx) / 2 - sg * n[0] * sag / 2,
      z: (this.z + qz) / 2 - sg * n[2] * sag / 2,
      angle: axis, length: L, width: W,
      B: (sg * BRHO_COEF * this.p) / rho,
    });
    this.x = qx; this.z = qz;
    this.h += theta;
    return this;
  }
}

// ---------------------------------------------------------------- Level 1
function level1() {
  const E = 1.2, L = 2.0, W = 1.4;
  const start = { x: -6, z: 1, heading: 0 };
  const pb = new PathBuilder(start.x, start.z, start.heading, E)
    .straight(3).bendPerp(deg(30), L, W).straight(4.5);
  const sol = pb.magnets;
  return {
    id: 1,
    title: 'พาไปเป้า',
    brief: 'ลำอิเล็กตรอนพลังงาน 1.2 GeV วิ่งเป็นเส้นตรง แต่เป้าอยู่เฉียงไปทางซ้าย ปรับความเข้มสนาม B ของ bending magnet ให้อิเล็กตรอนเลี้ยวพอดี',
    goal: 'ปรับ B ของแม่เหล็กตัวเดียวให้อิเล็กตรอนเข้าเป้า',
    hints: [
      'แรงลอเรนซ์ F = q v × B ตั้งฉากกับความเร็วเสมอ อิเล็กตรอนจึงเลี้ยวเป็นส่วนโค้งของวงกลม',
      'B มากขึ้น → รัศมีวงเลี้ยว ρ = 3.3356 p / B เล็กลง → เลี้ยวมากขึ้น',
      'ลองกลับเครื่องหมาย B ดู อิเล็กตรอนจะเลี้ยวไปอีกทาง',
    ],
    lesson: 'สังเกตว่า |v| คงที่ตลอดทาง แม่เหล็กไม่ได้ดูดอิเล็กตรอนเข้าหา และไม่ได้ทำให้ช้าลง มันแค่เปลี่ยนทิศ',
    stages: [{ E }],
    magnetSize: { length: L, width: W },
    inventory: 0,
    preplaced: [{ ...sol[0], B: 0, lockPos: true }],
    girders: [],
    obstacles: [],
    start,
    target: { x: pb.x, z: pb.z, r: 0.45 },
    goalType: 'target',
    bounds: { minX: -8, maxX: 6, minZ: -5, maxZ: 4 },
    view: { x: -1, z: -0.5, zoom: 46 },
    predictDefault: true,
    solution: [{ magnets: sol }],
  };
}

// ---------------------------------------------------------------- Level 2
function level2() {
  const E = 1.2, L = 1.6, W = 1.2;
  const start = { x: -8, z: 0, heading: 0 };
  const pb = new PathBuilder(start.x, start.z, start.heading, E)
    .straight(2.5).bendPerp(deg(30), L, W).straight(2.0).bendPerp(deg(-30), L, W).straight(3.5);
  return {
    id: 2,
    title: 'หลบสิ่งกีดขวาง',
    brief: 'มีผนังกั้นรังสีขวางแนวลำแสง และช่องรับลำแสงต้องการให้อิเล็กตรอนเข้ามาตรงแนว (ทิศ +x) วางแม่เหล็กเองได้สูงสุด 3 ตัว',
    goal: 'พาอิเล็กตรอนหลบผนัง แล้วเข้าช่องรับในทิศตรง (คลาดได้ ±6°)',
    hints: [
      'กด "+ วางแม่เหล็ก" แล้วคลิกบนพื้นเพื่อวาง ลากเพื่อย้าย กด Q / E เพื่อหมุน',
      'ถ้าเลี้ยวซ้ายด้วยตัวแรก แล้วเลี้ยวขวาเท่ากันด้วยตัวที่สอง ลำแสงจะขนานกับแนวเดิมแต่เลื่อนออกด้านข้าง (dogleg)',
      'B ติดลบ = สนามชี้ลง แรงจึงกลับทิศ อิเล็กตรอนเลี้ยวขวา',
    ],
    lesson: 'Dogleg คือวิธีที่ beamline จริงใช้เลื่อนลำอนุภาคหลบอุปกรณ์ โดยไม่เปลี่ยนทิศสุดท้าย',
    stages: [{ E }],
    magnetSize: { length: L, width: W },
    inventory: 3,
    preplaced: [],
    girders: [],
    obstacles: [
      { x: 1.0, z: 0.6, angle: 0, length: 0.8, width: 2.4 },
      { x: -2.2, z: 1.6, angle: 0, length: 1.2, width: 1.2 },
      { x: -1.2, z: -3.6, angle: 0, length: 3.0, width: 0.6 },
    ],
    start,
    target: { x: pb.x, z: pb.z, r: 0.4, heading: 0, headingTol: deg(6) },
    goalType: 'target',
    bounds: { minX: -10, maxX: 5, minZ: -5, maxZ: 4 },
    view: { x: -2.5, z: -0.5, zoom: 42 },
    predictDefault: false,
    solution: [{ magnets: pb.magnets }],
  };
}

// ---------------------------------------------------------------- Level 3
function level3() {
  const L = 1.8, W = 1.6;
  const start = { x: -8, z: 3, heading: 0 };
  const mk = (E) => new PathBuilder(start.x, start.z, start.heading, E)
    .straight(2).bendPerp(deg(45), L, W).straight(2.5).bendPerp(deg(45), L, W).straight(3);
  const low = mk(0.6), high = mk(1.2);
  return {
    id: 3,
    title: 'เปลี่ยนพลังงาน',
    brief: 'ทีมตั้งแม่เหล็กไว้แล้วสำหรับลำ 0.6 GeV ลองยิงดูก่อน จากนั้นเครื่องเร่งจะเพิ่มพลังงานเป็น 1.2 GeV ตำแหน่งแม่เหล็กล็อกไว้ ปรับได้แค่ B',
    goal: 'ขั้นที่ 1: ยิงที่ 0.6 GeV · ขั้นที่ 2: ปรับ B ให้ลำ 1.2 GeV ไปถึงเป้า',
    hints: [
      'ทางโค้งเดิมต้องการรัศมี ρ เท่าเดิม และ ρ = Bρ / B',
      'Bρ (magnetic rigidity) = 3.3356 × p โตตามพลังงาน',
      'พลังงานเพิ่มเป็น 2 เท่า → p เพิ่ม 2 เท่า → ต้องเพิ่ม B 2 เท่า',
    ],
    lesson: 'ในเครื่องเร่งจริง เมื่อเร่งพลังงานขึ้น กระแสในแม่เหล็กทุกตัวต้องเพิ่มตามไปพร้อมกัน เพื่อให้ Bρ = 3.3356 p สอดคล้องกับวงโคจรเดิม',
    stages: [
      { E: 0.6, intro: 'ขั้นที่ 1 · 0.6 GeV: แม่เหล็กตั้งค่าไว้แล้ว กด ยิง ได้เลย' },
      { E: 1.2, intro: 'ขั้นที่ 2 · 1.2 GeV: พลังงานเพิ่มเป็น 2 เท่า ลำแสงเดิมจะเลี้ยวไม่พอ ปรับ B ใหม่' },
    ],
    magnetSize: { length: L, width: W },
    inventory: 0,
    preplaced: low.magnets.map((m) => ({ ...m, B: Math.round(m.B * 1000) / 1000, lockPos: true })),
    girders: [],
    obstacles: [
      { x: 1.5, z: -1.5, angle: 0, length: 1.0, width: 3.0 },
      { x: -5.0, z: -2.5, angle: 0, length: 1.5, width: 1.5 },
      { x: -3.4, z: -0.2, angle: 0, length: 1.0, width: 1.0 },
    ],
    start,
    target: { x: high.x, z: high.z, r: 0.4, heading: deg(90), headingTol: deg(6) },
    goalType: 'target',
    bounds: { minX: -10, maxX: 4, minZ: -6, maxZ: 5 },
    view: { x: -3, z: -0.5, zoom: 40 },
    predictDefault: false,
    solution: [{ magnets: low.magnets }, { magnets: high.magnets }],
  };
}

// ---------------------------------------------------------------- Level 4
// Storage ring with off-axis injection: transfer line → septum → pulsed kicker.
function level4() {
  const E = 1.2, L = 2.0, W = 0.8, S = 2.0, LS = 8.0, N = 8;
  // Ring: 8 × 45° dipoles. The two straights at 0° and 180° are long (LS); the
  // 0° one holds the injection point P0 at its middle. Opposite straights are
  // equal, so the polygon closes.
  const pb = new PathBuilder(0, 0, 0, E).straight(LS / 2);
  let lap = LS / 2;
  for (let i = 0; i < N; i++) {
    pb.bendSym(deg(360 / N), L, W);
    lap += (L / (2 * Math.sin(deg(360 / N) / 2))) * deg(360 / N);  // arc length ρθ
    const st = i === N - 1 ? LS / 2 : i === 3 ? LS : S;
    pb.straight(st);
    lap += st;
  }
  const cx = pb.magnets.reduce((a, m) => a + m.x, 0) / N;
  const cz = pb.magnets.reduce((a, m) => a + m.z, 0) / N;
  const mags = pb.magnets.map((m) => ({ ...m, x: m.x - cx, z: m.z - cz }));
  const injection = { x: -cx, z: -cz, heading: 0 };

  // Transfer line from outside the ring (+z side, the ring centre is on the −z side).
  // gun → 20° line → septum (−14°, exit face parallel to the stored orbit) → drift →
  // kicker (−6°, pulsed) → lands exactly on the closed orbit at P0.
  const tAng = deg(20), kAng = deg(6);
  const tl = new PathBuilder(0, 0, tAng, E)
    .straight(4.5)
    .bendExitPerp(-(tAng - kAng), 1.0, 0.24, { name: 'Septum', kind: 'septum' })
    .straight(1.2)
    .bendPerp(-kAng, 0.6, 0.4, { name: 'Kicker', kind: 'kicker', pulsed: true });
  const ox = injection.x - tl.x, oz = injection.z - tl.z;    // shift so the line ends at P0
  const fixed = tl.magnets.map((m) => ({ ...m, x: m.x + ox, z: m.z + oz }));
  const start = { x: ox, z: oz, heading: tAng };
  const transferLen = 4.5 + 1.0 + 1.2 + 0.6;

  // Arena bounds from everything in the level, with a margin.
  const pts = [...mags, ...fixed, start];
  const pad = 2;
  const bounds = {
    minX: Math.floor(Math.min(...pts.map((p) => p.x)) - pad), maxX: Math.ceil(Math.max(...pts.map((p) => p.x)) + pad),
    minZ: Math.floor(Math.min(...pts.map((p) => p.z)) - pad), maxZ: Math.ceil(Math.max(...pts.map((p) => p.z)) + pad),
  };
  return {
    id: 4,
    title: 'ฉีดเข้าวง = Storage Ring',
    brief: 'อิเล็กตรอนจากแหล่งวิ่งมาตาม transfer line ผ่าน septum และ kicker เข้าสู่วง วางแม่เหล็ก 8 ตัวลงบนฐาน (เส้นประบนพื้น) ให้เลี้ยวตัวละ 45° รวม 360° แล้วกลับมาที่จุดฉีดในทิศเดิม',
    goal: 'กลับถึงจุดฉีด คลาดด้านข้างไม่เกิน 15 cm และมุมไม่เกิน 2° แล้วขบวนจะสะสมอยู่ในวง',
    hints: [
      'ลากแม่เหล็กไปใกล้ฐาน มันจะดูดเข้าตำแหน่งและมุมให้เอง',
      'แม่เหล็กยาว L = 2 m เลี้ยว 45° ต้องการ ρ = L / (2 sin 22.5°) ≈ 2.61 m',
      'ในวงจริง dipole ทุกตัวต่ออนุกรมกับแหล่งจ่ายไฟเดียว ใช้ปุ่ม "ใช้ B นี้กับทุกตัว"',
      'Kicker เป็นแม่เหล็กแบบพัลส์ ติดแค่ตอน bunch ใหม่ผ่านครั้งแรก รอบถัดไปจึงไม่เตะ bunch ที่วนอยู่แล้ว',
    ],
    lesson: 'นี่คือการฉีดแบบ storage ring: septum พาลำจาก transfer line มาขนานกับวงโดยไม่รบกวนลำที่วนอยู่ แล้ว kicker ที่ติดเป็นพัลส์สั้นกว่า 1 รอบเตะ bunch ใหม่เข้าวงโคจร bunch จึงสะสมเพิ่มได้เรื่อยๆ และปล่อยแสงซินโครตรอนออกตามแนวสัมผัสทุกครั้งที่เลี้ยว ถ้าปล่อยวนนานจะเห็น bunch ค่อยๆ เบี่ยง เพราะวงนี้ยังไม่มี quadrupole ช่วยโฟกัส',
    stages: [{ E }],
    magnetSize: { length: L, width: W },
    inventory: N,
    preplaced: [],
    fixed,
    girders: mags.map((m) => ({ x: m.x, z: m.z, angle: m.angle, length: L, width: W })),
    obstacles: [],
    start,
    injection,
    injMinPath: transferLen + 5,
    ringLength: lap,
    target: null,
    goalType: 'ring',
    ringTol: { posTol: 0.15, angTol: deg(2) },
    bounds,
    view: { x: 0, z: 0, zoom: 30 },
    predictDefault: false,
    solution: [{ magnets: mags }],
  };
}

export const LEVELS = [level1(), level2(), level3(), level4()];

/** Build the physics config for a level/stage from the current magnet list. */
export function simConfig(level, stageIdx, magnets) {
  const E = level.stages[stageIdx].E;
  const goal = level.goalType === 'ring'
    ? { type: 'ring', ...level.ringTol, ...(level.injection || {}), minPath: level.injMinPath }
    : { type: 'target', ...level.target };
  return {
    E,
    start: level.start,
    magnets: level.fixed && level.fixed.length ? [...level.fixed, ...magnets] : magnets,
    obstacles: level.obstacles,
    bounds: level.bounds,
    goal,
    maxPath: level.goalType === 'ring' ? 400 : 120,
  };
}
