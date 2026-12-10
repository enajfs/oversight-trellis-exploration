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
const EN = document.documentElement.lang === 'en';

// Mobile menu
const toggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const nav = document.getElementById('nav');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('.sr').textContent = open ? (EN ? 'Close menu' : 'Luk menu') : 'Menu';
  navLinks.classList.toggle('open', open);
  nav.classList.toggle('menu-open', open);
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Header: transparent over the hero, solid once you scroll
const hero = document.querySelector('.hero');
function updateNav() {
  // transparent only at the very top: text must never scroll visibly behind the logo
  nav.classList.toggle('is-over', window.scrollY < 24);
}
updateNav();
window.addEventListener('scroll', updateNav, { passive: true });

// Highlight the section you are in
const links = [...navLinks.querySelectorAll(':scope > a[href^="#"]:not(.nav-cta)')];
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

// ---------- 3D hero: the leader above an orbit of six owners ----------
// A real perspective projection drawn into SVG (no library). The six owners sit on a tilted plane
// and orbit slowly; the leader floats above the centre with lines down to each owner.
// Nodes in front are larger and brighter, nodes behind are smaller and dimmer, drawn back to front.
(function hero3D() {
  const art = document.querySelector('.hero-art');
  if (!art) return;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 480, H = 440, CX = 240, CY = 262, R = 172, LIFT = 138, FOCAL = 900;
  const FLAGGED = 2;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'orbit');
  svg.setAttribute('aria-hidden', 'true');
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  };
  const defs = el('defs', {});
  defs.innerHTML = `
    <radialGradient id="o-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#0E9488" stop-opacity=".35"/><stop offset="1" stop-color="#0E9488" stop-opacity="0"/></radialGradient>
    <radialGradient id="o-leader" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#2BC4B3"/><stop offset="1" stop-color="#0B7268"/></radialGradient>
    <radialGradient id="o-node" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#2A3854"/><stop offset="1" stop-color="#16213A"/></radialGradient>`;
  const floor = el('g', {});
  const rings = [1.22, 0.62].map(f => el('ellipse', { fill: 'none', stroke: '#2E3D5A', 'stroke-width': 1 }, floor));
  const glow = el('ellipse', { fill: 'url(#o-glow)' }, floor);
  const leaderShadow = el('ellipse', { fill: '#000', opacity: .22 }, floor);
  const layer = el('g', {});
  const nodes = Array.from({ length: 6 }, (_, i) => {
    const g = document.createElementNS(NS, 'g');
    const shadow = el('ellipse', { fill: '#000', opacity: .3 }, floor);
    const spoke = document.createElementNS(NS, 'line');
    spoke.setAttribute('stroke', i === FLAGGED ? '#E3A63E' : '#5A7096');
    spoke.setAttribute('stroke-width', i === FLAGGED ? 1.6 : 1.2);
    if (i !== FLAGGED) spoke.setAttribute('stroke-dasharray', '3 5');
    const body = el('circle', { r: 26, fill: 'url(#o-node)', stroke: i === FLAGGED ? '#E3A63E' : '#2E3D5A', 'stroke-width': 1.5 }, g);
    const icon = el('use', { href: '#person', x: -13, y: -13, width: 26, height: 26, color: '#C9E3DF' }, g);
    const dot = el('circle', { cx: 19, cy: 18, r: 6, fill: i === FLAGGED ? '#E3A63E' : '#15B8A6', stroke: '#101B30', 'stroke-width': 3 }, g);
    if (i === FLAGGED) dot.setAttribute('class', 'pulse');
    return { g, spoke, shadow, base: i * Math.PI / 3 };
  });
  const leader = document.createElementNS(NS, 'g');
  el('circle', { r: 52, fill: 'none', stroke: '#0E9488', 'stroke-opacity': .3, 'stroke-width': 1.5 }, leader);
  el('circle', { r: 40, fill: 'url(#o-leader)' }, leader);
  el('use', { href: '#person', x: -19, y: -19, width: 38, height: 38, color: '#E8F4F2' }, leader);
  const stem = document.createElementNS(NS, 'line');
  stem.setAttribute('stroke', '#0E9488'); stem.setAttribute('stroke-opacity', .45); stem.setAttribute('stroke-width', 1.5);
  stem.setAttribute('stroke-dasharray', '2 5');

  // camera: tilt is the angle between the view and the floor plane
  let tilt = 1.05, tiltTarget = 1.05, yaw = 0, yawTarget = 0, spin = 0.35;
  function project(x, y, z) {               // world (x right, y up, z towards viewer) -> screen
    const ct = Math.cos(tilt), stt = Math.sin(tilt);
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const xr = x * cy + z * sy, zr = -x * sy + z * cy;
    const y2 = y * stt - zr * ct, z2 = y * ct + zr * stt;   // rotate around x by tilt
    const k = FOCAL / (FOCAL - z2);
    return { x: CX + xr * k, y: CY - y2 * k, k, depth: z2 };
  }
  function draw() {
    const ct = Math.cos(tilt);
    rings.forEach((r, i) => { const f = [1.22, 0.62][i]; r.setAttribute('cx', CX); r.setAttribute('cy', CY); r.setAttribute('rx', R * f); r.setAttribute('ry', R * f * ct * 1.05); });
    glow.setAttribute('cx', CX); glow.setAttribute('cy', CY); glow.setAttribute('rx', R * 1.1); glow.setAttribute('ry', R * 1.1 * ct);
    const L = project(0, LIFT, 0), Lf = project(0, 0, 0);
    leaderShadow.setAttribute('cx', Lf.x); leaderShadow.setAttribute('cy', Lf.y); leaderShadow.setAttribute('rx', 38); leaderShadow.setAttribute('ry', 38 * ct);
    stem.setAttribute('x1', Lf.x); stem.setAttribute('y1', Lf.y); stem.setAttribute('x2', L.x); stem.setAttribute('y2', L.y + 40 * L.k);
    leader.setAttribute('transform', `translate(${L.x.toFixed(1)} ${L.y.toFixed(1)}) scale(${L.k.toFixed(3)})`);
    const placed = nodes.map(n => {
      const a = n.base + spin;
      const P = project(Math.cos(a) * R, 18, Math.sin(a) * R);
      const F = project(Math.cos(a) * R, 0, Math.sin(a) * R);
      const front = Math.sin(a);                                // -1 back .. 1 front
      const s = P.k * (0.86 + 0.14 * (front + 1) / 2);
      n.g.setAttribute('transform', `translate(${P.x.toFixed(1)} ${P.y.toFixed(1)}) scale(${s.toFixed(3)})`);
      n.g.setAttribute('opacity', (0.55 + 0.45 * (front + 1) / 2).toFixed(2));
      n.shadow.setAttribute('cx', F.x); n.shadow.setAttribute('cy', F.y + 4); n.shadow.setAttribute('rx', 24 * s); n.shadow.setAttribute('ry', 24 * s * ct);
      n.spoke.setAttribute('x1', L.x); n.spoke.setAttribute('y1', L.y + 34 * L.k);
      n.spoke.setAttribute('x2', P.x); n.spoke.setAttribute('y2', P.y);
      return { n, depth: P.depth };
    }).sort((a, b) => a.depth - b.depth);
    // back to front: back nodes, leader, front nodes; spokes always under nodes
    layer.replaceChildren();
    placed.forEach(p => layer.appendChild(p.n.spoke));
    layer.appendChild(stem);
    placed.filter(p => p.depth < 0).forEach(p => layer.appendChild(p.n.g));
    layer.appendChild(leader);
    placed.filter(p => p.depth >= 0).forEach(p => layer.appendChild(p.n.g));
  }
  const flat = art.querySelector('.hero-svg');
  if (flat) flat.style.display = 'none';
  art.insertBefore(svg, art.firstChild);
  draw();
  if (reduceMotion) return;

  // slow orbit (one turn per minute), eased pointer tilt, paused when the hero is off screen
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(64, now - last) / 1000; last = now;
    if (!hero.classList.contains('is-offscreen') && !document.hidden) {
      spin += dt * (Math.PI * 2 / 60);
      tilt += (tiltTarget - tilt) * Math.min(1, dt * 4);
      yaw += (yawTarget - yaw) * Math.min(1, dt * 4);
      draw();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      tiltTarget = 1.05 - ny * 0.22; yawTarget = nx * 0.35;
    });
    hero.addEventListener('pointerleave', () => { tiltTarget = 1.05; yawTarget = 0; });
  }
})();

// ---------- Subtle 3D tilt on cards (desktop pointer only) ----------
if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      const ang = Math.min(5, Math.hypot(nx, ny) * 9);
      card.style.rotate = `${(-ny).toFixed(3)} ${nx.toFixed(3)} 0 ${ang.toFixed(2)}deg`;
    });
    card.addEventListener('pointerleave', () => { card.style.rotate = ''; });
  });
}

// ---------- Philosophy model: layers shift against each other under the pointer ----------
const layers = document.querySelector('.layers');
if (layers && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  const box = layers.parentElement;
  box.addEventListener('pointermove', e => {
    const r = box.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    layers.style.setProperty('--ly', `${(-14 + nx * 18).toFixed(1)}deg`);
    layers.style.setProperty('--lx', `${(14 - ny * 12).toFixed(1)}deg`);
  });
  box.addEventListener('pointerleave', () => { layers.style.removeProperty('--ly'); layers.style.removeProperty('--lx'); });
}

// ---------- Dashboard numbers count up each time the dashboard comes into view ----------
const counters = [...document.querySelectorAll('.dash-stats dd')].map(dd => ({ dd, to: parseInt(dd.textContent, 10) }));
const dash = document.querySelector('.dash');
if (dash && counters.length && !reduceMotion) {
  let running = 0;
  const run = () => {
    const id = ++running, t0 = performance.now(), dur = 1100;
    const step = now => {
      if (id !== running) return;
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      counters.forEach(c => { c.dd.textContent = String(Math.round(c.to * e)); });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.3) { if (!dash.dataset.counted) { dash.dataset.counted = '1'; run(); } }
      else if (!entry.isIntersecting) { delete dash.dataset.counted; running++; counters.forEach(c => { c.dd.textContent = String(c.to); }); }
    });
  }, { threshold: [0, 0.3] });
  countIO.observe(dash);
}
