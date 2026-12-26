/* ==========================================================================
   Interactive WebGL Thermal-Contour Studio Portrait Canvas
   Uses Pavan's isolated studio headshot (public/assets/pavan-portrait.jpg)
   ========================================================================== */

import * as THREE from 'three';
import { PORTRAIT_VERT, PORTRAIT_FRAG } from './shaders.js';

export function initPortraitShader(container, imageUrl) {
  if (!container) return null;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fallbackImg = container.querySelector('img');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  } catch (_) {
    return null; // Gracefully keep crisp fallback <img>
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const canvas = renderer.domElement;
  canvas.className = 'portrait-gl-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTex: { value: null },
    uMouse: { value: new THREE.Vector2(0.5, 0.55) },
    uHover: { value: 0 },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(400, 533) },
    uImgSize: { value: new THREE.Vector2(768, 1024) },
  };

  const mat = new THREE.ShaderMaterial({
    vertexShader: PORTRAIT_VERT,
    fragmentShader: PORTRAIT_FRAG,
    uniforms,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  scene.add(quad);

  const resize = () => {
    const r = container.getBoundingClientRect();
    const w = Math.max(10, Math.round(r.width));
    const h = Math.max(10, Math.round(r.height));
    renderer.setSize(w, h, false);
    uniforms.uResolution.value.set(w, h);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let ready = false;
  let inView = false;
  let targetHover = 0;
  const targetMouse = new THREE.Vector2(0.5, 0.55);

  const loader = new THREE.TextureLoader();
  loader.load(imageUrl, (tex) => {
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.NoColorSpace;
    uniforms.uTex.value = tex;
    uniforms.uImgSize.value.set(tex.image.width || 768, tex.image.height || 1024);
    ready = true;
    if (fallbackImg) fallbackImg.style.opacity = '0';
    renderer.render(scene, camera);
  });

  container.addEventListener('pointerenter', () => {
    targetHover = 1;
  });
  container.addEventListener('pointerleave', () => {
    targetHover = 0;
    targetMouse.set(0.5, 0.55);
  });
  container.addEventListener(
    'pointermove',
    (e) => {
      const r = container.getBoundingClientRect();
      targetMouse.set(
        Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width))),
        Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / Math.max(1, r.height)))
      );
      targetHover = 1;
    },
    { passive: true }
  );

  // Only render when visible on screen to preserve battery/GPU
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);
  } else {
    inView = true;
  }

  let t = 0;
  let rafId = null;
  const tick = () => {
    rafId = requestAnimationFrame(tick);
    if (!ready || !inView) return;
    t += reduced ? 0 : 0.016;
    uniforms.uTime.value = t;
    uniforms.uHover.value += (targetHover - uniforms.uHover.value) * 0.08;
    uniforms.uMouse.value.lerp(targetMouse, 0.12);
    renderer.render(scene, camera);
  };
  tick();

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    renderer.dispose();
  };
}
