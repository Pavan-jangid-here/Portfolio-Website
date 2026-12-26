/* ==========================================================================
   Main Entry Orchestrator — Vite + Three.js + GLSL + GSAP + Lenis
   ========================================================================== */

import './styles/tokens.css';
import './styles/main.css';

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { ACTS, PROFILE } from './data/content.js';
import { SceneManager } from './engine/sceneManager.js';
import { initPortraitShader } from './engine/portraitShader.js';
import { initMagneticCursor } from './engine/cursor.js';
import { audioSynth } from './engine/audioSynth.js';
import {
  initClipboard,
  initProjectsAndDrawer,
  initCredentials,
  initThermalControls,
  initRagConsole,
  initExecutiveMode,
} from './ui/controllers.js';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced =
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------------
   1. Calibration Preloader (0000 -> 3000 RPM)
   ------------------------------------------------------------------------ */
function runPreloader() {
  const loader = document.getElementById('preloader');
  const rpmEl = document.getElementById('pre-rpm');
  if (!loader) return;

  if (prefersReduced) {
    loader.classList.add('is-done');
    return;
  }

  const obj = { rpm: 0 };
  gsap.to(obj, {
    rpm: 3000,
    duration: 1.05,
    ease: 'power3.out',
    onUpdate: () => {
      if (rpmEl) rpmEl.textContent = String(Math.round(obj.rpm)).padStart(4, '0');
    },
    onComplete: () => {
      loader.classList.add('is-done');
      gsap.from('#act-1 .hero-title, #act-1 .hero-sub, #act-1 .hero-desc, #act-1 .cta-row', {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
  });
}

/* ------------------------------------------------------------------------
   2. Initialize Real-Time 3D Digital Twin
   ------------------------------------------------------------------------ */
let sceneManager = null;
const glCanvas = document.getElementById('gl-canvas');
const pinsContainer = document.getElementById('scene-pins');
if (glCanvas) {
  try {
    sceneManager = new SceneManager(glCanvas, pinsContainer);
  } catch (err) {
    console.warn('WebGL unavailable, gracefully degrading to editorial mode:', err);
  }
}

/* ------------------------------------------------------------------------
   3. Smooth Lenis Physics + GSAP ScrollTrigger + Telemetry Rail Sync
   ------------------------------------------------------------------------ */
const lenisRef = { current: null };
const progressFill = document.getElementById('progress-fill');
const railFill = document.getElementById('rail-fill');
const railCode = document.getElementById('rail-code');
const railPct = document.getElementById('rail-pct');
const railDotsWrap = document.getElementById('rail-dots');
const actNavBtns = document.querySelectorAll('.act-nav-btn');

// Populate clickable right-edge rail dots
if (railDotsWrap) {
  railDotsWrap.innerHTML = ACTS.map(
    (a, i) => `<button type="button" class="rail-dot ${i === 0 ? 'active' : ''}" data-act="${a.id}" title="${a.code} · ${a.title}" aria-label="Jump to ${a.title}"></button>`
  ).join('');
}

const scrollToAct = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  audioSynth.click(1.0);
  if (lenisRef.current && !document.body.classList.contains('exec-mode')) {
    lenisRef.current.scrollTo(el, { duration: 1.15 });
  } else {
    el.scrollIntoView({ behavior: 'smooth' });
  }
};

document.querySelectorAll('[data-act]').forEach((btn) => {
  btn.addEventListener('click', () => scrollToAct(btn.dataset.act));
});
document.querySelectorAll('[data-scroll-to]').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToAct(a.dataset.scrollTo);
  });
});

let lastScrollY = 0;
let lastActId = 'act-1';

/* Map real DOM scroll position directly to continuous actProgress (0.0 -> 5.0)
   so clicking ANY Act nav pill lands dead-center on its solo 3D frame (0% lag!) */
function computeActProgress(y) {
  const tops = ACTS.map((a) => {
    const el = document.getElementById(a.id);
    return el ? el.offsetTop : 0;
  });
  if (y <= tops[0]) return 0;
  const last = tops.length - 1;
  if (y >= tops[last]) return last;
  for (let i = 0; i < last; i++) {
    if (y >= tops[i] && y <= tops[i + 1]) {
      const span = Math.max(1, tops[i + 1] - tops[i]);
      return i + (y - tops[i]) / span;
    }
  }
  return 0;
}

function syncScroll(y) {
  const vh = window.innerHeight;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  const ratio = Math.min(1, Math.max(0, y / maxScroll));
  const actProg = computeActProgress(y);
  const vel = y - lastScrollY;
  lastScrollY = y;

  if (sceneManager) {
    sceneManager.setScrollProgress(actProg);
  }
  audioSynth.updateScroll(ratio, vel);

  if (progressFill) progressFill.style.width = `${(ratio * 100).toFixed(2)}%`;
  if (railFill) railFill.style.transform = `scaleY(${ratio.toFixed(4)})`;
  if (railPct) railPct.textContent = `${String(Math.round(ratio * 100)).padStart(2, '0')}%`;

  // Active Act tracking aligned to the same exact anchor math
  const actIdx = y >= maxScroll - 60 ? ACTS.length - 1 : Math.min(ACTS.length - 1, Math.round(actProg));
  const current = ACTS[actIdx];
  if (current.id !== lastActId) {
    lastActId = current.id;
    if (railCode) railCode.textContent = current.short;
    actNavBtns.forEach((b) => b.classList.toggle('active', b.dataset.act === current.id));
    document.querySelectorAll('.rail-dot').forEach((d) => d.classList.toggle('active', d.dataset.act === current.id));
  }
}

if (!prefersReduced) {
  const lenis = new Lenis({
    duration: 1.18,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.92,
  });
  lenisRef.current = lenis;
  lenis.on('scroll', (e) => {
    ScrollTrigger.update();
    syncScroll(e.scroll);
  });
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
} else {
  window.addEventListener('scroll', () => syncScroll(window.scrollY || 0), { passive: true });
}

/* Subtle GSAP ScrollTrigger card entrances for Acts II–V */
if (!prefersReduced) {
  gsap.utils.toArray('.act:not(#act-1) .hud-panel').forEach((panel) => {
    gsap.from(panel, {
      y: 34,
      opacity: 0,
      duration: 0.72,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: panel,
        start: 'top 84%',
        toggleActions: 'play none none reverse',
      },
    });
  });
}

/* ------------------------------------------------------------------------
   4. Opt-In Web Audio Synth Toggle
   ------------------------------------------------------------------------ */
const audioToggle = document.getElementById('audio-toggle');
const audioLabel = document.getElementById('audio-label');
const audioWave = document.getElementById('audio-wave');
if (audioToggle) {
  audioToggle.addEventListener('click', () => {
    const on = audioSynth.toggle();
    audioToggle.classList.toggle('is-on', on);
    audioToggle.setAttribute('aria-pressed', String(on));
    if (audioLabel) audioLabel.textContent = on ? 'SFX ON' : 'SFX OFF';
    if (audioWave) audioWave.setAttribute('opacity', on ? '1' : '0.35');
  });
}

/* ------------------------------------------------------------------------
   5. Boot Interactive UI, Portrait Thermal Shader & Magnetic CAD Cursor
   ------------------------------------------------------------------------ */
initClipboard();
initProjectsAndDrawer();
initCredentials();
initThermalControls(sceneManager);
initRagConsole(sceneManager);
initExecutiveMode(lenisRef);
initPortraitShader(document.getElementById('portrait-gl-wrap'), PROFILE.portraitUrl);
initMagneticCursor();
syncScroll(window.scrollY || 0);
runPreloader();
