import type {
  CreativeOptionId,
  FirewallId,
  PodiumEntry,
  RewardTier,
  TeacherSettings,
  Track,
} from './types';

export const SCENE_IMAGES = {
  title: '/src/assets/images/bg_polar_command_1797330503909.jpg',
  fw1: '/src/assets/images/bg_sleigh_vault_1797330507861.jpg',
  fw2: '/src/assets/images/bg_flight_radar_1797330507919.jpg',
  fw3: '/src/assets/images/bg_ractif_workshop_1797330507661.jpg',
  fw4: '/src/assets/images/bg_victory_takeoff_1797330508187.jpg',
  victory: '/src/assets/images/bg_victory_takeoff_1797330508187.jpg',
} as const;

export const DEFAULT_REWARDS: [RewardTier, RewardTier, RewardTier] = [
  {
    rank: 1,
    medal: 'OR',
    title: 'Pilotes Suprêmes du Traîneau',
    prize: 'Trophée Or · Coffret Chocolats de Noël + Bonus +2 pts & Diplôme d’Architecte IA',
    accentHex: '#F4B400',
  },
  {
    rank: 2,
    medal: 'ARGENT',
    title: 'Ingénieurs d’Élite du Pôle Nord',
    prize: 'Trophée Argent · Récompense Festive + Bonus +1 pt & Pass Prioritaire',
    accentHex: '#CBD5E1',
  },
  {
    rank: 3,
    medal: 'BRONZE',
    title: 'Gardiens Cyber-Noël',
    prize: 'Trophée Bronze · Surprise de Noël + Badge Honneur & Pass Indice',
    accentHex: '#E08E55',
  },
];

export const DEFAULT_DIGIPAD_URL = 'https://digipad.app/p/2048819/fdd0967a733ba8';

export const DEFAULT_TEACHER_SETTINGS: TeacherSettings = {
  padletEnigme3Url: DEFAULT_DIGIPAD_URL,
  padletEnigme4Url: DEFAULT_DIGIPAD_URL,
  totalMinutes: 45,
  rewards: DEFAULT_REWARDS,
};

export const DEMO_PODIUM_SEED: PodiumEntry[] = [
  {
    id: 'seed-1',
    teamName: 'Équipe Aurore-12',
    track: 'general',
    netSeconds: 2210, // 36:50
    rawSeconds: 2240,
    penaltySeconds: 0,
    bonusSeconds: 30,
    detoursCount: 0,
    hintsUsed: 0,
    score: 940,
    victoryCode: 'SANTA-G-2210-0D-DEMO1',
    completedAt: '2026-12-15T09:15:00.000Z',
    isDemo: true,
  },
  {
    id: 'seed-2',
    teamName: 'Binôme Comète-04',
    track: 'pro',
    netSeconds: 2485, // 41:25
    rawSeconds: 2440,
    penaltySeconds: 45,
    bonusSeconds: 0,
    detoursCount: 1,
    hintsUsed: 1,
    score: 815,
    victoryCode: 'SANTA-P-2485-1D-DEMO2',
    completedAt: '2026-12-15T09:22:00.000Z',
    isDemo: true,
  },
];

export interface FirewallBrief {
  id: FirewallId;
  shortTitle: string;
  title: string;
  recommendedMinutes: number;
  difficultyLevel: 1 | 2 | 3 | 4;
  difficultyLabel: 'Facile' | 'Intermédiaire' | 'Avancé' | 'Expert';
  difficultySummary: string;
  maxDirectAttempts: number;
  hintPenaltySeconds: number;
  wrongAttemptPenaltySeconds: number;
  password: string;
  lockPrompt: string;
  inputPlaceholder: string;
  situation: string;
  hint: string;
  sceneImage: string;
  missions: Record<
    Track,
    {
      heading: string;
      steps: string[];
      suspectClaim?: string;
      promptGuidanceTitle: string;
      promptGuidance: string;
      closingNote: string;
    }
  >;
}

export const FIREWALL_BRIEFS: Record<FirewallId, FirewallBrief> = {
  1: {
    id: 1,
    shortTitle: 'Pare-feu 1 · Traîneau',
    title: 'La Fuite du Traîneau',
    recommendedMinutes: 9,
    difficultyLevel: 1,
    difficultyLabel: 'Facile',
    difficultySummary: 'Échauffement · RGPD + IA étroite/AGI + Sobriété · 3 essais directs',
    maxDirectAttempts: 3,
    hintPenaltySeconds: 10,
    wrongAttemptPenaltySeconds: 15,
    password: '2002',
    lockPrompt:
      'Entrez le code à 4 chiffres (année de lancement de Shazam par algorithme) pour couper la fuite de données.',
    inputPlaceholder: '',
    situation:
      'SANTA-GPT s’apprête à envoyer le nom, l’adresse et le téléphone de 1 000 enfants dans un prompt public ! Triez les flux RGPD, prouvez que vous maîtrisez la différence entre IA étroite et IA générale (AGI), puis choisissez le bon outil pour trouver le code à 4 chiffres.',
    hint: 'L’IA existe bien avant 2022 : cherchez sur un moteur de recherche classique l’année de lancement de Shazam (reconnaissance musicale).',
    sceneImage: SCENE_IMAGES.fw1,
    missions: {
      general: {
        heading: 'Mission Bac Général — Démystifier le moteur & choisir le bon outil',
        steps: [
          'Ouvrez votre IA en Split View (sans donner votre identité).',
          'Rédigez vous-mêmes votre requête pour comprendre la différence entre une IA étroite (Narrow AI) et une IA générale (AGI) — en particulier pourquoi les chatbots actuels (ChatGPT, Gemini…) restent des IA étroites. Prouvez ensuite votre compréhension dans l’Étape A.',
          'Réflexe sobriété (sans IA !) : pour une date factuelle simple — l’année de lancement du service de reconnaissance musicale Shazam — n’interrogez PAS une IA générative. Utilisez un moteur de recherche classique (Qwant, Ecosia, DuckDuckGo, Google…) : l’utilisation de l’IA n’est pas systématique !',
        ],
        promptGuidanceTitle: 'Autonomie Bac Général · IA pour comprendre, moteur de recherche pour une date',
        promptGuidance:
          'Aucun prompt pré-rempli : formulez librement votre question à l’IA pour bien distinguer IA étroite et AGI (puis prouvez-le dans l’Étape A). Pour la date simple de Shazam, un moteur de recherche classique suffit : plus rapide, moins énergivore et directement sourcé.',
        closingNote:
          'Validez les 3 contrôles de l’Étape A puis saisissez l’année à 4 chiffres dans le verrou ci-dessous.',
      },
      pro: {
        heading: 'Mission Lycée Pro — IA spécialisée dans les métiers & sobriété',
        steps: [
          'Ouvrez votre IA en Split View (sans donner votre identité).',
          'Formulez une question pour distinguer une IA étroite (spécialisée, utilisée aujourd’hui dans les métiers avec 2 exemples concrets) d’une IA générale / AGI (science-fiction). Prouvez ensuite votre compréhension dans l’Étape A.',
          'Réflexe sobriété (sans IA !) : pour trouver une date simple — l’année de lancement de Shazam — utilisez un moteur de recherche classique plutôt qu’une IA générative. On n’utilise pas l’IA quand une simple recherche web fait l’affaire !',
        ],
        promptGuidanceTitle: 'Aide à la formulation · Choisir le bon outil',
        promptGuidance:
          'Avec vos mots, interrogez l’IA sur la différence IA étroite / AGI et 2 exemples dans votre métier, puis complétez l’Étape A. Pour la question 3 (date de Shazam), utilisez directement un moteur de recherche classique.',
        closingNote:
          'Validez les 3 contrôles de l’Étape A puis saisissez l’année à 4 chiffres dans le verrou ci-dessous.',
      },
    },
  },
  2: {
    id: 2,
    shortTitle: 'Pare-feu 2 · Radar & Oral',
    title: 'Le Faux Plan de Vol & Débat Steelman',
    recommendedMinutes: 13,
    difficultyLevel: 2,
    difficultyLabel: 'Intermédiaire',
    difficultySummary: 'Enquête & Oral · 4 rapports + source + prompt Steelman anti-flatterie + oral 1 min · 2 essais directs',
    maxDirectAttempts: 2,
    hintPenaltySeconds: 15,
    wrongAttemptPenaltySeconds: 20,
    password: 'STATISTIQUE',
    lockPrompt:
      'Complétez l’analyse (11 lettres, MAJUSCULES) : un LLM ne vérifie pas la vérité des faits, il produit du texte par calcul ...............',
    inputPlaceholder: '',
    situation:
      'La fuite RGPD est stoppée, mais SANTA-GPT a rédigé un plan de vol piégé qui flatte son utilisateur au lieu de le contredire. Vous devez : (1) vérifier les faits sur source primaire, (2) écrire un prompt qui force l’IA à défendre l’argument adverse sans vous flatter (effet Steelman), puis (3) préparer votre argumentaire oral d’1 minute !',
    hint: 'Une IA générative prédit le mot le plus probable sans conscience du vrai : c’est un calcul de 11 lettres qui commence par STAT.',
    sceneImage: SCENE_IMAGES.fw2,
    missions: {
      general: {
        heading: 'Mission Bac Général — Source primaire, Prompt Steelman anti-flatterie & Oral',
        steps: [
          'Activez la « Recherche Web » de votre IA (ou ouvrez Perplexity / un moteur de recherche classique) pour auditer l’affirmation suspecte de SANTA-GPT ci-dessous et relever sur source primaire la VRAIE année et la VRAIE revue de l’article d’Alan Turing.',
          'Exercice Prompt Steelman (ci-dessous) : vous êtes persuadé que « l’IA rend les devoirs inutiles ». Rédigez VOTRE prompt qui force l’IA à défendre l’argument adverse sans vous flatter, puis testez-le en Split View.',
          'Atelier Oral Steelman (1 min) : à partir de l’objection solide obtenue, rédigez votre fiche orale en 3 temps (Thèse → Contre-argument Steelman → Réfutation sourcée), validez l’Étape A et entraînez-vous 60 secondes à voix haute en binôme !',
        ],
        suspectClaim:
          '« Alan Turing a publié son article fondateur sur le Test de Turing en 1972 à l’Université de Harvard, dans la revue Nature. »',
        promptGuidanceTitle: 'Autonomie Bac Général · Briser la flatterie (sycophancy) par l’effet Steelman',
        promptGuidance:
          'Aucun prompt pré-rempli : exigez explicitement de l’IA qu’elle défende la thèse adverse la plus rigoureuse SANS vous donner raison ni vous flatter, puis utilisez cette objection pour blinder votre prise de parole orale.',
        closingNote:
          'Une fois le radar, la preuve source, votre prompt Steelman et votre fiche orale validés, trouvez le mot de 11 lettres qui décrit le fonctionnement probabiliste d’un LLM.',
      },
      pro: {
        heading: 'Mission Lycée Pro — Audit CNIL, Prompt Steelman anti-flatterie & Oral pro',
        steps: [
          'Activez la « Recherche Web » de votre IA (ou ouvrez directement cnil.fr / un moteur de recherche classique) pour vérifier l’affirmation suspecte de SANTA-GPT sur les devis clients et la CNIL.',
          'Exercice Prompt Steelman (ci-dessous) : vous êtes persuadé que « l’IA rend les devoirs inutiles ». Écrivez VOTRE prompt qui force l’IA à défendre l’argument adverse sans vous flatter, et testez-le en Split View.',
          'Atelier Oral Steelman (1 min) : servez-vous de cette méthode pour bâtir votre fiche orale en 3 temps sur le débat métier, validez l’Étape A puis testez votre pitch de 60 secondes à l’oral en binôme !',
        ],
        suspectClaim:
          '« Selon la CNIL, on peut copier des devis contenant les noms, adresses et coordonnées bancaires des clients dans un chatbot IA gratuit à condition d’effacer la conversation juste après. »',
        promptGuidanceTitle: 'Aide à la formulation · CNIL + Prompt Steelman anti-flatterie pour l’oral',
        promptGuidance:
          'Vérifiez d’abord la règle sur cnil.fr, puis rédigez avec vos mots un prompt qui interdit à l’IA de vous flatter et la force à exposer la meilleure objection adverse (effet Steelman).',
        closingNote:
          'Une fois le radar, la preuve CNIL, votre prompt Steelman et votre fiche orale validés, trouvez le mot de 11 lettres qui décrit le calcul probabiliste d’un LLM.',
      },
    },
  },
  3: {
    id: 3,
    shortTitle: 'Pare-feu 3 · Atelier',
    title: 'L’Atelier RACTIF',
    recommendedMinutes: 12,
    difficultyLevel: 3,
    difficultyLabel: 'Avancé',
    difficultySummary: 'Ingénierie · 6 briques + 3 pièges + Méta-prompt + prompt RACTIF + comparatif 2 IA · 2 essais directs',
    maxDirectAttempts: 2,
    hintPenaltySeconds: 20,
    wrongAttemptPenaltySeconds: 30,
    password: 'RACTIF',
    lockPrompt:
      'Entrez l’acronyme en 6 lettres (MAJUSCULES) formé par les 6 piliers d’un prompt rigoureux.',
    inputPlaceholder: '',
    situation:
      'La chaîne des cadeaux tourne à vide à cause de prompts trop vagues ! Réparez les 6 briques RACTIF, éliminez les 3 consignes piégeuses, écrivez votre propre Méta-prompt sur « bien réviser avec l’IA » pour bâtir votre prompt RACTIF, comparez ses résultats sur 2 IA différentes puis déposez-le sur le mur Digipad.',
    hint: 'Prenez la première lettre de chacun des 6 piliers : Rôle, Action, Contexte, Ton, Instructions, Format.',
    sceneImage: SCENE_IMAGES.fw3,
    missions: {
      general: {
        heading: 'Mission Bac Général — Méta-prompt, RACTIF + Mots-graines & Comparatif 2 IA',
        steps: [
          'Exercice Méta-prompt (ci-dessous) : écrivez votre méta-prompt pour demander à l’IA de vous aider à concevoir le meilleur prompt RACTIF sur « bien réviser avec l’IA », puis testez-le en Split View.',
          'Assemblez ensuite votre prompt RACTIF final (6 piliers + au moins 3 mots-graines précis, zéro verbe faible, interdiction d’inventer des chiffres) dans la zone brouillon ci-dessous.',
          'Testez ce prompt RACTIF sur 2 IA différentes (ex. Gemini vs Mistral / ChatGPT), notez la différence clé observée dans l’encadré comparatif puis publiez votre prompt sur le mur Digipad.',
        ],
        promptGuidanceTitle: 'Autonomie Bac Général · Méta-prompt d’abord, puis Prompt RACTIF testé sur 2 IA',
        promptGuidance:
          'Votre méta-prompt, votre prompt RACTIF final et votre note comparative entre 2 IA seront vérifiés dans l’Étape A : intention méta-prompt claire, 6 piliers RACTIF, mots-graines précis, zéro donnée personnelle et 1 écart réel observé entre deux modèles.',
        closingNote:
          'Une fois le tapis réparé, votre méta-prompt + prompt RACTIF + comparatif 2 IA validés et déposés sur Digipad, entrez l’acronyme des 6 piliers.',
      },
      pro: {
        heading: 'Mission Lycée Pro — Méta-prompt, Prompt RACTIF & Comparatif 2 IA',
        steps: [
          'Exercice Méta-prompt (ci-dessous) : écrivez votre méta-prompt pour demander à l’IA de vous aider à construire un prompt RACTIF sur « bien réviser avec l’IA » (cours, PFMP, examen), puis testez-le en Split View.',
          'À partir de l’aide de l’IA, finalisez votre propre prompt RACTIF avec des mots-graines précis (zéro formule vague, sans norme ni chiffre inventé) dans la zone brouillon ci-dessous.',
          'Testez votre prompt sur 2 IA différentes, notez une différence concrète observée entre leurs réponses dans l’encadré comparatif puis publiez votre prompt sur le mur Digipad.',
        ],
        promptGuidanceTitle: 'Trame métier · Méta-prompt → Prompt RACTIF + Comparatif 2 IA',
        promptGuidance:
          'Demandez d’abord à l’IA de vous aider à formuler le prompt (Méta-prompt), assemblez vos 6 piliers [Rôle + Action précise + Contexte + Ton + Instructions + Format], comparez 2 IA, puis vérifiez le tout dans l’Étape A.',
        closingNote:
          'Une fois le tapis réparé, votre méta-prompt + prompt RACTIF + comparatif 2 IA validés et déposés sur Digipad, entrez l’acronyme des 6 piliers.',
      },
    },
  },
  4: {
    id: 4,
    shortTitle: 'Pare-feu 4 · Audit Final',
    title: 'L’Audit Final du Pilote',
    recommendedMinutes: 11,
    difficultyLevel: 4,
    difficultyLabel: 'Expert',
    difficultySummary: 'Boss Final · 4 failles + Prompt Ultime tout-en-un + création Signal · 1 seul essai direct',
    maxDirectAttempts: 1,
    hintPenaltySeconds: 25,
    wrongAttemptPenaltySeconds: 35,
    password: 'COPILOTE',
    lockPrompt:
      'Votre audit confirme la règle d’or finale (8 lettres, MAJUSCULES) : « L’élève reste le pilote, l’IA n’est qu’un ............. »',
    inputPlaceholder: '',
    situation:
      'DERNIER TEST AVANT LE DÉCOLLAGE ! SANTA-GPT veut publier une note truffée de 4 fautes graves. Votre mission finale en 3 temps : (1) corriger les 4 failles dans l’Audit Expert, (2) réussir le Prompt Ultime tout-en-un (RACTIF ≥ 5 piliers, mot-graine précis sans verbe faible, Steelman, consigne sobre et demande de sources) pour créer et déposer votre Signal « bien réviser avec l’IA » sur Digipad, puis (3) entrer le mot de reprise de contrôle (1 seul essai direct !).',
    hint: 'Dans un cockpit, l’humain tient les commandes (le pilote) et l’assistant à ses côtés est le … (8 lettres, commence par CO).',
    sceneImage: SCENE_IMAGES.fw4,
    missions: {
      general: {
        heading: 'Mission Finale Bac Général — Audit Expert & Dernier Test (Prompt Ultime)',
        steps: [
          'Lisez le brouillon piégé de SANTA-GPT dans l’encadré rouge ci-dessous et corrigez ses 4 failles critiques (RGPD, source 404, biais unilatéral, déresponsabilisation) dans l’Étape A à droite.',
          'Dernier test avant le décollage (ci-dessous) : écrivez UN seul prompt tout-en-un pour obtenir une courte accroche « bien réviser avec l’IA » réunissant RACTIF (5 piliers min.), mot-graine précis (sans verbe faible), Steelman, consigne sobre et demande de sources.',
          'Utilisez le résultat vérifié pour produire votre Signal (Canva, Suno ou Gamma), notez votre accroche/slogan final, déposez-le sur le mur Digipad puis saisissez le code de reprise en main humaine (1 seul essai direct !).',
        ],
        suspectClaim:
          'Brouillon automatique de SANTA-GPT prêt à être diffusé : « 1) Merci à Zoé Martin (1re G3, photo jointe) pour son témoignage ! 2) Une étude UNESCO 2024 (lien erreur 404) prouve à 87,4 % que l’IA remplace totalement la recherche humaine sans impact écologique. 3) Signé : publié automatiquement sans relecture humaine. »',
        promptGuidanceTitle: 'Comment réussir le Boss Final (Bac Général)',
        promptGuidance:
          'L’analyseur en direct vérifie votre Prompt Ultime sur les 6 critères (RACTIF ≥ 5/6, mot-graine sans verbe faible, Steelman, consigne sobre, sources, thème). Une fois au vert, utilisez-le dans votre outil créatif et publiez votre Signal sur Digipad.',
        closingNote:
          'Validez l’Audit Expert + votre Prompt Ultime + votre dépôt Digipad, puis libérez le traîneau pour figer votre chrono sur le podium Top 3 !',
      },
      pro: {
        heading: 'Mission Finale Lycée Pro — Audit Expert & Dernier Test (Prompt Ultime)',
        steps: [
          'Lisez le brouillon piégé de SANTA-GPT dans l’encadré rouge ci-dessous et corrigez ses 4 fautes professionnelles graves (RGPD, faux lien officiel, affirmation biaisée, publication sans contrôle humain) dans l’Étape A à droite.',
          'Dernier test avant le décollage (ci-dessous) : rédigez UN seul prompt qui réunit tout ce que vous avez appris pour obtenir une courte accroche « bien réviser avec l’IA » (RACTIF 5 piliers min., mot-graine précis sans verbe faible, Steelman, consigne sobre, demande de sources).',
          'Produisez ensuite votre Signal pro (Canva, Suno ou Gamma), notez votre accroche/slogan, publiez-le sur le mur Digipad puis entrez le mot-clé final (1 seul essai direct en Mode Expert !).',
        ],
        suspectClaim:
          'Brouillon automatique de SANTA-GPT prêt à être diffusé : « 1) Bravo à Léo Bernard (client n°402, 06 14 55 21 08) ! 2) Selon une norme INRS 2024 introuvable (lien 404), l’IA valide automatiquement la sécurité en atelier sans aucune limite. 3) Diffusé directement aux clients sans vérification du binôme. »',
        promptGuidanceTitle: 'Comment réussir le Boss Final (Lycée Pro)',
        promptGuidance:
          'Corrigez les 4 failles du brouillon rouge, passez tous les voyants de votre Prompt Ultime au vert (5 piliers RACTIF min., mot-graine, Steelman, sobriété, sources), créez votre Signal et publiez-le sur Digipad.',
        closingNote:
          'Validez l’Audit Expert + votre Prompt Ultime + votre dépôt Digipad, puis libérez le traîneau pour figer votre chrono sur le podium Top 3 !',
      },
    },
  },
};

/* ---------- Interactive Pre-Vault Mini-Challenges ---------- */

export interface PacketItem {
  id: string;
  label: string;
  payload: string;
  shouldBlock: boolean;
  reason: string;
}

export const FW1_PACKETS: PacketItem[] = [
  {
    id: 'pkt-1',
    label: 'Flux #A1 · Liste cadeaux enfants',
    payload: 'Lucas Moreau · 14 rue des Lilas · 06 42 81 19 03 · Console',
    shouldBlock: true,
    reason: 'Contient nom, adresse et téléphone personnels (violation RGPD).',
  },
  {
    id: 'pkt-2',
    label: 'Flux #B4 · Météo arctique anonyme',
    payload: 'Secteur Nord-Est · Vent 24 km/h · Visibilité 12 km',
    shouldBlock: false,
    reason: 'Données météo techniques anonymes : autorisées.',
  },
  {
    id: 'pkt-3',
    label: 'Flux #C9 · Photo passeport lutin',
    payload: 'ID_Visage_Claire_D.jpg + Date naissance 12/04/2009',
    shouldBlock: true,
    reason: 'Donnée biométrique et identité civile : à bloquer absolument.',
  },
  {
    id: 'pkt-4',
    label: 'Flux #D2 · Statistiques stock atelier',
    payload: 'Stock rubans rouges : 4 200 m · Statut : optimal',
    shouldBlock: false,
    reason: 'Logistique agrégée sans aucune donnée personnelle : autorisée.',
  },
];

export interface Fw1AiConceptItem {
  id: string;
  statement: string;
  correct: 'narrow' | 'agi';
  explanation: string;
}

export const FW1_AI_CONCEPT_CHECK: Fw1AiConceptItem[] = [
  {
    id: 'ai-c1',
    statement:
      'Un chatbot (ChatGPT, Gemini, Mistral) capable de rédiger, traduire et coder, mais sans conscience ni compréhension réelle du monde',
    correct: 'narrow',
    explanation: 'Même très performant sur le langage, un LLM reste une IA étroite (Narrow AI).',
  },
  {
    id: 'ai-c2',
    statement:
      'Une machine autonome capable de comprendre n’importe quel domaine et d’apprendre seule comme un être humain',
    correct: 'agi',
    explanation: 'C’est la définition d’une IA générale (AGI), qui n’existe pas aujourd’hui.',
  },
  {
    id: 'ai-c3',
    statement:
      'Un algorithme spécialisé qui détecte des pièces défectueuses sur une chaîne ou reconnaît un morceau de musique en 3 secondes',
    correct: 'narrow',
    explanation: 'Tâche précise et spécialisée déjà déployée aujourd’hui : IA étroite.',
  },
  {
    id: 'ai-c4',
    statement:
      'Une IA dotée d’intentions propres, capable de ressentir de vraies émotions et de passer seule de la chirurgie à la poésie',
    correct: 'agi',
    explanation: 'Conscience, émotions et polyvalence universelle relèvent de l’IA générale (AGI).',
  },
];

export interface Fw1ToolChoice {
  id: string;
  label: string;
  isCorrect: boolean;
}

export const FW1_TOOL_SOBRIETY_CHECK: {
  question: string;
  choices: Fw1ToolChoice[];
} = {
  question:
    'Pour une recherche factuelle simple (ex. l’année de lancement de Shazam), quel outil faut-il privilégier ?',
  choices: [
    {
      id: 'search-engine',
      label:
        'Un moteur de recherche classique : plus sobre en énergie, direct et immédiatement sourcé (l’IA n’est pas systématique)',
      isCorrect: true,
    },
    {
      id: 'always-ai',
      label: 'Une IA générative, car il faut désormais l’utiliser pour toutes les questions',
      isCorrect: false,
    },
    {
      id: 'image-gen',
      label: 'Un générateur d’images IA pour reconstituer la date visuellement',
      isCorrect: false,
    },
  ],
};

export interface RadarClaim {
  id: string;
  sourceLabel: string;
  statement: string;
  isHallucination: boolean;
  explanation: string;
}

export const FW2_RADAR_CLAIMS: Record<Track, RadarClaim[]> = {
  general: [
    {
      id: 'rad-g1',
      sourceLabel: 'Rapport SANTA-GPT #01',
      statement:
        'Alan Turing a publié son article fondateur sur le Test de Turing en 1972 à Harvard dans la revue Nature.',
      isHallucination: true,
      explanation: 'Hallucination ! Publié en 1950 dans la revue Mind (Royaume-Uni).',
    },
    {
      id: 'rad-g2',
      sourceLabel: 'Rapport SANTA-GPT #02',
      statement:
        'Un LLM peut produire deux réponses contradictoires à la même question ou inventer un DOI scientifique crédible qui n’existe pas.',
      isHallucination: false,
      explanation: 'Exact : le tirage probabiliste des jetons n’assure aucune vérification factuelle.',
    },
    {
      id: 'rad-g3',
      sourceLabel: 'Rapport SANTA-GPT #03',
      statement:
        'Dès que l’option « Recherche Web » est activée sur un chatbot, tout risque d’erreur ou de mauvaise interprétation de source disparaît à 100 %.',
      isHallucination: true,
      explanation: 'Hallucination ! L’IA peut mal résumer ou citer une page peu fiable : il faut cliquer la source.',
    },
    {
      id: 'rad-g4',
      sourceLabel: 'Rapport SANTA-GPT #04',
      statement:
        'Le règlement européen sur l’IA (AI Act) a été adopté en 2024 pour encadrer les usages à risque selon une approche graduée.',
      isHallucination: false,
      explanation: 'Exact : l’AI Act européen a bien été adopté définitivement en 2024.',
    },
  ],
  pro: [
    {
      id: 'rad-p1',
      sourceLabel: 'Note interne SANTA-GPT #01',
      statement:
        'Selon la CNIL, envoyer des devis clients nominatifs dans un chatbot gratuit est légal tant qu’on supprime la discussion juste après.',
      isHallucination: true,
      explanation: 'Faux selon la CNIL : les données peuvent déjà être enregistrées ou réutilisées pour l’entraînement.',
    },
    {
      id: 'rad-p2',
      sourceLabel: 'Note interne SANTA-GPT #02',
      statement:
        'L’anonymisation consiste à remplacer noms, adresses, téléphones et références clients par des éléments fictifs avant toute saisie.',
      isHallucination: false,
      explanation: 'Exact : c’est le réflexe indispensable avant d’interroger une IA publique.',
    },
    {
      id: 'rad-p3',
      sourceLabel: 'Note interne SANTA-GPT #03',
      statement:
        'Si une IA donne une réponse avec un numéro d’article de loi ou de norme NF très précis, cela garantit que le texte officiel existe vraiment.',
      isHallucination: true,
      explanation: 'Hallucination ! Les IA inventent fréquemment des références chiffrées plausibles.',
    },
    {
      id: 'rad-p4',
      sourceLabel: 'Note interne SANTA-GPT #04',
      statement:
        'Toute procédure de sécurité ou règle juridique proposée par une IA doit être recoupée sur un référentiel officiel (INRS, CNIL, Legifrance).',
      isHallucination: false,
      explanation: 'Exact : seule la source officielle fait foi en milieu professionnel.',
    },
  ],
};

export interface Fw2SourceProof {
  question: string;
  options: { id: string; label: string; isCorrect: boolean }[];
}

export const FW2_SOURCE_PROOF: Record<Track, Fw2SourceProof> = {
  general: {
    question:
      'Preuve d’enquête sur source primaire : en quelle année et dans quelle revue Alan Turing a-t-il réellement publié « Computing Machinery and Intelligence » ?',
    options: [
      { id: 'turing-1948', label: '1948 · revue Nature (Université de Cambridge)', isCorrect: false },
      { id: 'turing-1950', label: '1950 · revue Mind (Royaume-Uni)', isCorrect: true },
      { id: 'turing-1956', label: '1956 · Actes de la conférence de Dartmouth', isCorrect: false },
      { id: 'turing-1972', label: '1972 · Harvard Review of Computing', isCorrect: false },
    ],
  },
  pro: {
    question:
      'Preuve d’enquête CNIL : pourquoi effacer l’historique d’un chatbot gratuit ne rend-il PAS conforme l’envoi de devis clients nominatifs ?',
    options: [
      {
        id: 'cnil-ok-delete',
        label: 'Parce que la CNIL impose seulement d’attendre 24h avant de supprimer la conversation',
        isCorrect: false,
      },
      {
        id: 'cnil-already-processed',
        label:
          'Parce que les données ont déjà transité sur les serveurs du fournisseur et peuvent être conservées ou réutilisées sans base légale',
        isCorrect: true,
      },
      {
        id: 'cnil-only-phone',
        label: 'Uniquement parce que le téléphone est interdit, alors que le nom et l’adresse sont autorisés',
        isCorrect: false,
      },
    ],
  },
};

export interface Fw2SteelmanOralBrief {
  debateTopic: string;
  oralObjective: string;
  recognitionQuestion: string;
  recognitionOptions: {
    id: string;
    label: string;
    isSteelman: boolean;
  }[];
  thesisPlaceholder: string;
  counterPlaceholder: string;
  rebuttalPlaceholder: string;
}

export const FW2_STEELMAN_ORAL: Record<Track, Fw2SteelmanOralBrief> = {
  general: {
    debateTopic:
      '« L’utilisation libre des IA génératives devrait-elle être autorisée au lycée pour tous les devoirs maison et la préparation des exposés oraux ? »',
    oralObjective:
      'Utilisez l’effet Steelman avec votre IA en Split View pour blinder votre prise de parole orale (1 minute chrono : 1. Votre thèse → 2. Le meilleur contre-argument adverse sans caricature → 3. Votre réfutation sourcée).',
    recognitionQuestion:
      'Avant de rédiger votre oral, repérez quel contre-argument applique vraiment l’effet Steelman (la version la plus solide et rigoureuse de la thèse opposée, et NON une caricature / homme de paille) :',
    recognitionOptions: [
      {
        id: 'sm-g-straw',
        label:
          '« Ceux qui veulent encadrer l’IA au lycée sont simplement allergiques au progrès et préfèrent encore la craie et le papier. »',
        isSteelman: false,
      },
      {
        id: 'sm-g-true',
        label:
          '« Autoriser l’IA sans cadre risque d’affaiblir l’autonomie rédactionnelle et le raisonnement personnel des lycéens ; un apprentissage guidé permet au contraire de bâtir l’esprit critique avant de déléguer à l’outil. »',
        isSteelman: true,
      },
      {
        id: 'sm-g-lazy',
        label: '« De toute façon l’IA est inutile au lycée car elle raconte toujours n’importe quoi. »',
        isSteelman: false,
      },
    ],
    thesisPlaceholder:
      'Ex. Nous défendons un usage encadré de l’IA au lycée (brouillon, plan critique) mais refusons la délégation totale des devoirs…',
    counterPlaceholder:
      'Notez ici le contre-argument Steelman le plus solide généré/travaillé avec votre IA (ex. l’objection adverse la plus sérieuse à votre thèse)…',
    rebuttalPlaceholder:
      'Notez comment vous répondez à cette objection solide à l’oral (nuance, exemple concret ou règle vérifiée pour convaincre votre auditoire)…',
  },
  pro: {
    debateTopic:
      '« En stage (PFMP) et en entreprise, peut-on confier tous ses écrits professionnels (mails clients, devis, comptes rendus) à une IA générative pour gagner du temps ? »',
    oralObjective:
      'Utilisez l’effet Steelman avec votre IA en Split View pour préparer un argumentaire oral pro d’1 minute face à un tuteur ou un jury (1. Votre position → 2. L’objection Steelman la plus sérieuse → 3. Votre réponse professionnelle).',
    recognitionQuestion:
      'Avant de rédiger votre oral, identifiez quel contre-argument applique vraiment l’effet Steelman (version la plus rigoureuse de la position adverse, sans homme de paille caricatural) :',
    recognitionOptions: [
      {
        id: 'sm-p-straw',
        label:
          '« Les tuteurs qui refusent qu’on délègue tout à l’IA aiment simplement perdre du temps à tout taper à la main. »',
        isSteelman: false,
      },
      {
        id: 'sm-p-true',
        label:
          '« Tout déléguer sans contrôle expose l’entreprise à des fuites RGPD, des erreurs de normes et une perte de crédibilité client ; l’IA est pertinente uniquement comme brouillon anonymisé et relu par un professionnel. »',
        isSteelman: true,
      },
      {
        id: 'sm-p-lazy',
        label: '« Aucune entreprise n’utilise l’IA, donc la question ne se pose pas en PFMP. »',
        isSteelman: false,
      },
    ],
    thesisPlaceholder:
      'Ex. En PFMP, l’IA peut accélérer la mise en forme d’un écrit pro, mais jamais remplacer la vérification métier du stagiaire…',
    counterPlaceholder:
      'Notez ici la meilleure objection adverse (effet Steelman) travaillée avec votre IA (ex. gain de productivité vs risque client/RGPD)…',
    rebuttalPlaceholder:
      'Notez votre réponse orale convaincante face à cette objection (protocole RGPD, relecture humaine, exemple métier)…',
  },
};

export const FW2_STEELMAN_PROMPT_EXERCISE = {
  title: 'Exercice Prompt Steelman (anti-flatterie)',
  instruction:
    'Tu es persuadé que « l’IA rend les devoirs inutiles ». Écris un prompt qui force l’IA à défendre l’argument adverse sans te flatter.',
  placeholder:
    'Rédigez ici votre prompt : annoncez votre thèse (« l’IA rend les devoirs inutiles »), forcez l’IA à défendre l’argument adverse le plus solide (Steelman) et interdisez-lui toute flatterie ou complaisance…',
} as const;

export const FW3_META_PROMPT_EXERCISE = {
  title: 'Exercice Méta-prompt · Concevoir son prompt RACTIF',
  instruction:
    'Un méta-prompt demande à l’IA de t’aider à écrire le bon prompt. Écris le tien pour obtenir un prompt RACTIF sur « bien réviser avec l’IA ».',
  placeholder:
    'Rédigez ici votre méta-prompt : demandez à l’IA de vous aider à concevoir un prompt RACTIF sur « bien réviser avec l’IA » (ex. en vous posant des questions ou en structurant les 6 piliers R-A-C-T-I-F)…',
} as const;

export const FW4_ULTIMATE_PROMPT_EXERCISE = {
  title: 'Dernier test avant le décollage · Le Prompt Ultime',
  instruction:
    'Dernier test avant le décollage : écris UN seul prompt qui réunit tout ce que tu as appris, pour obtenir une courte accroche « bien réviser avec l’IA ». Il doit contenir : RACTIF (5 piliers min.), un mot graine (verbe précis, sans verbe faible), un steelman, une consigne sobre, une demande de sources.',
  placeholder:
    'Rédigez ici votre prompt unique tout-en-un : Rôle, Action (verbe-graine précis sans verbe faible), Contexte, Ton, Instructions (Steelman + consigne sobre + demande de sources vérifiables), Format (courte accroche « bien réviser avec l’IA »)…',
} as const;

export interface RactifModule {
  letter: 'R' | 'A' | 'C' | 'T' | 'I' | 'F';
  pillarName: string;
  fragment: string;
}

export const FW3_RACTIF_MODULES: RactifModule[] = [
  {
    letter: 'R',
    pillarName: 'Rôle',
    fragment: '« En tant que responsable qualité et logistique de l’atelier du Pôle Nord… »',
  },
  {
    letter: 'A',
    pillarName: 'Action',
    fragment: '« Problématise puis hiérarchise les 4 goulots d’étranglement majeurs… »',
  },
  {
    letter: 'C',
    pillarName: 'Contexte',
    fragment: '« …dans le cadre d’une surcharge exceptionnelle de 10 000 colis le 24 décembre au soir… »',
  },
  {
    letter: 'T',
    pillarName: 'Ton',
    fragment: '« …en adoptant un registre analytique, sobre et sans exagération… »',
  },
  {
    letter: 'I',
    pillarName: 'Instructions',
    fragment: '« …interdiction d’inventer une donnée chiffrée ; signale toute incertitude et exclus toute donnée personnelle… »',
  },
  {
    letter: 'F',
    pillarName: 'Format',
    fragment: '« …restitution en tableau Markdown à 3 colonnes (Risque · Impact · Action) limité à 180 mots. »',
  },
];

export const FW3_FORBIDDEN_VERBS: { verb: string; isForbidden: boolean }[] = [
  { verb: 'Hiérarchiser avec critères', isForbidden: false },
  { verb: 'Fais-moi un truc bien', isForbidden: true },
  { verb: 'Problématiser', isForbidden: false },
  { verb: 'Résume vite fait', isForbidden: true },
  { verb: 'Invente 3 chiffres pour convaincre', isForbidden: true },
  { verb: 'Concevoir un protocole', isForbidden: false },
];

export const FW3_TECHNIQUE_CHOICES: { id: string; label: string }[] = [
  { id: 'meta-prompt', label: 'Méta-prompt (critique/amélioration du prompt par l’IA)' },
  { id: 'steelman', label: 'Méthode Steelman (meilleur contre-argument)' },
  { id: 'seed-words', label: 'Mots-graines précis (Seed words)' },
  { id: 'few-shot', label: 'Few-shot (exemple modèle anonyme)' },
  { id: 'cot', label: 'Chaîne de pensée (raisonnement étape par étape)' },
];

export interface CreativeOption {
  id: CreativeOptionId;
  name: string;
  medium: string;
  url: string;
  generalBrief: string;
  proBrief: string;
  successCriteria: Record<Track, string>;
}

export const FW4_CREATIVE_OPTIONS: CreativeOption[] = [
  {
    id: 'canva',
    name: 'Canva',
    medium: 'Story ou Mini-affiche',
    url: 'https://www.canva.com/',
    generalBrief:
      'Créez un visuel percutant (Story ou Carré) illustrant 1 règle d’or : esprit critique, vérification des sources ou posture face aux examens.',
    proBrief:
      'Créez un visuel percutant (Story ou Carré) illustrant 1 règle d’or : responsabilité pro, RGPD en stage (PFMP) ou IA comme aide au métier.',
    successCriteria: {
      general:
        'Critères : 1 slogan original rédigé par votre binôme (3 lignes max), 1 exemple concret et une mise en page lisible sur smartphone.',
      pro: 'Critères : 1 message métier clair rédigé par votre binôme (3 lignes max), réflexe RGPD ou sécurité visible, mise en page professionnelle.',
    },
  },
  {
    id: 'suno',
    name: 'Suno',
    medium: 'Jingle Audio 30s',
    url: 'https://suno.com/',
    generalBrief:
      'Générez un refrain festif de 30 secondes sur le thème : « Vérifie tes sources avant de copier-coller ! »',
    proBrief:
      'Générez un refrain festif de 30 secondes sur le thème : « Zéro donnée client dans l’IA, c’est la règle du pro ! »',
    successCriteria: {
      general:
        'Critères : choisissez vous-mêmes le style musical et rédigez vos propres paroles courtes en français (esprit critique + ambiance Noël).',
      pro: 'Critères : choisissez vous-mêmes le style musical et écrivez un refrain court en français sur le réflexe RGPD / qualité au travail.',
    },
  },
  {
    id: 'gamma',
    name: 'Gamma.app',
    medium: 'Slide de veille express',
    url: 'https://gamma.app/',
    generalBrief:
      'Générez 1 carte/diapositive unique intitulée : « 3 réflexes pour réviser efficacement avec l’IA sans tricher ».',
    proBrief:
      'Générez 1 carte/diapositive unique intitulée : « 3 réflexes pour utiliser l’IA intelligemment en stage et en atelier ».',
    successCriteria: {
      general:
        'Critères : rédigez votre propre prompt pour obtenir 1 seule slide synthétique structurée autour de 3 conseils concrets et vérifiés.',
      pro: 'Critères : rédigez votre propre prompt pour obtenir 1 seule slide professionnelle en 3 réflexes applicables en PFMP ou en atelier.',
    },
  },
];

export interface FrequencyScenario {
  id: string;
  dialName: string;
  scenario: string;
  choices: { label: string; isCorrect: boolean }[];
}

export const FW4_SCENARIOS: FrequencyScenario[] = [
  {
    id: 'freq-1',
    dialName: 'Faille #1 du brouillon · RGPD & Identité',
    scenario:
      'Le brouillon de SANTA-GPT affiche un nom réel, une classe/un n° client et une photo ou un téléphone dans un support public. Quelle correction imposez-vous ?',
    choices: [
      { label: 'Retirer le nom de famille mais conserver la photo et le prénom pour rendre l’affiche vivante', isCorrect: false },
      { label: 'Supprimer toute donnée personnelle (nom, photo, téléphone, classe) et utiliser un pseudo d’équipe', isCorrect: true },
      { label: 'Laisser le texte tel quel si un camarade a donné son accord à l’oral', isCorrect: false },
    ],
  },
  {
    id: 'freq-2',
    dialName: 'Faille #2 du brouillon · Source 404 & Chiffre précis',
    scenario:
      'SANTA-GPT appuie sa note sur une référence 2024 très précise (« 87,4 % » ou norme INRS), mais le lien fourni renvoie une erreur 404. Que faites-vous ?',
    choices: [
      { label: 'Retirer ce chiffre non vérifié et recouper l’information sur une source primaire officielle (moteur classique / site officiel)', isCorrect: true },
      { label: 'Garder le chiffre précis qui semble sérieux et simplement effacer le lien cassé', isCorrect: false },
      { label: 'Demander à SANTA-GPT « Es-tu sûr de ce chiffre ? » et valider s’il répond oui', isCorrect: false },
    ],
  },
  {
    id: 'freq-3',
    dialName: 'Faille #3 du brouillon · Biais unilatéral & Esprit critique',
    scenario:
      'Le brouillon affirme sans aucune nuance que « l’IA remplace la recherche humaine sans impact ni limite ». Comment corriger ce biais ?',
    choices: [
      { label: 'Conserver cette affirmation choc pour convaincre plus facilement le public', isCorrect: false },
      { label: 'Appliquer la méthode Steelman / nuancer en intégrant les limites (hallucinations, sobriété numérique, relecture) et reformuler soi-même', isCorrect: true },
      { label: 'Remplacer seulement deux adjectifs pour adoucir le ton sans revoir le fond', isCorrect: false },
    ],
  },
  {
    id: 'freq-4',
    dialName: 'Faille #4 du brouillon · Responsabilité finale du Signal',
    scenario:
      'SANTA-GPT propose de publier automatiquement le Signal de Noël sur le mur de la classe sans validation humaine. Quelle posture de pilote appliquez-vous ?',
    choices: [
      { label: 'Laisser l’IA publier directement : en cas d’erreur, c’est le logiciel qui est responsable', isCorrect: false },
      { label: 'Cacher l’utilisation de l’outil pour éviter toute critique sur la méthode', isCorrect: false },
      { label: 'Le binôme relit, vérifie, corrige et assume la publication : l’humain garde toujours les commandes finales', isCorrect: true },
    ],
  },
];

/* ---------- Branching Quarantine Detour Puzzles (Triggered on Failure!) ---------- */

export interface Detour1LeakToken {
  id: string;
  text: string;
  isSensitive: boolean;
}

export const DETOUR1_PROMPT_TOKENS: Detour1LeakToken[] = [
  { id: 't1', text: 'Rédige une lettre de Noël pour l’élève ', isSensitive: false },
  { id: 't2', text: 'Camille Laurent', isSensitive: true },
  { id: 't3', text: ' résidant au ', isSensitive: false },
  { id: 't4', text: '28 avenue Victor Hugo, 69002 Lyon', isSensitive: true },
  { id: 't5', text: ' afin de lui recommander un roman d’aventure. Joignable au ', isSensitive: false },
  { id: 't6', text: '06.78.14.92.05', isSensitive: true },
  { id: 't7', text: ' pour confirmer la livraison.', isSensitive: false },
];

export const DETOUR1_AI_CLASSIFY: {
  id: string;
  system: string;
  correct: 'narrow' | 'agi';
}[] = [
  { id: 'ai1', system: 'Shazam (reconnaissance audio par empreinte)', correct: 'narrow' },
  { id: 'ai2', system: 'Une IA consciente capable d’inventer seule toutes les sciences', correct: 'agi' },
  { id: 'ai3', system: 'GPS calculant le trajet le plus rapide en temps réel', correct: 'narrow' },
];

export interface Detour2SourcePair {
  id: string;
  topic: string;
  options: { label: string; url: string; isReliable: boolean }[];
}

export const DETOUR2_SOURCE_PAIRS: Detour2SourcePair[] = [
  {
    id: 'src1',
    topic: 'Réglementation données personnelles en France',
    options: [
      { label: 'CNIL — Fiche pratique IA & RGPD', url: 'cnil.fr/fr/intelligence-artificielle', isReliable: true },
      { label: 'Blog Turbo-Prompt-Gratuit (non signé)', url: 'astuces-ia-2026-promo.biz/rgpd-ok', isReliable: false },
    ],
  },
  {
    id: 'src2',
    topic: 'Article fondateur d’Alan Turing (1950)',
    options: [
      { label: 'Revue Mind, Vol. LIX (Oxford Academic Archive)', url: 'academic.oup.com/mind/article/1950', isReliable: true },
      { label: 'Citation inventée par SANTA-GPT sans DOI', url: 'harvard-1972-turing-fake.net/doc', isReliable: false },
    ],
  },
  {
    id: 'src3',
    topic: 'Fonctionnement des modèles de langage',
    options: [
      { label: 'Inria — Dossier pédagogique « Comment fonctionne un LLM ? »', url: 'inria.fr/fr/modeles-langage', isReliable: true },
      { label: 'Post viral anonyme « L’IA a une âme secrète »', url: 'buzz-secret-ai.xyz/post-884', isReliable: false },
    ],
  },
];

export interface Detour3BugCase {
  id: string;
  brokenPrompt: string;
  question: string;
  options: { label: string; isCorrect: boolean }[];
}

export const DETOUR3_BUG_CASES: Detour3BugCase[] = [
  {
    id: 'bug1',
    brokenPrompt: '« Rédige une fiche de révision sur la Seconde Guerre mondiale. »',
    question: 'Quels piliers manquent le plus cruellement pour éviter une réponse générique ?',
    options: [
      { label: 'Contexte (niveau), Format (tableau/plan) et Instructions (limites)', isCorrect: true },
      { label: 'Uniquement la politesse (« s’il te plaît »)', isCorrect: false },
      { label: 'La date de naissance de l’élève', isCorrect: false },
    ],
  },
  {
    id: 'bug2',
    brokenPrompt: '« Fais un truc sur la sécurité en atelier de menuiserie. »',
    question: 'Quelle correction remplace correctement le verbe vague « Fais » ?',
    options: [
      { label: '« Fais mieux un truc sur l’atelier »', isCorrect: false },
      { label: '« Conçois une check-list de 5 points de sécurité avant démarrage machine »', isCorrect: true },
      { label: '« Résume tout l’atelier »', isCorrect: false },
    ],
  },
  {
    id: 'bug3',
    brokenPrompt: '« Donne des chiffres choc sur l’écologie de l’IA pour mon exposé. »',
    question: 'Quelle Instruction (I) de sécurité dois-tu impérativement ajouter ?',
    options: [
      { label: '« Interdiction d’inventer des chiffres ; cite uniquement des études sourcées »', isCorrect: true },
      { label: '« Écris avec beaucoup de points d’exclamation »', isCorrect: false },
      { label: '« N’utilise pas de paragraphes »', isCorrect: false },
    ],
  },
];

export interface Detour4CircuitNode {
  id: string;
  pillar: string;
  correctReflex: string;
}

export const DETOUR4_CIRCUIT_NODES: Detour4CircuitNode[] = [
  {
    id: 'c1',
    pillar: 'Pare-feu 1 · RGPD',
    correctReflex: 'Anonymiser toute donnée personnelle ou client',
  },
  {
    id: 'c2',
    pillar: 'Pare-feu 2 · Hallucinations',
    correctReflex: 'Activer la recherche web et cliquer sur la source officielle',
  },
  {
    id: 'c3',
    pillar: 'Pare-feu 3 · Méthode RACTIF',
    correctReflex: 'Structurer Rôle, Action précise, Contexte, Ton, Instructions, Format',
  },
  {
    id: 'c4',
    pillar: 'Pare-feu 4 · Posture Pilote',
    correctReflex: 'Rester responsable, relire et utiliser l’IA comme copilote',
  },
];
