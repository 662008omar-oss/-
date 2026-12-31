export type FxMode = 'ultra' | 'lite';

export interface SectionRegistryItem {
  id: string;
  index: string;
  name: string;
}

export interface VaultSlab {
  id: 'frontend' | 'backend' | 'architecture' | 'combat';
  index: string;
  label: string;
  arabicAccent: string;
  headline: string;
  description: string;
  tags: string[];
  microType: 'code' | 'terminal' | 'metrics' | 'rounds';
  lines: string[];
}

export interface ProjectDeckItem {
  id: string;
  index: string;
  title: string;
  arabicAccent: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  challenge: string;
  solution: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  variant: 'shader' | 'combat' | 'lms';
}

export const profile = {
  initials: 'OMH',
  nameLine1: 'ENG. OMAR',
  nameLine2: 'MOHAMED HEGAZY',
  nameFull: 'Eng. Omar Mohamed Hegazy',
  nameAr: 'المهندس عمر محمد حجازي',
  footerWordmark: 'OMAR HEGAZY',
  role: 'Software Engineer · Sanda & Kickboxing Athlete',
  roleAr: 'مهندس برمجيات ولاعب ساندا وكيك بوكس',
  manifesto: 'Precision forged in code. Composure forged in combat.',
  bio:
    'I architect ultra-fast web experiences, custom GLSL visual systems, and full-stack software — carrying the timing, discipline, and sharpness of Sanda & Kickboxing into every build.',
  location: 'Cairo, Egypt',
  phoneDisplay: '01030316392',
  phoneWhatsapp: '201030316392',
  email: 'o58361907@gmail.com',
  images: {
    main: '/images/portrait-main.jpg',
    cyber: '/images/portrait-cyber.jpg',
  },
  theme: {
    voidBg: '#030102',
    surfaceGlass: 'rgba(14, 3, 5, 0.72)',
    borderCrimson: 'rgba(255, 42, 60, 0.22)',
    neonCrimson: '#FF1E38',
    primaryRed: '#EF4444',
    bloodGlow: '#7F1D1D',
    bloodDeep: '#3B070C',
    textPrimary: '#F9FAFB',
    textMuted: '#A1A1AA',
  },
  fxPresets: {
    ultra: {
      label: 'ULTRA',
      dprCap: 2,
      terrainDetail: 64,
      embers: 12,
      scanlines: true,
    },
    lite: {
      label: 'LITE',
      dprCap: 1.25,
      terrainDetail: 36,
      embers: 0,
      scanlines: false,
    },
  },
};

export const sectionsRegistry: SectionRegistryItem[] = [
  { id: 'hero', index: '01', name: 'HERO' },
  { id: 'about', index: '02', name: 'IDENTITY' },
  { id: 'vault', index: '03', name: 'SKILL VAULT' },
  { id: 'work-portal', index: '04', name: 'PORTAL' },
  { id: 'work-deck', index: '05', name: 'WORK DECK' },
  { id: 'telemetry', index: '06', name: 'TELEMETRY' },
  { id: 'builder', index: '07', name: 'BRIEF BUILDER' },
  { id: 'footer', index: '08', name: 'SIGN-OFF' },
];

export const vaultSlabs: VaultSlab[] = [
  {
    id: 'frontend',
    index: '01',
    label: 'FRONT END',
    arabicAccent: 'واجهات تفاعلية عالية الدقة',
    headline: 'GLSL Shaders, React Architecture & 60fps Motion',
    description:
      'High-craft UI systems pairing responsive layouts, crisp grotesk typography, WebGL shader passes, and smooth scroll choreography.',
    tags: ['React 19', 'TypeScript', 'Three.js / GLSL', 'GSAP + Lenis'],
    microType: 'code',
    lines: [
      'vec2 uv = vUv + liquidWave * uHover * 0.045;',
      'vec4 base = texture2D(uMain, uv);',
      'vec4 cyber = texture2D(uCyber, uv + chromaShift);',
      'gl_FragColor = mix(base, cyber, maskEdge);',
    ],
  },
  {
    id: 'backend',
    index: '02',
    label: 'BACK END',
    arabicAccent: 'خوادم ومنطق برمجي منظم',
    headline: 'Resilient APIs, Validation & Server Logic',
    description:
      'Structured Express/Node and Python services built with clean domain boundaries, predictable contracts, and zero-trust input checks.',
    tags: ['Node.js', 'Express', 'Python', 'REST APIs'],
    microType: 'terminal',
    lines: [
      '$ POST /api/inquiry 201  (18ms)',
      '  schema.validate(payload) -> OK',
      '  sanitize.escape(fields)  -> OK',
      '  dispatch.whatsapp.url()  -> READY',
    ],
  },
  {
    id: 'architecture',
    index: '03',
    label: 'ARCHITECTURE & DEPLOY',
    arabicAccent: 'هيكلة ونشر سحابي سريع',
    headline: 'Database Schemas, Performance Budgets & CI/CD',
    description:
      'Relational and cloud persistence backed by tight bundle optimization, asset pipelines, and deterministic production deployments.',
    tags: ['PostgreSQL', 'Firebase', 'GitHub', 'Vercel'],
    microType: 'metrics',
    lines: ['FPS TARGET · 60', 'BUILD · PASS', 'BUNDLE · OPTIMIZED', 'DEPLOY · EDGE'],
  },
  {
    id: 'combat',
    index: '04',
    label: 'COMBAT DISCIPLINE',
    arabicAccent: 'انضباط الساندا والكيك بوكس',
    headline: 'Sanda & Kickboxing Athlete Mindset',
    description:
      'Daily sparring discipline translates directly into shipping software: calm execution under tight deadlines, relentless repetition, and zero wasted motion.',
    tags: ['Sanda', 'Kickboxing', 'Timing', 'Endurance'],
    microType: 'rounds',
    lines: ['RD 01 · PRECISION', 'RD 02 · TEMPO', 'RD 03 · ADAPT', 'RD 04 · FINISH'],
  },
];

export const projectDeck: ProjectDeckItem[] = [
  {
    id: 'shader-portfolio',
    index: '01',
    title: 'OMH Liquid Shader Rig',
    arabicAccent: 'بورتفوليو تفاعلي بشيدرز GLSL',
    category: 'Creative WebGL',
    year: '2026',
    role: 'Shader & Motion Direction',
    summary:
      'Real-time GLSL dual-portrait displacement experience featuring shockwave impacts, laser scan chromatic aberration, and living topographic terrain.',
    challenge:
      'Deliver an unforgettable Awwwards-grade WebGL transition that remains fluid on mobile touch devices without mouse hover.',
    solution:
      'Combined pointer/touch velocity vectors, scroll-linked masks, instanced geometry, and a live FX: ULTRA / LITE performance switch.',
    metrics: [
      { label: 'FRAME TARGET', value: '60 FPS' },
      { label: 'SHADER PASS', value: 'GLSL' },
    ],
    stack: ['Three.js', 'GLSL', 'GSAP', 'Framer Motion'],
    variant: 'shader',
  },
  {
    id: 'combat-engine',
    index: '02',
    title: 'Sanda Round Telemetry OS',
    arabicAccent: 'منصة تدريب الساندا والكيك بوكس',
    category: 'Interactive Web App',
    year: '2026',
    role: 'Full-Stack Engineering',
    summary:
      'High-contrast ring-side training planner tracking sparring intervals, strike volume cadence, and weekly conditioning progression.',
    challenge:
      'Athletes needed zero-squint dark visibility across rapid 3-minute rounds without losing state between gym sessions.',
    solution:
      'Engineered bold tabular readouts, animated cadence visualizers, and touch-first controls wrapped in obsidian surfaces.',
    metrics: [
      { label: 'ROUND LATENCY', value: '< 16ms' },
      { label: 'LEGIBILITY', value: 'AAA' },
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Tailwind'],
    variant: 'combat',
  },
  {
    id: 'cohort-hub',
    index: '03',
    title: 'Cohort Engineering Workspace',
    arabicAccent: 'منصة متابعة تعليمية متكاملة',
    category: 'Product Platform',
    year: '2025',
    role: 'Frontend Systems Lead',
    summary:
      'Structured learning platform uniting module timelines, code drills, and completion tracking with instant keyboard-driven navigation.',
    challenge:
      'Sprawling course lists reduced student completion across mobile viewports.',
    solution:
      'Distilled workflows into crisp 3-tier progress panels with clear visual rhythm and zero-latency filtering.',
    metrics: [
      { label: 'NAV DEPTH', value: '3 LAYERS' },
      { label: 'MOBILE SCORE', value: '98 / 100' },
    ],
    stack: ['React', 'TypeScript', 'PostgreSQL', 'REST API'],
    variant: 'lms',
  },
];

export const telemetryEducation = {
  degree: 'Software Engineering & Interactive Systems',
  track: 'Academic Track · Self-Directed Production Shipping',
  period: '2023 — 2027',
  gauges: [
    { label: 'FRONT END & WEBGL', percent: 94 },
    { label: 'BACK END & APIS', percent: 84 },
    { label: 'SYSTEM DEPLOY', percent: 82 },
    { label: 'COMBAT DISCIPLINE', percent: 96 },
  ],
  timelineNodes: [
    {
      year: '2023',
      title: 'Core Algorithms & Web Foundations',
      detail: 'Data structures, semantic markup, and disciplined problem solving.',
    },
    {
      year: '2024',
      title: 'Full-Stack React, TypeScript & APIs',
      detail: 'Building responsive RTL/LTR web apps with Node.js and Python services.',
    },
    {
      year: '2025',
      title: 'Motion Choreography & Combat Conditioning',
      detail: 'Framer Motion, GSAP ScrollTrigger, Sanda & Kickboxing athletic cadence.',
    },
    {
      year: '2026',
      title: 'Custom GLSL Shaders & Production Systems',
      detail: 'Three.js instanced WebGL experiences shipping fast on desktop and mobile.',
    },
  ],
};

export const madLibsOptions = {
  types: ['web app', 'portfolio', 'landing page'],
  styles: ['high motion', 'clean speed'],
  timelines: ['1 week', '2 weeks', '1 month'],
};
