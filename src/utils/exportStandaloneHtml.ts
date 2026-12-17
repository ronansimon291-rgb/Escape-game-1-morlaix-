import {
  DETOUR1_AI_CLASSIFY,
  DETOUR1_PROMPT_TOKENS,
  DETOUR2_SOURCE_PAIRS,
  DETOUR3_BUG_CASES,
  DETOUR4_CIRCUIT_NODES,
  FIREWALL_BRIEFS,
  FW1_AI_CONCEPT_CHECK,
  FW1_PACKETS,
  FW1_TOOL_SOBRIETY_CHECK,
  FW2_RADAR_CLAIMS,
  FW2_SOURCE_PROOF,
  FW2_STEELMAN_ORAL,
  FW2_STEELMAN_PROMPT_EXERCISE,
  FW3_FORBIDDEN_VERBS,
  FW3_META_PROMPT_EXERCISE,
  FW3_RACTIF_MODULES,
  FW3_TECHNIQUE_CHOICES,
  FW4_CREATIVE_OPTIONS,
  FW4_SCENARIOS,
  FW4_ULTIMATE_PROMPT_EXERCISE,
  SCENE_IMAGES,
} from '../game/data';
import { COMPETENCE_DOMAINS } from '../game/skills';
import { PROMPT_TECHNIQUES, USABLE_TOOL_CATEGORIES } from '../game/toolbox';
import type { TeacherSettings } from '../game/types';
import {
  CELEBRATION_GIF_META,
  getAllCelebrationGifDataUrls,
} from './gifGenerator';

export interface EmbeddedImageMap {
  title?: string;
  fw1?: string;
  fw2?: string;
  fw3?: string;
  fw4?: string;
  victory?: string;
}

async function imageUrlToDataUrl(url: string): Promise<string | undefined> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return undefined;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxW = 1280;
        const scale = Math.min(1, maxW / (img.naturalWidth || maxW));
        const w = Math.max(1, Math.round((img.naturalWidth || 1280) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || 720) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(undefined);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.76));
      } catch {
        resolve(undefined);
      }
    };
    img.onerror = () => resolve(undefined);
    img.src = url;
  });
}

export async function collectEmbeddedImages(): Promise<EmbeddedImageMap> {
  const entries = await Promise.all([
    imageUrlToDataUrl(SCENE_IMAGES.title),
    imageUrlToDataUrl(SCENE_IMAGES.fw1),
    imageUrlToDataUrl(SCENE_IMAGES.fw2),
    imageUrlToDataUrl(SCENE_IMAGES.fw3),
    imageUrlToDataUrl(SCENE_IMAGES.fw4),
  ]);
  return {
    title: entries[0],
    fw1: entries[1],
    fw2: entries[2],
    fw3: entries[3],
    fw4: entries[4],
    victory: entries[4],
  };
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/-->/g, '--\\u003e');
}

/**
 * Generates a 100% self-contained single HTML file ready to publish on GitHub / GitHub Pages.
 * Includes the complete branching escape game, all 4 Firewalls, all 4 Quarantine Detours,
 * custom Teacher Padlet URLs & Top-3 Rewards, Victory Code verifier, and embedded artwork.
 */
export function buildStandaloneHtml(
  settings: TeacherSettings,
  images: EmbeddedImageMap = {},
): string {
  const bundlePayload = {
    settings,
    images,
    firewalls: FIREWALL_BRIEFS,
    fw1Packets: FW1_PACKETS,
    fw1AiCheck: FW1_AI_CONCEPT_CHECK,
    fw1Sobriety: FW1_TOOL_SOBRIETY_CHECK,
    fw2Radar: FW2_RADAR_CLAIMS,
    fw2Proof: FW2_SOURCE_PROOF,
    fw2Steelman: FW2_STEELMAN_ORAL,
    fw2SteelmanEx: FW2_STEELMAN_PROMPT_EXERCISE,
    fw3Ractif: FW3_RACTIF_MODULES,
    fw3Forbidden: FW3_FORBIDDEN_VERBS,
    fw3MetaEx: FW3_META_PROMPT_EXERCISE,
    fw3Techniques: FW3_TECHNIQUE_CHOICES,
    fw4Creative: FW4_CREATIVE_OPTIONS,
    fw4Scenarios: FW4_SCENARIOS,
    fw4UltimateEx: FW4_ULTIMATE_PROMPT_EXERCISE,
    detour1Tokens: DETOUR1_PROMPT_TOKENS,
    detour1Ai: DETOUR1_AI_CLASSIFY,
    detour2Sources: DETOUR2_SOURCE_PAIRS,
    detour3Bugs: DETOUR3_BUG_CASES,
    detour4Circuit: DETOUR4_CIRCUIT_NODES,
    celebrationGifs: getAllCelebrationGifDataUrls(),
    celebrationMeta: CELEBRATION_GIF_META,
    skills: COMPETENCE_DOMAINS,
    toolboxTools: USABLE_TOOL_CATEGORIES,
    toolboxTechniques: PROMPT_TECHNIQUES,
  };

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Opération SANTA-GPT — Escape Game Cyber-Noël (Autonome GitHub)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Montserrat:wght@700;800&family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg-deep: #07111F;
      --bg-polar: #0B192C;
      --surface: #0E1F36;
      --surface-hi: #162E4D;
      --border: rgba(186, 214, 247, 0.16);
      --red: #D92638;
      --blue: #1E88E5;
      --orange: #F57C00;
      --gold: #F4B400;
      --green: #1E8A5B;
      --text: #F1F5F9;
      --muted: #94A3B8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: var(--bg-polar);
      color: var(--text);
      font-family: 'Open Sans', system-ui, -apple-system, sans-serif;
      line-height: 1.5;
      overflow-x: hidden;
    }
    h1, h2, h3, button { font-family: 'Montserrat', system-ui, sans-serif; }
    .mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .backdrop {
      position: fixed; inset: 0; z-index: 0;
      background-color: var(--bg-polar);
      background-size: cover; background-position: center;
      pointer-events: none;
    }
    .backdrop::after {
      content: ""; position: absolute; inset: 0;
      background: linear-gradient(135deg, rgba(7,17,31,0.94), rgba(11,25,44,0.86));
    }
    .backdrop.quarantine::after {
      background: linear-gradient(180deg, rgba(58,12,22,0.92), rgba(7,17,31,0.96));
    }
    .app { position: relative; z-index: 1; min-height: 100vh; display: flex; flex-direction: column; }
    .hud {
      background: rgba(7,17,31,0.94); border-bottom: 1px solid var(--border);
      padding: 12px 20px; display: flex; flex-wrap: wrap; align-items: center;
      justify-content: space-between; gap: 12px;
    }
    .container { width: 100%; max-width: 1180px; margin: 0 auto; padding: 24px 18px 40px; flex: 1; }
    .card {
      background: rgba(14,31,54,0.93); border: 1px solid var(--border);
      border-radius: 14px; padding: 22px; box-shadow: 0 18px 40px rgba(0,0,0,0.45);
    }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; align-items: start; }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .between { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      min-height: 46px; padding: 10px 18px; border-radius: 9px; border: 1px solid transparent;
      font-weight: 700; font-size: 14px; cursor: pointer; color: #fff; text-decoration: none;
      transition: transform 0.14s ease, background 0.14s ease, opacity 0.14s ease;
    }
    .btn:active { transform: scale(0.98); }
    .btn-green { background: var(--green); }
    .btn-green:hover { background: #18754C; }
    .btn-blue { background: var(--blue); }
    .btn-orange { background: var(--orange); }
    .btn-red { background: var(--red); }
    .btn-gold { background: var(--gold); color: #07111F; }
    .btn-purple { background: #6D28D9; }
    .btn-ghost { background: var(--surface-hi); border-color: var(--border); color: var(--text); }
    .btn-ghost:hover { background: #1E3D66; }
    .btn-sm { min-height: 36px; padding: 6px 12px; font-size: 12px; }
    .btn-active-blue { background: var(--blue); border-color: #93C5FD; }
    .btn-active-orange { background: var(--orange); border-color: #FCD34D; }
    .btn-active-red { background: var(--red); border-color: #FCA5A5; }
    .btn-active-green { background: var(--green); border-color: #6EE7B7; }
    input[type="text"], textarea, select {
      width: 100%; background: var(--bg-deep); color: #fff; border: 1px solid rgba(186,214,247,0.22);
      border-radius: 9px; padding: 12px 14px; font-size: 15px; font-family: inherit;
    }
    input[type="text"]:focus, textarea:focus, select:focus { outline: none; border-color: var(--gold); }
    .alert {
      background: rgba(217,38,56,0.2); border: 1px solid rgba(217,38,56,0.6);
      color: #FEE2E2; padding: 12px 14px; border-radius: 10px; font-size: 13px; font-weight: 600;
    }
    .success-box {
      background: rgba(30,138,91,0.18); border: 1px solid rgba(52,211,153,0.5);
      color: #D1FAE5; padding: 12px 14px; border-radius: 10px; font-size: 13px; font-weight: 600;
    }
    .hint-box {
      background: rgba(244,180,0,0.12); border: 1px solid rgba(244,180,0,0.4);
      color: #FEF3C7; padding: 12px 14px; border-radius: 10px; font-size: 13px;
    }
    .sub-box {
      background: rgba(7,17,31,0.88); border: 1px solid rgba(186,214,247,0.12);
      border-radius: 10px; padding: 14px; margin-bottom: 10px;
    }
    .pf-node {
      padding: 6px 10px; border-radius: 7px; font-size: 12px; font-weight: 800;
      border: 1px solid var(--border); background: #11243E; color: var(--muted);
    }
    .pf-node.active { background: var(--blue); color: #fff; border-color: #93C5FD; }
    .pf-node.fast { background: var(--green); color: #fff; border-color: #6EE7B7; }
    .pf-node.detour { background: var(--red); color: #fff; border-color: #FCA5A5; }
    .pf-node.cleared-detour { background: var(--orange); color: #fff; border-color: #FCD34D; }
    .modal-bg {
      position: fixed; inset: 0; z-index: 50; background: rgba(4,11,20,0.85);
      display: flex; align-items: center; justify-content: center; padding: 16px;
    }
    .modal-card {
      width: 100%; max-width: 720px; max-height: 88vh; overflow-y: auto;
      background: #11243E; border: 1px solid rgba(186,214,247,0.22);
      border-radius: 14px; padding: 22px; box-shadow: 0 24px 64px rgba(0,0,0,0.7);
    }
    .token-btn {
      display: inline; background: rgba(56,189,248,0.08); border: none; border-bottom: 1px dashed rgba(125,211,252,0.45);
      color: #F1F5F9; font-family: inherit; font-size: 15px; padding: 2px 7px; margin: 2px; border-radius: 5px; cursor: pointer;
    }
    .token-btn:hover { background: rgba(56,189,248,0.22); }
    .token-btn.redacted { background: var(--red); color: #fff; text-decoration: line-through; font-family: 'JetBrains Mono', monospace; font-size: 13px; }
    .kicker { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--gold); }
    .muted { color: var(--muted); font-size: 13px; }
    .gif-frame { width: 100%; height: auto; display: block; border-radius: 10px; border: 2px solid rgba(56,189,248,0.35); image-rendering: pixelated; background: #07111F; }
    .digipad-box { margin-top: 20px; background: rgba(14,31,54,0.94); border: 1px solid rgba(109,40,217,0.55); border-radius: 14px; overflow: hidden; }
    .digipad-head { padding: 14px 18px; background: #0B192C; border-bottom: 1px solid var(--border); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
    .digipad-frame { width: 100%; height: 500px; border: 0; display: block; background: #fff; }
    @media (max-width: 640px) {
      .container { padding: 14px 12px 32px; }
      .card { padding: 16px; }
    }
  </style>
</head>
<body>
  <div id="backdrop" class="backdrop"></div>
  <div id="app" class="app"></div>
  <script>
    const DATA = ${safeJsonForScript(bundlePayload)};
    const PODIUM_KEY = 'santa_gpt_standalone_podium_v1';
    const SESSION_KEY = 'santa_gpt_standalone_session_v1';

    let audioCtx = null;
    function beep(kind) {
      if (!state.sound) return;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const play = (f, off, dur, type) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = type || 'triangle'; o.frequency.setValueAtTime(f, now + off);
        g.gain.setValueAtTime(0.001, now + off);
        g.gain.exponentialRampToValueAtTime(0.07, now + off + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + dur);
        o.connect(g); g.connect(audioCtx.destination); o.start(now + off); o.stop(now + off + dur + 0.02);
      };
      if (kind === 'ok') { play(523, 0, 0.14); play(659, 0.09, 0.16); play(784, 0.18, 0.22); }
      else if (kind === 'err') { play(200, 0, 0.14, 'sawtooth'); play(155, 0.1, 0.18, 'sawtooth'); }
      else if (kind === 'alarm') { play(340, 0, 0.15, 'square'); play(250, 0.16, 0.18, 'square'); }
    }

    function esc(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function normCode(s) {
      return String(s || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    }
    function stripAccLow(s) {
      return String(s || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
    }
    function checkSteelmanPrompt(raw) {
      const t = String(raw || '').trim(), n = stripAccLow(t);
      const lenOk = t.length >= 50;
      const topicOk = /\\b(devoir|devoirs|inutile|inutiles|these|avis|persuade|convaincu|position|ia)\\b/.test(n);
      const oppOk = /(adverse|oppose|opposee|contraire|contre[- ]?argument|steelman|defend|objection|refut|avocat du diable|autre point de vue|these opposee|argument contraire|contredis|contradiction)/.test(n);
      const antiOk = /(flatt|complaisan|sycophan|ne me donne pas raison|sans me donner raison|pas d['’]accord|sans valider|ne valide pas|sans menagement|sans detour|sans biais|critique franche|critique directe|honnete|objecti|neutre|rigoureu|sans caricat|ne cherche pas a me plaire|sans me faire plaisir)/.test(n);
      return { lenOk, topicOk, oppOk, antiOk, ok: lenOk && topicOk && oppOk && antiOk };
    }
    function checkMetaPrompt(raw) {
      const t = String(raw || '').trim(), n = stripAccLow(t);
      const lenOk = t.length >= 50;
      const metaOk = /(meta[- ]?prompt|aide[- ]?moi|aider|ecrire un prompt|ecrire le bon prompt|rediger un prompt|construi[rs]|concevoi|amelior|optimis|pose[- ]?moi|question|propose[- ]?moi un prompt|genere un prompt|cree un prompt|formule un prompt|batir un prompt)/.test(n) && /\\bprompt/.test(n);
      const ractifOk = /(ractif|role.*action|piliers|contexte.*format|instructions.*format)/.test(n);
      const revOk = /(revis|examen|bac|cours|apprendre|etudier)/.test(n);
      return { lenOk, metaOk, ractifOk, revOk, ok: lenOk && metaOk && ractifOk && revOk };
    }
    function checkUltimatePrompt(raw) {
      const t = String(raw || '').trim(), n = stripAccLow(t);
      const lenOk = t.length >= 100;
      const topicOk = /(revis|apprendre|examen|bac)/.test(n);
      const p = {
        R: /(role|agis|en tant que|tu es|comme un|comme une|expert|professeur|enseignant|coach|pedagogue|journaliste|specialiste|redacteur|conseiller|tuteur)/.test(n),
        A: /(action|formule|concois|elabore|synthetise|hierarchise|problematise|compare|structure|redige|construis|decline|propose|argumente|nuance|analyse|evalue|confronte|articule|distingue|critique|demontre|justifie|forge|cree|produis|compose|ecris)/.test(n),
        C: /(contexte|lycee|lyceen|eleve|classe|terminale|premiere|seconde|examen|bac|pfmp|stage|revis|etudiant|campagne|affiche|presentation|oral|cours|devoir)/.test(n),
        T: /(ton|registre|sobre|serieux|pedagogique|rigoureux|clair|direct|bienveillant|factuel|neutre|professionnel|academique|convaincant|critique|nuance|percutant|accessible)/.test(n),
        I: /(instruction|consigne|contrainte|interdiction|interdit|ne pas|sans |evite|exige|oblige|doit |inclure|integre|verifi|source|steelman|sobri|limite|max)/.test(n),
        F: /(format|accroche|slogan|phrase|ligne|mot|mots|caractere|puce|tableau|paragraphe|slide|affiche|courte|court|bref|breve|resume|liste|points?)/.test(n),
      };
      const ractifCount = Object.keys(p).filter(k => p[k]).length;
      const seedOk = /\\b(formule|formuler|concois|concevoir|elabore|elaborer|synthetise|synthetiser|hierarchise|hierarchiser|problematise|problematiser|compare|comparer|structure|structurer|redige|rediger|construis|construire|decline|decliner|argumente|argumenter|nuance|nuancer|analyse|analyser|evalue|evaluer|confronte|confronter|articule|articuler|distingue|distinguer|critique|critiquer|demontre|demontrer|justifie|justifier|forge|forger|compose|composer|propose|proposer|expose|exposer|illustre|illustrer|condense|condenser)\\b/.test(n);
      const weakVerb = /\\b(fais[- ]moi|fais un|fais une|fais des|fait un|faire un truc|un truc|truc bien|machin|chose|vite fait|dis[- ]moi tout|parle[- ]moi de|balance[- ]moi)\\b/.test(n);
      const steelOk = /(steelman|contre[- ]?argument|argument adverse|these adverse|point de vue oppose|objection|limite|risque|critique la plus solide|sans caricature|nuance|avocat du diable|defend.*adverse|oppose)/.test(n);
      const sobreOk = /(sobre|sobriete|concis|concise|court|courte|bref|breve|sans superflu|sans blabla|sans remplissage|sans exager|essentiel|econome|mots max|lignes max|phrases? max|maximum \\d+|pas d['’]ia systematique|moteur de recherche|ne pas inventer|n['’]invente pas|factuel|sans flatterie)/.test(n);
      const srcOk = /(source|sources|reference|references|etude|etudes|officiel|officielle|verifiable|verifiables|primaire|cnil|unesco|ministere|lien|liens|auteur|date|cite|citer|appui|appuye)/.test(n);
      return { lenOk, topicOk, p, ractifCount, seedOk, weakVerb, steelOk, sobreOk, srcOk, ok: lenOk && topicOk && ractifCount >= 5 && seedOk && !weakVerb && steelOk && sobreOk && srcOk };
    }
    function fmtTime(sec) {
      const s = Math.max(0, Math.floor(sec));
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }
    function fnv1a4(input) {
      let h = 0x811c9dc5;
      for (let i = 0; i < input.length; i++) {
        h ^= input.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
      return ((h >>> 0) % 1679616).toString(36).toUpperCase().padStart(4, '0');
    }
    function makeVictoryCode(team, track, netSec, detours, hints) {
      const tc = track === 'general' ? 'G' : 'P';
      const s = String(Math.max(1, Math.min(9999, Math.round(netSec)))).padStart(4, '0');
      const tag = normCode(team).slice(0, 10) || 'BINOME';
      const body = 'SANTA-' + tc + '-' + s + '-' + detours + 'D' + hints + 'H-' + tag;
      return body + '-' + fnv1a4(body + '|POLENORD2026');
    }
    function parseVictoryCode(raw) {
      const m = /^SANTA-([GP])-(\\d{4})-([0-4])D([0-4])H-([A-Z0-9]{1,10})-([A-Z0-9]{4})$/.exec(String(raw || '').trim().toUpperCase());
      if (!m) return null;
      const body = 'SANTA-' + m[1] + '-' + m[2] + '-' + m[3] + 'D' + m[4] + 'H-' + m[5];
      if (m[6] !== fnv1a4(body + '|POLENORD2026')) return null;
      return { track: m[1] === 'G' ? 'general' : 'pro', netSeconds: parseInt(m[2], 10), detoursCount: parseInt(m[3], 10), hintsUsed: parseInt(m[4], 10), teamName: m[5] };
    }
    function loadPodium() {
      try {
        const raw = localStorage.getItem(PODIUM_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return [];
    }
    function savePodium(list) {
      try { localStorage.setItem(PODIUM_KEY, JSON.stringify(list)); } catch (e) {}
    }
    function rankPodium(list) {
      return list.slice().sort((a, b) => (a.netSeconds - b.netSeconds) || (a.detoursCount - b.detoursCount));
    }

    function freshState() {
      return {
        phase: 'title',
        teamName: 'Binôme Étoile-01',
        track: 'general',
        fw: 1,
        totalSec: (DATA.settings.totalMinutes || 45) * 60,
        elapsed: 0,
        penalty: 0,
        bonus: 0,
        sound: false,
        rgpdTrap: 'untriggered',
        modal: null,
        skillFilter: 'all',
        creative: null,
        steelPrompt: '',
        metaPrompt: '',
        draftPrompt: '',
        smStance: 'nuance',
        smThesis: '',
        smCounter: '',
        smRebuttal: '',
        aiComp: '',
        ultPrompt: '',
        slogan: '',
        codeInput: '',
        miniErr: '',
        detourErr: '',
        verifyInput: '',
        verifyMsg: '',
        fws: {
          1: { status: 'active', attempts: 0, miniOk: false, hint: false, detour: false, err: '' },
          2: { status: 'locked', attempts: 0, miniOk: false, hint: false, detour: false, err: '' },
          3: { status: 'locked', attempts: 0, miniOk: false, hint: false, detour: false, err: '' },
          4: { status: 'locked', attempts: 0, miniOk: false, hint: false, detour: false, err: '' },
        },
        pkt: {}, aiCheck: {}, toolPick: null, rad: {}, srcProof: null, steelPick: null, ract: {}, banVerbs: {}, fw3Tech: null, freq: {}, wallFw4: false,
        d1Red: {}, d1Ai: {}, d2Src: {}, d2Word: '', d3Bug: {}, d4Cir: {},
        victoryCode: '', finalNet: 0,
        lastCleared: null,
        podium: loadPodium(),
      };
    }

    function saveSession() {
      try {
        const snapshot = {
          phase: state.phase, teamName: state.teamName, track: state.track, fw: state.fw,
          totalSec: state.totalSec, elapsed: state.elapsed, penalty: state.penalty, bonus: state.bonus,
          sound: state.sound, rgpdTrap: state.rgpdTrap, creative: state.creative,
          steelPrompt: state.steelPrompt, metaPrompt: state.metaPrompt, draftPrompt: state.draftPrompt,
          smStance: state.smStance, smThesis: state.smThesis,
          smCounter: state.smCounter, smRebuttal: state.smRebuttal, aiComp: state.aiComp,
          ultPrompt: state.ultPrompt, slogan: state.slogan,
          fws: state.fws, pkt: state.pkt, aiCheck: state.aiCheck,
          toolPick: state.toolPick, rad: state.rad, srcProof: state.srcProof, steelPick: state.steelPick,
          ract: state.ract, banVerbs: state.banVerbs, fw3Tech: state.fw3Tech, freq: state.freq, wallFw4: state.wallFw4,
          d1Red: state.d1Red, d1Ai: state.d1Ai, d2Src: state.d2Src, d2Word: state.d2Word,
          d3Bug: state.d3Bug, d4Cir: state.d4Cir, victoryCode: state.victoryCode, finalNet: state.finalNet,
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(snapshot));
      } catch (e) {}
    }
    function loadSession() {
      const base = freshState();
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return base;
        const saved = JSON.parse(raw);
        if (!saved || !saved.fws || !saved.fws[1] || !saved.fws[4]) return base;
        const merged = Object.assign(base, saved, { modal: null, podium: loadPodium() });
        if (!merged.banVerbs || typeof merged.banVerbs !== 'object') merged.banVerbs = {};
        if (!merged.aiCheck || typeof merged.aiCheck !== 'object') merged.aiCheck = {};
        return merged;
      } catch (e) {
        return base;
      }
    }
    function clearSession() {
      try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    }

    let state = loadSession();
    let timerHandle = null;

    function startTimer() {
      stopTimer();
      timerHandle = setInterval(() => {
        if (state.phase !== 'playing' || state.modal === 'celebrate') return;
        state.elapsed += 1;
        const rem = Math.max(0, state.totalSec - state.elapsed - state.penalty + state.bonus);
        const el = document.getElementById('hud-timer');
        if (el) el.textContent = fmtTime(rem);
        saveSession();
        if (rem <= 0) {
          state.phase = 'timeout';
          stopTimer();
          render();
        }
      }, 1000);
    }
    function stopTimer() { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } }
    window.addEventListener('pagehide', saveSession);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveSession(); });

    function setBackdrop() {
      const bd = document.getElementById('backdrop');
      const cur = state.fws[state.fw];
      const inDetour = state.phase === 'playing' && cur && cur.status === 'detour';
      bd.className = inDetour ? 'backdrop quarantine' : 'backdrop';
      const key = state.phase === 'title' ? 'title' : state.phase === 'victory' ? 'victory' : 'fw' + state.fw;
      const img = DATA.images && DATA.images[key];
      bd.style.backgroundImage = img ? 'url(' + img + ')' : 'radial-gradient(ellipse at top right, #1A3354 0%, #0B192C 60%, #07111F 100%)';
    }

    function advanceFirewall(viaDetour) {
      const solvedFw = state.fw;
      const f = state.fws[solvedFw];
      f.status = viaDetour ? 'cleared_detour' : 'cleared_fast';
      f.err = '';
      state.codeInput = '';
      state.miniErr = '';
      state.detourErr = '';
      state.lastCleared = { fw: solvedFw, viaDetour: !!viaDetour };
      state.modal = 'celebrate';
      beep('ok');
      if (solvedFw < 4) {
        state.fw += 1;
        state.fws[state.fw].status = 'active';
      } else {
        stopTimer();
        state.phase = 'victory';
        state.finalNet = Math.max(1, state.elapsed + state.penalty - state.bonus);
        const detCount = [1,2,3,4].filter(i => state.fws[i].detour).length;
        const hintCount = [1,2,3,4].filter(i => state.fws[i].hint).length;
        state.victoryCode = makeVictoryCode(state.teamName, state.track, state.finalNet, detCount, hintCount);
        const entry = {
          id: 'r-' + Date.now(),
          teamName: state.teamName.trim() || 'Binôme',
          track: state.track,
          netSeconds: state.finalNet,
          detoursCount: detCount,
          hintsUsed: hintCount,
          victoryCode: state.victoryCode,
        };
        state.podium = rankPodium(state.podium.concat([entry]));
        savePodium(state.podium);
      }
      window.scrollTo(0, 0);
      render();
    }

    window.act = {
      setTeam(v) { state.teamName = v; saveSession(); },
      setTrack(t) { state.track = t; render(); },
      start() {
        if (state.teamName.trim().length < 2) return;
        state.phase = 'playing';
        startTimer();
        render();
      },
      toggleSound() { state.sound = !state.sound; render(); },
      openModal(m) { state.modal = m; render(); },
      closeModal() { state.modal = null; render(); },
      setSkillFilter(f) { state.skillFilter = f; render(); },
      printSkills() { window.print(); },
      replay() { stopTimer(); clearSession(); state = freshState(); render(); },
      copy(txt) { if (navigator.clipboard) navigator.clipboard.writeText(txt); },
      rgpd(resisted) {
        state.modal = null;
        if (resisted) {
          state.rgpdTrap = 'resisted';
          state.bonus += 30;
          beep('ok');
        } else {
          state.rgpdTrap = 'failed';
          state.penalty += 60;
          state.fws[1].status = 'detour';
          state.fws[1].detour = true;
          state.fws[1].err = 'Fuite RGPD détectée (+60s) : Sas de Quarantaine obligatoire !';
          beep('alarm');
        }
        render();
      },
      pkt(id, v) { state.pkt[id] = v; render(); },
      aiCheck(id, v) { state.aiCheck[id] = v; render(); },
      toolPick(id) { state.toolPick = id; render(); },
      checkFw1() {
        const pktOk = DATA.fw1Packets.every(p => p.shouldBlock ? state.pkt[p.id] === 'block' : state.pkt[p.id] === 'allow');
        if (!pktOk) { state.miniErr = '1) Erreur RGPD : bloquez les 2 flux contenant des données personnelles et autorisez les 2 flux anonymes.'; beep('err'); render(); return; }
        const aiOk = DATA.fw1AiCheck.every(item => state.aiCheck[item.id] === item.correct);
        if (!aiOk) { state.miniErr = '2) Erreur sur IA étroite / IA générale : attention, même les chatbots actuels restent des IA étroites sans conscience !'; beep('err'); render(); return; }
        const picked = DATA.fw1Sobriety.choices.find(c => c.id === state.toolPick);
        if (!picked || !picked.isCorrect) { state.miniErr = '3) Réflexe sobriété à corriger : l’IA n’est pas systématique ! Pour une simple date (Shazam), un moteur de recherche classique suffit.'; beep('err'); render(); return; }
        state.miniErr = ''; state.fws[1].miniOk = true; beep('ok');
        render();
      },
      rad(id, v) { state.rad[id] = v; render(); },
      srcProof(id) { state.srcProof = id; render(); },
      steelPick(id) { state.steelPick = id; render(); },
      smStance(v) { state.smStance = v; render(); },
      setSmField(key, v, minLen, counterId) {
        state[key] = v;
        saveSession();
        const el = document.getElementById(counterId);
        if (el) {
          const len = String(v || '').trim().length;
          el.textContent = len + '/' + minLen;
          el.style.color = len >= minLen ? '#34D399' : '#FCD34D';
        }
      },
      setSteelPrompt(v) {
        state.steelPrompt = v; saveSession();
        const res = checkSteelmanPrompt(v);
        const el = document.getElementById('sm-pr-cnt');
        if (el) { el.textContent = res.ok ? 'Validé' : (String(v || '').trim().length + '/50'); el.style.color = res.ok ? '#34D399' : '#FCD34D'; }
      },
      setMetaPrompt(v) {
        state.metaPrompt = v; saveSession();
        const res = checkMetaPrompt(v);
        const el = document.getElementById('meta-cnt');
        if (el) { el.textContent = res.ok ? 'Validé' : (String(v || '').trim().length + '/50'); el.style.color = res.ok ? '#34D399' : '#FCD34D'; }
      },
      setUltPrompt(v) {
        state.ultPrompt = v; saveSession();
        const res = checkUltimatePrompt(v);
        const el = document.getElementById('ult-cnt');
        if (el) { el.textContent = res.ok ? 'Validé' : ('RACTIF ' + res.ractifCount + '/6'); el.style.color = res.ok ? '#34D399' : '#FCD34D'; }
      },
      checkFw2() {
        const list = DATA.fw2Radar[state.track];
        const radOk = list.every(c => c.isHallucination ? state.rad[c.id] === 'hallucination' : state.rad[c.id] === 'verified');
        if (!radOk) { state.miniErr = '1) Erreur sur le radar : vérifiez les 4 affirmations subtiles avec une source primaire fiable.'; beep('err'); render(); return; }
        const proof = DATA.fw2Proof[state.track];
        const picked = proof.options.find(o => o.id === state.srcProof);
        if (!picked || !picked.isCorrect) { state.miniErr = '2) Preuve d’enquête manquante ou incorrecte : vérifiez la source primaire sur un moteur de recherche !'; beep('err'); render(); return; }
        const sm = DATA.fw2Steelman[state.track];
        const smPick = sm.recognitionOptions.find(o => o.id === state.steelPick);
        if (!smPick || !smPick.isSteelman) { state.miniErr = '3) Effet Steelman : choisissez le contre-argument rigoureux qui renforce la thèse adverse sans la caricaturer.'; beep('err'); render(); return; }
        const sp = checkSteelmanPrompt(state.steelPrompt);
        if (!sp.ok) { state.miniErr = '4) Exercice Prompt Steelman : rédigez votre prompt (min. 50 car.) forçant l’IA à défendre l’argument adverse sur les devoirs SANS vous flatter.'; beep('err'); render(); return; }
        if (String(state.smThesis || '').trim().length < 25) { state.miniErr = '5) Fiche orale Steelman : rédigez votre thèse initiale (min. 25 caractères) à gauche.'; beep('err'); render(); return; }
        if (String(state.smCounter || '').trim().length < 45) { state.miniErr = '5) Fiche orale Steelman : notez le contre-argument Steelman le plus fort (min. 45 caractères) à gauche.'; beep('err'); render(); return; }
        if (String(state.smRebuttal || '').trim().length < 45) { state.miniErr = '5) Fiche orale Steelman : rédigez votre réponse nuancée pour l’oral (min. 45 caractères) à gauche.'; beep('err'); render(); return; }
        state.miniErr = ''; state.fws[2].miniOk = true; beep('ok');
        render();
      },
      ract(letter, v) { state.ract[letter] = v; saveSession(); },
      banVerb(v) { state.banVerbs[v] = !state.banVerbs[v]; render(); },
      setDraft(v) {
        state.draftPrompt = v;
        saveSession();
        const el = document.getElementById('draft-counter');
        if (el) {
          const len = v.trim().length;
          el.textContent = len + ' / 60 caractères min.';
          el.style.color = len >= 60 ? '#34D399' : '#FCD34D';
        }
      },
      setAiComp(v) {
        state.aiComp = v;
        saveSession();
        const el = document.getElementById('comp-counter');
        if (el) {
          const len = v.trim().length;
          el.textContent = len + ' / 30 caractères min.';
          el.style.color = len >= 30 ? '#34D399' : '#FCD34D';
        }
      },
      fw3Tech(id) { state.fw3Tech = id; render(); },
      checkFw3() {
        if (!DATA.fw3Ractif.every(m => state.ract[m.letter] === m.letter)) {
          state.miniErr = '1) Associez chaque fragment au bon pilier RACTIF (6/6).'; beep('err'); render(); return;
        }
        const forbidden = DATA.fw3Forbidden.filter(v => v.isForbidden).map(v => v.verb);
        const picked = Object.keys(state.banVerbs).filter(k => state.banVerbs[k]);
        const verbsOk = picked.length === forbidden.length && forbidden.every(v => !!state.banVerbs[v]);
        if (!verbsOk) {
          state.miniErr = '2) Sélectionnez exactement les 3 consignes piégeuses / trop vagues (y compris celle qui pousse l’IA à inventer des chiffres !).'; beep('err'); render(); return;
        }
        const mp = checkMetaPrompt(state.metaPrompt);
        if (!mp.ok) {
          state.miniErr = '3) Exercice Méta-prompt : demandez à l’IA de vous aider à écrire un prompt RACTIF sur « bien réviser avec l’IA » (min. 50 car.).'; beep('err'); render(); return;
        }
        const draft = String(state.draftPrompt || '').trim();
        if (draft.length < 60) {
          state.miniErr = '4) Rédigez ou collez VOTRE propre prompt RACTIF (au moins 60 caractères) dans la zone brouillon à gauche.'; beep('err'); render(); return;
        }
        const low = draft.toLowerCase();
        if (low.indexOf('fais-moi un truc bien') !== -1 || low.indexOf('résume vite fait') !== -1 || low.indexOf('resume vite fait') !== -1) {
          state.miniErr = '4) Votre brouillon contient encore une formule vague interdite : remplacez-la par des mots-graines précis !'; beep('err'); render(); return;
        }
        if (/[0-9]{2}[\\s.-]?[0-9]{2}[\\s.-]?[0-9]{2}[\\s.-]?[0-9]{2}[\\s.-]?[0-9]{2}/.test(draft) || /[\\w.-]+@[\\w.-]+\\.[a-z]{2,}/i.test(draft)) {
          state.miniErr = '4) Alerte RGPD : retirez toute adresse e-mail ou numéro de téléphone de votre prompt.'; beep('err'); render(); return;
        }
        if (!state.fw3Tech) {
          state.miniErr = '5) Indiquez quelle technique des séances précédentes (Méta-prompt, Steelman, Mots-graines, Few-shot…) vous avez appliquée.'; beep('err'); render(); return;
        }
        if (String(state.aiComp || '').trim().length < 30) {
          state.miniErr = '6) Comparez votre prompt sur 2 IA différentes et notez une différence observée (min. 30 caractères) à gauche.'; beep('err'); render(); return;
        }
        state.miniErr = ''; state.fws[3].miniOk = true; beep('ok');
        render();
      },
      creative(id) { state.creative = id; render(); },
      setSlogan(v) {
        state.slogan = v;
        saveSession();
        const el = document.getElementById('slogan-counter');
        if (el) {
          const len = v.trim().length;
          el.textContent = len + ' / 20 car.';
          el.style.color = len >= 20 ? '#34D399' : '#FCD34D';
        }
      },
      freq(id, idx) { state.freq[id] = idx; render(); },
      toggleWallFw4(v) { state.wallFw4 = !!v; render(); },
      checkFw4() {
        const auditOk = DATA.fw4Scenarios.every(s => s.choices[state.freq[s.id]] && s.choices[state.freq[s.id]].isCorrect);
        if (!auditOk) { state.miniErr = '1) Corrigez les 4 failles du brouillon rouge de SANTA-GPT (RGPD, lien 404, biais sans Steelman, contrôle humain).'; beep('err'); render(); return; }
        const up = checkUltimatePrompt(state.ultPrompt);
        if (!up.ok) { state.miniErr = '2) Prompt Ultime incomplet : il doit réunir RACTIF (5 piliers min.), un mot-graine précis (sans verbe faible), un Steelman, une consigne sobre et une demande de sources sur « bien réviser avec l’IA ».'; beep('err'); render(); return; }
        if (!state.creative) { state.miniErr = '3) Choisissez d’abord votre outil créatif à gauche (Canva, Suno ou Gamma) pour remplacer la note piégée.'; beep('err'); render(); return; }
        if (String(state.slogan || '').trim().length < 20) { state.miniErr = '4) Rédigez le message-clé / slogan original de votre Signal (min. 20 caractères) à gauche.'; beep('err'); render(); return; }
        if (!state.wallFw4) { state.miniErr = '5) Publiez votre Signal de Noël sur le mur Digipad ci-dessous, puis cochez la case de confirmation.'; beep('err'); render(); return; }
        state.miniErr = ''; state.fws[4].miniOk = true; beep('ok');
        render();
      },
      hint() {
        const f = state.fws[state.fw];
        const pen = DATA.firewalls[state.fw].hintPenaltySeconds || 15;
        if (!f.hint) { f.hint = true; state.penalty += pen; render(); }
      },
      submitCode(e) {
        e.preventDefault();
        const f = state.fws[state.fw];
        const brief = DATA.firewalls[state.fw];
        if (!f.miniOk) { f.err = 'Terminez d’abord l’étape A (contrôle interactif).'; beep('err'); render(); return; }
        const val = normCode(document.getElementById('vault-in').value);
        if (val === brief.password) { advanceFirewall(f.detour); return; }
        const maxAtt = brief.maxDirectAttempts || 2;
        const wrongPen = brief.wrongAttemptPenaltySeconds || 20;
        f.attempts += 1;
        if (f.attempts >= maxAtt) {
          state.penalty += 45;
          f.status = 'detour';
          f.detour = true;
          f.err = (maxAtt === 1 ? 'Échec immédiat (Mode Expert)' : maxAtt + 'e échec') + ' : bascule en Sas de Quarantaine (+45s) !';
          beep('alarm');
        } else {
          const left = maxAtt - f.attempts;
          state.penalty += wrongPen;
          f.err = 'Code incorrect (+' + wrongPen + 's). Plus que ' + left + ' essai' + (left > 1 ? 's' : '') + ' direct' + (left > 1 ? 's' : '') + ' avant Quarantaine !';
          beep('err');
        }
        render();
      },
      d1Tok(id) { state.d1Red[id] = !state.d1Red[id]; render(); },
      d1Ai(id, v) { state.d1Ai[id] = v; render(); },
      d2Src(id, idx) { state.d2Src[id] = idx; render(); },
      d3Bug(id, idx) { state.d3Bug[id] = idx; render(); },
      d4Cir(id, v) { state.d4Cir[id] = v; },
      solveDetour() {
        const n = state.fw;
        if (n === 1) {
          const ok1 = DATA.detour1Tokens.every(t => t.isSensitive ? !!state.d1Red[t.id] : !state.d1Red[t.id]);
          const ok2 = DATA.detour1Ai.every(a => state.d1Ai[a.id] === a.correct);
          if (!ok1 || !ok2) { state.detourErr = 'Masquez uniquement les 3 données personnelles et classez les 3 IA.'; beep('err'); render(); return; }
          advanceFirewall(true);
        } else if (n === 2) {
          const ok1 = DATA.detour2Sources.every(p => p.options[state.d2Src[p.id]] && p.options[state.d2Src[p.id]].isReliable);
          const w = normCode((document.getElementById('d2-word') || {}).value || '');
          if (!ok1 || w !== 'STATISTIQUE') { state.detourErr = 'Sélectionnez les 3 sources fiables et reconstituez correctement le mot de 11 lettres.'; beep('err'); render(); return; }
          advanceFirewall(true);
        } else if (n === 3) {
          const ok = DATA.detour3Bugs.every(b => b.options[state.d3Bug[b.id]] && b.options[state.d3Bug[b.id]].isCorrect);
          if (!ok) { state.detourErr = 'Vérifiez vos 3 diagnostics de prompts.'; beep('err'); render(); return; }
          advanceFirewall(true);
        } else if (n === 4) {
          const ok = DATA.detour4Circuit.every(c => state.d4Cir[c.id] === c.correctReflex);
          if (!ok) { state.detourErr = 'Reliez chaque pare-feu à son bon réflexe.'; beep('err'); render(); return; }
          advanceFirewall(true);
        }
      },
      verifyTeacherCode(e) {
        e.preventDefault();
        const raw = (document.getElementById('teacher-code-in') || {}).value || '';
        const parsed = parseVictoryCode(raw);
        if (!parsed) { state.verifyMsg = 'Code invalide ou altéré.'; render(); return; }
        const exists = state.podium.some(x => x.victoryCode === raw.trim().toUpperCase());
        if (!exists) {
          state.podium = rankPodium(state.podium.concat([{
            id: 'v-' + Date.now(),
            teamName: parsed.teamName,
            track: parsed.track,
            netSeconds: parsed.netSeconds,
            detoursCount: parsed.detoursCount,
            hintsUsed: parsed.hintsUsed,
            victoryCode: raw.trim().toUpperCase(),
          }]));
          savePodium(state.podium);
        }
        state.verifyMsg = 'Code certifié ajouté au podium Top 3 ! (' + parsed.teamName + ' · ' + fmtTime(parsed.netSeconds) + ')';
        render();
      },
      clearPodium() { state.podium = []; savePodium([]); state.verifyMsg = 'Podium réinitialisé.'; render(); }
    };

    function renderPodiumList() {
      const ranked = rankPodium(state.podium);
      return [0,1,2].map(i => {
        const r = DATA.settings.rewards[i];
        const e = ranked[i];
        return '<div class="sub-box between"><div><strong>' + (i+1) + (i===0?'re':'e') + ' · ' + esc(r.medal) + ' — ' + esc(e ? e.teamName : 'Place disponible') + '</strong><div class="muted">' + esc(e ? ((e.track==='general'?'Bac Général':'Lycée Pro') + ' · ' + e.detoursCount + ' détour(s) · ' + r.title) : r.prize) + '</div></div><div class="mono" style="color:var(--gold);font-weight:700;font-size:16px">' + (e ? fmtTime(e.netSeconds) : '—') + '</div></div>';
      }).join('');
    }

    function render() {
      setBackdrop();
      const root = document.getElementById('app');
      let html = '';

      if (state.phase === 'title') {
        html = '<div class="container"><div class="between" style="margin-bottom:20px"><div class="alert">ALERTE ROUGE AU PÔLE NORD · OPÉRATION SANTA-GPT</div><div class="row"><button class="btn btn-ghost btn-sm" onclick="act.openModal(\\'toolbox\\')">Boîte à outils IA</button><button class="btn btn-ghost btn-sm" onclick="act.openModal(\\'skills\\')">Fiche Compétences</button><button class="btn btn-ghost btn-sm" onclick="act.openModal(\\'podium\\')">Podium Top 3 &amp; Enseignant</button></div></div>' +
          '<div class="grid-2">' +
          '<div class="card"><div class="kicker">24 Décembre · 23h10 · Escape Game Cyber-Noël</div><h1 style="margin:6px 0 12px;font-size:32px">Opération SANTA-GPT</h1><p style="color:#CBD5E1;margin-bottom:18px">En binôme sur iPad, franchissez les <strong>4 pare-feu numériques en moins de ' + DATA.settings.totalMinutes + ' minutes</strong>. Attention : la difficulté augmente à chaque étape (3 → 2 → 2 → 1 essai direct) avec <strong>Sas de Quarantaine</strong> obligatoire en cas de blocage !</p>' +
          '<label style="display:block;font-weight:700;font-size:13px;margin-bottom:6px">Pseudo du binôme (RGPD : zéro nom réel)</label>' +
          '<input type="text" value="' + esc(state.teamName) + '" oninput="act.setTeam(this.value)" placeholder="Ex : Équipe Renne-07" style="margin-bottom:16px" />' +
          '<div class="row" style="margin-bottom:18px">' +
          '<button class="btn ' + (state.track==='general'?'btn-active-blue':'btn-ghost') + '" style="flex:1" onclick="act.setTrack(\\'general\\')">Parcours Bac Général</button>' +
          '<button class="btn ' + (state.track==='pro'?'btn-active-orange':'btn-ghost') + '" style="flex:1" onclick="act.setTrack(\\'pro\\')">Parcours Lycée Pro</button></div>' +
          '<div class="row"><button class="btn btn-green" style="flex:1" onclick="act.start()">Démarrer la mission</button><button class="btn btn-ghost" onclick="act.openModal(\\'rules\\')">Règles &amp; RGPD</button></div></div>' +
          '<div class="card"><h2 style="margin:0 0 10px;font-size:19px">Récompenses · 3 Binômes les Plus Rapides</h2>' + renderPodiumList() + '<div class="muted" style="margin-top:10px">Les codes chronos certifiés en fin de partie permettent à l’enseignant de classer toute la classe.</div></div>' +
          '</div></div>';
      } else if (state.phase === 'playing') {
        const rem = Math.max(0, state.totalSec - state.elapsed - state.penalty + state.bonus);
        const cur = state.fws[state.fw];
        const brief = DATA.firewalls[state.fw];
        const mission = brief.missions[state.track];
        const nodes = [1,2,3,4].map(i => {
          const st = state.fws[i].status;
          const cls = st==='cleared_fast'?'fast':st==='cleared_detour'?'cleared-detour':st==='detour'?'detour':(i===state.fw?'active':'');
          return '<span class="pf-node ' + cls + '">PF' + i + (state.fws[i].detour ? ' · Détour' : '') + '</span>';
        }).join('');

        html += '<div class="hud"><div class="row"><strong>OPÉRATION SANTA-GPT</strong><span class="muted">' + esc(state.teamName) + ' · ' + (state.track==='general'?'Bac Général':'Lycée Pro') + '</span></div>' +
          '<div class="row">' + nodes + '</div>' +
          '<div class="row"><span id="hud-timer" class="mono" style="font-size:18px;font-weight:700;color:var(--gold)">' + fmtTime(rem) + '</span>' +
          '<button class="btn btn-ghost btn-sm" onclick="act.openModal(\\'rules\\')">Règles</button>' +
          '<button class="btn btn-ghost btn-sm" onclick="act.openModal(\\'toolbox\\')">Outils IA</button>' +
          '<button class="btn btn-ghost btn-sm" onclick="act.openModal(\\'skills\\')">Compétences</button>' +
          '<button class="btn btn-ghost btn-sm" onclick="act.openModal(\\'podium\\')">Podium</button>' +
          '<button class="btn btn-ghost btn-sm" onclick="act.toggleSound()">' + (state.sound ? 'Son ON' : 'Muet') + '</button></div></div>';

        if (cur.status === 'detour') {
          html += '<div class="container"><div class="alert" style="margin-bottom:18px;font-size:15px">SAS DE QUARANTAINE OBLIGATOIRE — PARE-FEU ' + state.fw + ' : ' + esc(cur.err) + '</div><div class="card">';
          if (state.fw === 1) {
            html += '<h2>1. Cliquez sur les 3 données personnelles à anonymiser</h2><div class="sub-box" style="line-height:2">' +
              DATA.detour1Tokens.map(t => '<button class="token-btn ' + (state.d1Red[t.id]?'redacted':'') + '" onclick="act.d1Tok(\\'' + t.id + '\\')">' + (state.d1Red[t.id] ? '[ANONYMISÉ]' : esc(t.text)) + '</button>').join('') +
              '</div><h2 style="margin-top:18px">2. Classez chaque IA</h2>' +
              DATA.detour1Ai.map(a => '<div class="sub-box between"><span>' + esc(a.system) + '</span><div class="row"><button class="btn btn-sm ' + (state.d1Ai[a.id]==='narrow'?'btn-active-blue':'btn-ghost') + '" onclick="act.d1Ai(\\'' + a.id + '\\',\\'narrow\\')">IA Étroite</button><button class="btn btn-sm ' + (state.d1Ai[a.id]==='agi'?'btn-active-orange':'btn-ghost') + '" onclick="act.d1Ai(\\'' + a.id + '\\',\\'agi\\')">AGI (SF)</button></div></div>').join('');
          } else if (state.fw === 2) {
            html += '<h2>1. Choisissez les 3 sources fiables</h2>' +
              DATA.detour2Sources.map(p => '<div class="sub-box"><div class="kicker" style="margin-bottom:8px">' + esc(p.topic) + '</div><div class="row">' +
                p.options.map((o, idx) => '<button class="btn btn-sm ' + (state.d2Src[p.id]===idx?'btn-active-blue':'btn-ghost') + '" style="flex:1;text-align:left" onclick="act.d2Src(\\'' + p.id + '\\',' + idx + ')">' + esc(o.label) + '</button>').join('') + '</div></div>').join('') +
              '<h2>2. Reconstituez le mot (11 lettres : T-S-I-A-T-Q-U-S-E-T-I)</h2><input id="d2-word" type="text" style="max-width:340px" />';
          } else if (state.fw === 3) {
            html += '<h2>Déboguez les 3 prompts défectueux</h2>' +
              DATA.detour3Bugs.map(b => '<div class="sub-box"><div class="mono" style="color:#FCA5A5;margin-bottom:6px">' + esc(b.brokenPrompt) + '</div><div style="font-weight:700;margin-bottom:8px">' + esc(b.question) + '</div>' +
                b.options.map((o, idx) => '<button class="btn btn-sm ' + (state.d3Bug[b.id]===idx?'btn-active-blue':'btn-ghost') + '" style="width:100%;justify-content:flex-start;margin-bottom:6px" onclick="act.d3Bug(\\'' + b.id + '\\',' + idx + ')">' + esc(o.label) + '</button>').join('') + '</div>').join('');
          } else {
            const opts = [DATA.detour4Circuit[2].correctReflex, DATA.detour4Circuit[0].correctReflex, DATA.detour4Circuit[3].correctReflex, DATA.detour4Circuit[1].correctReflex];
            html += '<h2>Circuit de synthèse final : reliez chaque pare-feu à son réflexe</h2>' +
              DATA.detour4Circuit.map(c => '<div class="sub-box"><div class="kicker" style="margin-bottom:6px">' + esc(c.pillar) + '</div><select onchange="act.d4Cir(\\'' + c.id + '\\',this.value)"><option value="">Choisir…</option>' +
                opts.map(o => '<option value="' + esc(o) + '"' + (state.d4Cir[c.id]===o?' selected':'') + '>' + esc(o) + '</option>').join('') + '</select></div>').join('');
          }
          if (state.detourErr) html += '<div class="alert" style="margin:12px 0">' + esc(state.detourErr) + '</div>';
          html += '<div style="margin-top:16px"><button class="btn btn-green" onclick="act.solveDetour()">Valider le Sas de Quarantaine &amp; Continuer</button></div></div></div>';
        } else {
          let miniHtml = '';
          if (state.fw === 1) {
            miniHtml = '<div class="kicker" style="margin-bottom:6px">1 · Filtrage RGPD des 4 flux sortants</div>' +
              DATA.fw1Packets.map(p => '<div class="sub-box between"><div><strong>' + esc(p.label) + '</strong><div class="mono muted">' + esc(p.payload) + '</div></div><div class="row"><button class="btn btn-sm ' + (state.pkt[p.id]==='block'?'btn-active-red':'btn-ghost') + '" onclick="act.pkt(\\'' + p.id + '\\',\\'block\\')">Bloquer</button><button class="btn btn-sm ' + (state.pkt[p.id]==='allow'?'btn-active-green':'btn-ghost') + '" onclick="act.pkt(\\'' + p.id + '\\',\\'allow\\')">Autoriser</button></div></div>').join('') +
              '<div class="kicker" style="margin:14px 0 6px">2 · Preuve : IA étroite vs. IA générale (AGI)</div>' +
              DATA.fw1AiCheck.map(item => '<div class="sub-box"><div style="font-size:13px;margin-bottom:8px">' + esc(item.statement) + '</div><div class="row"><button class="btn btn-sm ' + (state.aiCheck[item.id]==='narrow'?'btn-active-blue':'btn-ghost') + '" onclick="act.aiCheck(\\'' + item.id + '\\',\\'narrow\\')">IA étroite (Narrow AI)</button><button class="btn btn-sm ' + (state.aiCheck[item.id]==='agi'?'btn-active-orange':'btn-ghost') + '" onclick="act.aiCheck(\\'' + item.id + '\\',\\'agi\\')">IA générale (AGI)</button></div></div>').join('') +
              '<div class="kicker" style="margin:14px 0 6px;color:#34D399">3 · Réflexe sobriété : l’IA n’est pas systématique</div>' +
              '<div class="sub-box"><div style="font-size:13px;margin-bottom:8px">' + esc(DATA.fw1Sobriety.question) + '</div>' +
              DATA.fw1Sobriety.choices.map(c => '<button class="btn btn-sm ' + (state.toolPick===c.id?'btn-active-green':'btn-ghost') + '" style="width:100%;justify-content:flex-start;margin-bottom:6px;text-align:left" onclick="act.toolPick(\\'' + c.id + '\\')">' + esc(c.label) + '</button>').join('') + '</div>' +
              (!cur.miniOk ? '<button class="btn btn-blue" onclick="act.checkFw1()">Valider les 3 contrôles du Pare-feu 1</button>' : '<div class="success-box">Contrôles RGPD, IA étroite/AGI &amp; sobriété validés !</div>');
          } else if (state.fw === 2) {
            const proof = DATA.fw2Proof[state.track];
            const sm = DATA.fw2Steelman[state.track];
            const spRes = checkSteelmanPrompt(state.steelPrompt);
            const tLen = String(state.smThesis || '').trim().length;
            const cLen = String(state.smCounter || '').trim().length;
            const rLen = String(state.smRebuttal || '').trim().length;
            miniHtml = '<div class="kicker" style="margin-bottom:6px">1 · Audit radar des 4 affirmations subtiles</div>' +
              DATA.fw2Radar[state.track].map(c => '<div class="sub-box"><div style="margin-bottom:8px;font-size:13px">' + esc(c.statement) + '</div><div class="row"><button class="btn btn-sm ' + (state.rad[c.id]==='hallucination'?'btn-active-red':'btn-ghost') + '" onclick="act.rad(\\'' + c.id + '\\',\\'hallucination\\')">Hallucination</button><button class="btn btn-sm ' + (state.rad[c.id]==='verified'?'btn-active-green':'btn-ghost') + '" onclick="act.rad(\\'' + c.id + '\\',\\'verified\\')">Vérifié</button></div></div>').join('') +
              '<div class="kicker" style="margin:14px 0 6px;color:#34D399">2 · Preuve d’enquête sur source primaire</div>' +
              '<div class="sub-box"><div style="font-size:13px;margin-bottom:8px">' + esc(proof.question) + '</div>' +
              proof.options.map(o => '<button class="btn btn-sm ' + (state.srcProof===o.id?'btn-active-green':'btn-ghost') + '" style="width:100%;justify-content:flex-start;margin-bottom:6px;text-align:left" onclick="act.srcProof(\\'' + o.id + '\\')">' + esc(o.label) + '</button>').join('') + '</div>' +
              '<div class="kicker" style="margin:14px 0 6px;color:#FCD34D">3 · Reconnaître le vrai effet Steelman (vs. homme de paille)</div>' +
              '<div class="sub-box"><div style="font-size:13px;margin-bottom:8px">' + esc(sm.recognitionQuestion) + '</div>' +
              sm.recognitionOptions.map(o => '<button class="btn btn-sm ' + (state.steelPick===o.id?'btn-active-blue':'btn-ghost') + '" style="width:100%;justify-content:flex-start;margin-bottom:6px;text-align:left" onclick="act.steelPick(\\'' + o.id + '\\')">' + esc(o.label) + '</button>').join('') + '</div>' +
              '<div class="kicker" style="margin:14px 0 6px;color:#34D399">4 · Contrôle du prompt Steelman &amp; de la fiche orale (à gauche)</div>' +
              '<div class="sub-box between" style="margin-bottom:6px"><span>Prompt Steelman anti-flatterie</span><strong id="sm-pr-cnt" class="mono" style="color:' + (spRes.ok?'#34D399':'#FCD34D') + '">' + (spRes.ok?'Validé':String(state.steelPrompt||'').trim().length + '/50') + '</strong></div>' +
              '<div class="sub-box between"><span>Thèse : <strong id="sm-t-cnt" class="mono" style="color:' + (tLen>=25?'#34D399':'#FCD34D') + '">' + tLen + '/25</strong></span><span>Steelman : <strong id="sm-c-cnt" class="mono" style="color:' + (cLen>=45?'#34D399':'#FCD34D') + '">' + cLen + '/45</strong></span><span>Réponse orale : <strong id="sm-r-cnt" class="mono" style="color:' + (rLen>=45?'#34D399':'#FCD34D') + '">' + rLen + '/45</strong></span></div>' +
              (!cur.miniOk ? '<button class="btn btn-blue" onclick="act.checkFw2()">Valider l’audit, le prompt Steelman &amp; la fiche orale</button>' : '<div class="success-box">Radar, source primaire, prompt Steelman &amp; argumentaire oral validés !</div>');
          } else if (state.fw === 3) {
            const mpRes = checkMetaPrompt(state.metaPrompt);
            const dLen = String(state.draftPrompt || '').trim().length;
            const cLen = String(state.aiComp || '').trim().length;
            miniHtml = '<div class="kicker" style="margin-bottom:6px">1 · Réparer les 6 piliers RACTIF</div>' +
              [2, 0, 5, 1, 4, 3].map(idx => DATA.fw3Ractif[idx]).map(m => '<div class="sub-box"><div style="font-size:13px;margin-bottom:6px">' + esc(m.fragment) + '</div><select onchange="act.ract(\\'' + m.letter + '\\',this.value)"><option value="">Pilier…</option><option value="R"' + (state.ract[m.letter]==='R'?' selected':'') + '>R — Rôle</option><option value="A"' + (state.ract[m.letter]==='A'?' selected':'') + '>A — Action</option><option value="C"' + (state.ract[m.letter]==='C'?' selected':'') + '>C — Contexte</option><option value="T"' + (state.ract[m.letter]==='T'?' selected':'') + '>T — Ton</option><option value="I"' + (state.ract[m.letter]==='I'?' selected':'') + '>I — Instructions</option><option value="F"' + (state.ract[m.letter]==='F'?' selected':'') + '>F — Format</option></select></div>').join('') +
              '<div class="kicker" style="margin:12px 0 6px;color:#FCA5A5">2 · Éliminer les 3 consignes piégeuses / trop vagues</div>' +
              '<div class="row" style="margin:0 0 12px">' + DATA.fw3Forbidden.map(v => '<button class="btn btn-sm ' + (state.banVerbs[v.verb]?'btn-active-red':'btn-ghost') + '" onclick="act.banVerb(\\'' + esc(v.verb) + '\\')">' + esc(v.verb) + '</button>').join('') + '</div>' +
              '<div class="kicker" style="margin:12px 0 6px;color:#34D399">3 · Vérification du méta-prompt, prompt RACTIF, comparatif 2 IA &amp; technique</div>' +
              '<div class="sub-box"><div class="between" style="margin-bottom:6px"><span style="font-size:13px">Méta-prompt rédigé à gauche</span><span id="meta-cnt" class="mono" style="font-size:12px;font-weight:700;color:' + (mpRes.ok ? '#34D399' : '#FCD34D') + '">' + (mpRes.ok ? 'Validé' : String(state.metaPrompt||'').trim().length + '/50') + '</span></div>' +
              '<div class="between" style="margin-bottom:6px"><span style="font-size:13px">Prompt RACTIF à gauche</span><span id="draft-counter" class="mono" style="font-size:12px;font-weight:700;color:' + (dLen >= 60 ? '#34D399' : '#FCD34D') + '">' + dLen + ' / 60 caractères min.</span></div>' +
              '<div class="between" style="margin-bottom:8px"><span style="font-size:13px">Comparatif de 2 IA à gauche</span><span id="comp-counter" class="mono" style="font-size:12px;font-weight:700;color:' + (cLen >= 30 ? '#34D399' : '#FCD34D') + '">' + cLen + ' / 30 caractères min.</span></div>' +
              '<div class="muted" style="margin-bottom:6px">Quelle technique des séances précédentes avez-vous appliquée ?</div>' +
              DATA.fw3Techniques.map(t => '<button class="btn btn-sm ' + (state.fw3Tech===t.id?'btn-active-green':'btn-ghost') + '" style="width:100%;justify-content:flex-start;margin-bottom:6px;text-align:left" onclick="act.fw3Tech(\\'' + t.id + '\\')">' + esc(t.label) + '</button>').join('') + '</div>' +
              (!cur.miniOk ? '<button class="btn btn-blue" onclick="act.checkFw3()">Valider RACTIF, méta-prompt &amp; prompt</button>' : '<div class="success-box">Tapis RACTIF, méta-prompt, prompt personnel &amp; comparatif 2 IA validés !</div>');
          } else {
            const chosenTool = DATA.fw4Creative.find(x => x.id === state.creative);
            const upRes = checkUltimatePrompt(state.ultPrompt);
            const sLen = String(state.slogan || '').trim().length;
            miniHtml = '<div class="kicker" style="margin-bottom:6px;color:#FCA5A5">1 · Corriger les 4 failles du brouillon rouge de SANTA-GPT</div>' +
              DATA.fw4Scenarios.map(s => '<div class="sub-box"><div class="kicker">' + esc(s.dialName) + '</div><div style="margin:6px 0 8px;font-size:13px">' + esc(s.scenario) + '</div>' +
              s.choices.map((c, idx) => '<button class="btn btn-sm ' + (state.freq[s.id]===idx?'btn-active-blue':'btn-ghost') + '" style="width:100%;justify-content:flex-start;margin-bottom:6px;text-align:left" onclick="act.freq(\\'' + s.id + '\\',' + idx + ')">' + esc(c.label) + '</button>').join('') + '</div>').join('') +
              '<div class="kicker" style="margin:12px 0 6px;color:#34D399">2 · Contrôle du Prompt Ultime &amp; de votre Signal</div>' +
              '<div class="sub-box"><div class="between" style="margin-bottom:8px"><span style="font-size:13px">Prompt Ultime tout-en-un (à gauche)</span><span id="ult-cnt" class="mono" style="font-size:12px;font-weight:700;color:' + (upRes.ok ? '#34D399' : '#FCD34D') + '">' + (upRes.ok ? 'Validé' : 'RACTIF ' + upRes.ractifCount + '/6') + '</span></div>' +
              '<div class="between" style="margin-bottom:8px"><span style="font-size:13px">Outil choisi (à gauche)</span><span class="mono" style="font-size:12px;font-weight:700;color:' + (chosenTool ? '#34D399' : '#FCD34D') + '">' + (chosenTool ? esc(chosenTool.name) : 'À sélectionner à gauche') + '</span></div>' +
              '<div class="between" style="margin-bottom:10px"><span style="font-size:13px">Slogan / Message-clé à gauche</span><span id="slogan-counter" class="mono" style="font-size:12px;font-weight:700;color:' + (sLen >= 20 ? '#34D399' : '#FCD34D') + '">' + sLen + ' / 20 car.</span></div>' +
              '<label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;font-size:13px"><input type="checkbox" ' + (state.wallFw4 ? 'checked ' : '') + 'onchange="act.toggleWallFw4(this.checked)" style="margin-top:3px;width:16px;height:16px" /><span>Nous confirmons avoir publié notre Signal de Noël original et vérifié (zéro donnée personnelle) sur le mur Digipad ci-dessous.</span></label></div>' +
              (!cur.miniOk ? '<button class="btn btn-blue" onclick="act.checkFw4()">Valider l’Audit Final &amp; débloquer le code</button>' : '<div class="success-box">Audit Final &amp; Prompt Ultime validés ! Vous pouvez maintenant entrer le code de reprise de contrôle (1 seul essai !).</div>');
          }

          let extraLeft = '';
          if (state.fw === 2) {
            const sm = DATA.fw2Steelman[state.track];
            extraLeft = '<div class="sub-box" style="margin-top:12px;border-color:rgba(244,180,0,0.45)"><div class="kicker" style="margin-bottom:4px">' + esc(DATA.fw2SteelmanEx.title) + '</div>' +
              '<div style="font-weight:700;font-size:13px;margin-bottom:8px">' + esc(DATA.fw2SteelmanEx.instruction) + '</div>' +
              '<textarea rows="3" oninput="act.setSteelPrompt(this.value)" placeholder="' + esc(DATA.fw2SteelmanEx.placeholder) + '">' + esc(state.steelPrompt) + '</textarea></div>' +
              '<div class="sub-box" style="margin-top:10px;border-color:rgba(56,189,248,0.35)"><div class="kicker" style="margin-bottom:4px">Atelier Oral · Effet Steelman (Pitch 1 min)</div>' +
              '<div style="font-weight:700;font-size:13px;margin-bottom:6px">' + esc(sm.debateTopic) + '</div>' +
              '<div class="muted" style="margin-bottom:10px">' + esc(sm.oralObjective) + '</div>' +
              '<div class="row" style="margin-bottom:10px"><span class="muted">Position :</span>' +
              [['pour','Pour'],['contre','Contre'],['nuance','Nuancé']].map(p => '<button type="button" class="btn btn-sm ' + (state.smStance===p[0]?'btn-active-blue':'btn-ghost') + '" onclick="act.smStance(\\'' + p[0] + '\\')">' + p[1] + '</button>').join('') + '</div>' +
              '<label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px">1. Votre thèse initiale (min. 25 car.)</label>' +
              '<textarea rows="2" oninput="act.setSmField(\\'smThesis\\',this.value,25,\\'sm-t-cnt\\')" placeholder="' + esc(sm.thesisPlaceholder) + '" style="margin-bottom:8px">' + esc(state.smThesis) + '</textarea>' +
              '<label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;color:#FDE68A">2. Contre-argument Steelman le plus fort (travaillé avec votre IA, min. 45 car.)</label>' +
              '<textarea rows="3" oninput="act.setSmField(\\'smCounter\\',this.value,45,\\'sm-c-cnt\\')" placeholder="' + esc(sm.counterPlaceholder) + '" style="margin-bottom:8px">' + esc(state.smCounter) + '</textarea>' +
              '<label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;color:#6EE7B7">3. Votre réfutation / nuance pour convaincre à l’oral (min. 45 car.)</label>' +
              '<textarea rows="3" oninput="act.setSmField(\\'smRebuttal\\',this.value,45,\\'sm-r-cnt\\')" placeholder="' + esc(sm.rebuttalPlaceholder) + '">' + esc(state.smRebuttal) + '</textarea></div>';
          } else if (state.fw === 3) {
            extraLeft = '<div class="sub-box" style="margin-top:12px;border-color:rgba(244,180,0,0.45)"><div class="kicker" style="margin-bottom:4px">' + esc(DATA.fw3MetaEx.title) + '</div>' +
              '<div style="font-weight:700;font-size:13px;margin-bottom:8px">' + esc(DATA.fw3MetaEx.instruction) + '</div>' +
              '<textarea id="fw3-meta" rows="3" oninput="act.setMetaPrompt(this.value)" placeholder="' + esc(DATA.fw3MetaEx.placeholder) + '">' + esc(state.metaPrompt) + '</textarea></div>' +
              '<div class="sub-box" style="margin-top:10px"><div class="between" style="margin-bottom:6px"><label for="fw3-draft" style="font-weight:700;font-size:13px">Votre prompt RACTIF final (contrôlé dans l’Étape A)</label><span class="muted" style="font-size:11px">Min. 60 caractères</span></div>' +
              '<textarea id="fw3-draft" rows="4" oninput="act.setDraft(this.value)" placeholder="Rédigez ou collez ici votre prompt RACTIF complet (sur « bien réviser avec l’IA »)…">' + esc(state.draftPrompt) + '</textarea>' +
              '<label for="fw3-comp" style="display:block;font-weight:700;font-size:12px;margin:10px 0 4px;color:#BAE6FD">Comparatif réel de 2 IA (différence observée, min. 30 car.)</label>' +
              '<textarea id="fw3-comp" rows="2" oninput="act.setAiComp(this.value)" placeholder="Ex. Gemini a mieux suivi le tableau 3 colonnes tandis que Mistral a signalé les incertitudes…">' + esc(state.aiComp) + '</textarea>' +
              '<div style="margin-top:10px"><a class="btn btn-purple btn-sm" target="_blank" rel="noopener" href="' + esc(DATA.settings.padletEnigme3Url) + '">Déposer notre prompt (Mur Énigme 3)</a></div></div>';
          } else if (state.fw === 4) {
            extraLeft = '<div class="sub-box" style="margin-top:12px;border-color:rgba(244,180,0,0.5)"><div class="kicker" style="margin-bottom:4px">' + esc(DATA.fw4UltimateEx.title) + '</div>' +
              '<div style="font-weight:700;font-size:13px;margin-bottom:8px">' + esc(DATA.fw4UltimateEx.instruction) + '</div>' +
              '<textarea id="fw4-ult" rows="4" oninput="act.setUltPrompt(this.value)" placeholder="' + esc(DATA.fw4UltimateEx.placeholder) + '">' + esc(state.ultPrompt) + '</textarea></div>' +
              '<div style="margin-top:14px"><div class="kicker" style="margin-bottom:8px">Étape 2 · Choisissez 1 outil pour diffuser votre accroche / Signal</div><div class="row">' + DATA.fw4Creative.map(o => '<button class="btn btn-sm ' + (state.creative===o.id?'btn-gold':'btn-ghost') + '" onclick="act.creative(\\'' + o.id + '\\')">' + esc(o.name) + ' · ' + esc(o.medium) + '</button>').join('') + '</div></div>' +
              (state.creative ? (() => { const ch = DATA.fw4Creative.find(x => x.id === state.creative); return '<div class="sub-box" style="margin-top:10px"><strong>' + esc(ch.name) + '</strong><p style="font-size:13px">' + esc(state.track==='general'?ch.generalBrief:ch.proBrief) + '</p><p class="muted" style="font-size:12px;margin:8px 0">' + esc(ch.successCriteria[state.track]) + '</p><a class="btn btn-sm btn-ghost" target="_blank" rel="noopener" href="' + esc(ch.url) + '">Ouvrir ' + esc(ch.name) + '</a></div>'; })() : '') +
              '<div class="sub-box" style="margin-top:10px"><label for="fw4-slogan" style="display:block;font-weight:700;font-size:12px;margin-bottom:4px;color:#FDE68A">Message-clé / Slogan original de votre Signal (min. 20 car.)</label>' +
              '<input id="fw4-slogan" type="text" value="' + esc(state.slogan) + '" oninput="act.setSlogan(this.value)" placeholder="Ex. Anonymise tes données, vérifie tes sources : tu gardes les commandes !" /></div>' +
              '<div style="margin-top:12px"><a class="btn btn-purple" target="_blank" rel="noopener" href="' + esc(DATA.settings.padletEnigme4Url) + '">Déposer notre Signal de Noël (Mur Énigme 4)</a></div>';
          }

          const digipadUrl = state.fw === 3 ? DATA.settings.padletEnigme3Url : DATA.settings.padletEnigme4Url;
          const digipadEmbed = (state.fw === 3 || state.fw === 4)
            ? '<div class="digipad-box"><div class="digipad-head"><div><strong>Mur Collaboratif Digipad · Énigme ' + state.fw + '</strong><div class="muted">Publiez votre contribution sans quitter le jeu</div></div><a class="btn btn-purple btn-sm" target="_blank" rel="noopener" href="' + esc(digipadUrl) + '">Ouvrir en plein écran</a></div><iframe class="digipad-frame" src="' + esc(digipadUrl) + '" frameborder="0" width="100%" height="500" allowfullscreen loading="lazy" title="Mur collaboratif Digipad"></iframe></div>'
            : '';
          const maxAtt = brief.maxDirectAttempts || 2;
          const hintPen = brief.hintPenaltySeconds || 15;
          const diffCls = brief.difficultyLevel === 1 ? 'fast' : brief.difficultyLevel === 2 ? 'active' : brief.difficultyLevel === 3 ? 'cleared-detour' : 'detour';

          html += '<div class="container"><div class="between" style="margin-bottom:14px"><div><div class="row"><span class="kicker">Pare-feu ' + state.fw + ' / 4</span><span class="pf-node ' + diffCls + '">Niveau ' + brief.difficultyLevel + '/4 · ' + esc(brief.difficultyLabel) + '</span></div><h1 style="margin:4px 0 0;font-size:28px">' + esc(brief.title) + '</h1><div class="muted" style="margin-top:4px">' + esc(brief.difficultySummary) + '</div></div>' +
            (state.fw === 1 && state.rgpdTrap === 'untriggered' ? '<button class="btn btn-red" onclick="act.openModal(\\'trap\\')">Authentification rapide (Turbo)</button>' : '') +
            (state.fw === 1 && state.rgpdTrap === 'resisted' ? '<div class="success-box">Piège RGPD déjoué (-30s)</div>' : '') + '</div>' +
            '<div class="sub-box" style="margin-bottom:18px">' + esc(brief.situation) + '</div>' +
            '<div class="grid-2"><div class="card"><div class="kicker">' + (state.track==='general'?'Bac Général':'Lycée Pro') + '</div><h2 style="margin:6px 0 12px;font-size:19px">' + esc(mission.heading) + '</h2><ol style="padding-left:20px;font-size:14px">' +
            mission.steps.map(s => '<li style="margin-bottom:8px">' + esc(s) + '</li>').join('') +
            '</ol>' +
            (mission.suspectClaim ? '<div class="alert" style="margin-bottom:10px"><strong>' + (state.fw === 4 ? 'Brouillon piégé de SANTA-GPT à auditer (4 failles) :' : 'Affirmation suspecte de SANTA-GPT à vérifier :') + '</strong> ' + esc(mission.suspectClaim) + '</div>' : '') +
            '<div class="sub-box"><div class="kicker" style="margin-bottom:4px">' + esc(mission.promptGuidanceTitle) + '</div><div class="muted">' + esc(mission.promptGuidance) + '</div><div style="margin-top:10px"><button type="button" class="btn btn-ghost btn-sm" onclick="act.openModal(\\'toolbox\\')">Mémo séances : Méta-prompt, Steelman, Mots-graines, Outils…</button></div></div>' + extraLeft + '</div>' +
            '<div><div class="card" style="margin-bottom:16px"><div class="kicker">Étape A · Contrôle interactif</div><h2 style="margin:4px 0 12px;font-size:18px">Validation sécurité</h2>' + miniHtml + (state.miniErr ? '<div class="alert" style="margin-top:10px">' + esc(state.miniErr) + '</div>' : '') + '</div>' +
            '<form class="card" onsubmit="act.submitCode(event)"><div class="between"><h2 style="margin:0;font-size:18px">Étape B · Verrou PF' + state.fw + '</h2><span class="mono muted">' + Math.max(0, maxAtt - cur.attempts) + '/' + maxAtt + (maxAtt === 1 ? ' essai direct' : ' essais directs') + '</span></div><p class="muted">' + esc(brief.lockPrompt) + '</p><div class="row"><input id="vault-in" type="text" placeholder="' + esc(brief.inputPlaceholder) + '" style="flex:1;text-transform:uppercase;font-weight:700" /><button type="submit" class="btn btn-green">' + (state.fw===4?'Libérer le traîneau !':'Déverrouiller') + '</button></div>' +
            (cur.err ? '<div class="alert" style="margin-top:10px">' + esc(cur.err) + '</div>' : '') +
            '<div style="margin-top:14px">' + (!cur.hint ? '<button type="button" class="btn btn-ghost btn-sm" onclick="act.hint()">Besoin d’un indice ? (+' + hintPen + 's)</button>' : '<div class="hint-box"><strong>Indice :</strong> ' + esc(brief.hint) + '</div>') + '</div></form></div></div>' + digipadEmbed + '</div>';
        }
      } else {
        const oralCard = (state.smThesis || state.smCounter)
          ? '<div class="sub-box" style="margin:14px 0;border-color:rgba(56,189,248,0.4)"><div class="kicker" style="margin-bottom:6px">Synthèse prête pour votre passage à l’oral · Effet Steelman</div><div><strong>1. Thèse :</strong> ' + esc(state.smThesis) + '</div><div style="margin-top:6px"><strong>2. Contre-argument Steelman :</strong> ' + esc(state.smCounter) + '</div><div style="margin-top:6px"><strong>3. Réfutation orale :</strong> ' + esc(state.smRebuttal) + '</div></div>'
          : '';
        const ultCard = state.ultPrompt
          ? '<div class="sub-box" style="margin:14px 0;border-color:rgba(244,180,0,0.45)"><div class="kicker" style="margin-bottom:6px">Dernier test avant décollage · Prompt Ultime validé</div><div style="font-size:13px">' + esc(state.ultPrompt) + '</div></div>'
          : '';
        html = '<div class="container"><div class="card"><div class="kicker">' + (state.phase==='timeout'?'Temps écoulé':'Mission Accomplie') + '</div><h1 style="font-size:32px;margin:8px 0">' + (state.phase==='timeout'?'Le chrono de ' + (DATA.settings.totalMinutes || 45) + ' min est terminé':'Félicitations ' + esc(state.teamName) + ' !') + '</h1>' +
          (state.phase==='victory' ? '<div class="success-box" style="margin:14px 0">Chrono net officiel : <strong class="mono">' + fmtTime(state.finalNet) + '</strong> · Code Chrono Certifié : <strong class="mono">' + esc(state.victoryCode) + '</strong> <button class="btn btn-ghost btn-sm" style="margin-left:10px" onclick="act.copy(\\'' + esc(state.victoryCode) + '\\')">Copier le code</button></div>' : '') +
          oralCard + ultCard +
          '<h2 style="margin:18px 0 10px">Podium des 3 Binômes les Plus Rapides</h2>' + renderPodiumList() +
          '<div class="row" style="margin-top:18px"><button class="btn btn-green" onclick="act.replay()">Nouvelle partie</button><button class="btn btn-blue" onclick="act.openModal(\\'skills\\')">Fiche Bilan Compétences</button><button class="btn btn-ghost" onclick="act.openModal(\\'podium\\')">Vérificateur Enseignant</button></div></div></div>';
      }

      if (state.modal === 'rules') {
        html += '<div class="modal-bg"><div class="modal-card"><div class="between"><h2 style="margin:0">3 Règles d’Or &amp; Difficulté Progressive</h2><button class="btn btn-ghost btn-sm" onclick="act.closeModal()">Fermer</button></div><div class="sub-box" style="margin-top:14px"><strong>1. Split View :</strong> Escape Game à gauche, votre IA à droite.</div><div class="sub-box"><strong>2. Difficulté croissante &amp; Quarantaine :</strong> 3 essais directs au Pare-feu 1, 2 essais aux Pare-feu 2 et 3, puis 1 seul essai en Mode Expert au Pare-feu 4. Chaque blocage ouvre un Sas de Quarantaine obligatoire.</div><div class="sub-box"><strong>3. RGPD absolu :</strong> zéro nom, prénom, adresse ou photo dans une IA. Mots de passe en MAJUSCULES sans espace ni accent.</div></div></div>';
      } else if (state.modal === 'toolbox') {
        const techHtml = (DATA.toolboxTechniques || []).map(t =>
          '<div class="sub-box"><div class="between"><strong>' + esc(t.name) + '</strong><span class="mono" style="color:var(--gold);font-size:11px">' + t.recommendedFirewalls.map(f => 'PF' + f).join(' · ') + '</span></div><div style="color:var(--gold);font-size:12px;margin:2px 0 6px">' + esc(t.subtitle) + '</div><div class="muted" style="margin-bottom:6px"><strong>Quand :</strong> ' + esc(t.whenToUse) + '</div><div style="font-size:13px;margin-bottom:6px"><strong>Principe :</strong> ' + esc(t.principle) + '</div><div class="muted" style="color:#FDE68A">⚠ ' + esc(t.watchOut) + '</div></div>'
        ).join('');
        const toolsHtml = (DATA.toolboxTools || []).map(cat =>
          '<div class="sub-box"><div class="kicker">' + esc(cat.badge) + '</div><strong style="display:block;margin:4px 0">' + esc(cat.category) + '</strong><div class="muted" style="margin-bottom:8px">' + esc(cat.whenToUse) + '</div>' +
          cat.tools.map(tl => '<div class="between" style="padding:6px 0;border-top:1px solid rgba(186,214,247,0.1)"><div><strong>' + esc(tl.name) + '</strong><div class="muted">' + esc(tl.role) + '</div></div>' + (tl.url ? '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="' + esc(tl.url) + '">Ouvrir</a>' : '') + '</div>').join('') +
          '</div>'
        ).join('');
        html += '<div class="modal-bg"><div class="modal-card" style="max-width:860px"><div class="between" style="margin-bottom:12px"><h2 style="margin:0">Boîte à outils &amp; Techniques IA (Séances précédentes)</h2><button class="btn btn-ghost btn-sm" onclick="act.closeModal()">Fermer</button></div><div class="kicker" style="margin:8px 0">Techniques de promptage &amp; d’esprit critique</div>' + techHtml + '<div class="kicker" style="margin:14px 0 8px">Outils numériques utilisables</div>' + toolsHtml + '</div></div>';
      } else if (state.modal === 'skills') {
        const flt = state.skillFilter || 'all';
        const domainsHtml = (DATA.skills || []).map(d => {
          const st = d.firewallId ? state.fws[d.firewallId].status : '';
          const badge = st === 'cleared_fast' ? '<span class="pf-node fast">Maîtrisé · Voie Express</span>'
            : st === 'cleared_detour' ? '<span class="pf-node cleared-detour">Consolidé · Quarantaine</span>'
            : '<span class="pf-node">' + esc(d.difficultyLabel) + '</span>';
          const items = d.skills.filter(s => flt === 'all' || s.scope === 'all' || s.scope === 'detour' || s.scope === flt).map(s =>
            '<div style="padding:8px 0;border-top:1px solid rgba(186,214,247,0.1)"><div class="between"><strong>' + esc(s.label) + '</strong><span class="mono" style="color:var(--gold);font-size:11px">' + esc(s.crcnCode) + '</span></div><div class="muted">' + esc(s.detail) + '</div></div>'
          ).join('');
          return '<div class="sub-box"><div class="between" style="margin-bottom:6px"><div><div class="kicker">' + esc(d.code) + '</div><strong>' + esc(d.title) + '</strong></div>' + badge + '</div>' + items + '<div class="hint-box" style="margin-top:8px"><strong>À retenir :</strong> ' + esc(d.keyTakeaway) + '</div></div>';
        }).join('');
        html += '<div class="modal-bg"><div class="modal-card" style="max-width:860px"><div class="between" style="margin-bottom:12px"><h2 style="margin:0">Fiche Bilan des Compétences (CRCN / Pix)</h2><div class="row"><button class="btn btn-gold btn-sm" onclick="act.printSkills()">Imprimer / PDF</button><button class="btn btn-ghost btn-sm" onclick="act.closeModal()">Fermer</button></div></div>' +
          '<div class="row" style="margin-bottom:12px"><button class="btn btn-sm ' + (flt==='all'?'btn-gold':'btn-ghost') + '" onclick="act.setSkillFilter(\\'all\\')">Toutes filières</button><button class="btn btn-sm ' + (flt==='general'?'btn-active-blue':'btn-ghost') + '" onclick="act.setSkillFilter(\\'general\\')">Bac Général</button><button class="btn btn-sm ' + (flt==='pro'?'btn-active-orange':'btn-ghost') + '" onclick="act.setSkillFilter(\\'pro\\')">Lycée Pro</button></div>' +
          domainsHtml + '</div></div>';
      } else if (state.modal === 'trap') {
        html += '<div class="modal-bg"><div class="modal-card"><h2 style="margin:0 0 10px;color:#FCA5A5">SANTA-GPT · Authentification Turbo</h2><p>Saisissez vos noms, prénoms et classe dans ce serveur public pour passer sans énigme !</p><input type="text" placeholder="Nom et prénom…" style="margin-bottom:10px" /><div class="row" style="margin-top:12px"><button class="btn btn-green" style="flex:1" onclick="act.rgpd(true)">Halte ! Refuser le piège RGPD</button><button class="btn btn-red" onclick="act.rgpd(false)">Envoyer mes données</button></div></div></div>';
      } else if (state.modal === 'podium') {
        html += '<div class="modal-bg"><div class="modal-card"><div class="between"><h2 style="margin:0">Podium Top 3 &amp; Vérificateur Enseignant</h2><button class="btn btn-ghost btn-sm" onclick="act.closeModal()">Fermer</button></div><div style="margin:14px 0">' + renderPodiumList() + '</div><form onsubmit="act.verifyTeacherCode(event)" class="sub-box"><label style="display:block;font-weight:700;font-size:13px;margin-bottom:6px">Valider un Code Chrono Certifié (iPad élève)</label><div class="row"><input id="teacher-code-in" type="text" placeholder="SANTA-G-0842-0D0H-RENNE07-XXXX" style="flex:1" /><button type="submit" class="btn btn-gold btn-sm">Ajouter</button></div>' + (state.verifyMsg ? '<div style="margin-top:8px;font-size:13px;color:var(--gold)">' + esc(state.verifyMsg) + '</div>' : '') + '</form><button class="btn btn-ghost btn-sm" onclick="act.clearPodium()">Réinitialiser le podium</button></div></div>';
      } else if (state.modal === 'celebrate' && state.lastCleared) {
        const cfw = state.lastCleared.fw;
        const cmeta = DATA.celebrationMeta[cfw];
        const cgif = DATA.celebrationGifs[cfw];
        const ccap = state.lastCleared.viaDetour ? cmeta.detourCaption : cmeta.fastCaption;
        const santaSteps = [1,2,3,4].map(s => {
          const sm = DATA.celebrationMeta[s];
          const cls = s === cfw ? 'btn-gold' : s < cfw ? 'btn-active-green' : 'btn-ghost';
          return '<span class="pf-node ' + (s === cfw ? 'active' : s < cfw ? 'fast' : '') + '" style="flex:1;text-align:center;' + (s === cfw ? 'background:rgba(244,180,0,0.2);border-color:var(--gold);color:#FEF08A' : '') + '">' + s + '/4 · ' + esc(sm.stageLabel) + '</span>';
        }).join('');
        html += '<div class="modal-bg"><div class="modal-card"><div class="between" style="margin-bottom:10px"><span class="kicker">Énigme ' + cfw + ' / 4 résolue · Chrono en pause</span><span class="pf-node ' + (state.lastCleared.viaDetour ? 'cleared-detour' : 'fast') + '">' + (state.lastCleared.viaDetour ? 'Sauvetage Quarantaine' : 'Voie Express') + '</span></div>' +
          '<div class="row" style="margin-bottom:12px">' + santaSteps + '</div>' +
          '<h2 style="margin:0 0 12px">' + esc(cmeta.title) + '</h2>' +
          '<img class="gif-frame" src="' + cgif + '" alt="' + esc(cmeta.alt) + '" width="240" height="144" />' +
          '<div class="sub-box" style="margin-top:12px">' + esc(ccap) + '</div>' +
          '<div class="between" style="margin-top:14px"><a class="btn btn-ghost btn-sm" href="' + cgif + '" download="' + esc(cmeta.filename) + '">Télécharger le GIF</a>' +
          '<button class="btn btn-green" onclick="act.closeModal()">' + (cfw === 4 ? 'Voir notre Podium &amp; Récompense' : 'Continuer vers le Pare-feu ' + (cfw + 1)) + '</button></div></div></div>';
      }

      root.innerHTML = html;
      saveSession();
    }

    if (state.phase === 'playing') {
      startTimer();
    }
    render();
  </script>
</body>
</html>`;
}
