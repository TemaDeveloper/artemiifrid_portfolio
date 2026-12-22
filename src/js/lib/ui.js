// Small shared pieces: the sliding thumb, light, copy.
import { reducedMotion } from './spring.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export { reducedMotion };

// ---------- Capsule tabs ----------
// The thumb is as wide as the track and drawn through a clip, so its corners stay exact while it slides.
export function placeThumb(tabs) {
  const chosen = $('[aria-current="true"], [aria-pressed="true"]', tabs);
  if (!chosen || !chosen.offsetWidth) return;
  tabs.style.setProperty('--from', `${chosen.offsetLeft}px`);
  tabs.style.setProperty('--to', `${chosen.offsetLeft + chosen.offsetWidth}px`);
  tabs.style.setProperty('--wide', `${chosen.offsetWidth}px`);
}

export function setupThumb(tabs) {
  for (const name of ['thumb-shadow', 'thumb']) {
    const layer = document.createElement('span');
    layer.className = name;
    layer.setAttribute('aria-hidden', 'true');
    tabs.append(layer);
  }
  new ResizeObserver(() => placeThumb(tabs)).observe(tabs);
  placeThumb(tabs);
}

// ---------- Light under the pointer ----------
export function setupLight() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('[data-spot]');
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--spot-x', `${e.clientX - box.left}px`);
    card.style.setProperty('--spot-y', `${e.clientY - box.top}px`);
    card.toggleAttribute('data-lit', true);
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const card = e.target.closest?.('[data-spot]');
    if (card && !card.contains(e.relatedTarget)) card.removeAttribute('data-lit');
  });
}

// ---------- Copy an address, and say so ----------
export function setupCopy() {
  document.addEventListener('click', async (e) => {
    const button = e.target.closest('[data-copy]');
    if (!button) return;
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
    } catch {
      location.href = `mailto:${button.dataset.copy}`;
      return;
    }
    button.classList.add('is-done');
    $('#say').textContent = 'Email address copied';
    if (!reducedMotion.matches) button.animate([{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], { duration: 300, easing: 'ease-out' });
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { button.classList.remove('is-done'); $('#say').textContent = ''; }, 1800);
  });
}
