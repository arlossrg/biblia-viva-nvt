/* === BÍBLIA VIVA · NVT — LEITURA, ÁUDIO SINCRONIZADO E ESTUDO BÍBLICO === */
/* Arquitetura Editorial inspirada no Bible.com + Design Anti-Slop + Liquid Glass */
(function () {
  const META = window.BIBLIA_META;
  const DAYS = window.BIBLIA_DAYS;
  const NVT = window.BIBLIA_NVT;
  const DEV_EXTRA = window.BIBLIA_DEV_EXTRA || { days: {}, pausas_era: {}, sources: [] };
  const BECAP = window.BIBLIA_BECAP || { notes: {}, profiles: [], obreiro: [], books: {} };

  const DEFAULT_STATE = {
    completedDays: {},
    completedQuickDays: {},
    completedPassages: {},
    lastDay: 1,
    lastMode: "day",        // "day" | "chapter"
    readDepth: "full",      // "full" | "5min"
    lastChapter: null,      // { b: "Gênesis", c: 1 }
    scrollByDay: {},
    scrollPctByDay: {},
    highlights: {},         // { "Gênesis|1|1": "crimson" | "gold" | "slate" | "green" }
    favorites: {},
    notes: {},              // { "1": "minha anotação..." }
    theme: "light",         // "light" | "dark" | "sepia"
    fontSize: 18,
    audioRate: 1.0,
    audioVoice: "",
    planEra: 0,
    planFilter: "all",
    studySub: "books",
    searchSub: "search",
    notifications: {
      enabled: true,
      quietEnabled: true,
      quietStart: "22:30",
      quietEnd: "07:00",
      nightEnabled: true,
      nightTime: "21:30",
      weeklyEnabled: true,
      weeklyTime: "18:00",
      lastReadAt: 0,
      rotationSeed: 1,
    },
  };

  /* === MINIMALIST STROKE SVG ICONS (ZERO UI EMOJIS) === */
  const I = {
    brand: '<svg viewBox="0 0 64 64" fill="none"><rect x="13" y="9" width="38" height="44" rx="7" stroke="currentColor" stroke-width="3.6"/><path d="M23 9.5v43" stroke="currentColor" stroke-width="3"/><path d="M36 22v14M31 27h10" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M39 51v9l4.5-3.2L48 60v-9" fill="#E8B866"/></svg>',
    flame: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.5 4-3 6.5-3 10.2A5 5 0 0 0 14 17a4.5 4.5 0 0 0 4.5-4.5c0-2.8-1.5-5-3-6.5 0 2-1 3-2 3.5C13.5 6.5 13 3.5 12 2Z"/></svg>',
    bookmark: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/></svg>',
    bookmarkFill: '<svg class="ico-sm" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/></svg>',
    pen: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    play: '<svg class="ico-sm" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5.5v13l11-6.5-11-6.5Z"/></svg>',
    pauseSolid: '<svg class="ico-sm" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
    skipPrev: '<svg class="ico-sm" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="6" width="2.4" height="12" rx="1"/><path d="M19 6.2v11.6L9.5 12 19 6.2Z"/></svg>',
    skipNext: '<svg class="ico-sm" viewBox="0 0 24 24" fill="currentColor"><rect x="16.6" y="6" width="2.4" height="12" rx="1"/><path d="M5 6.2v11.6L14.5 12 5 6.2Z"/></svg>',
    close: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    volume: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.8a9 9 0 0 1 0 12.4"/></svg>',
    headphones: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13a8 8 0 0 1 16 0"/><path d="M4 13v5a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1H4Zm16 0v5a2 2 0 0 1-2 2h-1a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3Z"/></svg>',
    sliders: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="17" r="2.2" fill="currentColor"/></svg>',
    arrowRight: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    chevRight: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    chevLeft: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
    chevDown: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    check: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7"/></svg>',
    clock: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    book: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a3 3 0 0 1 3 3v14.5a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 16V5.5Z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13a3 3 0 0 0-3 3v14.5a2 2 0 0 1 2-2h7.5A2.5 2.5 0 0 0 22 16V5.5Z"/></svg>',
    moon: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z"/></svg>',
    sun: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    sepia: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M8 7h8M8 11h6"/></svg>',
    calendar: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',
    layers: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
    table: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M15 10v10"/></svg>',
    compass: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 6-5.5 2 2.5-6L16 8Z"/></svg>',
    archive: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 13h4"/></svg>',
    share: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>',
    copy: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    pause: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/></svg>',
    mind: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 1.5"/></svg>',
    heart: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-8.8-8.3A5.2 5.2 0 0 1 12 6.2a5.2 5.2 0 0 1 8.8 5.5C19 15.6 12 20 12 20Z"/></svg>',
    hands: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    feather: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 3.8a5.5 5.5 0 0 0-7.8 0L5 11.2V19h7.8l7.4-7.4a5.5 5.5 0 0 0 0-7.8Z"/><path d="M16 8 4 20"/></svg>',
    user: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    briefcase: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></svg>',
    note: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6"/><path d="M8 13h8M8 17h5"/></svg>',
    image: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-6.5 6.5L7 15l-4 4"/></svg>',
    download: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 19h14"/></svg>',
    upload: '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M5 19h14"/></svg>',
    bell: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8.5 3 8.5H3s3-1.5 3-8.5"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  };

  /* === ABREVIACOES PARA LINKS CLICAVEIS NAS NOTAS === */
  const ABBR_MAP = {
    gn: "Gênesis", êx: "Êxodo", ex: "Êxodo", lv: "Levítico", nm: "Números", dt: "Deuteronômio",
    js: "Josué", jz: "Juízes", rt: "Rute", "1sm": "1Samuel", "2sm": "2Samuel",
    "1rs": "1Reis", "2rs": "2Reis", "1cr": "1Crônicas", "2cr": "2Crônicas",
    ed: "Esdras", ne: "Neemias", et: "Ester", jó: "Jó", sl: "Salmos", pv: "Provérbios",
    ec: "Eclesiastes", ct: "Cântico dos Cânticos", is: "Isaías", jr: "Jeremias", lm: "Lamentações",
    ez: "Ezequiel", dn: "Daniel", os: "Oseias", jl: "Joel", am: "Amós", ob: "Obadias",
    jn: "Jonas", mq: "Miqueias", na: "Naum", hc: "Habacuque", sf: "Sofonias", ag: "Ageu",
    zc: "Zacarias", ml: "Malaquias", mt: "Mateus", mc: "Marcos", lc: "Lucas", jo: "João",
    at: "Atos", rm: "Romanos", "1co": "1Coríntios", "2co": "2Coríntios", gl: "Gálatas",
    ef: "Efésios", fp: "Filipenses", cl: "Colossenses", "1ts": "1Tessalonicenses",
    "2ts": "2Tessalonicenses", "1tm": "1Timóteo", "2tm": "2Timóteo", tt: "Tito",
    fm: "Filemom", hb: "Hebreus", tg: "Tiago", "1pe": "1Pedro", "2pe": "2Pedro",
    "1jo": "1João", "2jo": "2João", "3jo": "3João", jd: "Judas", ap: "Apocalipse",
  };

  let state = Object.assign({}, DEFAULT_STATE);
  let activeTab = "home";
  let navStack = [];
  let selectedVerse = null;
  let saveTimer = null;
  let lastQuery = "";
  let profileQuery = "";

  /* === DUAL AUDIO ENGINE STATE (NATIVE ANDROID TTS + WEB SPEECH FALLBACK) === */
  const RATES = [0.8, 1.0, 1.2, 1.5];
  const audio = {
    visible: false,
    playing: false,
    paused: false,
    queue: [],        // [{ label, speakText, vid, vids, verseTimings, domId, b, c, v, dayNum }]
    index: 0,
    sourceKey: "",    // ex: "day:1", "ch:Gênesis|1", "votd:1"
    sourceTitle: "",
    seq: 0,
    currentUid: "",
    posMs: 0,
    durMs: 0,
    seeking: false,
    activeVerseVid: "",
    activeDomTimingIdx: -1,
    activeSentIdx: -1,
    activeDomEl: null,
    activeDomOrigHtml: "",
    activeSentTimings: [],
    exactTimings: null,
    segPlan: null,
    prefetchTimer: null,
    fallbackTimer: null,
    sleepTimer: null,
    sleepMins: 0,
  };

  const $ = (id) => document.getElementById(id);
  const vp = () => $("viewport");

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pad3(n) { return String(n).padStart(3, "0"); }
  function todayISO() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function dispBook(b) {
    return String(b || "").replace(/^([123])([A-Za-zÀ-ÿ])/, "$1 $2");
  }
  function ptRef(s) {
    return String(s || "")
      .replace(/\bGen\./gi, "Gn ")
      .replace(/\bExod?\./gi, "Êx ")
      .replace(/\bPs\./gi, "Sl ")
      .replace(/\bProv\./gi, "Pv ")
      .replace(/\bMatt\./gi, "Mt ")
      .replace(/\bJohn\./gi, "Jo ")
      .replace(/(\d+):(\d+)/g, "$1.$2")
      .replace(/\s+-(\d+)/g, "–$1")
      .replace(/\s{2,}/g, " ")
      .trim();
  }
  function cleanEditorialText(s) {
    return String(s || "")
      .replace(/\b9\s+juízo\b/g, "o juízo")
      .replace(/\bretirate\b/g, "retira-te")
      .replace(/\bactualmente\b/g, "atualmente")
      .replace(/\bd\s+Ele\b/g, "d'Ele")
      .replace(/\bcomo nossa, no universo\b/g, "como a nossa, no universo");
  }
  function time24SelectHtml(id, currentVal) {
    const opts = [];
    for (let h = 0; h < 24; h++) {
      for (const m of [0, 30]) {
        const hh = String(h).padStart(2, "0");
        const mm = String(m).padStart(2, "0");
        const v = `${hh}:${mm}`;
        opts.push(v);
      }
    }
    if (currentVal && !opts.includes(currentVal)) opts.push(currentVal);
    opts.sort();
    return `<select id="${id}" class="time-inp" aria-label="Horário">${opts.map((v) => `<option value="${v}" ${v === currentVal ? "selected" : ""}>${v}</option>`).join("")}</select>`;
  }
  function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  }
  function getDayExtra(dayNum) {
    return (DEV_EXTRA && DEV_EXTRA.days && DEV_EXTRA.days[String(dayNum)]) || null;
  }
  function getEraPausa(eraNum) {
    return (DEV_EXTRA && DEV_EXTRA.pausas_era && DEV_EXTRA.pausas_era[String(eraNum)]) || null;
  }
  function getPassageNotes(book, ch, v1, v2) {
    const arr = (BECAP && BECAP.notes && BECAP.notes[book + "|" + ch]) || [];
    if (!arr.length) return [];
    if (v1 == null && v2 == null) return arr;
    const s = v1 != null ? v1 : 1;
    const e = v2 != null ? v2 : 999;
    return arr.filter((n) => n.v2 >= s && n.v1 <= e);
  }
  function getVerseNotes(book, ch, v) {
    const arr = (BECAP && BECAP.notes && BECAP.notes[book + "|" + ch]) || [];
    if (!arr.length) return [];
    return arr.filter((n) => v >= n.v1 && v <= n.v2);
  }

  /* === 6 TEMAS CALIBRADOS v4.2 (DIREÇÃO A + ROSÉ · 60/20/10/5/5 AAA · GRADE 2x3 · ZERO CLUSTER 1) === */
  const THEMES = [
    { id: "light",    name: "Papel",     bg: "#F6F4EF", accent: "#1E4278", barBg: "#FCFBF8", lightIcons: true },
    { id: "sepia",    name: "Sépia",     bg: "#EFE6D5", accent: "#7C2D23", barBg: "#F7F0E3", lightIcons: true },
    { id: "rose",     name: "Rosé",      bg: "#FAF5F7", accent: "#B02A63", barBg: "#FEFBFD", lightIcons: true },
    { id: "dark",     name: "Obsidiana", bg: "#11100E", accent: "#D4943A", barBg: "#11100E", lightIcons: false },
    { id: "midnight", name: "Safira",    bg: "#0C111D", accent: "#5BA4CF", barBg: "#0C111D", lightIcons: false },
    { id: "forest",   name: "Floresta",  bg: "#0E1511", accent: "#52B788", barBg: "#0E1511", lightIcons: false },
  ];

  const TAB_INDEX = { home: 0, read: 1, plan: 2, study: 3, search: 4 };

  /* Helpers de Micro-Interação (Keep-Target-Still + Micro-Blur Icon Swap) */
  function playPauseGlyphHtml(isPlaying) {
    const pSvg = I.play.replace('<svg class="ico-sm"', `<svg class="ico-sm glyph-play" data-current="${!isPlaying}"`);
    const sSvg = I.pauseSolid.replace('<svg class="ico-sm"', `<svg class="ico-sm glyph-pause" data-current="${!!isPlaying}"`);
    return `<span class="glyph-slot" aria-hidden="true">${pSvg}${sSvg}</span>`;
  }

  function setPlayPauseGlyph(btn, isPlaying) {
    if (!btn) return;
    const p = btn.querySelector(".glyph-play");
    const s = btn.querySelector(".glyph-pause");
    if (p && s) {
      p.setAttribute("data-current", String(!isPlaying));
      s.setAttribute("data-current", String(!!isPlaying));
    } else {
      btn.innerHTML = playPauseGlyphHtml(isPlaying);
    }
    btn.setAttribute("data-playing", String(!!isPlaying));
  }

  function rateSlotHtml(curRate) {
    const curStr = (curRate || 1.0).toFixed(1) + "x";
    return `<span class="swap-label">${RATES.map((r) => {
      const lbl = r.toFixed(1) + "x";
      return `<span data-rate-val="${lbl}" data-current="${lbl === curStr}">${lbl}</span>`;
    }).join("")}</span>`;
  }

  function setRateSlot(btn, curRate) {
    if (!btn) return;
    const curStr = (curRate || 1.0).toFixed(1) + "x";
    const spans = btn.querySelectorAll("[data-rate-val]");
    if (spans.length === RATES.length) {
      spans.forEach((sp) => sp.setAttribute("data-current", String(sp.getAttribute("data-rate-val") === curStr)));
    } else {
      btn.innerHTML = rateSlotHtml(curRate);
    }
  }

  function passChkSlotHtml(isDone) {
    return `<span class="swap-label"><span data-chk-state="0" data-current="${!isDone}">Marcar</span><span data-chk-state="1" data-current="${!!isDone}">${I.check} Lido</span></span>`;
  }

  function setPassChkSlot(btn, isDone) {
    if (!btn) return;
    btn.classList.toggle("done", !!isDone);
    const s0 = btn.querySelector('[data-chk-state="0"]');
    const s1 = btn.querySelector('[data-chk-state="1"]');
    if (s0 && s1) {
      s0.setAttribute("data-current", String(!isDone));
      s1.setAttribute("data-current", String(!!isDone));
    } else {
      btn.innerHTML = passChkSlotHtml(isDone);
    }
  }

  function themeIcon(t) {
    if (t === "light" || t === "sepia" || t === "rose") return I.moon;
    return I.sun;
  }

  function renderThemeSwatchesHtml() {
    return `<div class="theme-grid" role="tablist" aria-label="Temas de cores">` +
      THEMES.map((th) => `
        <button class="theme-swatch-btn ${state.theme === th.id ? "active" : ""}" data-theme-set="${th.id}">
          <span class="theme-dot" style="background:${th.bg};--sw-accent:${th.accent}"></span>
          <span>${th.name}</span>
        </button>`).join("") +
      `</div>`;
  }

  /* === STRUCTURED SCRIPTURE vs COMMENTARY FORMATTER (FOR NOTES) === */
  function getScriptureForNote(book, ch, v1, v2) {
    const chObj = NVT[book] && NVT[book][String(ch)];
    if (!chObj || !chObj.v) return "";
    const s = Math.max(1, Number(v1) || 1);
    const e = Math.min(s + 3, Math.max(s, Number(v2) || s));
    const parts = [];
    for (let v = s; v <= e; v++) {
      if (chObj.v[String(v)]) {
        parts.push(`<span class="vnum">${v}</span>${esc(chObj.v[String(v)])}`);
      }
    }
    if ((Number(v2) || s) > e) {
      parts.push(`<span style="color:var(--muted)">(… até v.${v2})</span>`);
    }
    return parts.join(" ");
  }

  function stripOuterQuotes(s) {
    return String(s || "").trim().replace(/^[“"«]+/, "").replace(/[”"»]+(?=\.?$)/, "").replace(/\.+$/, (m) => m);
  }

  function splitParagraphs(text) {
    const clean = String(text || "").trim();
    if (clean.length <= 360) return [clean];
    // Quebra apenas em pontuacao final seguida de espaco + inicio de nova frase (nunca em 788.579 ou Gn 1.1)
    const sentences = clean.split(/(?<=[.!?]["”»)\]]*)\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ“"(])/);
    if (sentences.length <= 3) return [clean];
    const paras = [];
    let buf = [];
    let len = 0;
    for (let i = 0; i < sentences.length; i++) {
      const s = sentences[i].trim();
      if (!s) continue;
      buf.push(s);
      len += s.length;
      if ((buf.length >= 2 && len >= 260) || buf.length >= 4) {
        paras.push(buf.join(" "));
        buf = [];
        len = 0;
      }
    }
    if (buf.length) {
      if (paras.length && buf.join(" ").length < 95) {
        paras[paras.length - 1] += " " + buf.join(" ");
      } else {
        paras.push(buf.join(" "));
      }
    }
    return paras;
  }

  function formatInlineRefsAndQuotes(escapedText) {
    // 1. Destaca citacoes curtas/medias entre aspas com serifa italica para distinguir citacao biblica do comentario
    let out = escapedText.replace(/“([^”]{6,220})”/g, '<span class="inline-quote">“$1”</span>');
    out = out.replace(/&quot;([^&]{6,220}?)&quot;/g, '<span class="inline-quote">“$1”</span>');

    // 2. Transforma referencias biblicas (ex: Dt 32.11, Is 31.5, 1Co 10.4) em chips clicaveis
    const refRe = /\b(1Sm|2Sm|1Rs|2Rs|1Cr|2Cr|1Co|2Co|1Ts|2Ts|1Tm|2Tm|1Pe|2Pe|1Jo|2Jo|3Jo|Gn|Êx|Ex|Lv|Nm|Dt|Js|Jz|Rt|Ed|Ne|Et|Jó|Sl|Pv|Ec|Ct|Is|Jr|Lm|Ez|Dn|Os|Jl|Am|Ob|Jn|Mq|Na|Hc|Sf|Ag|Zc|Ml|Mt|Mc|Lc|Jo|At|Rm|Gl|Ef|Fp|Cl|Tt|Fm|Hb|Tg|Jd|Ap)\s+(\d{1,3})[.,:](\d{1,3}(?:[-–]\d{1,3})?)\b/g;
    out = out.replace(refRe, (full, abbr, ch) => {
      const bk = ABBR_MAP[abbr.toLowerCase()];
      if (!bk || !NVT[bk] || !NVT[bk][String(ch)]) return full;
      return `<button type="button" class="inline-ref" data-jump-ch="${esc(bk)}|${ch}">${full}</button>`;
    });
    return out;
  }

  function renderStructuredCommentHtml(rawText) {
    const paras = splitParagraphs(rawText);
    return paras.map((p) => `<p>${formatInlineRefsAndQuotes(esc(p))}</p>`).join("");
  }

  function wireInlineRefClicks(container) {
    if (!container) return;
    container.querySelectorAll("[data-jump-ch]").forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const [b, c] = btn.getAttribute("data-jump-ch").split("|");
        closeModal();
        openChapter(b, Number(c));
      };
    });
  }

  /* === AUDIO QUEUE BUILDERS & SYNCHRONIZED PLAYBACK (TODO O TEXTO DO DIA · PARÁGRAFOS CONTÍNUOS) === */
  function cleanSpeechText(text) {
    return String(text || "")
      .replace(/[·|•►▪▫]/g, ", ")
      .replace(/\s*[—–]\s*/g, ", ")
      .replace(/\.\.+/g, ".")
      .replace(/\s+/g, " ")
      .trim();
  }

  function eraSpokenLabel(era) {
    if (!era) return "";
    return `Era ${era.era}, ${era.name}`;
  }

  /* === NORMALIZACAO GLOBAL DE FALA PT-BR (ABREVIACOES, ERAS, SECULOS E 66 LIVROS) === */
  const SPEECH_BOOK_MAP = {
    // Antigo Testamento (39)
    gn: "Gênesis", "gên": "Gênesis", gen: "Gênesis", "gênesis": "Gênesis", genesis: "Gênesis",
    "êx": "Êxodo", "éx": "Êxodo", ex: "Êxodo", "êxo": "Êxodo", exo: "Êxodo", exod: "Êxodo", "êxodo": "Êxodo", exodo: "Êxodo",
    lv: "Levítico", lev: "Levítico", "levítico": "Levítico", levitico: "Levítico",
    nm: "Números", "núm": "Números", num: "Números", "números": "Números", numeros: "Números",
    dt: "Deuteronômio", deut: "Deuteronômio", "deuteronômio": "Deuteronômio", deuteronomio: "Deuteronômio",
    js: "Josué", jos: "Josué", "josué": "Josué", josue: "Josué",
    jz: "Juízes", juiz: "Juízes", "juízes": "Juízes", juizes: "Juízes",
    rt: "Rute", rut: "Rute", rute: "Rute",
    "1sm": "Primeiro Samuel", "1sam": "Primeiro Samuel", "1samuel": "Primeiro Samuel",
    "2sm": "Segundo Samuel", "2sam": "Segundo Samuel", "2samuel": "Segundo Samuel",
    "1rs": "Primeiro Reis", "1reis": "Primeiro Reis",
    "2rs": "Segundo Reis", "2reis": "Segundo Reis",
    "1cr": "Primeiro Crônicas", "1crôn": "Primeiro Crônicas", "1cron": "Primeiro Crônicas", "1crônicas": "Primeiro Crônicas", "1cronicas": "Primeiro Crônicas",
    "2cr": "Segundo Crônicas", "2crôn": "Segundo Crônicas", "2cron": "Segundo Crônicas", "2crônicas": "Segundo Crônicas", "2cronicas": "Segundo Crônicas",
    ed: "Esdras", esd: "Esdras", esdras: "Esdras",
    ne: "Neemias", neem: "Neemias", neemias: "Neemias",
    et: "Ester", est: "Ester", ester: "Ester",
    "jó": "Jó", job: "Jó",
    sl: "Salmos", sls: "Salmos", sal: "Salmos", ps: "Salmos", salmo: "Salmos", salmos: "Salmos",
    pv: "Provérbios", prov: "Provérbios", pr: "Provérbios", "provérbios": "Provérbios", proverbios: "Provérbios",
    ec: "Eclesiastes", ecl: "Eclesiastes", eclesiastes: "Eclesiastes",
    ct: "Cântico dos Cânticos", cant: "Cântico dos Cânticos", can: "Cântico dos Cânticos", cnt: "Cântico dos Cânticos", "cântico": "Cântico dos Cânticos", "cânticos": "Cântico dos Cânticos",
    is: "Isaías", isa: "Isaías", "isaías": "Isaías", isaias: "Isaías",
    jr: "Jeremias", jer: "Jeremias", jeremias: "Jeremias",
    lm: "Lamentações", lam: "Lamentações", "lamentações": "Lamentações", lamentacoes: "Lamentações",
    ez: "Ezequiel", eze: "Ezequiel", ezeq: "Ezequiel", ezequiel: "Ezequiel",
    dn: "Daniel", dan: "Daniel", daniel: "Daniel",
    os: "Oseias", ose: "Oseias", "oséias": "Oseias", oseias: "Oseias",
    jl: "Joel", joel: "Joel",
    am: "Amós", "amós": "Amós", amos: "Amós",
    ob: "Obadias", obad: "Obadias", obadias: "Obadias",
    jn: "Jonas", jon: "Jonas", jonas: "Jonas",
    mq: "Miqueias", miq: "Miqueias", "miquéias": "Miqueias", miqueias: "Miqueias",
    na: "Naum", nau: "Naum", naum: "Naum",
    hc: "Habacuque", hab: "Habacuque", habacuque: "Habacuque",
    sf: "Sofonias", sof: "Sofonias", sofonias: "Sofonias",
    ag: "Ageu", ageu: "Ageu",
    zc: "Zacarias", zac: "Zacarias", zacarias: "Zacarias",
    ml: "Malaquias", mal: "Malaquias", malaquias: "Malaquias",
    // Novo Testamento (27)
    mt: "Mateus", mat: "Mateus", matt: "Mateus", mateus: "Mateus",
    mc: "Marcos", mar: "Marcos", marc: "Marcos", marcos: "Marcos",
    lc: "Lucas", luc: "Lucas", lucas: "Lucas",
    jo: "João", "joão": "João", joao: "João", john: "João",
    at: "Atos", atos: "Atos",
    rm: "Romanos", rom: "Romanos", romanos: "Romanos",
    "1co": "Primeira Coríntios", "1cor": "Primeira Coríntios", "1coríntios": "Primeira Coríntios", "1corintios": "Primeira Coríntios",
    "2co": "Segunda Coríntios", "2cor": "Segunda Coríntios", "2coríntios": "Segunda Coríntios", "2corintios": "Segunda Coríntios",
    gl: "Gálatas", "gál": "Gálatas", gal: "Gálatas", "gálatas": "Gálatas", galatas: "Gálatas",
    ef: "Efésios", "efés": "Efésios", efes: "Efésios", "efésios": "Efésios", efesios: "Efésios",
    fp: "Filipenses", fl: "Filipenses", fil: "Filipenses", filipenses: "Filipenses",
    cl: "Colossenses", col: "Colossenses", colossenses: "Colossenses",
    "1ts": "Primeira Tessalonicenses", "1tes": "Primeira Tessalonicenses", "1tess": "Primeira Tessalonicenses", "1tessalonicenses": "Primeira Tessalonicenses",
    "2ts": "Segunda Tessalonicenses", "2tes": "Segunda Tessalonicenses", "2tess": "Segunda Tessalonicenses", "2tessalonicenses": "Segunda Tessalonicenses",
    "1tm": "Primeira Timóteo", "1tim": "Primeira Timóteo", "1timóteo": "Primeira Timóteo", "1timoteo": "Primeira Timóteo",
    "2tm": "Segunda Timóteo", "2tim": "Segunda Timóteo", "2timóteo": "Segunda Timóteo", "2timoteo": "Segunda Timóteo",
    tt: "Tito", tit: "Tito", tito: "Tito",
    fm: "Filemom", flm: "Filemom", filem: "Filemom", filemom: "Filemom",
    hb: "Hebreus", heb: "Hebreus", hebreus: "Hebreus",
    tg: "Tiago", tgo: "Tiago", tiag: "Tiago", tiago: "Tiago",
    "1pe": "Primeira Pedro", "1ped": "Primeira Pedro", "1pedro": "Primeira Pedro",
    "2pe": "Segunda Pedro", "2ped": "Segunda Pedro", "2pedro": "Segunda Pedro",
    "1jo": "Primeira João", "1joão": "Primeira João", "1joao": "Primeira João",
    "2jo": "Segunda João", "2joão": "Segunda João", "2joao": "Segunda João",
    "3jo": "Terceira João", "3joão": "Terceira João", "3joao": "Terceira João",
    jd: "Judas", jud: "Judas", judas: "Judas",
    ap: "Apocalipse", apoc: "Apocalipse", apocalipse: "Apocalipse",
  };

  const SINGLE_CH_SPEECH_BOOKS = new Set(["Obadias", "Filemom", "Segunda João", "Terceira João", "Judas"]);
  // Siglas curtas que coincidem com palavras comuns PT-BR quando nao ha versiculo (ex.: "Os 10 mandamentos", "Na 2a viagem")
  const AMBIGUOUS_CH_ONLY_KEYS = new Set(["os", "na", "ex", "am", "mar", "can", "est", "job", "ed", "et", "ag", "pr", "fl", "salmo", "salmos", "cântico", "cânticos"]);

  const _SPEECH_BOOK_PAT = [
    "1\\s*Tessalonicenses", "2\\s*Tessalonicenses",
    "1\\s*Coríntios", "2\\s*Coríntios", "1\\s*Corintios", "2\\s*Corintios",
    "1\\s*Crônicas", "2\\s*Crônicas", "1\\s*Cronicas", "2\\s*Cronicas",
    "1\\s*Timóteo", "2\\s*Timóteo", "1\\s*Timoteo", "2\\s*Timoteo",
    "1\\s*Samuel", "2\\s*Samuel", "1\\s*Pedro", "2\\s*Pedro",
    "1\\s*Reis", "2\\s*Reis", "1\\s*João", "2\\s*João", "3\\s*João", "1\\s*Joao", "2\\s*Joao", "3\\s*Joao",
    "1\\s*Tess", "2\\s*Tess", "1\\s*Crôn", "2\\s*Crôn", "1\\s*Cron", "2\\s*Cron",
    "1\\s*Sam", "2\\s*Sam", "1\\s*Cor", "2\\s*Cor", "1\\s*Tes", "2\\s*Tes",
    "1\\s*Tim", "2\\s*Tim", "1\\s*Ped", "2\\s*Ped",
    "1\\s*Sm", "2\\s*Sm", "1\\s*Rs", "2\\s*Rs", "1\\s*Cr", "2\\s*Cr",
    "1\\s*Co", "2\\s*Co", "1\\s*Ts", "2\\s*Ts", "1\\s*Tm", "2\\s*Tm",
    "1\\s*Pe", "2\\s*Pe", "1\\s*Jo", "2\\s*Jo", "3\\s*Jo",
    "Deuteronômio", "Deuteronomio", "Eclesiastes", "Lamentações", "Lamentacoes",
    "Colossenses", "Apocalipse", "Filipenses", "Provérbios", "Proverbios",
    "Habacuque", "Malaquias", "Ezequiel", "Jeremias", "Sofonias", "Zacarias",
    "Miqueias", "Miquéias", "Levítico", "Levitico", "Gênesis", "Genesis",
    "Números", "Numeros", "Gálatas", "Galatas", "Efésios", "Efesios",
    "Hebreus", "Obadias", "Neemias", "Romanos", "Filemom", "Isaías", "Isaias",
    "Mateus", "Marcos", "Daniel", "Esdras", "Juízes", "Juizes", "Salmos",
    "Oseias", "Oséias", "Êxodo", "Exodo", "Josué", "Josue", "Lucas", "Tiago",
    "Ester", "Jonas", "Judas", "Salmo", "Rute", "Joel", "Amós", "Amos",
    "Naum", "Ageu", "João", "Joao", "Atos", "Tito", "John",
    "Filem", "Apoc", "Deut", "Cant", "Ezeq", "Obad", "Matt", "Marc", "Prov",
    "Neem", "Efes", "Tiag", "Exod", "Juiz", "Gên", "Gen", "Êxo", "Exo",
    "Lev", "Núm", "Num", "Jos", "Rut", "Esd", "Est", "Job", "Sal", "Ecl",
    "Can", "Cnt", "Isa", "Jer", "Lam", "Eze", "Dan", "Ose", "Jon", "Miq",
    "Nau", "Hab", "Sof", "Zac", "Mal", "Mat", "Mar", "Luc", "Rom", "Gál",
    "Gal", "Fil", "Col", "Tit", "Flm", "Heb", "Tgo", "Jud", "Sls",
    "Gn", "Êx", "Éx", "Ex", "Lv", "Nm", "Dt", "Js", "Jz", "Rt", "Ed", "Ne",
    "Et", "Jó", "Sl", "Pv", "Pr", "Ec", "Ct", "Is", "Jr", "Lm", "Ez", "Dn",
    "Os", "Jl", "Am", "Ob", "Jn", "Mq", "Na", "Hc", "Sf", "Ag", "Zc", "Ml",
    "Mt", "Mc", "Lc", "Jo", "At", "Rm", "Gl", "Ef", "Fp", "Fl", "Cl", "Tt",
    "Fm", "Hb", "Tg", "Jd", "Ap", "Ps"
  ].join("|");

  // Captura referencias biblicas com capitulo e versiculo (ex.: Gn 3.15, Jo 1.1-3, 1Co 13:4-7, Gn 1.1-2.3, Sal.28:1, Heb.13.13)
  const _RE_BIB_REF_CV = new RegExp(
    `(^|[^A-Za-zÀ-ÿ0-9])(${_SPEECH_BOOK_PAT})\\.?\\s*(\\d{1,3})[:.](\\d{1,3})(?:\\s*([–-])\\s*(\\d{1,3})(?:[:.](\\d{1,3}))?|((?:\\s*,\\s*\\d{1,3}(?:\\s*[–-]\\s*\\d{1,3})?)+))?(?=$|[^A-Za-zÀ-ÿ0-9])`,
    "g"
  );

  // Captura referencias de livro + capitulo sem versiculo (ex.: Gn 1, Sl 23, 1Co 13, Rm 8-9, At 2)
  const _RE_BIB_REF_CH_ONLY = new RegExp(
    `(^|[^A-Za-zÀ-ÿ0-9])(${_SPEECH_BOOK_PAT})\\.?\\s+(\\d{1,3})(?:\\s*([–-])\\s*(\\d{1,3}))?(?=$|[^A-Za-zÀ-ÿ0-9ªº%])`,
    "g"
  );

  function romanToArabic(rom) {
    const s = String(rom || "").toUpperCase();
    if (!/^[IVXLCDM]+$/.test(s)) return null;
    const vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      const cur = vals[s[i]];
      const nxt = vals[s[i + 1]] || 0;
      total += cur < nxt ? -cur : cur;
    }
    return total > 0 && total <= 50 ? total : null;
  }

  function lookupSpeechBook(rawToken) {
    const key = String(rawToken || "").replace(/\s+/g, "").toLowerCase();
    return SPEECH_BOOK_MAP[key] || "";
  }

  function formatVerseListSpoken(firstV, listSuffix) {
    const items = [firstV].concat(
      String(listSuffix || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => x.replace(/\s*[–-]\s*/g, " a "))
    );
    if (items.length === 2) return `versículos ${items[0]} e ${items[1]}`;
    return `versículos ${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
  }

  function normalizeSpeechPtBr(text) {
    let s = String(text || "");
    if (!s.trim()) return "";

    // 1. Referencias biblicas com capitulo e versiculo (roda ANTES de heb./ex./v./cap. para evitar colisoes como Heb.13.13 ou Ex.7:12)
    s = s.replace(_RE_BIB_REF_CV, (full, pre, bookTok, ch1, v1, dash, n2, v2, listTail) => {
      const bk = lookupSpeechBook(bookTok);
      if (!bk) return full;
      // Nao expandir siglas totalmente minusculas tipo "at 2.0" ou "ex 1.2" sem inicial maiuscula
      if (!/^[123A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(bookTok)) return full;
      let refSpoken = `${bk}, capítulo ${ch1}, `;
      if (dash && n2 && v2) {
        refSpoken += `versículo ${v1} ao capítulo ${n2}, versículo ${v2}`;
      } else if (dash && n2) {
        refSpoken += `versículos ${v1} a ${n2}`;
      } else if (listTail) {
        refSpoken += formatVerseListSpoken(v1, listTail);
      } else {
        refSpoken += `versículo ${v1}`;
      }
      return pre + refSpoken;
    });

    // 2. Referencias biblicas abreviadas apenas com livro + capitulo (ex.: Gn 1, Sl 23, 1Co 13, Rm 8-9, Jd 3)
    s = s.replace(_RE_BIB_REF_CH_ONLY, (full, pre, bookTok, ch1, dash, ch2, offset, whole) => {
      if (!/^[123A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(bookTok)) return full;
      const key = String(bookTok).replace(/\s+/g, "").toLowerCase();
      // Se ja estiver seguido de ", capítulo" ou já for nome completo sem abreviacao seguido de palavra comum, nao alterar
      const after = whole.slice(offset + full.length);
      if (/^\s*,\s*cap[íi]tulo/i.test(after)) return full;
      // Siglas ambiguas em PT-BR (Os, Na, Ex, Am, etc.) so expandem sem versiculo se estiverem em parenteses/referencia pura
      if (AMBIGUOUS_CH_ONLY_KEYS.has(key)) return full;
      // Evita transformar "At 2" se vier seguido de substantivo comum (ex.: so aceita "At" seguido de pontuacao/fim/parentese)
      if (key === "at" && !/^\s*(?:$|[,.;:)\]])/.test(after)) return full;
      // Evita expandir nomes completos como "João 3" seguido de "vezes" ou "filhos", mas aceita siglas curtas (<=4 chars ou com numero) e nomes completos em fim/pontuacao
      const isShortOrNum = /^[123]/.test(bookTok) || bookTok.length <= 4;
      if (!isShortOrNum && !/^\s*(?:$|[,.;:)\]])/.test(after)) return full;
      const bk = lookupSpeechBook(bookTok);
      if (!bk) return full;
      if (SINGLE_CH_SPEECH_BOOKS.has(bk)) {
        return pre + (dash && ch2 ? `${bk}, versículos ${ch1} a ${ch2}` : `${bk}, versículo ${ch1}`);
      }
      return pre + (dash && ch2 ? `${bk}, capítulos ${ch1} a ${ch2}` : `${bk}, capítulo ${ch1}`);
    });

    // 3. Livros numerados ja escritos por extenso (ex.: "1 Coríntios", "2 Samuel", "3 João") -> ordinal natural PT-BR
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])([123])\s*(Samuel|Reis|Crônicas|Cronicas|Coríntios|Corintios|Tessalonicenses|Timóteo|Timoteo|Pedro|João|Joao)(?=$|[^A-Za-zÀ-ÿ0-9])/gi,
      (full, pre, num, name) => {
        const masc = /^(?:samuel|reis|cr[ôo]nicas)$/i.test(name);
        const ord = num === "1" ? (masc ? "Primeiro" : "Primeira")
          : num === "2" ? (masc ? "Segundo" : "Segunda")
          : (masc ? "Terceiro" : "Terceira");
        return `${pre}${ord} ${name}`;
      }
    );

    // 4. Datas, eras, seculos e numerais romanos em Era / seculo
    s = s.replace(/(\d)\s*a\.\s*C\.?(?=$|[^A-Za-zÀ-ÿ0-9])/g, "$1 antes de Cristo");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])a\.\s*C\.?(?=$|[^A-Za-zÀ-ÿ0-9])/g, "$1antes de Cristo");
    s = s.replace(/(\d)\s*d\.\s*C\.?(?=$|[^A-Za-zÀ-ÿ0-9])/g, "$1 depois de Cristo");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])d\.\s*C\.?(?=$|[^A-Za-zÀ-ÿ0-9])/g, "$1depois de Cristo");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])ca?\.\s*(?=\d)/gi, "$1cerca de ");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])s[ée]cs\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1séculos");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])s[ée]c\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1século");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])(Era|s[ée]culos?)\s+([IVXLCDM]{1,6})(?=$|[^A-Za-zÀ-ÿ0-9])/gi, (full, pre, kw, rom) => {
      const n = romanToArabic(rom);
      if (!n) return full;
      const kwNorm = /^era$/i.test(kw) ? "Era" : (/s$/i.test(kw) ? "séculos" : "século");
      return `${pre}${kwNorm} ${n}`;
    });

    // 5. Abreviacoes editoriais, biblicas e linguisticas
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])p\.\s*ex\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1por exemplo");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])ex\.(?=$|[^A-Za-zÀ-ÿ0-9])/g, "$1por exemplo");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])cf\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1confira");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])etc\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1etcétera");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])caps\.\s*(\d+)\s*[–-]\s*(\d+)/gi, "$1capítulos $2 a $3");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])caps\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1capítulos");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])cap\.\s*(\d+)\s*[–-]\s*(\d+)/gi, "$1capítulos $2 a $3");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])cap\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1capítulo");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])vv\.\s*(\d+)\s*[–-]\s*(\d+)/gi, "$1versículos $2 a $3");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])vv\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1versículos");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])v\.\s*(\d+)\s*[–-]\s*(\d+)/g, "$1versículos $2 a $3");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])v\.\s*(\d+\s*,\s*\d+)/g, "$1versículos $2");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])v\.(?=\s*(?:\d|[),.;:\]]|$))/g, "$1versículo");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])heb\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1hebraico");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])gr\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1grego");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])aram\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1aramaico");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])lat\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1latim");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])pp\.\s*(\d+)\s*[–-]\s*(\d+)/gi, "$1páginas $2 a $3");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])p\.\s*(\d+)/gi, "$1página $2");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])obs\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1observação");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])trad\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1tradução");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])lit\.(?=$|[^A-Za-zÀ-ÿ0-9])/gi, "$1literalmente");
    // Siglas maiusculas estritas AT / NT
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])AT(?=$|[^A-Za-zÀ-ÿ0-9])/g, "$1Antigo Testamento");
    s = s.replace(/(^|[^A-Za-zÀ-ÿ0-9])NT(?=$|[^A-Za-zÀ-ÿ0-9])/g, "$1Novo Testamento");

    // 6. Faixas numericas restantes (ex.: 1446-1406, 12-14)
    s = s.replace(/(\d+)\s*[–-]\s*(\d+)/g, "$1 a $2");

    return cleanSpeechText(s);
  }

  function spokenDateText(dateStr) {
    return normalizeSpeechPtBr(dateStr);
  }

  function spokenPassageHeader(it) {
    if (!it) return "";
    const bk = dispBook(it.b);
    if (it.v1 != null && it.v2 != null) {
      if (it.v1 === it.v2) return `${bk}, capítulo ${it.c}, versículo ${it.v1}.`;
      return `${bk}, capítulo ${it.c}, versículos ${it.v1} a ${it.v2}.`;
    }
    return `${bk}, capítulo ${it.c}.`;
  }

  // Divide sentencas reais sem quebrar abreviacoes (a.C., d.C., c., cap., v., heb., gr., Sal., Heb., etc.) nem referencias biblicas (Gn 3.15)
  function splitSentencesSmart(text) {
    const raw = String(text || "");
    if (!raw.trim()) return [];
    const abbrevRe = /\b(?:a\.C|d\.C|a|d|c|ca|cap|caps|cf|ex|sr|sra|dr|dra|etc|fig|n|p|pp|v|vv|vol|séc|sec|obs|trad|lit|ed|st|s|heb|gr|aram|lat|gn|gên|gen|êx|éx|exod|lv|lev|nm|núm|num|dt|deut|js|jos|jz|juiz|rt|rut|sam|crôn|cron|esd|neem|est|sl|sal|pv|prov|ec|ecl|ct|cant|can|is|isa|jr|jer|lm|lam|ez|eze|dn|dan|os|ose|mq|miq|hc|hab|sf|sof|zc|zac|ml|mal|mt|mat|matt|mc|mar|marc|lc|luc|rm|rom|cor|gl|gál|gal|ef|efes|fp|fil|cl|col|tes|tess|tim|tt|tit|fm|filem|hb|tg|tiag|ped|jd|jud|ap|apoc)\.$|[A-ZÀ-Ý]\.$/i;
    const out = [];
    let start = 0;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (ch !== "." && ch !== "!" && ch !== "?") continue;
      // Nao quebrar em numero decimal ou referencia biblica (ex.: 3.15, 1.1)
      if (ch === "." && i > 0 && i + 1 < raw.length && /\d/.test(raw[i - 1]) && /\d/.test(raw[i + 1])) continue;
      // Avanca pontuacao duplicada e aspas/parenteses de fechamento
      let end = i + 1;
      while (end < raw.length && /[.!?"”»)\]]/.test(raw[end])) end++;
      const chunk = raw.slice(start, end);
      if (ch === "." && abbrevRe.test(chunk.trim())) {
        i = end - 1;
        continue;
      }
      // So encerra sentenca se houver fim de texto ou espaco seguido de inicio de proxima frase
      if (end >= raw.length || /\s/.test(raw[end])) {
        let nextPos = end;
        while (nextPos < raw.length && /\s/.test(raw[nextPos])) nextPos++;
        out.push(raw.slice(start, nextPos));
        start = nextPos;
        i = nextPos - 1;
      }
    }
    if (start < raw.length) out.push(raw.slice(start));
    return out.filter((s) => s.trim().length > 0);
  }

  function chunkSpeechText(text, maxLen = 1500) {
    const clean = cleanSpeechText(text);
    if (!clean) return [];
    if (clean.length <= maxLen) return [clean];
    const parts = splitSentencesSmart(clean);
    const out = [];
    let buf = "";
    for (let i = 0; i < parts.length; i++) {
      const s = parts[i].trim();
      if (!s) continue;
      if (buf && (buf.length + 1 + s.length) > maxLen) {
        out.push(buf);
        buf = s;
      } else {
        buf = buf ? (buf + " " + s) : s;
      }
    }
    if (buf) out.push(buf);
    return out;
  }

  function speechWeight(text) {
    const s = cleanSpeechText(text);
    if (!s) return 1;
    // Conta apenas pontuacao de pausa real (ignorando pontos dentro de referencias 3.15)
    const cleanRefs = s.replace(/\d+\.\d+/g, "000");
    const stops = (cleanRefs.match(/[.!?]+/g) || []).length;
    const pauses = (cleanRefs.match(/[,;:]+/g) || []).length;
    return Math.max(1, s.length + stops * 6 + pauses * 3);
  }

  function estimateSpeechDurationMs(text, rate = 1.0) {
    const w = speechWeight(text);
    const safeRate = Math.max(0.6, Number(rate) || 1.0);
    // Cadencia natural PT-BR (~14.6 unidades de peso/s ≈ 2.20 pal/s a 1.0x)
    return Math.max(1400, Math.round((w / (14.6 * safeRate)) * 1000));
  }

  function buildTimingsFromSegments(segs) {
    const valid = (segs || []).filter((s) => s && cleanSpeechText(s.text));
    if (!valid.length) return { speakText: "", domTimings: [] };
    const weights = valid.map((s) => speechWeight(s.text));
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    const domTimings = valid.map((s, idx) => {
      const startFrac = acc / totalW;
      acc += weights[idx];
      const endFrac = idx === valid.length - 1 ? 1 : (acc / totalW);
      return {
        domId: s.domId || "",
        sel: s.sel || "",
        biSeg: s.biSeg != null ? s.biSeg : null,
        sentIdx: s.sentIdx != null ? s.sentIdx : null,
        label: s.label || "",
        text: cleanSpeechText(s.text),
        pauseAfterMs: s.pauseAfterMs != null ? s.pauseAfterMs : 140,
        startFrac,
        endFrac,
      };
    });
    const speakText = cleanSpeechText(valid.map((s) => s.text).join(" "));
    return { speakText, domTimings };
  }

  function pushAudioSection(q, label, speakText, domId, dayNum, sectionTag, opts = {}) {
    if (opts && opts.domTimings && opts.domTimings.length) {
      q.push({
        label,
        speakText: cleanSpeechText(speakText),
        vid: "",
        vids: [],
        domId: domId || "",
        domTimings: opts.domTimings,
        leadFrac: 0,
        leadSegCount: 0,
        chunkSentOffset: 0,
        chunkStartFrac: 0,
        chunkEndFrac: 1,
        sectionTag: sectionTag || "",
        dayNum,
      });
      return;
    }
    const maxLen = (opts && opts.maxLen) || 1500;
    const cleanFull = cleanSpeechText(speakText);
    if (!cleanFull) return;
    const rawLeadText = (opts && opts.leadText) ? cleanSpeechText(opts.leadText) : "";
    const allSents = splitSentencesSmart(cleanFull).map((x) => cleanSpeechText(x)).filter(Boolean);
    const leadSents = rawLeadText ? splitSentencesSmart(rawLeadText).map((x) => cleanSpeechText(x)).filter(Boolean) : [];
    const leadSegCount = (leadSents.length > 0 && allSents.length > leadSents.length) ? leadSents.length : 0;

    // Agrupa sentencas reais em chunks respeitando maxLen (preservando o array exato de sentencas por chunk!)
    const chunkObjs = [];
    let curSents = [];
    let curStr = "";
    let sentCursor = 0;
    const flushChunk = () => {
      if (!curSents.length) return;
      chunkObjs.push({
        text: curStr,
        sents: curSents.slice(),
        sentOffset: sentCursor - curSents.length,
      });
      curSents = [];
      curStr = "";
    };
    for (let i = 0; i < allSents.length; i++) {
      const s = allSents[i];
      if (curStr && (curStr.length + 1 + s.length) > maxLen) {
        flushChunk();
      }
      curSents.push(s);
      curStr = curStr ? (curStr + " " + s) : s;
      sentCursor += 1;
    }
    flushChunk();
    if (!chunkObjs.length) {
      chunkObjs.push({ text: cleanFull, sents: [cleanFull], sentOffset: 0 });
    }

    const totalW = chunkObjs.reduce((a, c) => a + speechWeight(c.text), 0) || 1;
    const rawLeadW = rawLeadText ? speechWeight(rawLeadText) : 0;
    let acc = 0;
    chunkObjs.forEach((chObj, idx) => {
      const chW = speechWeight(chObj.text);
      const chunkStartFrac = acc / totalW;
      acc += chW;
      const chunkEndFrac = idx === chunkObjs.length - 1 ? 1 : (acc / totalW);
      const leadFrac = (idx === 0 && rawLeadW > 0 && chW > rawLeadW)
        ? Math.min(0.45, rawLeadW / chW)
        : 0;
      q.push({
        label: chunkObjs.length > 1 ? `${label} (${idx + 1}/${chunkObjs.length})` : label,
        speakText: chObj.text,
        speechSegments: chObj.sents,
        leadSegCount: idx === 0 ? leadSegCount : 0,
        chunkSentOffset: Math.max(0, chObj.sentOffset - leadSegCount),
        vid: "",
        vids: [],
        domId: domId || "",
        leadFrac,
        chunkStartFrac,
        chunkEndFrac,
        sectionTag: sectionTag || "",
        dayNum,
      });
    });
  }

  // Fonte unica da ordem visual (renderReader) e da fila de audio (buildDayAudioQueue) nos 365 dias:
  // quando um novo livro comeca logo apos uma pericope, a Introducao do livro vem antes da 1a pericope,
  // garantindo fluxo 100% de cima para baixo sem pular nem voltar atras.
  function buildDayReadingPlan(d) {
    const plan = [];
    if (!d || !Array.isArray(d.items)) return plan;
    const emittedIntro = new Set();
    for (let i = 0; i < d.items.length; i++) {
      const it = d.items[i];
      if (it.t === "p") {
        const next = d.items[i + 1];
        if (next && next.t === "s" && next.first && META.booksIntro[next.b] && !emittedIntro.has(i + 1)) {
          emittedIntro.add(i + 1);
          plan.push({ kind: "bookIntro", book: next.b, idx: i + 1 });
        }
        plan.push({ kind: "pericope", title: it.title || "", idx: i });
        continue;
      }
      if (it.first && META.booksIntro[it.b] && !emittedIntro.has(i)) {
        emittedIntro.add(i);
        plan.push({ kind: "bookIntro", book: it.b, idx: i });
      }
      plan.push({ kind: "passage", item: it, idx: i });
    }
    return plan;
  }

  function formatAudioTime(ms) {
    const sec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  // Agrupa versiculos em blocos corridos de audiolivro (1o bloco ~580 chars para inicio rapido, seguintes ~1750 chars sem pausas)
  // Quando pendingPericope/passageMeta possuem domId, a pericope e o cabecalho da passagem entram como
  // segmentos proprios no mesmo audio continuo (zero micro-cortes e sincronia 100% exata sem atrasar o v.1).
  function pushVerseParagraphs(q, book, ch, vStart, vEnd, dayNum, pendingTitle = "", passageMeta = null) {
    const chObj = NVT[book] && NVT[book][String(ch)];
    if (!chObj) return;
    let bufTxt = "";
    let bufVids = [];
    let bufPieces = [];
    let firstV = null;
    let lastV = null;
    let firstInPassage = true;

    const flush = () => {
      if (!bufPieces.length) return;
      const rangeStr = firstV != null
        ? (firstV === lastV ? `${firstV}` : `${firstV}–${lastV}`)
        : "";
      const weights = bufPieces.map((p) => speechWeight(p.text));
      const totalW = weights.reduce((a, b) => a + b, 0) || 1;
      let acc = 0;
      const verseTimings = bufPieces.map((p, idx) => {
        const startFrac = acc / totalW;
        acc += weights[idx];
        const endFrac = idx === bufPieces.length - 1 ? 1 : (acc / totalW);
        return {
          vid: p.vid || "",
          domId: p.domId || "",
          label: p.label,
          text: cleanSpeechText(p.text),
          pauseAfterMs: p.domId ? 175 : 125,
          startFrac,
          endFrac,
        };
      });
      q.push({
        label: rangeStr ? `${dispBook(book)} ${ch}.${rangeStr}` : `${dispBook(book)} ${ch}`,
        speakText: cleanSpeechText(bufTxt),
        vid: bufVids[0] || "",
        vids: bufVids.slice(),
        verseTimings,
        domId: "",
        sectionTag: "biblia",
        b: book,
        c: ch,
        v: firstV,
        dayNum,
      });
      bufTxt = "";
      bufVids = [];
      bufPieces = [];
      firstV = null;
      lastV = null;
    };

    let isFirstChunk = (q.length <= 2);
    const pericopeObj = (pendingTitle && typeof pendingTitle === "object") ? pendingTitle : null;
    const pericopeStr = typeof pendingTitle === "string" ? pendingTitle : "";

    for (let v = vStart; v <= vEnd; v++) {
      const rawTxt = chObj.v[String(v)];
      if (!rawTxt) continue;
      const maxChars = isFirstChunk ? 340 : 720;
      const maxVerses = isFirstChunk ? 4 : 10;

      if (firstInPassage) {
        firstInPassage = false;
        if (pericopeObj && pericopeObj.title) {
          const pTxt = `${pericopeObj.title}.`;
          bufPieces.push({
            vid: "",
            domId: `day:p:${pericopeObj.idx}`,
            label: pericopeObj.title,
            text: pTxt,
          });
          bufTxt = bufTxt ? (bufTxt + " " + pTxt) : pTxt;
        }
        if (passageMeta && passageMeta.domId) {
          const hTxt = passageMeta.spoken || `${dispBook(book)}, capítulo ${ch}.`;
          bufPieces.push({
            vid: "",
            domId: passageMeta.domId,
            label: passageMeta.label || `${dispBook(book)} ${ch}`,
            text: hTxt,
          });
          bufTxt = bufTxt ? (bufTxt + " " + hTxt) : hTxt;
        } else {
          // Fluxo legado (ex.: Salmo & Proverbio modal ou capitulo canonico sem passage-head)
          const legacyPrefix = (pericopeStr ? `${pericopeStr}. ` : "") + `${dispBook(book)}, capítulo ${ch}. `;
          const piece = legacyPrefix + rawTxt;
          if (firstV === null) firstV = v;
          lastV = v;
          const vid = `${book}|${ch}|${v}`;
          bufVids.push(vid);
          bufPieces.push({ vid, domId: "", label: `${dispBook(book)} ${ch}.${v}`, text: piece });
          bufTxt = bufTxt ? (bufTxt + " " + piece) : piece;
          continue;
        }
      }

      if (bufVids.length > 0 && (bufTxt.length + 1 + rawTxt.length > maxChars || bufVids.length >= maxVerses)) {
        flush();
        isFirstChunk = false;
      }
      if (firstV === null) firstV = v;
      lastV = v;
      const vid = `${book}|${ch}|${v}`;
      bufVids.push(vid);
      bufPieces.push({ vid, domId: "", label: `${dispBook(book)} ${ch}.${v}`, text: rawTxt });
      bufTxt = bufTxt ? (bufTxt + " " + rawTxt) : rawTxt;
    }
    flush();
  }

  function buildDayAudioQueue(dayNum, depth = "full") {
    const d = DAYS[dayNum - 1];
    if (!d) return [];
    const era = META.eras[d.era - 1];
    const dev = d.dev;
    const dx = getDayExtra(d.day);
    const isEndOfEra = d.day === era.dayEnd;
    const eraPausa = isEndOfEra ? getEraPausa(d.era) : null;
    const q = [];

    // 1. Abertura do Dia (inclui titulo + subtitulo "Era X · Nome", alinhados 1:1 com o DOM)
    const headBuilt = buildTimingsFromSegments([
      { sel: '[data-audio-id="day:head"] .day-editorial-title', label: `Dia ${pad3(d.day)} · Abertura`, text: `Dia ${d.day}. ${d.title}.` },
      { sel: '[data-audio-id="day:head"] .day-editorial-sub', label: `Era ${era.roman} · ${era.name}`, text: `${eraSpokenLabel(era)}.` },
    ]);
    pushAudioSection(
      q,
      `Dia ${pad3(d.day)} · Abertura`,
      headBuilt.speakText,
      "day:head",
      dayNum,
      "abertura",
      { domTimings: headBuilt.domTimings }
    );

    if (depth === "5min") {
      // Modo 5 Minutos: todo o conteudo do dia corrido com mapeamento 1:1
      const q5Built = buildTimingsFromSegments([
        { sel: '[data-audio-id="study:quote"] .note-zone-head', label: `Versículo-Chave · ${dev.qr}`, text: `Versículo-chave, ${dev.qr}.` },
        { domId: "study:quote", label: `Versículo-Chave · ${dev.qr}`, text: stripOuterQuotes(dev.q) },
      ]);
      pushAudioSection(
        q,
        `Versículo-Chave · ${dev.qr}`,
        q5Built.speakText,
        "study:quote",
        dayNum,
        "5min",
        { domTimings: q5Built.domTimings }
      );
      if (dx && dx.ancora_graca) {
        const anc5Built = buildTimingsFromSegments([
          { sel: '[data-audio-id="study:ancora"] .anchor-kicker', label: "Frase-Âncora da Graça", text: "Frase-âncora da graça, por Paul David Tripp." },
          { sel: '[data-audio-id="study:ancora"] .anchor-quote', label: "Frase-Âncora da Graça", text: dx.ancora_graca },
        ]);
        pushAudioSection(
          q,
          "Frase-Âncora da Graça",
          anc5Built.speakText,
          "study:ancora",
          dayNum,
          "5min",
          { domTimings: anc5Built.domTimings }
        );
      }
      if (dx && dx.perola) {
        const pSegs = [
          { sel: '[data-audio-id="study:perola"] .pearl-meta', label: `Pérola Pastoral · ${dx.perola.autor}`, text: `Pérola pastoral, por ${dx.perola.autor}.` },
          { sel: '[data-audio-id="study:perola"] .pearl-title', label: dx.perola.titulo, text: `${dx.perola.titulo}.` },
        ];
        splitSentencesSmart(dx.perola.resumo || dx.perola.texto || "").forEach((sent, sIdx) => {
          pSegs.push({ sel: '[data-audio-id="study:perola"] .pearl-txt', sentIdx: sIdx, label: `Pérola Pastoral · ${dx.perola.autor}`, text: sent });
        });
        const pBuilt = buildTimingsFromSegments(pSegs);
        pushAudioSection(q, `Pérola Pastoral · ${dx.perola.autor}`, pBuilt.speakText, "study:perola", dayNum, "5min", { domTimings: pBuilt.domTimings });
      }
      if (dx && dx.exame_3d) {
        const exBuilt = buildTimingsFromSegments([
          { sel: '[data-audio-id="study:exame"] .sd-lbl', label: "Exame em 3 Dimensões", text: "Exame em três dimensões." },
          { sel: '[data-audio-id="study:exame"] .exame-item:nth-child(1)', label: "Exame · Mente", text: `Mente, o que crer: ${dx.exame_3d.pensar || ""}` },
          { sel: '[data-audio-id="study:exame"] .exame-item:nth-child(2)', label: "Exame · Coração", text: `Coração, o que sondar: ${dx.exame_3d.sentir || ""}` },
          { sel: '[data-audio-id="study:exame"] .exame-item:nth-child(3)', label: "Exame · Mãos", text: `Mãos, como viver hoje: ${dx.exame_3d.agir || ""}` },
        ]);
        pushAudioSection(q, "Exame em 3 Dimensões", exBuilt.speakText, "study:exame", dayNum, "5min", { domTimings: exBuilt.domTimings });
      } else {
        pushAudioSection(q, "Para Refletir e Agir", `Para refletir: ${dev.rfl}. Passo de ação hoje: ${dev.aco}`, "study:exame", dayNum, "5min");
      }
      pushAudioSection(q, "Oração do Dia", `Oração do dia. ${dev.ora}`, "study:ora", dayNum, "5min");
      return q;
    }

    // 2. Modo Integral: segue exatamente a ordem visual de buildDayReadingPlan(d) de cima para baixo
    const readingPlan = buildDayReadingPlan(d);
    let pendingPericope = null;
    readingPlan.forEach((entry) => {
      if (entry.kind === "bookIntro") {
        const bi = META.booksIntro[entry.book];
        if (!bi) return;
        const biDom = `day:bi:${entry.idx}`;
        const biSegs = [
          { domId: biDom, biSeg: 0, label: `Introdução · ${dispBook(entry.book)}`, text: `Introdução a ${dispBook(entry.book)}.` },
          { domId: biDom, biSeg: 1, label: `Introdução · ${dispBook(entry.book)}`, text: `Autor: ${bi.author}.` },
          { domId: biDom, biSeg: 2, label: `Introdução · ${dispBook(entry.book)}`, text: `Data: ${spokenDateText(bi.date)}.` },
          { domId: biDom, biSeg: 3, label: `Introdução · ${dispBook(entry.book)}`, text: `Contexto: ${bi.audience}.` },
          { domId: biDom, biSeg: 4, label: `Introdução · ${dispBook(entry.book)}`, text: `Tema central: ${bi.theme}.` },
        ];
        const redSents = splitSentencesSmart(bi.redemption || "");
        if (redSents.length <= 1) {
          biSegs.push({ domId: biDom, biSeg: 5, label: `Introdução · ${dispBook(entry.book)}`, text: `Na história da redenção: ${bi.redemption}` });
        } else {
          biSegs.push({ sel: `[data-audio-id="${biDom}"] [data-bi-seg="5"] strong`, label: `Introdução · ${dispBook(entry.book)}`, text: "Na história da redenção:" });
          redSents.forEach((sent, sIdx) => {
            biSegs.push({ sel: `[data-audio-id="${biDom}"] .bi-red-txt`, sentIdx: sIdx, label: `Introdução · ${dispBook(entry.book)}`, text: sent });
          });
        }
        const biBuilt = buildTimingsFromSegments(biSegs);
        pushAudioSection(
          q,
          `Introdução · ${dispBook(entry.book)}`,
          biBuilt.speakText,
          biDom,
          dayNum,
          "intro",
          { domTimings: biBuilt.domTimings }
        );
        return;
      }
      if (entry.kind === "pericope") {
        pendingPericope = { idx: entry.idx, title: entry.title };
        return;
      }
      const it = entry.item;
      const chObj = NVT[it.b] && NVT[it.b][String(it.c)];
      if (!chObj) return;
      const vKeys = Object.keys(chObj.v).map(Number).sort((a, b) => a - b);
      const start = it.v1 != null ? it.v1 : vKeys[0];
      const end = it.v2 != null ? it.v2 : vKeys[vKeys.length - 1];
      pushVerseParagraphs(q, it.b, it.c, start, end, dayNum, pendingPericope, {
        domId: `day:ph:${entry.idx}`,
        label: it.h,
        spoken: spokenPassageHeader(it),
      });
      pendingPericope = null;
    });

    // 3. Estudo Biblico & Teologia + Altar Diario (100% na ordem visual de cima para baixo)
    const studyHeadBuilt = buildTimingsFromSegments([
      { domId: "study:kicker", label: `Estudo · ${dev.qr}`, text: "Estudo bíblico e devocional." },
      { domId: "study:title", label: `Estudo · ${dev.qr}`, text: `${d.title}.` },
      { domId: "study:quote", label: `Estudo · ${dev.qr}`, text: `Versículo-chave, ${dev.qr}: ${stripOuterQuotes(dev.q)}` },
    ]);
    pushAudioSection(
      q,
      `Estudo · ${dev.qr}`,
      studyHeadBuilt.speakText,
      "study:quote",
      dayNum,
      "estudo",
      { domTimings: studyHeadBuilt.domTimings }
    );
    if (dev.fio) {
      pushAudioSection(q, "Fio da Redenção e Contexto", `Fio da redenção e contexto. ${dev.fio}`, "study:fio", dayNum, "estudo");
    }
    if (dev.lex) {
      const lexSegs = [{ sel: '[data-audio-id="study:lex"] .sd-lex-lbl', label: "Palavra no Original", text: "Palavra no original." }];
      splitSentencesSmart(dev.lex).forEach((sent, sIdx) => {
        lexSegs.push({ sel: '[data-audio-id="study:lex"] .sd-lex-body', sentIdx: sIdx, label: "Palavra no Original", text: sent });
      });
      const lexBuilt = buildTimingsFromSegments(lexSegs);
      pushAudioSection(q, "Palavra no Original", lexBuilt.speakText, "study:lex", dayNum, "estudo", { domTimings: lexBuilt.domTimings });
    }
    if (dev.exp) {
      pushAudioSection(q, "Explicando a Palavra", `Explicando a Palavra. ${dev.exp}`, "study:exp", dayNum, "estudo");
    }
    if (dev.cri) {
      pushAudioSection(q, "Cristo na Passagem", `Cristo na passagem. ${dev.cri}`, "study:cri", dayNum, "estudo");
    }
    if (dx && dx.perola) {
      const pSegs = [
        { sel: '[data-audio-id="study:perola"] .pearl-meta', label: `Pérola Pastoral · ${dx.perola.autor}`, text: `Pérola pastoral, por ${dx.perola.autor}.` },
        { sel: '[data-audio-id="study:perola"] .pearl-title', label: dx.perola.titulo, text: `${dx.perola.titulo}.` },
      ];
      splitSentencesSmart(dx.perola.resumo || dx.perola.texto || "").forEach((sent, sIdx) => {
        pSegs.push({ sel: '[data-audio-id="study:perola"] .pearl-txt', sentIdx: sIdx, label: `Pérola Pastoral · ${dx.perola.autor}`, text: sent });
      });
      const pBuilt = buildTimingsFromSegments(pSegs);
      pushAudioSection(
        q,
        `Pérola Pastoral · ${dx.perola.autor}`,
        pBuilt.speakText,
        "study:perola",
        dayNum,
        "estudo",
        { domTimings: pBuilt.domTimings }
      );
    }
    if (dx && dx.ancora_graca) {
      const ancBuilt = buildTimingsFromSegments([
        { domId: "study:altar", label: "Altar Diário", text: "Altar diário, aplicação prática." },
        { sel: '[data-audio-id="study:ancora"] .anchor-kicker', label: "Frase-Âncora da Graça", text: "Frase-âncora da graça, por Paul David Tripp." },
        { sel: '[data-audio-id="study:ancora"] .anchor-quote', label: "Frase-Âncora da Graça", text: dx.ancora_graca },
      ]);
      pushAudioSection(
        q,
        "Frase-Âncora da Graça",
        ancBuilt.speakText,
        "study:ancora",
        dayNum,
        "devocional",
        { domTimings: ancBuilt.domTimings }
      );
    }
    if (dev.lic && dev.lic.length) {
      const licSegs = [{ sel: '[data-audio-id="study:lic"] .sd-lbl', label: "Três Lições Práticas", text: "Três lições práticas." }];
      dev.lic.forEach((l, i) => {
        licSegs.push({ sel: `[data-audio-id="study:lic"] li:nth-child(${i + 1})`, label: `Lição ${i + 1}`, text: `Lição ${i + 1}: ${l}` });
      });
      const licBuilt = buildTimingsFromSegments(licSegs);
      pushAudioSection(q, "Três Lições Práticas", licBuilt.speakText, "study:lic", dayNum, "devocional", { domTimings: licBuilt.domTimings });
    }
    if (dev.apl) {
      pushAudioSection(q, "Vida Cristã e Aplicação", `Vida cristã e aplicação. ${dev.apl}`, "study:apl", dayNum, "devocional");
    }
    if (dx && dx.exame_3d) {
      const exBuilt = buildTimingsFromSegments([
        { sel: '[data-audio-id="study:exame"] .sd-lbl', label: "Exame em 3 Dimensões", text: "Exame em três dimensões." },
        { sel: '[data-audio-id="study:exame"] .exame-item:nth-child(1)', label: "Exame · Mente", text: `Mente, o que crer: ${dx.exame_3d.pensar || ""}` },
        { sel: '[data-audio-id="study:exame"] .exame-item:nth-child(2)', label: "Exame · Coração", text: `Coração, o que sondar: ${dx.exame_3d.sentir || ""}` },
        { sel: '[data-audio-id="study:exame"] .exame-item:nth-child(3)', label: "Exame · Mãos", text: `Mãos, como viver hoje: ${dx.exame_3d.agir || ""}` },
      ]);
      pushAudioSection(q, "Exame em 3 Dimensões", exBuilt.speakText, "study:exame", dayNum, "devocional", { domTimings: exBuilt.domTimings });
    } else if (dev.rfl || dev.aco) {
      pushAudioSection(q, "Reflexão e Ação", `Para refletir: ${dev.rfl || ""}. Passo de ação hoje: ${dev.aco || ""}`, "study:exame", dayNum, "devocional");
    }
    if (dev.ora) {
      pushAudioSection(q, "Oração do Dia", `Oração do dia. ${dev.ora}`, "study:ora", dayNum, "devocional");
    }
    if (eraPausa) {
      pushAudioSection(
        q,
        `Pausa da Era ${era.roman}`,
        `Fechamento da Era ${era.era}, pausa e consolidação. ${eraPausa.title}. ${eraPausa.relembrar}`,
        "study:pausa",
        dayNum,
        "devocional"
      );
    }

    return q;
  }

  function countDayAudioStats(dayNum, depth = "full") {
    const q = buildDayAudioQueue(dayNum, depth);
    let words = 0;
    let verses = 0;
    let studyBlocks = 0;
    q.forEach((item) => {
      words += String(item.speakText || "").split(/\s+/).filter(Boolean).length;
      if (item.vids && item.vids.length) verses += item.vids.length;
      else if (item.vid) verses++;
      else if (item.sectionTag === "estudo" || item.sectionTag === "devocional" || item.sectionTag === "5min") studyBlocks++;
    });
    const mins = Math.max(1, Math.round(words / (145 * (state.audioRate || 1.0))));
    return { totalItems: q.length, verses, studyBlocks, mins };
  }

  function buildChapterAudioQueue(book, ch) {
    const chObj = NVT[book] && NVT[book][String(ch)];
    if (!chObj) return [];
    const vKeys = Object.keys(chObj.v).map(Number).sort((a, b) => a - b);
    const q = [];
    pushVerseParagraphs(q, book, ch, vKeys[0], vKeys[vKeys.length - 1], META.bookChDay[book + "|" + ch] || 1);
    return q;
  }

  const APP_VERSION = "4.6.2";
  const WEB_GEMINI_KEY_STORAGE = "biblia_viva_gemini_key";
  const WEB_GEMINI_MODEL_STORAGE = "biblia_viva_gemini_model";
  const R2_AUDIO_URL_STORAGE = "biblia_viva_r2_url";
  const R2_AUDIO_BASE_URL = "";
  const PIPER_ESM_URL = "https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.4/+esm";
  const DEFAULT_PIPER_VOICE = "piper:pt_BR-miro-high";
  const PIPER_FREE_VOICES = [
    {
      id: "piper:pt_BR-miro-high",
      modelId: "pt_BR-miro-high",
      shortName: "Miro",
      label: "Miro (Masculina, Alta Definição)",
      tier: "neural_free",
      onnxUrl: "https://huggingface.co/OpenVoiceOS/pipertts_pt-BR_miro/resolve/main/miro_pt-BR.onnx",
      jsonUrl: "https://huggingface.co/OpenVoiceOS/pipertts_pt-BR_miro/resolve/main/miro_pt-BR.onnx.json",
    },
    {
      id: "piper:pt_BR-dii-high",
      modelId: "pt_BR-dii-high",
      shortName: "Dii",
      label: "Dii (Feminina, Alta Definição)",
      tier: "neural_free",
      onnxUrl: "https://huggingface.co/OpenVoiceOS/pipertts_pt-BR_dii/resolve/main/dii_pt-BR.onnx",
      jsonUrl: "https://huggingface.co/OpenVoiceOS/pipertts_pt-BR_dii/resolve/main/dii_pt-BR.onnx.json",
    },
    {
      id: "piper:pt_BR-helena-medium",
      modelId: "pt_BR-helena-medium",
      shortName: "Helena",
      label: "Helena (Feminina, clara e natural)",
      tier: "neural_free",
      onnxUrl: "https://huggingface.co/brunodbarros/piper-tts-pt_BR-helena-medium/resolve/main/pt_BR-helena-medium.onnx",
      jsonUrl: "https://huggingface.co/brunodbarros/piper-tts-pt_BR-helena-medium/resolve/main/pt_BR-helena-medium.onnx.json",
    },
    {
      id: "piper:pt_BR-faber-medium",
      modelId: "pt_BR-faber-medium",
      shortName: "Faber",
      label: "Faber (Masculina, calma e clássica)",
      tier: "neural_free",
    },
    {
      id: "piper:pt_BR-cadu-medium",
      modelId: "pt_BR-cadu-medium",
      shortName: "Cadu",
      label: "Cadu (Masculina, firme e narrativa)",
      tier: "neural_free",
      onnxUrl: "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium/pt_BR-cadu-medium.onnx",
      jsonUrl: "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium/pt_BR-cadu-medium.onnx.json",
    },
    {
      id: "piper:pt_BR-jeff-medium",
      modelId: "pt_BR-jeff-medium",
      shortName: "Jeff",
      label: "Jeff (Masculina, quente e expressiva)",
      tier: "neural_free",
      onnxUrl: "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/jeff/medium/pt_BR-jeff-medium.onnx",
      jsonUrl: "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/jeff/medium/pt_BR-jeff-medium.onnx.json",
    },
    {
      id: "piper:pt_BR-sage_13364-medium",
      modelId: "pt_BR-sage_13364-medium",
      shortName: "Sage",
      label: "Sage (Feminina, suave e devocional)",
      tier: "neural_free",
      onnxUrl: "https://huggingface.co/srxz/sage-voice-pt-br/resolve/main/pt_BR-sage_13364-medium.onnx",
      jsonUrl: "https://huggingface.co/srxz/sage-voice-pt-br/resolve/main/pt_BR-sage_13364-medium.onnx.json",
    },
    {
      id: "piper:pt_BR-edresson-low",
      modelId: "pt_BR-edresson-low",
      shortName: "Edresson",
      label: "Edresson (Masculina, leve e rápida)",
      tier: "neural_free",
    },
  ];
  let piperWorker = null;
  let piperWorkerModelId = "";
  let piperReqSeq = 0;
  const piperPendingReqs = new Map();
  let testVoiceSeq = 0;
  let piperReadyNotified = false;

  function canRunPiperWasm() {
    return typeof window !== "undefined" && !!window.isSecureContext && /^https?:$/i.test(location.protocol || "");
  }

  function getActivePiperVoice() {
    const hit = PIPER_FREE_VOICES.find((v) => v.id === state.audioVoice);
    return hit || PIPER_FREE_VOICES[0];
  }
  const WEB_GEMINI_MODELS = [
    "gemini-3.8-flash-lite-tts",
    "gemini-3.8-flash-tts",
    "gemini-2.5-flash-preview-tts",
  ];
  const PTBR_STUDIO_STYLE =
    "warm, calm Brazilian Portuguese devotional audiobook narrator with authentic Brazil accent, " +
    "natural breathing pauses, flowing uninterrupted reading, never European Portuguese";
  const WEB_STUDIO_VOICES = [
    { id: "gemini:Orus",         label: "Orus (Masculina, grave e firme)",       tier: "studio" },
    { id: "gemini:Charon",       label: "Charon (Masculina, calma e profunda)",  tier: "studio" },
    { id: "gemini:Alnilam",      label: "Alnilam (Masculina, narrador clássico)",tier: "studio" },
    { id: "gemini:Enceladus",    label: "Enceladus (Masculina, suave e serena)", tier: "studio" },
    { id: "gemini:Iapetus",      label: "Iapetus (Masculina, clara e natural)",  tier: "studio" },
    { id: "gemini:Fenrir",       label: "Fenrir (Masculina, expressiva)",        tier: "studio" },
    { id: "gemini:Aoede",        label: "Aoede (Feminina, quente e acolhedora)", tier: "studio" },
    { id: "gemini:Kore",         label: "Kore (Feminina, serena e clara)",       tier: "studio" },
    { id: "gemini:Sulafat",      label: "Sulafat (Feminina, suave e devocional)",tier: "studio" },
    { id: "gemini:Vindemiatrix", label: "Vindemiatrix (Feminina, gentil)",       tier: "studio" },
    { id: "gemini:Leda",         label: "Leda (Feminina, jovem e leve)",         tier: "studio" },
    { id: "gemini:Callirrhoe",   label: "Callirrhoe (Feminina, fluida)",         tier: "studio" },
  ];
  let webAudioEl = null;
  let webAudioUrl = "";
  let webAudioProgTimer = null;
  let webSpeechProgTimer = null;
  let sharedWebAudioEl = null;
  let webAudioUnlocked = false;
  let lastWebGeminiStatus = "";
  let pinnedWebGeminiModel = "";
  let prefetchedUid = "";
  let prefetchCallsCount = 0;
  let dayDownloadState = { active: false, cancel: false, dayNum: 0, done: 0, total: 0 };
  const webAudioBlobCache = new Map();
  const webAudioInFlight = new Map();
  const wavTimingByBlob = new WeakMap();
  const exactTimingsByBlob = new WeakMap();
  const IDB_AUDIO_NAME = "biblia_audio_cache_v1";
  const IDB_AUDIO_STORE = "clips";
  let deferredInstallPrompt = null;
  let pwaSwReg = null;
  let pwaReloading = false;

  function showPwaUpdateBanner() {
    const el = $("notif-preview-banner");
    if (!el) return;
    el.innerHTML = `
      <div class="npb-top">
        <span class="npb-app">${I.download} Nova atualização pronta</span>
        <button class="npb-close" id="npb-close-btn" aria-label="Fechar">${I.x}</button>
      </div>
      <div class="npb-title">Bíblia Viva atualizada</div>
      <div class="npb-body">Melhorias carregadas em segundo plano. Seu progresso e anotações continuam 100% salvos.</div>
      <div class="npb-acts">
        <button class="npb-btn primary" id="npb-act1">Atualizar agora</button>
      </div>`;
    el.classList.remove("hidden");
    clearTimeout(previewTimer);
    $("npb-close-btn").onclick = () => el.classList.add("hidden");
    $("npb-act1").onclick = () => {
      try { sessionStorage.setItem("biblia_just_updated", "1"); } catch (_) {}
      location.reload();
    };
  }

  function handlePwaUpdateDetected() {
    if (pwaReloading) return;
    const isBusy = audio.playing || (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName));
    let alreadyAutoReloaded = false;
    try { alreadyAutoReloaded = sessionStorage.getItem("biblia_sw_reloaded") === APP_VERSION; } catch (_) {}
    if (!isBusy && !alreadyAutoReloaded) {
      pwaReloading = true;
      try {
        sessionStorage.setItem("biblia_sw_reloaded", APP_VERSION);
        sessionStorage.setItem("biblia_just_updated", "1");
      } catch (_) {}
      location.reload();
    } else {
      showPwaUpdateBanner();
    }
  }

  async function checkForPwaUpdateNow(manual = false) {
    if (window.AndroidBridge || !("serviceWorker" in navigator)) return;
    if (manual && navigator.onLine === false) {
      toast("Sem internet para verificar atualização agora");
      return;
    }
    try {
      const reg = pwaSwReg || await navigator.serviceWorker.getRegistration();
      if (!reg) {
        if (manual) location.reload();
        return;
      }
      pwaSwReg = reg;
      if (manual) toast("Verificando atualização...");
      await reg.update();
      if (reg.waiting) {
        reg.waiting.postMessage({ type: "SKIP_WAITING" });
        showPwaUpdateBanner();
        return;
      }
      if (reg.installing) {
        reg.installing.addEventListener("statechange", () => {
          if (reg.installing && reg.installing.state === "installed" && navigator.serviceWorker.controller) {
            handlePwaUpdateDetected();
          }
        });
        return;
      }
      if (manual) toast("Você já está na versão mais recente (v" + APP_VERSION + ")");
    } catch (_) {
      if (manual) toast("Não foi possível verificar agora");
    }
  }

  function unlockSharedWebAudio() {
    if (window.AndroidBridge) return;
    if (!sharedWebAudioEl) {
      sharedWebAudioEl = new Audio();
      sharedWebAudioEl.preload = "auto";
      sharedWebAudioEl.setAttribute("playsinline", "");
    }
    if (!webAudioUnlocked) {
      webAudioUnlocked = true;
      try {
        // WAV silencioso minimo (46 bytes) para liberar autoplay no iOS Safari / Android Chrome no toque
        sharedWebAudioEl.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
        const pr = sharedWebAudioEl.play();
        if (pr && pr.then) pr.then(() => { try { sharedWebAudioEl.pause(); } catch (_) {} }).catch(() => {});
      } catch (_) {}
    }
  }

  function getPinnedWebGeminiModel() {
    if (pinnedWebGeminiModel) return pinnedWebGeminiModel;
    try {
      const saved = String(localStorage.getItem(WEB_GEMINI_MODEL_STORAGE) || "").trim();
      if (saved && WEB_GEMINI_MODELS.includes(saved)) {
        pinnedWebGeminiModel = saved;
        return saved;
      }
    } catch (_) {}
    return "";
  }

  function setPinnedWebGeminiModel(model) {
    pinnedWebGeminiModel = String(model || "").trim();
    try {
      if (pinnedWebGeminiModel) localStorage.setItem(WEB_GEMINI_MODEL_STORAGE, pinnedWebGeminiModel);
      else localStorage.removeItem(WEB_GEMINI_MODEL_STORAGE);
    } catch (_) {}
  }

  function getR2AudioBaseUrl() {
    try {
      const ov = String((window.BIBLIA_R2_AUDIO_URL || localStorage.getItem(R2_AUDIO_URL_STORAGE) || R2_AUDIO_BASE_URL || "")).trim();
      return ov.replace(/\/+$/, "");
    } catch (_) {
      return String(R2_AUDIO_BASE_URL || "").replace(/\/+$/, "");
    }
  }

  function hashAudioCacheKey(voiceId, text, modelTag = "") {
    const m = String(modelTag || getPinnedWebGeminiModel() || WEB_GEMINI_MODELS[0]).trim();
    const s = `v456|${m}|${voiceId}|${text}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619);
      h2 = Math.imul(h2 ^ (c + i), 2246822519);
    }
    return ((h1 >>> 0).toString(16) + "_" + (h2 >>> 0).toString(16) + "_" + s.length);
  }

  function idbAudioOpen() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") { reject(new Error("no-idb")); return; }
      const req = indexedDB.open(IDB_AUDIO_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_AUDIO_STORE)) db.createObjectStore(IDB_AUDIO_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("idb-err"));
    });
  }

  function idbAudioGetEntry(key) {
    return idbAudioOpen().then((db) => new Promise((resolve) => {
      const tx = db.transaction(IDB_AUDIO_STORE, "readonly");
      const req = tx.objectStore(IDB_AUDIO_STORE).get(key);
      req.onsuccess = () => {
        const v = req.result || null;
        db.close();
        if (v instanceof Blob) {
          resolve({ blob: v, exactTimings: null, durationMs: 0 });
        } else if (v && v.blob instanceof Blob) {
          resolve({
            blob: v.blob,
            exactTimings: Array.isArray(v.exactTimings) ? v.exactTimings : null,
            durationMs: Number(v.durationMs) || 0,
          });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => { db.close(); resolve(null); };
    })).catch(() => null);
  }

  function idbAudioGet(key) {
    return idbAudioGetEntry(key).then((entry) => (entry && entry.blob instanceof Blob ? entry.blob : null));
  }

  function idbAudioPutEntry(key, entry) {
    idbAudioOpen().then((db) => {
      const tx = db.transaction(IDB_AUDIO_STORE, "readwrite");
      tx.objectStore(IDB_AUDIO_STORE).put(entry, key);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    }).catch(() => {});
  }

  function idbAudioPut(key, blob) {
    idbAudioPutEntry(key, blob);
  }

  function isGoogleTranslatorVoice(v) {
    const name = String((v && v.name) || v || "").toLowerCase();
    return /google\s*(portugu[êe]s|brasil|brazil)/i.test(name);
  }

  function scorePtBrVoice(v) {
    const name = String(v.name || "").toLowerCase();
    const lang = String(v.lang || "").toLowerCase();
    if (!/pt[-_]br/.test(lang)) return -100;
    if (isGoogleTranslatorVoice(v)) return -999; // Banida: voz robotica da mulher do Google Tradutor
    let sc = 10;
    if (/natural|neural|online|enhanced|premium/.test(name)) sc += 60;
    if (/thalita|francisca|antonio|antônio|luciana|felipe|joana|brenda|donato|fabio|giovanna|humberto|julio|leila|leticia|manuela|nicolau|valerio|yara/.test(name)) sc += 30;
    if (/apple|siri|microsoft/.test(name)) sc += 15;
    if (v.localService === false) sc += 8;
    return sc;
  }

  function getRankedPtBrWebVoices() {
    if (typeof window.speechSynthesis === "undefined" || !window.speechSynthesis.getVoices) return [];
    const all = window.speechSynthesis.getVoices() || [];
    return all
      .filter((v) => /pt[-_]BR/i.test(v.lang || "") && !isGoogleTranslatorVoice(v))
      .sort((a, b) => scorePtBrVoice(b) - scorePtBrVoice(a));
  }

  function getWebGeminiKey() {
    try { return String(localStorage.getItem(WEB_GEMINI_KEY_STORAGE) || "").trim(); } catch (_) { return ""; }
  }
  function setWebGeminiKey(k) {
    try {
      const clean = String(k || "").trim();
      const prev = getWebGeminiKey();
      if (clean !== prev) setPinnedWebGeminiModel("");
      if (clean) localStorage.setItem(WEB_GEMINI_KEY_STORAGE, clean);
      else localStorage.removeItem(WEB_GEMINI_KEY_STORAGE);
    } catch (_) {}
  }

  function hasStudioOrR2Audio() {
    return canRunPiperWasm() || !!getR2AudioBaseUrl();
  }
  function isStandalonePwa() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  }
  function isIosDevice() {
    return /iPad|iPhone|iPod/i.test(navigator.userAgent || "")
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function canShowInstallRow() {
    return !window.AndroidBridge && !isStandalonePwa() && /^https?:$/i.test(location.protocol || "");
  }

  function measurePcm16SilenceBounds(pcm, sampleRate, channels, bitsPerSample) {
    if (!pcm || !pcm.length || bitsPerSample !== 16 || sampleRate < 8000 || channels < 1 || channels > 2) {
      return { leadMs: 70, trailMs: 90 };
    }
    const frameBytes = channels * 2;
    const winFrames = Math.max(1, Math.floor(sampleRate / 100)); // janela de 10ms
    const winBytes = winFrames * frameBytes;
    const dv = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength);
    let leadWin = 0;
    const maxHeadOff = Math.min(pcm.byteLength, winBytes * 45);
    for (let off = 0; off + winBytes <= maxHeadOff; off += winBytes) {
      let peak = 0;
      for (let i = off; i + 1 < off + winBytes; i += frameBytes) {
        const a = Math.abs(dv.getInt16(i, true));
        if (a > peak) peak = a;
      }
      if (peak >= 360) break;
      leadWin++;
    }
    let trailWin = 0;
    const minTailOff = Math.max(0, pcm.byteLength - winBytes * 55);
    for (let off = pcm.byteLength - winBytes; off >= minTailOff; off -= winBytes) {
      let peak = 0;
      for (let i = off; i + 1 < off + winBytes; i += frameBytes) {
        const a = Math.abs(dv.getInt16(i, true));
        if (a > peak) peak = a;
      }
      if (peak >= 360) break;
      trailWin++;
    }
    return {
      leadMs: Math.min(420, leadWin * 10),
      trailMs: Math.min(550, trailWin * 10),
    };
  }

  async function ensureWavTiming(blob) {
    if (!blob) return { leadMs: 70, trailMs: 90 };
    if (wavTimingByBlob.has(blob)) return wavTimingByBlob.get(blob);
    try {
      const ab = await blob.arrayBuffer();
      const raw = new Uint8Array(ab);
      if (raw.length > 44 && raw[0] === 0x52 && raw[1] === 0x49 && raw[2] === 0x46 && raw[3] === 0x46) {
        const dv = new DataView(ab);
        const channels = dv.getUint16(22, true);
        const sampleRate = dv.getUint32(24, true);
        const bitsPerSample = dv.getUint16(34, true);
        const pcm = raw.subarray(44);
        const meta = measurePcm16SilenceBounds(pcm, sampleRate, channels, bitsPerSample);
        wavTimingByBlob.set(blob, meta);
        return meta;
      }
    } catch (_) {}
    const fb = { leadMs: 70, trailMs: 90 };
    wavTimingByBlob.set(blob, fb);
    return fb;
  }

  function buildWavBlobFromBase64(b64, mimeType) {
    const bin = atob(b64);
    const raw = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
    if (mimeType && /mpeg|mp3/i.test(mimeType)) {
      return new Blob([raw], { type: "audio/mpeg" });
    }
    let channels = 1;
    const rateMatch = /rate=(\d+)/i.exec(String(mimeType || ""));
    let sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    let bitsPerSample = 16;
    let pcmOffset = 0;
    let pcmLen = raw.length;

    // Normaliza tambem WAV de streaming cujo header RIFF pode vir com dataSize=0
    if (raw.length > 44 && raw[0] === 0x52 && raw[1] === 0x49 && raw[2] === 0x46 && raw[3] === 0x46) {
      const dv = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
      let pos = 12;
      while (pos + 8 <= raw.length) {
        const tag = String.fromCharCode(raw[pos], raw[pos + 1], raw[pos + 2], raw[pos + 3]);
        const sz = dv.getUint32(pos + 4, true);
        if (tag === "fmt " && pos + 24 <= raw.length) {
          const ch = dv.getUint16(pos + 10, true);
          const sr = dv.getUint32(pos + 12, true);
          const bps = dv.getUint16(pos + 22, true);
          if (ch >= 1 && ch <= 2) channels = ch;
          if (sr >= 8000 && sr <= 48000) sampleRate = sr;
          if (bps === 8 || bps === 16 || bps === 24) bitsPerSample = bps;
        } else if (tag === "data") {
          pcmOffset = pos + 8;
          pcmLen = raw.length - pcmOffset;
          break;
        }
        if (sz <= 0 || pos + 8 + sz > raw.length) break;
        pos += 8 + sz + (sz & 1);
      }
    }

    const pcm = raw.subarray(pcmOffset, pcmOffset + pcmLen);
    const byteRate = sampleRate * channels * (bitsPerSample / 8);
    const blockAlign = channels * (bitsPerSample / 8);
    const hdr = new ArrayBuffer(44);
    const v = new DataView(hdr);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, "RIFF");
    v.setUint32(4, 36 + pcm.length, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, channels, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, byteRate, true);
    v.setUint16(32, blockAlign, true);
    v.setUint16(34, bitsPerSample, true);
    writeStr(36, "data");
    v.setUint32(40, pcm.length, true);
    const blob = new Blob([hdr, pcm], { type: "audio/wav" });
    wavTimingByBlob.set(blob, measurePcm16SilenceBounds(pcm, sampleRate, channels, bitsPerSample));
    return blob;
  }

  function sleepCancelable(ms, shouldCancel) {
    return new Promise((resolve, reject) => {
      if (shouldCancel && shouldCancel()) { reject(new Error("cancelled")); return; }
      const t = setTimeout(() => {
        if (shouldCancel && shouldCancel()) reject(new Error("cancelled"));
        else resolve();
      }, ms);
      if (shouldCancel) {
        const iv = setInterval(() => {
          if (shouldCancel()) {
            clearTimeout(t);
            clearInterval(iv);
            reject(new Error("cancelled"));
          }
        }, 120);
        setTimeout(() => clearInterval(iv), ms + 60);
      }
    });
  }

  async function tryFetchR2AudioBlob(r2Meta, voiceName) {
    const base = getR2AudioBaseUrl();
    if (!base || !r2Meta || !r2Meta.dayNum || r2Meta.blockIdx == null) return null;
    const slug = String(voiceName || "Orus").toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const dayStr = String(r2Meta.dayNum).padStart(3, "0");
    const blkStr = String(r2Meta.blockIdx).padStart(2, "0");
    const url = `${base}/${slug}/d${dayStr}_${blkStr}.opus`;
    try {
      const res = await fetch(url, { mode: "cors", cache: "force-cache" });
      if (!res.ok) return null;
      const blob = await res.blob();
      if (blob && blob.size > 256) return blob;
    } catch (_) {}
    return null;
  }

  async function callSingleGeminiModelWithBackoff(model, cleanText, voiceName, apiKey, opts = {}) {
    const isLegacy25 = model.startsWith("gemini-2.5");
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const part = isLegacy25
      ? { text: `Leia em português do Brasil com sotaque brasileiro natural e voz calma, sem comentar nada além do texto: ${cleanText}` }
      : { text: cleanText, speechMetadata: { style: PTBR_STUDIO_STYLE } };
    const body = {
      contents: [{ parts: [part] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        temperature: 0.2,
        speechConfig: {
          languageCode: "pt-BR",
          voiceConfig: { prebuiltVoiceConfig: { voiceName } },
        },
      },
    };
    const delays = Array.isArray(opts.retryDelaysMs) ? opts.retryDelaysMs : [3000, 7000];
    let lastErr = null;
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      if (opts.shouldCancel && opts.shouldCancel()) throw new Error("cancelled");
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          let errDetail = `HTTP ${res.status}`;
          try {
            const ej = await res.json();
            if (ej && ej.error && ej.error.message) errDetail = `HTTP ${res.status}: ${ej.error.message.slice(0, 90)}`;
          } catch (_) {}
          const e = new Error(errDetail);
          e.httpCode = res.status;
          // 400/401/403/404 nao fazem retry; 404 permite tentar o proximo modelo na descoberta inicial
          if (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 404) throw e;
          lastErr = e;
          if (attempt < delays.length) {
            await sleepCancelable(delays[attempt], opts.shouldCancel);
            continue;
          }
          throw e;
        }
        const data = await res.json();
        const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
        const inline = parts.find((p) => p && (p.inlineData || p.inline_data));
        const inObj = inline && (inline.inlineData || inline.inline_data);
        if (!inObj || !inObj.data) {
          const e = new Error("Sem áudio na resposta");
          lastErr = e;
          if (attempt < delays.length) {
            await sleepCancelable(delays[attempt], opts.shouldCancel);
            continue;
          }
          throw e;
        }
        return buildWavBlobFromBase64(inObj.data, inObj.mimeType || inObj.mime_type || "audio/L16;rate=24000");
      } catch (err) {
        if (err && err.message === "cancelled") throw err;
        if (err && (err.httpCode === 400 || err.httpCode === 401 || err.httpCode === 403 || err.httpCode === 404)) throw err;
        lastErr = err;
        if (attempt < delays.length) {
          await sleepCancelable(delays[attempt], opts.shouldCancel);
          continue;
        }
        throw err;
      }
    }
    throw (lastErr || new Error("Falha ao gerar voz humana"));
  }

  async function fetchGeminiWavBlob(text, voiceId, apiKey, opts = {}) {
    const cleanText = String(text || "").trim();
    const voiceName = String(voiceId || "gemini:Orus").replace(/^gemini:/, "");
    const lockedModel = getPinnedWebGeminiModel();
    const modelForLookup = lockedModel || WEB_GEMINI_MODELS[0];
    const cKey = hashAudioCacheKey(voiceName, cleanText, modelForLookup);
    if (webAudioBlobCache.has(cKey)) return webAudioBlobCache.get(cKey);
    if (webAudioInFlight.has(cKey)) return webAudioInFlight.get(cKey);

    const job = (async () => {
      const fromIdb = await idbAudioGet(cKey);
      if (fromIdb) {
        webAudioBlobCache.set(cKey, fromIdb);
        return fromIdb;
      }
      // Camada 2: Catalogo estatico Cloudflare R2 (zero chave quando configurado)
      if (opts && opts.r2Meta) {
        const r2Blob = await tryFetchR2AudioBlob(opts.r2Meta, voiceName);
        if (r2Blob) {
          const r2Key = hashAudioCacheKey(voiceName, cleanText, "r2");
          webAudioBlobCache.set(cKey, r2Blob);
          webAudioBlobCache.set(r2Key, r2Blob);
          idbAudioPut(cKey, r2Blob);
          lastWebGeminiStatus = "Ativo · Estúdio CDN (pt-BR)";
          return r2Blob;
        }
      }
      if (!apiKey) throw new Error("Chave Gemini ausente");

      // Camada 3: Modelo unico travado (nunca troca de modelo em 429; so avanca na descoberta inicial em 404)
      const candidates = lockedModel ? [lockedModel] : WEB_GEMINI_MODELS;
      let lastErr = null;
      for (const model of candidates) {
        try {
          const blob = await callSingleGeminiModelWithBackoff(model, cleanText, voiceName, apiKey, opts);
          if (!lockedModel) setPinnedWebGeminiModel(model);
          const actualKey = hashAudioCacheKey(voiceName, cleanText, model);
          webAudioBlobCache.set(actualKey, blob);
          webAudioBlobCache.set(cKey, blob);
          if (webAudioBlobCache.size > 36) {
            const oldest = webAudioBlobCache.keys().next().value;
            webAudioBlobCache.delete(oldest);
          }
          idbAudioPut(actualKey, blob);
          lastWebGeminiStatus = `Ativo · ${model.replace(/-tts$/, "")} (pt-BR)`;
          return blob;
        } catch (err) {
          lastErr = err;
          if (err && err.httpCode === 404 && !lockedModel) {
            continue;
          }
          throw err;
        }
      }
      throw (lastErr || new Error("Falha ao gerar voz humana"));
    })().finally(() => {
      webAudioInFlight.delete(cKey);
    });

    webAudioInFlight.set(cKey, job);
    return job;
  }

  function resetPiperWorker(reason = "cancelled") {
    if (piperWorker) {
      try { piperWorker.terminate(); } catch (_) {}
      piperWorker = null;
    }
    piperWorkerModelId = "";
    piperPendingReqs.forEach((p) => {
      try { p.reject(new Error(reason)); } catch (_) {}
    });
    piperPendingReqs.clear();
  }

  function getOrCreatePiperWorker(modelId) {
    if (piperWorker && piperWorkerModelId && piperWorkerModelId !== modelId) {
      // Troca real de voz: encerra o Worker antigo (libera RAM WASM e evita bug de singleton TtsSession._instance)
      resetPiperWorker("cancelled");
    }
    if (!piperWorker) {
      piperWorker = new Worker("./piper_worker.js", { type: "module" });
      piperWorkerModelId = modelId;
      piperWorker.onmessage = (ev) => {
        const msg = ev.data || {};
        const req = piperPendingReqs.get(msg.id);
        if (!req) return;
        if (msg.type === "progress") {
          if (req.onProgress) req.onProgress("download", msg.pct, msg.shortName);
        } else if (msg.type === "phase") {
          if (req.onProgress) req.onProgress(msg.phase || "synth", 100, msg.shortName, msg.segDone, msg.segTotal);
        } else if (msg.type === "done") {
          piperPendingReqs.delete(msg.id);
          const blob = new Blob([msg.buffer], { type: msg.mimeType || "audio/wav" });
          const exactTimings = Array.isArray(msg.exactTimings) ? msg.exactTimings : null;
          const durationMs = Number(msg.durationMs) || 0;
          if (exactTimings) {
            exactTimingsByBlob.set(blob, { exactTimings, durationMs });
          }
          req.resolve({ blob, exactTimings, durationMs });
        } else if (msg.type === "error") {
          piperPendingReqs.delete(msg.id);
          req.reject(new Error(msg.error || "Erro na síntese neural"));
        }
      };
      piperWorker.onerror = (err) => {
        const msg = (err && err.message) ? err.message : "Falha no motor neural";
        resetPiperWorker(msg);
      };
    }
    return piperWorker;
  }

  async function isPiperVoiceCachedInOpfs(voiceMeta) {
    if (!voiceMeta || !canRunPiperWasm() || !navigator.storage || !navigator.storage.getDirectory) return false;
    try {
      const root = await navigator.storage.getDirectory();
      const dir = await root.getDirectoryHandle("piper");
      const fh = await dir.getFileHandle(`${voiceMeta.modelId}.onnx`);
      const f = await fh.getFile();
      return !!(f && f.size > 256);
    } catch (_) {
      return false;
    }
  }

  // Fonte unica de verdade dos segmentos de sintese (usada por Play, Prefetch, Warm-up e Download Offline)
  function getAudioItemSynthesisSpec(input) {
    if (typeof input === "string") {
      const sents = splitSentencesSmart(cleanSpeechText(input)).map((x) => cleanSpeechText(x)).filter(Boolean);
      const list = sents.length ? sents : [cleanSpeechText(input)];
      const segments = list.map((raw) => ({ raw, spoken: normalizeSpeechPtBr(raw), pauseAfterMs: 130 }));
      return {
        mode: "plain",
        segments,
        leadSegCount: 0,
        chunkSentOffset: 0,
        cacheText: segments.map((s) => s.spoken).join("\n"),
      };
    }
    if (Array.isArray(input)) {
      const segments = input.map((seg) => {
        const raw = typeof seg === "string" ? cleanSpeechText(seg) : cleanSpeechText((seg && (seg.raw || seg.text || seg.spoken)) || "");
        const pauseAfterMs = (seg && typeof seg === "object" && seg.pauseAfterMs != null) ? Number(seg.pauseAfterMs) : 135;
        return { raw, spoken: normalizeSpeechPtBr(raw), pauseAfterMs };
      });
      return {
        mode: "custom",
        segments,
        leadSegCount: 0,
        chunkSentOffset: 0,
        cacheText: segments.map((s) => s.spoken).join("\n"),
      };
    }
    const item = input || {};
    if (item.verseTimings && item.verseTimings.length) {
      const segments = item.verseTimings.map((vt) => {
        const raw = cleanSpeechText(vt.text || vt.label || "");
        return { raw, spoken: normalizeSpeechPtBr(raw), pauseAfterMs: vt.pauseAfterMs != null ? vt.pauseAfterMs : (vt.domId ? 175 : 125) };
      });
      return {
        mode: "verse",
        segments,
        leadSegCount: 0,
        chunkSentOffset: 0,
        cacheText: segments.map((s) => s.spoken).join("\n"),
      };
    }
    if (item.domTimings && item.domTimings.length) {
      const segments = item.domTimings.map((dt) => {
        const raw = cleanSpeechText(dt.text || dt.label || "");
        return { raw, spoken: normalizeSpeechPtBr(raw), pauseAfterMs: dt.pauseAfterMs != null ? dt.pauseAfterMs : 140 };
      });
      return {
        mode: "dom",
        segments,
        leadSegCount: 0,
        chunkSentOffset: 0,
        cacheText: segments.map((s) => s.spoken).join("\n"),
      };
    }
    const rawSents = (Array.isArray(item.speechSegments) && item.speechSegments.length)
      ? item.speechSegments
      : splitSentencesSmart(cleanSpeechText(item.speakText || "")).map((x) => cleanSpeechText(x)).filter(Boolean);
    const list = rawSents.length ? rawSents : [cleanSpeechText(item.speakText || "")];
    const segments = list.map((raw) => ({ raw, spoken: normalizeSpeechPtBr(raw), pauseAfterMs: 130 }));
    return {
      mode: item.domId ? "sent" : "plain",
      segments,
      leadSegCount: Number(item.leadSegCount) || 0,
      chunkSentOffset: Number(item.chunkSentOffset) || 0,
      cacheText: segments.map((s) => s.spoken).join("\n"),
    };
  }

  async function fetchPiperNeuralAudio(input, voiceId = DEFAULT_PIPER_VOICE, opts = {}) {
    if (!canRunPiperWasm()) throw new Error("Piper requer origem HTTPS");
    const spec = getAudioItemSynthesisSpec(input);
    const meta = PIPER_FREE_VOICES.find((v) => v.id === voiceId) || PIPER_FREE_VOICES[0];
    const piperKey = meta.modelId;
    const cKey = hashAudioCacheKey(piperKey, spec.cacheText, "piper104_v462");
    if (webAudioBlobCache.has(cKey)) {
      const cached = webAudioBlobCache.get(cKey);
      if (cached && cached.blob instanceof Blob) return cached;
      if (cached instanceof Blob) {
        const metaT = exactTimingsByBlob.get(cached) || {};
        return { blob: cached, exactTimings: metaT.exactTimings || null, durationMs: metaT.durationMs || 0 };
      }
    }
    if (webAudioInFlight.has(cKey)) return webAudioInFlight.get(cKey);

    const job = (async () => {
      const fromIdb = await idbAudioGetEntry(cKey);
      if (fromIdb && fromIdb.blob instanceof Blob) {
        if (fromIdb.exactTimings) {
          exactTimingsByBlob.set(fromIdb.blob, { exactTimings: fromIdb.exactTimings, durationMs: fromIdb.durationMs });
        }
        webAudioBlobCache.set(cKey, fromIdb);
        return fromIdb;
      }
      if (opts && opts.shouldCancel && opts.shouldCancel()) throw new Error("cancelled");

      // Executa 100% no Web Worker dedicado (zero travamento da UI durante download ou sintese ONNX)
      // Sintetiza segmento por segmento, concatena PCMs em 1 WAV continuo e retorna exactTimings em ms reais
      const worker = getOrCreatePiperWorker(piperKey);
      const reqId = ++piperReqSeq;
      const result = await new Promise((resolve, reject) => {
        piperPendingReqs.set(reqId, {
          resolve,
          reject,
          onProgress: (opts && opts.onProgress) || null,
        });
        worker.postMessage({
          type: "predict",
          id: reqId,
          text: spec.segments.map((s) => s.spoken).join(" "),
          segments: spec.segments.map((s) => ({ text: s.spoken, pauseAfterMs: s.pauseAfterMs })),
          meta: {
            modelId: meta.modelId,
            shortName: meta.shortName,
            onnxUrl: meta.onnxUrl || "",
            jsonUrl: meta.jsonUrl || "",
          },
        });
      });

      const entry = {
        blob: result.blob,
        exactTimings: Array.isArray(result.exactTimings) ? result.exactTimings : null,
        durationMs: Number(result.durationMs) || 0,
      };
      webAudioBlobCache.set(cKey, entry);
      if (webAudioBlobCache.size > 36) {
        const oldest = webAudioBlobCache.keys().next().value;
        webAudioBlobCache.delete(oldest);
      }
      idbAudioPutEntry(cKey, entry);
      lastWebGeminiStatus = `Neural Grátis · ${meta.shortName} (pt-BR)`;
      return entry;
    })().finally(() => {
      webAudioInFlight.delete(cKey);
    });

    webAudioInFlight.set(cKey, job);
    return job;
  }

  async function fetchPiperNeuralWavBlob(textOrInput, voiceId = DEFAULT_PIPER_VOICE, opts = {}) {
    const res = await fetchPiperNeuralAudio(textOrInput, voiceId, opts);
    return res.blob;
  }

  // Prefetch conservador: exatamente 1 bloco a frente, disparado uma unica vez apos 55% do bloco atual
  function maybePrefetchNextBlock(uid, frac) {
    if (!audio.playing || audio.currentUid !== uid || prefetchedUid === uid || frac < 0.55) return;
    const nextIdx = audio.index + 1;
    const nextIt = audio.queue[nextIdx];
    if (!nextIt || !nextIt.speakText) return;
    prefetchedUid = uid;
    prefetchCallsCount += 1;
    if (canRunPiperWasm() && !navigator.webdriver) {
      const vMeta = getActivePiperVoice();
      fetchPiperNeuralAudio(nextIt, vMeta.id, {
        silent: true,
        shouldCancel: () => !audio.playing,
      }).catch(() => {});
      return;
    }
    if (window.AndroidBridge && window.AndroidBridge.prefetchVerse) {
      try { window.AndroidBridge.prefetchVerse(normalizeSpeechPtBr(nextIt.speakText)); } catch (_) {}
      return;
    }
  }

  // Warm-up sequencial silencioso (bloco 0) quando o modelo da voz ja esta no aparelho (Play em 0ms sem gasto extra)
  function warmUpDayAudio(dayNum, depthOverride = null) {
    if (!canRunPiperWasm() || navigator.webdriver || audio.playing || dayDownloadState.active) return;
    const dNum = Math.max(1, Math.min(365, Number(dayNum) || state.lastDay || 1));
    const depth = depthOverride || state.readDepth || "full";
    const qWarm = buildDayAudioQueue(dNum, depth);
    if (!qWarm || !qWarm.length || !qWarm[0].speakText) return;
    const vMeta = getActivePiperVoice();
    isPiperVoiceCachedInOpfs(vMeta).then((cached) => {
      if (!cached || audio.playing || dayDownloadState.active) return;
      fetchPiperNeuralAudio(qWarm[0], vMeta.id, {
        silent: true,
        shouldCancel: () => audio.playing || dayDownloadState.active,
      }).catch(() => {});
    }).catch(() => {});
  }

  function updateDayDownloadButtonsUi() {
    const dlBtn = $("btn-day-audio-dl");
    if (dlBtn) {
      if (dayDownloadState.active && dayDownloadState.dayNum === state.lastDay) {
        dlBtn.textContent = `${dayDownloadState.done}/${dayDownloadState.total}`;
        dlBtn.setAttribute("aria-label", "Cancelar download do dia");
      } else {
        dlBtn.innerHTML = I.download;
        dlBtn.setAttribute("aria-label", "Baixar áudio do dia offline");
      }
    }
    const modBtn = $("btn-gem-dl-day");
    if (modBtn) {
      if (dayDownloadState.active) {
        modBtn.textContent = `Baixando Dia ${pad3(dayDownloadState.dayNum)} (${dayDownloadState.done}/${dayDownloadState.total}) · Cancelar`;
      } else {
        modBtn.textContent = `Baixar áudio do Dia ${pad3(state.lastDay)} offline`;
      }
    }
  }

  async function toggleDownloadDayOffline(dayNum, depthOverride = null, opts = {}) {
    if (dayDownloadState.active) {
      dayDownloadState.cancel = true;
      toast("Cancelando download do dia...");
      return;
    }
    const dNum = Math.max(1, Math.min(365, Number(dayNum) || state.lastDay || 1));
    const depth = depthOverride || state.readDepth || "full";
    const q = buildDayAudioQueue(dNum, depth);
    if (!q.length) return;

    if (!canRunPiperWasm()) {
      if (window.AndroidBridge && window.AndroidBridge.prefetchVerse) {
        dayDownloadState = { active: true, cancel: false, dayNum: dNum, done: 0, total: q.length };
        updateDayDownloadButtonsUi();
        const stepDelay = typeof opts.delayMs === "number" ? opts.delayMs : 800;
        for (let i = 0; i < q.length; i++) {
          if (dayDownloadState.cancel) break;
          try { window.AndroidBridge.prefetchVerse(normalizeSpeechPtBr(q[i].speakText)); } catch (_) {}
          dayDownloadState.done = i + 1;
          updateDayDownloadButtonsUi();
          if (i + 1 < q.length && stepDelay > 0) {
            await sleepCancelable(stepDelay, () => dayDownloadState.cancel).catch(() => {});
          }
        }
        dayDownloadState = { active: false, cancel: false, dayNum: 0, done: 0, total: 0 };
        updateDayDownloadButtonsUi();
        toast(`Dia ${pad3(dNum)} preparado para ouvir offline!`);
        return;
      }
      toast("Abra no app ou no site HTTPS para baixar offline");
      return;
    }

    const vMeta = getActivePiperVoice();
    const stepDelay = typeof opts.delayMs === "number" ? opts.delayMs : 80;
    dayDownloadState = { active: true, cancel: false, dayNum: dNum, done: 0, total: q.length };
    updateDayDownloadButtonsUi();
    toast(`Preparando Dia ${pad3(dNum)} offline na voz ${vMeta.shortName} (${q.length} partes)...`);

    let failed = 0;
    for (let i = 0; i < q.length; i++) {
      if (dayDownloadState.cancel) break;
      const item = q[i];
      const spec = getAudioItemSynthesisSpec(item);
      const preKey = hashAudioCacheKey(vMeta.modelId, spec.cacheText, "piper104_v462");
      const alreadyCached = webAudioBlobCache.has(preKey) || !!(await idbAudioGetEntry(preKey));
      try {
        await fetchPiperNeuralAudio(item, vMeta.id, {
          silent: true,
          shouldCancel: () => dayDownloadState.cancel,
        });
      } catch (err) {
        if (err && err.message === "cancelled") break;
        failed += 1;
      }
      dayDownloadState.done = i + 1;
      updateDayDownloadButtonsUi();
      if (!alreadyCached && i + 1 < q.length && !dayDownloadState.cancel && stepDelay > 0) {
        await sleepCancelable(stepDelay, () => dayDownloadState.cancel).catch(() => {});
      }
    }
    const wasCancelled = dayDownloadState.cancel;
    const finishedCount = dayDownloadState.done;
    dayDownloadState = { active: false, cancel: false, dayNum: 0, done: 0, total: 0 };
    updateDayDownloadButtonsUi();
    if (wasCancelled) toast("Download cancelado");
    else if (failed === 0) toast(`Dia ${pad3(dNum)} salvo 100% offline na voz ${vMeta.shortName}!`);
    else toast(`Dia ${pad3(dNum)} salvo parcialmente (${finishedCount - failed}/${q.length} partes).`);
  }

  async function playWebAudioBlob(uid, blob, text, rate, exactTimings = null) {
    if (audio.currentUid !== uid || !audio.playing) return;
    const resolvedExact = Array.isArray(exactTimings) && exactTimings.length
      ? exactTimings
      : ((exactTimingsByBlob.get(blob) && exactTimingsByBlob.get(blob).exactTimings) || null);
    const wavMeta = resolvedExact ? null : await ensureWavTiming(blob);
    if (audio.currentUid !== uid || !audio.playing) return;
    audio.exactTimings = resolvedExact;
    if (!sharedWebAudioEl) {
      sharedWebAudioEl = new Audio();
      sharedWebAudioEl.preload = "auto";
      sharedWebAudioEl.setAttribute("playsinline", "");
    }
    const el = sharedWebAudioEl;
    try { el.pause(); } catch (_) {}
    if (webAudioUrl) { try { URL.revokeObjectURL(webAudioUrl); } catch (_) {} }
    webAudioUrl = URL.createObjectURL(blob);
    el.src = webAudioUrl;
    el.playbackRate = rate;

    const emitWavProgress = () => {
      if (audio.currentUid !== uid || !el.duration || !isFinite(el.duration)) return;
      const curMs = Math.round(el.currentTime * 1000);
      const totalMs = Math.round(el.duration * 1000);
      if (resolvedExact && resolvedExact.length) {
        const speechFrac = Math.max(0, Math.min(0.9999, curMs / Math.max(1, totalMs)));
        window.bibliaAudioOnProgress(uid, curMs, totalMs, speechFrac, resolvedExact);
        return;
      }
      const leadMs = Math.max(0, Math.min(420, (wavMeta && wavMeta.leadMs) || 0));
      const trailMs = Math.max(0, Math.min(550, (wavMeta && wavMeta.trailMs) || 0));
      const span = totalMs - leadMs - trailMs;
      const speechFrac = span >= 350
        ? Math.max(0, Math.min(0.9999, (curMs - leadMs) / span))
        : Math.max(0, Math.min(0.9999, curMs / Math.max(1, totalMs)));
      window.bibliaAudioOnProgress(uid, curMs, totalMs, speechFrac);
    };

    el.onplaying = () => {
      if (audio.currentUid === uid) {
        audio.loading = false;
        syncAudioUi();
        clearInterval(webAudioProgTimer);
        webAudioProgTimer = setInterval(() => {
          if (audio.currentUid !== uid || !audio.playing || el.paused) {
            clearInterval(webAudioProgTimer);
            webAudioProgTimer = null;
            return;
          }
          emitWavProgress();
        }, 40);
        emitWavProgress();
      }
    };
    el.onpause = () => {
      clearInterval(webAudioProgTimer);
      webAudioProgTimer = null;
    };
    el.ontimeupdate = emitWavProgress;
    el.onended = () => {
      clearInterval(webAudioProgTimer);
      webAudioProgTimer = null;
      if (audio.currentUid === uid && audio.playing) advanceAudioItem();
    };
    el.onerror = () => {
      clearInterval(webAudioProgTimer);
      webAudioProgTimer = null;
      if (audio.currentUid === uid && audio.playing) {
        audio.loading = false;
        scheduleFallbackAdvance(uid, text, rate);
      }
    };
    webAudioEl = el;
    await el.play();
  }

  async function speakWithPiperNeural(uid, item, rate, voiceId = DEFAULT_PIPER_VOICE) {
    const vMeta = PIPER_FREE_VOICES.find((v) => v.id === voiceId) || PIPER_FREE_VOICES[0];
    const spec = getAudioItemSynthesisSpec(item);
    audio.segPlan = spec;
    audio.exactTimings = null;
    audio.loading = true;
    audio.loadingText = `Preparando voz ${vMeta.shortName}...`;
    syncAudioUi();
    const res = await fetchPiperNeuralAudio(item, vMeta.id, {
      shouldCancel: () => audio.currentUid !== uid || !audio.playing,
      onProgress: (phase, pct, shortName, segDone, segTotal) => {
        if (audio.currentUid !== uid || !audio.playing) return;
        const nm = shortName || vMeta.shortName;
        if (phase === "download") {
          audio.loadingText = `Baixando ${nm}: ${pct}% (só na 1ª vez)...`;
        } else if (segTotal && segTotal > 1 && segDone != null) {
          audio.loadingText = `Gerando voz ${nm} (${Math.min(segTotal, segDone + 1)}/${segTotal})...`;
        } else {
          audio.loadingText = `Gerando voz ${nm}...`;
        }
        const kEl = $("ab-kicker");
        if (kEl) kEl.textContent = audio.loadingText;
      },
    });
    audio.loadingText = "";
    if (res.durationMs > 0 && audio.currentUid === uid) {
      audio.durMs = res.durationMs;
    }
    await playWebAudioBlob(uid, res.blob, (item && item.speakText) || String(item || ""), rate, res.exactTimings);
  }

  async function speakWithWebGemini(uid, text, rate, voiceId, apiKey, r2Meta = null) {
    audio.loading = true;
    syncAudioUi();
    const blob = await fetchGeminiWavBlob(text, voiceId, apiKey, {
      r2Meta,
      shouldCancel: () => audio.currentUid !== uid || !audio.playing,
    });
    await playWebAudioBlob(uid, blob, text, rate);
  }

  function stopHardwareAudio() {
    testVoiceSeq += 1;
    clearTimeout(audio.fallbackTimer);
    clearTimeout(audio.prefetchTimer);
    clearInterval(webAudioProgTimer);
    clearInterval(webSpeechProgTimer);
    audio.fallbackTimer = null;
    audio.prefetchTimer = null;
    webAudioProgTimer = null;
    webSpeechProgTimer = null;
    audio.paused = false;
    audio.loading = false;
    if (webAudioEl) {
      try { webAudioEl.pause(); webAudioEl.removeAttribute("src"); webAudioEl.load(); } catch (_) {}
      webAudioEl = null;
    }
    if (webAudioUrl) {
      try { URL.revokeObjectURL(webAudioUrl); } catch (_) {}
      webAudioUrl = "";
    }
    try {
      if (window.AndroidBridge && window.AndroidBridge.stopAudio) {
        window.AndroidBridge.stopAudio();
      }
    } catch (_) {}
    try {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function restoreWrappedDomSentences() {
    if (audio.activeDomEl && audio.activeDomOrigHtml) {
      try {
        if (document.body.contains(audio.activeDomEl)) {
          audio.activeDomEl.innerHTML = audio.activeDomOrigHtml;
        }
      } catch (_) {}
    }
    audio.activeDomEl = null;
    audio.activeDomOrigHtml = "";
    audio.activeSentTimings = [];
    audio.activeSentIdx = -1;
  }

  function clearSpeakingHighlight() {
    restoreWrappedDomSentences();
    audio.activeVerseVid = "";
    audio.activeDomTimingIdx = -1;
    document.querySelectorAll(".verse.speaking, .verse.speaking-ctx").forEach((el) => {
      el.classList.remove("speaking", "speaking-ctx");
    });
    document.querySelectorAll(".audio-speaking").forEach((el) => el.classList.remove("audio-speaking"));
    document.querySelectorAll(".spk-sent.active").forEach((el) => el.classList.remove("active"));
    document.querySelectorAll("[data-audio-seg-active]").forEach((el) => {
      el.removeAttribute("data-audio-seg-active");
      el.classList.remove("spk-sent", "active");
    });
    document.querySelectorAll('.book-intro-card[data-audio-auto-open="1"]').forEach((card) => {
      card.removeAttribute("data-audio-auto-open");
      card.classList.remove("open");
      const bd = card.querySelector(".book-intro-body");
      if (bd) bd.classList.add("hidden");
    });
    document.querySelectorAll('details[data-audio-auto-open="1"]').forEach((det) => {
      det.removeAttribute("data-audio-auto-open");
      det.open = false;
    });
  }

  function wrapDomSentencesForAudio(el, opts = {}) {
    if (!el) return;
    if (audio.activeDomEl === el && audio.activeSentTimings.length) return;
    restoreWrappedDomSentences();
    audio.activeDomEl = el;
    audio.activeDomOrigHtml = el.innerHTML;
    const skipHead = !(opts && opts.includeBookHead);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let nd;
    while ((nd = walker.nextNode())) {
      if (nd.parentElement && nd.parentElement.closest(skipHead ? "button, input, textarea, select, summary, .book-intro-head" : "button, input, textarea, select, summary")) continue;
      if (nd.nodeValue && nd.nodeValue.trim().length > 1) {
        textNodes.push(nd);
      }
    }
    const segs = [];
    textNodes.forEach((node) => {
      const raw = node.nodeValue;
      const parts = splitSentencesSmart(raw);
      if (!parts || !parts.length) return;
      const frag = document.createDocumentFragment();
      parts.forEach((p) => {
        if (!p.trim()) {
          frag.appendChild(document.createTextNode(p));
          return;
        }
        const sp = document.createElement("span");
        sp.className = "spk-sent";
        sp.textContent = p;
        frag.appendChild(sp);
        segs.push({ el: sp, weight: speechWeight(p) });
      });
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    });
    if (!segs.length) {
      restoreWrappedDomSentences();
      return;
    }
    const totalW = segs.reduce((a, b) => a + b.weight, 0) || 1;
    let acc = 0;
    audio.activeSentTimings = segs.map((s, idx) => {
      const startFrac = acc / totalW;
      acc += s.weight;
      const endFrac = idx === segs.length - 1 ? 1 : (acc / totalW);
      return { el: s.el, startFrac, endFrac };
    });
    audio.activeDomTotalWeight = totalW;
    audio.activeSentIdx = -1;
  }

  function resolveDomTimingTarget(dt) {
    if (!dt) return null;
    if (dt.biSeg != null && dt.domId) {
      const card = document.querySelector(`[data-audio-id="${dt.domId.replace(/"/g, '\\"')}"]`);
      if (!card) return null;
      const segEl = card.querySelector(`[data-bi-seg="${dt.biSeg}"]`);
      if (!segEl) return card;
      if (dt.sentIdx != null) {
        const sents = segEl.querySelectorAll(".spk-sent");
        if (sents.length) return sents[Math.min(sents.length - 1, dt.sentIdx)];
      }
      return segEl;
    }
    if (dt.sel) {
      const base = document.querySelector(dt.sel);
      if (!base) return null;
      if (dt.sentIdx != null) {
        const sents = base.querySelectorAll(".spk-sent");
        if (sents.length) return sents[Math.min(sents.length - 1, dt.sentIdx)];
      }
      return base;
    }
    if (dt.domId) {
      const base = document.querySelector(`[data-audio-id="${dt.domId.replace(/"/g, '\\"')}"]`);
      if (!base) return null;
      if (dt.sentIdx != null) {
        const sents = base.querySelectorAll(".spk-sent");
        if (sents.length) return sents[Math.min(sents.length - 1, dt.sentIdx)];
      }
      return base;
    }
    return null;
  }

  function activateDomTimingIndex(item, idx, allowScroll) {
    if (!item || !item.domTimings || !item.domTimings.length) return;
    const safeIdx = Math.max(0, Math.min(item.domTimings.length - 1, idx));
    if (safeIdx === audio.activeDomTimingIdx) return;
    audio.activeDomTimingIdx = safeIdx;

    document.querySelectorAll("[data-audio-seg-active]").forEach((el) => {
      el.removeAttribute("data-audio-seg-active");
      el.classList.remove("spk-sent", "active");
    });
    document.querySelectorAll(".spk-sent.active").forEach((el) => el.classList.remove("active"));
    document.querySelectorAll('[data-audio-id="study:kicker"].audio-speaking, [data-audio-id="study:title"].audio-speaking, [data-audio-id="study:altar"].audio-speaking').forEach((el) => {
      el.classList.remove("audio-speaking");
    });

    const dt = item.domTimings[safeIdx];
    const targetEl = resolveDomTimingTarget(dt);
    if (targetEl) {
      if (targetEl.classList.contains("spk-sent")) {
        targetEl.classList.add("active");
      } else {
        targetEl.classList.add("spk-sent", "active");
        targetEl.setAttribute("data-audio-seg-active", "1");
      }
      if (allowScroll) {
        try { targetEl.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
      }
    }
    const titleEl = $("ab-title");
    if (titleEl && dt && dt.label) titleEl.textContent = dt.label;
    const stripTitle = $("day-audio-status");
    if (stripTitle && dt && dt.label && audio.sourceKey.startsWith("day:" + state.lastDay + ":")) {
      stripTitle.textContent = (audio.playing ? "Ouvindo: " : "Pausado: ") + dt.label;
    }
  }

  function findExactSegmentIndex(exactTimings, curMs) {
    if (!Array.isArray(exactTimings) || !exactTimings.length) return -1;
    const t = Math.max(0, Number(curMs) || 0);
    for (let i = 0; i < exactTimings.length; i++) {
      const nextStart = (i < exactTimings.length - 1) ? Number(exactTimings[i + 1].startMs) : Infinity;
      if (t < nextStart) return i;
    }
    return exactTimings.length - 1;
  }

  function updateLiveSpeakingMarker(frac, allowScroll, curMsOverride = null, exactTimingsOverride = null) {
    const item = audio.queue[audio.index];
    if (!item) return;
    const f = Math.max(0, Math.min(0.9999, Number(frac) || 0));
    const liveExact = Array.isArray(exactTimingsOverride) && exactTimingsOverride.length
      ? exactTimingsOverride
      : (Array.isArray(audio.exactTimings) && audio.exactTimings.length ? audio.exactTimings : null);
    const liveCurMs = (typeof curMsOverride === "number" && isFinite(curMsOverride) && curMsOverride >= 0)
      ? curMsOverride
      : audio.posMs;

    // 1. Paragrafo biblico (inclui pericope + cabecalho da passagem + versiculos no mesmo WAV continuo)
    if (item.verseTimings && item.verseTimings.length) {
      let active = item.verseTimings[item.verseTimings.length - 1];
      if (liveExact && liveExact.length === item.verseTimings.length) {
        const eIdx = findExactSegmentIndex(liveExact, liveCurMs);
        if (eIdx >= 0) active = item.verseTimings[eIdx];
      } else {
        for (let i = 0; i < item.verseTimings.length; i++) {
          if (f >= item.verseTimings[i].startFrac && f < item.verseTimings[i].endFrac) {
            active = item.verseTimings[i];
            break;
          }
        }
      }
      const activeKey = active ? (active.vid || ("dom:" + active.domId)) : "";
      if (active && activeKey !== audio.activeVerseVid) {
        audio.activeVerseVid = activeKey;
        let activeEl = null;
        item.verseTimings.forEach((vt) => {
          if (vt.vid) {
            const el = document.querySelector(`.verse[data-v="${vt.vid.replace(/"/g, '\\"')}"]`);
            if (!el) return;
            if (vt.vid === active.vid) {
              el.classList.remove("speaking-ctx");
              el.classList.add("speaking");
              activeEl = el;
            } else {
              el.classList.remove("speaking");
              el.classList.add("speaking-ctx");
            }
          } else if (vt.domId) {
            const el = document.querySelector(`[data-audio-id="${vt.domId.replace(/"/g, '\\"')}"]`);
            if (!el) return;
            if (!active.vid && vt.domId === active.domId) {
              el.classList.add("audio-speaking", "spk-sent", "active");
              el.setAttribute("data-audio-seg-active", "1");
              activeEl = el;
            } else {
              el.classList.remove("audio-speaking", "spk-sent", "active");
              el.removeAttribute("data-audio-seg-active");
            }
          }
        });
        const titleEl = $("ab-title");
        if (titleEl && active.label) titleEl.textContent = active.label;
        const stripTitle = $("day-audio-status");
        if (stripTitle && audio.sourceKey.startsWith("day:" + state.lastDay + ":")) {
          stripTitle.textContent = (audio.playing ? "Ouvindo: " : "Pausado: ") + active.label;
        }
        if (activeEl && allowScroll) {
          try { activeEl.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
        }
      }
      return;
    }

    // 2. Blocos estruturados com mapeamento 1:1 explicito (Abertura, Introducao de Livro, Estudo, Perola, Licoes, Exame 3D)
    if (item.domTimings && item.domTimings.length) {
      let tIdx = item.domTimings.length - 1;
      if (liveExact && liveExact.length === item.domTimings.length) {
        const eIdx = findExactSegmentIndex(liveExact, liveCurMs);
        if (eIdx >= 0) tIdx = eIdx;
      } else {
        for (let i = 0; i < item.domTimings.length; i++) {
          if (f >= item.domTimings[i].startFrac && f < item.domTimings[i].endFrac) {
            tIdx = i;
            break;
          }
        }
      }
      activateDomTimingIndex(item, tIdx, allowScroll);
      return;
    }

    // 3. Blocos de prosa continua (Fio, Explicando, Cristo, Aplicacao, Oracao, Salmo/Proverbio, Spurgeon)
    if (item.domId && audio.activeSentTimings.length) {
      let sIdx = audio.activeSentTimings.length - 1;
      if (liveExact && liveExact.length) {
        const eIdx = findExactSegmentIndex(liveExact, liveCurMs);
        const leadCount = Number(item.leadSegCount) || 0;
        const baseOff = Number(item.chunkSentOffset) || 0;
        const domMapped = baseOff + Math.max(0, eIdx - leadCount);
        sIdx = Math.max(0, Math.min(audio.activeSentTimings.length - 1, domMapped));
      } else {
        const leadFrac = Math.max(0, Math.min(0.45, Number(item.leadFrac) || 0));
        const localFrac = leadFrac > 0 ? Math.max(0, Math.min(0.9999, (f - leadFrac) / Math.max(0.1, 1 - leadFrac))) : f;
        const cStart = Number(item.chunkStartFrac) || 0;
        const cEnd = Number(item.chunkEndFrac) > cStart ? Number(item.chunkEndFrac) : 1;
        const domFrac = Math.max(0, Math.min(0.9999, cStart + localFrac * (cEnd - cStart)));
        for (let i = 0; i < audio.activeSentTimings.length; i++) {
          if (domFrac >= audio.activeSentTimings[i].startFrac && domFrac < audio.activeSentTimings[i].endFrac) {
            sIdx = i;
            break;
          }
        }
      }
      if (sIdx !== audio.activeSentIdx) {
        audio.activeSentIdx = sIdx;
        audio.activeSentTimings.forEach((st, idx) => {
          st.el.classList.toggle("active", idx === sIdx);
        });
        const targetEl = audio.activeSentTimings[sIdx] && audio.activeSentTimings[sIdx].el;
        if (targetEl && allowScroll) {
          try { targetEl.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
        }
      }
    }
  }

  function applySpeakingHighlight(item, scroll) {
    clearSpeakingHighlight();
    if (!item) return;
    let firstEl = null;
    if (item.verseTimings && item.verseTimings.length) {
      item.verseTimings.forEach((vt, idx) => {
        if (vt.vid) {
          const el = document.querySelector(`.verse[data-v="${vt.vid.replace(/"/g, '\\"')}"]`);
          if (el) {
            el.classList.add(idx === 0 ? "speaking" : "speaking-ctx");
            if (!firstEl) firstEl = el;
          }
        } else if (vt.domId) {
          const el = document.querySelector(`[data-audio-id="${vt.domId.replace(/"/g, '\\"')}"]`);
          if (el && idx === 0) {
            el.classList.add("audio-speaking", "spk-sent", "active");
            el.setAttribute("data-audio-seg-active", "1");
            if (!firstEl) firstEl = el;
          }
        }
      });
      const firstVt = item.verseTimings[0];
      audio.activeVerseVid = firstVt.vid || ("dom:" + firstVt.domId);
    } else if (item.domTimings && item.domTimings.length) {
      if (item.domId) {
        firstEl = document.querySelector(`[data-audio-id="${item.domId.replace(/"/g, '\\"')}"]`);
      }
      if (!firstEl) {
        firstEl = resolveDomTimingTarget(item.domTimings[0]);
      }
      if (firstEl) {
        const biCard = firstEl.classList.contains("book-intro-card") ? firstEl : firstEl.closest(".book-intro-card");
        if (biCard) {
          const biBody = biCard.querySelector(".book-intro-body");
          if (biBody && biBody.classList.contains("hidden")) {
            biBody.classList.remove("hidden");
            biCard.classList.add("open");
            biCard.setAttribute("data-audio-auto-open", "1");
          }
        }
        const det = firstEl.tagName === "DETAILS" ? firstEl : firstEl.closest("details");
        if (det && !det.open) {
          det.open = true;
          det.setAttribute("data-audio-auto-open", "1");
        }
        firstEl.classList.add("audio-speaking");
        // Envolve frases em sub-elementos que tem sentIdx (ex.: Na Historia da Redencao, Perola, Palavra no Original)
        const needWrapEls = new Set();
        item.domTimings.forEach((dt) => {
          if (dt.sentIdx == null) return;
          if (dt.biSeg != null && dt.domId) {
            const c = document.querySelector(`[data-audio-id="${dt.domId.replace(/"/g, '\\"')}"]`);
            const seg = c && c.querySelector(`[data-bi-seg="${dt.biSeg}"]`);
            if (seg) needWrapEls.add(seg);
          } else if (dt.sel) {
            const el = document.querySelector(dt.sel);
            if (el) needWrapEls.add(el);
          } else if (dt.domId) {
            const el = document.querySelector(`[data-audio-id="${dt.domId.replace(/"/g, '\\"')}"]`);
            if (el) needWrapEls.add(el);
          }
        });
        if (needWrapEls.size === 1) {
          const wrapTarget = Array.from(needWrapEls)[0];
          wrapDomSentencesForAudio(wrapTarget, { includeBookHead: false });
        }
        activateDomTimingIndex(item, 0, false);
        const seg0El = resolveDomTimingTarget(item.domTimings[0]);
        if (seg0El) firstEl = seg0El;
      }
    } else if (item.vids && item.vids.length) {
      item.vids.forEach((vid) => {
        const el = document.querySelector(`.verse[data-v="${vid.replace(/"/g, '\\"')}"]`);
        if (el) {
          el.classList.add("speaking");
          if (!firstEl) firstEl = el;
        }
      });
    } else if (item.vid) {
      firstEl = document.querySelector(`.verse[data-v="${item.vid.replace(/"/g, '\\"')}"]`);
      if (firstEl) firstEl.classList.add("speaking");
    } else if (item.domId) {
      firstEl = document.querySelector(`[data-audio-id="${item.domId.replace(/"/g, '\\"')}"]`);
      if (firstEl) {
        // Abre automaticamente blocos recolhiveis (ex.: Introducao a Genesis) quando o audio entra neles
        let wrapTarget = firstEl;
        const biCard = firstEl.classList.contains("book-intro-card") ? firstEl : firstEl.closest(".book-intro-card");
        if (biCard) {
          const biBody = biCard.querySelector(".book-intro-body");
          if (biBody) {
            if (biBody.classList.contains("hidden")) {
              biBody.classList.remove("hidden");
              biCard.classList.add("open");
              biCard.setAttribute("data-audio-auto-open", "1");
            }
            wrapTarget = biBody;
          }
        }
        const det = firstEl.tagName === "DETAILS" ? firstEl : firstEl.closest("details");
        if (det && !det.open) {
          det.open = true;
          det.setAttribute("data-audio-auto-open", "1");
        }
        firstEl.classList.add("audio-speaking");
        wrapDomSentencesForAudio(wrapTarget);
        if (audio.activeSentTimings.length) {
          const startIdx = Math.min(
            audio.activeSentTimings.length - 1,
            Math.max(0, audio.activeSentTimings.findIndex((st) => st.endFrac > (Number(item.chunkStartFrac) || 0)))
          );
          audio.activeSentIdx = startIdx;
          audio.activeSentTimings[startIdx].el.classList.add("active");
        }
      }
    }
    if (firstEl && scroll) {
      try { firstEl.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
    }
  }

  function syncSeekUi(posMs, durMs) {
    const pos = Math.max(0, Number(posMs) || 0);
    const dur = Math.max(0, Number(durMs) || 0);
    const curEl = $("ab-time-cur");
    const durEl = $("ab-time-dur");
    const slider = $("audio-seek");
    if (curEl) curEl.textContent = formatAudioTime(pos);
    if (durEl) durEl.textContent = dur > 0 ? formatAudioTime(dur) : "--:--";
    const frac = dur > 0 ? Math.max(0, Math.min(1, pos / dur)) : 0;
    if (slider && !audio.seeking) {
      const v = Math.round(frac * 1000);
      slider.value = String(v);
      slider.style.setProperty("--seek-pct", (frac * 100).toFixed(1) + "%");
    }
  }

  function syncAudioUi() {
    const bar = $("audio-bar");
    if (!bar) return;
    if (!audio.visible || !audio.queue.length) {
      bar.classList.add("hidden");
      bar.inert = true;
      document.body.classList.remove("has-audio");
      clearSpeakingHighlight();
      try {
        if (window.AndroidBridge && window.AndroidBridge.clearMediaSession) {
          window.AndroidBridge.clearMediaSession();
        }
      } catch (_) {}
    } else {
      bar.classList.remove("hidden");
      bar.inert = false;
      document.body.classList.add("has-audio");
      const item = audio.queue[audio.index] || audio.queue[0];
      const pct = Math.round(((audio.index + 1) / audio.queue.length) * 100);
      $("audio-prog-fill").style.setProperty("--prog", (pct / 100).toFixed(4));
      setPlayPauseGlyph($("ab-toggle"), !!audio.playing);
      const dot = $("ab-live-dot");
      if (dot) dot.classList.toggle("on", !!audio.playing);
      const kickerTxt = audio.loading
        ? (audio.loadingText || "Preparando voz neural...")
        : `${audio.sourceTitle}, parte ${audio.index + 1}/${audio.queue.length}`;
      $("ab-kicker").textContent = kickerTxt;
      let activeLbl = item.label;
      if (item.verseTimings && audio.activeVerseVid) {
        const hit = item.verseTimings.find((v) => v.vid === audio.activeVerseVid || ("dom:" + v.domId) === audio.activeVerseVid);
        if (hit && hit.label) activeLbl = hit.label;
      } else if (item.domTimings && audio.activeDomTimingIdx >= 0 && item.domTimings[audio.activeDomTimingIdx]) {
        const hit = item.domTimings[audio.activeDomTimingIdx];
        if (hit && hit.label) activeLbl = hit.label;
      }
      $("ab-title").textContent = activeLbl;
      setRateSlot($("ab-rate"), state.audioRate || 1.0);
      syncSeekUi(audio.posMs, audio.durMs);
      try {
        if (window.AndroidBridge && window.AndroidBridge.updateMediaSession) {
          window.AndroidBridge.updateMediaSession(!!audio.playing, activeLbl, kickerTxt);
        }
      } catch (_) {}
    }

    // Atualiza botoes inline no leitor se estiverem na tela
    const topBtn = $("r-audio-btn");
    if (topBtn) {
      topBtn.classList.toggle("audio-on", audio.playing);
      setPlayPauseGlyph(topBtn, !!audio.playing);
    }
    const stripBtn = $("btn-day-audio-play");
    if (stripBtn) {
      const sameDay = audio.sourceKey.startsWith("day:" + state.lastDay + ":") && audio.playing;
      setPlayPauseGlyph(stripBtn, sameDay);
    }
    const stripRate = $("btn-day-audio-rate");
    if (stripRate) setRateSlot(stripRate, state.audioRate || 1.0);
    const stripTitle = $("day-audio-status");
    if (stripTitle) {
      const sameDay = audio.sourceKey.startsWith("day:" + state.lastDay + ":") && audio.visible;
      if (sameDay && audio.queue[audio.index]) {
        const curIt = audio.queue[audio.index];
        let lbl = curIt.label;
        if (curIt.verseTimings && audio.activeVerseVid) {
          const hit = curIt.verseTimings.find((v) => v.vid === audio.activeVerseVid || ("dom:" + v.domId) === audio.activeVerseVid);
          if (hit) lbl = hit.label;
        } else if (curIt.domTimings && audio.activeDomTimingIdx >= 0 && curIt.domTimings[audio.activeDomTimingIdx]) {
          const hit = curIt.domTimings[audio.activeDomTimingIdx];
          if (hit && hit.label) lbl = hit.label;
        }
        stripTitle.textContent = (audio.playing ? "Ouvindo: " : "Pausado: ") + lbl;
      } else {
        stripTitle.textContent = state.readDepth === "5min" ? "Ouvir Modo 5 Minutos" : "Ouvir leitura do dia";
      }
    }
  }

  function speakCurrentQueueItem() {
    if (!audio.playing || !audio.queue.length) return;
    const item = audio.queue[audio.index];
    if (!item) {
      finishAudioPlayback();
      return;
    }
    stopHardwareAudio();
    audio.seq += 1;
    const uid = "u_" + audio.seq;
    audio.currentUid = uid;
    const rate = state.audioRate || 1.0;
    const spokenFull = normalizeSpeechPtBr(item.speakText || "");
    audio.posMs = 0;
    audio.exactTimings = null;
    audio.segPlan = null;
    audio.durMs = estimateSpeechDurationMs(spokenFull || item.speakText || "", rate);
    applySpeakingHighlight(item, true);
    syncAudioUi();

    // 0. Motor Principal: 8 Vozes Neurais Gratis Ilimitadas pt-BR (Piper ONNX/WASM, zero chave, zero 429, offline apos 1o uso)
    const activePiper = getActivePiperVoice();
    if (state.audioVoice !== activePiper.id) {
      state.audioVoice = activePiper.id;
    }
    if (canRunPiperWasm() && !navigator.webdriver) {
      speakWithPiperNeural(uid, item, rate, activePiper.id).catch((err) => {
        if ((err && err.message === "cancelled") || audio.currentUid !== uid || !audio.playing) return;
        audio.loading = false;
        syncAudioUi();
        toast("Sem internet para baixar a voz neural agora. Conecte uma vez para deixar offline.");
        if (window.AndroidBridge && window.AndroidBridge.speakVerse) {
          try { window.AndroidBridge.speakVerse(uid, spokenFull, rate); return; } catch (_) {}
        }
        speakWithWebSpeechFallback(uid, spokenFull, rate);
      });
      return;
    }

    // 1. Motor Nativo Android (somente em ambiente file:// sem HTTPS ou fallback offline extremo)
    if (window.AndroidBridge && window.AndroidBridge.speakVerse) {
      try {
        window.AndroidBridge.speakVerse(uid, spokenFull, rate);
        return;
      } catch (_) {}
    }

    // 2. Fallback Web Speech API (somente vozes naturais pt-BR; voz da mulher do Google Tradutor banida)
    speakWithWebSpeechFallback(uid, spokenFull, rate);
  }

  function speakWithWebSpeechFallback(uid, text, rate) {
    const spokenText = normalizeSpeechPtBr(text);
    if (typeof window.speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined") {
      try {
        const ranked = getRankedPtBrWebVoices();
        const ptVoice = ranked.find((v) => v.name === state.audioVoice) || ranked[0] || null;
        if (ptVoice) {
          const utt = new SpeechSynthesisUtterance(spokenText);
          utt.lang = "pt-BR";
          utt.rate = rate;
          if (ptVoice) utt.voice = ptVoice;
          const estDur = Math.max(1400, audio.durMs || estimateSpeechDurationMs(spokenText, rate));
          const totalSpeakW = speechWeight(spokenText) || 1;
          let hasBoundary = false;
          let startedAt = 0;
          clearInterval(webSpeechProgTimer);
          utt.onstart = () => {
            if (audio.currentUid !== uid || !audio.playing) return;
            startedAt = Date.now();
            clearInterval(webSpeechProgTimer);
            webSpeechProgTimer = setInterval(() => {
              if (hasBoundary || audio.currentUid !== uid || !audio.playing) {
                clearInterval(webSpeechProgTimer);
                webSpeechProgTimer = null;
                return;
              }
              const elapsed = Math.min(Math.round(estDur * 0.97), Date.now() - startedAt);
              window.bibliaAudioOnProgress(uid, elapsed, estDur, elapsed / estDur);
            }, 90);
          };
          utt.onboundary = (ev) => {
            if (audio.currentUid !== uid || !audio.playing) return;
            if (typeof ev.charIndex === "number" && spokenText.length > 0) {
              hasBoundary = true;
              if (webSpeechProgTimer) { clearInterval(webSpeechProgTimer); webSpeechProgTimer = null; }
              const prefix = spokenText.slice(0, Math.max(0, Math.min(spokenText.length, ev.charIndex)));
              const frac = prefix.trim() ? Math.max(0, Math.min(0.995, speechWeight(prefix) / totalSpeakW)) : 0;
              window.bibliaAudioOnProgress(uid, Math.round(frac * estDur), estDur, frac);
            }
          };
          utt.onend = () => {
            clearInterval(webSpeechProgTimer);
            webSpeechProgTimer = null;
            if (audio.currentUid === uid && audio.playing) advanceAudioItem();
          };
          utt.onerror = () => {
            clearInterval(webSpeechProgTimer);
            webSpeechProgTimer = null;
            if (audio.currentUid === uid && audio.playing) {
              scheduleFallbackAdvance(uid, spokenText, rate);
            }
          };
          window.speechSynthesis.speak(utt);
          return;
        }
      } catch (_) {}
    }

    // 3. Fallback temporizado (headless / ambiente sem sintetizador de voz)
    scheduleFallbackAdvance(uid, spokenText, rate);
  }

  function scheduleFallbackAdvance(uid, text, rate) {
    const words = Math.max(4, String(text || "").split(/\s+/).length);
    const ms = Math.max(1200, Math.min(8000, Math.round((words / (2.7 * rate)) * 1000)));
    audio.durMs = ms;
    clearTimeout(audio.fallbackTimer);
    audio.fallbackTimer = setTimeout(() => {
      if (audio.currentUid === uid && audio.playing) advanceAudioItem();
    }, ms);
  }

  function seekAudioToFrac(frac) {
    const clamped = Math.max(0, Math.min(0.995, Number(frac) || 0));
    const dur = audio.durMs > 0 ? audio.durMs : 10000;
    const targetMs = Math.round(clamped * dur);
    audio.posMs = targetMs;
    syncSeekUi(targetMs, dur);
    updateLiveSpeakingMarker(clamped, true, targetMs, audio.exactTimings);
    try {
      if (window.AndroidBridge && window.AndroidBridge.seekAudio) {
        window.AndroidBridge.seekAudio(targetMs);
      } else if (webAudioEl && webAudioEl.duration > 0) {
        webAudioEl.currentTime = Math.min(webAudioEl.duration - 0.1, targetMs / 1000);
      }
    } catch (_) {}
  }

  function jumpAudioSeconds(deltaSec) {
    if (!audio.queue.length) return;
    const deltaMs = Math.round(deltaSec * 1000);
    if (window.AndroidBridge && window.AndroidBridge.seekAudioBy) {
      try {
        const res = window.AndroidBridge.seekAudioBy(deltaMs);
        if (res === -1) {
          audio.index = Math.max(0, audio.index - 1);
          audio.playing = true;
          speakCurrentQueueItem();
          return;
        }
        if (res === 1) {
          if (audio.index + 1 < audio.queue.length) {
            audio.index += 1;
            audio.playing = true;
            speakCurrentQueueItem();
          } else {
            finishAudioPlayback();
          }
          return;
        }
        return;
      } catch (_) {}
    }
    const dur = Math.max(1000, audio.durMs || 10000);
    const next = audio.posMs + deltaMs;
    if (deltaMs < 0 && audio.posMs <= 2200 && audio.index > 0) {
      audio.index -= 1;
      audio.playing = true;
      speakCurrentQueueItem();
      return;
    }
    if (next >= dur - 120) {
      if (audio.index + 1 < audio.queue.length) {
        audio.index += 1;
        audio.playing = true;
        speakCurrentQueueItem();
      } else {
        finishAudioPlayback();
      }
      return;
    }
    seekAudioToFrac(Math.max(0, next) / dur);
  }

  function advanceAudioItem() {
    if (!audio.playing) return;
    if (audio.index + 1 < audio.queue.length) {
      audio.index += 1;
      speakCurrentQueueItem();
    } else {
      finishAudioPlayback();
    }
  }

  function finishAudioPlayback() {
    stopHardwareAudio();
    audio.playing = false;
    audio.posMs = 0;
    clearSpeakingHighlight();
    syncAudioUi();
    toast("Leitura em áudio concluída");
  }

  function startAudioQueue(sourceKey, sourceTitle, queue, startIndex = 0) {
    if (!queue || !queue.length) {
      toast("Nenhum texto disponível para áudio");
      return;
    }
    unlockSharedWebAudio();
    audio.sourceKey = sourceKey;
    audio.sourceTitle = sourceTitle;
    audio.queue = queue;
    audio.index = Math.max(0, Math.min(queue.length - 1, startIndex));
    audio.visible = true;
    audio.playing = true;
    audio.paused = false;
    speakCurrentQueueItem();
  }

  function togglePlayPauseAudio() {
    unlockSharedWebAudio();
    if (!audio.queue.length) {
      startDayAudio(state.lastDay);
      return;
    }
    if (audio.playing) {
      audio.playing = false;
      let pausedNative = false;
      try {
        if (window.AndroidBridge && window.AndroidBridge.pauseAudio) {
          pausedNative = !!window.AndroidBridge.pauseAudio();
        } else if (webAudioEl && !webAudioEl.paused) {
          webAudioEl.pause();
          pausedNative = true;
        }
      } catch (_) {}
      if (pausedNative) {
        audio.paused = true;
      } else {
        stopHardwareAudio();
      }
      syncAudioUi();
    } else {
      audio.playing = true;
      if (audio.paused && window.AndroidBridge && window.AndroidBridge.resumeAudio) {
        try {
          if (window.AndroidBridge.resumeAudio(state.audioRate || 1.0)) {
            audio.paused = false;
            syncAudioUi();
            return;
          }
        } catch (_) {}
      } else if (audio.paused && webAudioEl) {
        try {
          webAudioEl.playbackRate = state.audioRate || 1.0;
          webAudioEl.play();
          audio.paused = false;
          syncAudioUi();
          return;
        } catch (_) {}
      }
      audio.paused = false;
      speakCurrentQueueItem();
    }
  }

  function closeAudioPlayer() {
    resetPiperWorker("cancelled");
    stopHardwareAudio();
    audio.playing = false;
    audio.paused = false;
    audio.visible = false;
    audio.queue = [];
    audio.sourceKey = "";
    audio.posMs = 0;
    audio.durMs = 0;
    if (audio.sleepTimer) { clearTimeout(audio.sleepTimer); audio.sleepTimer = null; audio.sleepMins = 0; }
    syncAudioUi();
  }

  function startDayAudio(dayNum, startTarget = null, depthOverride = null) {
    const depth = depthOverride || state.readDepth || "full";
    const key = `day:${dayNum}:${depth}`;
    if (!startTarget && audio.sourceKey === key && audio.visible) {
      togglePlayPauseAudio();
      return;
    }
    const q = buildDayAudioQueue(dayNum, depth);
    let idx = 0;
    if (startTarget) {
      const found = q.findIndex((x) =>
        x.vid === startTarget
        || (x.vids && x.vids.includes(startTarget))
        || x.domId === startTarget
        || x.sectionTag === startTarget
      );
      if (found >= 0) idx = found;
    }
    const lbl = depth === "5min" ? "Modo 5 min" : "Leitura integral";
    startAudioQueue(key, lbl, q, idx);
  }

  function startChapterAudio(book, ch, startVid = null) {
    const key = `ch:${book}|${ch}`;
    if (!startVid && audio.sourceKey === key && audio.visible) {
      togglePlayPauseAudio();
      return;
    }
    const q = buildChapterAudioQueue(book, ch);
    let idx = 0;
    if (startVid) {
      const found = q.findIndex((x) => x.vid === startVid || (x.vids && x.vids.includes(startVid)));
      if (found >= 0) idx = found;
    }
    startAudioQueue(key, `${dispBook(book)} ${ch} · Áudio`, q, idx);
  }

  function startVotdAudio(dayNum) {
    const d = DAYS[dayNum - 1];
    if (!d || !d.dev) return;
    const key = "votd:" + dayNum;
    if (audio.sourceKey === key && audio.visible) {
      togglePlayPauseAudio();
      return;
    }
    startAudioQueue(key, "Versículo do Dia", [{
      label: d.dev.qr + " (NVT)",
      speakText: `Versículo do dia, ${d.dev.qr}. ${d.dev.q}`,
      vid: "",
      dayNum,
    }], 0);
  }

  function cycleAudioRate() {
    const cur = state.audioRate || 1.0;
    const idx = RATES.findIndex((r) => Math.abs(r - cur) < 0.05);
    state.audioRate = RATES[(idx + 1) % RATES.length];
    persistStateNow();
    toast(`Velocidade do áudio: ${state.audioRate.toFixed(1)}x`);
    if (window.AndroidBridge && window.AndroidBridge.setAudioSpeed && (audio.playing || audio.paused)) {
      try {
        window.AndroidBridge.setAudioSpeed(state.audioRate);
        syncAudioUi();
        return;
      } catch (_) {}
    } else if (webAudioEl && (audio.playing || audio.paused)) {
      webAudioEl.playbackRate = state.audioRate;
      syncAudioUi();
      return;
    }
    if (audio.playing) speakCurrentQueueItem();
    else syncAudioUi();
  }

  window.bibliaAudioOnReady = function () {};
  window.bibliaAudioOnStart = function () {};
  window.bibliaAudioOnProgress = function (uid, posMs, durMs, speechFrac, exactTimings) {
    if (audio.currentUid !== uid) return;
    audio.posMs = Math.max(0, Number(posMs) || 0);
    if (Number(durMs) > 0) audio.durMs = Number(durMs);
    if (Array.isArray(exactTimings) && exactTimings.length) {
      audio.exactTimings = exactTimings;
    }
    const liveFrac = (typeof speechFrac === "number" && isFinite(speechFrac) && speechFrac >= 0)
      ? speechFrac
      : (audio.durMs > 0 ? audio.posMs / audio.durMs : 0);
    maybePrefetchNextBlock(uid, liveFrac);
    if (!audio.seeking) {
      syncSeekUi(audio.posMs, audio.durMs);
      if (audio.durMs > 0 || liveFrac > 0) {
        updateLiveSpeakingMarker(liveFrac, true, audio.posMs, audio.exactTimings);
      }
    }
  };
  window.bibliaAudioOnDone = function (uid) {
    if (audio.currentUid === uid && audio.playing) {
      advanceAudioItem();
    }
  };
  window.bibliaAudioOnError = function (uid, reason) {
    if (audio.currentUid !== uid || !audio.playing) return;
    if (reason === "network") {
      audio.playing = false;
      syncAudioUi();
      toast("Conecte à internet para carregar a voz neural");
      return;
    }
    advanceAudioItem();
  };

  /* === CONTROLE DE MÍDIA DA TELA DE BLOQUEIO / NOTIFICAÇÃO (MEDIASESSION) === */
  window.bibliaMediaAction = function (cmd) {
    if (cmd === "toggle") {
      togglePlayPauseAudio();
    } else if (cmd === "play") {
      if (!audio.playing) togglePlayPauseAudio();
    } else if (cmd === "pause") {
      if (audio.playing) togglePlayPauseAudio();
    } else if (cmd === "next") {
      if (audio.queue.length && audio.index + 1 < audio.queue.length) {
        audio.index += 1;
        audio.playing = true;
        speakCurrentQueueItem();
      } else {
        finishAudioPlayback();
      }
    } else if (cmd === "prev") {
      if (audio.queue.length) {
        audio.index = Math.max(0, audio.index - 1);
        audio.playing = true;
        speakCurrentQueueItem();
      }
    } else if (cmd === "stop") {
      closeAudioPlayer();
    }
  };

  /* === NATIVE ANDROID + LOCALSTORAGE DUAL PERSISTENCE (MIGRAÇÃO ZERO-PERDA v1 -> v2) === */
  function safeParseJson(str) {
    if (!str || typeof str !== "string") return null;
    try {
      const o = JSON.parse(str);
      return (o && typeof o === "object") ? o : null;
    } catch (_) {
      return null;
    }
  }

  function mergeHistoryRecords(baseObj, extraObj) {
    if (!extraObj) return baseObj;
    const out = Object.assign({}, baseObj);
    const mapKeys = ["completedDays", "completedQuickDays", "completedPassages", "scrollByDay", "scrollPctByDay", "highlights", "favorites", "notes"];
    mapKeys.forEach((k) => {
      out[k] = Object.assign({}, extraObj[k] || {}, baseObj[k] || {});
    });
    if ((Number(extraObj.lastDay) || 1) > (Number(baseObj.lastDay) || 1) && Object.keys(baseObj.completedDays || {}).length === 0) {
      out.lastDay = extraObj.lastDay;
    }
    return out;
  }

  function loadState() {
    const candidates = [];
    try {
      if (window.AndroidBridge && window.AndroidBridge.loadState) {
        const s = safeParseJson(window.AndroidBridge.loadState());
        if (s) candidates.push(s);
      }
      if (window.AndroidBridge && window.AndroidBridge.loadLegacyState) {
        const leg = safeParseJson(window.AndroidBridge.loadLegacyState());
        if (leg) candidates.push(leg);
      }
    } catch (_) {}
    try {
      const ls2 = safeParseJson(localStorage.getItem("bibliaviva_state_v2") || "");
      if (ls2) candidates.push(ls2);
      const ls1 = safeParseJson(localStorage.getItem("adfv_biblia_state_v1") || "");
      if (ls1) candidates.push(ls1);
    } catch (_) {}

    if (candidates.length) {
      let merged = Object.assign({}, DEFAULT_STATE, candidates[0]);
      for (let i = 1; i < candidates.length; i++) {
        merged = mergeHistoryRecords(merged, candidates[i]);
      }
      state = Object.assign({}, DEFAULT_STATE, merged);
      if (!state.completedQuickDays || typeof state.completedQuickDays !== "object") {
        state.completedQuickDays = {};
      }
      state.notifications = Object.assign({}, DEFAULT_STATE.notifications, merged.notifications || {});
      if (!THEMES.some((t) => t.id === state.theme)) state.theme = "light";
    }
    if (!state.notifications.lastReadAt) {
      state.notifications.lastReadAt = Date.now();
    }
    if (candidates.length) {
      persistStateNow();
    }
  }

  const IDB_NAME = "biblia_viva_nvt_db";
  const IDB_STORE = "kv";
  const IDB_KEY = "state_v2";

  function idbOpen() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") { reject(new Error("no-idb")); return; }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("idb-err"));
    });
  }

  function idbSaveState(raw) {
    idbOpen().then((db) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(raw, IDB_KEY);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    }).catch(() => {});
  }

  function idbLoadState() {
    return idbOpen().then((db) => new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => { const v = req.result || ""; db.close(); resolve(typeof v === "string" ? v : ""); };
      req.onerror = () => { db.close(); resolve(""); };
    })).catch(() => "");
  }

  function persistStateNow() {
    const raw = JSON.stringify(state);
    try {
      if (window.AndroidBridge && window.AndroidBridge.saveState) {
        window.AndroidBridge.saveState(raw);
      }
    } catch (_) {}
    try {
      localStorage.setItem("bibliaviva_state_v2", raw);
      localStorage.setItem("adfv_biblia_state_v1", raw);
    } catch (_) {}
    idbSaveState(raw);
  }

  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(persistStateNow, 300);
  }

  window.bibliaForceSave = function () {
    captureReaderScroll();
    persistStateNow();
  };

  function toast(msg) {
    if (window.AndroidBridge && window.AndroidBridge.toast) {
      window.AndroidBridge.toast(msg);
      return;
    }
    const t = $("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.add("hidden"), 1900);
  }

  function applyThemeAndFont() {
    document.body.classList.add("theme-switching");
    document.body.setAttribute("data-theme", state.theme);
    const scale = +(state.fontSize / 18).toFixed(4);
    const uiScale = +Math.min(1.22, Math.max(0.84, scale)).toFixed(4);
    document.documentElement.style.setProperty("--font-size", state.fontSize + "px");
    document.documentElement.style.setProperty("--font-scale", String(scale));
    document.documentElement.style.setProperty("--ui-scale", String(uiScale));
    const th = THEMES.find((x) => x.id === state.theme) || THEMES[0];
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", th.barBg);
    if (window.AndroidBridge && window.AndroidBridge.setSystemBars) {
      window.AndroidBridge.setSystemBars(th.barBg, th.lightIcons);
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => document.body.classList.remove("theme-switching"));
    });
  }

  /* === PROGRESS & STREAK METRICS === */
  function getStats() {
    const doneKeys = Object.keys(state.completedDays).filter((k) => state.completedDays[k]);
    const quickKeys = Object.keys(state.completedQuickDays || {}).filter((k) => state.completedQuickDays[k]);
    const doneCount = doneKeys.length;
    const quickCount = quickKeys.length;
    const pct = Math.round((doneCount / 365) * 100);
    let nextPending = 1;
    for (let i = 1; i <= 365; i++) {
      if (!state.completedDays[String(i)]) { nextPending = i; break; }
      if (i === 365) nextPending = 365;
    }
    const allDates = new Set(
      [...doneKeys.map((k) => state.completedDays[k]), ...quickKeys.map((k) => state.completedQuickDays[k])]
        .filter((v) => typeof v === "string" && v.length === 10)
    );
    let streak = 0;
    const cur = new Date();
    for (let i = 0; i < 366; i++) {
      const iso = cur.getFullYear() + "-" + String(cur.getMonth() + 1).padStart(2, "0") + "-" + String(cur.getDate()).padStart(2, "0");
      if (allDates.has(iso)) {
        streak++;
        cur.setDate(cur.getDate() - 1);
      } else if (i === 0) {
        cur.setDate(cur.getDate() - 1);
      } else {
        break;
      }
    }
    return { doneCount, quickCount, pct, nextPending, streak };
  }

  function toggleDayDone(dayNum, forceVal) {
    const k = String(dayNum);
    const next = forceVal !== undefined ? forceVal : !state.completedDays[k];
    if (next) {
      state.completedDays[k] = todayISO();
      const d = DAYS[dayNum - 1];
      if (d) {
        d.items.forEach((it, idx) => { if (it.t === "s") state.completedPassages[dayNum + ":" + idx] = true; });
      }
    } else {
      delete state.completedDays[k];
    }
    persistStateNow();
    syncNativeReminders(!!next);
  }

  function toggleQuickDay(dayNum) {
    const k = String(dayNum);
    if (state.completedQuickDays[k]) {
      delete state.completedQuickDays[k];
      toast(`Modo 5 min do Dia ${pad3(dayNum)} desmarcado`);
      persistStateNow();
      syncNativeReminders(false);
    } else {
      state.completedQuickDays[k] = todayISO();
      toast(`Dia ${pad3(dayNum)} registrado no Modo 5 Minutos`);
      persistStateNow();
      syncNativeReminders(true);
    }
  }

  /* === NATIVE ANDROID NOTIFICATIONS ENGINE & WEB PREVIEW === */
  function parseHHMM(s, defH, defM) {
    const parts = String(s || "").split(":");
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return { h: defH, m: defM, total: defH * 60 + defM };
    const hc = Math.max(0, Math.min(23, h));
    const mc = Math.max(0, Math.min(59, m));
    return { h: hc, m: mc, total: hc * 60 + mc };
  }

  function buildNotificationPayload(markReadNow) {
    const ncfg = state.notifications || DEFAULT_STATE.notifications;
    if (markReadNow) {
      ncfg.lastReadAt = Date.now();
      ncfg.rotationSeed = (Number(ncfg.rotationSeed) || 1) + 1;
      state.notifications = ncfg;
      scheduleSave();
    }
    const st = getStats();
    const targetDay = DAYS[st.nextPending - 1] || DAYS[state.lastDay - 1] || DAYS[0];
    const era = META.eras[targetDay.era - 1];
    const dx = getDayExtra(targetDay.day);
    const curDx = getDayExtra(state.lastDay) || dx;
    const qs = parseHHMM(ncfg.quietStart, 22, 30);
    const qe = parseHHMM(ncfg.quietEnd, 7, 0);
    const nt = parseHHMM(ncfg.nightTime, 21, 30);
    const wt = parseHHMM(ncfg.weeklyTime, 18, 0);

    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    let wkDone = 0;
    Object.values(state.completedDays || {}).forEach((iso) => {
      if (typeof iso === "string" && iso.length === 10 && new Date(iso + "T00:00:00") >= cutoff) wkDone++;
    });
    Object.values(state.completedQuickDays || {}).forEach((iso) => {
      if (typeof iso === "string" && iso.length === 10 && new Date(iso + "T00:00:00") >= cutoff) wkDone++;
    });

    return {
      enabled: !!ncfg.enabled,
      quietEnabled: !!ncfg.quietEnabled,
      quietStartMin: qs.total,
      quietEndMin: qe.total,
      lastReadAt: ncfg.lastReadAt || Date.now(),
      dayNum: targetDay.day,
      dayRef: targetDay.ref,
      dayTitle: targetDay.title,
      eraRoman: era.roman,
      eraName: era.name,
      isNearEraEnd: (era.dayEnd - targetDay.day) <= 1,
      streak: st.streak,
      quoteText: targetDay.dev ? targetDay.dev.q : "",
      quoteRef: targetDay.dev ? targetDay.dev.qr : targetDay.ref,
      anchorText: dx && dx.ancora_graca ? dx.ancora_graca : "",
      nightEnabled: !!ncfg.nightEnabled,
      nightHour: nt.h,
      nightMinute: nt.m,
      nightRef: curDx && curDx.noite ? curDx.noite.ref : "Gn 3.8",
      nightVerse: curDx && curDx.noite ? curDx.noite.verso : "E, ouvindo a voz do Senhor Deus, que passeava no jardim à tardinha",
      weeklyEnabled: !!ncfg.weeklyEnabled,
      weeklyHour: wt.h,
      weeklyMinute: wt.m,
      weeklyDoneCount: wkDone,
      rotationSeed: Number(ncfg.rotationSeed) || 1,
    };
  }

  let webNotifTimer = null;

  function isInQuietWindow(ncfg, nowDate) {
    if (!ncfg || !ncfg.quietEnabled) return false;
    const qs = parseHHMM(ncfg.quietStart, 22, 30).total;
    const qe = parseHHMM(ncfg.quietEnd, 7, 0).total;
    const cur = nowDate.getHours() * 60 + nowDate.getMinutes();
    if (qs > qe) return cur >= qs || cur < qe;
    return cur >= qs && cur < qe;
  }

  async function fireWebSystemNotification(stage) {
    if (window.AndroidBridge) return false;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return false;
    const info = buildPreviewNotification(stage);
    const opts = {
      body: info.body,
      icon: "./icons/icon-192.png",
      badge: "./icons/icon-192.png",
      tag: "biblia-viva-" + stage,
      data: { action: (info.a1 && info.a1.act) || "read_full" },
    };
    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && reg.showNotification) {
          await reg.showNotification(info.title, opts);
          return true;
        }
      }
    } catch (_) {}
    try {
      const n = new Notification(info.title, opts);
      n.onclick = () => {
        window.focus();
        handleDeepLink((info.a1 && info.a1.act) || "read_full");
      };
      return true;
    } catch (_) {
      return false;
    }
  }

  function checkDueWebReminders() {
    if (window.AndroidBridge) return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const ncfg = state.notifications || DEFAULT_STATE.notifications;
    const now = new Date();
    if (isInQuietWindow(ncfg, now)) return;
    const todayKey = todayISO();
    const firedMap = safeParseJson(localStorage.getItem("bibliaviva_web_notifs") || "") || {};
    const markFired = (key) => {
      firedMap[key] = todayKey;
      try { localStorage.setItem("bibliaviva_web_notifs", JSON.stringify(firedMap)); } catch (_) {}
    };

    if (ncfg.enabled) {
      const hrs = (Date.now() - (Number(ncfg.lastReadAt) || Date.now())) / 3600000;
      const stg = hrs >= 72 ? "72h" : hrs >= 48 ? "48h" : hrs >= 24 ? "24h" : hrs >= 20 ? "20h" : "";
      if (stg && firedMap[stg] !== todayKey) {
        markFired(stg);
        fireWebSystemNotification(stg);
      }
    }
    if (ncfg.nightEnabled) {
      const nt = parseHHMM(ncfg.nightTime, 21, 30);
      if (now.getHours() === nt.h && now.getMinutes() >= nt.m && now.getMinutes() < nt.m + 15 && firedMap.night !== todayKey) {
        markFired("night");
        fireWebSystemNotification("night");
      }
    }
    if (ncfg.weeklyEnabled && now.getDay() === 0) {
      const wt = parseHHMM(ncfg.weeklyTime, 18, 0);
      if (now.getHours() === wt.h && now.getMinutes() >= wt.m && now.getMinutes() < wt.m + 15 && firedMap.weekly !== todayKey) {
        markFired("weekly");
        fireWebSystemNotification("weekly");
      }
    }
  }

  function buildCalendarRemindersIcs() {
    const ncfg = state.notifications || DEFAULT_STATE.notifications;
    const nt = parseHHMM(ncfg.nightTime, 21, 30);
    const wt = parseHHMM(ncfg.weeklyTime, 18, 0);
    const baseUrl = /^https?:$/i.test(location.protocol || "")
      ? (location.origin + location.pathname.replace(/index\.html$/, ""))
      : "https://arlossrg.github.io/biblia-viva-nvt/";
    const pad2 = (n) => String(n).padStart(2, "0");
    const now = new Date();
    const ymd = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
    const nextSun = new Date(now.getFullYear(), now.getMonth(), now.getDate() + ((7 - now.getDay()) % 7));
    const sunYmd = `${nextSun.getFullYear()}${pad2(nextSun.getMonth() + 1)}${pad2(nextSun.getDate())}`;
    const stamp = `${ymd}T${pad2(now.getHours())}${pad2(now.getMinutes())}00`;
    const events = [];

    if (ncfg.enabled) {
      events.push([
        "BEGIN:VEVENT",
        "UID:biblia-viva-diario@bibliaviva.app",
        `DTSTAMP:${stamp}`,
        `DTSTART:${ymd}T080000`,
        `DTEND:${ymd}T081500`,
        "RRULE:FREQ=DAILY",
        "SUMMARY:Bíblia Viva · Leitura Diária NVT",
        `DESCRIPTION:Abra sua leitura do dia na Bíblia Viva: ${baseUrl}?action=read_full`,
        `URL:${baseUrl}?action=read_full`,
        "BEGIN:VALARM",
        "TRIGGER:PT0M",
        "ACTION:DISPLAY",
        "DESCRIPTION:Hora da leitura diária na Bíblia Viva NVT",
        "END:VALARM",
        "END:VEVENT",
      ].join("\r\n"));
    }
    if (ncfg.nightEnabled) {
      events.push([
        "BEGIN:VEVENT",
        "UID:biblia-viva-noite@bibliaviva.app",
        `DTSTAMP:${stamp}`,
        `DTSTART:${ymd}T${pad2(nt.h)}${pad2(nt.m)}00`,
        `DTEND:${ymd}T${pad2(nt.h)}${pad2(Math.min(59, nt.m + 10))}00`,
        "RRULE:FREQ=DAILY",
        "SUMMARY:Bíblia Viva · Fechamento da Noite (Spurgeon)",
        `DESCRIPTION:Meditação noturna antes de dormir: ${baseUrl}?action=open_night`,
        `URL:${baseUrl}?action=open_night`,
        "BEGIN:VALARM",
        "TRIGGER:PT0M",
        "ACTION:DISPLAY",
        "DESCRIPTION:Fechamento da Noite · Bíblia Viva NVT",
        "END:VALARM",
        "END:VEVENT",
      ].join("\r\n"));
    }
    if (ncfg.weeklyEnabled) {
      events.push([
        "BEGIN:VEVENT",
        "UID:biblia-viva-semanal@bibliaviva.app",
        `DTSTAMP:${stamp}`,
        `DTSTART:${sunYmd}T${pad2(wt.h)}${pad2(wt.m)}00`,
        `DTEND:${sunYmd}T${pad2(wt.h)}${pad2(Math.min(59, wt.m + 15))}00`,
        "RRULE:FREQ=WEEKLY;BYDAY=SU",
        "SUMMARY:Bíblia Viva · Revisão Semanal",
        `DESCRIPTION:Revise suas leituras e anotações da semana: ${baseUrl}?action=open_weekly`,
        `URL:${baseUrl}?action=open_weekly`,
        "BEGIN:VALARM",
        "TRIGGER:PT0M",
        "ACTION:DISPLAY",
        "DESCRIPTION:Revisão Semanal · Bíblia Viva NVT",
        "END:VALARM",
        "END:VEVENT",
      ].join("\r\n"));
    }
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Biblia Viva NVT//Lembretes//PT-BR",
      "CALSCALE:GREGORIAN",
      ...events,
      "END:VCALENDAR",
      "",
    ].join("\r\n");
  }

  function syncNativeReminders(markReadNow) {
    const payload = buildNotificationPayload(markReadNow);
    try {
      if (window.AndroidBridge && window.AndroidBridge.scheduleReminders) {
        window.AndroidBridge.scheduleReminders(JSON.stringify(payload));
      } else {
        if (webNotifTimer) clearInterval(webNotifTimer);
        if (payload.enabled || payload.nightEnabled || payload.weeklyEnabled) {
          webNotifTimer = setInterval(checkDueWebReminders, 60000);
          checkDueWebReminders();
        }
      }
    } catch (_) {}
    return payload;
  }

  function buildPreviewNotification(stage) {
    const p = buildNotificationPayload(false);
    const dp = pad3(p.dayNum);
    const seed = Math.abs(p.rotationSeed + Math.floor(Date.now() / 86400000));
    const stripOuterQuotes = (s) => String(s || "").trim().replace(/^[“”"'«»]+/, "").replace(/[“”"'«»]+(\.?)$/, "$1").trim();
    if (stage === "20h") {
      if (p.isNearEraEnd) {
        return {
          title: `Quase fechando a Era ${p.eraRoman} · Dia ${dp}`,
          body: `Falta muito pouco para concluir ${p.eraName}. Hoje: ${p.dayRef} (${p.dayTitle}).`,
          a1: { label: "Ler ou Ouvir", act: "read_full" },
          a2: { label: "Modo 5 Min", act: "read_5min" },
        };
      }
      const titles = [
        `Faltam poucas horas · Dia ${dp} (${p.dayRef})`,
        `Sua leitura de hoje espera por você · ${p.dayRef}`,
        `Momento com a Palavra · Dia ${dp}`,
        `Preserve seu ritmo · ${p.dayRef}`,
      ];
      const anchorClean = stripOuterQuotes(p.anchorText);
      return {
        title: titles[seed % titles.length],
        body: (anchorClean ? `“${anchorClean}” ` : "") + `Separe alguns minutos para ler ou ouvir ${p.dayRef}.`,
        a1: { label: "Ler ou Ouvir", act: "read_full" },
        a2: { label: "Modo 5 Min", act: "read_5min" },
      };
    }
    if (stage === "24h") {
      const titles = [
        `24h desde sua última leitura · Dia ${dp}`,
        `Dia corrido? Ouça ou faça o Modo 5 Minutos`,
        `Não deixe o ritmo esfriar · ${p.dayRef}`,
        `5 minutos na Palavra mudam o restante do dia`,
      ];
      return {
        title: titles[(seed + 1) % titles.length],
        body: `Completou 24h desde a última leitura. Se hoje estiver apertado, ouça o áudio ou toque em Modo 5 Minutos para ${p.dayRef}.`,
        a1: { label: "Ler ou Ouvir", act: "read_full" },
        a2: { label: "Modo 5 Minutos", act: "read_5min" },
      };
    }
    if (stage === "48h") {
      const qClean = stripOuterQuotes(p.quoteText);
      const qClip = qClean ? `“${qClean}” (${p.quoteRef})` : p.dayTitle;
      return {
        title: `Sem culpa, só graça · Volte em 5 minutos`,
        body: `${qClip} · Passaram 48h desde a última leitura. Retome sem pressa no Dia ${dp}.`,
        a1: { label: "Modo 5 Minutos", act: "read_5min" },
        a2: { label: "Ler Integral", act: "read_full" },
      };
    }
    if (stage === "72h") {
      return {
        title: `As misericórdias se renovam hoje · Dia ${dp}`,
        body: `Faz 3 dias desde a última leitura. Sem peso nem culpa: retome exatamente no Dia ${dp} (${p.dayRef}).`,
        a1: { label: "Retomar Agora", act: "read_full" },
        a2: { label: "Modo 5 Minutos", act: "read_5min" },
      };
    }
    if (stage === "night") {
      const nightClean = stripOuterQuotes(p.nightVerse);
      return {
        title: `Fechamento da Noite · Charles H. Spurgeon`,
        body: `“${nightClean}” (${p.nightRef}) · Toque para ler a meditação noturna completa.`,
        a1: { label: "Abrir Meditação", act: "open_night" },
        a2: null,
      };
    }
    return {
      title: `Revisão Semanal pronta · Era ${p.eraRoman}`,
      body: `${p.weeklyDoneCount > 0 ? `Você registrou ${p.weeklyDoneCount} leituras nos últimos 7 dias. ` : ""}Revise suas anotações, destaques e a Pausa da Era ${p.eraRoman}.`,
      a1: { label: "Abrir Revisão", act: "open_weekly" },
      a2: null,
    };
  }

  let previewTimer = null;
  function showPreviewBanner(stage) {
    const info = buildPreviewNotification(stage);
    const el = $("notif-preview-banner");
    if (!el) return;
    el.innerHTML = `
      <div class="npb-head">
        <span class="npb-app"><span class="npb-dot"></span>Bíblia Viva · Agora (${esc(stage)})</span>
        <button class="npb-close" id="npb-close-btn">Fechar</button>
      </div>
      <div class="npb-title">${esc(info.title)}</div>
      <div class="npb-body">${esc(info.body)}</div>
      <div class="npb-acts">
        <button class="npb-btn primary" id="npb-act1">${esc(info.a1.label)}</button>
        ${info.a2 ? `<button class="npb-btn" id="npb-act2">${esc(info.a2.label)}</button>` : ""}
      </div>`;
    el.classList.remove("hidden");
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => el.classList.add("hidden"), 9000);
    $("npb-close-btn").onclick = () => el.classList.add("hidden");
    $("npb-act1").onclick = () => { el.classList.add("hidden"); handleDeepLink(info.a1.act); };
    if (info.a2 && $("npb-act2")) {
      $("npb-act2").onclick = () => { el.classList.add("hidden"); handleDeepLink(info.a2.act); };
    }
  }

  function handleDeepLink(action) {
    if (!action) return;
    closeModal();
    closeVerseSheet();
    const st = getStats();
    if (action === "read_5min") {
      openDay(st.nextPending, false, "5min");
    } else if (action === "read_full") {
      openDay(st.nextPending, true, "full");
    } else if (action === "open_night") {
      openNightModal(state.lastDay);
    } else if (action === "open_weekly") {
      openWeeklyReviewModal();
    }
  }

  window.bibliaHandleDeepLink = handleDeepLink;
  window.bibliaOnNotifPermission = function (granted) {
    toast(granted ? "Notificações ativadas com sucesso" : "Permissão negada no Android");
    if (granted) syncNativeReminders(false);
    if (!$("modal-overlay").classList.contains("hidden") && $("notif-perm-card")) {
      openNotificationsModal();
    }
  };

  function captureReaderScroll() {
    if (activeTab !== "read" || state.lastMode !== "day" || state.readDepth !== "full") return;
    const el = vp();
    if (!el) return;
    const maxS = Math.max(1, el.scrollHeight - el.clientHeight);
    const pct = Math.min(100, Math.round((el.scrollTop / maxS) * 100));
    state.scrollByDay[String(state.lastDay)] = Math.round(el.scrollTop);
    state.scrollPctByDay[String(state.lastDay)] = pct;
    const bar = $("reader-prog-fill");
    if (bar) bar.style.setProperty("--prog", (pct / 100).toFixed(4));
    const ibar = $("immersive-prog-fill");
    if (ibar) ibar.style.setProperty("--prog", Math.max(0.06, pct / 100).toFixed(4));
  }

  /* === NAVIGATION === */
  function setTab(tab, pushHistory = true) {
    captureReaderScroll();
    document.body.classList.remove("reader-chrome-hidden");
    if (pushHistory && activeTab !== tab) {
      navStack.push(activeTab);
      if (navStack.length > 20) navStack.shift();
    }
    activeTab = tab;
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === tab);
    });
    const ind = $("nav-indicator");
    if (ind) ind.style.setProperty("--tab-idx", String(TAB_INDEX[tab] || 0));
    render();
    syncAudioUi();
    scheduleSave();
  }

  function openDay(dayNum, restoreScroll = true, depth = null) {
    captureReaderScroll();
    state.lastDay = Math.max(1, Math.min(365, dayNum));
    state.lastMode = "day";
    if (depth === "5min" || depth === "full") {
      state.readDepth = depth;
    }
    persistStateNow();
    setTab("read", true);
    requestAnimationFrame(() => {
      const el = vp();
      if (state.readDepth === "full" && restoreScroll && state.scrollByDay[String(state.lastDay)]) {
        el.scrollTop = state.scrollByDay[String(state.lastDay)];
        captureReaderScroll();
      } else {
        el.scrollTop = 0;
        const bar = $("reader-prog-fill");
        if (bar) bar.style.setProperty("--prog", "0");
      }
      if (audio.playing && audio.queue[audio.index]) {
        applySpeakingHighlight(audio.queue[audio.index], false);
      }
      // Warm-up sequencial (bloco 0 -> bloco 1) para Play imediato sem estourar RPM
      const daySnapshot = state.lastDay;
      setTimeout(() => {
        if (activeTab === "read" && state.lastDay === daySnapshot && !audio.playing) {
          warmUpDayAudio(daySnapshot, state.readDepth);
        }
      }, 650);
    });
  }

  function openChapter(book, ch) {
    captureReaderScroll();
    state.lastMode = "chapter";
    state.lastChapter = { b: book, c: Number(ch) };
    persistStateNow();
    setTab("read", true);
    requestAnimationFrame(() => { vp().scrollTop = 0; });
  }

  function render() {
    if (activeTab === "home") renderHome();
    else if (activeTab === "plan") renderPlan();
    else if (activeTab === "read") renderReader();
    else if (activeTab === "study") renderStudy();
    else if (activeTab === "search") renderSearch();
  }

  /* === 1. HOJE v4.0 (CAPA EDITORIAL UNIFICADA + FLUXO CONTÍNUO SOBRE O PAPEL) === */
  function renderHome() {
    const st = getStats();
    const curDayObj = DAYS[state.lastDay - 1];
    const curEra = META.eras[curDayObj.era - 1];
    const curExtra = getDayExtra(state.lastDay);
    const curPct = state.scrollPctByDay[String(state.lastDay)] || 0;
    const nextDayNum = st.nextPending === curDayObj.day ? Math.min(365, curDayObj.day + 1) : st.nextPending;
    const nextDayObj = DAYS[nextDayNum - 1];
    const nextEra = META.eras[nextDayObj.era - 1];
    const nextDayLabel = st.nextPending === curDayObj.day ? "Próximo na trilha" : "Próxima pendente";
    const audioStats = countDayAudioStats(curDayObj.day);

    const salmoSub = curExtra && curExtra.salmo ? `${ptRef(curExtra.salmo.ref)} · ${curExtra.proverbio ? ptRef(curExtra.proverbio.ref) : ""}` : "Salmo e Provérbio com Timothy Keller";
    const noiteSub = curExtra && curExtra.noite ? `${ptRef(curExtra.noite.ref)} · Charles H. Spurgeon` : "Meditação noturna · Spurgeon";

    const eraCards = META.eras.map((e) => {
      const total = e.dayEnd - e.dayStart + 1;
      let done = 0;
      for (let i = e.dayStart; i <= e.dayEnd; i++) if (state.completedDays[String(i)]) done++;
      const p = Math.round((done / total) * 100);
      return `
        <div class="era-mini" data-go-era="${e.era}">
          <div class="era-mini-top"><span>Era ${e.roman}</span><span>${done}/${total}</span></div>
          <div class="era-mini-name">${esc(e.name)}</div>
          <div class="era-mini-bar"><span style="width:${p}%"></span></div>
        </div>`;
    }).join("");

    vp().innerHTML = `
      <header class="today-header">
        <div class="brand-lockup">
          <div class="brand-mark" aria-hidden="true">${I.brand}</div>
          <div>
            <div class="brand-name">Bíblia Viva</div>
            <div class="brand-sub">${getGreeting()} · Era ${curEra.roman}, ${esc(curEra.name)}</div>
          </div>
        </div>
        <div class="header-pills">
          <button class="streak-pill" id="btn-jump-day" title="Sequência e ir para dia">${I.flame} ${st.streak}</button>
          <button class="round-ico-btn" id="top-notif-btn" aria-label="Lembretes">${I.bell}</button>
        </div>
      </header>

      <!-- Capa Editorial Unificada: Versículo do Dia + Leitura de Hoje na mesma peça (Dia 001 aparece 1 única vez na 1ª dobra) -->
      <section class="codex-cover-wrap" aria-label="Versículo e leitura de hoje">
        <div class="codex-cover">
          <div class="votd-hero">
            <img class="votd-bg" src="${curEra.image}" alt="" />
            <div class="votd-scrim"></div>
            <span class="codex-ribbon" aria-hidden="true"></span>
            <div class="votd-top">
              <span class="votd-tag">Versículo do Dia</span>
              <span class="votd-ver">NVT</span>
            </div>
            <div class="votd-quote" id="votd-open-btn" role="button" tabindex="0">“${esc(stripOuterQuotes(curDayObj.dev.q))}”</div>
            <div class="votd-foot-row">
              <div class="votd-ref">${esc(curDayObj.dev.qr)}</div>
              <div class="votd-mini-acts">
                <button class="votd-ico-btn" id="votd-audio-btn" aria-label="Ouvir versículo">${I.volume} Versículo</button>
                <button class="votd-ico-btn" id="votd-art-btn" aria-label="Criar imagem do versículo">${I.image} Arte</button>
                <button class="votd-ico-btn" id="votd-share-btn" aria-label="Compartilhar versículo">${I.share}</button>
              </div>
            </div>
          </div>

          <div class="cover-today">
            <div class="tp-row">
              <span class="tp-kicker">Dia ${pad3(curDayObj.day)}${curPct > 0 ? " · " + curPct + "% lido" : ""}</span>
              <span class="tp-count">${st.doneCount}/365 (${st.pct}%)</span>
            </div>
            <div class="tp-title">${esc(curDayObj.title)}</div>
            <div class="tp-sub">${esc(curDayObj.ref)}</div>
            <div class="tp-prog-track"><div class="tp-prog-fill" style="--prog:${((st.doneCount > 0 ? Math.max(2, st.pct) : 0) / 100).toFixed(4)}"></div></div>
            <div class="tp-actions">
              <button class="tp-btn primary" id="btn-continue-reading">${I.play} Continuar</button>
              <button class="tp-btn audio" id="btn-home-day-audio">${I.headphones} Ouvir ${audioStats.mins} min</button>
            </div>
          </div>
        </div>
      </section>

      ${curExtra && curExtra.ancora_graca ? `
      <section class="home-anchor-flow" aria-label="Frase-Âncora da Graça">
        <div class="home-anchor-lbl">Frase-âncora da graça</div>
        <div class="home-anchor-txt">“${esc(curExtra.ancora_graca)}”</div>
        <div class="home-anchor-foot">
          <span>Paul David Tripp · ${esc(curExtra.ancora_ref || curDayObj.ref)}</span>
          <button class="foot-underline-link" id="home-open-tripp">Meditar</button>
        </div>
      </section>` : ""}

      <div class="home-dual-grid">
      <div class="section">
        <div class="sec-head">
          <div class="sec-title">Ritmos do dia</div>
          <button class="sec-link" id="home-jump-link">Ir para dia</button>
        </div>
        <div class="flow-list">
          <button class="ed-row" data-open-day="${nextDayObj.day}">
            <span class="ed-ico-clean">${I.calendar}</span>
            <div class="ed-copy">
              <div class="ed-title">${nextDayLabel} · ${esc(nextDayObj.title)}</div>
              <div class="ed-sub">Dia ${pad3(nextDayObj.day)} · ${esc(nextDayObj.ref)}</div>
            </div>
            <span class="ed-meta-r">Era ${nextEra.roman}</span>
          </button>

          <button class="ed-row" id="home-5min-btn">
            <span class="ed-ico-clean">${I.clock}</span>
            <div class="ed-copy">
              <div class="ed-title">Modo 5 Minutos</div>
              <div class="ed-sub">Versículo-chave, âncora, exame 3D e oração${st.quickCount ? " · " + st.quickCount + " registrados" : ""}</div>
            </div>
            <span class="ed-meta-r">5 min</span>
          </button>

          <button class="ed-row" id="home-sp-btn">
            <span class="ed-ico-clean">${I.book}</span>
            <div class="ed-copy">
              <div class="ed-title">Salmo e Provérbio do Dia</div>
              <div class="ed-sub">${esc(salmoSub)}</div>
            </div>
            <span class="ed-meta-r">Keller</span>
          </button>

          <button class="ed-row" id="home-night-btn">
            <span class="ed-ico-clean">${I.moon}</span>
            <div class="ed-copy">
              <div class="ed-title">Fechamento da Noite</div>
              <div class="ed-sub">${esc(noiteSub)}</div>
            </div>
            <span class="ed-meta-r">Spurgeon</span>
          </button>

          <button class="ed-row" id="home-weekly-btn">
            <span class="ed-ico-clean">${I.layers}</span>
            <div class="ed-copy">
              <div class="ed-title">Revisão dos Últimos 7 Dias</div>
              <div class="ed-sub">Destaques, notas e pausa da Era ${curEra.roman}</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>
        </div>
      </div>

      <div class="section">
        <div class="sec-head"><div class="sec-title">Biblioteca e ferramentas</div></div>
        <div class="flow-list">
          <button class="ed-row" data-study-jump="profiles">
            <span class="ed-ico-clean">${I.user}</span>
            <div class="ed-copy">
              <div class="ed-title">${(BECAP.profiles || []).length || 100} Perfis Biográficos</div>
              <div class="ed-sub">Qualidades, fraquezas, lições de vida e dados vitais</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>
          <button class="ed-row" data-study-jump="obreiro">
            <span class="ed-ico-clean">${I.briefcase}</span>
            <div class="ed-copy">
              <div class="ed-title">Ferramenta do Obreiro Cristão</div>
              <div class="ed-sub">Evangelismo, discipulado, estudo e pregação prática</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>
          <button class="ed-row" data-study-jump="articles">
            <span class="ed-ico-clean">${I.layers}</span>
            <div class="ed-copy">
              <div class="ed-title">10 Artigos de Teologia Bíblica</div>
              <div class="ed-sub">Síntese doutrinária de Gênesis a Apocalipse</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>
          <button class="ed-row" data-study-jump="tables">
            <span class="ed-ico-clean">${I.table}</span>
            <div class="ed-copy">
              <div class="ed-title">10 Quadros de Estudo</div>
              <div class="ed-sub">Alianças, Festas, Reis, Profetas e Escatologia</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>
          <button class="ed-row" data-study-jump="concordance">
            <span class="ed-ico-clean">${I.compass}</span>
            <div class="ed-copy">
              <div class="ed-title">Concordância Temática (16 Eixos)</div>
              <div class="ed-sub">Referências mapeadas ao plano cronológico</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>
          <button class="ed-row" id="btn-notif-modal">
            <span class="ed-ico-clean">${I.bell}</span>
            <div class="ed-copy">
              <div class="ed-title">Lembretes de Leitura</div>
              <div class="ed-sub">${state.notifications && state.notifications.enabled ? `Ativo · Silêncio ${state.notifications.quietStart} às ${state.notifications.quietEnd}` : "Desativado · Toque para configurar"}</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>
          <button class="ed-row" id="btn-backup-modal">
            <span class="ed-ico-clean">${I.archive}</span>
            <div class="ed-copy">
              <div class="ed-title">Backup e Restauração</div>
              <div class="ed-sub">Exportar ou importar progresso e anotações</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>
          ${canShowInstallRow() ? `
          <button class="ed-row" id="btn-install-pwa">
            <span class="ed-ico-clean">${I.download}</span>
            <div class="ed-copy">
              <div class="ed-title">Instalar no Celular</div>
              <div class="ed-sub">${isIosDevice() ? "Abrir em tela cheia como app no iPhone (offline)" : "Instalar como aplicativo em tela cheia (Android, iPhone e PC)"}</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>` : ""}
        </div>
      </div>
      </div>

      <div class="section">
        <div class="sec-head">
          <div class="sec-title">Progresso pelas 10 Eras</div>
          <button class="sec-link" data-tab-jump="plan">Ver tudo</button>
        </div>
        <div class="era-list">${eraCards}</div>
      </div>

      <div class="section" style="padding-bottom:24px">
        <div class="sec-head"><div class="sec-title">Aparência e leitura</div></div>
        <div style="padding:4px 0 12px;border-top:1px solid var(--border);border-bottom:1px solid var(--border)">
          ${renderThemeSwatchesHtml()}
          <div class="font-row">
            <span id="home-font-lbl" style="font-size:var(--fs-sm);font-weight:500;color:var(--muted)">Tamanho da letra (${state.fontSize.toFixed(1).replace(".0", "")}px)</span>
            <div class="font-btns">
              <button class="mini-pill" id="home-fminus">A−</button>
              <button class="mini-pill" id="home-fplus">A+</button>
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding-top:12px;font-size:var(--fs-sm);color:var(--muted)">
          <span id="home-app-ver">Bíblia Viva · v${APP_VERSION}</span>
          ${!window.AndroidBridge && /^https?:$/i.test(location.protocol || "")
            ? `<button class="foot-underline-link" id="btn-check-pwa-update">Verificar atualização</button>`
            : `<span>Offline · NVT</span>`}
        </div>
      </div>
    `;
    vp().scrollTop = 0;

    $("votd-open-btn").onclick = () => openDay(curDayObj.day, true, "full");
    $("votd-audio-btn").onclick = () => startVotdAudio(curDayObj.day);
    $("votd-art-btn").onclick = () => openVerseArtModal(stripOuterQuotes(curDayObj.dev.q), curDayObj.dev.qr + " · NVT", curDayObj.era);
    $("votd-share-btn").onclick = () => {
      shareContent(
        `Versículo do Dia · ${curDayObj.dev.qr}`,
        `“${curDayObj.dev.q}”\n${curDayObj.dev.qr} (NVT)\n\nBíblia Viva`
      );
    };
    $("btn-continue-reading").onclick = () => openDay(state.lastDay, true, "full");
    $("btn-home-day-audio").onclick = () => {
      openDay(state.lastDay, false, "full");
      setTimeout(() => startDayAudio(state.lastDay), 180);
    };
    $("btn-jump-day").onclick = openJumpDayModal;
    $("home-jump-link").onclick = openJumpDayModal;
    $("top-notif-btn").onclick = openNotificationsModal;
    $("btn-notif-modal").onclick = openNotificationsModal;
    $("btn-backup-modal").onclick = openBackupModal;
    if ($("btn-install-pwa")) $("btn-install-pwa").onclick = openInstallAppModal;
    if ($("btn-check-pwa-update")) {
      $("btn-check-pwa-update").onclick = () => checkForPwaUpdateNow(true);
    }
    $("home-5min-btn").onclick = () => openDay(state.lastDay, false, "5min");
    $("home-sp-btn").onclick = () => openSalmoProverbioModal(state.lastDay);
    $("home-night-btn").onclick = () => openNightModal(state.lastDay);
    $("home-weekly-btn").onclick = () => openWeeklyReviewModal();
    if ($("home-open-tripp")) $("home-open-tripp").onclick = () => openTrippModal(state.lastDay);

    const updateHomeFontLabel = () => {
      const lbl = $("home-font-lbl");
      if (lbl) lbl.textContent = `Tamanho da letra (${state.fontSize.toFixed(1).replace(".0", "")}px)`;
    };
    $("home-fminus").onclick = () => { state.fontSize = Math.max(13.5, +(state.fontSize - 1).toFixed(1)); applyThemeAndFont(); persistStateNow(); updateHomeFontLabel(); };
    $("home-fplus").onclick = () => { state.fontSize = Math.min(24, +(state.fontSize + 1).toFixed(1)); applyThemeAndFont(); persistStateNow(); updateHomeFontLabel(); };

    vp().querySelectorAll("[data-open-day]").forEach((el) => {
      el.onclick = () => openDay(Number(el.getAttribute("data-open-day")), true, "full");
    });
    vp().querySelectorAll("[data-theme-set]").forEach((el) => {
      el.onclick = () => {
        state.theme = el.getAttribute("data-theme-set");
        applyThemeAndFont();
        persistStateNow();
        vp().querySelectorAll("[data-theme-set]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-theme-set") === state.theme);
        });
      };
    });
    vp().querySelectorAll("[data-go-era]").forEach((el) => {
      el.onclick = () => { state.planEra = Number(el.getAttribute("data-go-era")); setTab("plan"); };
    });
    vp().querySelectorAll("[data-study-jump]").forEach((el) => {
      el.onclick = () => { state.studySub = el.getAttribute("data-study-jump"); setTab("study"); };
    });
    vp().querySelectorAll("[data-tab-jump]").forEach((el) => {
      el.onclick = () => setTab(el.getAttribute("data-tab-jump"));
    });
  }

  /* === 2. PLANO 365 === */
  function renderPlan() {
    const st = getStats();
    const eraChips = [
      `<button class="chip ${state.planEra === 0 ? "active" : ""}" data-era="0">Todas (365)</button>`,
      ...META.eras.map((e) => {
        let done = 0;
        const tot = e.dayEnd - e.dayStart + 1;
        for (let i = e.dayStart; i <= e.dayEnd; i++) if (state.completedDays[String(i)]) done++;
        return `<button class="chip ${state.planEra === e.era ? "active" : ""}" data-era="${e.era}">Era ${e.roman} (${done}/${tot})</button>`;
      }),
    ].join("");

    let eraBannerHtml = "";
    if (state.planEra > 0) {
      const e = META.eras[state.planEra - 1];
      eraBannerHtml = `
        <div class="era-banner-card">
          <div class="era-banner-img-wrap">
            <img src="${e.image}" alt="${esc(e.name)}" />
            <div class="era-banner-overlay">
              <div class="era-banner-kicker">Era ${e.roman}: ${esc(e.period)} (Dias ${pad3(e.dayStart)} a ${pad3(e.dayEnd)})</div>
              <div class="era-banner-name">${esc(e.name)}</div>
            </div>
          </div>
          <div class="era-banner-btns">
            <button id="btn-era-open">${I.compass} Abertura</button>
            <button id="btn-era-art">${I.layers} Artigo</button>
            <button id="btn-era-pausa">${I.pause} Pausa</button>
          </div>
        </div>`;
    }

    const filtered = DAYS.filter((d) => {
      if (state.planEra > 0 && d.era !== state.planEra) return false;
      const isDone = !!state.completedDays[String(d.day)];
      if (state.planFilter === "done" && !isDone) return false;
      if (state.planFilter === "pending" && isDone) return false;
      return true;
    });

    const rowsHtml = filtered.length
      ? filtered.map((d) => {
          const isDone = !!state.completedDays[String(d.day)];
          const isQuick = !!(state.completedQuickDays && state.completedQuickDays[String(d.day)]);
          const era = META.eras[d.era - 1];
          const isCur = d.day === state.lastDay;
          const pct = state.scrollPctByDay[String(d.day)] || 0;
          return `
            <div class="day-item ${isDone ? "is-done" : ""} ${isCur ? "is-current" : ""}">
              <button class="day-check ${isDone ? "done" : ""}" data-toggle-day="${d.day}" aria-label="Marcar dia ${d.day}">${I.check}</button>
              <div class="day-info" data-open-day="${d.day}">
                <div class="day-meta">
                  <span class="day-num-badge">Dia ${pad3(d.day)}</span>
                  <span class="day-ref">${esc(d.ref)}</span>
                </div>
                <div class="day-title">${esc(d.title)}</div>
                ${isCur && !isDone ? `<div class="day-prog-mini">Em andamento ${pct > 0 ? "· " + pct + "%" : ""}</div>` : ""}
                ${isQuick && !isDone ? `<div class="day-prog-mini" style="color:var(--amber)">Modo 5 min concluído · leitura integral pendente</div>` : ""}
              </div>
            </div>`;
        }).join("")
      : `<div class="panel panel-pad" style="text-align:center;color:var(--muted);font-size:12.5px">Nenhum dia neste filtro.</div>`;

    vp().innerHTML = `
      <div class="sticky-bar">
        <div class="sticky-top">
          <div>
            <div class="sticky-title">Plano Cronológico 365 Dias</div>
            <div class="sticky-sub">${st.doneCount} lidos · ${365 - st.doneCount} restantes (${st.pct}%)</div>
          </div>
          <button class="icon-btn" id="plan-jump-cur">Dia ${pad3(state.lastDay)}</button>
        </div>
      </div>
      <div class="chips-scroll">${eraChips}</div>
      <div class="filter-wrap">
        <div class="seg-ctrl">
          <button class="seg-btn ${state.planFilter === "all" ? "active" : ""}" data-flt="all">Todos (${filtered.length})</button>
          <button class="seg-btn ${state.planFilter === "pending" ? "active" : ""}" data-flt="pending">Pendentes</button>
          <button class="seg-btn ${state.planFilter === "done" ? "active" : ""}" data-flt="done">Lidos</button>
        </div>
      </div>
      ${eraBannerHtml}
      <div class="day-list">${rowsHtml}</div>
    `;

    $("plan-jump-cur").onclick = () => openDay(state.lastDay, true, "full");
    if ($("btn-era-open")) $("btn-era-open").onclick = () => openEraModal(state.planEra);
    if ($("btn-era-art")) $("btn-era-art").onclick = () => openArticleModal(state.planEra);
    if ($("btn-era-pausa")) $("btn-era-pausa").onclick = () => openPausaModal(state.planEra);

    vp().querySelectorAll("[data-era]").forEach((el) => {
      el.onclick = () => { state.planEra = Number(el.getAttribute("data-era")); scheduleSave(); renderPlan(); };
    });
    vp().querySelectorAll("[data-flt]").forEach((el) => {
      el.onclick = () => { state.planFilter = el.getAttribute("data-flt"); scheduleSave(); renderPlan(); };
    });
    vp().querySelectorAll("[data-toggle-day]").forEach((el) => {
      el.onclick = (ev) => {
        ev.stopPropagation();
        const dn = Number(el.getAttribute("data-toggle-day"));
        toggleDayDone(dn);
        toast(state.completedDays[String(dn)] ? `Dia ${pad3(dn)} marcado como lido` : `Dia ${pad3(dn)} desmarcado`);
        renderPlan();
      };
    });
    vp().querySelectorAll("[data-open-day]").forEach((el) => {
      el.onclick = () => openDay(Number(el.getAttribute("data-open-day")), true, "full");
    });
  }

  /* === 3. LEITOR BÍBLICO v4.0 (CAPITULAR EDITORIAL + NOTAS INTEGRADAS + ÁUDIO) === */
  function renderVersesHtml(book, ch, v1, v2, dayNum) {
    const chObj = NVT[book] && NVT[book][String(ch)];
    if (!chObj) return "";
    const vKeys = Object.keys(chObj.v).map(Number).sort((a, b) => a - b);
    const start = v1 != null ? v1 : vKeys[0];
    const end = v2 != null ? v2 : vKeys[vKeys.length - 1];
    let html = "";
    if (start === 1 && chObj.s) {
      html += `<div class="psalm-sup">${esc(chObj.s)}</div>`;
    }
    html += `<div class="verses-flow">`;
    for (let v = start; v <= end; v++) {
      const txt = chObj.v[String(v)];
      if (!txt) continue;
      const vid = `${book}|${ch}|${v}`;
      const hl = state.highlights[vid] ? "hl-" + state.highlights[vid] : "";
      const hasNote = getVerseNotes(book, ch, v).length > 0 ? " has-note" : "";
      const isFav = !!state.favorites[vid];
      const isSpeaking = audio.playing && audio.queue[audio.index] && audio.queue[audio.index].vid === vid ? " speaking" : "";
      if (v === 1 && start === 1 && txt.length > 1) {
        const firstCh = txt.charAt(0);
        const restTxt = txt.slice(1);
        let bodyHtml = esc(restTxt);
        if (hasNote) {
          const mTail = restTxt.match(/^(.*\s)(\S+)$/);
          if (mTail) {
            bodyHtml = `${esc(mTail[1])}<span class="v-tail-nowrap">${esc(mTail[2])}<span class="v-note-pip" title="Possui nota de estudo">·</span></span>`;
          } else {
            bodyHtml = `<span class="v-tail-nowrap">${esc(restTxt)}<span class="v-note-pip" title="Possui nota de estudo">·</span></span>`;
          }
        }
        html += `<span class="verse verse-dropcap ${hl}${hasNote}${isSpeaking}" data-v="${esc(vid)}" data-day="${dayNum || 0}"><span class="dropcap-letter" aria-hidden="true">${esc(firstCh)}</span>${isFav ? '<span class="vmark" title="Versículo salvo"></span>' : ""}${bodyHtml} </span>`;
      } else {
        html += `<span class="verse ${hl}${hasNote}${isSpeaking}" data-v="${esc(vid)}" data-day="${dayNum || 0}"><span class="vnum">${v}</span>${isFav ? '<span class="vmark" title="Versículo salvo"></span>' : ""}${esc(txt)} </span>`;
      }
    }
    html += `</div>`;
    return html;
  }

  function renderExame3D(exame, dev) {
    if (exame && (exame.pensar || exame.sentir || exame.agir)) {
      return `
        <div data-audio-id="study:exame">
          <span class="sd-lbl">Exame em 3 Dimensões (Mente, Coração e Mãos)</span>
          <div class="exame-grid">
            <div class="exame-item">
              <div class="exame-lbl">${I.mind} Mente · O que crer</div>
              <div class="exame-txt">${esc(exame.pensar)}</div>
            </div>
            <div class="exame-item">
              <div class="exame-lbl">${I.heart} Coração · O que sondar</div>
              <div class="exame-txt">${esc(exame.sentir)}</div>
            </div>
            <div class="exame-item">
              <div class="exame-lbl">${I.hands} Mãos · Como viver hoje</div>
              <div class="exame-txt">${esc(exame.agir)}</div>
            </div>
          </div>
        </div>`;
    }
    return `
      <div data-audio-id="study:exame">
        <div class="sd-sec"><span class="sd-lbl">Para Refletir</span>${esc(dev.rfl)}</div>
        <div class="sd-sec"><span class="sd-lbl">Passo de Ação Hoje</span>${esc(dev.aco)}</div>
      </div>`;
  }

  function renderReader() {
    if (state.lastMode === "chapter" && state.lastChapter) {
      renderChapterReader(state.lastChapter.b, state.lastChapter.c);
      return;
    }
    const d = DAYS[state.lastDay - 1];
    const era = META.eras[d.era - 1];
    const dev = d.dev;
    const dx = getDayExtra(d.day);
    const isDone = !!state.completedDays[String(d.day)];
    const isQuick = !!(state.completedQuickDays && state.completedQuickDays[String(d.day)]);
    const savedNote = state.notes[String(d.day)] || "";
    const curPct = state.scrollPctByDay[String(d.day)] || 0;
    const isEndOfEra = d.day === era.dayEnd;
    const eraPausa = isEndOfEra ? getEraPausa(d.era) : null;
    const aStats = countDayAudioStats(d.day, state.readDepth);
    const isDayPlaying = audio.sourceKey.startsWith("day:" + d.day + ":") && audio.playing;

    let bodyHtml = `
      <div class="day-editorial-head" data-audio-id="day:head">
        <div class="day-editorial-title">${esc(d.title)}</div>
        <div class="day-editorial-sub">Era ${era.roman} · ${esc(era.name)}</div>
      </div>

      <!-- Faixa Fina de Áudio Integrada -->
      <div class="audio-day-strip" id="day-audio-card">
        <button class="audio-day-play" id="btn-day-audio-play" aria-label="Ouvir todo o texto do dia" data-playing="${isDayPlaying}">
          ${playPauseGlyphHtml(isDayPlaying)}
        </button>
        <div class="audio-day-copy">
          <div class="audio-day-t" id="day-audio-status">${isDayPlaying && audio.queue[audio.index] ? "Ouvindo: " + esc(audio.queue[audio.index].label) : (state.readDepth === "5min" ? "Ouvir Modo 5 Minutos" : "Ouvir leitura do dia")}</div>
          <div class="audio-day-s">${state.readDepth === "5min" ? `Devocional e oração (${aStats.mins} min)` : `Bíblia e estudo (${aStats.mins} min)`}</div>
        </div>
        <div class="audio-day-opts">
          ${hasStudioOrR2Audio() ? `<button class="ctrl-chip" id="btn-day-audio-dl" aria-label="Baixar áudio do dia offline">${dayDownloadState.active && dayDownloadState.dayNum === d.day ? `${dayDownloadState.done}/${dayDownloadState.total}` : I.download}</button>` : ""}
          <button class="ctrl-chip" id="btn-day-audio-rate">${rateSlotHtml(state.audioRate || 1.0)}</button>
          <button class="ctrl-chip" id="btn-day-audio-opts" aria-label="Opções de áudio">${I.sliders}</button>
        </div>
      </div>`;

    if (state.readDepth === "5min") {
      bodyHtml += `
        <div class="five-min-banner">
          <div>
            <strong>Modo 5 Minutos · Dia Corrido</strong>
            <span>Pausa essencial registrada separadamente da leitura integral.</span>
          </div>
          <button class="ctrl-chip" id="btn-switch-full">Ler Integral</button>
        </div>

        <div class="sd-quote" data-audio-id="study:quote">
          <div class="note-zone-head"><span class="zone-badge scr">Escritura · NVT</span><span class="note-ref-lbl">${esc(dev.qr)}</span></div>
          “${esc(stripOuterQuotes(dev.q))}”
        </div>

        ${dx && dx.ancora_graca ? `
          <div class="anchor-card" data-audio-id="study:ancora">
            <div class="anchor-kicker"><span>Frase-Âncora da Graça</span><span>Paul David Tripp</span></div>
            <div class="anchor-quote">“${esc(dx.ancora_graca)}”</div>
            <div class="anchor-actions">
              <span class="anchor-src">${esc(dx.ancora_ref || d.ref)}</span>
              ${dx.tripp_texto ? `<button class="pearl-toggle" id="btn-open-tripp">Ler meditação completa</button>` : ""}
            </div>
          </div>` : ""}

        ${dx && dx.perola ? `
          <div class="pearl-box" data-audio-id="study:perola">
            <div class="pearl-meta">Pérola Pastoral · ${esc(dx.perola.autor)} (${esc(dx.perola.obra)})</div>
            <div class="pearl-title">${esc(dx.perola.titulo)}${dx.perola.ref ? " · " + esc(dx.perola.ref) : ""}</div>
            <div class="pearl-txt" id="pearl-body-txt">${esc(dx.perola.resumo)}</div>
            ${dx.perola.texto && dx.perola.texto.length > (dx.perola.resumo || "").length + 20 ? `<button class="pearl-toggle" id="btn-toggle-pearl" data-expanded="0">Expandir leitura pastoral</button>` : ""}
          </div>` : ""}

        ${renderExame3D(dx && dx.exame_3d, dev)}

        <div class="sd-sec" data-audio-id="study:ora">
          <span class="sd-lbl">Oração do Dia</span>
          <div class="prayer-box">${esc(dev.ora)}</div>
        </div>

        <div class="companion-strip">
          <button class="comp-btn" id="r-open-sp">
            <div class="comp-k">Trilha Keller</div>
            <div class="comp-t">Salmo &amp; Provérbio</div>
            <div class="comp-s">${dx && dx.salmo ? esc(dx.salmo.ref) : "Sabedoria diária"}</div>
          </button>
          <button class="comp-btn" id="r-open-night">
            <div class="comp-k">Spurgeon</div>
            <div class="comp-t">Fechamento da Noite</div>
            <div class="comp-s">${dx && dx.noite ? esc(ptRef(dx.noite.ref)) : "Meditação noturna"}</div>
          </button>
        </div>

        <div class="complete-wrap">
          <button class="btn-complete ${isQuick ? "done" : ""}" id="btn-complete-5min">
            ${isQuick ? I.check : I.clock} ${isQuick ? `Modo 5 Minutos Registrado · Dia ${pad3(d.day)}` : `Registrar Modo 5 Minutos · Dia ${pad3(d.day)}`}
          </button>
          <div class="btn-secondary-row">
            <button class="btn-sec" id="btn-prev-day" ${d.day <= 1 ? "disabled" : ""}>${I.chevLeft} Anterior</button>
            <button class="btn-sec" id="btn-share-dev">${I.share} Compartilhar</button>
            <button class="btn-sec" id="btn-next-day" ${d.day >= 365 ? "disabled" : ""}>Próximo ${I.chevRight}</button>
          </div>
        </div>`;
    } else {
      buildDayReadingPlan(d).forEach((entry) => {
        if (entry.kind === "bookIntro") {
          const bi = META.booksIntro[entry.book];
          if (!bi) return;
          const chTot = Object.keys(NVT[entry.book]).length;
          bodyHtml += `
            <div class="book-intro-card" data-audio-id="day:bi:${entry.idx}">
              <div class="book-intro-head" data-toggle-bi>
                <span data-bi-seg="0">Introdução a ${esc(dispBook(entry.book))} (${chTot} cap.)</span>
                ${I.chevDown}
              </div>
              <div class="book-intro-body hidden">
                <p><span data-bi-seg="1"><strong>Autor:</strong> ${esc(bi.author)}</span> · <span data-bi-seg="2"><strong>Data:</strong> ${esc(bi.date)}</span></p>
                <p data-bi-seg="3"><strong>Contexto:</strong> ${esc(bi.audience)}</p>
                <p data-bi-seg="4"><strong>Tema Central:</strong> ${esc(bi.theme)}</p>
                <div class="book-intro-red" data-bi-seg="5"><strong>Na História da Redenção:</strong> <span class="bi-red-txt">${esc(bi.redemption)}</span></div>
                ${BECAP.books && BECAP.books[entry.book] ? `<button class="pearl-toggle" style="margin-top:8px" data-open-book-meta="${esc(entry.book)}">Ver Esboço e Megatemas</button>` : ""}
              </div>
            </div>`;
          return;
        }
        if (entry.kind === "pericope") {
          bodyHtml += `<div class="pericope-title" data-audio-id="day:p:${entry.idx}">${esc(entry.title)}</div>`;
          return;
        }
        const it = entry.item;
        const idx = entry.idx;
        const pk = d.day + ":" + idx;
        const pDone = !!state.completedPassages[pk];
        const pNotes = getPassageNotes(it.b, it.c, it.v1, it.v2);
        bodyHtml += `
          <div class="passage-block">
            <div class="passage-head">
              <div class="passage-head-lbl" data-audio-id="day:ph:${idx}">${esc(it.h)}</div>
              <div class="passage-head-actions">
                ${pNotes.length ? `<button class="pass-notes-btn" data-pass-notes="${esc(it.b)}|${it.c}|${it.v1 != null ? it.v1 : ""}|${it.v2 != null ? it.v2 : ""}">${I.note} Notas (${pNotes.length})</button>` : ""}
                <button class="pass-chk-btn ${pDone ? "done" : ""}" data-pass-chk="${pk}">
                  ${passChkSlotHtml(pDone)}
                </button>
              </div>
            </div>
            ${renderVersesHtml(it.b, it.c, it.v1, it.v2, d.day)}
          </div>`;
      });

      bodyHtml += `
        <div id="study-dev-anchor" class="study-dev-card">
          <div class="codex-ornament" aria-hidden="true"><span></span></div>
          <div class="ed-kicker-bar">
            <span data-audio-id="study:kicker">Estudo Bíblico &amp; Devocional</span>
            <button class="pass-notes-btn" id="btn-audio-from-study">${I.volume} Ouvir Estudo</button>
          </div>
          <div class="sd-title" data-audio-id="study:title">${esc(d.title)}</div>
          <div class="sd-quote" data-audio-id="study:quote">
            <div class="note-zone-head"><span class="zone-badge scr">Escritura · NVT</span><span class="note-ref-lbl">${esc(dev.qr)}</span></div>
            “${esc(stripOuterQuotes(dev.q))}”
          </div>
          <div class="sd-refs"><strong>Referências cruzadas:</strong> ${esc(String(dev.refs || "").replace(/\s*·\s*/g, "; "))}</div>
          <div class="sd-sec" data-audio-id="study:fio"><span class="sd-lbl">Fio da Redenção e Contexto</span>${esc(dev.fio)}</div>
          <div class="sd-lex" data-audio-id="study:lex"><span class="sd-lex-lbl">Palavra no original (Hebraico / Aramaico / Grego)</span><span class="sd-lex-body">${esc(dev.lex)}</span></div>
          <div class="sd-sec" data-audio-id="study:exp"><span class="sd-lbl">Explicando a Palavra</span>${esc(dev.exp)}</div>
          <div class="sd-sec" data-audio-id="study:cri"><span class="sd-lbl">Cristo na Passagem</span>${esc(dev.cri)}</div>

          ${dx && dx.perola ? `
            <div class="pearl-box" data-audio-id="study:perola">
              <div class="pearl-meta">Pérola Pastoral · ${esc(dx.perola.autor)} (${esc(dx.perola.obra)})</div>
              <div class="pearl-title">${esc(dx.perola.titulo)}${dx.perola.ref ? " · " + esc(dx.perola.ref) : ""}</div>
              <div class="pearl-txt" id="pearl-body-txt">${esc(dx.perola.resumo)}</div>
              ${dx.perola.texto && dx.perola.texto.length > (dx.perola.resumo || "").length + 20 ? `<button class="pearl-toggle" id="btn-toggle-pearl" data-expanded="0">Expandir leitura pastoral</button>` : ""}
            </div>` : ""}

          <div class="altar-divider">
            <span class="altar-divider-lbl" data-audio-id="study:altar">Altar Diário · Aplicação Prática</span>
            <span style="font-size:12px;font-weight:600;color:var(--muted)">Meditar, Orar e Viver</span>
          </div>

          ${dx && dx.ancora_graca ? `
            <div class="anchor-card" data-audio-id="study:ancora">
              <div class="anchor-kicker"><span>Frase-Âncora da Graça</span><span>Paul David Tripp</span></div>
              <div class="anchor-quote">“${esc(dx.ancora_graca)}”</div>
              <div class="anchor-actions">
                <span class="anchor-src">${esc(dx.ancora_ref || d.ref)}</span>
                ${dx.tripp_texto ? `<button class="pearl-toggle" id="btn-open-tripp">Ler meditação completa</button>` : ""}
              </div>
            </div>` : ""}

          <div data-audio-id="study:lic">
            <span class="sd-lbl">Três Lições Práticas</span>
            <ol class="sd-list">${dev.lic.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>
          </div>
          <div class="sd-sec" data-audio-id="study:apl"><span class="sd-lbl">Vida Cristã e Aplicação</span>${esc(dev.apl)}</div>

          ${renderExame3D(dx && dx.exame_3d, dev)}

          <div class="sd-sec" data-audio-id="study:ora">
            <span class="sd-lbl">Oração do Dia</span>
            <div class="prayer-box">${esc(dev.ora)}</div>
          </div>

          ${eraPausa ? `
            <div class="pearl-box" data-audio-id="study:pausa" style="margin-top:20px">
              <div class="pearl-meta">Fechamento da Era ${era.roman} · Pausa e Consolidação</div>
              <div class="pearl-title">${esc(eraPausa.title)}</div>
              <div class="pearl-txt">${esc(eraPausa.relembrar)}</div>
              <button class="pearl-toggle" id="btn-open-era-pausa">Abrir guia completo de consolidação</button>
            </div>` : ""}
        </div>

        <div class="companion-strip">
          <button class="comp-btn" id="r-open-sp">
            <div class="comp-k">Trilha Keller</div>
            <div class="comp-t">Salmo &amp; Provérbio</div>
            <div class="comp-s">${dx && dx.salmo ? esc(dx.salmo.ref) : "Sabedoria diária"}</div>
          </button>
          <button class="comp-btn" id="r-open-night">
            <div class="comp-k">Spurgeon</div>
            <div class="comp-t">Fechamento da Noite</div>
            <div class="comp-s">${dx && dx.noite ? esc(ptRef(dx.noite.ref)) : "Meditação noturna"}</div>
          </button>
        </div>

        <div class="notes-card">
          <div class="notes-head">
            <span class="notes-lbl">${I.pen} Minhas Anotações · Dia ${pad3(d.day)}</span>
            <span class="notes-status" id="note-saved-ind"></span>
          </div>
          <textarea class="notes-area" id="day-note-area" placeholder="Escreva aqui o que Deus falou com você nesta leitura, pedidos de oração ou esboço...">${esc(savedNote)}</textarea>
        </div>

        <div class="complete-wrap">
          <button class="btn-complete ${isDone ? "done" : ""}" id="btn-complete-day">
            ${I.check} ${isDone ? `Dia ${pad3(d.day)} Concluído (Toque para desmarcar)` : `Concluir Dia ${pad3(d.day)}${d.day < 365 ? " e Ir para Dia " + pad3(d.day + 1) : ""}`}
          </button>
          <div class="btn-secondary-row">
            <button class="btn-sec" id="btn-prev-day" ${d.day <= 1 ? "disabled" : ""}>${I.chevLeft} Anterior</button>
            <button class="btn-sec" id="btn-share-dev">${I.share} Compartilhar</button>
            <button class="btn-sec" id="btn-next-day" ${d.day >= 365 ? "disabled" : ""}>Próximo ${I.chevRight}</button>
          </div>
        </div>`;
    }

    vp().innerHTML = `
      <div class="reader-top">
        <div class="reader-row1">
          <button class="icon-btn" id="r-prev" aria-label="Dia anterior" ${d.day <= 1 ? "disabled" : ""}>${I.chevLeft}</button>
          <div class="reader-day-center" id="r-jump-trigger">
            <div class="reader-day-lbl">Dia ${pad3(d.day)}${isDone ? " · Lido" : ""}</div>
            <div class="reader-day-ref">${esc(d.ref)}</div>
          </div>
          <div class="reader-top-right">
            ${state.readDepth === "full" ? `<button class="ctrl-chip" id="r-go-dev">Estudo</button>` : `<button class="ctrl-chip" id="r-go-full" data-depth="full">Integral</button>`}
            <button class="ctrl-chip aa-btn" id="r-theme" aria-label="Aparência e leitura">Aa</button>
            <button class="icon-btn" id="r-next" aria-label="Próximo dia" ${d.day >= 365 ? "disabled" : ""}>${I.chevRight}</button>
          </div>
        </div>
        <div class="reader-progress-track"><div class="reader-progress-fill" id="reader-prog-fill" style="--prog:${(curPct / 100).toFixed(4)}"></div></div>
      </div>
      <div class="reader-body">${bodyHtml}</div>
    `;

    $("r-prev").onclick = () => { if (d.day > 1) openDay(d.day - 1, false); };
    $("r-next").onclick = () => { if (d.day < 365) openDay(d.day + 1, false); };
    $("btn-prev-day").onclick = () => { if (d.day > 1) openDay(d.day - 1, false); };
    $("btn-next-day").onclick = () => { if (d.day < 365) openDay(d.day + 1, false); };
    $("r-jump-trigger").onclick = openJumpDayModal;
    $("btn-day-audio-play").onclick = () => startDayAudio(d.day);
    $("btn-day-audio-rate").onclick = () => {
      cycleAudioRate();
      setRateSlot($("btn-day-audio-rate"), state.audioRate || 1.0);
    };
    if ($("btn-day-audio-dl")) $("btn-day-audio-dl").onclick = () => toggleDownloadDayOffline(d.day, state.readDepth);
    $("btn-day-audio-opts").onclick = openAudioSettingsModal;
    if ($("btn-audio-from-study")) {
      $("btn-audio-from-study").onclick = () => startDayAudio(d.day, "study:quote", "full");
    }

    $("r-theme").onclick = openAppearanceModal;
    if ($("r-go-dev")) {
      $("r-go-dev").onclick = () => {
        const target = $("study-dev-anchor");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    }

    vp().querySelectorAll("[data-depth]").forEach((btn) => {
      btn.onclick = () => {
        const nextDepth = btn.getAttribute("data-depth");
        if (state.readDepth !== nextDepth) {
          state.readDepth = nextDepth;
          persistStateNow();
          renderReader();
          vp().scrollTop = 0;
        }
      };
    });
    if ($("btn-switch-full")) {
      $("btn-switch-full").onclick = () => { state.readDepth = "full"; persistStateNow(); renderReader(); vp().scrollTop = 0; };
    }
    if ($("btn-open-tripp")) $("btn-open-tripp").onclick = () => openTrippModal(d.day);
    if ($("btn-open-era-pausa")) $("btn-open-era-pausa").onclick = () => openPausaModal(d.era);
    if ($("r-open-sp")) $("r-open-sp").onclick = () => openSalmoProverbioModal(d.day);
    if ($("r-open-night")) $("r-open-night").onclick = () => openNightModal(d.day);

    if ($("btn-toggle-pearl") && dx && dx.perola) {
      $("btn-toggle-pearl").onclick = () => {
        const btn = $("btn-toggle-pearl");
        const exp = btn.getAttribute("data-expanded") === "1";
        $("pearl-body-txt").textContent = exp ? dx.perola.resumo : dx.perola.texto;
        btn.setAttribute("data-expanded", exp ? "0" : "1");
        btn.textContent = exp ? "Expandir leitura pastoral" : "Recolher leitura pastoral";
      };
    }

    if ($("btn-complete-5min")) {
      $("btn-complete-5min").onclick = () => {
        toggleQuickDay(d.day);
        renderReader();
      };
    }

    vp().querySelectorAll("[data-toggle-bi]").forEach((h) => {
      h.onclick = () => {
        h.nextElementSibling.classList.toggle("hidden");
        if (h.parentElement) h.parentElement.classList.toggle("open");
      };
    });

    vp().querySelectorAll("[data-open-book-meta]").forEach((btn) => {
      btn.onclick = () => openBookMetaModal(btn.getAttribute("data-open-book-meta"));
    });

    vp().querySelectorAll("[data-pass-notes]").forEach((btn) => {
      btn.onclick = () => {
        const [b, c, v1s, v2s] = btn.getAttribute("data-pass-notes").split("|");
        openStudyNotesModal(b, Number(c), v1s ? Number(v1s) : null, v2s ? Number(v2s) : null);
      };
    });

    vp().querySelectorAll("[data-pass-chk]").forEach((btn) => {
      btn.onclick = () => {
        const pk = btn.getAttribute("data-pass-chk");
        if (state.completedPassages[pk]) delete state.completedPassages[pk];
        else state.completedPassages[pk] = true;
        setPassChkSlot(btn, !!state.completedPassages[pk]);
        persistStateNow();
        if (state.completedPassages[pk]) syncNativeReminders(true);
      };
    });

    if ($("day-note-area")) {
      $("day-note-area").addEventListener("input", (e) => {
        state.notes[String(d.day)] = e.target.value;
        $("note-saved-ind").textContent = "Salvo";
        scheduleSave();
      });
    }

    if ($("btn-complete-day")) {
      $("btn-complete-day").onclick = () => {
        if (!isDone) {
          toggleDayDone(d.day, true);
          toast(`Dia ${pad3(d.day)} concluído`);
          if (d.day < 365) openDay(d.day + 1, false, "full");
          else renderReader();
        } else {
          toggleDayDone(d.day, false);
          toast(`Dia ${pad3(d.day)} desmarcado`);
          renderReader();
        }
      };
    }

    $("btn-share-dev").onclick = () => {
      const ancoraLine = dx && dx.ancora_graca ? `\nÂncora da Graça: “${dx.ancora_graca}”\n` : "\n";
      const msg = `Dia ${pad3(d.day)} · ${d.title}\n“${dev.q}” — ${dev.qr} (NVT)${ancoraLine}\nOração: ${dev.ora}\n\nBíblia Viva · NVT`;
      shareContent(`Dia ${pad3(d.day)} · Bíblia Viva`, msg);
    };

    wireVerseClicks();
  }

  function renderChapterReader(book, ch) {
    const chNums = Object.keys(NVT[book]).map(Number).sort((a, b) => a - b);
    const maxCh = chNums[chNums.length - 1];
    const cronoDay = META.bookChDay[book + "|" + ch] || 1;
    const chNotes = getPassageNotes(book, ch, null, null);
    const isChPlaying = audio.sourceKey === `ch:${book}|${ch}` && audio.playing;
    const hasBookMeta = !!(BECAP.books && BECAP.books[book]);

    vp().innerHTML = `
      <div class="reader-top">
        <div class="reader-row1">
          <button class="icon-btn" id="ch-prev" aria-label="Capítulo anterior" ${ch <= 1 ? "disabled" : ""}>${I.chevLeft}</button>
          <div class="reader-day-center" id="ch-pick-trigger">
            <div class="reader-day-lbl">${esc(dispBook(book))} ${ch}</div>
            <div class="reader-day-ref">Leitura Canônica · NVT</div>
          </div>
          <div class="reader-top-right">
            <button class="ctrl-chip" id="ch-go-crono">Plano · Dia ${pad3(cronoDay)}</button>
            <button class="ctrl-chip aa-btn" id="r-theme" aria-label="Aparência e leitura">Aa</button>
            <button class="icon-btn" id="ch-next" aria-label="Próximo capítulo" ${ch >= maxCh ? "disabled" : ""}>${I.chevRight}</button>
          </div>
        </div>
        <div class="reader-progress-track"><div class="reader-progress-fill" id="reader-prog-fill" style="--prog:0"></div></div>
      </div>
      <div class="reader-body">
        <div class="day-editorial-head">
          <div class="day-editorial-title">${esc(dispBook(book))}, capítulo ${ch}</div>
          ${hasBookMeta ? `<div class="day-editorial-sub"><button class="inline-ref" id="ch-open-meta">Ver visão geral, esboço e megatemas</button></div>` : ""}
        </div>
        <div class="audio-day-strip">
          <button class="audio-day-play" id="r-audio-btn" aria-label="Ouvir capítulo" data-playing="${isChPlaying}">${playPauseGlyphHtml(isChPlaying)}</button>
          <div class="audio-day-copy">
            <div class="audio-day-t">Ouvir ${esc(dispBook(book))} ${ch}</div>
            <div class="audio-day-s">Leitura em áudio sincronizado</div>
          </div>
          ${chNotes.length ? `<button class="pass-notes-btn" id="ch-open-notes">${I.note} Notas (${chNotes.length})</button>` : ""}
        </div>
        ${renderVersesHtml(book, ch, null, null, cronoDay)}
        <div class="btn-secondary-row" style="margin-top:24px">
          <button class="btn-sec" id="ch-bot-prev" ${ch <= 1 ? "disabled" : ""}>${I.chevLeft} Cap. ${ch - 1}</button>
          <button class="btn-sec" id="ch-bot-pick">Capítulos</button>
          <button class="btn-sec" id="ch-bot-next" ${ch >= maxCh ? "disabled" : ""}>Cap. ${ch + 1} ${I.chevRight}</button>
        </div>
      </div>
    `;
    $("ch-prev").onclick = () => { if (ch > 1) openChapter(book, ch - 1); };
    $("ch-next").onclick = () => { if (ch < maxCh) openChapter(book, ch + 1); };
    $("ch-bot-prev").onclick = () => { if (ch > 1) openChapter(book, ch - 1); };
    $("ch-bot-next").onclick = () => { if (ch < maxCh) openChapter(book, ch + 1); };
    $("ch-bot-pick").onclick = () => openBookChaptersModal(book);
    $("ch-pick-trigger").onclick = () => openBookChaptersModal(book);
    $("r-audio-btn").onclick = () => startChapterAudio(book, ch);
    if ($("ch-open-notes")) $("ch-open-notes").onclick = () => openStudyNotesModal(book, ch, null, null);
    if ($("ch-open-meta")) $("ch-open-meta").onclick = () => openBookMetaModal(book);
    $("ch-go-crono").onclick = () => openDay(cronoDay, false, "full");
    $("r-theme").onclick = openAppearanceModal;
    wireVerseClicks();
  }

  function wireVerseClicks() {
    vp().querySelectorAll(".verse").forEach((sp) => {
      sp.onclick = () => {
        const vid = sp.getAttribute("data-v");
        const dayNum = Number(sp.getAttribute("data-day")) || 1;
        const [b, c, v] = vid.split("|");
        const txt = NVT[b][c].v[v];
        openVerseSheet({ vid, b, c: Number(c), v: Number(v), txt, dayNum, el: sp });
      };
    });
  }

  /* === 4. ESTUDOS & BÍBLIA CANÔNICA === */
  function renderStudy() {
    const profCount = (BECAP.profiles || []).length;
    const subs = [
      ["books", "66 Livros NVT"],
      ["profiles", `${profCount || 100} Perfis`],
      ["obreiro", "Obreiro Cristão"],
      ["articles", "10 Artigos"],
      ["tables", "10 Quadros"],
      ["concordance", "Concordância"],
      ["pausas", "10 Pausas"],
      ["timeline", "Linha do Tempo"],
    ];
    let content = "";

    if (state.studySub === "books") {
      const at = META.bookOrder.slice(0, 39);
      const nt = META.bookOrder.slice(39);
      const renderGrid = (arr) => arr.map((b) => {
        const chs = Object.keys(NVT[b]).length;
        return `<div class="book-tile" data-pick-book="${esc(b)}">
          <div class="book-tile-name">${esc(dispBook(b))}</div>
          <div class="book-tile-sub">${chs} ${chs === 1 ? "cap." : "caps."}</div>
        </div>`;
      }).join("");
      content = `
        <div class="section"><div class="sec-head"><div class="sec-title">Antigo Testamento · 39 Livros</div></div></div>
        <div class="book-grid">${renderGrid(at)}</div>
        <div class="section"><div class="sec-head"><div class="sec-title">Novo Testamento · 27 Livros</div></div></div>
        <div class="book-grid">${renderGrid(nt)}</div>`;
    } else if (state.studySub === "profiles") {
      const qn = (profileQuery || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const list = (BECAP.profiles || []).map((p, idx) => ({ p, idx })).filter(({ p }) => {
        if (!qn) return true;
        const hay = (p.name + " " + (p.ref || "") + " " + (p.vitais || "")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return hay.includes(qn);
      });
      content = `
        <div class="prof-search-wrap">
          <input id="prof-search-in" class="search-input" type="search" value="${esc(profileQuery)}" placeholder="Filtrar personagem (Moisés, Davi, Paulo)" />
        </div>
        <div class="section" style="padding-top:4px"><div class="flow-list">` +
        (list.length
          ? list.map(({ p, idx }) => `
            <button class="ed-row" data-open-prof="${idx}">
              <span class="ed-idx">${String(idx + 1).padStart(2, "0")}</span>
              <div class="ed-copy">
                <div class="ed-title">${esc(p.name)}</div>
                <div class="ed-sub">${esc(ptRef(p.ref || p.intro || "Qualidades, lições e dados vitais"))}</div>
              </div>
              <span class="ed-chev">${I.chevRight}</span>
            </button>`).join("")
          : `<div style="padding:18px 0;text-align:center;color:var(--muted);font-size:13px">Nenhum perfil encontrado para “${esc(profileQuery)}”.</div>`) +
        `</div></div>`;
    } else if (state.studySub === "obreiro") {
      const guides = BECAP.obreiro || [];
      content = `<div class="section" style="padding-top:4px"><div class="flow-list">` + guides.map((g, idx) => `
        <button class="ed-row" data-open-obreiro="${idx}">
          <span class="ed-idx">0${idx + 1}</span>
          <div class="ed-copy">
            <div class="ed-title">${esc(g.title)}</div>
            <div class="ed-sub">${g.paragraphs.length} tópicos práticos de discipulado e aplicação</div>
          </div>
          <span class="ed-chev">${I.chevRight}</span>
        </button>`).join("") + `</div></div>`;
    } else if (state.studySub === "articles") {
      content = `<div class="section" style="padding-top:4px"><div class="flow-list">` + META.eras.map((e) => {
        const art = META.articles[String(e.era)];
        return `<button class="ed-row" data-open-art="${e.era}">
          <span class="ed-idx">${e.roman}</span>
          <div class="ed-copy">
            <div class="ed-title">${esc(art.headline)}</div>
            <div class="ed-sub">Era ${e.roman} (${esc(e.name)}): ${esc(art.subtitle)}</div>
          </div>
          <span class="ed-chev">${I.chevRight}</span>
        </button>`;
      }).join("") + `</div></div>`;
    } else if (state.studySub === "tables") {
      content = `<div class="section" style="padding-top:4px"><div class="flow-list">` + META.tables.map((t, idx) => {
        const era = META.eras[t.afterEra - 1];
        return `<button class="ed-row" data-open-tbl="${idx}">
          <span class="ed-idx">${String(idx + 1).padStart(2, "0")}</span>
          <div class="ed-copy">
            <div class="ed-title">${esc(t.shortTitle)}</div>
            <div class="ed-sub">Após Era ${era.roman} · ${esc(t.subtitle)}</div>
          </div>
          <span class="ed-chev">${I.chevRight}</span>
        </button>`;
      }).join("") + `</div></div>`;
    } else if (state.studySub === "concordance") {
      content = `<div class="section" style="padding-top:6px">` + META.concordance.map((th) => `
        <div class="mod-sec">
          <div class="sec-title" style="font-size:15.5px;margin-bottom:8px;color:var(--accent)">${esc(th.title)}</div>
          ${th.refs.map((r) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 2px;border-top:1px solid var(--border);cursor:pointer;font-size:13px" data-open-day="${r.day}">
              <span><strong>${esc(dispBook(r.b))}</strong> ${esc(r.d)}</span>
              <span style="font-size:11.5px;font-weight:600;color:var(--muted);flex-shrink:0;margin-left:8px">Dia ${pad3(r.day)}</span>
            </div>`).join("")}
        </div>`).join("") + `</div>`;
    } else if (state.studySub === "pausas") {
      content = `<div class="section" style="padding-top:4px"><div class="flow-list">` + META.eras.map((e) => {
        const pz = getEraPausa(e.era);
        if (!pz) return "";
        return `<button class="ed-row" data-open-pausa="${e.era}">
          <span class="ed-idx">${e.roman}</span>
          <div class="ed-copy">
            <div class="ed-title">${esc(pz.title)}</div>
            <div class="ed-sub">Dias ${pad3(e.dayStart)}–${pad3(e.dayEnd)} · ${esc(pz.relembrar)}</div>
          </div>
          <span class="ed-chev">${I.chevRight}</span>
        </button>`;
      }).join("") + `</div></div>`;
    } else if (state.studySub === "timeline") {
      content = `<div class="section"><div class="tbl-scroll"><table class="study-tbl">
        <thead><tr>${META.timeline.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${META.timeline.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div></div>`;
    }

    vp().innerHTML = `
      <div class="sticky-bar editorial-top">
        <div class="sticky-title">Bíblia NVT &amp; Biblioteca de Estudos</div>
        <div class="sticky-sub">66 livros canônicos, ${profCount || 100} perfis, notas, artigos e quadros</div>
      </div>
      <div class="subtabs">
        ${subs.map(([k, lbl]) => `<button class="chip ${state.studySub === k ? "active" : ""}" data-sub="${k}">${lbl}</button>`).join("")}
      </div>
      ${content}
    `;
    vp().scrollTop = 0;

    vp().querySelectorAll("[data-sub]").forEach((el) => {
      el.onclick = () => { state.studySub = el.getAttribute("data-sub"); scheduleSave(); renderStudy(); };
    });
    if ($("prof-search-in")) {
      $("prof-search-in").oninput = (e) => {
        profileQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderStudy();
        const ni = $("prof-search-in");
        if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (_) {} }
      };
    }
    vp().querySelectorAll("[data-open-prof]").forEach((el) => {
      el.onclick = () => openProfileModal(Number(el.getAttribute("data-open-prof")));
    });
    vp().querySelectorAll("[data-open-obreiro]").forEach((el) => {
      el.onclick = () => openObreiroModal(Number(el.getAttribute("data-open-obreiro")));
    });
    vp().querySelectorAll("[data-pick-book]").forEach((el) => {
      el.onclick = () => openBookChaptersModal(el.getAttribute("data-pick-book"));
    });
    vp().querySelectorAll("[data-open-art]").forEach((el) => {
      el.onclick = () => openArticleModal(Number(el.getAttribute("data-open-art")));
    });
    vp().querySelectorAll("[data-open-tbl]").forEach((el) => {
      el.onclick = () => openTableModal(Number(el.getAttribute("data-open-tbl")));
    });
    vp().querySelectorAll("[data-open-pausa]").forEach((el) => {
      el.onclick = () => openPausaModal(Number(el.getAttribute("data-open-pausa")));
    });
    vp().querySelectorAll("[data-open-day]").forEach((el) => {
      el.onclick = () => openDay(Number(el.getAttribute("data-open-day")), false, "full");
    });
  }

  /* === 5. BUSCA, SALVOS, NOTAS PESSOAIS & REVISÃO SEMANAL === */
  function renderSearch() {
    const favTotal = Object.keys(state.favorites).length;
    const subTitles = {
      favs: ["Versículos Salvos", "Destaques e favoritos na Bíblia NVT"],
      notes: ["Minhas Anotações", "Notas pessoais separadas da Escritura"],
      weekly: ["Revisão Semanal", "Resumo dos últimos 7 dias e Pausa da Era"],
    };
    const topBlock = state.searchSub === "search"
      ? `<div class="search-box-wrap">
          <input id="search-in" class="search-input" type="search" value="${esc(lastQuery)}" placeholder="Buscar versículo, estudo ou nota..." />
        </div>`
      : `<div class="sticky-bar">
          <div class="sticky-title">${subTitles[state.searchSub][0]}</div>
          <div class="sticky-sub">${subTitles[state.searchSub][1]}</div>
        </div>`;

    vp().innerHTML = `
      ${topBlock}
      <div class="filter-wrap" style="padding-top:10px">
        <div class="seg-ctrl">
          <button class="seg-btn ${state.searchSub === "search" ? "active" : ""}" data-ssub="search">Pesquisa</button>
          <button class="seg-btn ${state.searchSub === "favs" ? "active" : ""}" data-ssub="favs">Salvos (${favTotal})</button>
          <button class="seg-btn ${state.searchSub === "notes" ? "active" : ""}" data-ssub="notes">Notas</button>
          <button class="seg-btn ${state.searchSub === "weekly" ? "active" : ""}" data-ssub="weekly">Semana</button>
        </div>
      </div>
      <div id="search-results" class="section" style="padding-top:6px"></div>
    `;

    vp().querySelectorAll("[data-ssub]").forEach((b) => {
      b.onclick = () => { state.searchSub = b.getAttribute("data-ssub"); scheduleSave(); renderSearch(); };
    });

    const inp = $("search-in");
    if (inp) {
      let deb = null;
      inp.oninput = () => {
        lastQuery = inp.value;
        clearTimeout(deb);
        deb = setTimeout(renderSearchBody, 170);
      };
    }
    renderSearchBody();
  }

  function buildWeeklySummaryHtml() {
    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    const recentFull = [];
    const recentQuick = [];
    Object.keys(state.completedDays).forEach((k) => {
      const iso = state.completedDays[k];
      if (typeof iso === "string" && iso.length === 10 && new Date(iso + "T00:00:00") >= cutoff) {
        recentFull.push({ day: Number(k), iso });
      }
    });
    Object.keys(state.completedQuickDays || {}).forEach((k) => {
      const iso = state.completedQuickDays[k];
      if (typeof iso === "string" && iso.length === 10 && new Date(iso + "T00:00:00") >= cutoff) {
        recentQuick.push({ day: Number(k), iso });
      }
    });
    recentFull.sort((a, b) => a.day - b.day);
    recentQuick.sort((a, b) => a.day - b.day);

    const daySet = new Set([...recentFull.map((x) => x.day), ...recentQuick.map((x) => x.day)]);
    if (daySet.size === 0) {
      const startD = Math.max(1, state.lastDay - 6);
      for (let i = startD; i <= state.lastDay; i++) daySet.add(i);
    }
    const recentNotes = [...daySet].filter((dn) => state.notes[String(dn)] && state.notes[String(dn)].trim());
    const curDayObj = DAYS[state.lastDay - 1];
    const era = META.eras[curDayObj.era - 1];
    const pausa = getEraPausa(curDayObj.era);
    const favCount = Object.keys(state.favorites).length;
    const hlCount = Object.keys(state.highlights).length;

    return `
      <div class="mod-sec">
        <div class="mod-h2">Últimos 7 Dias</div>
        <div class="wk-metrics">
          <div class="wk-metric">
            <div class="wk-metric-val">${recentFull.length}</div>
            <div class="wk-metric-lbl">Integrais</div>
          </div>
          <div class="wk-metric">
            <div class="wk-metric-val">${recentQuick.length}</div>
            <div class="wk-metric-lbl">Modo 5 min</div>
          </div>
          <div class="wk-metric">
            <div class="wk-metric-val">${favCount + hlCount}</div>
            <div class="wk-metric-lbl">Marcações</div>
          </div>
        </div>
      </div>

      <div class="mod-sec">
        <div class="mod-lbl">Minhas Anotações Recentes (${recentNotes.length})</div>
        ${recentNotes.length ? recentNotes.map((dn) => {
          const d = DAYS[dn - 1];
          return `<div class="res-card" data-open-day="${dn}">
            <div class="res-ref">Dia ${pad3(dn)} · ${esc(d.ref)}</div>
            <div class="res-txt sans">${esc(state.notes[String(dn)])}</div>
          </div>`;
        }).join("") : `<div style="font-size:var(--fs-body);color:var(--muted);line-height:1.55">Escreva anotações curtas ao final de suas leituras para enxergar o fio do que Deus falou com você nesta semana.</div>
        <button class="btn-sec" id="wk-write-note-btn" data-open-day-note="${state.lastDay}" style="margin-top:8px;width:100%">${I.pen} Escrever anotação do Dia ${pad3(state.lastDay)}</button>`}
      </div>

      ${pausa ? `
        <div class="mod-sec">
          <div class="mod-lbl">Pausa da Era ${era.roman} · ${esc(era.name)}</div>
          <div class="mod-lead" style="margin-top:4px;color:var(--text)"><strong>Relembrar:</strong> ${esc(pausa.relembrar)}</div>
          <div class="mod-lead" style="margin-top:6px"><strong>Silenciar:</strong> ${esc(pausa.silenciar)}</div>
          <div class="mod-lead" style="margin-top:6px"><strong>Agradecer:</strong> ${esc(pausa.agradecer)}</div>
        </div>` : ""}`;
  }

  function countLocalSearchCorpus() {
    if (window.__bibliaCorpusStats) return window.__bibliaCorpusStats;
    let verses = 0;
    Object.keys(NVT || {}).forEach((b) => {
      Object.keys(NVT[b] || {}).forEach((c) => {
        verses += Object.keys((NVT[b][c] && NVT[b][c].v) || {}).length;
      });
    });
    let notes = 0;
    Object.keys((BECAP && BECAP.notes) || {}).forEach((k) => {
      notes += (BECAP.notes[k] || []).length;
    });
    const profiles = ((BECAP && BECAP.profiles) || []).length;
    window.__bibliaCorpusStats = { verses, notes, profiles, books: (META.bookOrder || []).length };
    return window.__bibliaCorpusStats;
  }

  function renderSearchBody() {
    const box = $("search-results");
    if (!box) return;

    if (state.searchSub === "weekly") {
      box.innerHTML = buildWeeklySummaryHtml();
      box.querySelectorAll("[data-open-day]").forEach((el) => {
        el.onclick = () => openDay(Number(el.getAttribute("data-open-day")), true, "full");
      });
      const wnBtn = $("wk-write-note-btn");
      if (wnBtn) {
        wnBtn.onclick = () => {
          openDay(Number(wnBtn.getAttribute("data-open-day-note")), false, "full");
          setTimeout(() => {
            const ta = $("day-note-area");
            if (ta) { ta.scrollIntoView({ behavior: "smooth", block: "center" }); ta.focus(); }
          }, 220);
        };
      }
      return;
    }

    if (state.searchSub === "favs") {
      const favs = Object.keys(state.favorites).map((vid) => {
        const [b, c, v] = vid.split("|");
        const txt = NVT[b] && NVT[b][c] && NVT[b][c].v[v] ? NVT[b][c].v[v] : "";
        return { vid, b, c: Number(c), v: Number(v), txt, day: META.bookChDay[b + "|" + c] || 1 };
      });
      const hls = Object.keys(state.highlights).filter((vid) => !state.favorites[vid]).map((vid) => {
        const [b, c, v] = vid.split("|");
        const txt = NVT[b] && NVT[b][c] && NVT[b][c].v[v] ? NVT[b][c].v[v] : "";
        return { vid, b, c: Number(c), v: Number(v), txt, day: META.bookChDay[b + "|" + c] || 1, hl: state.highlights[vid] };
      });
      const all = [...favs, ...hls];
      if (!all.length) {
        box.innerHTML = `<div class="panel panel-pad" style="text-align:center;color:var(--muted);font-size:12.5px">Toque em qualquer versículo durante a leitura para destacar ou favoritar.</div>`;
        return;
      }
      box.innerHTML = `<div class="panel">` + all.map((x) => `
        <div class="res-card" data-open-ch="${esc(x.b)}|${x.c}">
          <div class="res-ref">${state.favorites[x.vid] ? "Salvo" : "Destaque"}: ${esc(dispBook(x.b))} ${x.c}.${x.v} (Dia ${pad3(x.day)})</div>
          <div class="res-txt">${esc(x.txt)}</div>
        </div>`).join("") + `</div>`;
      box.querySelectorAll("[data-open-ch]").forEach((el) => {
        el.onclick = () => { const [b, c] = el.getAttribute("data-open-ch").split("|"); openChapter(b, Number(c)); };
      });
      return;
    }

    if (state.searchSub === "notes") {
      const entries = Object.keys(state.notes).filter((k) => state.notes[k] && state.notes[k].trim()).sort((a, b) => Number(a) - Number(b));
      if (!entries.length) {
        box.innerHTML = `<div class="panel panel-pad" style="text-align:center;color:var(--muted);font-size:12.5px">Suas anotações pessoais feitas ao final de cada dia aparecerão aqui, separadas do texto bíblico.</div>`;
        return;
      }
      box.innerHTML = entries.map((dn) => {
        const d = DAYS[Number(dn) - 1];
        return `
          <div class="note-card" style="cursor:pointer" data-open-day="${dn}">
            <div class="note-scripture-zone">
              <div class="note-zone-head">
                <span class="zone-badge scr">Escritura · NVT</span>
                <span class="note-ref-lbl">${esc(d.dev.qr)} · Dia ${pad3(dn)}</span>
              </div>
              <div class="note-scripture-txt">“${esc(stripOuterQuotes(d.dev.q))}”</div>
            </div>
            <div class="note-comment-zone">
              <div class="note-zone-head">
                <span class="zone-badge usr">Minha Anotação</span>
                <span style="font-size:10.5px;color:var(--muted);font-weight:700">${esc(d.ref)}</span>
              </div>
              <div class="note-comment-body"><p>${esc(state.notes[dn])}</p></div>
            </div>
          </div>`;
      }).join("");
      box.querySelectorAll("[data-open-day]").forEach((el) => {
        el.onclick = () => openDay(Number(el.getAttribute("data-open-day")), true, "full");
      });
      return;
    }

    const q = (lastQuery || "").trim().toLowerCase();
    if (q.length < 2) {
      const corpus = countLocalSearchCorpus();
      const quickTopics = ["Graça", "Espírito Santo", "Arrebatamento", "Aliança", "Oração", "Sabedoria", "Harpazo", "Maranata"];
      const curDayObj = DAYS[state.lastDay - 1];
      box.innerHTML = `
        <div class="search-stats-bar" aria-label="Acervo offline disponível">
          <div class="search-stat-cell">
            <div class="search-stat-val">${corpus.verses.toLocaleString("pt-BR")}</div>
            <div class="search-stat-lbl">Versículos NVT</div>
          </div>
          <div class="search-stat-cell">
            <div class="search-stat-val">${corpus.notes.toLocaleString("pt-BR")}</div>
            <div class="search-stat-lbl">Notas de estudo</div>
          </div>
          <div class="search-stat-cell">
            <div class="search-stat-val">${corpus.profiles}</div>
            <div class="search-stat-lbl">Perfis (${corpus.books} livros)</div>
          </div>
        </div>

        <div class="mod-sec">
          <div class="mod-lbl">Temas frequentes para explorar em 1 toque</div>
          <div class="quick-chips-wrap">
            ${quickTopics.map((t) => `<button type="button" class="quick-topic-chip" data-quick-query="${esc(t)}">${esc(t)}</button>`).join("")}
          </div>
        </div>

        <div class="mod-sec">
          <div class="mod-lbl">Retomar leitura ativa</div>
          <button class="ed-row" id="search-resume-day" data-open-day="${curDayObj.day}">
            <span class="ed-ico-clean">${I.book}</span>
            <div class="ed-copy">
              <div class="ed-title">Dia ${pad3(curDayObj.day)}: ${esc(curDayObj.title)}</div>
              <div class="ed-sub">${esc(curDayObj.ref)}</div>
            </div>
            <span class="ed-chev">${I.chevRight}</span>
          </button>
        </div>`;
      box.querySelectorAll("[data-quick-query]").forEach((btn) => {
        btn.onclick = () => {
          const term = btn.getAttribute("data-quick-query") || "";
          lastQuery = term;
          const inp = $("search-in");
          if (inp) inp.value = term;
          renderSearchBody();
        };
      });
      if ($("search-resume-day")) {
        $("search-resume-day").onclick = () => openDay(curDayObj.day, true, "full");
      }
      return;
    }

    const qNorm = q.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const results = [];

    for (let i = 0; i < DAYS.length && results.length < 18; i++) {
      const d = DAYS[i];
      const dx = getDayExtra(d.day);
      const extraHay = dx ? ` ${dx.ancora_graca || ""} ${dx.perola ? dx.perola.titulo + " " + dx.perola.autor : ""}` : "";
      const hay = (d.title + " " + d.ref + " " + d.dev.lex + " " + d.dev.fio + extraHay)
        .toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (hay.includes(qNorm)) {
        results.push({ type: "day", day: d.day, ref: `Estudo do Dia ${pad3(d.day)} (${d.ref})`, txt: `${d.title} · ${d.dev.lex}` });
      }
    }

    const profs = BECAP.profiles || [];
    for (let pi = 0; pi < profs.length && results.length < 24; pi++) {
      const p = profs[pi];
      const hay = (p.name + " " + (p.ref || "") + " " + (p.intro || "")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (hay.includes(qNorm)) {
        results.push({ type: "prof", idx: pi, ref: `Perfil Biográfico · ${p.name}`, txt: p.intro || p.qualidades || p.ref });
      }
    }

    const bNotes = BECAP.notes || {};
    let bnHits = 0;
    outerNotes: for (const chKey of Object.keys(bNotes)) {
      const [bk, chs] = chKey.split("|");
      const arr = bNotes[chKey];
      for (let ni = 0; ni < arr.length; ni++) {
        const it = arr[ni];
        if ((it.ref + " " + it.t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(qNorm)) {
          results.push({ type: "bnote", b: bk, c: Number(chs), v1: it.v1, v2: it.v2, ref: `Comentário · ${it.ref}`, txt: it.t.slice(0, 220) + (it.t.length > 220 ? "…" : "") });
          bnHits++;
          if (bnHits >= 14) break outerNotes;
        }
      }
    }

    outer: for (let bi = 0; bi < META.bookOrder.length; bi++) {
      const bk = META.bookOrder[bi];
      const chs = NVT[bk];
      const chKeys = Object.keys(chs);
      for (let ci = 0; ci < chKeys.length; ci++) {
        const ch = chKeys[ci];
        const vs = chs[ch].v;
        const vKeys = Object.keys(vs);
        for (let vi = 0; vi < vKeys.length; vi++) {
          const vn = vKeys[vi];
          const txt = vs[vn];
          if (txt.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(qNorm)) {
            results.push({ type: "verse", b: bk, c: Number(ch), v: vn, ref: `Escritura · ${dispBook(bk)} ${ch}.${vn} (NVT)`, txt });
            if (results.length >= 65) break outer;
          }
        }
      }
    }

    if (!results.length) {
      box.innerHTML = `<div class="panel panel-pad" style="text-align:center;color:var(--muted);font-size:12.5px">Nenhum resultado encontrado para “${esc(lastQuery)}”.</div>`;
      return;
    }

    const countLbl = results.length === 1 ? "1 resultado encontrado" : `${results.length}${results.length >= 65 ? "+" : ""} resultados encontrados`;
    box.innerHTML = `<div style="font-size:12px;font-weight:600;color:var(--muted);margin-bottom:8px">${countLbl}</div>` +
      `<div class="flow-list">` + results.map((r) => {
        const attr = r.type === "day"
          ? `data-open-day="${r.day}"`
          : r.type === "prof"
            ? `data-open-prof="${r.idx}"`
            : r.type === "bnote"
              ? `data-open-bnote="${esc(r.b)}|${r.c}|${r.v1}|${r.v2}"`
              : `data-open-ch="${esc(r.b)}|${r.c}"`;
        const isScr = r.type === "verse";
        return `<div class="res-card" ${attr}>
          <div class="res-ref">${esc(r.ref)}</div>
          <div class="res-txt ${isScr ? "" : "sans"}">${esc(r.txt).replace(/'([^']+)'/g, "“$1”")}</div>
        </div>`;
      }).join("") + `</div>`;

    box.querySelectorAll("[data-open-day]").forEach((el) => {
      el.onclick = () => openDay(Number(el.getAttribute("data-open-day")), false, "full");
    });
    box.querySelectorAll("[data-open-prof]").forEach((el) => {
      el.onclick = () => openProfileModal(Number(el.getAttribute("data-open-prof")));
    });
    box.querySelectorAll("[data-open-bnote]").forEach((el) => {
      el.onclick = () => {
        const [b, c, v1, v2] = el.getAttribute("data-open-bnote").split("|");
        openStudyNotesModal(b, Number(c), Number(v1), Number(v2));
      };
    });
    box.querySelectorAll("[data-open-ch]").forEach((el) => {
      el.onclick = () => { const [b, c] = el.getAttribute("data-open-ch").split("|"); openChapter(b, Number(c)); };
    });
  }

  /* === VERSE LIQUID SHEET === */
  function openVerseSheet(info) {
    selectedVerse = info;
    $("sheet-ref").textContent = `${dispBook(info.b)} ${info.c}.${info.v} (NVT)`;
    $("sheet-preview").textContent = info.txt;
    const vNotes = getVerseNotes(info.b, info.c, info.v);
    const snb = $("sheet-note-banner");
    if (snb) {
      if (vNotes.length) {
        snb.classList.remove("hidden");
        snb.innerHTML = `
          <div class="snb-copy">
            <div class="snb-k">Comentário de Estudo · ${esc(vNotes[0].ref)}${vNotes.length > 1 ? " (+" + (vNotes.length - 1) + ")" : ""}</div>
            <div class="snb-t">${esc(vNotes[0].t)}</div>
          </div>
          <button class="snb-btn" id="btn-sheet-open-note">Ler Nota</button>`;
        $("btn-sheet-open-note").onclick = () => {
          const cur = selectedVerse;
          closeVerseSheet();
          if (cur) openStudyNotesModal(cur.b, cur.c, cur.v, cur.v);
        };
      } else {
        snb.classList.add("hidden");
        snb.innerHTML = "";
      }
    }
    const isFav = !!state.favorites[info.vid];
    $("btn-sheet-listen").innerHTML = I.volume + "<span>Ouvir</span>";
    $("btn-sheet-art").innerHTML = I.image + "<span>Imagem</span>";
    $("btn-sheet-fav").innerHTML = (isFav ? I.bookmarkFill : I.bookmark) + `<span>${isFav ? "Salvo" : "Salvar"}</span>`;
    $("btn-sheet-copy").innerHTML = I.copy + "<span>Copiar</span>";
    $("btn-sheet-share").innerHTML = I.share + "<span>Enviar</span>";
    $("sheet-backdrop").classList.remove("hidden");
    $("verse-sheet").classList.remove("hidden");
    $("verse-sheet").inert = false;
    document.body.classList.remove("reader-chrome-hidden");
  }

  function closeVerseSheet() {
    $("sheet-backdrop").classList.add("hidden");
    $("verse-sheet").classList.add("hidden");
    $("verse-sheet").inert = true;
    selectedVerse = null;
  }

  function shareContent(title, text) {
    if (window.AndroidBridge && window.AndroidBridge.shareText) {
      window.AndroidBridge.shareText(title, text);
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      toast("Copiado para a área de transferência");
    }
  }

  /* === MODALS === */
  function openModal(title, html) {
    document.body.classList.remove("reader-chrome-hidden");
    document.body.classList.add("modal-open");
    $("modal-title").textContent = title;
    $("modal-body").innerHTML = html;
    $("modal-overlay").classList.remove("hidden");
    $("modal-overlay").inert = false;
    $("modal-body").scrollTop = 0;
  }
  function closeModal() {
    document.body.classList.remove("modal-open");
    $("modal-overlay").classList.add("hidden");
    $("modal-overlay").inert = true;
  }

  function openAppearanceModal() {
    openModal("Leitura e Aparência", `
      <div class="mod-sec">
        <div class="mod-lbl">Modo de leitura</div>
        <div class="mode-switch" role="tablist" aria-label="Modo de leitura">
          <button class="mode-btn ${state.readDepth === "full" ? "active" : ""}" data-depth="full">Integral</button>
          <button class="mode-btn ${state.readDepth === "5min" ? "active" : ""}" data-depth="5min">5 Min</button>
        </div>
      </div>
      <div class="mod-sec">
        <div class="mod-lbl">Paleta de papel (3 claros · 3 escuros)</div>
        ${renderThemeSwatchesHtml()}
      </div>
      <div class="mod-sec">
        <div class="font-row" style="margin-top:0;padding-top:0;border-top:none">
          <span id="mod-font-lbl" style="font-size:13px;font-weight:500;color:var(--muted)">Tamanho da letra (${state.fontSize.toFixed(1).replace(".0", "")}px)</span>
          <div class="font-btns">
            <button class="mini-pill" id="mod-fminus">A−</button>
            <button class="mini-pill" id="mod-fplus">A+</button>
          </div>
        </div>
      </div>
    `);
    $("modal-body").querySelectorAll("[data-depth]").forEach((btn) => {
      btn.onclick = () => {
        const nextDepth = btn.getAttribute("data-depth");
        if (state.readDepth !== nextDepth) {
          state.readDepth = nextDepth;
          persistStateNow();
          closeModal();
          if (activeTab === "read") {
            renderReader();
            vp().scrollTop = 0;
          }
        }
      };
    });
    $("modal-body").querySelectorAll("[data-theme-set]").forEach((btn) => {
      btn.onclick = () => {
        state.theme = btn.getAttribute("data-theme-set");
        applyThemeAndFont();
        persistStateNow();
        $("modal-body").querySelectorAll("[data-theme-set]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-theme-set") === state.theme);
        });
      };
    });
    const updModFont = () => {
      if ($("mod-font-lbl")) $("mod-font-lbl").textContent = `Tamanho da letra (${state.fontSize.toFixed(1).replace(".0", "")}px)`;
    };
    $("mod-fminus").onclick = () => { state.fontSize = Math.max(13.5, +(state.fontSize - 1).toFixed(1)); applyThemeAndFont(); persistStateNow(); updModFont(); };
    $("mod-fplus").onclick = () => { state.fontSize = Math.min(24, +(state.fontSize + 1).toFixed(1)); applyThemeAndFont(); persistStateNow(); updModFont(); };
  }

  function openAudioSettingsModal() {
    const activeVoice = getActivePiperVoice();
    if (state.audioVoice !== activeVoice.id) {
      state.audioVoice = activeVoice.id;
    }
    const renderVoiceRow = (v) => `
      <button class="ed-row" data-pick-voice="${esc(v.id)}">
        <div class="ed-copy">
          <div class="ed-title">${esc(v.label)}</div>
        </div>
        ${v.id === activeVoice.id ? `<span class="voice-chk-ico" style="color:var(--accent)">${I.check}</span>` : ""}
      </button>`;

    const sleepOpts = [0, 5, 15, 30];
    openModal("Configurações de Áudio", `
      <div class="audio-settings-modal">
        <div class="mod-sec">
          <div class="mod-lbl">Velocidade da Narração</div>
          <div class="seg-ctrl">
            ${RATES.map((r) => `<button class="seg-btn ${Math.abs((state.audioRate || 1.0) - r) < 0.05 ? "active" : ""}" data-set-rate="${r}">${r.toFixed(1)}x</button>`).join("")}
          </div>
        </div>

        <div class="mod-sec">
          <div class="mod-lbl">Timer para Dormir</div>
          <div class="seg-ctrl">
            ${sleepOpts.map((m) => `<button class="seg-btn ${audio.sleepMins === m ? "active" : ""}" data-set-sleep="${m}">${m === 0 ? "Desligado" : m + " min"}</button>`).join("")}
          </div>
        </div>

        <div class="mod-sec">
          <div class="mod-lbl" style="color:var(--accent)">8 Vozes Neurais Grátis · Português do Brasil</div>
          <div class="audio-hint">100% grátis, sem chave e ilimitadas (5 masculinas e 3 femininas, offline após o 1º uso).</div>
          <div style="max-height:256px;overflow-y:auto;padding-right:4px">
            ${PIPER_FREE_VOICES.map(renderVoiceRow).join("")}
          </div>
        </div>

        <div class="mod-sec">
          <div style="display:flex;gap:8px;margin-bottom:8px">
            <button class="btn-complete" id="btn-piper-test" style="flex:1">Testar voz agora</button>
          </div>
          <button class="btn-sec" id="btn-gem-dl-day" style="width:100%">${dayDownloadState.active ? `Baixando Dia ${pad3(dayDownloadState.dayNum)} (${dayDownloadState.done}/${dayDownloadState.total}) · Cancelar` : `Baixar áudio do Dia ${pad3(state.lastDay)} offline`}</button>
        </div>
      </div>
    `);

    if ($("btn-gem-dl-day")) {
      $("btn-gem-dl-day").onclick = () => toggleDownloadDayOffline(state.lastDay, state.readDepth);
    }
    if ($("btn-piper-test")) {
      $("btn-piper-test").onclick = () => {
        unlockSharedWebAudio();
        const vMeta = getActivePiperVoice();
        // Pausa leitura principal se estiver tocando para evitar colisao no mesmo HTMLAudioElement
        if (audio.playing) {
          audio.playing = false;
          stopHardwareAudio();
          syncAudioUi();
        }
        const mySeq = ++testVoiceSeq;
        const testBtn = $("btn-piper-test");
        if (!canRunPiperWasm()) {
          if (window.AndroidBridge && window.AndroidBridge.speakVerse) {
            window.AndroidBridge.speakVerse("test_" + Date.now(), "A graça e a paz do Senhor sejam com você.", state.audioRate || 1.0);
          }
          toast(`Testando voz ${vMeta.shortName}...`);
          return;
        }
        if (testBtn) testBtn.textContent = `Preparando ${vMeta.shortName}...`;
        fetchPiperNeuralWavBlob(
          "A graça e a paz do Senhor sejam com você. A Palavra de Deus ilumina o nosso caminho.",
          vMeta.id,
          {
            shouldCancel: () => mySeq !== testVoiceSeq,
            onProgress: (phase, pct, shortName) => {
              if (mySeq !== testVoiceSeq) return;
              const b = $("btn-piper-test");
              if (!b) return;
              const nm = shortName || vMeta.shortName;
              b.textContent = phase === "download" ? `Baixando ${nm}: ${pct}%...` : `Gerando voz ${nm}...`;
            },
          }
        )
          .then((blob) => {
            if (mySeq !== testVoiceSeq) return;
            if (!sharedWebAudioEl) {
              sharedWebAudioEl = new Audio();
              sharedWebAudioEl.setAttribute("playsinline", "");
            }
            try { sharedWebAudioEl.pause(); } catch (_) {}
            if (webAudioUrl) { try { URL.revokeObjectURL(webAudioUrl); } catch (_) {} }
            webAudioUrl = URL.createObjectURL(blob);
            sharedWebAudioEl.src = webAudioUrl;
            sharedWebAudioEl.playbackRate = state.audioRate || 1.0;
            const b = $("btn-piper-test");
            if (b) b.textContent = `Ouvindo ${vMeta.shortName}...`;
            sharedWebAudioEl.onended = () => {
              if (mySeq === testVoiceSeq && $("btn-piper-test")) $("btn-piper-test").textContent = "Testar voz agora";
            };
            return sharedWebAudioEl.play();
          })
          .then(() => {
            if (mySeq === testVoiceSeq) toast(`Voz ${vMeta.shortName} pronta e salva offline!`);
          })
          .catch((err) => {
            if (mySeq !== testVoiceSeq) return;
            if ($("btn-piper-test")) $("btn-piper-test").textContent = "Testar voz agora";
            if (err && err.message === "cancelled") return;
            toast("Não foi possível carregar a voz agora: " + (err && err.message ? err.message.slice(0, 50) : "verifique sua conexão"));
          });
      };
    }

    $("modal-body").querySelectorAll("[data-set-rate]").forEach((btn) => {
      btn.onclick = () => {
        state.audioRate = Number(btn.getAttribute("data-set-rate"));
        persistStateNow();
        if (audio.playing) speakCurrentQueueItem();
        else syncAudioUi();
        openAudioSettingsModal();
      };
    });
    $("modal-body").querySelectorAll("[data-set-sleep]").forEach((btn) => {
      btn.onclick = () => {
        const mins = Number(btn.getAttribute("data-set-sleep"));
        if (audio.sleepTimer) clearTimeout(audio.sleepTimer);
        audio.sleepMins = mins;
        if (mins > 0) {
          audio.sleepTimer = setTimeout(() => {
            audio.sleepMins = 0;
            if (audio.playing) {
              audio.playing = false;
              stopHardwareAudio();
              syncAudioUi();
              toast("Timer de sono: áudio pausado");
            }
          }, mins * 60000);
          toast(`Áudio vai pausar em ${mins} min`);
        } else {
          toast("Timer de sono desativado");
        }
        openAudioSettingsModal();
      };
    });
    $("modal-body").querySelectorAll("[data-pick-voice]").forEach((btn) => {
      btn.onclick = () => {
        const vid = btn.getAttribute("data-pick-voice");
        const changed = state.audioVoice !== vid;
        state.audioVoice = vid;
        persistStateNow();
        const vMeta = getActivePiperVoice();
        if (changed) {
          testVoiceSeq += 1;
          resetPiperWorker("cancelled");
          if (sharedWebAudioEl && !audio.playing) {
            try { sharedWebAudioEl.pause(); } catch (_) {}
          }
          if ($("btn-piper-test")) $("btn-piper-test").textContent = "Testar voz agora";
        }
        // Atualiza checkmarks no lugar sem reconstruir o modal nem perder a posicao do scroll
        $("modal-body").querySelectorAll("[data-pick-voice]").forEach((row) => {
          const oldChk = row.querySelector(".voice-chk-ico");
          if (oldChk) oldChk.remove();
          if (row.getAttribute("data-pick-voice") === vMeta.id) {
            const sp = document.createElement("span");
            sp.className = "voice-chk-ico";
            sp.style.color = "var(--accent)";
            sp.innerHTML = I.check;
            row.appendChild(sp);
          }
        });
        toast(`Voz alterada para ${vMeta.shortName}`);
        if (audio.playing && changed) speakCurrentQueueItem();
      };
    });
  }

  function openTrippModal(dayNum) {
    const dx = getDayExtra(dayNum);
    const d = DAYS[dayNum - 1];
    if (!dx) return;
    openModal(`Graça da Manhã · Dia ${pad3(dayNum)}`, `
      <div style="display:flex;justify-content:flex-end;margin-bottom:10px">
        <button class="pass-notes-btn" id="tripp-audio-btn">${I.volume} Ouvir meditação</button>
      </div>
      <div class="anchor-card">
        <div class="anchor-kicker"><span>Paul David Tripp</span><span>${esc(dx.ancora_ref || d.ref)}</span></div>
        <div class="anchor-quote">“${esc(dx.ancora_graca)}”</div>
      </div>
      <div style="font-size:calc(13.8px * var(--font-scale));line-height:1.72;color:var(--text-soft);white-space:pre-line">${esc(dx.tripp_texto || "")}</div>
      <div style="margin-top:16px;font-size:11px;color:var(--muted)">Fonte: As Misericórdias do Senhor Renovam-se a Cada Manhã (uso pessoal).</div>
    `);
    $("tripp-audio-btn").onclick = () => {
      const q = [];
      pushAudioSection(q, "Graça da Manhã", `Graça da manhã, por Paul David Tripp. ${dx.ancora_graca}. ${dx.tripp_texto || ""}`, "", dayNum, "tripp");
      startAudioQueue("tripp:" + dayNum, "Graça da Manhã", q, 0);
    };
  }

  function renderNvtExcerptHtml(book, ch, v1, v2) {
    const chObj = NVT[book] && NVT[book][String(ch)];
    if (!chObj) return "";
    const vKeys = Object.keys(chObj.v).map(Number).sort((a, b) => a - b);
    const start = v1 != null ? v1 : vKeys[0];
    const end = v2 != null ? v2 : Math.min(vKeys[vKeys.length - 1], start + 11);
    const truncated = v2 == null && vKeys[vKeys.length - 1] > end;
    let out = `<div class="note-scripture-zone" style="margin:10px -18px 12px">
      <div class="note-zone-head"><span class="zone-badge scr">Escritura · NVT</span><span class="note-ref-lbl">${esc(dispBook(book))} ${ch}</span></div>
      <div class="note-scripture-txt" style="font-style:normal">`;
    for (let v = start; v <= end; v++) {
      if (chObj.v[String(v)]) {
        const vid = `${book}|${ch}|${v}`;
        out += `<span class="verse" data-v="${esc(vid)}"><span class="vnum">${v}</span>${esc(chObj.v[String(v)])} </span>`;
      }
    }
    if (truncated) out += `<span style="color:var(--muted)">…</span>`;
    out += `</div></div>`;
    return out;
  }

  function openSalmoProverbioModal(dayNum) {
    const dx = getDayExtra(dayNum);
    if (!dx) return;
    const s = dx.salmo || {};
    const p = dx.proverbio || {};
    openModal(`Salmo & Provérbio · Dia ${pad3(dayNum)}`, `
      <div class="mod-sec">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">
          <div class="mod-lbl" style="color:var(--accent);margin-bottom:0">Salmo do Dia · Timothy Keller</div>
          <button class="pass-notes-btn" id="sp-audio-btn">${I.volume} Ouvir</button>
        </div>
        <div class="mod-h2">${esc(s.titulo || s.ref)}</div>
        <div style="font-size:calc(12px * var(--ui-scale));font-weight:600;color:var(--muted);margin-top:2px">${esc(ptRef(s.ref || ""))}</div>
        ${s.ch ? renderNvtExcerptHtml("Salmos", s.ch, s.v1, s.v2) : ""}
        <div class="mod-lead" data-audio-id="sp:salmo:med">${esc(s.meditacao || "")}</div>
        ${s.oracao ? `<div class="prayer-box" data-audio-id="sp:salmo:ora" style="margin-top:12px;font-size:calc(14.5px * var(--font-scale))"><strong>Oração:</strong> ${esc(s.oracao)}</div>` : ""}
        ${s.ch ? `<button class="pearl-toggle" style="margin-top:10px" id="sp-open-salmo">Abrir Salmos ${s.ch} completo na NVT</button>` : ""}
      </div>

      <div class="codex-ornament" aria-hidden="true"><span></span></div>

      <div class="mod-sec" style="border-bottom:none">
        <div class="mod-lbl" style="color:var(--accent)">Provérbio do Dia · T. &amp; K. Keller</div>
        <div class="mod-h2">${esc(p.titulo || p.ref)}</div>
        <div style="font-size:calc(12px * var(--ui-scale));font-weight:600;color:var(--muted);margin-top:2px">${esc(ptRef(p.ref || ""))}</div>
        ${p.ch ? renderNvtExcerptHtml("Provérbios", p.ch, p.v1, p.v2) : ""}
        <div class="mod-lead" data-audio-id="sp:prov:med">${esc(p.meditacao || "")}</div>
        ${p.pergunta ? `<div data-audio-id="sp:prov:ref" style="margin-top:10px;padding:10px 13px;background:var(--surface);border-radius:6px;font-size:calc(13.5px * var(--font-scale));color:var(--text)"><strong>Reflexão:</strong> ${esc(p.pergunta)}</div>` : ""}
        ${p.oracao ? `<div class="prayer-box" data-audio-id="sp:prov:ora" style="margin-top:12px;font-size:calc(14.5px * var(--font-scale))"><strong>Oração:</strong> ${esc(p.oracao)}</div>` : ""}
        ${p.ch ? `<button class="pearl-toggle" style="margin-top:10px" id="sp-open-prov">Abrir Provérbios ${p.ch} completo na NVT</button>` : ""}
      </div>
    `);
    if ($("sp-open-salmo") && s.ch) $("sp-open-salmo").onclick = () => { closeModal(); openChapter("Salmos", s.ch); };
    if ($("sp-open-prov") && p.ch) $("sp-open-prov").onclick = () => { closeModal(); openChapter("Provérbios", p.ch); };
    if ($("sp-audio-btn")) {
      const pushExcerptVerses = (q, book, ch, v1, v2, titlePrefix) => {
        const chObj = ch && NVT[book] && NVT[book][String(ch)];
        if (!chObj || !chObj.v) return;
        const keys = Object.keys(chObj.v).map(Number).sort((a, b) => a - b);
        const start = v1 != null ? Number(v1) : keys[0];
        const end = v2 != null ? Number(v2) : Math.min(keys[keys.length - 1], start + 11);
        pushVerseParagraphs(q, book, ch, start, end, dayNum, titlePrefix);
      };
      $("sp-audio-btn").onclick = () => {
        const q = [];
        if (s.ch) pushExcerptVerses(q, "Salmos", s.ch, s.v1, s.v2, `Salmo do dia. ${s.titulo || ""}`);
        if (s.meditacao) pushAudioSection(q, `Salmo · Meditação`, s.meditacao, "sp:salmo:med", dayNum, "sp");
        if (s.oracao) pushAudioSection(q, `Salmo · Oração`, `Oração. ${s.oracao}`, "sp:salmo:ora", dayNum, "sp");
        if (p.ch) pushExcerptVerses(q, "Provérbios", p.ch, p.v1, p.v2, `Provérbio do dia. ${p.titulo || ""}`);
        if (p.meditacao) pushAudioSection(q, `Provérbio · Meditação`, p.meditacao, "sp:prov:med", dayNum, "sp");
        if (p.pergunta) pushAudioSection(q, `Provérbio · Reflexão`, `Reflexão. ${p.pergunta}`, "sp:prov:ref", dayNum, "sp");
        if (p.oracao) pushAudioSection(q, `Provérbio · Oração`, `Oração. ${p.oracao}`, "sp:prov:ora", dayNum, "sp");
        startAudioQueue("sp:" + dayNum, "Salmo & Provérbio", q, 0);
      };
    }
  }

  function openNightModal(dayNum) {
    const dx = getDayExtra(dayNum);
    if (!dx || !dx.noite) return;
    const n = dx.noite;
    openModal(`Fechamento da Noite · Dia ${pad3(dayNum)}`, `
      <div class="night-sheet-card">
        <div class="night-kicker">Manhã e Noite · Charles H. Spurgeon</div>
        <div class="night-verse" data-audio-id="night:verso">“${esc(stripOuterQuotes(n.verso || ""))}”</div>
        <div class="night-ref">${esc(ptRef(n.ref || n.titulo))}</div>
        <div class="night-body" data-audio-id="night:med">${esc(cleanEditorialText(n.meditacao || ""))}</div>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <button class="btn-sec" id="night-audio">${I.volume} Ouvir meditação</button>
        <button class="btn-sec" id="night-share">${I.share} Compartilhar</button>
      </div>
    `);
    $("night-audio").onclick = () => {
      const q = [];
      if (n.verso) {
        const nLead = `Fechamento da noite, por Charles Spurgeon. ${ptRef(n.ref || "")}.`;
        pushAudioSection(q, `Noite · ${ptRef(n.ref || "")}`, `${nLead} ${n.verso}`, "night:verso", dayNum, "night", { leadText: nLead });
      }
      if (n.meditacao) {
        pushAudioSection(q, `Noite · Meditação`, cleanEditorialText(n.meditacao), "night:med", dayNum, "night");
      }
      startAudioQueue("night:" + dayNum, "Fechamento da Noite", q, 0);
    };
    $("night-share").onclick = () => {
      shareContent(`Fechamento da Noite · Dia ${pad3(dayNum)}`, `Fechamento da Noite · Dia ${pad3(dayNum)}\n“${n.verso}” (${n.ref})\n\n${n.meditacao}\n\n— Charles H. Spurgeon · Bíblia Viva`);
    };
  }

  function openPausaModal(eraNum) {
    const e = META.eras[eraNum - 1];
    const pz = getEraPausa(eraNum);
    if (!pz) return;
    openModal(`Pausa e Consolidação · Era ${e.roman}`, `
      <div class="mod-lbl" style="color:var(--accent)">Era ${e.roman}: ${esc(e.name)} (Dias ${pad3(e.dayStart)} a ${pad3(e.dayEnd)})</div>
      <div class="mod-h2" style="margin:4px 0 14px">${esc(pz.title)}</div>
      <div class="exame-grid">
        <div class="exame-item">
          <div class="exame-lbl">1. Relembrar</div>
          <div class="exame-txt">${esc(pz.relembrar)}</div>
        </div>
        <div class="exame-item">
          <div class="exame-lbl">2. Silenciar</div>
          <div class="exame-txt">${esc(pz.silenciar)}</div>
        </div>
        <div class="exame-item">
          <div class="exame-lbl">3. Agradecer</div>
          <div class="exame-txt">${esc(pz.agradecer)}</div>
        </div>
        <div class="exame-item">
          <div class="exame-lbl">4. Seguir</div>
          <div class="exame-txt">${esc(pz.seguir)}</div>
        </div>
      </div>
    `);
  }

  function openWeeklyReviewModal() {
    openModal("Revisão Semanal", buildWeeklySummaryHtml());
    $("modal-body").querySelectorAll("[data-open-day]").forEach((el) => {
      el.onclick = () => { closeModal(); openDay(Number(el.getAttribute("data-open-day")), true, "full"); };
    });
  }

  function openEraModal(eraNum) {
    const e = META.eras[eraNum - 1];
    openModal(`Era ${e.roman} · ${e.name}`, `
      <img src="${e.image}" style="width:100%;border-radius:12px;margin-bottom:6px;display:block;outline:1px solid var(--img-outline);outline-offset:-1px" />
      <div style="font-family:var(--font-serif);font-style:italic;font-size:12px;color:var(--muted);text-align:center;margin-bottom:14px">${esc(e.caption)}</div>
      <div class="mod-sec">
        <div class="sd-lbl">Livros &amp; Período</div>
        <div class="mod-lead">${e.livros.map(esc).join(" · ")} (${esc(e.period)})</div>
      </div>
      <div class="mod-sec">
        <div class="sd-lbl">Povo e Cultura</div>
        ${e.povo.map((p) => `<p class="mod-lead" style="margin:0 0 8px">${esc(p)}</p>`).join("")}
      </div>
      <div class="mod-sec">
        <div class="sd-lbl">${esc(e.tlHeader)}</div>
        ${e.tlNodes.map((n) => `<div style="padding:7px 0;border-top:1px solid var(--border);font-size:calc(13px * var(--font-scale))"><strong style="color:var(--accent)">${esc(n.label)}:</strong> ${esc(n.desc)}</div>`).join("")}
      </div>
      <div class="tbl-scroll" style="margin-top:12px"><table class="study-tbl">
        <thead><tr><th>#</th><th>Perícope Cronológica</th><th>Passagens</th></tr></thead>
        <tbody>${e.pericopes.map((r) => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody>
      </table></div>
    `);
  }

  function openArticleModal(eraNum) {
    const e = META.eras[eraNum - 1];
    const art = META.articles[String(eraNum)];
    openModal(`Artigo · Era ${e.roman}`, `
      <div class="mod-lbl" style="color:var(--accent)">${esc(art.title)}</div>
      <div style="font-family:var(--font-serif);font-size:calc(23px * var(--font-scale));font-weight:600;line-height:1.18;letter-spacing:-0.02em;margin:4px 0 6px;color:var(--text)">${esc(art.headline)}</div>
      <div style="font-family:var(--font-serif);font-style:italic;font-size:calc(14.5px * var(--font-scale));color:var(--muted);margin-bottom:14px">${esc(art.subtitle)}</div>
      <div class="sd-quote">${esc(art.key_verse)}</div>
      ${art.sections.map(([h, p]) => `
        <div class="sd-lbl" style="margin-top:16px">${esc(h)}</div>
        <div class="mod-lead" style="margin-bottom:8px">${esc(p)}</div>`).join("")}
      <div class="mod-sec" style="margin-top:14px;border-top:1px solid var(--border-strong)">
        <div class="sd-lbl">Síntese Bíblica</div>
        <div class="mod-lead">${esc(art.takeaway)}</div>
      </div>
    `);
  }

  function openTableModal(idx) {
    const t = META.tables[idx];
    openModal(t.shortTitle, `
      <div style="font-size:12.5px;color:var(--muted);margin-bottom:12px">${esc(t.subtitle)}</div>
      <div class="tbl-scroll"><table class="study-tbl">
        <thead><tr>${t.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => `<td>${i === 0 ? "<strong>" + esc(c) + "</strong>" : esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
    `);
  }

  /* === MODAL DE NOTAS ORGANIZADAS (ESCRITURA NVT vs COMENTÁRIO DE ESTUDO) === */
  function openStudyNotesModal(book, ch, v1, v2) {
    const notes = getPassageNotes(book, ch, v1, v2);
    const rangeLbl = v1 != null ? (v2 && v2 !== v1 ? `.${v1}–${v2}` : `.${v1}`) : "";

    // Agrupa notas que apontam para o mesmo intervalo (ex: 3 notas em Gn 1.2) sem repetir o texto biblico
    const groups = [];
    const byKey = new Map();
    notes.forEach((n) => {
      const gk = `${n.v1}|${n.v2}`;
      if (!byKey.has(gk)) {
        const g = { ref: n.ref, v1: n.v1, v2: n.v2, items: [] };
        byKey.set(gk, g);
        groups.push(g);
      }
      byKey.get(gk).items.push(n);
    });

    const cardsHtml = groups.map((g) => {
      const scrHtml = getScriptureForNote(book, ch, g.v1, g.v2);
      const refNice = `${dispBook(book)} ${ch}.${g.v1}` + (g.v2 !== g.v1 ? `–${g.v2}` : "");
      return `
        <article class="note-card">
          ${scrHtml ? `
          <div class="note-scripture-zone">
            <div class="note-zone-head">
              <span class="zone-badge scr">Escritura · NVT</span>
              <span class="note-ref-lbl">${esc(refNice)}</span>
            </div>
            <div class="note-scripture-txt">${scrHtml}</div>
          </div>` : ""}
          <div class="note-comment-zone">
            <div class="note-zone-head">
              <span class="zone-badge com">Comentário de Estudo</span>
              ${g.items.length > 1 ? `<span style="font-size:10px;font-weight:700;color:var(--muted)">${g.items.length} notas</span>` : `<span style="font-size:10px;font-weight:700;color:var(--muted)">${esc(g.ref)}</span>`}
            </div>
            ${g.items.map((n, idx) => `
              <div class="note-comment-body" ${idx > 0 ? 'style="margin-top:12px;padding-top:12px;border-top:1px dashed var(--border-strong)"' : ""}>
                ${renderStructuredCommentHtml(cleanEditorialText(n.t))}
              </div>`).join("")}
          </div>
        </article>`;
    }).join("");

    openModal(`Notas de Estudo · ${dispBook(book)} ${ch}${rangeLbl}`, `
      ${notes.length
        ? cardsHtml
        : `<div style="padding:14px 0;color:var(--muted);font-size:13px">Nenhuma nota específica cadastrada neste trecho.</div>`}
    `);
    wireInlineRefClicks($("modal-body"));
  }

  function openProfileModal(idx) {
    const p = (BECAP.profiles || [])[idx];
    if (!p) return;
    openModal(`Perfil Biográfico · ${p.name}`, `
      <div style="font-size:12px;font-weight:600;color:var(--muted)">Estudo Biográfico</div>
      <div style="font-family:var(--font-serif);font-size:calc(23px * var(--font-scale));font-weight:600;margin:4px 0 4px;color:var(--text)">${esc(p.name)}</div>
      ${p.ref ? `<div style="font-size:calc(12.5px * var(--font-scale));color:var(--muted);margin-bottom:14px">Referências: ${esc(p.ref)}</div>` : ""}
      ${p.intro ? `<div style="font-size:calc(14.5px * var(--font-scale));line-height:1.68;color:var(--text);margin-bottom:14px">${esc(p.intro)}</div>` : ""}
      ${p.qualidades ? `<div class="prof-sec-box"><div class="prof-sec-lbl">Qualidades e Realizações</div><div class="prof-sec-txt">${esc(p.qualidades)}</div></div>` : ""}
      ${p.fraquezas ? `<div class="prof-sec-box"><div class="prof-sec-lbl">Fraquezas e Erros</div><div class="prof-sec-txt">${esc(p.fraquezas)}</div></div>` : ""}
      ${p.licoes ? `<div class="prof-sec-box"><div class="prof-sec-lbl">Lições de Sua Vida</div><div class="prof-sec-txt">${esc(p.licoes)}</div></div>` : ""}
      ${p.vitais ? `<div class="prof-sec-box"><div class="prof-sec-lbl" style="color:var(--muted)">Estatísticas Vitais</div><div class="prof-sec-txt">${esc(p.vitais)}</div></div>` : ""}
      ${p.verso ? `<div class="sd-quote" style="margin-top:12px">${esc(p.verso)}</div>` : ""}
    `);
  }

  function openObreiroModal(idx) {
    const g = (BECAP.obreiro || [])[idx];
    if (!g) return;
    openModal(g.title, `
      <div class="mod-lbl" style="color:var(--accent)">Guia Prático de Estudo e Discipulado</div>
      ${g.paragraphs.map((p) => `<p class="mod-lead" style="margin:0 0 11px">${esc(p)}</p>`).join("")}
    `);
  }

  function openBookMetaModal(book) {
    const bm = BECAP.books && BECAP.books[book];
    if (!bm) return;

    const overviewCard = bm.overview ? `
      <article class="note-card">
        <div class="note-scripture-zone">
          <div class="note-zone-head">
            <span class="zone-badge scr">Visão Geral</span>
            <span class="note-ref-lbl">${esc(dispBook(book))}</span>
          </div>
          <div class="note-comment-body" style="color:var(--text)">${renderStructuredCommentHtml(cleanEditorialText(bm.overview))}</div>
        </div>
      </article>` : "";

    const sections = (bm.outline_sections && bm.outline_sections.length)
      ? bm.outline_sections
      : (bm.outline && bm.outline.length ? [{ title: "Estrutura do Livro", items: bm.outline, summary: "" }] : []);

    const outlineHtml = sections.length ? `
      <div class="sec-head" style="margin:16px 0 8px"><div class="sec-title">Esboço do Livro (${sections.length} ${sections.length === 1 ? "bloco" : "blocos"})</div></div>
      ${sections.map((sec) => `
        <article class="note-card">
          <div class="note-scripture-zone">
            <div class="note-zone-head">
              <span class="zone-badge com">Seção do Esboço</span>
            </div>
            <div style="font-family:var(--font-serif);font-size:calc(16px * var(--font-scale));font-weight:600;color:var(--text);line-height:1.34">${esc(sec.title)}</div>
            ${sec.items && sec.items.length ? `
              <div style="margin-top:8px;padding-top:7px;border-top:1px solid var(--border)">
                ${sec.items.map((it) => `<div style="font-size:calc(13px * var(--font-scale));line-height:1.54;color:var(--text-soft);padding:2px 0">${esc(it)}</div>`).join("")}
              </div>` : ""}
          </div>
          ${sec.summary ? `
          <div class="note-comment-zone">
            <div class="note-zone-head"><span class="zone-badge usr">Resumo da Seção</span></div>
            <div class="note-comment-body">${renderStructuredCommentHtml(sec.summary)}</div>
          </div>` : ""}
        </article>`).join("")}` : "";

    const mlist = bm.megathemes_list || [];
    const megaHtml = mlist.length ? `
      <div class="sec-head" style="margin:16px 0 8px"><div class="sec-title">Megatemas &amp; Aplicação (${mlist.length})</div></div>
      ${mlist.map((mt) => `
        <article class="note-card">
          <div class="note-scripture-zone">
            <div class="note-zone-head">
              <span class="zone-badge scr">Megatema</span>
            </div>
            <div style="font-family:var(--font-serif);font-size:calc(17px * var(--font-scale));font-weight:600;color:var(--text);line-height:1.3">${esc(mt.tema)}</div>
          </div>
          ${mt.explicacao ? `
          <div class="note-comment-zone">
            <div class="note-zone-head"><span class="zone-badge com">Explicação</span></div>
            <div class="note-comment-body">${renderStructuredCommentHtml(mt.explicacao)}</div>
          </div>` : ""}
          ${mt.importancia ? `
          <div class="note-comment-zone" style="margin:10px -18px 0;padding:10px 18px;border-top:1px solid var(--border);border-bottom:1px solid var(--border);background:var(--prayer-bg)">
            <div class="note-zone-head"><span class="zone-badge usr">Importância Hoje</span></div>
            <div class="note-comment-body">${renderStructuredCommentHtml(mt.importancia)}</div>
          </div>` : ""}
        </article>`).join("")}`
      : (bm.megathemes ? `
        <article class="note-card">
          <div class="note-comment-zone">
            <div class="note-zone-head"><span class="zone-badge scr">Megatemas &amp; Aplicação</span></div>
            <div class="note-comment-body">${renderStructuredCommentHtml(bm.megathemes)}</div>
          </div>
        </article>` : "");

    openModal(`Esboço & Megatemas · ${dispBook(book)}`, `
      ${overviewCard}
      ${outlineHtml}
      ${megaHtml}
    `);
    wireInlineRefClicks($("modal-body"));
  }

  function openBookChaptersModal(book) {
    const chs = Object.keys(NVT[book]).map(Number).sort((a, b) => a - b);
    const bi = META.booksIntro[book];
    const hasMeta = !!(BECAP.books && BECAP.books[book]);
    openModal(`${dispBook(book)} (${chs.length} cap.)`, `
      ${bi ? `<div class="panel panel-pad" style="font-size:calc(12px * var(--font-scale));line-height:1.55;margin-bottom:14px">
        <strong>Autor:</strong> ${esc(bi.author)} · <strong>Data:</strong> ${esc(bi.date)}<br/>
        <strong>Tema:</strong> ${esc(bi.theme)}<br/>
        <em style="color:var(--muted)">${esc(bi.redemption)}</em>
        ${hasMeta ? `<div style="margin-top:8px"><button class="pearl-toggle" id="btn-bm-from-ch">Ver Visão Geral, Esboço &amp; Megatemas</button></div>` : ""}
      </div>` : ""}
      <div class="sec-title" style="margin-bottom:8px">Escolha o capítulo</div>
      <div class="ch-grid">${chs.map((c) => `<button class="ch-btn" data-go-ch="${c}">${c}</button>`).join("")}</div>
    `);
    if ($("btn-bm-from-ch")) $("btn-bm-from-ch").onclick = () => openBookMetaModal(book);
    $("modal-body").querySelectorAll("[data-go-ch]").forEach((btn) => {
      btn.onclick = () => { closeModal(); openChapter(book, Number(btn.getAttribute("data-go-ch"))); };
    });
  }

  function openJumpDayModal() {
    openModal("Ir para Dia (1 a 365)", `
      <div style="font-size:12.5px;color:var(--muted);margin-bottom:10px">Digite o número do dia cronológico (1 a 365):</div>
      <div style="display:flex;gap:8px">
        <input id="jump-day-in" type="number" min="1" max="365" value="${state.lastDay}" style="flex:1;padding:12px;border-radius:12px;border:1px solid var(--border-strong);background:var(--bg);color:var(--text);font-size:16px;font-weight:800" />
        <button id="jump-day-go" class="btn-complete" style="width:auto;padding:12px 20px">Abrir</button>
      </div>
    `);
    $("jump-day-go").onclick = () => {
      const n = Number($("jump-day-in").value);
      if (n >= 1 && n <= 365) { closeModal(); openDay(n, false, "full"); }
      else toast("Digite um número entre 1 e 365");
    };
  }

  let selectedTestStage = "20h";
  function openNotificationsModal() {
    const ncfg = state.notifications || DEFAULT_STATE.notifications;
    let perm = "granted";
    const isWebMode = !window.AndroidBridge;
    try {
      if (window.AndroidBridge && window.AndroidBridge.getNotificationPermissionStatus) {
        perm = window.AndroidBridge.getNotificationPermissionStatus();
      } else if (typeof Notification !== "undefined") {
        perm = Notification.permission;
      } else {
        perm = "unsupported";
      }
    } catch (_) {}

    const stages = [
      ["20h", "20h"],
      ["24h", "24h"],
      ["48h", "48h"],
      ["72h", "72h"],
      ["night", "Noite"],
      ["weekly", "Semana"],
    ];
    const prev = buildPreviewNotification(selectedTestStage);

    openModal("Lembretes de Leitura", `
      ${(perm === "denied" || perm === "default") ? `
        <div id="notif-perm-card" class="mod-sec">
          <div style="font-size:var(--fs-sm);font-weight:600;color:var(--accent)">${perm === "denied" ? "Permissão bloqueada no aparelho" : "Ativar notificações neste aparelho"}</div>
          <div class="audio-hint" style="margin-top:4px">${perm === "denied"
            ? (isWebMode ? "Ative as notificações para este app nas configurações do navegador ou do aparelho." : "Ative a permissão de notificações para receber os lembretes fora do app.")
            : "Permita notificações para receber alertas da Bíblia Viva direto na barra do celular."}</div>
          ${perm !== "denied" || !isWebMode ? `<button class="btn-complete" id="btn-req-notif-perm">Permitir Notificações</button>` : ""}
        </div>` : ""}

      <div class="mod-sec">
        <div class="notif-row">
          <div class="notif-row-copy">
            <div class="notif-row-title">Régua progressiva (20h, 24h, 48h e 72h)</div>
            <div class="notif-row-sub">Zera automaticamente cada vez que você lê e envia mensagens diferentes com o versículo do dia.</div>
          </div>
          <button class="switch-pill ${ncfg.enabled ? "on" : ""}" id="sw-notif-main" aria-label="Ativar régua progressiva"></button>
        </div>

        <div class="notif-cadence">
          <div class="cad-row"><span class="cad-h">20h</span><span class="cad-d">Lembrete gentil + Âncora da Graça e marcos de Era</span></div>
          <div class="cad-row"><span class="cad-h">24h</span><span class="cad-d">Proteção de hábito + atalho Modo 5 Minutos</span></div>
          <div class="cad-row"><span class="cad-h">48h</span><span class="cad-d">Retomada sem culpa + versículo-chave NVT</span></div>
          <div class="cad-row"><span class="cad-h">72h</span><span class="cad-d">Convite caloroso de recomeço em 1 toque</span></div>
        </div>

        <div class="notif-row">
          <div class="notif-row-copy">
            <div class="notif-row-title">Janela de Silêncio</div>
            <div class="notif-row-sub">Desliza avisos da madrugada para a manhã seguinte.</div>
          </div>
          <button class="switch-pill ${ncfg.quietEnabled ? "on" : ""}" id="sw-notif-quiet" aria-label="Ativar janela de silêncio"></button>
        </div>
        ${ncfg.quietEnabled ? `
          <div class="notif-time-row">
            <span>Silêncio de</span>
            ${time24SelectHtml("inp-quiet-start", ncfg.quietStart)}
            <span>até</span>
            ${time24SelectHtml("inp-quiet-end", ncfg.quietEnd)}
          </div>` : ""}

        <div class="notif-row">
          <div class="notif-row-copy">
            <div class="notif-row-title">Fechamento da Noite (Spurgeon)</div>
            <div class="notif-row-sub">Meditação noturna diária antes de dormir.</div>
          </div>
          <button class="switch-pill ${ncfg.nightEnabled ? "on" : ""}" id="sw-notif-night" aria-label="Ativar fechamento da noite"></button>
        </div>
        ${ncfg.nightEnabled ? `
          <div class="notif-time-row">
            <span>Horário da noite:</span>
            ${time24SelectHtml("inp-night-time", ncfg.nightTime)}
          </div>` : ""}

        <div class="notif-row">
          <div class="notif-row-copy">
            <div class="notif-row-title">Revisão Semanal (Domingo)</div>
            <div class="notif-row-sub">Consolida leituras, anotações e Pausa da Era.</div>
          </div>
          <button class="switch-pill ${ncfg.weeklyEnabled ? "on" : ""}" id="sw-notif-weekly" aria-label="Ativar revisão semanal"></button>
        </div>
        ${ncfg.weeklyEnabled ? `
          <div class="notif-time-row">
            <span>Domingo às:</span>
            ${time24SelectHtml("inp-weekly-time", ncfg.weeklyTime)}
          </div>` : ""}
      </div>

      <div class="mod-sec">
        <div class="mod-lbl">Prévia das Mensagens por Estágio</div>
        <div class="stage-pills">
          ${stages.map(([k, lbl]) => `<button class="stage-pill ${selectedTestStage === k ? "active" : ""}" data-test-stage="${k}">${lbl}</button>`).join("")}
        </div>
        <div class="prof-sec-box" style="margin-bottom:12px">
          <div style="font-family:var(--font-serif);font-size:var(--fs-body);font-weight:600;color:var(--text)">${esc(prev.title)}</div>
          <div style="font-size:var(--fs-body);line-height:1.52;color:var(--text-soft);margin-top:4px">${esc(prev.body)}</div>
        </div>
        <button class="btn-complete" id="btn-test-notif-now">${I.bell} Testar Notificação Agora (${esc(selectedTestStage)})</button>
      </div>
      ${isWebMode ? `
      <div class="mod-sec">
        <div class="mod-lbl">Alarmes garantidos com o app fechado (iPhone e Samsung)</div>
        <div class="audio-hint">Adicione os horários configurados acima ao Calendário nativo do seu celular em 1 toque. Toca com som mesmo com o app fechado e sem internet, com link direto para abrir a leitura.</div>
        <button class="btn-sec" id="btn-export-ics" style="width:100%">${I.calendar} Adicionar Alarmes ao Calendário (.ics)</button>
      </div>` : ""}
    `);

    if ($("btn-req-notif-perm")) {
      $("btn-req-notif-perm").onclick = () => {
        if (window.AndroidBridge && window.AndroidBridge.requestNotificationPermission) {
          window.AndroidBridge.requestNotificationPermission();
        } else if (typeof Notification !== "undefined" && Notification.requestPermission) {
          Notification.requestPermission().then((res) => {
            toast(res === "granted" ? "Notificações ativadas neste aparelho" : "Permissão de notificação não concedida");
            if (res === "granted") syncNativeReminders(false);
            openNotificationsModal();
          }).catch(() => {});
        }
      };
    }

    if ($("btn-export-ics")) {
      $("btn-export-ics").onclick = () => {
        const ics = buildCalendarRemindersIcs();
        const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "BibliaViva-Lembretes.ics";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1200);
        toast("Lembretes (.ics) prontos para adicionar ao Calendário");
      };
    }

    const saveAndRefresh = () => {
      state.notifications = ncfg;
      persistStateNow();
      syncNativeReminders(false);
      openNotificationsModal();
      if (activeTab === "home") renderHome();
    };

    $("sw-notif-main").onclick = () => { ncfg.enabled = !ncfg.enabled; saveAndRefresh(); };
    $("sw-notif-quiet").onclick = () => { ncfg.quietEnabled = !ncfg.quietEnabled; saveAndRefresh(); };
    $("sw-notif-night").onclick = () => { ncfg.nightEnabled = !ncfg.nightEnabled; saveAndRefresh(); };
    $("sw-notif-weekly").onclick = () => { ncfg.weeklyEnabled = !ncfg.weeklyEnabled; saveAndRefresh(); };

    if ($("inp-quiet-start")) $("inp-quiet-start").onchange = (e) => { ncfg.quietStart = e.target.value || "22:30"; persistStateNow(); syncNativeReminders(false); };
    if ($("inp-quiet-end")) $("inp-quiet-end").onchange = (e) => { ncfg.quietEnd = e.target.value || "07:00"; persistStateNow(); syncNativeReminders(false); };
    if ($("inp-night-time")) $("inp-night-time").onchange = (e) => { ncfg.nightTime = e.target.value || "21:30"; persistStateNow(); syncNativeReminders(false); };
    if ($("inp-weekly-time")) $("inp-weekly-time").onchange = (e) => { ncfg.weeklyTime = e.target.value || "18:00"; persistStateNow(); syncNativeReminders(false); };

    $("modal-body").querySelectorAll("[data-test-stage]").forEach((btn) => {
      btn.onclick = () => {
        selectedTestStage = btn.getAttribute("data-test-stage");
        openNotificationsModal();
      };
    });

    $("btn-test-notif-now").onclick = () => {
      syncNativeReminders(false);
      if (window.AndroidBridge && window.AndroidBridge.sendTestNotification) {
        window.AndroidBridge.sendTestNotification(selectedTestStage);
      } else if (typeof Notification !== "undefined") {
        if (Notification.permission === "granted") {
          fireWebSystemNotification(selectedTestStage);
        } else if (Notification.permission === "default" && Notification.requestPermission) {
          Notification.requestPermission().then((res) => {
            if (res === "granted") fireWebSystemNotification(selectedTestStage);
          }).catch(() => {});
        }
      }
      showPreviewBanner(selectedTestStage);
    };
  }

  /* === GERADOR VERSE ART HD (1080 x 1350 PNG EDITORIAL · DIREÇÃO A + ROSÉ v4.2.1 AAA) === */
  const ART_STYLES = [
    { id: "era",      name: "Arte Era",  bg: "#171411", accent: "#D4A85A", swatchBg: "#3B3126", swatchAccent: "#7A8A54", fg: "#FAF6EE", muted: "rgba(250,246,238,0.78)", light: false },
    { id: "paper",    name: "Papel",     bg: "#F6F4EF", accent: "#1E4278", fg: "#1B1C1E", muted: "#5F636B",                light: true  },
    { id: "rose",     name: "Rosé",      bg: "#FAF5F7", accent: "#B02A63", fg: "#26151D", muted: "#6B4E5B",                light: true  },
    { id: "obsidian", name: "Obsidiana", bg: "#11100E", accent: "#D4943A", fg: "#F4EFE6", muted: "rgba(244,239,230,0.72)", light: false },
    { id: "midnight", name: "Safira",    bg: "#0C111D", accent: "#5BA4CF", fg: "#EDF2FA", muted: "rgba(237,242,250,0.74)", light: false },
    { id: "forest",   name: "Floresta",  bg: "#0E1511", accent: "#52B788", fg: "#EBF2EC", muted: "rgba(235,242,236,0.74)", light: false },
  ];

  function drawVerseArtOnCanvas(canvas, text, refLabel, eraNum, styleId) {
    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const st = ART_STYLES.find((x) => x.id === styleId) || ART_STYLES[0];
    const era = META.eras[(eraNum || 1) - 1] || META.eras[0];

    const paintForeground = () => {
      const pad = 76;
      ctx.strokeStyle = st.light ? "rgba(28,24,20,0.14)" : "rgba(250,246,238,0.16)";
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

      // Ornamento losango de códice no topo
      ctx.fillStyle = st.accent;
      ctx.save();
      ctx.translate(W / 2, pad + 68);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();

      ctx.fillStyle = st.fg;
      ctx.font = "600 24px 'Source Sans 3', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BÍBLIA VIVA · NVT", W / 2, pad + 128);

      const cleanTxt = `“${stripOuterQuotes(text)}”`;
      const maxWidth = W - 224;
      let fontSize = cleanTxt.length > 210 ? 40 : cleanTxt.length > 130 ? 48 : 56;
      let lines = [];
      for (; fontSize >= 32; fontSize -= 3) {
        ctx.font = `italic 400 ${fontSize}px 'Newsreader', serif`;
        const words = cleanTxt.split(/\s+/);
        lines = [];
        let cur = "";
        for (let i = 0; i < words.length; i++) {
          const test = cur ? (cur + " " + words[i]) : words[i];
          if (ctx.measureText(test).width > maxWidth && cur) {
            lines.push(cur);
            cur = words[i];
          } else {
            cur = test;
          }
        }
        if (cur) lines.push(cur);
        if (lines.length * (fontSize * 1.48) <= 640) break;
      }

      const lineH = fontSize * 1.48;
      const totalH = lines.length * lineH;
      const startY = (H / 2) - (totalH / 2) + fontSize * 0.42 - 14;

      ctx.fillStyle = st.fg;
      ctx.font = `italic 400 ${fontSize}px 'Newsreader', serif`;
      ctx.textAlign = "center";
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, startY + idx * lineH);
      });

      const refY = startY + totalH + 54;
      ctx.fillStyle = st.accent;
      ctx.font = "600 28px 'Source Sans 3', sans-serif";
      ctx.fillText(refLabel, W / 2, refY);

      const footY = H - pad - 56;
      ctx.fillStyle = st.muted;
      ctx.font = "600 21px 'Source Sans 3', sans-serif";
      ctx.fillText("BÍBLIA VIVA", W / 2, footY);
    };

    const paintGradientBg = () => {
      const grad = ctx.createLinearGradient(0, 0, W * 0.65, H);
      if (styleId === "obsidian") {
        grad.addColorStop(0, "#11100E");
        grad.addColorStop(0.55, "#1B1815");
        grad.addColorStop(1, "#2A211B");
      } else if (styleId === "paper") {
        grad.addColorStop(0, "#FCFBF8");
        grad.addColorStop(1, "#EAE6DD");
      } else if (styleId === "rose") {
        grad.addColorStop(0, "#FEFBFD");
        grad.addColorStop(0.58, "#FAF5F7");
        grad.addColorStop(1, "#F2E5EB");
      } else if (styleId === "midnight") {
        grad.addColorStop(0, "#0C111D");
        grad.addColorStop(0.6, "#141D2F");
        grad.addColorStop(1, "#1D2C47");
      } else if (styleId === "forest") {
        grad.addColorStop(0, "#0E1511");
        grad.addColorStop(0.6, "#16221B");
        grad.addColorStop(1, "#203328");
      } else {
        grad.addColorStop(0, "#171411");
        grad.addColorStop(1, "#2A2018");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      paintForeground();
    };

    if (styleId === "era" && era && era.image) {
      const img = new Image();
      img.onload = () => {
        // Cover crop centralizado
        const scale = Math.max(W / img.width, H / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        const scrim = ctx.createLinearGradient(0, 0, 0, H);
        scrim.addColorStop(0, "rgba(18, 12, 15, 0.52)");
        scrim.addColorStop(0.5, "rgba(16, 11, 14, 0.72)");
        scrim.addColorStop(1, "rgba(12, 9, 11, 0.88)");
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, W, H);
        paintForeground();
      };
      img.onerror = paintGradientBg;
      img.src = era.image;
    } else {
      paintGradientBg();
    }
  }

  function openVerseArtModal(text, refLabel, eraNum = 1) {
    let curStyle = "era";
    openModal("Criar Imagem do Versículo", `
      <div class="art-preview-wrap">
        <canvas id="verse-art-canvas"></canvas>
      </div>
      <div class="theme-grid" style="margin-bottom:14px">
        ${ART_STYLES.map((st) => `
          <button class="theme-swatch-btn ${curStyle === st.id ? "active" : ""}" data-art-style="${st.id}">
            <span class="theme-dot" style="background:${st.swatchBg || st.bg};--sw-accent:${st.swatchAccent || st.accent}"></span>
            <span>${st.name}</span>
          </button>`).join("")}
      </div>
      <div style="display:flex;gap:8px">
        <button id="btn-art-save" class="btn-sec">${I.download} Salvar PNG</button>
        <button id="btn-art-share" class="btn-complete" style="flex:1.2;padding:12px">${I.share} Compartilhar Imagem</button>
      </div>
    `);

    const cv = $("verse-art-canvas");
    const redraw = () => drawVerseArtOnCanvas(cv, text, refLabel, eraNum, curStyle);
    redraw();

    $("modal-body").querySelectorAll("[data-art-style]").forEach((btn) => {
      btn.onclick = () => {
        curStyle = btn.getAttribute("data-art-style");
        $("modal-body").querySelectorAll("[data-art-style]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-art-style") === curStyle);
        });
        redraw();
      };
    });

    const slug = String(refLabel || "versiculo").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const fname = `BibliaViva-${slug || "versiculo"}.png`;

    $("btn-art-save").onclick = () => {
      const dataUrl = cv.toDataURL("image/png");
      if (window.AndroidBridge && window.AndroidBridge.saveImageToGallery) {
        window.AndroidBridge.saveImageToGallery(dataUrl, fname);
      } else {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast("Imagem PNG salva (" + fname + ")");
      }
    };

    $("btn-art-share").onclick = async () => {
      const dataUrl = cv.toDataURL("image/png");
      const caption = `“${stripOuterQuotes(text)}” — ${refLabel}\nBíblia Viva`;
      if (window.AndroidBridge && window.AndroidBridge.shareImageDataUrl) {
        window.AndroidBridge.shareImageDataUrl(dataUrl, caption);
        return;
      }
      try {
        if (navigator.share && navigator.canShare) {
          const resp = await fetch(dataUrl);
          const blob = await resp.blob();
          const file = new File([blob], fname, { type: "image/png" });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: "Bíblia Viva · NVT", text: caption });
            return;
          }
        }
      } catch (_) {}
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast("Imagem pronta para compartilhar (" + fname + ")");
    };
  }

  function openInstallAppModal() {
    const ios = isIosDevice();
    openModal("Instalar como Aplicativo", `
      ${deferredInstallPrompt ? `
      <div class="mod-sec">
        <button id="btn-pwa-install-now" class="btn-complete" style="width:100%">${I.download} Instalar Aplicativo Agora</button>
      </div>` : ""}
      <div class="mod-sec">
        <div class="mod-lbl">No Android (Google Chrome, abre como APK real em tela cheia)</div>
        <div class="mod-lead">1. Abra o link no <strong>Google Chrome</strong> (se abriu dentro do WhatsApp, toque nos três pontos no canto superior direito e escolha <strong>Abrir no Chrome</strong>).</div>
        <div class="mod-lead">2. No Chrome, toque em <strong>Instalar aplicativo</strong> (ou nos três pontos > <strong>Adicionar à tela inicial</strong> > <strong>Instalar</strong>).</div>
        <div class="mod-lead">3. A Bíblia Viva instala junto com seus outros apps e abre em <strong>tela cheia sem barra do navegador</strong>, sem aviso do Play Protect e funciona offline.</div>
      </div>
      <div class="mod-sec">
        <div class="mod-lbl">${ios ? "No seu iPhone / iPad (Safari, tela cheia)" : "No iPhone e iPad (Safari, abre como app em tela cheia)"}</div>
        <div class="mod-lead">1. Abra o link no navegador <strong>Safari</strong> (se abriu dentro do WhatsApp, toque no ícone da bússola no canto inferior direito).</div>
        <div class="mod-lead">2. Toque em <strong>Compartilhar</strong> (quadrado com seta para cima na barra inferior).</div>
        <div class="mod-lead">3. Toque em <strong>Adicionar à Tela de Início</strong>, mantenha <strong>Abrir como App da Web</strong> ligado e toque em <strong>Adicionar</strong>.</div>
      </div>
      <div class="mod-sec">
        <div class="mod-lbl">No Computador (Chrome ou Edge)</div>
        <div class="mod-lead">Clique no ícone <strong>Instalar</strong> no canto direito da barra de endereços para abrir como aplicativo de janela própria adaptado para tela grande.</div>
      </div>
      <div class="mod-sec">
        <div class="mod-lbl">Progresso salvo e uso offline</div>
        <div class="mod-lead">Seus dias lidos, destaques, favoritos e anotações ficam salvos automaticamente neste aparelho (com dupla proteção local e IndexedDB) e o texto completo funciona offline. Para levar seu progresso para outro aparelho, use <strong>Backup e Restauração</strong>.</div>
      </div>
    `);
    if ($("btn-pwa-install-now") && deferredInstallPrompt) {
      $("btn-pwa-install-now").onclick = () => {
        const promptEv = deferredInstallPrompt;
        deferredInstallPrompt = null;
        promptEv.prompt();
        promptEv.userChoice.finally(() => closeModal());
      };
    }
  }

  function applyImportedBackupJson(rawText) {
    try {
      const obj = JSON.parse(String(rawText || "").trim());
      if (!obj || typeof obj !== "object") throw new Error("inv");
      state = Object.assign({}, DEFAULT_STATE, obj);
      if (!THEMES.some((t) => t.id === state.theme)) state.theme = "light";
      applyThemeAndFont();
      persistStateNow();
      closeModal();
      toast("Progresso restaurado com sucesso");
      render();
    } catch (_) {
      toast("Arquivo ou código de backup inválido");
    }
  }

  window.bibliaOnBackupFilePicked = function (base64Str) {
    try {
      const bin = atob(base64Str);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const decoded = new TextDecoder("utf-8").decode(bytes);
      applyImportedBackupJson(decoded);
    } catch (_) {
      toast("Erro ao decodificar arquivo de backup");
    }
  };

  function openBackupModal() {
    const raw = JSON.stringify(state);
    const fname = `BibliaViva-Backup-${todayISO()}.json`;
    openModal("Backup e Restauração", `
      <div class="mod-sec">
        <div class="mod-lbl">Salvamento automático ativo</div>
        <div class="audio-hint">Seu progresso (dias lidos, anotações, destaques, favoritos e tema) é salvo automaticamente neste aparelho com dupla proteção local. Use o arquivo .json abaixo para transferir para outro aparelho.</div>
      </div>
      <div class="mod-sec">
        <div class="mod-lbl">Arquivo em Downloads (.json)</div>
        <div style="font-size:12.5px;color:var(--muted);line-height:1.5;margin-bottom:10px">
          Salve todo o seu progresso (dias lidos, destaques, favoritos e anotações) em um arquivo .json na pasta Downloads ou importe de outro aparelho.
        </div>
        <div style="display:flex;gap:8px">
          <button id="bk-file-save" class="btn-complete" style="flex:1">${I.download} Salvar .json</button>
          <button id="bk-file-import" class="btn-sec" style="flex:1">${I.upload} Importar .json</button>
        </div>
        <input type="file" id="bk-file-input" accept=".json,application/json" class="hidden" />
      </div>

      <div class="mod-sec">
        <div class="mod-lbl">Código de Backup Manual</div>
        <textarea id="bk-area" class="notes-area" style="min-height:96px;font-family:monospace">${esc(raw)}</textarea>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button id="bk-share" class="btn-sec">${I.share} Compartilhar</button>
          <button id="bk-restore" class="btn-sec" style="border-color:var(--accent);color:var(--accent)">Restaurar Código</button>
        </div>
      </div>
    `);

    $("bk-file-save").onclick = () => {
      if (window.AndroidBridge && window.AndroidBridge.exportBackupFile) {
        window.AndroidBridge.exportBackupFile(raw, fname);
      } else {
        const blob = new Blob([raw], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast("Backup salvo: " + fname);
      }
    };

    $("bk-file-import").onclick = () => {
      if (window.AndroidBridge && window.AndroidBridge.pickBackupFile) {
        window.AndroidBridge.pickBackupFile();
      } else {
        $("bk-file-input").click();
      }
    };

    $("bk-file-input").onchange = (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => applyImportedBackupJson(reader.result);
      reader.readAsText(f, "utf-8");
    };

    $("bk-share").onclick = () => shareContent("Backup Bíblia Viva", raw);
    $("bk-restore").onclick = () => applyImportedBackupJson($("bk-area").value);
  }

  /* === ANDROID HARDWARE BACK HANDLER === */
  window.bibliaHandleBack = function () {
    if (!$("verse-sheet").classList.contains("hidden")) { closeVerseSheet(); return true; }
    if (!$("modal-overlay").classList.contains("hidden")) { closeModal(); return true; }
    if (navStack.length > 0) {
      const prev = navStack.pop();
      setTab(prev, false);
      return true;
    }
    if (activeTab !== "home") {
      setTab("home", false);
      return true;
    }
    return false;
  };

  /* === BOOTSTRAP === */
  function init() {
    loadState();
    applyThemeAndFont();

    // Wire audio mini-player controls (micro-blur Play/Pause + crossfade rate + timers sem shift)
    $("ab-prev").innerHTML = I.skipPrev;
    $("ab-next").innerHTML = I.skipNext;
    $("ab-opts").innerHTML = I.sliders;
    $("ab-close").innerHTML = I.close;
    setPlayPauseGlyph($("ab-toggle"), false);
    setRateSlot($("ab-rate"), state.audioRate || 1.0);
    $("ab-toggle").onclick = togglePlayPauseAudio;
    $("ab-rew").onclick = () => jumpAudioSeconds(-10);
    $("ab-fwd").onclick = () => jumpAudioSeconds(10);
    $("ab-opts").onclick = openAudioSettingsModal;
    $("ab-prev").onclick = () => {
      if (!audio.queue.length) return;
      audio.index = Math.max(0, audio.index - 1);
      audio.playing = true;
      speakCurrentQueueItem();
    };
    $("ab-next").onclick = () => {
      if (!audio.queue.length) return;
      if (audio.index + 1 < audio.queue.length) {
        audio.index += 1;
        audio.playing = true;
        speakCurrentQueueItem();
      } else {
        finishAudioPlayback();
      }
    };
    const seekEl = $("audio-seek");
    if (seekEl) {
      seekEl.addEventListener("input", () => {
        audio.seeking = true;
        const frac = Number(seekEl.value) / 1000;
        seekEl.style.setProperty("--seek-pct", (frac * 100).toFixed(1) + "%");
        const dur = audio.durMs > 0 ? audio.durMs : 10000;
        const curEl = $("ab-time-cur");
        if (curEl) curEl.textContent = formatAudioTime(Math.round(frac * dur));
        updateLiveSpeakingMarker(frac, false);
      });
      seekEl.addEventListener("change", () => {
        audio.seeking = false;
        seekAudioToFrac(Number(seekEl.value) / 1000);
      });
    }
    $("ab-rate").onclick = cycleAudioRate;
    $("ab-close").onclick = closeAudioPlayer;
    $("ab-open-cur").onclick = openAudioSettingsModal;

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.onclick = () => setTab(btn.getAttribute("data-tab"), true);
    });

    let scrollTick = null;
    let lastScrollY = 0;
    vp().addEventListener("scroll", () => {
      const el = vp();
      const curY = el.scrollTop;
      const deltaY = curY - lastScrollY;
      lastScrollY = curY;

      if (activeTab === "read") {
        // Recolhimento automático das barras ao rolar (Leitor Imersivo)
        const modalOpen = !$("modal-overlay").classList.contains("hidden") || !$("verse-sheet").classList.contains("hidden");
        if (!modalOpen) {
          if (curY > 64 && deltaY > 10) {
            document.body.classList.add("reader-chrome-hidden");
          } else if (deltaY < -10 || curY < 28) {
            document.body.classList.remove("reader-chrome-hidden");
          }
        }
        const maxS = Math.max(1, el.scrollHeight - el.clientHeight);
        const pctNow = Math.min(100, Math.round((curY / maxS) * 100));
        const bar = $("reader-prog-fill");
        if (bar) bar.style.setProperty("--prog", (pctNow / 100).toFixed(4));
        const ibar = $("immersive-prog-fill");
        if (ibar) ibar.style.setProperty("--prog", Math.max(0.06, pctNow / 100).toFixed(4));
      }

      if (activeTab !== "read" || state.lastMode !== "day" || state.readDepth !== "full") return;
      if (scrollTick) return;
      scrollTick = setTimeout(() => {
        scrollTick = null;
        captureReaderScroll();
        scheduleSave();
      }, 320);
    }, { passive: true });

    // Toque em área neutra do leitor restaura barras recolhidas
    vp().addEventListener("click", (ev) => {
      if (activeTab !== "read" || !document.body.classList.contains("reader-chrome-hidden")) return;
      if (!ev.target.closest("button, a, input, textarea, .verse")) {
        document.body.classList.remove("reader-chrome-hidden");
      }
    });

    $("sheet-backdrop").onclick = closeVerseSheet;
    document.querySelectorAll(".hl-dot").forEach((dot) => {
      dot.onclick = () => {
        if (!selectedVerse) return;
        const color = dot.getAttribute("data-hl");
        if (color) state.highlights[selectedVerse.vid] = color;
        else delete state.highlights[selectedVerse.vid];
        selectedVerse.el.classList.remove("hl-crimson", "hl-blue", "hl-flame", "hl-gold", "hl-slate", "hl-green");
        if (color) selectedVerse.el.classList.add("hl-" + color);
        persistStateNow();
        closeVerseSheet();
        toast(color ? "Versículo destacado" : "Destaque removido");
      };
    });
    $("btn-sheet-listen").onclick = () => {
      if (!selectedVerse) return;
      const cur = selectedVerse;
      closeVerseSheet();
      if (state.lastMode === "chapter" && state.lastChapter) {
        startChapterAudio(cur.b, cur.c, cur.vid);
      } else {
        startDayAudio(cur.dayNum || state.lastDay, cur.vid);
      }
    };
    $("btn-sheet-art").onclick = () => {
      if (!selectedVerse) return;
      const cur = selectedVerse;
      const dObj = DAYS[(cur.dayNum || state.lastDay) - 1] || DAYS[0];
      closeVerseSheet();
      openVerseArtModal(cur.txt, `${dispBook(cur.b)} ${cur.c}.${cur.v} · NVT`, dObj.era);
    };
    $("btn-sheet-fav").onclick = () => {
      if (!selectedVerse) return;
      const vid = selectedVerse.vid;
      if (state.favorites[vid]) {
        delete state.favorites[vid];
        toast("Removido dos salvos");
      } else {
        state.favorites[vid] = 1;
        toast("Versículo salvo");
      }
      persistStateNow();
      closeVerseSheet();
      renderReader();
    };
    $("btn-sheet-copy").onclick = () => {
      if (!selectedVerse) return;
      const t = `“${selectedVerse.txt}” — ${dispBook(selectedVerse.b)} ${selectedVerse.c}.${selectedVerse.v} (NVT)`;
      if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {});
      toast("Versículo copiado");
      closeVerseSheet();
    };
    $("btn-sheet-share").onclick = () => {
      if (!selectedVerse) return;
      const ref = `${dispBook(selectedVerse.b)} ${selectedVerse.c}.${selectedVerse.v} (NVT)`;
      shareContent(ref, `“${selectedVerse.txt}” — ${ref}\n\nBíblia Viva`);
      closeVerseSheet();
    };

    $("modal-close").onclick = closeModal;
    $("modal-overlay").onclick = (e) => { if (e.target === $("modal-overlay")) closeModal(); };

    // Aplica voz salva no Android (migra vozes legadas ou fora do pt-BR para a voz nativa oficial)
    if (state.audioVoice && (/^pt-PT-|^en-US-/i.test(state.audioVoice))) {
      state.audioVoice = "android:default";
      persistStateNow();
    }
    if (state.audioVoice && window.AndroidBridge && window.AndroidBridge.setAudioVoice) {
      try {
        const ok = window.AndroidBridge.setAudioVoice(state.audioVoice);
        if (!ok) {
          state.audioVoice = "android:default";
          window.AndroidBridge.setAudioVoice(state.audioVoice);
        }
      } catch (_) {}
    }

    // Registro PWA Offline (Service Worker + persistência de cache + prompt nativo Android)
    if (!window.AndroidBridge && /^https?:$/i.test(location.protocol || "")) {
      window.addEventListener("beforeinstallprompt", (ev) => {
        ev.preventDefault();
        deferredInstallPrompt = ev;
        if (state.tab === "home") render();
      });
      window.addEventListener("appinstalled", () => {
        deferredInstallPrompt = null;
        toast("Bíblia Viva instalada na tela inicial");
        if (state.tab === "home") render();
      });
      if ("serviceWorker" in navigator) {
        const hadController = !!navigator.serviceWorker.controller;
        navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((reg) => {
          pwaSwReg = reg;
          reg.addEventListener("updatefound", () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener("statechange", () => {
              if (nw.state === "installed" && navigator.serviceWorker.controller) {
                handlePwaUpdateDetected();
              }
            });
          });
          setTimeout(() => { reg.update().catch(() => {}); }, 2500);
        }).catch(() => {});

        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (hadController) handlePwaUpdateDetected();
        });
        navigator.serviceWorker.addEventListener("message", (ev) => {
          if (ev.data && ev.data.type === "BIBLIA_DEEP_LINK" && ev.data.action) {
            handleDeepLink(ev.data.action);
          } else if (ev.data && ev.data.type === "BIBLIA_UPDATED") {
            handlePwaUpdateDetected();
          }
        });
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") checkForPwaUpdateNow(false);
        });
      }
      try {
        if (sessionStorage.getItem("biblia_just_updated") === "1") {
          sessionStorage.removeItem("biblia_just_updated");
          setTimeout(() => toast("Bíblia Viva atualizada para v" + APP_VERSION), 900);
        }
      } catch (_) {}
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().catch(() => {});
      }
    }

    render();
    syncNativeReminders(false);
    if (typeof window.speechSynthesis !== "undefined" && window.speechSynthesis.getVoices) {
      try { window.speechSynthesis.getVoices(); } catch (_) {}
    }

    // Recuperacao automatica via IndexedDB caso o navegador limpe apenas o localStorage
    idbLoadState().then((rawIdb) => {
      const idbObj = safeParseJson(rawIdb);
      if (!idbObj) return;
      const curDone = Object.keys(state.completedDays || {}).length + Object.keys(state.notes || {}).length + Object.keys(state.highlights || {}).length;
      const idbDone = Object.keys(idbObj.completedDays || {}).length + Object.keys(idbObj.notes || {}).length + Object.keys(idbObj.highlights || {}).length;
      if (idbDone > curDone) {
        state = Object.assign({}, DEFAULT_STATE, mergeHistoryRecords(state, idbObj));
        if (!THEMES.some((t) => t.id === state.theme)) state.theme = "light";
        applyThemeAndFont();
        persistStateNow();
        render();
      }
    }).catch(() => {});

    setTimeout(() => {
      $("splash").classList.add("hidden");
      $("app").classList.remove("hidden");
      try {
        if (window.AndroidBridge && window.AndroidBridge.consumeLaunchAction) {
          const launchAct = window.AndroidBridge.consumeLaunchAction();
          if (launchAct) handleDeepLink(launchAct);
        } else {
          const qsAct = new URLSearchParams(location.search || "").get("action");
          if (qsAct) handleDeepLink(qsAct);
        }
      } catch (_) {}
      setTimeout(() => warmUpDayAudio(state.lastDay, state.readDepth), 1100);
    }, 520);

    // Pontos somente-leitura para diagnostico e testes E2E determinísticos (v4.5.6)
    window.__bibliaAudioDebug = {
      getPinnedModel: () => getPinnedWebGeminiModel(),
      setPinnedModel: (m) => setPinnedWebGeminiModel(m),
      getCacheKey: (voice, txt, mod) => hashAudioCacheKey(voice, txt, mod),
      getPrefetchCount: () => prefetchCallsCount,
      resetPrefetchCount: () => { prefetchCallsCount = 0; prefetchedUid = ""; },
      getDownloadState: () => Object.assign({}, dayDownloadState),
      fetchGeminiWavBlob: (txt, voice, key, opts) => fetchGeminiWavBlob(txt, voice, key, opts),
      downloadDayOffline: (dayNum, depth, opts) => toggleDownloadDayOffline(dayNum, depth, opts),
      warmUpDayAudio: (dayNum, depth) => warmUpDayAudio(dayNum, depth),
      fetchPiperNeuralWavBlob: (txt, vid, opts) => fetchPiperNeuralWavBlob(txt, vid, opts),
      fetchPiperNeuralAudio: (inp, vid, opts) => fetchPiperNeuralAudio(inp, vid, opts),
      normalizeSpeechPtBr: (txt) => normalizeSpeechPtBr(txt),
      getAudioItemSynthesisSpec: (it) => getAudioItemSynthesisSpec(it),
      buildDayAudioQueue: (dayNum, depth) => buildDayAudioQueue(dayNum, depth),
      getAudioState: () => ({
        index: audio.index,
        queueLen: audio.queue.length,
        currentItem: audio.queue[audio.index] || null,
        exactTimings: audio.exactTimings,
        activeVerseVid: audio.activeVerseVid,
        activeDomTimingIdx: audio.activeDomTimingIdx,
        activeSentIdx: audio.activeSentIdx,
      }),
      resetPiperWorker: () => resetPiperWorker("cancelled"),
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
