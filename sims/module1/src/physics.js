// Physics core for Module 1 — pure JS, no rendering dependency.
// Units: SI in the core (m, s, T, kg, C). Energies/momenta given in GeV, GeV/c.
// Coordinates: beam moves in the horizontal x–z plane, magnetic field along y.

export const C = 299792458;                 // m/s
export const E_CHARGE = 1.602176634e-19;    // C
export const ME_KG = 9.1093837015e-31;      // kg
export const ME_GEV = 0.51099895e-3;        // GeV
export const BRHO_COEF = 1e9 / C;           // T·m per (GeV/c)  = 3.33564...

/** Beam parameters for an electron of total energy E (GeV). */
export function beam(E_GeV, q = -E_CHARGE) {
  const gamma = E_GeV / ME_GEV;
  const beta = Math.sqrt(1 - 1 / (gamma * gamma));
  const p = Math.sqrt(E_GeV * E_GeV - ME_GEV * ME_GEV); // GeV/c
  return {
    E: E_GeV,
    gamma,
    beta,
    p,
    speed: beta * C,
    q,
    k: q / (gamma * ME_KG),      // q/(γm): in a pure B field γ is constant
    brho: BRHO_COEF * p,         // magnetic rigidity Bρ [T·m]
  };
}

/** Bending radius ρ [m] = 3.3356 p/B  (p in GeV/c, B in T). */
export function bendRadius(p_GeV, B) {
  return (3.3356 * p_GeV) / Math.abs(B);
}

/**
 * Boris pusher for a pure magnetic field. Rotates v about B, so |v| is
 * conserved to round-off; then drifts x. Arrays [x,y,z] are updated in place.
 * k = q/(γm)
 */
export function borisPush(x, v, B, k, dt) {
  const h = (k * dt) / 2;
  const tx = B[0] * h, ty = B[1] * h, tz = B[2] * h;
  const f = 2 / (1 + tx * tx + ty * ty + tz * tz);
  const sx = tx * f, sy = ty * f, sz = tz * f;
  // v' = v + v × t
  const vpx = v[0] + (v[1] * tz - v[2] * ty);
  const vpy = v[1] + (v[2] * tx - v[0] * tz);
  const vpz = v[2] + (v[0] * ty - v[1] * tx);
  // v+ = v + v' × s
  v[0] += vpy * sz - vpz * sy;
  v[1] += vpz * sx - vpx * sz;
  v[2] += vpx * sy - vpy * sx;
  x[0] += v[0] * dt;
  x[1] += v[1] * dt;
  x[2] += v[2] * dt;
}

/** Explicit Euler (for teaching only: its orbit spirals outward). */
export function eulerPush(x, v, B, k, dt) {
  const ax = k * (v[1] * B[2] - v[2] * B[1]);
  const ay = k * (v[2] * B[0] - v[0] * B[2]);
  const az = k * (v[0] * B[1] - v[1] * B[0]);
  x[0] += v[0] * dt; x[1] += v[1] * dt; x[2] += v[2] * dt;
  v[0] += ax * dt; v[1] += ay * dt; v[2] += az * dt;
}

/** Lorentz force F = q v × B [N]. */
export function lorentzForce(q, v, B) {
  return [
    q * (v[1] * B[2] - v[2] * B[1]),
    q * (v[2] * B[0] - v[0] * B[2]),
    q * (v[0] * B[1] - v[1] * B[0]),
  ];
}

// ---- Plane geometry helpers -------------------------------------------------
// heading h (rad) measured counter-clockwise seen from +y:  dir = (cos h, 0, −sin h)
export const dirOf = (h) => [Math.cos(h), 0, -Math.sin(h)];
export const leftOf = (h) => [-Math.sin(h), 0, -Math.cos(h)];
export const headingOf = (v) => Math.atan2(-v[2], v[0]);
export const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Oriented box in the x–z plane: {x, z, angle, length, width}.
 * length runs along dirOf(angle), width along leftOf(angle).
 */
export function toLocal(box, px, pz) {
  const dx = px - box.x, dz = pz - box.z;
  const c = Math.cos(box.angle), s = Math.sin(box.angle);
  return [dx * c - dz * s, -dx * s - dz * c];
}

export function insideBox(box, px, pz) {
  const [u, w] = toLocal(box, px, pz);
  return Math.abs(u) <= box.length / 2 && Math.abs(w) <= box.width / 2;
}

/**
 * Total field B(x) = sum over hard-edge dipoles (uniform By inside the box,
 * zero outside). Written as a sum so quadrupoles / fringe fields can be added.
 */
export function fieldAt(magnets, px, pz, out = [0, 0, 0], pulsedOn = true) {
  out[0] = 0; out[1] = 0; out[2] = 0;
  for (let i = 0; i < magnets.length; i++) {
    const m = magnets[i];
    if (m.pulsed && !pulsedOn) continue;
    if (m.B !== 0 && insideBox(m, px, pz)) out[1] += m.B;
  }
  return out;
}

/** True if the point is inside any pulsed magnet (injection kicker). */
export function insidePulsed(magnets, px, pz) {
  for (let i = 0; i < magnets.length; i++) {
    if (magnets[i].pulsed && insideBox(magnets[i], px, pz)) return true;
  }
  return false;
}

// ---- Simulation ---------------------------------------------------------------

/**
 * One electron flying through a layout.
 * cfg = { E, start:{x,z,heading}, magnets, obstacles, bounds:{minX,maxX,minZ,maxZ},
 *         goal:{type:'target', x, z, r, heading?, headingTol?}
 *            | {type:'ring', posTol, angTol, x?, z?, heading?, minPath?},
 *         maxPath }
 * Ring goal: the closure is checked at the injection point (x, z, heading), or at
 * start if absent, and only after minPath metres so the first pass does not count.
 * Magnets with `pulsed: true` (kickers) act on a bunch only during its first pass:
 * the real pulse is shorter than one revolution, so stored bunches never feel it.
 * ds = path length per step [m]; dt = ds / v is fixed (fixed timestep).
 */
export class Simulation {
  constructor(cfg, ds = 0.002) {
    this.cfg = cfg;
    this.b = beam(cfg.E);
    this.dt = ds / this.b.speed;
    this.ds = ds;
    const d = dirOf(cfg.start.heading);
    this.x = [cfg.start.x, 0, cfg.start.z];
    this.v = [d[0] * this.b.speed, 0, d[2] * this.b.speed];
    this.B = [0, 0, 0];
    this.t = 0;
    this.s = 0;
    this.status = 'running';   // running | win | hit | out | timeout
    this.reason = '';
    this.laps = 0;
    this.closure = null;        // {lateral, angle} at first return (ring goal)
    this._prevAlong = -1;
    const g = cfg.goal;
    this._ring = g.type === 'ring'
      ? { x: g.x ?? cfg.start.x, z: g.z ?? cfg.start.z, heading: g.heading ?? cfg.start.heading, minPath: g.minPath ?? 3 }
      : null;
    const h0 = this._ring ? this._ring.heading : cfg.start.heading;
    this._d0 = dirOf(h0);
    this._n0 = leftOf(h0);
    this.kickArmed = true;     // pulsed magnets still fire for this bunch
    this.kicking = false;      // inside a firing kicker this step
    this._wasInKick = false;
  }

  get heading() { return headingOf(this.v); }
  get speedNow() { return Math.hypot(this.v[0], this.v[1], this.v[2]); }

  step() {
    const cfg = this.cfg;
    fieldAt(cfg.magnets, this.x[0], this.x[2], this.B, this.kickArmed);
    borisPush(this.x, this.v, this.B, this.b.k, this.dt);
    if (this.kickArmed) {
      const inKick = insidePulsed(cfg.magnets, this.x[0], this.x[2]);
      this.kicking = inKick;
      if (inKick) this._wasInKick = true;
      else if (this._wasInKick) this.kickArmed = false;   // left the kicker: pulse is over
    } else this.kicking = false;
    this.t += this.dt;
    this.s += this.ds;
    if (this.status !== 'running' && !(this.status === 'win' && cfg.goal.type === 'ring')) return this.status;

    const px = this.x[0], pz = this.x[2];
    const bd = cfg.bounds;
    if (px < bd.minX || px > bd.maxX || pz < bd.minZ || pz > bd.maxZ) {
      return this._end('out', 'อิเล็กตรอนหลุดออกนอกพื้นที่');
    }
    for (const o of cfg.obstacles) {
      if (insideBox(o, px, pz)) return this._end('hit', 'อิเล็กตรอนชนผนังกั้น');
    }

    const g = cfg.goal;
    if (g.type === 'target' && this.status === 'running') {
      if (Math.hypot(px - g.x, pz - g.z) <= g.r) {
        if (g.heading !== undefined) {
          const err = Math.abs(wrapAngle(this.heading - g.heading));
          if (err > g.headingTol) {
            return this._end('hit', `เข้าเป้าผิดมุม ${(err * 180 / Math.PI).toFixed(1)}° (ยอมได้ ±${(g.headingTol * 180 / Math.PI).toFixed(0)}°)`);
          }
        }
        return this._end('win', 'ถึงเป้าแล้ว');
      }
    } else if (g.type === 'ring') {
      const R = this._ring;
      const rx = px - R.x, rz = pz - R.z;
      const along = rx * this._d0[0] + rz * this._d0[2];
      if (this._prevAlong < 0 && along >= 0 && this.s > R.minPath) {
        const lateral = Math.abs(rx * this._n0[0] + rz * this._n0[2]);
        if (lateral < 1.0) {
          this.laps++;
          const ang = Math.abs(wrapAngle(this.heading - R.heading));
          if (this.laps === 1) {
            this.closure = { lateral, angle: ang };
            if (lateral <= g.posTol && ang <= g.angTol) {
              this.status = 'win';
              this.reason = 'ปิดวงสำเร็จ';
            }
          }
        }
      }
      this._prevAlong = along;
    }

    if (this.status === 'running' && this.s > cfg.maxPath) {
      return this._end('timeout', 'อิเล็กตรอนวนอยู่ในสนามแม่เหล็ก ไปไม่ถึงไหน (B แรงเกิน รัศมีเล็กกว่าแม่เหล็ก)');
    }
    return this.status;
  }

  _end(status, reason) {
    if (this.status === 'win') { this.lost = status; return this.status; } // ring already closed: keep the win
    this.status = status;
    this.reason = reason;
    return status;
  }
}

/** Run a headless simulation and return sampled points (for the predicted path). */
export function predict(cfg, { ds = 0.002, sampleEvery = 10, maxPath } = {}) {
  const sim = new Simulation({ ...cfg, maxPath: maxPath ?? cfg.maxPath }, ds);
  const pts = [sim.x[0], sim.x[2]];
  let n = 0;
  const limit = (maxPath ?? cfg.maxPath) / ds + 2;
  while (n < limit) {
    const st = sim.step();
    n++;
    if (n % sampleEvery === 0) pts.push(sim.x[0], sim.x[2]);
    if (st !== 'running' && !(st === 'win' && cfg.goal.type === 'ring')) break;
    if (cfg.goal.type === 'ring' && sim.laps >= 1) break;
  }
  pts.push(sim.x[0], sim.x[2]);
  return { pts, status: sim.status, reason: sim.reason, closure: sim.closure, sim };
}
