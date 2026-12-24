/* ==========================================================================
   Pavan Jangid — Portfolio Application Logic
   Zero external dependencies. Safe under file:// and static hosting.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     0. SITE CONFIGURATION — Update these 3 URLs when ready
     ------------------------------------------------------------------------ */
  const SITE_CONFIG = {
    email: 'Pavan5.jan@gmail.com',
    linkedinUrl: '', // e.g. 'https://www.linkedin.com/in/your-handle'
    githubUrl: '',   // e.g. 'https://github.com/your-handle'
    resumeUrl: '',   // e.g. './Pavan_Jangid_Resume.pdf'
  };

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. DATA (Grounded Strictly in Attached Resume)
     ------------------------------------------------------------------------ */
  const PROJECT_ORDER = ['combustion', 'reporting', 'docuquery', 'clinker'];

  const PROJECTS = {
    combustion: {
      index: 'SYSTEM 01',
      category: 'Industrial Machine Learning',
      badgeClass: 'badge-accent',
      title: 'Combustion Optimization',
      subtitle: 'Thermal power plant boiler optimization & temperature targeting',
      problem:
        'Combustion efficiency in thermal power operations depends on maintaining tight boiler temperature targets under varying operating loads. Drift impacts heat-rate performance and fuel cost.',
      flow: ['Boiler Sensor Data', 'Feature Eng.', 'ML Regression', 'MLflow Registry', 'Heat-Rate KPIs'],
      arch: [
        'Assembled boiler operating parameters and historical plant data relevant to thermal combustion behavior.',
        'Applied exploratory data analysis and domain-grounded feature engineering to represent operating regimes.',
        'Trained and evaluated ML models against operational temperature targets and indicators tied to heat-rate and fuel-cost optimization.',
        'Maintained experiment tracking, metrics, and model versioning practices using MLflow in analytics workflows.',
      ],
      impact:
        'Supported data-driven analysis and optimization of combustion conditions in thermal power operations. Across operational temperature-prediction use cases at Adani Power, models achieved R² > 0.90 and RMSE < 2°C.',
      note:
        'Note: Exact R² > 0.90 / RMSE < 2°C figure is cited on the resume for Adani Power temperature-prediction use cases.',
      stack: ['Python', 'scikit-learn', 'EDA', 'Feature Engineering', 'Model Evaluation', 'MLflow'],
    },
    reporting: {
      index: 'SYSTEM 02',
      category: 'Data Integration & Automation',
      badgeClass: 'badge-cobalt',
      title: 'Centralized Power-Operations Reporting Platform',
      subtitle: 'Unified ingestion of IEX, MERIT India, and NPP operational data',
      problem:
        'Business and plant stakeholders previously had to log into separate external portals (IEX, MERIT India, NPP) to download recurring reports and manually compile consolidated views.',
      flow: ['IEX / MERIT / NPP', 'Databricks ETL', 'Delta Lake', 'Jobs + CI/CD', '~20 Users'],
      arch: [
        'Built Azure Databricks ingestion notebooks to collect and standardize operational reports across external market and power portals.',
        'Persisted curated, reliable datasets into Delta Lake tables for consistent downstream consumption.',
        'Configured Databricks Jobs & Workflows for automated, repeatable recurring ingestion and processing.',
        'Implemented GitLab CI/CD to deploy Databricks applications and automated ingestion jobs to stakeholders.',
      ],
      impact:
        'Reduced manual multi-portal downloads and repetitive report compilation, centralizing access for an average of approximately 20 stakeholders across operational use cases.',
      note: 'Source: Resume — Professional Experience & Selected Projects (Adani Power Ltd.).',
      stack: ['Azure Databricks', 'Delta Lake', 'Databricks Jobs', 'Databricks Apps', 'GitLab CI/CD', 'Python', 'SQL'],
    },
    docuquery: {
      index: 'SYSTEM 03',
      category: 'GenAI, RAG & Document QA',
      badgeClass: 'badge-signal',
      title: 'DocuQuery AI Lite',
      subtitle: 'Semantic search and retrieval-augmented Q&A over uploaded PDFs',
      problem:
        'Finding specific answers inside dense, multi-page PDF documents requires slow manual reading and brittle keyword lookups that often miss semantic phrasing.',
      flow: ['Uploaded PDF', 'Text Chunking', 'Semantic Search', 'Llama 2 RAG', 'Streamlit UI'],
      arch: [
        'Built an interactive Streamlit front-end allowing users to upload PDF documents and submit natural-language questions.',
        'Implemented semantic search and document retrieval to pull the most relevant passages for each user query.',
        'Connected retrieved document context into a retrieval-augmented generation (RAG) workflow powered by Llama 2.',
        'Returned context-grounded answers inside a streamlined question-answering experience.',
      ],
      impact:
        'Delivered fast semantic search and grounded question-answering over uploaded PDFs, demonstrating end-to-end RAG application design with open-source LLMs.',
      note: 'Resume lists Streamlit & Llama 2 for DocuQuery AI Lite; LangChain & LangGraph are also part of Pavan’s broader GenAI skill set.',
      stack: ['Streamlit', 'Llama 2', 'RAG', 'Semantic Search', 'NLP', 'Document QA', 'Python'],
    },
    clinker: {
      index: 'SYSTEM 04',
      category: 'Deep Learning & Time Series',
      badgeClass: 'badge-alert',
      title: 'Clinker Prediction',
      subtitle: 'Early warning of catalytic clinker formation using temporal models',
      problem:
        'Catalytic clinker formation builds up over time inside thermal equipment and poses serious equipment reliability risk when identified too late.',
      flow: ['Sensor Series', 'Preprocess & Lag', 'DL Time-Series', 'Risk Signal', 'Ops Action'],
      arch: [
        'Structured sequential operational sensor telemetry into time-series windows suitable for deep-learning modeling.',
        'Implemented deep-learning time-series architectures to capture progressive patterns preceding catalytic clinker buildup.',
        'Evaluated temporal predictions to provide advance indication of rising equipment risk prior to critical degradation.',
      ],
      impact:
        'Provided advance indication of potential equipment risk, supporting proactive maintenance planning and stronger operational reliability.',
      note: 'Source: Resume — Selected Projects (Clinker Prediction).',
      stack: ['TensorFlow / Keras', 'Time-Series Forecasting', 'Anomaly Detection', 'Python', 'pandas', 'NumPy'],
    },
  };

  const SKILLS = [
    // Programming & Data
    { name: 'Python', cat: 'programming' },
    { name: 'SQL', cat: 'programming' },
    { name: 'pandas', cat: 'programming' },
    { name: 'NumPy', cat: 'programming' },
    { name: 'Exploratory Data Analysis', cat: 'programming' },
    { name: 'Feature Engineering', cat: 'programming' },
    // Cloud & Data Engineering
    { name: 'Microsoft Azure', cat: 'cloud' },
    { name: 'Azure Databricks', cat: 'cloud' },
    { name: 'Delta Lake', cat: 'cloud' },
    { name: 'Data Ingestion', cat: 'cloud' },
    { name: 'ETL / Data Pipelines', cat: 'cloud' },
    { name: 'Databricks Notebooks', cat: 'cloud' },
    { name: 'Jobs & Workflows', cat: 'cloud' },
    { name: 'Automated Ingestion', cat: 'cloud' },
    // Machine Learning & Lifecycle
    { name: 'scikit-learn', cat: 'ml' },
    { name: 'TensorFlow / Keras', cat: 'ml' },
    { name: 'Regression', cat: 'ml' },
    { name: 'Classification', cat: 'ml' },
    { name: 'Clustering', cat: 'ml' },
    { name: 'Anomaly Detection', cat: 'ml' },
    { name: 'Time-Series Forecasting', cat: 'ml' },
    { name: 'Model Evaluation', cat: 'ml' },
    { name: 'MLflow Experiment Tracking', cat: 'ml' },
    { name: 'Model Logging & Registry', cat: 'ml' },
    // Generative AI
    { name: 'LLM Applications', cat: 'genai' },
    { name: 'LangChain', cat: 'genai' },
    { name: 'LangGraph', cat: 'genai' },
    { name: 'Retrieval-Augmented Gen (RAG)', cat: 'genai' },
    { name: 'Document Question Answering', cat: 'genai' },
    { name: 'Prompt Engineering', cat: 'genai' },
    // DevOps & Application Development
    { name: 'GitLab CI/CD', cat: 'devops' },
    { name: 'Git', cat: 'devops' },
    { name: 'Databricks Apps', cat: 'devops' },
    { name: 'Streamlit', cat: 'devops' },
    { name: 'App & Job Deployment', cat: 'devops' },
    // BI & Enterprise
    { name: 'Power BI', cat: 'bi' },
    { name: 'Tableau', cat: 'bi' },
    { name: 'Excel Macros', cat: 'bi' },
    { name: 'SAP PM', cat: 'bi' },
    { name: 'OCR Tools', cat: 'bi' },
    { name: 'WhatsApp APIs', cat: 'bi' },
  ];

  const PIPELINE_NODES = {
    iex: {
      stage: 'Stage 01 · External Source',
      badge: 'Market Data',
      badgeClass: 'badge-accent',
      title: 'IEX (Indian Energy Exchange)',
      desc: 'Recurring power-market operational data previously downloaded manually from the external portal to support daily and periodic reporting.',
      tools: ['External Portal', 'Scheduled Ingestion', 'Power Market'],
      impact: 'Eliminates manual portal logins and reduces copy-paste friction during report preparation.',
    },
    merit: {
      stage: 'Stage 01 · External Source',
      badge: 'Grid Data',
      badgeClass: 'badge-accent',
      title: 'MERIT India',
      desc: 'Operational generation and merit-order data integrated alongside IEX and NPP feeds into a single unified analytics layer.',
      tools: ['External Portal', 'Operational Reports', 'Automated Pull'],
      impact: 'Aligns multi-portal datasets on a consistent schema and schedule inside Azure Databricks.',
    },
    npp: {
      stage: 'Stage 01 · External Source',
      badge: 'National Portal',
      badgeClass: 'badge-accent',
      title: 'NPP (National Power Portal)',
      desc: 'External power-sector reporting feed consolidated with market and plant datasets so stakeholders query one centralized source of truth.',
      tools: ['External Portal', 'Recurring Reports', 'Standardized Schema'],
      impact: 'Removes fragmented file handling across three+ independent portals.',
    },
    notebooks: {
      stage: 'Stage 02 · Processing',
      badge: 'Automated ETL',
      badgeClass: 'badge-cobalt',
      title: 'Azure Databricks Notebooks',
      desc: 'Ingests, validates, cleans, and transforms recurring operational reports from IEX, MERIT India, and NPP before persisting curated tables downstream.',
      tools: ['Azure Databricks', 'Python', 'SQL', 'ETL Pipelines'],
      impact: 'Replaces ad-hoc spreadsheet preparation with modular, repeatable notebook logic built for scheduling.',
    },
    deltalake: {
      stage: 'Stage 03 · Storage Layer',
      badge: 'Lakehouse',
      badgeClass: 'badge-signal',
      title: 'Delta Lake Tables',
      desc: 'Stores processed and consolidated power-operations data reliably for downstream analytics applications, reporting views, and ML workflows.',
      tools: ['Delta Lake', 'Azure', 'Curated Tables'],
      impact: 'Establishes a centralized, auditable analytical layer shared across teams and applications.',
    },
    cicd: {
      stage: 'Stage 04 · Orchestration & Delivery',
      badge: 'CI/CD Automated',
      badgeClass: 'badge-accent',
      title: 'Databricks Jobs & GitLab CI/CD',
      desc: 'Databricks Jobs & Workflows automate recurring ingestion runs while GitLab CI/CD streamlines deployment of both automated jobs and Databricks Apps.',
      tools: ['Databricks Jobs', 'Workflows', 'GitLab CI/CD', 'Git'],
      impact: 'Ensures repeatable execution and reliable, version-controlled delivery without manual redeploys.',
    },
    users: {
      stage: 'Stage 05 · Stakeholder Layer',
      badge: '~20 Avg. Users',
      badgeClass: 'badge-signal',
      title: 'Centralized Reporting Platform',
      desc: 'Business and plant stakeholders access consolidated operational insights directly through deployed analytical applications rather than compiling separate files.',
      tools: ['Databricks Apps', 'Reporting UI', 'Stakeholder KPIs'],
      impact: 'Supports an average of approximately 20 stakeholders across relevant applications and operational use cases.',
    },
  };

  const RAG_DEMOS = {
    clinker: {
      chunks: [
        {
          doc: 'projects_ml.md · Chunk 04',
          score: '0.94',
          text: 'Clinker Prediction uses deep-learning time-series models to predict catalytic clinker formation and provide advance indication of potential equipment risk.',
        },
        {
          doc: 'experience_coe.md · Chunk 01',
          score: '0.86',
          text: 'Develop ML solutions for power-plant performance, equipment reliability, predictive maintenance, and operational optimization using plant operational data.',
        },
        {
          doc: 'skills_ml.md · Chunk 02',
          score: '0.81',
          text: 'Core stack covers TensorFlow/Keras, scikit-learn, anomaly detection, time-series forecasting, feature engineering, and model evaluation.',
        },
      ],
      answer:
        'The Clinker Prediction workflow applies deep-learning time-series models (TensorFlow/Keras) to sequential plant telemetry. By detecting progressive patterns ahead of catalytic clinker buildup, it provides advance indication of potential equipment risk so maintenance teams can act before severe reliability impact.',
      sources: ['Clinker Prediction', 'Predictive Maintenance', 'TensorFlow / Keras'],
    },
    reporting: {
      chunks: [
        {
          doc: 'projects_data.md · Chunk 02',
          score: '0.96',
          text: 'Brought operational reports and data from multiple external platforms, including IEX, MERIT India, and NPP, into a centralized platform for easier stakeholder access.',
        },
        {
          doc: 'experience_coe.md · Chunk 05',
          score: '0.89',
          text: 'Develop Azure Databricks data workflows using notebooks and Delta Lake; configure Jobs and Workflows to automate recurring ingestion and GitLab CI/CD to deploy apps.',
        },
        {
          doc: 'experience_coe.md · Chunk 07',
          score: '0.83',
          text: 'Solutions support an average of approximately 20 users across relevant applications, reducing manual downloads and multi-portal report compilation.',
        },
      ],
      answer:
        'The centralized reporting platform consolidates operational reports from IEX, MERIT India, and NPP alongside other feeds. Automated Azure Databricks notebooks and Delta Lake pipelines run via Databricks Jobs and deploy with GitLab CI/CD—removing manual portal downloads for roughly 20 stakeholders on average.',
      sources: ['IEX / MERIT / NPP', 'Azure Databricks & Delta Lake', 'GitLab CI/CD'],
    },
    sappm: {
      chunks: [
        {
          doc: 'experience_maint.md · Chunk 01',
          score: '0.95',
          text: 'Analyzed historical SAP PM work orders and collaborated with maintenance technicians to label records for maintenance-task classification.',
        },
        {
          doc: 'experience_maint.md · Chunk 02',
          score: '0.92',
          text: 'Developed a logistic-regression classifier and Python/NLP workflow to categorize text-based maintenance work orders and streamline task triage.',
        },
        {
          doc: 'experience_maint.md · Chunk 03',
          score: '0.79',
          text: 'Analyzed equipment failure patterns and maintenance history in Python to identify recurring issues and support preventive-maintenance planning.',
        },
      ],
      answer:
        'Historical SAP PM text work orders were first labeled in collaboration with maintenance technicians to capture real floor expertise. A Python/NLP preprocessing workflow then fed a logistic-regression classifier that automatically categorized incoming orders to streamline task triage and preventive planning.',
      sources: ['SAP PM', 'Logistic Regression', 'Python / NLP'],
    },
  };

  /* ------------------------------------------------------------------------
     2. HERO PROCEDURAL SVG GEOMETRY (Clean Calibration Ticks & Turbine Vanes)
     ------------------------------------------------------------------------ */
  function buildHeroEmblem() {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const tickGroup = document.getElementById('hero-tick-ring');
    const bladeGroup = document.getElementById('hero-blade-ring');
    if (tickGroup) {
      for (let i = 0; i < 48; i++) {
        const angle = (i / 48) * Math.PI * 2;
        const r1 = i % 4 === 0 ? 132 : 138;
        const r2 = 146;
        const line = document.createElementNS(SVG_NS, 'line');
        line.setAttribute('x1', (180 + Math.cos(angle) * r1).toFixed(2));
        line.setAttribute('y1', (180 + Math.sin(angle) * r1).toFixed(2));
        line.setAttribute('x2', (180 + Math.cos(angle) * r2).toFixed(2));
        line.setAttribute('y2', (180 + Math.sin(angle) * r2).toFixed(2));
        if (i % 12 === 0) {
          line.setAttribute('stroke', 'var(--accent)');
          line.setAttribute('stroke-width', '2');
        }
        tickGroup.appendChild(line);
      }
    }

    if (bladeGroup) {
      const blades = 12;
      for (let i = 0; i < blades; i++) {
        const deg = (i / blades) * 360;
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute(
          'd',
          'M 180 120 Q 196 98 184 68 L 176 68 Q 184 96 172 120 Z'
        );
        path.setAttribute('fill', i % 3 === 0 ? 'var(--accent-soft)' : 'none');
        path.setAttribute('stroke', i % 3 === 0 ? 'var(--accent)' : 'var(--rule-strong)');
        path.setAttribute('stroke-width', '1.1');
        path.setAttribute('transform', `rotate(${deg} 180 180)`);
        bladeGroup.appendChild(path);
      }
    }
  }
  buildHeroEmblem();

  /* ------------------------------------------------------------------------
     3. THEME TOGGLE (Dark Obsidian <-> Light Swiss Blueprint)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('theme-toggle');
  const rootEl = document.documentElement;

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#F4F1EA' : '#0B0C0E');
    }
    try {
      localStorage.setItem('pj_portfolio_theme', theme);
    } catch (_) {
      /* ignore storage errors */
    }
  }

  try {
    const savedTheme = localStorage.getItem('pj_portfolio_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      applyTheme(savedTheme);
    }
  } catch (_) {
    /* ignore */
  }

  themeToggle.addEventListener('click', () => {
    const next = rootEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
  });

  /* ------------------------------------------------------------------------
     4. TOAST, CLIPBOARD, EXTERNAL CONFIG LINKS & PRINT
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  let toastTimer = null;

  function showToast(message, isWarn) {
    toastText.textContent = message;
    toastEl.classList.toggle('is-warn', Boolean(isWarn));
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  async function copyEmail() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(SITE_CONFIG.email);
      } else {
        const ta = document.createElement('textarea');
        ta.value = SITE_CONFIG.email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(`Copied ${SITE_CONFIG.email} to clipboard.`);
    } catch (_) {
      showToast(`Email: ${SITE_CONFIG.email}`, true);
    }
  }

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', copyEmail);
  });

  document.querySelectorAll('[data-print-summary]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeBriefModal();
      setTimeout(() => window.print(), 120);
    });
  });

  // Safe handling for LinkedIn / GitHub / Resume links until URLs are filled in SITE_CONFIG
  document.querySelectorAll('[data-config-link]').forEach((link) => {
    const key = link.dataset.configLink;
    const urlMap = {
      linkedin: SITE_CONFIG.linkedinUrl,
      github: SITE_CONFIG.githubUrl,
      resume: SITE_CONFIG.resumeUrl,
    };
    const labelMap = {
      linkedin: 'LinkedIn',
      github: 'GitHub',
      resume: 'Resume PDF',
    };
    const targetUrl = urlMap[key];

    if (targetUrl) {
      link.setAttribute('href', targetUrl);
      if (key !== 'resume') {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      } else {
        link.setAttribute('download', '');
      }
    } else {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        if (key === 'resume') {
          showToast('Tip: set SITE_CONFIG.resumeUrl in app.js (or use Print Summary).', true);
        } else {
          showToast(`Add your ${labelMap[key]} URL in app.js → SITE_CONFIG.`, true);
        }
      });
    }
  });

  /* ------------------------------------------------------------------------
     5. SCROLL CHOREOGRAPHY ENGINE (Silky rAF Lerp + Telemetry Rail)
        - Header progress bar & active nav + bottom-of-page Contact lock
        - Right-edge calibrated Telemetry Rail (phase, ticks, %, clickable dots)
        - Hero rotor rotation & subtle depth parallax
        - Word-by-word Thesis quote illumination
        - Experience Timeline copper spine draw & role node ignition
        - Oversized ghost numeral parallax behind section headers
        - Scroll-scrubbed SVG curve tracing on Selected Systems cards
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scroll-progress');
  const heroRotorOuter = document.getElementById('hero-rotor-outer');
  const heroCopyCol = document.getElementById('hero-copy-col');
  const heroCardEl = document.getElementById('hero-instrument-card');
  const navLinks = document.querySelectorAll('[data-section]');
  const railFill = document.getElementById('rail-fill');
  const railPhase = document.getElementById('rail-phase');
  const railPct = document.getElementById('rail-pct');
  const railTicks = document.getElementById('rail-ticks');
  const timelineProgressLine = document.getElementById('timeline-progress-line');
  const roleCards = Array.from(document.querySelectorAll('.role-card'));
  const ghostNums = Array.from(document.querySelectorAll('[data-parallax-num]'));
  const scrubSvgs = Array.from(document.querySelectorAll('[data-scrub-svg]'));
  const thesisQuote = document.querySelector('.thesis-quote');

  const SECTION_CODES = {
    overview: 'MECH',
    experience: 'EXP',
    systems: 'SYS',
    playground: 'LAB',
    skills: 'STK',
    contact: 'END',
  };

  const trackedSections = ['overview', 'experience', 'systems', 'playground', 'skills', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  // Build calibrated tick marks inside right-edge Telemetry Rail
  if (railTicks) {
    for (let i = 0; i < 16; i++) {
      const tick = document.createElement('span');
      tick.className = i % 3 === 0 ? 'rail-tick major' : 'rail-tick';
      railTicks.appendChild(tick);
    }
  }

  // Split Thesis Quote into word spans for scroll-scrubbed illumination
  let thesisWordEls = [];
  if (thesisQuote && !prefersReducedMotion) {
    const walkAndWrap = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const span = document.createElement('span');
            span.className = 'thesis-word';
            span.textContent = part;
            frag.appendChild(span);
            thesisWordEls.push(span);
          }
        });
        return frag;
      }
      if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        node.childNodes.forEach((child) => clone.appendChild(walkAndWrap(child)));
        return clone;
      }
      return node.cloneNode(true);
    };
    const rebuilt = document.createDocumentFragment();
    thesisQuote.childNodes.forEach((child) => rebuilt.appendChild(walkAndWrap(child)));
    thesisQuote.innerHTML = '';
    thesisQuote.appendChild(rebuilt);
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  // Smooth rAF interpolation state (pauses completely when settled = 0% idle CPU)
  let smoothScrollY = window.scrollY || window.pageYOffset;
  let targetScrollY = smoothScrollY;
  let rafId = null;

  function renderScrollFrame(y) {
    const vh = window.innerHeight;
    const docHeight = Math.max(0, document.documentElement.scrollHeight - vh);
    const ratio = docHeight > 0 ? clamp01(y / docHeight) : 0;

    // 1. Header progress bar + right-edge telemetry rail
    if (progressBar) {
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    }
    if (railFill) {
      railFill.style.transform = `scaleY(${ratio.toFixed(4)})`;
    }
    if (railPct) {
      railPct.textContent = `${String(Math.round(ratio * 100)).padStart(2, '0')}%`;
    }

    // Active section indicator (including bottom-of-page fallback for Contact)
    let current = trackedSections[0] ? trackedSections[0].id : 'overview';
    if (docHeight > 0 && y >= docHeight - 48) {
      current = 'contact';
    } else {
      const marker = y + Math.min(260, vh * 0.32);
      for (const sec of trackedSections) {
        if (sec.offsetTop <= marker) {
          current = sec.id;
        }
      }
    }
    if (railPhase) {
      railPhase.textContent = SECTION_CODES[current] || 'MECH';
    }
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.dataset.section === current);
    });

    if (prefersReducedMotion) return;

    // 2. Hero rotor rotation & subtle depth parallax
    if (heroRotorOuter) {
      const deg = Math.min(180, y * 0.14);
      heroRotorOuter.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    }
    const heroProgress = clamp01(y / Math.max(vh, 520));
    if (heroCopyCol) {
      heroCopyCol.style.transform = `translate3d(0, ${(heroProgress * 20).toFixed(1)}px, 0)`;
    }
    if (heroCardEl) {
      const scale = 1 - heroProgress * 0.035;
      heroCardEl.style.transform = `translate3d(0, ${(heroProgress * 36).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    }

    // 3. Word-by-word Thesis quote illumination
    if (thesisQuote && thesisWordEls.length) {
      const rect = thesisQuote.getBoundingClientRect();
      const tProg = clamp01((vh * 0.88 - rect.top) / (vh * 0.44 + rect.height * 0.4));
      const total = thesisWordEls.length;
      thesisWordEls.forEach((el, i) => {
        const start = (i / total) * 0.82;
        const local = clamp01((tProg - start) / 0.24);
        const op = 0.22 + local * 0.78;
        const ty = (1 - local) * 5;
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      });
    }

    // 4. Experience Timeline spine draw + role node ignition
    if (timelineProgressLine) {
      const tRect = timelineProgressLine.parentElement.getBoundingClientRect();
      const triggerY = vh * 0.62;
      const spineProg = clamp01((triggerY - tRect.top) / Math.max(1, tRect.height - 24));
      timelineProgressLine.style.transform = `scaleY(${spineProg.toFixed(4)})`;

      const lineTipY = tRect.top + 12 + spineProg * Math.max(0, tRect.height - 24);
      roleCards.forEach((card) => {
        const nodeEl = card.querySelector('.role-node');
        if (!nodeEl) return;
        const nRect = nodeEl.getBoundingClientRect();
        const nodeCenter = nRect.top + nRect.height / 2;
        card.classList.toggle('is-ignited', lineTipY >= nodeCenter - 6);
      });
    }

    // 5. Ghost section numerals subtle vertical parallax
    ghostNums.forEach((num) => {
      const pRect = num.parentElement.getBoundingClientRect();
      const norm = clamp01((vh - pRect.top) / (vh + pRect.height));
      const offset = (norm - 0.5) * 54;
      num.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });

    // 6. Selected Systems SVG horizontal wipe trace & node lock-in
    scrubSvgs.forEach((svg) => {
      const rect = svg.getBoundingClientRect();
      const p = clamp01((vh * 0.96 - rect.top) / (vh * 0.44));
      const clipRect = svg.querySelector('.scrub-clip-rect');
      if (clipRect) {
        clipRect.setAttribute('width', (p * 360).toFixed(1));
      }
      svg.querySelectorAll('.scrub-lock-dot').forEach((el) => {
        const lockAt = parseFloat(el.dataset.lockAt || '0.65');
        el.style.opacity = p >= lockAt ? '1' : '0.18';
      });
    });
  }

  function stepScrollLoop() {
    const diff = targetScrollY - smoothScrollY;
    if (Math.abs(diff) < 0.35 || prefersReducedMotion) {
      smoothScrollY = targetScrollY;
      renderScrollFrame(smoothScrollY);
      rafId = null;
      return;
    }
    smoothScrollY += diff * 0.14;
    renderScrollFrame(smoothScrollY);
    rafId = requestAnimationFrame(stepScrollLoop);
  }

  function onScrollChange() {
    targetScrollY = window.scrollY || window.pageYOffset;
    if (rafId === null) {
      rafId = requestAnimationFrame(stepScrollLoop);
    }
  }

  window.addEventListener('scroll', onScrollChange, { passive: true });
  window.addEventListener('resize', () => renderScrollFrame(window.scrollY || window.pageYOffset), { passive: true });
  renderScrollFrame(smoothScrollY);

  // Mobile Menu
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');

  function setMobileMenu(open) {
    mobileNav.classList.toggle('open', open);
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  }

  mobileMenuBtn.addEventListener('click', () => {
    setMobileMenu(!mobileNav.classList.contains('open'));
  });

  mobileNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => setMobileMenu(false));
  });

  // Intersection Observer for subtle scroll reveals
  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     6. EXPERIENCE DENSITY TOGGLE (Detailed / Compact)
     ------------------------------------------------------------------------ */
  const timelineList = document.getElementById('timeline-list');
  const expBtns = document.querySelectorAll('.exp-view-btn');

  expBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const compact = btn.dataset.view === 'compact';
      timelineList.classList.toggle('is-compact', compact);
      expBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. FOCUS TRAP HELPER (For Accessible Drawer & Modal)
     ------------------------------------------------------------------------ */
  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
  }

  function trapFocus(e, container) {
    if (e.key !== 'Tab') return;
    const focusables = getFocusable(container);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     8. CASE-STUDY SLIDE-OVER DRAWER
     ------------------------------------------------------------------------ */
  const drawer = document.getElementById('project-drawer');
  const drawerPanel = document.getElementById('drawer-panel');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerClose = document.getElementById('drawer-close');
  const drawerPrev = document.getElementById('drawer-prev');
  const drawerNext = document.getElementById('drawer-next');
  let activeProjectKey = 'combustion';
  let lastTriggerEl = null;

  function renderFlowDiagram(steps) {
    const count = steps.length;
    const boxW = 94;
    const gap = 22;
    const padX = 12;
    const totalW = padX * 2 + count * boxW + (count - 1) * gap;
    let svg = `<svg viewBox="0 0 ${totalW} 74" role="img" aria-label="Architecture flow diagram">`;
    steps.forEach((label, idx) => {
      const x = padX + idx * (boxW + gap);
      const isLast = idx === count - 1;
      const fill = isLast ? 'var(--signal-soft)' : 'var(--bg-card)';
      const stroke = isLast ? 'var(--signal-border)' : idx === count - 2 ? 'var(--accent-border)' : 'var(--rule-strong)';
      const textColor = isLast ? 'var(--signal)' : 'var(--ink)';
      svg += `<rect x="${x}" y="16" width="${boxW}" height="42" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.3" />`;
      svg += `<text x="${x + boxW / 2}" y="31" text-anchor="middle" fill="var(--ink-3)" font-family="IBM Plex Mono, monospace" font-size="8">0${idx + 1}</text>`;
      svg += `<text x="${x + boxW / 2}" y="46" text-anchor="middle" fill="${textColor}" font-family="IBM Plex Sans, sans-serif" font-size="9.5" font-weight="600">${label}</text>`;
      if (idx < count - 1) {
        const ax1 = x + boxW + 2;
        const ax2 = x + boxW + gap - 4;
        svg += `<line x1="${ax1}" y1="37" x2="${ax2}" y2="37" stroke="var(--accent)" stroke-width="1.4" />`;
        svg += `<polygon points="${ax2 - 2},33.5 ${ax2 + 4},37 ${ax2 - 2},40.5" fill="var(--accent)" />`;
      }
    });
    svg += '</svg>';
    return svg;
  }

  function populateDrawer(key) {
    const p = PROJECTS[key];
    if (!p) return;
    activeProjectKey = key;

    document.getElementById('drawer-index').textContent = p.index;
    const catEl = document.getElementById('drawer-category');
    catEl.textContent = p.category;
    catEl.className = `badge ${p.badgeClass}`;
    document.getElementById('drawer-title').textContent = p.title;
    document.getElementById('drawer-subtitle').textContent = p.subtitle;
    document.getElementById('drawer-problem').textContent = p.problem;
    document.getElementById('drawer-diagram').innerHTML = renderFlowDiagram(p.flow);
    document.getElementById('drawer-impact').textContent = p.impact;
    document.getElementById('drawer-note').textContent = p.note || '';

    const archList = document.getElementById('drawer-arch');
    archList.innerHTML = '';
    p.arch.forEach((step, idx) => {
      const li = document.createElement('li');
      const num = document.createElement('span');
      num.className = 'drawer-step-num';
      num.textContent = `0${idx + 1}`;
      const txt = document.createElement('span');
      txt.textContent = step;
      li.appendChild(num);
      li.appendChild(txt);
      archList.appendChild(li);
    });

    const stackWrap = document.getElementById('drawer-stack');
    stackWrap.innerHTML = '';
    p.stack.forEach((tech) => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = tech;
      stackWrap.appendChild(span);
    });

    drawerPanel.scrollTop = 0;
  }

  function openDrawer(key, triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    populateDrawer(key);
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => drawerClose.focus(), 60);
  }

  function closeDrawer() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('click', () => openDrawer(card.dataset.project, card));
  });

  drawerClose.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);

  drawerPrev.addEventListener('click', () => {
    const idx = PROJECT_ORDER.indexOf(activeProjectKey);
    const prevKey = PROJECT_ORDER[(idx - 1 + PROJECT_ORDER.length) % PROJECT_ORDER.length];
    populateDrawer(prevKey);
  });

  drawerNext.addEventListener('click', () => {
    const idx = PROJECT_ORDER.indexOf(activeProjectKey);
    const nextKey = PROJECT_ORDER[(idx + 1) % PROJECT_ORDER.length];
    populateDrawer(nextKey);
  });

  /* ------------------------------------------------------------------------
     9. EXECUTIVE BRIEF MODAL
     ------------------------------------------------------------------------ */
  const briefModal = document.getElementById('brief-modal');
  const briefBackdrop = document.getElementById('brief-backdrop');
  const briefClose = document.getElementById('brief-close');
  const briefJump = document.getElementById('brief-jump-projects');
  let lastBriefTrigger = null;

  function openBriefModal(triggerEl) {
    lastBriefTrigger = triggerEl || document.activeElement;
    briefModal.classList.add('open');
    briefModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => briefClose.focus(), 40);
  }

  function closeBriefModal() {
    briefModal.classList.remove('open');
    briefModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastBriefTrigger && typeof lastBriefTrigger.focus === 'function') {
      lastBriefTrigger.focus();
    }
  }

  document.querySelectorAll('[data-open-brief]').forEach((btn) => {
    btn.addEventListener('click', () => openBriefModal(btn));
  });

  briefClose.addEventListener('click', closeBriefModal);
  briefBackdrop.addEventListener('click', closeBriefModal);
  briefJump.addEventListener('click', () => {
    closeBriefModal();
    document.getElementById('systems').scrollIntoView({ behavior: 'smooth' });
  });

  // Global keyboard handler (ESC + Focus Trap)
  window.addEventListener('keydown', (e) => {
    if (drawer.classList.contains('open')) {
      if (e.key === 'Escape') closeDrawer();
      else trapFocus(e, drawerPanel);
    } else if (briefModal.classList.contains('open')) {
      if (e.key === 'Escape') closeBriefModal();
      else trapFocus(e, briefModal.querySelector('.modal-panel'));
    }
  });

  /* ------------------------------------------------------------------------
     10. INTERACTIVE LAB TABS
     ------------------------------------------------------------------------ */
  const labTabs = document.querySelectorAll('.lab-tab');
  const labPanels = document.querySelectorAll('.lab-panel');

  labTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.lab;
      labTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      labPanels.forEach((p) => {
        p.classList.toggle('active', p.dataset.labPanel === target);
      });
    });
  });

  /* ------------------------------------------------------------------------
     11. LAB 01: COMBUSTION & CLINKER SIMULATOR (ILLUSTRATIVE MODEL)
     ------------------------------------------------------------------------ */
  const sliderLoad = document.getElementById('slider-load');
  const sliderAfr = document.getElementById('slider-afr');
  const valLoad = document.getElementById('val-load');
  const valAfr = document.getElementById('val-afr');
  const simTemp = document.getElementById('sim-temp');
  const simRmse = document.getElementById('sim-rmse');
  const simRisk = document.getElementById('sim-risk');
  const simRiskBar = document.getElementById('sim-risk-bar');
  const simStatus = document.getElementById('sim-status-badge');
  const simNote = document.getElementById('sim-status-note');
  const simActual = document.getElementById('sim-actual');
  const simPred = document.getElementById('sim-pred');
  const simAnomRing = document.getElementById('sim-anom-ring');
  const simAnomDot = document.getElementById('sim-anom-dot');
  const simAnomBadge = document.getElementById('sim-anom-badge');
  const simAnomPill = document.getElementById('sim-anom-pill');
  const simAnomLabel = document.getElementById('sim-anom-label');
  const simResidualBars = document.getElementById('sim-residual-bars');
  const presetBtns = document.querySelectorAll('.preset-btn');

  const PRESETS = {
    optimal: { load: 82, afr: 1.18 },
    peak: { load: 96, afr: 1.19 },
    clinker: { load: 92, afr: 1.07 },
    excess: { load: 64, afr: 1.32 },
  };

  function tempToY(tempC) {
    // Maps 465°C..605°C -> SVG y 216..40 (leaves clean headroom above 605°C)
    const clamped = Math.min(605, Math.max(465, tempC));
    return 216 - ((clamped - 465) / 140) * 176;
  }

  function updateSimulator() {
    const load = parseFloat(sliderLoad.value);
    const afr = parseFloat(sliderAfr.value);

    valLoad.textContent = `${load}%`;
    valAfr.textContent = afr.toFixed(2);

    // Illustrative synthetic response surface
    const baseTemp = 486 + (load - 50) * 1.62 - (afr - 1.18) * 115;
    const deviation = Math.min(1.85, Math.max(0.65, 0.72 + Math.abs(afr - 1.18) * 5.2 + Math.max(0, load - 90) * 0.03));

    let risk = Math.round(14 + Math.max(0, load - 74) * 2.1 + Math.max(0, 1.18 - afr) * 380);
    risk = Math.min(96, Math.max(8, risk));

    simTemp.textContent = `${baseTemp.toFixed(1)}°C`;
    simRmse.textContent = `±${deviation.toFixed(1)}°C`;
    simRisk.textContent = `${risk}%`;
    simRiskBar.style.width = `${risk}%`;

    if (risk < 35) {
      simRisk.className = 'metric-val signal';
      simRiskBar.style.backgroundColor = 'var(--signal)';
    } else if (risk < 65) {
      simRisk.className = 'metric-val accent';
      simRiskBar.style.backgroundColor = 'var(--accent)';
    } else {
      simRisk.className = 'metric-val alert';
      simRiskBar.style.backgroundColor = 'var(--alert)';
    }

    const optimal = afr >= 1.14 && afr <= 1.24 && load >= 70 && load <= 92;
    if (risk >= 65) {
      simStatus.textContent = 'HIGH RISK';
      simStatus.className = 'metric-val alert';
      simNote.textContent =
        'Low excess air combined with high boiler load pushes the illustrative model into an elevated clinker-risk zone. Early time-series detection flags the spike before severe buildup.';
    } else if (optimal) {
      simStatus.textContent = 'OPTIMAL';
      simStatus.className = 'metric-val signal';
      simNote.textContent =
        'Operating inside the target excess-air and load window. Synthetic curves illustrate tightly bounded deviation between observed and ML-predicted temperature.';
    } else {
      simStatus.textContent = 'SUB-OPTIMAL';
      simStatus.className = 'metric-val accent';
      simNote.textContent =
        'Away from peak heat-rate envelope (excess air or load shift). Adjusting λ toward 1.14–1.24 moves furnace response back toward the shaded target band.';
    }

    // Build SVG chart paths (24 timesteps)
    const steps = 24;
    const xStart = 48;
    const xSpan = 496;
    const spikeIdx = 16;
    const spikeAmp = risk > 40 ? (risk - 32) * 0.62 : 0;

    let dActual = '';
    let dPred = '';
    let spikeX = 0;
    let spikeY = 0;
    simResidualBars.innerHTML = '';
    const SVG_NS = 'http://www.w3.org/2000/svg';

    for (let i = 0; i <= steps; i++) {
      const x = xStart + (i / steps) * xSpan;
      const wave = Math.sin(i * 0.52 + load * 0.08) * 6.5 + Math.cos(i * 0.28) * 3.5;
      const spike = Math.exp(-Math.pow((i - spikeIdx) / 1.55, 2)) * spikeAmp;
      const tActual = baseTemp + wave + spike;
      const err = Math.sin(i * 1.15 + afr * 9) * deviation * 1.5;
      const tPred = tActual + err;

      const yA = tempToY(tActual);
      const yP = tempToY(tPred);

      dActual += i === 0 ? `M ${x.toFixed(1)} ${yA.toFixed(1)}` : ` L ${x.toFixed(1)} ${yA.toFixed(1)}`;
      dPred += i === 0 ? `M ${x.toFixed(1)} ${yP.toFixed(1)}` : ` L ${x.toFixed(1)} ${yP.toFixed(1)}`;

      if (i === spikeIdx) {
        spikeX = x;
        spikeY = yA;
      }

      // Mini residual bar centered on y=246
      const barH = Math.max(2, Math.abs(err) * 6.2);
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', (x - 3).toFixed(1));
      rect.setAttribute('y', (err >= 0 ? 246 - barH : 246).toFixed(1));
      rect.setAttribute('width', '6');
      rect.setAttribute('height', barH.toFixed(1));
      rect.setAttribute('rx', '1.5');
      rect.setAttribute('fill', Math.abs(err) > 1.8 ? 'var(--accent)' : 'var(--signal)');
      rect.setAttribute('opacity', '0.78');
      simResidualBars.appendChild(rect);
    }

    simActual.setAttribute('d', dActual);
    simPred.setAttribute('d', dPred);

    const showSpike = risk >= 55;
    const badgeW = 128;
    const badgeX = Math.max(54, Math.min(544 - badgeW, spikeX - badgeW - 18));
    const badgeY = Math.max(10, spikeY - 10);
    simAnomRing.setAttribute('cx', spikeX.toFixed(1));
    simAnomRing.setAttribute('cy', spikeY.toFixed(1));
    simAnomDot.setAttribute('cx', spikeX.toFixed(1));
    simAnomDot.setAttribute('cy', spikeY.toFixed(1));
    simAnomPill.setAttribute('x', badgeX.toFixed(1));
    simAnomPill.setAttribute('y', badgeY.toFixed(1));
    simAnomLabel.setAttribute('x', (badgeX + badgeW / 2).toFixed(1));
    simAnomLabel.setAttribute('y', (badgeY + 13.5).toFixed(1));
    simAnomRing.setAttribute('opacity', showSpike ? '1' : '0');
    simAnomDot.setAttribute('opacity', showSpike ? '1' : '0');
    simAnomBadge.setAttribute('opacity', showSpike ? '1' : '0');
  }

  function clearPresetHighlight() {
    presetBtns.forEach((b) => b.classList.remove('active'));
  }

  sliderLoad.addEventListener('input', () => {
    clearPresetHighlight();
    updateSimulator();
  });
  sliderAfr.addEventListener('input', () => {
    clearPresetHighlight();
    updateSimulator();
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cfg = PRESETS[btn.dataset.preset];
      if (!cfg) return;
      sliderLoad.value = String(cfg.load);
      sliderAfr.value = String(cfg.afr);
      presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
      updateSimulator();
    });
  });

  updateSimulator();

  /* ------------------------------------------------------------------------
     12. LAB 02: PIPELINE EXPLORER
     ------------------------------------------------------------------------ */
  const pipeNodes = document.querySelectorAll('.pipe-node');
  const pipeEdges = document.querySelectorAll('.pipe-edge');

  function selectPipeNode(nodeId) {
    const info = PIPELINE_NODES[nodeId];
    if (!info) return;

    const connected = new Set([nodeId]);
    pipeEdges.forEach((edge) => {
      const isHit = edge.dataset.from === nodeId || edge.dataset.to === nodeId;
      edge.classList.toggle('active', isHit);
      edge.classList.toggle('dim', !isHit);
      if (isHit) {
        connected.add(edge.dataset.from);
        connected.add(edge.dataset.to);
      }
    });

    pipeNodes.forEach((node) => {
      const id = node.dataset.node;
      node.classList.toggle('active', id === nodeId);
      node.classList.toggle('connected', id !== nodeId && connected.has(id));
    });

    document.getElementById('pipe-detail-stage').textContent = info.stage;
    const badgeEl = document.getElementById('pipe-detail-badge');
    badgeEl.textContent = info.badge;
    badgeEl.className = `badge ${info.badgeClass}`;
    document.getElementById('pipe-detail-title').textContent = info.title;
    document.getElementById('pipe-detail-desc').textContent = info.desc;
    document.getElementById('pipe-detail-impact').textContent = info.impact;

    const toolsEl = document.getElementById('pipe-detail-tools');
    toolsEl.innerHTML = '';
    info.tools.forEach((t) => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = t;
      toolsEl.appendChild(span);
    });
  }

  pipeNodes.forEach((node) => {
    node.addEventListener('click', () => selectPipeNode(node.dataset.node));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectPipeNode(node.dataset.node);
      }
    });
  });
  selectPipeNode('notebooks');

  /* ------------------------------------------------------------------------
     13. LAB 03: DOCUQUERY RAG WALKTHROUGH
     ------------------------------------------------------------------------ */
  const ragQueryBtns = document.querySelectorAll('.rag-query-btn');
  const ragSteps = document.querySelectorAll('.rag-step');
  const ragChunksEl = document.getElementById('rag-chunks');
  const ragAnswerEl = document.getElementById('rag-answer');
  const ragSourcesEl = document.getElementById('rag-sources');
  const ragReplayBtn = document.getElementById('rag-replay-btn');
  let activeRagKey = 'clinker';
  let ragTimers = [];

  function clearRagTimers() {
    ragTimers.forEach((id) => clearTimeout(id));
    ragTimers = [];
  }

  function renderRagDemo(key, animate) {
    clearRagTimers();
    activeRagKey = key;
    const data = RAG_DEMOS[key];
    if (!data) return;

    ragQueryBtns.forEach((b) => b.classList.toggle('active', b.dataset.rag === key));

    // Render chunks
    ragChunksEl.innerHTML = '';
    const chunkEls = data.chunks.map((c) => {
      const div = document.createElement('div');
      div.className = animate && !prefersReducedMotion ? 'rag-chunk is-hidden' : 'rag-chunk is-matched';
      div.innerHTML = `
        <div class="rag-chunk-top">
          <span>${c.doc}</span>
          <span class="rag-score">cos ${c.score}</span>
        </div>
        <p>${c.text}</p>
      `;
      ragChunksEl.appendChild(div);
      return div;
    });

    ragSourcesEl.innerHTML = '';
    const showSources = () => {
      ragSourcesEl.innerHTML = '';
      data.sources.forEach((src) => {
        const span = document.createElement('span');
        span.className = 'badge badge-signal';
        span.textContent = src;
        ragSourcesEl.appendChild(span);
      });
    };

    const setStepState = (activeUpTo, currentStep) => {
      ragSteps.forEach((st) => {
        const n = Number(st.dataset.step);
        st.classList.toggle('done', n < currentStep || activeUpTo >= 4);
        st.classList.toggle('current', n === currentStep && activeUpTo < 4);
      });
    };

    if (!animate || prefersReducedMotion) {
      setStepState(4, 5);
      ragAnswerEl.textContent = data.answer;
      showSources();
      return;
    }

    ragAnswerEl.textContent = 'Encoding query and retrieving matching chunks…';
    setStepState(1, 1);

    ragTimers.push(
      setTimeout(() => {
        setStepState(2, 2);
        chunkEls.forEach((el, idx) => {
          ragTimers.push(
            setTimeout(() => {
              el.classList.remove('is-hidden');
              el.classList.add('is-matched');
            }, idx * 120)
          );
        });
      }, 240)
    );

    ragTimers.push(
      setTimeout(() => {
        setStepState(3, 3);
        ragAnswerEl.textContent = 'Grounding response in top-3 retrieved passages…';
      }, 760)
    );

    ragTimers.push(
      setTimeout(() => {
        setStepState(4, 5);
        ragAnswerEl.textContent = data.answer;
        showSources();
      }, 1150)
    );
  }

  ragQueryBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderRagDemo(btn.dataset.rag, true));
  });
  ragReplayBtn.addEventListener('click', () => renderRagDemo(activeRagKey, true));
  renderRagDemo('clinker', false);

  /* ------------------------------------------------------------------------
     14. FILTERABLE TECHNICAL STACK MATRIX
     ------------------------------------------------------------------------ */
  const skillsGrid = document.getElementById('skills-grid');
  const skillCount = document.getElementById('skill-count');
  const skillFilterBtns = document.querySelectorAll('.skill-filter');

  function renderSkills(cat) {
    const items = cat === 'all' ? SKILLS : SKILLS.filter((s) => s.cat === cat);
    skillsGrid.innerHTML = '';
    items.forEach((s) => {
      const chip = document.createElement('span');
      chip.className = 'skill-chip';
      const dot = document.createElement('span');
      dot.className = `skill-dot cat-${s.cat}`;
      dot.setAttribute('aria-hidden', 'true');
      const txt = document.createElement('span');
      txt.textContent = s.name;
      chip.appendChild(dot);
      chip.appendChild(txt);
      skillsGrid.appendChild(chip);
    });
    skillCount.textContent = `Showing ${items.length} of ${SKILLS.length} capabilities`;
  }

  skillFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      skillFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderSkills(btn.dataset.cat);
    });
  });
  renderSkills('all');
})();
