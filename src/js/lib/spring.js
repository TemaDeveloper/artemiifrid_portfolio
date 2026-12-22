// Springs described the way Apple describes them: damping ratio (1 = no overshoot)
// and response in seconds. Solved exactly for any time step, so a spring can be
// re-targeted or handed a new velocity at any moment without a jump.

export class Spring {
  constructor(value = 0, { damping = 1, response = 0.4 } = {}) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.damping = damping;
    this.response = response;
  }

  configure({ damping = this.damping, response = this.response } = {}) {
    this.damping = damping;
    this.response = response;
    return this;
  }

  jump(value) {
    this.value = this.target = value;
    this.velocity = 0;
  }

  step(dt) {
    const w = (2 * Math.PI) / this.response;
    const z = this.damping;
    const d = this.value - this.target;
    const v = this.velocity;
    if (z >= 1) {
      const decay = Math.exp(-w * dt);
      const c = v + w * d;
      this.value = this.target + (d + c * dt) * decay;
      this.velocity = (v - w * c * dt) * decay;
    } else {
      const wd = w * Math.sqrt(1 - z * z);
      const decay = Math.exp(-z * w * dt);
      const cos = Math.cos(wd * dt);
      const sin = Math.sin(wd * dt);
      const b = (v + z * w * d) / wd;
      this.value = this.target + decay * (d * cos + b * sin);
      this.velocity = decay * (v * cos - ((z * w * v + w * w * d) / wd) * sin);
    }
    return this.value;
  }

  get settled() {
    return Math.abs(this.value - this.target) < 0.1 && Math.abs(this.velocity) < 2;
  }
}

// Where a flick would come to rest (exponential decay, the same form scrolling uses).
export const project = (velocity, rate = 0.998) => ((velocity / 1000) * rate) / (1 - rate);

// Past an edge the content follows less and less.
export const rubberband = (over, size, c = 0.55) => (over * size * c) / (size + c * Math.abs(over));

// Pointer velocity from the last few moves, in px/s.
export class Velocity {
  constructor() { this.points = []; }
  add(value, time) {
    this.points.push([value, time]);
    while (this.points.length > 2 && time - this.points[0][1] > 90) this.points.shift();
  }
  get(now) {
    const p = this.points;
    if (p.length < 2 || now - p[p.length - 1][1] > 60) return 0;
    const [v0, t0] = p[0];
    const [v1, t1] = p[p.length - 1];
    return t1 > t0 ? ((v1 - v0) / (t1 - t0)) * 1000 : 0;
  }
}

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
