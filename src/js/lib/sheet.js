// The panel, which is a bottom sheet on a phone, can be pulled: it follows the finger one to one,
// resists past its edge, and leaves or returns from where it is, at the speed it had.
import { Spring, Velocity, project, rubberband, reducedMotion } from './spring.js';

export function open(dialog, { instant = false } = {}) {
  if (dialog.open) return;
  dialog.toggleAttribute('data-instant', instant);
  dialog.style.transform = '';
  dialog.showModal();
}

export function close(dialog, { instant = false } = {}) {
  if (!dialog.open) return;
  dialog.toggleAttribute('data-instant', instant);
  dialog.close();
}

export function setupDialog(dialog) {
  dialog.addEventListener('click', (e) => {
    const box = dialog.getBoundingClientRect();
    const outside = e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom);
    if (outside || e.target.closest('[data-close]')) close(dialog);
  });
}

// `axis` and `out` say which way it leaves: on a phone it goes down (y, 1).
export function setupPull(dialog, handle, { axis, out, when = () => true }) {
  const spring = new Spring(0, { damping: 1, response: 0.35 });
  const speed = new Velocity();
  const size = () => (axis === 'y' ? dialog.offsetHeight : dialog.offsetWidth);
  const put = (value) => { dialog.style.transform = axis === 'y' ? `translateY(${value}px)` : `translateX(${value}px)`; };
  const at = (e) => (axis === 'y' ? e.clientY : e.clientX);
  let start = null;
  let held = false;
  let frame = 0;
  let base = 0;

  const run = (after) => {
    let last = performance.now();
    const step = (now) => {
      spring.step(Math.min(0.034, (now - last) / 1000));
      last = now;
      put(spring.value);
      if (!spring.settled) { frame = requestAnimationFrame(step); return; }
      frame = 0;
      after();
    };
    frame = requestAnimationFrame(step);
  };

  const release = () => {
    dialog.style.transform = '';
    dialog.removeAttribute('data-held');
  };

  handle.addEventListener('pointerdown', (e) => {
    if (!when() || e.button || e.target.closest('button, a') && e.pointerType === 'mouse') return;
    // Caught on its way: it stops under the finger.
    cancelAnimationFrame(frame);
    base = frame ? spring.value : 0;
    held = Boolean(frame);
    frame = 0;
    start = [at(e), axis === 'y' ? e.clientX : e.clientY, e.pointerId];
    speed.points = [];
    speed.add(at(e), e.timeStamp);
  });

  handle.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start[2]) return;
    const along = at(e) - start[0];
    const across = (axis === 'y' ? e.clientX : e.clientY) - start[1];
    if (!held) {
      if (Math.abs(across) > 10 && Math.abs(across) > Math.abs(along)) { start = null; return; }
      if (Math.abs(along) < 8) return;
      held = true;
      start[0] = at(e);
      handle.setPointerCapture(e.pointerId);
      dialog.setAttribute('data-held', '');
      return;
    }
    speed.add(at(e), e.timeStamp);
    const pulled = (base + at(e) - start[0]) * out;
    put((pulled < 0 ? -rubberband(-pulled, size()) : pulled) * out);
    spring.value = (pulled < 0 ? -rubberband(-pulled, size()) : pulled) * out;
  });

  const end = (e) => {
    if (!start || e.pointerId !== start[2]) return;
    start = null;
    if (!held) return;
    held = false;
    const velocity = speed.get(e.timeStamp);
    const rest = (spring.value + project(velocity)) * out;
    const leaves = e.type === 'pointerup' && rest > size() / 2;
    if (reducedMotion.matches) { release(); if (leaves) close(dialog); return; }
    spring.velocity = velocity;
    spring.target = leaves ? size() * out : 0;
    spring.configure({ damping: leaves || Math.abs(velocity) < 300 ? 1 : 0.82, response: 0.35 });
    // A click that follows a pull is not a press.
    // A finger makes no click after a pull, so the block is lifted right away.
    const block = (c) => { c.preventDefault(); c.stopPropagation(); };
    handle.addEventListener('click', block, true);
    setTimeout(() => handle.removeEventListener('click', block, true), 0);
    run(() => {
      if (leaves) { dialog.setAttribute('data-instant', ''); dialog.close(); }
      release();
    });
  };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
  dialog.addEventListener('close', () => { cancelAnimationFrame(frame); frame = 0; start = null; });
}
