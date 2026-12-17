import type { FirewallId } from './types';

export interface UsableToolCategory {
  id: string;
  category: string;
  badge: string;
  accentHex: string;
  whenToUse: string;
  tools: {
    name: string;
    role: string;
    url?: string;
  }[];
}

export interface PromptTechnique {
  id: string;
  name: string;
  subtitle: string;
  sessionRef: string;
  recommendedFirewalls: FirewallId[];
  whenToUse: string;
  principle: string;
  watchOut: string;
}

export const USABLE_TOOL_CATEGORIES: UsableToolCategory[] = [
  {
    id: 'cat-llm',
    category: 'IA génératives généralistes (Split View)',
    badge: 'Comprendre · Rédiger · Itérer',
    accentHex: '#1E88E5',
    whenToUse:
      'Pour clarifier une notion complexe, tester un prompt RACTIF, simuler un jeu de rôle ou comparer deux réponses côte à côte (zéro donnée personnelle !).',
    tools: [
      { name: 'Gemini', role: 'Analyse, synthèse structurée et recherche web', url: 'https://gemini.google.com/' },
      { name: 'Mistral (Le Chat)', role: 'IA européenne rapide pour comparer les formulations', url: 'https://chat.mistral.ai/' },
      { name: 'ChatGPT', role: 'Itération de prompts et reformulation critique', url: 'https://chatgpt.com/' },
      { name: 'Microsoft Copilot', role: 'Assistant conversationnel avec recherche web intégrée', url: 'https://copilot.microsoft.com/' },
    ],
  },
  {
    id: 'cat-search',
    category: 'Moteurs de recherche classiques (Sobriété · Sans IA)',
    badge: 'Réflexe prioritaire · Fait simple',
    accentHex: '#1E8A5B',
    whenToUse:
      'Dès qu’il s’agit d’une date simple (ex. Shazam), d’une orthographe, d’un chiffre officiel ou d’accéder directement à un site institutionnel (CNIL, INRS, Legifrance).',
    tools: [
      { name: 'Qwant', role: 'Moteur de recherche respectueux de la vie privée', url: 'https://www.qwant.com/' },
      { name: 'Ecosia', role: 'Recherche web classique sobre et engagée', url: 'https://www.ecosia.org/' },
      { name: 'DuckDuckGo', role: 'Recherche directe sans pistage publicitaire', url: 'https://duckduckgo.com/' },
      { name: 'Google Search', role: 'Accès rapide aux sources primaires officielles', url: 'https://www.google.com/' },
    ],
  },
  {
    id: 'cat-factcheck',
    category: 'Fact-checking & Recherche Web augmentée',
    badge: 'Vérifier · Sourcer',
    accentHex: '#F4B400',
    whenToUse:
      'Obligatoire au Pare-feu 2 (et dès qu’une IA cite une date, une loi ou un chiffre) : exigez des liens cliquables et ouvrez réellement la source primaire.',
    tools: [
      { name: 'Perplexity', role: 'Moteur de réponse sourcé avec liens directs vers les articles', url: 'https://www.perplexity.ai/' },
      { name: 'Bouton « Recherche Web »', role: 'Option à activer dans votre IA pour recouper en direct' },
      { name: 'CNIL / INRS / Legifrance', role: 'Références officielles pour le RGPD et les normes métiers', url: 'https://www.cnil.fr/' },
    ],
  },
  {
    id: 'cat-creative',
    category: 'Outils créatifs & Mur de partage (PF3 & PF4)',
    badge: 'Produire · Partager',
    accentHex: '#F57C00',
    whenToUse:
      'Pour publier votre prompt RACTIF (PF3) puis diffuser votre création originale « Signal de Noël » (affiche, chanson ou diaporama) au Pare-feu 4.',
    tools: [
      { name: 'Canva', role: 'Affiche ou visuel de sensibilisation (PF4)', url: 'https://www.canva.com/' },
      { name: 'Suno', role: 'Jingle ou chanson originale sur l’IA responsable (PF4)', url: 'https://suno.com/' },
      { name: 'Gamma.app', role: 'Mini-diaporama pédagogique en 3 diapositives (PF4)', url: 'https://gamma.app/' },
      { name: 'Digipad', role: 'Mur collaboratif intégré directement dans les PF3 et PF4' },
    ],
  },
];

export const PROMPT_TECHNIQUES: PromptTechnique[] = [
  {
    id: 'tech-meta-prompt',
    name: 'Méta-prompt (Meta-prompting)',
    subtitle: 'Faire de l’IA votre coach de formulation',
    sessionRef: 'Séances précédentes',
    recommendedFirewalls: [3, 4],
    whenToUse:
      'Quand votre idée est encore floue ou que vous voulez améliorer votre propre brouillon de prompt avant de le lancer.',
    principle:
      'Au lieu de demander tout de suite la réponse finale, demandez à l’IA d’analyser votre besoin, de vous poser 3 questions de clarification ou de critiquer les manques de votre prompt pour vous aider à le renforcer vous-mêmes.',
    watchOut:
      'Restez auteur : relisez, adaptez et retravaillez toujours le prompt proposé selon votre propre objectif.',
  },
  {
    id: 'tech-steelman',
    name: 'Méthode Steelman (« Homme d’acier »)',
    subtitle: 'Tester la solidité d’une thèse par le meilleur contre-argument',
    sessionRef: 'Séances précédentes',
    recommendedFirewalls: [2, 3],
    whenToUse:
      'Pour éviter le biais de confirmation, nuancer une problématique (Bac Général) ou anticiper les objections d’un client / jury (Lycée Pro).',
    principle:
      'Demandez à l’IA de construire le contre-argument le plus fort, rigoureux et loyal possible contre votre propre point de vue (à l’inverse de la caricature / « homme de paille »), afin d’identifier les failles de votre raisonnement.',
    watchOut:
      'Ne confondez pas nuance et vérité absolue : vérifiez toujours les faits sur lesquels s’appuie le contre-argument.',
  },
  {
    id: 'tech-seed-words',
    name: 'Les mots-graines (Seed words)',
    subtitle: 'Semer des concepts précis plutôt que des verbes vagues',
    sessionRef: 'Séances précédentes',
    recommendedFirewalls: [1, 3, 4],
    whenToUse:
      'Dès que l’IA produit une réponse générique, scolaire ou trop superficielle.',
    principle:
      'Injectez 3 à 5 mots-clés techniques, notions disciplinaires ou verbes opératoires forts (« problématiser », « hiérarchiser », « anonymisation RGPD », « biais statistique ») qui orientent le calcul probabiliste du modèle vers la bonne précision.',
    watchOut:
      'Bannissez les formulations molles comme « fais-moi un truc » ou « résume » sans critère.',
  },
  {
    id: 'tech-ractif',
    name: 'Méthode RACTIF',
    subtitle: 'La charpente complète en 6 piliers',
    sessionRef: 'Séance Prompting',
    recommendedFirewalls: [3, 4],
    whenToUse:
      'Pour toute tâche complexe nécessitant un cadrage clair (synthèse, tableau comparatif, check-list métier, jeu de rôle).',
    principle:
      'Structurez vos propres consignes autour des 6 piliers : Rôle · Action · Contexte · Ton · Instructions (dont la règle anti-hallucination) · Format de sortie.',
    watchOut:
      'Un seul pilier oublié (souvent les Instructions ou le Format) suffit à produire une réponse hors sujet.',
  },
  {
    id: 'tech-cot',
    name: 'Chaîne de pensée (Chain-of-Thought)',
    subtitle: 'Exiger le raisonnement étape par étape',
    sessionRef: 'Séances précédentes',
    recommendedFirewalls: [1, 2],
    whenToUse:
      'Pour comprendre une distinction conceptuelle (IA étroite vs AGI) ou vérifier une démarche logique / réglementaire.',
    principle:
      'Demandez à l’IA d’expliquer ses étapes de raisonnement ou ses critères de classement avant de donner sa conclusion, ce qui rend les erreurs de logique immédiatement visibles.',
    watchOut:
      'Un raisonnement bien écrit peut quand même partir d’une donnée inventée : recoupez les faits.',
  },
  {
    id: 'tech-few-shot',
    name: 'Few-shot (Exemples modèles)',
    subtitle: 'Montrer le niveau ou le format attendu',
    sessionRef: 'Séances précédentes',
    recommendedFirewalls: [3, 4],
    whenToUse:
      'Lorsque vous voulez un style précis (fiche métier, slogan, tableau structuré) sans écrire 10 lignes d’explications.',
    principle:
      'Fournissez dans votre requête 1 ou 2 courts exemples anonymes illustrant le ton, la longueur ou la structure attendue avant de soumettre votre demande.',
    watchOut:
      'N’utilisez jamais de vrais documents contenant des noms, adresses ou données clients dans vos exemples (RGPD).',
  },
  {
    id: 'tech-multi-ia',
    name: 'Comparaison multi-IA & Itération',
    subtitle: 'Ne jamais s’arrêter au premier jet',
    sessionRef: 'Séances précédentes',
    recommendedFirewalls: [2, 3, 4],
    whenToUse:
      'Pour évaluer la fiabilité d’une réponse ou améliorer progressivement un texte/visuel.',
    principle:
      'Testez votre prompt sur deux IA différentes (ex. Gemini et Mistral), repérez les écarts ou omissions, puis relancez avec des corrections précises jusqu’à obtenir une base fiable que vous reformulez.',
    watchOut:
      'Deux IA peuvent partager le même biais : la comparaison complète la vérification des sources mais ne la remplace pas.',
  },
  {
    id: 'tech-sobriety',
    name: 'Sobriété numérique & Choix du bon outil',
    subtitle: 'L’IA n’est pas systématique',
    sessionRef: 'Séance 1 · Culture IA',
    recommendedFirewalls: [1, 2, 3, 4],
    whenToUse:
      'Avant même d’ouvrir un chatbot : posez-vous toujours la question « Ai-je vraiment besoin d’une IA pour ça ? »',
    principle:
      'Pour une date simple, une définition factuelle ou un document officiel, utilisez un moteur de recherche classique (plus rapide, moins énergivore et directement sourcé). Réservez l’IA aux tâches d’analyse, de structuration ou de création.',
    watchOut:
      'Une requête IA consomme nettement plus de ressources qu’une recherche classique et expose inutilement aux hallucinations sur un fait simple.',
  },
];

export function filterTechniquesByFirewall(
  firewallId: FirewallId | 'all',
): PromptTechnique[] {
  if (firewallId === 'all') return PROMPT_TECHNIQUES;
  return PROMPT_TECHNIQUES.filter((t) => t.recommendedFirewalls.includes(firewallId));
}
