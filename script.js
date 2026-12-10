// Final links go here. Empty = the button scrolls to the contact section.
const LINKS = {
  booking: '',  // e.g. a booking page or contact form URL
  produkt: ''   // URL of the OverSight product page
};
document.querySelectorAll('[data-link]').forEach(a => {
  const url = LINKS[a.dataset.link];
  if (url) { a.href = url; if (/^https?:/.test(url)) { a.target = '_blank'; a.rel = 'noopener'; } }
});
document.documentElement.classList.add('js');
const year = document.querySelector('[data-year]');
if (year) year.textContent = new Date().getFullYear();
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobile menu
const toggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const nav = document.getElementById('nav');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('.sr').textContent = open ? 'Luk menu' : 'Menu';
  navLinks.classList.toggle('open', open);
  nav.classList.toggle('menu-open', open);
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Header: transparent over the hero, solid once you scroll
const hero = document.querySelector('.hero');
function updateNav() {
  nav.classList.toggle('is-over', window.scrollY < hero.offsetHeight - 120);
}
updateNav();
window.addEventListener('scroll', updateNav, { passive: true });

// Highlight the section you are in
const links = [...navLinks.querySelectorAll('a:not(.nav-cta)')];
const navIO = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) navIO.observe(s); });

// Scroll reveal: plays every time a block comes into view, from either direction.
// Shown at 15% visible, reset only when fully off screen, so small scrolls never restart it.
const reveals = document.querySelectorAll('.reveal');
if (reduceMotion) {
  reveals.forEach(el => el.classList.add('is-visible'));
} else {
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const el = entry.target;
      const enough = entry.intersectionRatio >= 0.15 || entry.intersectionRect.height >= window.innerHeight * 0.25;
      if (entry.isIntersecting && enough) el.classList.add('is-visible');
      else if (!entry.isIntersecting) {
        el.classList.remove('is-visible');
        el.classList.toggle('from-above', entry.boundingClientRect.bottom <= 0);
      }
    });
  }, { threshold: [0, 0.15] });
  reveals.forEach(el => revealIO.observe(el));
}

// Explanatory figures (philosophy model, time bars) replay on every visit
const replays = document.querySelectorAll('[data-replay]');
if (reduceMotion) {
  replays.forEach(el => el.classList.add('is-playing'));
} else {
  const replayIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const enough = entry.intersectionRatio >= 0.3 || entry.intersectionRect.height >= window.innerHeight * 0.5;
      if (entry.isIntersecting && enough) entry.target.classList.add('is-playing');
      else if (!entry.isIntersecting) entry.target.classList.remove('is-playing');
    });
  }, { threshold: [0, 0.3, 0.5] });
  replays.forEach(el => replayIO.observe(el));
}

// Pause the hero's looping animation when it is off screen
const heroIO = new IntersectionObserver(([entry]) => hero.classList.toggle('is-offscreen', !entry.isIntersecting));
heroIO.observe(hero);

// Phone: floating "Book en samtale" after the hero, hidden at the contact section
const cta = document.getElementById('mobileCta');
const contact = document.getElementById('kontakt');
const ctaState = { hero: true, contact: false };
const ctaIO = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.target === hero) ctaState.hero = entry.isIntersecting;
    if (entry.target === contact) ctaState.contact = entry.isIntersecting;
  });
  const show = !ctaState.hero && !ctaState.contact;
  cta.classList.toggle('is-shown', show);
  cta.setAttribute('aria-hidden', String(!show));
  cta.tabIndex = show ? 0 : -1;
});
ctaIO.observe(hero);
ctaIO.observe(contact);
