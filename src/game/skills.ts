import { FIREWALL_BRIEFS } from './data';
import { countDetours, countHintsUsed, formatTimeMMSS } from './engine';
import type { FirewallId, GameState, Track } from './types';

export type CompetenceStatus = 'validated_fast' | 'consolidated_detour' | 'in_progress' | 'pending';

export interface SkillItem {
  id: string;
  label: string;
  detail: string;
  scope: 'all' | Track | 'detour';
  crcnCode: string;
}

export interface CompetenceDomain {
  id: string;
  firewallId?: FirewallId;
  code: string;
  title: string;
  difficultyLabel: string;
  crcnDomain: string;
  keyTakeaway: string;
  skills: SkillItem[];
}

export const COMPETENCE_DOMAINS: CompetenceDomain[] = [
  {
    id: 'dom-fw1',
    firewallId: 1,
    code: 'Pare-feu 1 · Niveau 1 (Facile)',
    title: 'Culture IA & Protection des Données (RGPD)',
    difficultyLabel: 'Facile',
    crcnDomain: 'CRCN / Pix · Domaine 4 (Sécurité) & Domaine 1 (Information)',
    keyTakeaway:
      'On ne saisit jamais de donnée personnelle dans une IA publique, on sait distinguer IA étroite et IA générale (AGI), et on privilégie un moteur de recherche classique pour une recherche factuelle simple.',
    skills: [
      {
        id: 's1-rgpd-filter',
        label: 'Identifier et bloquer les données personnelles (RGPD)',
        detail:
          'Distinguer une donnée sensible (nom, adresse, téléphone, photo de visage, date de naissance) d’une donnée technique anonyme avant tout envoi.',
        scope: 'all',
        crcnCode: 'Pix 4.2',
      },
      {
        id: 's1-rgpd-trap',
        label: 'Déjouer un piège de collecte abusive',
        detail:
          'Refuser une « authentification rapide » demandant identité ou classe dans un service public tiers.',
        scope: 'all',
        crcnCode: 'Pix 4.2',
      },
      {
        id: 's1-narrow-agi',
        label: 'Prouver la différence entre IA étroite (Narrow AI) et IA générale (AGI)',
        detail:
          'Classer correctement des cas concrets en sachant que même les chatbots actuels (ChatGPT, Gemini, Mistral) restent des IA étroites sans conscience, tandis que l’AGI n’existe pas aujourd’hui.',
        scope: 'all',
        crcnCode: 'Pix 1.3',
      },
      {
        id: 's1-sobriety',
        label: 'Choisir le bon outil (sobriété numérique) : l’IA n’est pas systématique',
        detail:
          'Privilégier un moteur de recherche classique pour une date ou un fait simple (moins énergivore, direct et sourcé) plutôt que d’interroger une IA générative par réflexe.',
        scope: 'all',
        crcnCode: 'Pix 5.2',
      },
      {
        id: 's1-pro-ml',
        label: 'Repérer l’apprentissage machine en contexte professionnel',
        detail:
          'Identifier des usages concrets d’IA étroite en atelier, logistique ou commerce (tri visuel, reconnaissance audio).',
        scope: 'pro',
        crcnCode: 'Pix 1.3',
      },
      {
        id: 's1-detour',
        label: 'Remédiation Quarantaine : anonymiser un prompt et classer des IA',
        detail:
          'Expurger manuellement un prompt de ses informations identifiantes et différencier systèmes réels et systèmes fictifs.',
        scope: 'detour',
        crcnCode: 'Pix 4.2',
      },
    ],
  },
  {
    id: 'dom-fw2',
    firewallId: 2,
    code: 'Pare-feu 2 · Niveau 2 (Intermédiaire)',
    title: 'Esprit Critique & Lutte contre les Hallucinations',
    difficultyLabel: 'Intermédiaire',
    crcnDomain: 'CRCN / Pix · Domaine 1 (Information & Données)',
    keyTakeaway:
      'Une IA générative fonctionne par calcul statistique et peut inventer des faits plausibles : il faut toujours croiser avec une source primaire.',
    skills: [
      {
        id: 's2-stat',
        label: 'Comprendre la nature statistique d’un LLM',
        detail:
          'Savoir qu’une IA prédit la suite de mots la plus probable sans accès garanti à la vérité factuelle.',
        scope: 'all',
        crcnCode: 'Pix 1.1',
      },
      {
        id: 's2-web-check',
        label: 'Activer la Recherche Web et recouper 4 affirmations pièges',
        detail:
          'Détecter les fausses dates, fausses directives ou chiffres inventés en confrontant l’IA à des résultats web vérifiables.',
        scope: 'all',
        crcnCode: 'Pix 1.1',
      },
      {
        id: 's2-gen-source',
        label: 'Vérifier une source primaire académique et appliquer le Steelman',
        detail:
          'Retrouver la date et la revue exactes d’une publication historique sur source primaire sans se fier au résumé d’une IA, puis contre-argumenter avec la méthode Steelman.',
        scope: 'general',
        crcnCode: 'Pix 1.1',
      },
      {
        id: 's2-pro-norm',
        label: 'Contrôler une règle RGPD ou sécurité métier auprès d’organismes officiels',
        detail:
          'Vérifier les recommandations CNIL, INRS ou Legifrance plutôt que de croire une norme ou un numéro d’article inventé par un chatbot.',
        scope: 'pro',
        crcnCode: 'Pix 1.2',
      },
      {
        id: 's2-steelman-oral',
        label: 'Écrire un prompt Steelman anti-flatterie et préparer un argumentaire oral d’1 minute',
        detail:
          'Forcer l’IA à défendre l’argument adverse sans flatterie (« l’IA rend les devoirs inutiles »), distinguer Steelman et homme de paille, puis bâtir un pitch oral en 3 temps.',
        scope: 'all',
        crcnCode: 'Pix 2.4',
      },
      {
        id: 's2-detour',
        label: 'Remédiation Quarantaine : hiérarchiser la fiabilité des sources',
        detail:
          'Choisir une source institutionnelle ou scientifique face à un blog anonyme ou une rumeur virale.',
        scope: 'detour',
        crcnCode: 'Pix 1.1',
      },
    ],
  },
  {
    id: 'dom-fw3',
    firewallId: 3,
    code: 'Pare-feu 3 · Niveau 3 (Avancé)',
    title: 'Ingénierie de Prompt (Méthode RACTIF) & Comparaison',
    difficultyLabel: 'Avancé',
    crcnDomain: 'CRCN / Pix · Domaine 3 (Création) & Domaine 2 (Collaboration)',
    keyTakeaway:
      'Un prompt structuré (Rôle, Action, Contexte, Ton, Instructions, Format) et des verbes précis transforment une réponse vague en résultat fiable.',
    skills: [
      {
        id: 's3-ractif',
        label: 'Rédiger un méta-prompt puis structurer un prompt complet selon les 6 piliers RACTIF',
        detail:
          'Demander d’abord à l’IA de co-construire un prompt RACTIF sur « bien réviser avec l’IA » (méta-prompt), puis assembler Rôle, Action, Contexte, Ton, Instructions et Format.',
        scope: 'all',
        crcnCode: 'Pix 3.1',
      },
      {
        id: 's3-verbs',
        label: 'Éliminer les consignes vagues ou incitant à halluciner + mobiliser une technique avancée',
        detail:
          'Bannir les 3 consignes piégeuses (« Fais-moi un truc bien », « Résume vite fait », « Invente 3 chiffres ») et renforcer son propre prompt avec Méta-prompt, Steelman, Mots-graines ou Few-shot.',
        scope: 'all',
        crcnCode: 'Pix 3.1',
      },
      {
        id: 's3-gen-table',
        label: 'Problématiser un sujet et imposer un format analytique',
        detail:
          'Générer un tableau comparatif argumenté sans chiffres inventés et comparer deux IA en Split View.',
        scope: 'general',
        crcnCode: 'Pix 3.1',
      },
      {
        id: 's3-pro-doc',
        label: 'Produire un écrit professionnel cadré (mail, checklist)',
        detail:
          'Rédiger un modèle pro courtois avec des contraintes précises de longueur, de ton et de structure.',
        scope: 'pro',
        crcnCode: 'Pix 3.1',
      },
      {
        id: 's3-wall',
        label: 'Partager sa production sur un mur collaboratif (Digipad)',
        detail:
          'Publier proprement son prompt dans la bonne colonne de filière avec un pseudo de binôme anonyme.',
        scope: 'all',
        crcnCode: 'Pix 2.2',
      },
      {
        id: 's3-detour',
        label: 'Remédiation Quarantaine : déboguer un prompt défectueux',
        detail:
          'Diagnostiquer quel pilier RACTIF manque lorsqu’une IA invente des chiffres, adopte un mauvais ton ou rend un pavé illisible.',
        scope: 'detour',
        crcnCode: 'Pix 3.1',
      },
    ],
  },
  {
    id: 'dom-fw4',
    firewallId: 4,
    code: 'Pare-feu 4 · Niveau 4 (Expert)',
    title: 'Éthique, Posture « Copilote » & Création Multimédia',
    difficultyLabel: 'Expert',
    crcnDomain: 'CRCN / Pix · Domaine 3 (Création) & Domaine 4 (Citoyenneté)',
    keyTakeaway:
      '« C’est toi le pilote, l’IA est ton copilote » : l’élève décide, vérifie, itère et crée de façon transparente et responsable.',
    skills: [
      {
        id: 's4-dilemmas',
        label: 'Auditer et corriger les 4 failles d’un brouillon IA avant diffusion',
        detail:
          'Bloquer une fuite RGPD, retirer une source 404 inventée, rééquilibrer un biais unilatéral (Steelman) et imposer une relecture humaine responsable.',
        scope: 'all',
        crcnCode: 'Pix 4.3',
      },
      {
        id: 's4-ultimate-prompt',
        label: 'Synthétiser toutes les techniques dans un Prompt Ultime avant décollage',
        detail:
          'Écrire UN seul prompt sur « bien réviser avec l’IA » combinant RACTIF (5 piliers min.), un mot-graine précis sans verbe faible, un Steelman, une consigne sobre et une demande de sources.',
        scope: 'all',
        crcnCode: 'Pix 3.1',
      },
      {
        id: 's4-multimedia',
        label: 'Créer un support multimédia de sensibilisation (Canva, Suno, Gamma)',
        detail:
          'Choisir un média adapté (affiche, jingle audio ou diapositive) et piloter un outil créatif IA en temps limité.',
        scope: 'all',
        crcnCode: 'Pix 3.2',
      },
      {
        id: 's4-gen-critique',
        label: 'Formuler un message d’esprit critique face aux examens',
        detail:
          'Synthétiser en slogans clairs pourquoi la vérification des sources et la réflexion personnelle restent indispensables.',
        scope: 'general',
        crcnCode: 'Pix 2.4',
      },
      {
        id: 's4-pro-ethic',
        label: 'Sensibiliser à la confidentialité et à la sécurité au travail',
        detail:
          'Créer un support concret rappelant l’interdiction d’exposer des données clients ou consignes internes dans une IA publique.',
        scope: 'pro',
        crcnCode: 'Pix 4.2',
      },
      {
        id: 's4-detour',
        label: 'Remédiation Quarantaine : synthétiser les 4 réflexes du pilote IA',
        detail:
          'Relier chaque pilier de la formation (RGPD, Vérification, RACTIF, Copilote) à son réflexe opérationnel.',
        scope: 'detour',
        crcnCode: 'Pix 2.4',
      },
    ],
  },
  {
    id: 'dom-transversal',
    code: 'Transversal · Tout au long de la mission',
    title: 'Compétences Numériques, Méthodologiques & Collaboratives',
    difficultyLabel: 'Continu',
    crcnDomain: 'CRCN / Pix · Domaine 2 (Communication) & Domaine 5 (Environnement)',
    keyTakeaway:
      'Réussir en 45 minutes demande organisation en binôme, aisance en Split View, argumentation orale structurée et capacité à rebondir après une erreur.',
    skills: [
      {
        id: 'st-splitview',
        label: 'Travailler en environnement multitâche (Split View iPad)',
        detail:
          'Naviguer efficacement entre les consignes de l’escape game, l’outil d’IA générative, la recherche web et le mur Digipad.',
        scope: 'all',
        crcnCode: 'Pix 5.2',
      },
      {
        id: 'st-coop',
        label: 'Coopérer en binôme et répartir les rôles',
        detail:
          'Argumenter à deux avant de valider un verrou, surtout lorsque le nombre d’essais directs diminue (3 → 2 → 2 → 1).',
        scope: 'all',
        crcnCode: 'Pix 2.3',
      },
      {
        id: 'st-strategy',
        label: 'Gérer son temps et arbitrer les pénalités (indice vs erreur)',
        detail:
          'Décider stratégiquement quand consulter un indice (+10s à +25s) pour éviter une bascule en Sas de Quarantaine (+45s).',
        scope: 'all',
        crcnCode: 'Pix 5.1',
      },
      {
        id: 'st-resilience',
        label: 'Transformer une erreur en apprentissage (auto-remédiation)',
        detail:
          'Utiliser les énigmes de Quarantaine pour consolider une notion manquante sans abandonner la mission.',
        scope: 'all',
        crcnCode: 'Pix 5.1',
      },
    ],
  },
];

export interface EvaluatedDomain {
  domain: CompetenceDomain;
  status: CompetenceStatus;
  statusLabel: string;
}

export interface CompetenceSummary {
  domains: EvaluatedDomain[];
  clearedFirewalls: number;
  fastFirewalls: number;
  detourFirewalls: number;
  masteryPercent: number;
  totalSkillsCount: number;
}

export function evaluateCompetenceSheet(state?: GameState): CompetenceSummary {
  const totalSkillsCount = COMPETENCE_DOMAINS.reduce((acc, d) => acc + d.skills.length, 0);

  if (!state) {
    return {
      domains: COMPETENCE_DOMAINS.map((domain) => ({
        domain,
        status: 'pending',
        statusLabel: 'Référentiel complet',
      })),
      clearedFirewalls: 0,
      fastFirewalls: 0,
      detourFirewalls: 0,
      masteryPercent: 0,
      totalSkillsCount,
    };
  }

  let clearedFirewalls = 0;
  let fastFirewalls = 0;
  let detourFirewalls = 0;

  const domains: EvaluatedDomain[] = COMPETENCE_DOMAINS.map((domain) => {
    if (!domain.firewallId) {
      const allCleared = ([1, 2, 3, 4] as FirewallId[]).every(
        (id) =>
          state.firewalls[id].status === 'cleared_fast' ||
          state.firewalls[id].status === 'cleared_detour',
      );
      if (allCleared) {
        return {
          domain,
          status: 'validated_fast',
          statusLabel: 'Compétences mobilisées sur toute la mission',
        };
      }
      if (state.phase === 'playing' || state.phase === 'paused') {
        return {
          domain,
          status: 'in_progress',
          statusLabel: 'En cours d’acquisition',
        };
      }
      return {
        domain,
        status: 'pending',
        statusLabel: 'À mobiliser pendant la mission',
      };
    }

    const fw = state.firewalls[domain.firewallId];
    if (fw.status === 'cleared_fast') {
      clearedFirewalls += 1;
      fastFirewalls += 1;
      return {
        domain,
        status: 'validated_fast',
        statusLabel: 'Maîtrisé · Voie Express',
      };
    }
    if (fw.status === 'cleared_detour') {
      clearedFirewalls += 1;
      detourFirewalls += 1;
      return {
        domain,
        status: 'consolidated_detour',
        statusLabel: 'Consolidé · Via Quarantaine',
      };
    }
    if ((fw.status === 'active' || fw.status === 'detour') && state.phase !== 'title') {
      return {
        domain,
        status: 'in_progress',
        statusLabel: fw.status === 'detour' ? 'Remédiation en cours' : 'Pare-feu en cours',
      };
    }
    return {
      domain,
      status: 'pending',
      statusLabel: 'À valider',
    };
  });

  return {
    domains,
    clearedFirewalls,
    fastFirewalls,
    detourFirewalls,
    masteryPercent: Math.round((clearedFirewalls / 4) * 100),
    totalSkillsCount,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates a clean, self-contained, A4 print-ready HTML Competence Summary Sheet
 * ("Fiche Bilan des Compétences") for students and teachers.
 */
export function buildPrintableCompetenceHtml(
  state?: GameState,
  trackFilter: 'all' | Track = 'all',
): string {
  const summary = evaluateCompetenceSheet(state);
  const teamLabel = state?.teamName?.trim() || 'Nom / Pseudo du binôme : ________________________';
  const trackLabel =
    trackFilter === 'general'
      ? 'Bac Général'
      : trackFilter === 'pro'
        ? 'Lycée Pro'
        : state
          ? `Toutes filières (Binôme : ${state.track === 'general' ? 'Bac Général' : 'Lycée Pro'})`
          : 'Toutes filières (Bac Général & Lycée Pro)';

  const statusMeta =
    state && (state.phase === 'victory' || state.phase === 'timeout' || summary.clearedFirewalls > 0)
      ? `<div class="meta-bar">
          <div><strong>Binôme :</strong> ${escapeHtml(teamLabel)}</div>
          <div><strong>Filière :</strong> ${escapeHtml(trackLabel)}</div>
          <div><strong>Pare-feu validés :</strong> ${summary.clearedFirewalls}/4 (${summary.masteryPercent} %)</div>
          <div><strong>Chrono :</strong> ${formatTimeMMSS(state.finalNetSeconds ?? state.elapsedSeconds)} · ${countDetours(state)} détour(s) · ${countHintsUsed(state)} indice(s)</div>
        </div>`
      : `<div class="meta-bar">
          <div><strong>Binôme / Élève :</strong> ____________________________</div>
          <div><strong>Classe &amp; Filière :</strong> ${escapeHtml(trackLabel)}</div>
          <div><strong>Date :</strong> ____ / ____ / ________</div>
        </div>`;

  const domainBlocks = summary.domains
    .map(({ domain, status, statusLabel }) => {
      const visibleSkills = domain.skills.filter(
        (s) => trackFilter === 'all' || s.scope === 'all' || s.scope === 'detour' || s.scope === trackFilter,
      );

      const badgeClass =
        status === 'validated_fast'
          ? 'badge-ok'
          : status === 'consolidated_detour'
            ? 'badge-detour'
            : 'badge-neutral';

      const fwInfo = domain.firewallId ? FIREWALL_BRIEFS[domain.firewallId] : null;
      const diffLine = fwInfo
        ? `${fwInfo.difficultySummary} · Indice +${fwInfo.hintPenaltySeconds}s`
        : 'Mobilisé sur l’ensemble des 4 pare-feu';

      const rows = visibleSkills
        .map((skill) => {
          const scopeTag =
            skill.scope === 'general'
              ? 'Bac Général'
              : skill.scope === 'pro'
                ? 'Lycée Pro'
                : skill.scope === 'detour'
                  ? 'Quarantaine'
                  : 'Tronc commun';
          return `<tr>
            <td class="col-skill">
              <div class="skill-title">${escapeHtml(skill.label)}</div>
              <div class="skill-detail">${escapeHtml(skill.detail)}</div>
            </td>
            <td class="col-tag"><span class="tag tag-${skill.scope}">${scopeTag}</span></td>
            <td class="col-pix">${escapeHtml(skill.crcnCode)}</td>
            <td class="col-eval">
              <span class="chk">&#9744; Acquis</span>
              <span class="chk">&#9744; En cours</span>
            </td>
          </tr>`;
        })
        .join('');

      return `<section class="domain-card">
        <div class="domain-head">
          <div>
            <div class="domain-kicker">${escapeHtml(domain.code)} · ${escapeHtml(domain.crcnDomain)}</div>
            <h2>${escapeHtml(domain.title)}</h2>
            <div class="domain-sub">${escapeHtml(diffLine)}</div>
          </div>
          <span class="badge ${badgeClass}">${escapeHtml(statusLabel)}</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Compétence travaillée</th>
              <th>Parcours</th>
              <th>CRCN / Pix</th>
              <th>Auto-évaluation</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="takeaway"><strong>À retenir :</strong> ${escapeHtml(domain.keyTakeaway)}</div>
      </section>`;
    })
    .join('');

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Fiche Bilan des Compétences — Opération SANTA-GPT</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0; padding: 24px;
      font-family: 'Open Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      color: #0F172A; background: #F8FAFC; line-height: 1.45;
    }
    .sheet {
      max-width: 960px; margin: 0 auto; background: #FFFFFF;
      border: 1px solid #CBD5E1; border-radius: 12px; padding: 28px 32px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
    }
    .header {
      display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between;
      gap: 16px; border-bottom: 3px solid #0B192C; padding-bottom: 14px; margin-bottom: 16px;
    }
    .kicker { font-size: 11px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #D92638; }
    h1 { margin: 4px 0 4px; font-size: 24px; color: #0B192C; }
    .subtitle { margin: 0; font-size: 13px; color: #475569; }
    .print-btn {
      padding: 10px 16px; border-radius: 8px; border: 0; background: #0B192C; color: #fff;
      font-weight: 700; font-size: 13px; cursor: pointer;
    }
    .meta-bar {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;
      background: #F1F5F9; border: 1px solid #CBD5E1; border-radius: 8px; padding: 12px 14px;
      font-size: 13px; margin-bottom: 20px;
    }
    .domain-card {
      border: 1px solid #CBD5E1; border-radius: 10px; margin-bottom: 18px;
      overflow: hidden; page-break-inside: avoid;
    }
    .domain-head {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
      background: #0B192C; color: #FFFFFF; padding: 12px 16px;
    }
    .domain-kicker { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #F4B400; }
    .domain-head h2 { margin: 2px 0 2px; font-size: 16px; }
    .domain-sub { font-size: 11px; color: #CBD5E1; }
    .badge { padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .badge-ok { background: #1E8A5B; color: #fff; }
    .badge-detour { background: #F57C00; color: #fff; }
    .badge-neutral { background: #334155; color: #F8FAFC; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    th {
      text-align: left; background: #F8FAFC; color: #475569; font-size: 11px;
      text-transform: uppercase; letter-spacing: 0.05em; padding: 8px 12px; border-bottom: 1px solid #E2E8F0;
    }
    td { padding: 9px 12px; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
    .skill-title { font-weight: 700; color: #0F172A; }
    .skill-detail { font-size: 11.5px; color: #475569; margin-top: 2px; }
    .col-tag, .col-pix { white-space: nowrap; width: 1%; }
    .col-eval { white-space: nowrap; width: 155px; font-size: 11.5px; }
    .chk { display: inline-block; margin-right: 8px; }
    .tag { display: inline-block; padding: 2px 7px; border-radius: 4px; font-size: 10.5px; font-weight: 700; }
    .tag-all { background: #E2E8F0; color: #1E293B; }
    .tag-general { background: #DBEAFE; color: #1E40AF; }
    .tag-pro { background: #FFEDD5; color: #9A3412; }
    .tag-detour { background: #FEE2E2; color: #991B1B; }
    .takeaway { background: #FEFCE8; border-top: 1px solid #FDE68A; padding: 9px 14px; font-size: 12px; color: #713F12; }
    .footer-note {
      margin-top: 18px; padding-top: 12px; border-top: 1px solid #CBD5E1;
      font-size: 11.5px; color: #475569; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { box-shadow: none; border: 0; padding: 0; max-width: none; }
      .print-btn { display: none; }
    }
  </style>
</head>
<body>
  <article class="sheet">
    <header class="header">
      <div>
        <div class="kicker">Opération SANTA-GPT · Escape Game Cyber-Noël</div>
        <h1>Fiche Bilan des Compétences IA &amp; Numériques</h1>
        <p class="subtitle">Référentiel complet des savoirs, réflexes et compétences nécessaires pour franchir les 4 pare-feu (aligné CRCN / Pix)</p>
      </div>
      <button class="print-btn" onclick="window.print()">Imprimer / Enregistrer en PDF</button>
    </header>
    ${statusMeta}
    ${domainBlocks}
    <footer class="footer-note">
      <span>Devise finale : « C’est toi le pilote, l’IA est ton copilote. »</span>
      <span>Opération SANTA-GPT · Séances 1 à 4 (RGPD, Sources, RACTIF, Création responsable)</span>
    </footer>
  </article>
</body>
</html>`;
}
