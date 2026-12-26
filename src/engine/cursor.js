/* ==========================================================================
   Magnetic CAD Crosshair Cursor (Desktop Fine-Pointer Only)
   ========================================================================== */

export function initMagneticCursor() {
  const isFine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isFine || reduced) return;

  const cursor = document.createElement('div');
  cursor.className = 'cad-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = `
    <span class="cad-ring"></span>
    <span class="cad-dot"></span>
    <span class="cad-label"></span>
  `;
  document.body.appendChild(cursor);
  document.body.classList.add('has-cad-cursor');

  const ring = cursor.querySelector('.cad-ring');
  const dot = cursor.querySelector('.cad-dot');
  const label = cursor.querySelector('.cad-label');

  let mx = window.innerWidth * 0.5;
  let my = window.innerHeight * 0.5;
  let rx = mx;
  let ry = my;
  let visible = false;
  let activeEl = null;

  function resolveLabel(el) {
    if (!el) return '';
    if (el.dataset.cursor) return el.dataset.cursor;
    if (el.classList.contains('project-card')) return 'INSPECT';
    if (el.classList.contains('portrait-frame')) return 'THERMAL';
    if (el.matches('input[type="range"]')) return 'TUNE';
    return '';
  }

  window.addEventListener(
    'mousemove',
    (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        cursor.classList.add('is-visible');
      }
      const target = e.target.closest('a, button, input[type="range"], [data-cursor]');
      if (target !== activeEl) {
        activeEl = target;
        const txt = resolveLabel(target);
        label.textContent = txt;
        cursor.classList.toggle('is-active', Boolean(target));
        cursor.classList.toggle('has-label', Boolean(txt));
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    visible = false;
    cursor.classList.remove('is-visible');
  });

  window.addEventListener('mousedown', () => cursor.classList.add('is-down'));
  window.addEventListener('mouseup', () => cursor.classList.remove('is-down'));

  function loop() {
    let tx = mx;
    let ty = my;
    // Gentle magnetic snap toward hovered button/link center (capped to avoid jumpiness)
    if (activeEl && !activeEl.matches('input, .project-card, .portrait-frame')) {
      const r = activeEl.getBoundingClientRect();
      if (r.width < 260 && r.height < 90) {
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        tx = mx + (cx - mx) * 0.22;
        ty = my + (cy - my) * 0.22;
      }
    }

    rx += (tx - rx) * 0.17;
    ry += (ty - ry) * 0.17;

    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    const flipLeft = rx > window.innerWidth - 130;
    label.style.transform = `translate3d(${flipLeft ? rx - 78 : rx + 22}px, ${ry - 10}px, 0)`;
    requestAnimationFrame(loop);
  }
  loop();
}
