/* ==========================================================================
   UI Controllers — Projects, Drawer, Skills, Executive Mode, Sim & RAG
   ========================================================================== */

import {
  PROFILE,
  EXPERIENCE,
  PROJECTS,
  SKILLS,
  SKILL_CATEGORIES,
  EDUCATION,
  CERTIFICATIONS,
  RAG_PRESETS,
} from '../data/content.js';
import { retrieveTopK, synthesizeGroundedAnswer } from '../engine/ragEngine.js';
import { audioSynth } from '../engine/audioSynth.js';

function toneClass(tone) {
  if (tone === 'signal') return 'badge-signal';
  if (tone === 'cobalt') return 'badge-cobalt';
  if (tone === 'alert') return 'badge-alert';
  return 'badge-accent';
}

/* ---------- Toast ---------- */
let toastTimer = null;
export function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

/* ---------- Clipboard ---------- */
export function initClipboard() {
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      audioSynth.click(1.1);
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(PROFILE.email);
        } else {
          const ta = document.createElement('textarea');
          ta.value = PROFILE.email;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast(`Copied ${PROFILE.email}`);
      } catch (_) {
        showToast(PROFILE.email);
      }
    });
  });

  document.querySelectorAll('[data-print]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioSynth.click(0.95);
      window.print();
    });
  });
}

/* ---------- Selected Projects Grid & Slide-Over Drawer ---------- */
function renderFlowSvg(steps) {
  const bw = 96;
  const gap = 22;
  const pad = 10;
  const totalW = pad * 2 + steps.length * bw + (steps.length - 1) * gap;
  let svg = `<svg viewBox="0 0 ${totalW} 72" role="img" aria-label="Architecture flow">`;
  steps.forEach((lbl, idx) => {
    const x = pad + idx * (bw + gap);
    const last = idx === steps.length - 1;
    svg += `<rect x="${x}" y="15" width="${bw}" height="42" rx="8" fill="${last ? 'var(--signal-soft)' : 'var(--bg-card-solid)'}" stroke="${last ? 'var(--signal-border)' : 'var(--rule-strong)'}" stroke-width="1.2" />`;
    svg += `<text x="${x + bw / 2}" y="30" text-anchor="middle" fill="var(--ink-3)" font-family="IBM Plex Mono, monospace" font-size="8">0${idx + 1}</text>`;
    svg += `<text x="${x + bw / 2}" y="45" text-anchor="middle" fill="${last ? 'var(--signal)' : 'var(--ink)'}" font-family="IBM Plex Sans, sans-serif" font-size="9.5" font-weight="600">${lbl}</text>`;
    if (idx < steps.length - 1) {
      const a1 = x + bw + 2;
      const a2 = x + bw + gap - 4;
      svg += `<line x1="${a1}" y1="36" x2="${a2}" y2="36" stroke="var(--accent)" stroke-width="1.4" />`;
      svg += `<polygon points="${a2 - 2},32.5 ${a2 + 4},36 ${a2 - 2},39.5" fill="var(--accent)" />`;
    }
  });
  return svg + '</svg>';
}

export function initProjectsAndDrawer() {
  const grid = document.getElementById('projects-grid');
  const drawer = document.getElementById('project-drawer');
  const drawerPanel = document.getElementById('drawer-panel');
  const backdrop = document.getElementById('drawer-backdrop');
  const closeBtn = document.getElementById('drawer-close');
  const prevBtn = document.getElementById('drawer-prev');
  const nextBtn = document.getElementById('drawer-next');
  let activeIdx = 0;
  let lastTrigger = null;

  const populate = (idx) => {
    activeIdx = (idx + PROJECTS.length) % PROJECTS.length;
    const p = PROJECTS[activeIdx];
    document.getElementById('drawer-index').textContent = p.index;
    const b = document.getElementById('drawer-badge');
    b.textContent = p.category;
    b.className = `badge ${toneClass(p.tone)}`;
    document.getElementById('drawer-title').textContent = p.title;
    document.getElementById('drawer-sub').textContent = p.subtitle;
    document.getElementById('drawer-problem').textContent = p.problem;
    document.getElementById('drawer-diagram').innerHTML = renderFlowSvg(p.flow);
    document.getElementById('drawer-impact').textContent = p.impact;
    document.getElementById('drawer-note').textContent = p.note || '';

    const stepsEl = document.getElementById('drawer-steps');
    stepsEl.innerHTML = p.steps.map((s) => `<li>${s}</li>`).join('');
    document.getElementById('drawer-stack').innerHTML = p.stack.map((t) => `<span class="tag">${t}</span>`).join('');
    drawerPanel.scrollTop = 0;
  };

  const open = (idx, trigger) => {
    audioSynth.click(1.05);
    lastTrigger = trigger;
    populate(idx);
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeBtn.focus(), 50);
  };

  const close = () => {
    audioSynth.click(0.88);
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  };

  if (grid) {
    grid.innerHTML = PROJECTS.map(
      (p, idx) => `
      <button type="button" class="project-card" data-open-project="${idx}" data-cursor="INSPECT">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <span class="badge ${toneClass(p.tone)}">${p.category}</span>
            <span class="mono" style="font-size:10.5px;color:var(--ink-3);">${p.index}</span>
          </div>
          <h3 class="project-title">${p.title}</h3>
          <p class="project-desc">${p.summary}</p>
        </div>
        <div class="project-foot">
          <div class="tags" style="margin-top:0;">${p.stack.slice(0, 3).map((t) => `<span class="tag">${t}</span>`).join('')}</div>
          <span class="project-cta">Inspect →</span>
        </div>
      </button>`
    ).join('');

    grid.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => open(Number(btn.dataset.openProject), btn));
    });
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  prevBtn.addEventListener('click', () => { audioSynth.click(0.95); populate(activeIdx - 1); });
  nextBtn.addEventListener('click', () => { audioSynth.click(1.05); populate(activeIdx + 1); });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) close();
  });

  return { openProjectByIndex: open };
}

/* ---------- Skills, Education & Certifications ---------- */
export function initCredentials() {
  const filters = document.getElementById('skill-filters');
  const grid = document.getElementById('skills-grid');
  const countEl = document.getElementById('skill-count');

  const renderSkills = (cat) => {
    const items = cat === 'all' ? SKILLS : SKILLS.filter((s) => s.cat === cat);
    grid.innerHTML = items
      .map((s) => `<span class="skill-chip"><span class="skill-dot cat-${s.cat}" aria-hidden="true"></span><span>${s.name}</span></span>`)
      .join('');
    countEl.textContent = `Showing ${items.length} of ${SKILLS.length} capabilities`;
  };

  if (filters) {
    filters.innerHTML = SKILL_CATEGORIES.map(
      (c, i) => `<button type="button" class="skill-filter ${i === 0 ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`
    ).join('');
    filters.querySelectorAll('.skill-filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        audioSynth.click(1.02);
        filters.querySelectorAll('.skill-filter').forEach((b) => b.classList.toggle('active', b === btn));
        renderSkills(btn.dataset.cat);
      });
    });
    renderSkills('all');
  }

  const eduEl = document.getElementById('edu-list');
  if (eduEl) {
    eduEl.innerHTML = EDUCATION.map(
      (e) => `
      <div class="edu-item ${e.tone === 'signal' ? 'signal' : ''}">
        <div class="display" style="font-weight:700;font-size:1.02rem;">${e.degree}</div>
        <div style="font-size:13.5px;color:var(--ink-2);margin-top:2px;">${e.school}</div>
        <div class="mono" style="font-size:11px;color:var(--${e.tone});margin-top:5px;">${e.period} · ${e.score}</div>
      </div>`
    ).join('');
  }

  const certsWrap = document.getElementById('certs-wrap');
  if (certsWrap) {
    const feat = CERTIFICATIONS.find((c) => c.featured);
    const rest = CERTIFICATIONS.filter((c) => !c.featured);
    certsWrap.innerHTML = `
      <div class="cert-featured">
        <div>
          <div style="font-weight:600;font-size:14.5px;">${feat.name}</div>
          <div class="mono" style="font-size:10.5px;color:var(--accent);">${feat.issuer} · Flagship Cloud Credential</div>
        </div>
        <span class="badge badge-accent">Featured</span>
      </div>
      <div class="cert-sub">
        ${rest
          .map(
            (c) => `<div class="cert-item"><div style="font-weight:600;font-size:13px;">${c.name}</div><div class="mono" style="font-size:10px;color:var(--ink-3);margin-top:2px;">${c.issuer}</div></div>`
          )
          .join('')}
      </div>
    `;
  }
}

/* ---------- Act IV Thermal Furnace Live Controls ---------- */
export function initThermalControls(sceneManager) {
  const loadEl = document.getElementById('sim-load');
  const afrEl = document.getElementById('sim-afr');
  const loadVal = document.getElementById('sim-load-val');
  const afrVal = document.getElementById('sim-afr-val');
  const tempEl = document.getElementById('sim-temp');
  const rmseEl = document.getElementById('sim-rmse');
  const riskEl = document.getElementById('sim-risk');
  const presets = document.querySelectorAll('#sim-presets .preset-btn');

  const PRESET_MAP = {
    optimal: { load: 82, afr: 1.18 },
    peak: { load: 96, afr: 1.19 },
    clinker: { load: 93, afr: 1.06 },
    excess: { load: 62, afr: 1.32 },
  };

  const apply = () => {
    const loadPct = parseFloat(loadEl.value);
    const afr = parseFloat(afrEl.value);
    loadVal.textContent = `${loadPct}%`;
    afrVal.textContent = afr.toFixed(2);

    const temp = 486 + (loadPct - 50) * 1.62 - (afr - 1.18) * 115;
    const rmse = Math.min(1.85, Math.max(0.65, 0.72 + Math.abs(afr - 1.18) * 5.2 + Math.max(0, loadPct - 90) * 0.03));
    let risk = Math.round(14 + Math.max(0, loadPct - 74) * 2.1 + Math.max(0, 1.18 - afr) * 380);
    risk = Math.min(96, Math.max(8, risk));

    tempEl.textContent = `${temp.toFixed(1)}°C`;
    rmseEl.textContent = `±${rmse.toFixed(1)}°C`;
    riskEl.textContent = `${risk}%`;
    riskEl.className = `readout-val ${risk < 35 ? 'signal' : risk < 65 ? 'accent' : 'alert'}`;

    if (sceneManager) {
      sceneManager.setThermalParams({ loadPct, afr, riskPct: risk });
    }
  };

  loadEl.addEventListener('input', () => {
    presets.forEach((p) => p.classList.remove('active'));
    apply();
  });
  afrEl.addEventListener('input', () => {
    presets.forEach((p) => p.classList.remove('active'));
    apply();
  });
  presets.forEach((btn) => {
    btn.addEventListener('click', () => {
      audioSynth.click(1.06);
      const cfg = PRESET_MAP[btn.dataset.preset];
      loadEl.value = String(cfg.load);
      afrEl.value = String(cfg.afr);
      presets.forEach((b) => b.classList.toggle('active', b === btn));
      apply();
    });
  });

  apply();
}

/* ---------- Act V Live Cosine-Similarity Vector Galaxy Console ---------- */
export function initRagConsole(sceneManager) {
  const presetsWrap = document.getElementById('rag-presets');
  const form = document.getElementById('rag-form');
  const input = document.getElementById('rag-input');
  const answerEl = document.getElementById('rag-answer');
  const matchesEl = document.getElementById('rag-matches');

  const runQuery = (q, playSound = false) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    input.value = trimmed;
    const matches = retrieveTopK(trimmed, 3);
    const syn = synthesizeGroundedAnswer(trimmed, matches);

    answerEl.textContent = syn.text;
    const displayMatches = matches.filter((m, idx) => idx === 0 || m.score > 0.05);
    matchesEl.innerHTML = displayMatches
      .map(
        (m, idx) =>
          `<span class="badge ${idx === 0 ? 'badge-signal' : ''}">${m.chunk.doc} · cos ${m.score.toFixed(2)}</span>`
      )
      .join('');

    if (sceneManager) {
      sceneManager.triggerRagQuery(matches);
    }
    if (playSound) audioSynth.ping();
  };

  presetsWrap.innerHTML = RAG_PRESETS.map(
    (p, i) => `<button type="button" class="preset-btn ${i === 0 ? 'active' : ''}" data-q="${p.query}">${p.label}</button>`
  ).join('');

  presetsWrap.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      presetsWrap.querySelectorAll('.preset-btn').forEach((b) => b.classList.toggle('active', b === btn));
      runQuery(btn.dataset.q, true);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    presetsWrap.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
    runQuery(input.value, true);
  });

  runQuery(RAG_PRESETS[0].query, false);
}

/* ---------- Executive Mode (Instant Print-Ready + Light Blueprint Toggle) ---------- */
export function initExecutiveMode(lenisRef) {
  const execToggle = document.getElementById('exec-toggle');
  const execLabel = document.getElementById('exec-label');
  const execThemeToggle = document.getElementById('exec-theme-toggle');
  const container = document.getElementById('exec-content');

  // Populate clean scannable Executive Resume view once
  container.innerHTML = `
    <div class="exec-header-card">
      <img class="exec-avatar" src="${PROFILE.portraitUrl}" alt="Studio portrait of ${PROFILE.name}" />
      <div>
        <h1 class="display" style="font-size:2.2rem;font-weight:800;letter-spacing:-0.03em;">${PROFILE.name}</h1>
        <p class="mono" style="font-size:12px;color:var(--accent);margin-top:4px;">${PROFILE.role}</p>
        <p style="font-size:14px;color:var(--ink-2);margin-top:10px;max-width:68ch;">${PROFILE.summary}</p>
        <div class="mono" style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:11.5px;color:var(--ink-3);">
          <span>${PROFILE.location}</span>
          <span>${PROFILE.email}</span>
          <span>${PROFILE.phone}</span>
          <a href="${PROFILE.linkedinUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--accent);">LinkedIn ↗</a>
          <a href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--accent);">GitHub ↗</a>
        </div>
      </div>
    </div>

    <div class="panel-box">
      <h2 class="display" style="font-size:1.25rem;font-weight:700;margin-bottom:14px;">Professional Experience</h2>
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${EXPERIENCE.map(
          (r) => `
          <div class="exec-role">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <div>
                <div class="display" style="font-weight:700;font-size:1.05rem;">${r.role}</div>
                <div style="font-size:13px;color:var(--accent);font-weight:500;">${r.company}</div>
              </div>
              <span class="badge ${r.badgeTone ? toneClass(r.badgeTone) : ''}">${r.period}</span>
            </div>
            <ul class="clean-bullets" style="margin-top:6px;">
              ${r.groups.flatMap((g) => g.bullets).map((b) => `<li>${b}</li>`).join('')}
            </ul>
          </div>`
        ).join('')}
      </div>
    </div>

    <div class="panel-box">
      <h2 class="display" style="font-size:1.25rem;font-weight:700;margin-bottom:14px;">Selected Projects</h2>
      <div class="projects-grid">
        ${PROJECTS.map(
          (p) => `
          <div class="exec-role">
            <span class="badge ${toneClass(p.tone)}">${p.category}</span>
            <h3 class="display" style="font-size:1.1rem;font-weight:700;margin-top:8px;">${p.title}</h3>
            <p style="font-size:13px;color:var(--ink-2);margin-top:6px;">${p.summary}</p>
            <div class="tags" style="margin-top:10px;">${p.stack.map((t) => `<span class="tag">${t}</span>`).join('')}</div>
          </div>`
        ).join('')}
      </div>
    </div>

    <div class="cred-split">
      <div class="panel-box">
        <h2 class="display" style="font-size:1.2rem;font-weight:700;margin-bottom:14px;">Education</h2>
        <div style="display:flex;flex-direction:column;gap:14px;">
          ${EDUCATION.map(
            (e) => `<div class="edu-item ${e.tone === 'signal' ? 'signal' : ''}"><div style="font-weight:700;">${e.degree}</div><div style="font-size:13px;color:var(--ink-2);">${e.school}</div><div class="mono" style="font-size:11px;color:var(--${e.tone});">${e.period} · ${e.score}</div></div>`
          ).join('')}
        </div>
      </div>
      <div class="panel-box">
        <h2 class="display" style="font-size:1.2rem;font-weight:700;margin-bottom:14px;">Certifications (5)</h2>
        <ul class="clean-bullets" style="margin-top:0;">
          ${CERTIFICATIONS.map((c) => `<li><strong>${c.name}</strong> — ${c.issuer}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;

  let execOpen = false;
  let execLight = true; // Default Executive Mode to crisp Swiss Light Blueprint!
  document.body.setAttribute('data-exec-theme', 'light');

  execToggle.addEventListener('click', () => {
    audioSynth.click(execOpen ? 0.9 : 1.12);
    execOpen = !execOpen;
    document.body.classList.toggle('exec-mode', execOpen);
    execToggle.setAttribute('aria-pressed', String(execOpen));
    execLabel.textContent = execOpen ? '← Back to 3D Film' : 'Executive Mode';
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (lenisRef.current) {
      if (execOpen) lenisRef.current.stop();
      else lenisRef.current.start();
    }
  });

  execThemeToggle.addEventListener('click', () => {
    audioSynth.click(1.0);
    execLight = !execLight;
    document.body.setAttribute('data-exec-theme', execLight ? 'light' : 'dark');
    execThemeToggle.textContent = execLight ? 'Switch to Dark Mode' : 'Blueprint Light Mode';
  });
  execThemeToggle.textContent = 'Switch to Dark Mode';
}
