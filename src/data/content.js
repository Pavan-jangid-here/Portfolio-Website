/* ==========================================================================
   Single Source of Truth — Strictly Grounded in Pavan Jangid's Resume
   ========================================================================== */

export const PROFILE = {
  name: 'Pavan Jangid',
  shortMark: 'PJ',
  role: 'Data Scientist · Machine Learning Engineer · Applied AI',
  currentRole: 'Data Scientist — Analytics Center of Excellence',
  currentCompany: 'Adani Power Ltd.',
  location: 'Ahmedabad, Gujarat, India',
  coords: '23.0225° N, 72.5714° E',
  email: 'Pavan5.jan@gmail.com',
  phone: '+91-9106940780',
  githubUrl: 'https://github.com/Pavan-jangid-here',
  linkedinUrl: 'https://linkedin.com/in/pavan-jangid-big-data-analyst',
  resumeUrl: './assets/Pavan_Jangid_Resume.pdf',
  portraitUrl: './assets/pavan-portrait.jpg',
  summary:
    'Data Scientist with 4+ years of professional experience across power generation, industrial operations, analytics, and AI application development. Builds and deploys machine learning solutions and data applications using Python, SQL, Azure Databricks, and Delta Lake.',
  kpis: [
    { value: '4+ yrs', label: 'Power, industrial ops & applied AI', tone: 'ink' },
    { value: 'R² > 0.90', label: 'RMSE < 2°C temp-prediction ML', tone: 'signal' },
    { value: '~20 users', label: 'Avg. stakeholders on ops platform', tone: 'accent' },
    { value: 'DP-3011', label: 'Microsoft Azure Databricks cert', tone: 'ink' },
  ],
};

export const ACTS = [
  { id: 'act-1', code: '01', label: 'IGNITION', short: 'HERO', title: 'Thermal to Neural' },
  { id: 'act-2', code: '02', label: 'DISASSEMBLY', short: 'MECH', title: 'Steel to Code' },
  { id: 'act-3', code: '03', label: 'LAKEHOUSE', short: 'DATA', title: 'Power Pipelines' },
  { id: 'act-4', code: '04', label: 'THERMAL FIELD', short: 'ML', title: 'Operational ML' },
  { id: 'act-5', code: '05', label: 'NEURAL GALAXY', short: 'RAG', title: 'Applied AI' },
  { id: 'act-6', code: '06', label: 'COMMAND', short: 'EXEC', title: 'Systems & Contact' },
];

export const EXPERIENCE = [
  {
    id: 'adani-ds',
    role: 'Data Scientist — Analytics Center of Excellence',
    company: 'Adani Power Ltd.',
    period: 'Jun 2025 – Present',
    badge: 'Current',
    badgeTone: 'signal',
    compact:
      'Operational ML (R² > 0.90, RMSE < 2°C), Azure Databricks & Delta Lake workflows, MLflow experiment tracking, GitLab CI/CD deployment, and a centralized IEX/MERIT/NPP reporting platform supporting ~20 stakeholders.',
    groups: [
      {
        label: 'Industrial ML & Reliability',
        bullets: [
          'Develop ML solutions for power-plant performance, equipment reliability, predictive maintenance, and operational optimization using plant data.',
          'Built and evaluated temperature-prediction models achieving R² above 0.90 and RMSE below 2°C on the relevant prediction use case.',
          'Use MLflow for ML experiment tracking and model registration to maintain experiment and model records.',
          'Collaborate with engineering and operations stakeholders to translate plant challenges into analytical use cases, define KPIs, and communicate model outputs.',
        ],
      },
      {
        label: 'Databricks, CI/CD & Platforms',
        bullets: [
          'Develop Azure Databricks data workflows using notebooks and Delta Lake for data ingestion, processing, and analytics.',
          'Configure Databricks Jobs and Workflows to automate recurring data ingestion and processing for repeatable data and ML workloads.',
          'Implement GitLab CI/CD to deploy Databricks applications and automated ingestion jobs, streamlining application and workflow delivery.',
          'Consolidated operational reports and data from IEX, MERIT India, NPP, and other platforms into a centralized reporting platform serving an average of approximately 20 users.',
        ],
      },
    ],
    tags: ['Azure Databricks', 'Delta Lake', 'MLflow', 'GitLab CI/CD', 'Databricks Apps', 'Predictive Maintenance', 'Python', 'SQL'],
  },
  {
    id: 'adani-intern',
    role: 'Data Science Intern — Tech Platform',
    company: 'Adani Skills & Education',
    period: 'Jan 2025 – May 2025',
    badge: '',
    badgeTone: '',
    compact:
      'Data-cleaning & validation pipelines, candidate & placement EDA, WhatsApp chatbot automation, and interactive talent supply/demand dashboards.',
    groups: [
      {
        label: 'Analytics & Automation',
        bullets: [
          'Developed data-cleaning and validation workflows to improve the quality and consistency of datasets used for analytics and reporting.',
          'Performed exploratory data analysis on candidate and placement data to identify trends and generate insights for business stakeholders.',
          'Developed WhatsApp chatbot solutions to automate candidate queries and outreach.',
          'Built interactive dashboards to provide visibility into talent supply, demand, and placement metrics.',
        ],
      },
    ],
    tags: ['Python', 'EDA', 'WhatsApp APIs', 'Data Validation', 'Dashboards'],
  },
  {
    id: 'river-edge',
    role: 'Data Analyst',
    company: 'River Edge Analytics Pvt. Ltd.',
    period: 'Apr 2024 – Jul 2024',
    badge: '',
    badgeTone: '',
    compact:
      'Reusable Python utilities, Node.js backend integrations, OCR + LLM prompt engineering document-intelligence pipelines, and Excel macro automation.',
    groups: [
      {
        label: 'Engineering & Document Intelligence',
        bullets: [
          'Developed Python scripts and reusable utilities for analytics, data processing, and workflow automation.',
          'Worked with Node.js to support backend and integration requirements for data and analytics products.',
          'Integrated OCR capabilities into document-processing workflows and contributed to LLM prompt engineering for document-intelligence use cases.',
          'Automated recurring reporting and data-processing tasks using Python and Excel macros.',
        ],
      },
    ],
    tags: ['Python', 'Node.js', 'OCR Tools', 'Prompt Engineering', 'Excel Macros'],
  },
  {
    id: 'adani-mech',
    role: 'Assistant Manager — Mechanical Maintenance',
    company: 'Adani Power Ltd.',
    period: 'Jan 2021 – Jun 2023',
    badge: 'Origin Chapter',
    badgeTone: 'accent',
    compact:
      'SAP PM work-order labeling with technicians, Python/NLP logistic-regression triage classifier, equipment failure analysis, and mechanical-to-data translation.',
    groups: [
      {
        label: 'Plant Floor to NLP Triage',
        bullets: [
          'Analyzed historical SAP PM work orders and collaborated with maintenance technicians to label records for maintenance-task classification.',
          'Developed a logistic-regression classifier and Python/NLP workflow to categorize text-based maintenance work orders and streamline task triage.',
          'Analyzed equipment failure patterns and maintenance history using Python to identify recurring issues and support preventive-maintenance planning.',
          'Applied data analysis and automation to maintenance processes, connecting mechanical-domain knowledge with data-driven decision-making.',
        ],
      },
    ],
    tags: ['SAP PM', 'Python / NLP', 'Logistic Regression', 'Failure Analysis', 'Thermal Operations'],
  },
];

export const PROJECTS = [
  {
    id: 'combustion',
    index: 'SYSTEM 01',
    category: 'Industrial Machine Learning',
    tone: 'accent',
    title: 'Combustion Optimization',
    subtitle: 'Boiler operating parameter modeling & heat-rate targeting',
    summary:
      'ML models using boiler operating parameters and plant data to support combustion analysis and optimization against temperature targets tied to heat-rate and fuel cost.',
    problem:
      'Thermal power plant boilers lose efficiency and burn excess fuel when operating conditions drift away from optimal temperature envelopes across varying loads.',
    flow: ['Boiler Data', 'Feature Eng.', 'ML Models', 'MLflow', 'Heat-Rate KPIs'],
    steps: [
      'Structured historical boiler operating parameters and thermal plant operational data.',
      'Applied exploratory data analysis and domain-specific feature engineering to represent load and air-fuel regimes.',
      'Developed and evaluated ML models against operational temperature targets and indicators relevant to heat-rate and fuel-cost optimization.',
      'Tracked experiments and registered models via MLflow for repeatable engineering governance.',
    ],
    impact:
      'Supported data-driven combustion optimization in thermal power operations. Operational temperature-prediction use cases at Adani Power achieved R² > 0.90 and RMSE < 2°C.',
    note: 'Exact R² > 0.90 / RMSE < 2°C benchmark is reported on the resume under Adani Power temperature-prediction use cases.',
    stack: ['Python', 'scikit-learn', 'EDA', 'Feature Engineering', 'MLflow', 'Model Evaluation'],
  },
  {
    id: 'reporting',
    index: 'SYSTEM 02',
    category: 'Data Integration & Automation',
    tone: 'cobalt',
    title: 'Centralized Power-Operations Reporting Platform',
    subtitle: 'Automated consolidation of IEX, MERIT India & NPP feeds',
    summary:
      'Unified operational reports from IEX, MERIT India, and NPP into a single automated platform eliminating manual portal downloads for ~20 stakeholders on average.',
    problem:
      'Stakeholders had to log into multiple separate external portals (IEX, MERIT India, NPP) to download recurring reports and manually compile consolidated operational views.',
    flow: ['IEX / MERIT / NPP', 'Databricks ETL', 'Delta Lake', 'Jobs + CI/CD', '~20 Users'],
    steps: [
      'Built Azure Databricks ingestion notebooks to standardize recurring operational reports across external portals.',
      'Stored curated, validated outputs inside Delta Lake tables for consistent downstream consumption.',
      'Configured Databricks Jobs & Workflows for automated, repeatable recurring ingestion and processing.',
      'Deployed Databricks applications and automated ingestion jobs through GitLab CI/CD.',
    ],
    impact:
      'Eliminated manual multi-portal downloads and repetitive report compilation; actively supports approximately 20 stakeholders on average.',
    note: 'Source: Resume — Analytics Center of Excellence (Adani Power Ltd.) & Selected Projects.',
    stack: ['Azure Databricks', 'Delta Lake', 'Databricks Jobs', 'Databricks Apps', 'GitLab CI/CD', 'Python', 'SQL'],
  },
  {
    id: 'docuquery',
    index: 'SYSTEM 03',
    category: 'GenAI, RAG & Document QA',
    tone: 'signal',
    title: 'DocuQuery AI Lite',
    subtitle: 'Streamlit & Llama 2 semantic PDF question-answering',
    summary:
      'Retrieval-augmented document question-answering app using Streamlit and Llama 2 for semantic search and grounded retrieval across uploaded PDFs.',
    problem:
      'Searching dense, multi-page technical PDFs manually is slow and error-prone when keyword matching misses domain phrasing and context.',
    flow: ['PDF Upload', 'Chunking', 'Semantic Search', 'Llama 2 RAG', 'Streamlit QA'],
    steps: [
      'Created an interactive Streamlit interface for uploading PDF documents and submitting natural-language questions.',
      'Implemented semantic search and retrieval across document chunks to extract relevant context passages.',
      'Connected retrieved context to Llama 2 within a retrieval-augmented question-answering (RAG) workflow.',
      'Delivered grounded answers tied directly to uploaded document content.',
    ],
    impact:
      'Enabled fast semantic search and grounded Q&A over uploaded PDF documents without manual skimming.',
    note: 'Resume lists Streamlit & Llama 2 for DocuQuery AI Lite; LangChain & LangGraph appear under broader GenAI skills.',
    stack: ['Streamlit', 'Llama 2', 'RAG', 'Semantic Search', 'NLP', 'Document QA', 'Python'],
  },
  {
    id: 'clinker',
    index: 'SYSTEM 04',
    category: 'Deep Learning & Time Series',
    tone: 'alert',
    title: 'Clinker Prediction',
    subtitle: 'Advance equipment-risk warning using temporal deep learning',
    summary:
      'Deep-learning time-series models predicting catalytic clinker formation to give plant engineers advance indication of potential equipment risk.',
    problem:
      'Catalytic clinker formation accumulates progressively inside thermal equipment and creates major reliability risk when detected too late.',
    flow: ['Plant Telemetry', 'Windowing', 'DL Time-Series', 'Risk Signal', 'Ops Action'],
    steps: [
      'Organized sequential plant sensor telemetry into temporal modeling windows for deep-learning training.',
      'Implemented deep-learning time-series models (TensorFlow/Keras) to learn precursors to catalytic clinker formation.',
      'Generated advance risk indications to help engineering teams act proactively before critical buildup.',
    ],
    impact:
      'Provided early warning of potential equipment risk, supporting preventive maintenance and higher plant reliability.',
    note: 'Source: Resume — Selected Projects (Clinker Prediction).',
    stack: ['TensorFlow / Keras', 'Time-Series Forecasting', 'Anomaly Detection', 'Python', 'pandas', 'NumPy'],
  },
];

export const SKILLS = [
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
  { name: 'RAG', cat: 'genai' },
  { name: 'Document Question Answering', cat: 'genai' },
  { name: 'Prompt Engineering', cat: 'genai' },
  // DevOps & Apps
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

export const SKILL_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'programming', label: 'Programming' },
  { id: 'cloud', label: 'Cloud & Data' },
  { id: 'ml', label: 'ML & MLflow' },
  { id: 'genai', label: 'GenAI & RAG' },
  { id: 'devops', label: 'DevOps & Apps' },
  { id: 'bi', label: 'BI & Enterprise' },
];

export const EDUCATION = [
  {
    degree: 'PGDM — Big Data Analytics',
    school: 'Adani Institute of Digital Technology Management',
    period: 'Jul 2023 – Jun 2025',
    score: 'CGPA 3.54 / 4.33 (81.6%)',
    tone: 'signal',
  },
  {
    degree: 'B.E. — Mechanical Engineering',
    school: 'Dr. S. & S. S. Ghandhy Government Engineering College, Surat',
    period: 'Jul 2017 – Jun 2020',
    score: 'CGPA 8.52 / 10 (80.2%)',
    tone: 'accent',
  },
];

export const CERTIFICATIONS = [
  { code: 'MS', name: 'Azure Databricks (DP-3011)', issuer: 'Microsoft', featured: true },
  { code: 'AA', name: 'Essentials Automation', issuer: 'Automation Anywhere', featured: false },
  { code: 'ED', name: 'Exploratory Data Analysis', issuer: 'Coursera', featured: false },
  { code: 'PY', name: 'Get Started with Python', issuer: 'Coursera', featured: false },
  { code: 'SQ', name: 'Introduction to SQL', issuer: 'Simplilearn', featured: false },
];

/* Real corpus chunks used by the client-side TF-IDF cosine-similarity engine
   and linked directly to 3D semantic clusters in Act V (Vector Galaxy) */
export const RAG_CORPUS = [
  {
    id: 'c-clinker',
    doc: 'projects/clinker_prediction.md',
    cluster: 0, // Thermal ML & Reliability (amber/copper)
    title: 'Clinker Prediction (Deep Learning & Time Series)',
    text: 'Implemented deep-learning time-series models using TensorFlow and Keras to predict catalytic clinker formation and provide advance indication of potential boiler equipment risk before severe reliability degradation.',
    tags: ['clinker', 'deep learning', 'time series', 'tensorflow', 'keras', 'equipment risk', 'anomaly'],
  },
  {
    id: 'c-temp-ml',
    doc: 'experience/adani_coe_ml.md',
    cluster: 0,
    title: 'Temperature Prediction & Combustion Optimization',
    text: 'Built and evaluated operational temperature-prediction ML models at Adani Power achieving R² above 0.90 and RMSE below 2°C. Developed combustion optimization models using boiler operating parameters tied to heat-rate and fuel-cost KPIs.',
    tags: ['temperature', 'combustion', 'boiler', 'heat rate', 'fuel cost', 'r2', 'rmse', 'mlflow', 'scikit-learn'],
  },
  {
    id: 'c-reporting',
    doc: 'projects/power_reporting_platform.md',
    cluster: 1, // Lakehouse & Pipelines (cobalt/emerald)
    title: 'Centralized Power-Operations Reporting Platform',
    text: 'Consolidated operational reports and data from external platforms IEX, MERIT India, and NPP into one centralized reporting platform, eliminating manual portal downloads and supporting approximately 20 stakeholders on average.',
    tags: ['iex', 'merit india', 'npp', 'reporting', 'platform', '20 users', 'stakeholders', 'consolidation'],
  },
  {
    id: 'c-databricks',
    doc: 'experience/adani_coe_data.md',
    cluster: 1,
    title: 'Azure Databricks, Delta Lake & GitLab CI/CD',
    text: 'Develop Azure Databricks notebooks and Delta Lake workflows for automated ingestion, processing, and analytics. Configure Databricks Jobs and Workflows for recurring execution and GitLab CI/CD to deploy Databricks Apps and automated data jobs.',
    tags: ['databricks', 'azure', 'delta lake', 'jobs', 'workflows', 'gitlab', 'ci/cd', 'pipeline', 'etl', 'dp-3011'],
  },
  {
    id: 'c-sappm',
    doc: 'experience/mechanical_maintenance.md',
    cluster: 2, // NLP, Maintenance & GenAI (emerald/violet)
    title: 'SAP PM Work-Order NLP Triage (2021–2023)',
    text: 'As Assistant Manager of Mechanical Maintenance at Adani Power, analyzed historical SAP PM work orders with technicians to label records and built a Python/NLP logistic-regression classifier to categorize text-based maintenance work orders and streamline task triage.',
    tags: ['sap pm', 'maintenance', 'work order', 'nlp', 'logistic regression', 'triage', 'mechanical', 'failure'],
  },
  {
    id: 'c-rag',
    doc: 'projects/docuquery_ai_lite.md',
    cluster: 2,
    title: 'DocuQuery AI Lite & Generative AI Stack',
    text: 'Built DocuQuery AI Lite using Streamlit and Llama 2 for semantic search and retrieval-augmented question answering across uploaded PDF documents. Broader GenAI experience includes LLM applications, LangChain, LangGraph, RAG, and prompt engineering.',
    tags: ['rag', 'llama 2', 'streamlit', 'langchain', 'langgraph', 'llm', 'pdf', 'document qa', 'docuquery'],
  },
  {
    id: 'c-intern',
    doc: 'experience/adani_skills_intern.md',
    cluster: 2,
    title: 'WhatsApp Chatbot & Placement Analytics',
    text: 'During the Adani Skills & Education internship (Jan–May 2025), built data-cleaning and validation workflows, performed EDA on candidate and placement trends, developed WhatsApp API chatbot solutions for outreach, and built interactive talent dashboards.',
    tags: ['whatsapp', 'chatbot', 'intern', 'skills', 'placement', 'eda', 'validation', 'dashboard'],
  },
  {
    id: 'c-river',
    doc: 'experience/river_edge.md',
    cluster: 1,
    title: 'River Edge Analytics (OCR & Automation)',
    text: 'At River Edge Analytics (Apr–Jul 2024), built reusable Python scripts and utilities, supported backend integrations in Node.js, integrated OCR into document-processing workflows with LLM prompt engineering, and automated reporting using Python and Excel macros.',
    tags: ['ocr', 'node.js', 'excel', 'macros', 'river edge', 'automation', 'prompt engineering'],
  },
  {
    id: 'c-edu',
    doc: 'profile/education_certs.md',
    cluster: 0,
    title: 'Education & Certifications',
    text: 'Holds a PGDM in Big Data Analytics from Adani Institute of Digital Technology Management (CGPA 3.54/4.33, 81.6%) and a B.E. in Mechanical Engineering from Dr. S. & S. S. Ghandhy GEC Surat (CGPA 8.52/10, 80.2%). Certified in Microsoft Azure Databricks (DP-3011).',
    tags: ['education', 'pgdm', 'degree', 'cgpa', 'mechanical', 'surat', 'certification', 'dp-3011', 'coursera', 'sql'],
  },
];

export const RAG_PRESETS = [
  { label: 'Clinker Warning', query: 'How do you predict catalytic clinker formation risk?' },
  { label: 'Databricks Pipeline', query: 'How are IEX, MERIT India, and NPP consolidated with CI/CD?' },
  { label: 'SAP PM NLP Triage', query: 'How were text-based SAP PM maintenance orders triaged?' },
  { label: 'RAG & GenAI Stack', query: 'Tell me about DocuQuery AI Lite, Llama 2, and LangGraph.' },
];
