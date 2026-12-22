// One field of dots that can gather into any drawing. A drawing is a function that
// paints with `ink` and `accent`; it is sampled once and every dot gets a place in it.
import { reducedMotion } from './spring.js';

const INK = '#ff0000';
const ACCENT = '#0000ff';
const TAU = Math.PI * 2;

// Repeatable noise, so a drawing looks the same on every visit.
const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Dots sit on a grid, so a drawing reads as print, not as noise.
export function sample(draw, width, height, pitch, seed = 7) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.lineCap = ctx.lineJoin = 'round';
  draw(ctx, canvas.width, canvas.height, { ink: INK, accent: ACCENT, pitch });
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const rnd = random(seed);
  const out = [];
  for (let y = pitch / 2; y < canvas.height; y += pitch) {
    for (let x = (width % pitch) / 2 + pitch / 2; x < canvas.width; x += pitch) {
      const i = (Math.floor(y) * canvas.width + Math.floor(x)) * 4;
      if (data[i + 3] > 110) out.push([x, y, data[i + 2] > data[i] ? 1 : 0]);
    }
  }
  // Left to right, with a little disorder: neighbours stay neighbours when the drawing changes.
  return out.map((p) => [p, p[0] + rnd() * width * 0.12]).sort((m, n) => m[1] - n[1]).map(([p]) => p);
}

export class DotField {
  constructor(canvas, { pitch = 0, push = 22 } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.pitch = pitch;
    this.push = push;
    this.dots = [];
    this.pointer = null;
    this.visible = false;
    this.frame = 0;
    this.tick = this.tick.bind(this);

    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.wake();
    }, { rootMargin: '80px' }).observe(canvas);
    document.addEventListener('visibilitychange', () => this.wake());
    for (const query of ['(prefers-color-scheme: dark)', '(prefers-contrast: more)']) {
      matchMedia(query).addEventListener('change', () => { this.readColours(); this.wake(true); });
    }
    reducedMotion.addEventListener('change', () => this.wake(true));

    if (matchMedia('(hover: hover)').matches) {
      canvas.addEventListener('pointermove', (e) => {
        const box = canvas.getBoundingClientRect();
        this.pointer = [e.clientX - box.left, e.clientY - box.top];
        this.wake();
      });
      canvas.addEventListener('pointerleave', () => { this.pointer = null; this.wake(); });
    }
    // A press sends a ring through the drawing.
    canvas.addEventListener('click', (e) => {
      const box = canvas.getBoundingClientRect();
      this.ripple(e.clientX - box.left, e.clientY - box.top);
    });
  }

  readColours() {
    const probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--ink);background-color:var(--accent)';
    this.canvas.parentNode.append(probe);
    const style = getComputedStyle(probe);
    this.colours = [style.color, style.backgroundColor];
    probe.remove();
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h || (w === this.w && h === this.h)) return;
    const first = !this.w;
    this.w = w;
    this.h = h;
    this.scale = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * this.scale);
    this.canvas.height = Math.round(h * this.scale);
    if (!this.colours) this.readColours();
    if (this.draw) this.gather(this.draw, { settle: !first });
    this.onresize?.(w, h);
    this.wake(true);
  }

  // Give every dot a place in the drawing. `settle` puts them there at once.
  gather(draw, { settle = false } = {}) {
    this.draw = draw;
    if (!this.w) return;
    const pitch = this.pitch || Math.min(6, Math.max(3.6, this.h / 46));
    this.size = pitch * 0.36;
    const places = sample(draw, this.w, this.h, pitch);
    const before = this.dots.length;
    const fresh = !this.dots.length;
    const still = settle || reducedMotion.matches;
    while (this.dots.length < places.length) {
      const i = this.dots.length;
      const [tx, ty] = places[i];
      const angle = Math.random() * TAU;
      const far = this.h * (0.25 + Math.random() * 0.5);
      // A new dot splits off from one that is already there.
      const twin = before ? this.dots[Math.floor((i / places.length) * before)] : null;
      this.dots.push({
        x: still ? tx : twin ? twin.x : tx + Math.cos(angle) * far,
        y: still ? ty : twin ? twin.y : ty + Math.sin(angle) * far,
        vx: 0, vy: 0, tx, ty, accent: 0, wait: 0,
        speed: 9 + Math.random() * 5,
        alpha: fresh && !still ? 0 : 1,
      });
    }
    this.dots.length = places.length;
    this.dots.forEach((dot, i) => {
      [dot.tx, dot.ty, dot.next] = places[i];
      dot.wait = still ? 0 : (places[i][0] / this.w) * 0.22 + Math.random() * 0.08;
      if (still) { dot.x = dot.tx; dot.y = dot.ty; dot.vx = dot.vy = 0; dot.accent = dot.next; dot.alpha = 1; }
    });
    this.wake(true);
  }

  ripple(x, y) {
    if (reducedMotion.matches) return;
    for (const dot of this.dots) {
      const dx = dot.tx - x;
      const dy = dot.ty - y;
      const far = Math.hypot(dx, dy) || 1;
      const force = 420 * Math.exp(-far / 260);
      dot.kick = { wait: far / 900, x: (dx / far) * force, y: (dy / far) * force };
    }
    this.wake();
  }

  wake(once = false) {
    const run = this.visible && !document.hidden && this.w;
    if (!run) { cancelAnimationFrame(this.frame); this.frame = 0; if (once && this.w) this.paint(); return; }
    if (!this.frame) { this.last = 0; this.frame = requestAnimationFrame(this.tick); }
  }

  tick(now) {
    const dt = Math.min(0.034, this.last ? (now - this.last) / 1000 : 0.016);
    this.last = now;
    const moving = this.step(dt);
    this.paint();
    // Once every dot is home there is nothing left to draw.
    this.frame = moving && this.visible && !document.hidden ? requestAnimationFrame(this.tick) : 0;
  }

  step(dt) {
    if (reducedMotion.matches) return false;
    const reach = 70;
    let moving = false;
    for (const dot of this.dots) {
      if (dot.wait > 0) { dot.wait -= dt; moving = true; continue; }
      if (dot.next !== undefined) { dot.accent = dot.next; dot.next = undefined; }
      if (dot.kick) {
        moving = true;
        dot.kick.wait -= dt;
        if (dot.kick.wait <= 0) { dot.vx += dot.kick.x; dot.vy += dot.kick.y; dot.kick = null; }
      }
      let tx = dot.tx;
      let ty = dot.ty;
      if (this.pointer) {
        const dx = tx - this.pointer[0];
        const dy = ty - this.pointer[1];
        const far = Math.hypot(dx, dy) || 1;
        if (far < reach) {
          const force = (1 - far / reach) ** 2 * this.push;
          tx += (dx / far) * force;
          ty += (dy / far) * force;
        }
      }
      // Critically damped, solved exactly
      const w = dot.speed;
      const decay = Math.exp(-w * dt);
      const ax = dot.x - tx;
      const ay = dot.y - ty;
      const cx = dot.vx + w * ax;
      const cy = dot.vy + w * ay;
      dot.x = tx + (ax + cx * dt) * decay;
      dot.y = ty + (ay + cy * dt) * decay;
      dot.vx = (dot.vx - w * cx * dt) * decay;
      dot.vy = (dot.vy - w * cy * dt) * decay;
      if (dot.alpha < 1) dot.alpha = Math.min(1, dot.alpha + dt * 2.4);
      if (dot.alpha < 1 || Math.abs(dot.x - tx) + Math.abs(dot.y - ty) > 0.05 || Math.abs(dot.vx) + Math.abs(dot.vy) > 0.5) moving = true;
    }
    return moving;
  }

  paint() {
    const { ctx, scale, size } = this;
    if (!this.colours) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    for (let tone = 0; tone < 2; tone++) {
      ctx.fillStyle = this.colours[tone];
      ctx.globalAlpha = this.dots[0]?.alpha ?? 1;
      ctx.beginPath();
      for (const dot of this.dots) {
        if (dot.accent !== tone) continue;
        ctx.moveTo(dot.x + size, dot.y);
        ctx.arc(dot.x, dot.y, size, 0, TAU);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
