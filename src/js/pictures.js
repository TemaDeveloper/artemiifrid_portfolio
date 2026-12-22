// The drawings the dots gather into. Each one says what the work is about.
import { TALL, STATES, CANADA } from './outlines.js';

const TAU = Math.PI * 2;

const stroke = (ctx, colour, width, draw) => {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  draw(ctx);
  ctx.stroke();
};

// The top of the page: a trend that climbs across the whole width, week by week.
export function trend(ctx, w, h, { ink, accent, pitch }) {
  // Bars are two dots wide and three apart, so every bar comes out the same.
  const step = pitch * 5;
  const count = Math.ceil(w / step);
  const edge = (w % pitch) / 2;
  const value = (i) => {
    const t = i / (count - 1);
    return 0.16 + 0.62 * t ** 1.7 + 0.06 * Math.sin(i * 1.3) + 0.045 * Math.sin(i * 0.57 + 1);
  };
  ctx.fillStyle = ink;
  for (let i = 0; i < count; i++) {
    const tall = Math.max(0.05, value(i)) * h * 0.72;
    ctx.fillRect(edge + i * step + pitch, h - tall, pitch * 2, tall);
  }
  const point = (i) => [edge + i * step + pitch * 2, h * 0.9 - value(i) * h * 0.94];
  stroke(ctx, accent, Math.max(9, h * 0.036), () => {
    const [x, y] = point(0);
    ctx.moveTo(-step, y + h * 0.02);
    ctx.lineTo(x, y);
    for (let i = 1; i <= count; i++) {
      const [x0, y0] = point(i - 1);
      const [x1, y1] = point(i);
      ctx.bezierCurveTo(x0 + step / 2, y0, x1 - step / 2, y1, x1, y1);
    }
  });
}

// Granularity: the US and Canada.
export function map(ctx, w, h, { ink, accent }) {
  const scale = Math.min((w * 0.94) / 1000, (h * 0.94) / TALL);
  const left = (w - 1000 * scale) / 2;
  const top = (h - TALL * scale) / 2;
  const land = (shapes, colour) => {
    ctx.fillStyle = ctx.strokeStyle = colour;
    ctx.lineWidth = Math.max(1, 7 * scale);
    for (const shape of shapes) {
      ctx.beginPath();
      for (let i = 0; i < shape.length; i += 2) ctx.lineTo(left + shape[i] * scale, top + shape[i + 1] * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  };
  land(CANADA, accent);
  land(STATES, ink);
}

// Wuzzals: what a learner knows about a word, on six sides.
const SIDES = [0.92, 0.7, 0.82, 0.5, 0.64, 0.86];
export function sixSides(ctx, w, h, { ink, accent }) {
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) * 0.43;
  const at = (i, k) => [cx + Math.sin((i / 6) * TAU) * r * k, cy - Math.cos((i / 6) * TAU) * r * k];
  for (const k of [1, 0.66]) {
    stroke(ctx, ink, Math.max(3, h * 0.014), () => {
      for (let i = 0; i <= 6; i++) i ? ctx.lineTo(...at(i % 6, k)) : ctx.moveTo(...at(0, k));
    });
  }
  ctx.fillStyle = accent;
  ctx.beginPath();
  SIDES.forEach((k, i) => (i ? ctx.lineTo(...at(i, k * 0.92)) : ctx.moveTo(...at(i, k * 0.92))));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = ink;
  SIDES.forEach((_, i) => {
    ctx.beginPath();
    ctx.arc(...at(i, 1), Math.max(6, h * 0.03), 0, TAU);
    ctx.fill();
  });
}

// Landfield: a greeting, in one of the languages it speaks.
export const GREETINGS = [
  ['Hello', 'English'], ['Bonjour', 'French'], ['Привіт', 'Ukrainian'], ['Hola', 'Spanish'],
  ['Guten Tag', 'German'], ['Cześć', 'Polish'], ['Ciao', 'Italian'], ['Olá', 'Portuguese'],
];
export const greeting = (word) => (ctx, w, h, { ink, accent }) => {
  const face = 'system-ui, -apple-system, "Segoe UI", sans-serif';
  let size = h * 0.62;
  ctx.font = `700 ${size}px ${face}`;
  const wide = ctx.measureText(word).width;
  size *= Math.min(1, (w * 0.84) / wide);
  ctx.font = `700 ${size}px ${face}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const [first, ...rest] = word;
  const x = (w - ctx.measureText(word).width) / 2;
  ctx.fillStyle = accent;
  ctx.fillText(first, x, h * 0.53);
  ctx.fillStyle = ink;
  ctx.fillText(rest.join(''), x + ctx.measureText(first).width, h * 0.53);
};

// Lifora: thirteen parts of a life, today's done.
export function days(ctx, w, h, { ink, accent }) {
  const cols = w > h * 2 ? 7 : 5;
  const count = 13;
  const lines = Math.ceil(count / cols);
  const cell = Math.min((w * 0.88) / cols, (h * 0.86) / lines);
  const box = cell * 0.76;
  const left = (w - cell * cols) / 2;
  const top = (h - cell * lines) / 2;
  for (let i = 0; i < count; i++) {
    const x = left + (i % cols) * cell + (cell - box) / 2;
    const y = top + Math.floor(i / cols) * cell + (cell - box) / 2;
    const done = i % 3 !== 1;
    if (done) {
      ctx.fillStyle = i % 2 ? ink : accent;
      ctx.beginPath();
      ctx.roundRect(x, y, box, box, box * 0.28);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      stroke(ctx, '#000', box * 0.13, () => {
        ctx.moveTo(x + box * 0.28, y + box * 0.52);
        ctx.lineTo(x + box * 0.44, y + box * 0.68);
        ctx.lineTo(x + box * 0.73, y + box * 0.34);
      });
      ctx.globalCompositeOperation = 'source-over';
    } else {
      stroke(ctx, ink, box * 0.09, () => ctx.roundRect(x + box * 0.05, y + box * 0.05, box * 0.9, box * 0.9, box * 0.26));
    }
  }
}

// ---------- Granularity, step by step ----------

// Things on a shelf on the left, trends on the right, each joined to the one it is closest to.
export function match(ctx, w, h, { ink, accent, pitch }) {
  const box = Math.min(h * 0.17, w * 0.16);
  const row = (i) => h * (0.14 + i * 0.24);
  const left = w * 0.1;
  const right = w * 0.9 - box;
  [2, 0, 3, 1].forEach((to, i) => {
    stroke(ctx, accent, pitch * 1.25, () => {
      const from = left + box * 1.25;
      const end = right - box * 0.25;
      ctx.moveTo(from, row(i));
      ctx.bezierCurveTo(from + (end - from) / 2, row(i), end - (end - from) / 2, row(to), end, row(to));
    });
  });
  ctx.fillStyle = ink;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.roundRect(left, row(i) - box / 2, box, box, box * 0.2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(right + box / 2, row(i), box / 2, 0, TAU);
    ctx.fill();
  }
}

// Four sources, one bar a week. The newest source is the bright one.
export function weeks(ctx, w, h, { ink, accent, pitch }) {
  const step = pitch * 3;
  const count = Math.floor((w * 0.86) / step);
  const left = (w % pitch) / 2 + Math.round((w - count * step) / 2 / pitch) * pitch;
  const room = h / 4.8;
  for (let line = 0; line < 4; line++) {
    ctx.fillStyle = line === 3 ? accent : ink;
    const floor = Math.round((h * 0.06 + room * (line + 0.96)) / pitch) * pitch;
    for (let i = 0; i < count; i++) {
      const v = 0.42 + 0.28 * Math.sin(i * 0.42 + line * 1.9) + 0.2 * Math.sin(i * 1.27 + line);
      const tall = Math.max(1, Math.round((v * room * 0.8) / pitch)) * pitch;
      ctx.fillRect(left + i * step, floor - tall, pitch * 2, tall);
    }
  }
}

// Three videos with their covers back.
export function covers(ctx, w, h, { ink, accent, pitch }) {
  const tall = Math.min(h * 0.82, w * 0.54);
  const wide = tall * 0.58;
  const card = (cx, k, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.roundRect(cx - (wide * k) / 2, h / 2 - (tall * k) / 2, wide * k, tall * k, wide * k * 0.16);
    ctx.fill();
  };
  card(w / 2 - wide * 0.98, 0.74, ink);
  card(w / 2 + wide * 0.98, 0.74, ink);
  card(w / 2, 1, accent);
  const r = wide * 0.2;
  ctx.globalCompositeOperation = 'destination-out';
  for (const [cx, k] of [[w / 2, 1], [w / 2 - wide * 0.98, 0.74], [w / 2 + wide * 0.98, 0.74]]) {
    ctx.beginPath();
    ctx.moveTo(cx - r * k * 0.75, h / 2 - r * k);
    ctx.lineTo(cx + r * k * 1.05, h / 2);
    ctx.lineTo(cx - r * k * 0.75, h / 2 + r * k);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}

// A search with a pulse.
export function pulse(ctx, w, h, { ink, accent, pitch }) {
  const r = Math.min(w, h) * 0.34;
  const cx = w * 0.47;
  const cy = h * 0.45;
  stroke(ctx, ink, Math.max(pitch * 2, r * 0.13), () => ctx.arc(cx, cy, r, 0, TAU));
  stroke(ctx, ink, Math.max(pitch * 3, r * 0.22), () => {
    ctx.moveTo(cx + r * 0.84, cy + r * 0.84);
    ctx.lineTo(cx + r * 1.3, cy + r * 1.3);
  });
  stroke(ctx, accent, Math.max(pitch * 1.6, r * 0.09), () => {
    [[-0.78, 0], [-0.36, 0], [-0.2, -0.22], [-0.04, 0.42], [0.16, -0.58], [0.34, 0.2], [0.44, 0], [0.78, 0]]
      .forEach(([x, y], i) => (i ? ctx.lineTo(cx + x * r, cy + y * r) : ctx.moveTo(cx + x * r, cy + y * r)));
  });
}

// One block for each of the 126 test files, with a tick through them.
export function tests(ctx, w, h, { ink, accent, pitch }) {
  const cols = 14;
  const lines = 9;
  const many = Math.max(1, Math.floor(Math.min((w * 0.92) / cols, (h * 0.86) / lines) / pitch) - 1);
  const cell = (many + 1) * pitch;
  const left = (w % pitch) / 2 + Math.round((w - cols * cell) / 2 / pitch) * pitch;
  const top = Math.round((h - lines * cell) / 2 / pitch) * pitch;
  const far = (x, y, [ax, ay, bx, by]) => {
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
  };
  for (let y = 0; y < lines; y++) {
    for (let x = 0; x < cols; x++) {
      const on = Math.min(far(x, y, [3.5, 4.5, 5.7, 6.7]), far(x, y, [5.7, 6.7, 10.5, 1.8])) < 0.75;
      ctx.fillStyle = on ? accent : ink;
      ctx.fillRect(left + x * cell, top + y * cell, many * pitch, many * pitch);
    }
  }
}

// ---------- Landfield ----------

// Speech: what is already heard is bright.
export function voice(ctx, w, h, { ink, accent, pitch }) {
  const step = pitch * 3;
  const count = Math.floor((w * 0.88) / step);
  const left = (w % pitch) / 2 + Math.round((w - count * step) / 2 / pitch) * pitch;
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const v = Math.abs(Math.sin(i * 0.9) * 0.5 + Math.sin(i * 0.37 + 1) * 0.5) * (0.35 + 0.65 * Math.sin(t * Math.PI));
    const half = Math.max(1, Math.round((v * h * 0.42) / pitch)) * pitch;
    ctx.fillStyle = t < 0.58 ? accent : ink;
    const middle = Math.round(h / 2 / pitch) * pitch;
    ctx.fillRect(left + i * step, middle - half, pitch * 2, half * 2);
  }
}

// Twelve weeks on one road.
export function road(ctx, w, h, { ink, accent, pitch }) {
  const at = (i) => [w * (0.08 + (0.84 * i) / 11), h * (0.5 + 0.27 * Math.sin((i / 11) * TAU * 1.25 + 2.6))];
  stroke(ctx, ink, pitch * 1.2, () => {
    for (let i = 0; i <= 110; i++) i ? ctx.lineTo(...at(i / 10)) : ctx.moveTo(...at(0));
  });
  const r = Math.min(w * 0.034, h * 0.1);
  for (let i = 0; i < 12; i++) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(...at(i), r + pitch * 1.4, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = i < 5 ? accent : ink;
    ctx.beginPath();
    ctx.arc(...at(i), r, 0, TAU);
    ctx.fill();
  }
}

// ---------- Earlier jobs ----------

// AI Financial: a form, filled in line by line.
export function form(ctx, w, h, { ink, accent, pitch }) {
  const tall = h * 0.92;
  const wide = Math.min(w * 0.8, tall * 1.05);
  const x = (w - wide) / 2;
  const y = (h - tall) / 2;
  stroke(ctx, ink, pitch * 1.3, () => ctx.roundRect(x + pitch, y + pitch, wide - pitch * 2, tall - pitch * 2, wide * 0.08));
  for (let i = 0; i < 4; i++) {
    const line = y + tall * (0.2 + i * 0.2);
    ctx.fillStyle = i < 3 ? accent : ink;
    ctx.beginPath();
    ctx.arc(x + wide * 0.19, line, Math.max(pitch * 1.4, wide * 0.05), 0, TAU);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.fillRect(x + wide * 0.32, line - pitch, wide * (i % 2 ? 0.36 : 0.5), pitch * 2);
  }
}

// SparkEyes: meeting by video.
export function heart(ctx, w, h, { accent }) {
  const r = Math.min(w * 0.4, h * 0.46);
  const cx = w / 2;
  const cy = h * 0.5;
  ctx.fillStyle = accent;
  ctx.beginPath();
  for (let i = 0; i <= 80; i++) {
    const t = (i / 80) * TAU;
    ctx.lineTo(cx + (r / 17) * 16 * Math.sin(t) ** 3, cy - (r / 17) * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5));
  }
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.24, cy - r * 0.42);
  ctx.lineTo(cx + r * 0.42, cy - r * 0.04);
  ctx.lineTo(cx - r * 0.24, cy + r * 0.34);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

// Freelance: a house for the builder.
export function house(ctx, w, h, { ink, accent }) {
  const s = Math.min(w * 0.42, h * 0.46);
  const cx = w / 2;
  const cy = h * 0.52;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(cx, cy - s);
  ctx.lineTo(cx + s * 1.16, cy - s * 0.12);
  ctx.lineTo(cx - s * 1.16, cy - s * 0.12);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.fillRect(cx - s * 0.86, cy + s * 0.02, s * 1.72, s * 0.9);
  ctx.clearRect(cx - s * 0.18, cy + s * 0.34, s * 0.36, s * 0.6);
  for (const side of [-1, 1]) ctx.clearRect(cx + side * s * 0.52 - s * 0.14, cy + s * 0.24, s * 0.28, s * 0.28);
}

// ---------- Projects ----------

// The bakery-coloured library.
export function donut(ctx, w, h, { ink, accent }) {
  const r = Math.min(w, h) * 0.44;
  const cx = w / 2;
  const cy = h / 2;
  const ring = (colour, out, hole, wave) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * TAU;
      const k = out * (1 + wave * Math.sin(t * 7));
      ctx.lineTo(cx + Math.cos(t) * r * k, cy + Math.sin(t) * r * k);
    }
    ctx.arc(cx, cy, r * hole, 0, TAU, true);
    ctx.fill('evenodd');
  };
  ring(ink, 1, 0.3, 0);
  ctx.globalCompositeOperation = 'destination-out';
  ring('#000', 0.88, 0.3, 0.05);
  ctx.globalCompositeOperation = 'source-over';
  ring(accent, 0.8, 0.38, 0.06);
}

// A car that learned to steer.
export function wheel(ctx, w, h, { ink, accent, pitch }) {
  const r = Math.min(w, h) * 0.38;
  const cx = w / 2;
  const cy = h / 2;
  stroke(ctx, ink, Math.max(pitch * 2.4, r * 0.2), () => ctx.arc(cx, cy, r, 0, TAU));
  const turn = -0.42;
  for (const angle of [0, Math.PI, Math.PI / 2]) {
    stroke(ctx, accent, Math.max(pitch * 2, r * 0.18), () => {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle + turn) * r * 0.78, cy + Math.sin(angle + turn) * r * 0.78);
    });
  }
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.27, 0, TAU);
  ctx.fill();
}

// A city that has to charge its cars.
export function city(ctx, w, h, { ink, accent, pitch }) {
  const step = pitch * 5;
  const count = Math.floor((w * 0.94) / step);
  const left = (w % pitch) / 2 + Math.round((w - count * step) / 2 / pitch) * pitch;
  ctx.fillStyle = ink;
  for (let i = 0; i < count; i++) {
    const v = 0.24 + 0.2 * Math.abs(Math.sin(i * 1.7)) + 0.16 * Math.sin((i / count) * Math.PI);
    const tall = Math.round((v * h) / pitch) * pitch;
    ctx.fillRect(left + i * step, h - tall, pitch * 4, tall);
  }
  const s = h * 0.4;
  const cx = w / 2;
  const cy = h * 0.42;
  const bolt = [[0.14, -1], [-0.62, 0.16], [-0.08, 0.16], [-0.2, 1], [0.62, -0.22], [0.06, -0.22]];
  const shape = (k) => { ctx.beginPath(); bolt.forEach(([x, y]) => ctx.lineTo(cx + x * s * k, cy + y * s * k)); ctx.closePath(); };
  ctx.globalCompositeOperation = 'destination-out';
  shape(1);
  ctx.lineWidth = pitch * 4;
  ctx.stroke();
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = accent;
  shape(1);
  ctx.fill();
}
