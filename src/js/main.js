import { $, $$, reducedMotion, setupThumb, placeThumb, setupLight, setupCopy } from './lib/ui.js';
import { open, setupDialog, setupPull } from './lib/sheet.js';
import { DotField } from './lib/dots.js';
import * as pictures from './pictures.js';

const { greeting, GREETINGS } = pictures;

// ---------- The bar: which part of the page is on screen ----------
const bar = $('.bar');
const links = $('.bar .tabs');
setupThumb(links);
const parts = $$('a', links).map((link) => [link, $(link.hash)]);
const dark = $$('.contact');
let current;
function follow() {
  bar.classList.toggle('is-over', scrollY > 8);
  // Over a black part the bar turns dark with it.
  bar.classList.toggle('is-dark', dark.some((part) => { const box = part.getBoundingClientRect(); return box.top < 28 && box.bottom > 28; }));
  const line = innerHeight * 0.4;
  let now = null;
  for (const [link, part] of parts) if (part.getBoundingClientRect().top <= line) now = link;
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) now = parts.at(-1)[0];
  if (now === current) return;
  const first = !current;
  current = now;
  for (const [link] of parts) {
    if (link === now) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  // It fades in where it is needed, and slides from there on.
  links.classList.toggle('is-set', !first);
  links.classList.toggle('is-on', Boolean(now?.offsetWidth)); // a phone has no room for every tab
  placeThumb(links);
}

// ---------- Granularity: the same dots draw each step as it is read ----------
const view = $('#walk');
const steps = $$('.steps > li');
view.dots = new DotField(view, { pitch: view.clientWidth < 420 ? 6 : Number(view.dataset.pitch) });
let step;
function walk() {
  const line = innerHeight * (getComputedStyle(view.parentNode.parentNode).gridTemplateColumns.includes(' ') ? 0.55 : 0.78);
  let now = steps[0];
  for (const item of steps) if (item.getBoundingClientRect().top <= line) now = item;
  if (now === step) return;
  step?.removeAttribute('data-now');
  now.setAttribute('data-now', '');
  step = now;
  view.dots.gather(pictures[now.dataset.step]);
}

let waiting = false;
const look = () => {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => { waiting = false; follow(); walk(); });
};
addEventListener('scroll', look, { passive: true });
addEventListener('resize', look);
follow();
walk();

// ---------- Projects: a row that scrolls, with buttons for a mouse ----------
const row = $('.gallery');
const [previous, next] = $$('.paddles button');
const cards = [...row.children];
const turn = (way) => {
  const wide = cards[1].offsetLeft - cards[0].offsetLeft;
  const many = Math.max(1, Math.floor(row.clientWidth / wide) - 1);
  row.scrollBy({ left: way * many * wide, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
};
previous.addEventListener('click', () => turn(-1));
next.addEventListener('click', () => turn(1));
const ends = () => {
  previous.disabled = row.scrollLeft < 8;
  next.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 8;
};
row.addEventListener('scroll', ends, { passive: true });
new ResizeObserver(ends).observe(row);

// ---------- The resume, letters and certificates open in one panel ----------
const panel = $('#paper');
const sheet = $('.panel-body img', panel);
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-paper]');
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const key = link.dataset.paper;
  const card = $(`.paper[data-paper="${key}"]`);
  const title = card ? $('b', card).textContent : 'Resume';
  const small = card && $('img', card);
  $('#paper-title').textContent = title;
  $('.panel-head a', panel).href = link.href;
  sheet.width = small ? small.getAttribute('width') : 1275;
  sheet.height = small ? small.getAttribute('height') : 1650;
  sheet.src = card ? `assets/papers/${key}.webp` : 'assets/resume.webp';
  sheet.alt = `${title}. Download it to read it as a file.`;
  $('.panel-body', panel).scrollTop = 0;
  open(panel, { instant: e.detail === 0 }); // from the keyboard: at once
});
setupDialog(panel);
setupPull(panel, $('.panel-head', panel), { axis: 'y', out: 1, when: () => matchMedia('(max-width: 40rem)').matches });

// ---------- Pictures ----------
for (const canvas of $$('canvas[data-picture]')) {
  canvas.dots = new DotField(canvas, { pitch: Number(canvas.dataset.pitch) || 0 });
  const name = canvas.dataset.picture;
  canvas.dots.gather(name === 'greeting' ? greeting(GREETINGS[0][0]) : pictures[name]);
}
let spoken = 0;
$('#speak').addEventListener('click', () => {
  spoken = (spoken + 1) % GREETINGS.length;
  const [word, language] = GREETINGS[spoken];
  $('#hello').dots.gather(greeting(word));
  $('#language').textContent = language;
});

setupLight();
setupCopy();
