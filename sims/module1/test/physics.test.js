// Physics tests for Module 1, written as plain {name, fn} cases so they can be
// moved to Vitest unchanged later (wrap each in `test(name, fn)`).
import {
  beam, bendRadius, borisPush, eulerPush, Simulation, predict, fieldAt, insideBox, C, ME_KG, E_CHARGE,
} from '../src/physics.js';
import { LEVELS, simConfig } from '../src/levels.js';

const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);

/** Fly an electron in a uniform field By from the origin heading +x. */
function uniformOrbit(E, By, ds, steps, push = borisPush) {
  const b = beam(E);
  const dt = ds / b.speed;
  const x = [0, 0, 0], v = [b.speed, 0, 0], B = [0, By, 0];
  for (let i = 0; i < steps; i++) push(x, v, B, b.k, dt);
  return { x, v, b, dt };
}

export const tests = [
  {
    name: 'รัศมีวงเลี้ยวในสนามสม่ำเสมอ ตรงสูตร ρ = 3.3356 p/B ภายใน 0.1% (1.2 GeV, 1.4 T)',
    fn() {
      const E = 1.2, B = 1.4, ds = 0.002;
      const b = beam(E);
      const rhoExpected = bendRadius(b.p, B);
      // B > 0 bends an electron toward −z, so the centre is at (0, 0, −ρ).
      const dt = ds / b.speed, x = [0, 0, 0], v = [b.speed, 0, 0];
      let sum = 0, n = 0;
      const steps = Math.ceil((2 * Math.PI * rhoExpected) / ds);
      for (let i = 0; i < steps; i++) {
        borisPush(x, v, [0, B, 0], b.k, dt);
        sum += Math.hypot(x[0], x[2] + rhoExpected); n++;
      }
      const rho = sum / n;
      assert(rel(rho, rhoExpected) < 1e-3, `ρ = ${rho.toFixed(5)} m, คาด ${rhoExpected.toFixed(5)} m`);
      assert(Math.abs(rhoExpected - 2.86) < 0.02, `ρ(1.2 GeV, 1.4 T) = ${rhoExpected.toFixed(3)} m ควร ≈ 2.86 m`);
      return `ρ = ${rho.toFixed(5)} m vs สูตร ${rhoExpected.toFixed(5)} m (ต่าง ${(rel(rho, rhoExpected) * 100).toExponential(1)}%)`;
    },
  },
  {
    name: 'อัตราเร็วในสนามแม่เหล็ก |v| ไม่เปลี่ยนเกินระดับ round-off หลัง 10⁶ step',
    fn() {
      const { v, b } = uniformOrbit(1.2, 1.4, 0.002, 1_000_000);
      const d = rel(Math.hypot(...v), b.speed);
      assert(d < 1e-12, `|Δv|/v = ${d.toExponential(2)}`);
      return `|Δv|/v = ${d.toExponential(2)}`;
    },
  },
  {
    name: 'วงปิด: เลี้ยวครบ 360° แล้วกลับจุดเริ่มภายใน 1 mm',
    fn() {
      const E = 1.2, B = 1.4, N = 10000;
      const b = beam(E);
      const T = (2 * Math.PI * b.gamma * ME_KG) / (E_CHARGE * B); // period
      const dt = T / N;
      const x = [0, 0, 0], v = [b.speed, 0, 0];
      for (let i = 0; i < N; i++) borisPush(x, v, [0, B, 0], b.k, dt);
      const err = Math.hypot(x[0], x[2]);
      assert(err < 1e-3, `คลาด ${(err * 1000).toFixed(3)} mm`);
      return `คลาด ${(err * 1e6).toFixed(2)} µm`;
    },
  },
  {
    name: 'Euler ทำให้วงบาน (|v| โต) แต่ Boris ไม่บาน — ใช้อธิบายในเกม',
    fn() {
      const steps = 20000, ds = 0.01;
      const e = uniformOrbit(1.2, 1.4, ds, steps, eulerPush);
      const bo = uniformOrbit(1.2, 1.4, ds, steps, borisPush);
      const ge = Math.hypot(...e.v) / e.b.speed - 1;
      const gb = Math.hypot(...bo.v) / bo.b.speed - 1;
      assert(ge > 1e-3 && Math.abs(gb) < 1e-12, `Euler ${ge}, Boris ${gb}`);
      return `|v| โตขึ้น: Euler ${(ge * 100).toFixed(2)}% · Boris ${gb.toExponential(1)}`;
    },
  },
  {
    name: 'แม่เหล็ก hard-edge: ในกล่อง B คงที่ นอกกล่องเป็นศูนย์ และสนามรวมกันได้',
    fn() {
      const m1 = { x: 0, z: 0, angle: Math.PI / 6, length: 2, width: 1, B: 1.2 };
      const m2 = { x: 0.5, z: 0, angle: 0, length: 1, width: 1, B: -0.2 };
      assert(insideBox(m1, 0.8, -0.4), 'จุดตามแกนที่หมุนแล้วควรอยู่ในกล่อง');
      assert(!insideBox(m1, 0, 0.8), 'จุดนอกกล่องด้านข้าง');
      assert(fieldAt([m1], 5, 5)[1] === 0, 'นอกกล่อง B = 0');
      assert(Math.abs(fieldAt([m1, m2], 0.4, 0)[1] - 1.0) < 1e-12, 'สนามซ้อนกันต้องบวกกัน');
      return 'ผ่าน';
    },
  },
  {
    name: 'มุมเลี้ยวผ่านแม่เหล็กที่เข้าตั้งฉาก: sin θ = L/ρ (ภายใน 0.1°)',
    fn() {
      const E = 1.2, L = 2, B = 1.0;
      const b = beam(E);
      const rho = bendRadius(b.p, B);
      const cfg = {
        E, start: { x: -3, z: 0, heading: 0 },
        magnets: [{ x: 0, z: -0.3, angle: 0, length: L, width: 1.6, B }],
        obstacles: [], bounds: { minX: -10, maxX: 10, minZ: -10, maxZ: 10 },
        goal: { type: 'target', x: 99, z: 99, r: 0.1 }, maxPath: 6,
      };
      const sim = new Simulation(cfg, 0.001);
      while (sim.x[0] < 2 && sim.status === 'running') sim.step();
      const theta = sim.heading * 180 / Math.PI;
      const expected = Math.asin(L / rho) * 180 / Math.PI;
      assert(Math.abs(theta - expected) < 0.1, `θ = ${theta.toFixed(3)}°, คาด ${expected.toFixed(3)}°`);
      return `θ = ${theta.toFixed(3)}° vs ${expected.toFixed(3)}°`;
    },
  },
  ...LEVELS.flatMap((L) => L.solution.map((sol, si) => ({
    name: `ด่าน ${L.id}${L.stages.length > 1 ? ` ขั้น ${si + 1}` : ''} (${L.title}): ทางเฉลยไปถึงเป้าจริง`,
    fn() {
      const res = predict(simConfig(L, si, sol.magnets), { ds: 0.002, sampleEvery: 1000 });
      assert(res.status === 'win', `ผล: ${res.status} — ${res.reason}`);
      const Bs = sol.magnets.map((m) => m.B.toFixed(3)).join(', ');
      return `B = [${Bs}] T` + (res.closure ? ` · คลาด ${(res.closure.lateral * 1000).toFixed(1)} mm, ${(res.closure.angle * 180 / Math.PI).toFixed(3)}°` : '');
    },
  }))),
  ...LEVELS.filter((L) => L.goalType === 'target').map((L) => ({
    name: `ด่าน ${L.id}: ถ้า B = 0 ทุกตัว ต้องไม่ผ่าน`,
    fn() {
      const mags = L.solution[L.solution.length - 1].magnets.map((m) => ({ ...m, B: 0 }));
      const res = predict(simConfig(L, L.stages.length - 1, mags), { sampleEvery: 1000 });
      assert(res.status !== 'win', 'ผ่านได้โดยไม่ใช้แม่เหล็ก');
      return res.reason;
    },
  })),
  {
    name: 'ด่าน 4: transfer line ไม่ผ่านแม่เหล็กในวงก่อนถึงจุดฉีด',
    fn() {
      const L = LEVELS[3];
      const ring = L.solution[0].magnets;
      const sim = new Simulation(simConfig(L, 0, ring), 0.002);
      while (sim.s < L.injMinPath - 5) {
        sim.step();
        assert(!ring.some((m) => insideBox(m, sim.x[0], sim.x[2])), `เข้า dipole ของวงที่ s = ${sim.s.toFixed(2)} m`);
      }
      const R = L.injection;
      const off = Math.hypot(sim.x[0] - R.x, sim.x[2] - R.z);
      return `ถึงแนวจุดฉีดโดยไม่แตะ dipole · ระยะจากจุดฉีดตอนจบ transfer line ${off.toFixed(3)} m`;
    },
  },
  {
    name: 'ด่าน 4: ลำที่วนอยู่ไม่เข้า septum และ kicker เตะแค่รอบแรก (วน 3 รอบ)',
    fn() {
      const L = LEVELS[3];
      const septum = L.fixed.find((m) => m.kind === 'septum');
      const sim = new Simulation({ ...simConfig(L, 0, L.solution[0].magnets), maxPath: 1e9 }, 0.002);
      let kicksAfter = 0, inSeptumAfter = 0;
      while (sim.laps < 3 && sim.s < L.injMinPath + 4 * L.ringLength) {
        sim.step();
        if (sim.s > L.injMinPath) {
          if (sim.kicking) kicksAfter++;
          if (insideBox(septum, sim.x[0], sim.x[2])) inSeptumAfter++;
        }
        assert(!sim.lost && (sim.status === 'running' || sim.status === 'win'), `หลุดวง: ${sim.reason}`);
      }
      assert(sim.laps >= 3, `วนได้ ${sim.laps} รอบ`);
      assert(kicksAfter === 0, `kicker เตะซ้ำ ${kicksAfter} step`);
      assert(inSeptumAfter === 0, `ลำวนเข้า septum ${inSeptumAfter} step`);
      return `วนครบ ${sim.laps} รอบ · ความยาววง ${L.ringLength.toFixed(2)} m · คลาดรอบแรก ${(sim.closure.lateral * 1000).toFixed(1)} mm`;
    },
  },
  {
    name: 'ด่าน 4: ถ้า kicker ติดค้าง (ไม่เป็นพัลส์) bunch จะถูกเตะออกจากวงตอนกลับมา',
    fn() {
      const L = LEVELS[3];
      const cfg = simConfig(L, 0, L.solution[0].magnets);
      cfg.magnets = cfg.magnets.map((m) => (m.pulsed ? { ...m, pulsed: false } : m));
      const res = predict(cfg, { sampleEvery: 1000 });
      assert(res.status !== 'win', 'ปิดวงได้ทั้งที่ kicker ติดค้าง');
      return res.closure ? `คลาดมุม ${(res.closure.angle * 180 / Math.PI).toFixed(2)}°` : res.reason;
    },
  },
  {
    name: 'ด่าน 3: ใช้ B ของ 0.6 GeV กับลำ 1.2 GeV ต้องไม่ผ่าน (ต้องเพิ่ม B 2 เท่า)',
    fn() {
      const L = LEVELS[2];
      const res = predict(simConfig(L, 1, L.preplaced), { sampleEvery: 1000 });
      assert(res.status !== 'win', 'ผ่านได้โดยไม่ต้องปรับ B');
      const ratio = L.solution[1].magnets[0].B / L.solution[0].magnets[0].B;
      assert(Math.abs(ratio - beam(1.2).p / beam(0.6).p) < 1e-9, `B ต้องโตตาม p: ${ratio}`);
      return `${res.reason} · B(1.2)/B(0.6) = ${ratio.toFixed(4)}`;
    },
  },
];

export function runAll() {
  return tests.map((t) => {
    const t0 = performance.now();
    try {
      const detail = t.fn();
      return { name: t.name, ok: true, detail, ms: performance.now() - t0 };
    } catch (e) {
      return { name: t.name, ok: false, detail: e.message, ms: performance.now() - t0 };
    }
  });
}
