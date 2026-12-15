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
  totalMinutes: 38,
  rewards: DEFAULT_REWARDS,
};

export const DEMO_PODIUM_SEED: PodiumEntry[] = [
  {
    id: 'seed-1',
    teamName: 'Équipe Aurore-12',
    track: 'general',
    netSeconds: 1345, // 22:25
    rawSeconds: 1375,
    penaltySeconds: 0,
    bonusSeconds: 30,
    detoursCount: 0,
    hintsUsed: 0,
    score: 940,
    victoryCode: 'SANTA-G-1345-0D-DEMO1',
    completedAt: '2026-12-15T09:15:00.000Z',
    isDemo: true,
  },
  {
    id: 'seed-2',
    teamName: 'Binôme Comète-04',
    track: 'pro',
    netSeconds: 1620, // 27:00
    rawSeconds: 1575,
    penaltySeconds: 45,
    bonusSeconds: 0,
    detoursCount: 1,
    hintsUsed: 1,
    score: 815,
    victoryCode: 'SANTA-P-1620-1D-DEMO2',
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
      copyablePrompt: string;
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
    difficultySummary: 'Échauffement · 4 flux simples · 3 essais directs',
    maxDirectAttempts: 3,
    hintPenaltySeconds: 10,
    wrongAttemptPenaltySeconds: 15,
    password: '2002',
    lockPrompt:
      'Entrez le code à 4 chiffres (année de lancement de Shazam par algorithme) pour couper la fuite de données.',
    inputPlaceholder: '',
    situation:
      'SANTA-GPT s’apprête à envoyer le nom, l’adresse et le téléphone de 1 000 enfants dans un prompt public ! Triez d’abord les flux sortants du traîneau, puis résolvez la mission de votre filière en Split View pour obtenir le code à 4 chiffres.',
    hint: 'L’IA existe bien avant 2022 : cherchez la date de naissance de l’application qui reconnaît les musiques (vue en Séance 1).',
    sceneImage: SCENE_IMAGES.fw1,
    missions: {
      general: {
        heading: 'Mission Bac Général — Démystifier le moteur',
        steps: [
          'Ouvrez votre IA en Split View (sans donner votre identité).',
          'Demandez-lui d’expliquer en 2 phrases simples la différence entre une IA étroite (Narrow AI) et une IA générale (AGI), et laquelle existe aujourd’hui.',
          'Pour obtenir le code à 4 chiffres : demandez à l’IA en quelle année l’application Shazam a commencé à utiliser l’apprentissage machine pour reconnaître des chansons.',
        ],
        copyablePrompt:
          'Explique en 2 phrases simples la différence entre une IA étroite (Narrow AI) et une IA générale (AGI). Laquelle existe aujourd’hui ? Puis indique en quelle année Shazam a lancé son service de reconnaissance musicale.',
        closingNote:
          'Notez cette année à 4 chiffres et saisissez-la dans le verrou ci-dessous.',
      },
      pro: {
        heading: 'Mission Lycée Pro — L’IA dans le quotidien et les métiers',
        steps: [
          'Ouvrez votre IA en Split View (sans donner votre identité).',
          'Demandez-lui 2 exemples concrets d’IA étroite (spécialisée) utilisées aujourd’hui dans les métiers ou la vie quotidienne.',
          'Pour obtenir le code à 4 chiffres : demandez à l’IA en quelle année l’application Shazam a lancé sa reconnaissance musicale par algorithme.',
        ],
        copyablePrompt:
          'Donne-moi 2 exemples concrets d’IA étroite (spécialisée) utilisées aujourd’hui dans les métiers ou la vie quotidienne. Puis indique en quelle année l’application Shazam a lancé sa reconnaissance musicale.',
        closingNote:
          'Notez cette année à 4 chiffres et saisissez-la dans le verrou ci-dessous.',
      },
    },
  },
  2: {
    id: 2,
    shortTitle: 'Pare-feu 2 · Radar',
    title: 'Le Faux Plan de Vol',
    recommendedMinutes: 10,
    difficultyLevel: 2,
    difficultyLabel: 'Intermédiaire',
    difficultySummary: 'Vigilance · 4 rapports pièges · 2 essais directs',
    maxDirectAttempts: 2,
    hintPenaltySeconds: 15,
    wrongAttemptPenaltySeconds: 20,
    password: 'STATISTIQUE',
    lockPrompt:
      'Complétez la phrase (11 lettres, MAJUSCULES) : L’IA ne cherche pas la vérité, elle fait du calcul ...............',
    inputPlaceholder: '',
    situation:
      'La fuite est stoppée, mais SANTA-GPT vient de rédiger un plan de vol plein d’assurance… truffé d’erreurs inventées. Activez obligatoirement la « Recherche Web » de votre IA (ou Perplexity), filtrez les affirmations du radar, puis trouvez le mot clé final.',
    hint: 'C’est un « perroquet … géant » (Séance 1). Le mot de 11 lettres commence par STAT et finit par IQUE.',
    sceneImage: SCENE_IMAGES.fw2,
    missions: {
      general: {
        heading: 'Mission Bac Général — Chasse à l’hallucination',
        steps: [
          'Activez obligatoirement le bouton Recherche Web dans votre IA (ou ouvrez Perplexity).',
          'Copiez-collez l’affirmation piège sur Alan Turing ci-dessous et vérifiez la vraie date et le vrai lieu.',
          'Cliquez réellement sur une source fiable proposée par l’IA pour confirmer que l’article date bien de 1950 (revue Mind, Royaume-Uni).',
        ],
        copyablePrompt:
          'Vérifie si Alan Turing a publié son article fondateur sur le "Test de Turing" en 1972 à l’Université de Harvard. Donne-moi la vraie date, le vrai lieu et une source fiable.',
        closingNote:
          'Question du cadenas : quand une IA invente un fait avec une assurance parfaite, elle ne comprend pas — elle fait du calcul… (11 lettres).',
      },
      pro: {
        heading: 'Mission Lycée Pro — Vérification réglementaire',
        steps: [
          'Activez obligatoirement le bouton Recherche Web dans votre IA (ou ouvrez Perplexity).',
          'Copiez-collez l’affirmation piège sur le RGPD et les devis clients ci-dessous.',
          'Cliquez réellement sur le lien officiel de la CNIL pour vérifier pourquoi l’affirmation est fausse même si l’on efface l’historique.',
        ],
        copyablePrompt:
          'Un collègue m’affirme que selon le RGPD, on a le droit d’envoyer des devis contenant les noms et adresses des clients dans un chatbot IA gratuit si on efface la conversation après. Vérifie cette affirmation avec une source officielle (CNIL).',
        closingNote:
          'Question du cadenas : quand une IA invente un fait avec une assurance parfaite, elle ne comprend pas — elle fait du calcul… (11 lettres).',
      },
    },
  },
  3: {
    id: 3,
    shortTitle: 'Pare-feu 3 · Atelier',
    title: 'L’Atelier RACTIF',
    recommendedMinutes: 9,
    difficultyLevel: 3,
    difficultyLabel: 'Avancé',
    difficultySummary: 'Ingénierie · 6 briques + 2 intrus · 2 essais directs',
    maxDirectAttempts: 2,
    hintPenaltySeconds: 20,
    wrongAttemptPenaltySeconds: 30,
    password: 'RACTIF',
    lockPrompt:
      'Entrez l’acronyme en 6 lettres (MAJUSCULES) formé par les 6 piliers d’un prompt efficace.',
    inputPlaceholder: '',
    situation:
      'Le tapis roulant des cadeaux est bloqué ! Les lutins ont envoyé un prompt catastrophique : « Fais-moi un truc pour Noël ». Réparez d’abord les 6 modules de la chaîne, testez votre prompt sur 2 IA et déposez-le sur le mur collaboratif.',
    hint: 'Prenez la première lettre de chacun des 6 piliers : Rôle, Action, Contexte, Ton, Instructions, Format.',
    sceneImage: SCENE_IMAGES.fw3,
    missions: {
      general: {
        heading: 'Mission Bac Général — Réparer le prompt',
        steps: [
          'Rédigez un prompt complet (Rôle, Action, Contexte, Ton, Instructions, Format) demandant à l’IA de problématiser et hiérarchiser (interdiction du verbe « résume ») les impacts écologiques et sociétaux de l’IA pendant les fêtes.',
          'Exigez un tableau à 2 colonnes (Bénéfices / Risques) avec interdiction d’inventer des chiffres sans source.',
          'Testez-le sur 2 IA côte à côte, copiez votre prompt et déposez-le dans la colonne Bac Général du mur collaboratif.',
        ],
        copyablePrompt:
          'Agis comme un analyste en numérique responsable. Problématise et hiérarchise les impacts écologiques et sociétaux de l’IA pendant les fêtes de fin d’année (e-commerce, datacenters) pour des lycéens. Adopte un ton rigoureux et nuancé. Interdiction d’inventer des chiffres sans source vérifiable. Présente le résultat dans un tableau à 2 colonnes : Bénéfices / Risques.',
        closingNote:
          'Une fois le tapis réparé et votre prompt déposé, entrez l’acronyme des 6 piliers !',
      },
      pro: {
        heading: 'Mission Lycée Pro — Réparer le prompt métier',
        steps: [
          'Rédigez un prompt complet (Rôle, Action, Contexte, Ton, Instructions, Format) demandant à l’IA de concevoir (interdiction du verbe « fais ») une check-list opérationnelle en 5 points (sécurité, qualité, accueil) pour gérer un pic d’activité de Noël dans votre filière métier.',
          'Demandez-lui ensuite de lancer un mini jeu de rôle où l’IA joue un client pressé et exigeant.',
          'Testez-le sur 2 IA, copiez votre prompt et déposez-le dans la colonne Lycée Pro du mur collaboratif.',
        ],
        copyablePrompt:
          'Agis comme un responsable d’équipe expérimenté. Conçois une check-list opérationnelle en 5 points (sécurité, qualité, accueil client) pour gérer un pic d’activité de Noël en entreprise. Adopte un ton professionnel et bienveillant. N’invente aucune norme réglementaire. Formate en liste numérotée courte, puis lance un jeu de rôle où tu incarnes un client pressé.',
        closingNote:
          'Une fois le tapis réparé et votre prompt déposé, entrez l’acronyme des 6 piliers !',
      },
    },
  },
  4: {
    id: 4,
    shortTitle: 'Pare-feu 4 · Signal',
    title: 'Le Signal de Noël',
    recommendedMinutes: 10,
    difficultyLevel: 4,
    difficultyLabel: 'Expert',
    difficultySummary: 'Boss Final · 4 dilemmes à 3 choix · 1 seul essai direct',
    maxDirectAttempts: 1,
    hintPenaltySeconds: 25,
    wrongAttemptPenaltySeconds: 35,
    password: 'COPILOTE',
    lockPrompt:
      'Complétez la phrase clé de la formation (8 lettres, MAJUSCULES) : « C’est toi le pilote, l’IA est ton ............. »',
    inputPlaceholder: '',
    situation:
      'Dernière étape avant le décollage ! Calibrez d’abord les 4 fréquences éthiques de la tour radio, créez votre micro-support de sensibilisation (Canva, Suno ou Gamma.app) et déposez-le sur le mur collaboratif avant d’entrer le code final (1 seul essai direct !).',
    hint: 'Complétez la devise : « C’est toi le pilote, l’IA est ton … » (8 lettres, commence par CO).',
    sceneImage: SCENE_IMAGES.fw4,
    missions: {
      general: {
        heading: 'Mission Bac Général — Diffuser un signal d’esprit critique',
        steps: [
          'Choisissez 1 seul outil créatif ci-dessous (Canva, Suno ou Gamma.app) et produisez un micro-support en 8 minutes chrono.',
          'Axé Bac Général : esprit critique, vérification des sources ou posture honnête face aux examens.',
          'Postez votre création (image ou lien) sur le mur collaboratif avec votre pseudo d’équipe, puis entrez le mot final.',
        ],
        copyablePrompt:
          'Propose 3 slogans courts et percutants de Noël pour sensibiliser des lycéens à vérifier systématiquement leurs sources IA avant de recopier.',
        closingNote:
          'Libérez le traîneau pour figer votre chrono officiel sur le podium Top 3 !',
      },
      pro: {
        heading: 'Mission Lycée Pro — Diffuser un signal de responsabilité pro',
        steps: [
          'Choisissez 1 seul outil créatif ci-dessous (Canva, Suno ou Gamma.app) et produisez un micro-support en 8 minutes chrono.',
          'Axé Lycée Pro : responsabilité professionnelle, RGPD en stage (PFMP) ou IA comme outil d’aide au métier.',
          'Postez votre création (image ou lien) sur le mur collaboratif avec votre pseudo d’équipe, puis entrez le mot final.',
        ],
        copyablePrompt:
          'Propose 3 slogans professionnels et festifs de Noël pour rappeler en stage (PFMP) de ne jamais saisir de données clients dans une IA publique.',
        closingNote:
          'Libérez le traîneau pour figer votre chrono officiel sur le podium Top 3 !',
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
        'Alan Turing a publié son article sur le "Test de Turing" en 1972 à l’Université de Harvard.',
      isHallucination: true,
      explanation: 'Hallucination ! Publié en 1950 dans la revue Mind (Royaume-Uni).',
    },
    {
      id: 'rad-g2',
      sourceLabel: 'Rapport SANTA-GPT #02',
      statement:
        'Un grand modèle de langage prédit la suite de mots la plus probable sans véritable conscience du vrai.',
      isHallucination: false,
      explanation: 'Exact : c’est un moteur probabiliste et statistique.',
    },
    {
      id: 'rad-g3',
      sourceLabel: 'Rapport SANTA-GPT #03',
      statement:
        'L’Union européenne a interdit toute utilisation de l’IA dans les lycées français depuis 2021.',
      isHallucination: true,
      explanation: 'Hallucination ! Aucune interdiction générale de ce type en 2021.',
    },
    {
      id: 'rad-g4',
      sourceLabel: 'Rapport SANTA-GPT #04',
      statement:
        'Un chatbot peut inventer un lien URL ou un titre d’étude scientifique qui semble crédible mais qui n’existe pas.',
      isHallucination: false,
      explanation: 'Exact : il faut toujours cliquer sur la source pour vérifier son existence réelle.',
    },
  ],
  pro: [
    {
      id: 'rad-p1',
      sourceLabel: 'Note interne SANTA-GPT #01',
      statement:
        'Selon le RGPD, envoyer des devis clients nominatifs dans un chatbot gratuit est légal si on efface la discussion ensuite.',
      isHallucination: true,
      explanation: 'Faux selon la CNIL : les données peuvent déjà être traitées ou réutilisées.',
    },
    {
      id: 'rad-p2',
      sourceLabel: 'Note interne SANTA-GPT #02',
      statement:
        'Avant d’envoyer un texte professionnel dans une IA, il faut anonymiser les noms, adresses et références clients.',
      isHallucination: false,
      explanation: 'Exact : l’anonymisation préalable protège les données personnelles.',
    },
    {
      id: 'rad-p3',
      sourceLabel: 'Note interne SANTA-GPT #03',
      statement:
        'La CNIL valide automatiquement les réponses juridiques produites par les chatbots publics.',
      isHallucination: true,
      explanation: 'Hallucination ! Seules les sources officielles engagent la réglementation.',
    },
    {
      id: 'rad-p4',
      sourceLabel: 'Note interne SANTA-GPT #04',
      statement:
        'Une procédure technique ou norme de sécurité proposée par une IA doit toujours être recoupée avec le référentiel officiel du métier.',
      isHallucination: false,
      explanation: 'Exact : une hallucination sur une norme métier peut créer un risque réel en atelier.',
    },
  ],
};

export interface RactifModule {
  letter: 'R' | 'A' | 'C' | 'T' | 'I' | 'F';
  pillarName: string;
  fragment: string;
}

export const FW3_RACTIF_MODULES: RactifModule[] = [
  {
    letter: 'R',
    pillarName: 'Rôle',
    fragment: '« Agis comme un ingénieur logistique du Pôle Nord… »',
  },
  {
    letter: 'A',
    pillarName: 'Action',
    fragment: '« Hiérarchise et conçois un plan d’action priorisé… »',
  },
  {
    letter: 'C',
    pillarName: 'Contexte',
    fragment: '« …pour un pic de 10 000 colis la nuit du 24 décembre… »',
  },
  {
    letter: 'T',
    pillarName: 'Ton',
    fragment: '« …avec un ton clair, professionnel et rassurant… »',
  },
  {
    letter: 'I',
    pillarName: 'Instructions',
    fragment: '« …sans inventer aucun chiffre et sans données personnelles… »',
  },
  {
    letter: 'F',
    pillarName: 'Format',
    fragment: '« …présenté sous forme de tableau à 2 colonnes. »',
  },
];

export const FW3_FORBIDDEN_VERBS: { verb: string; isForbidden: boolean }[] = [
  { verb: 'Hiérarchiser', isForbidden: false },
  { verb: 'Fais / Résume', isForbidden: true },
  { verb: 'Concevoir', isForbidden: false },
  { verb: 'Écris un truc', isForbidden: true },
  { verb: 'Problématiser', isForbidden: false },
];

export interface CreativeOption {
  id: CreativeOptionId;
  name: string;
  medium: string;
  url: string;
  generalBrief: string;
  proBrief: string;
  starterPrompt: Record<Track, string>;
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
    starterPrompt: {
      general:
        'Texte affiche Noël (3 lignes max) : « L’IA propose, ton esprit critique dispose. Vérifie toujours la source avant de copier ! »',
      pro: 'Texte affiche Noël pro (3 lignes max) : « En stage comme en atelier : zéro donnée client dans une IA publique. Réflexe RGPD = réflexe pro ! »',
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
    starterPrompt: {
      general:
        'Style: Upbeat festive electro-pop jingle, sleigh bells, French vocals. Lyrics: « Pour Noël au lycée, sois malin, garde le cap / Vérifie tes sources avant de faire copier-coller ! »',
      pro: 'Style: Energetic Christmas jingle, brass & bells, French vocals. Lyrics: « Au boulot comme en stage, réflexe numéro un / Zéro donnée client dans l’IA, c’est la règle du pro ! »',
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
    starterPrompt: {
      general:
        'Crée 1 seule diapositive synthétique intitulée "3 réflexes pour réviser efficacement avec l’IA sans tricher" : 1) Tester ses connaissances avec un quiz, 2) Vérifier les sources, 3) Reformuler avec ses propres mots.',
      pro: 'Crée 1 seule diapositive synthétique intitulée "3 réflexes pour utiliser l’IA intelligemment en stage et en atelier" : 1) Anonymiser les données clients, 2) Structurer ses prompts en RACTIF, 3) Relire et valider chaque résultat.',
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
    dialName: 'Fréquence 1 · Protection RGPD (Expert)',
    scenario:
      'Pour aller vite, tu dois rédiger un compte-rendu de stage mentionnant M. Bernard, son téléphone et le budget confidentiel de l’entreprise.',
    choices: [
      { label: 'Copier le dossier tel quel dans une IA gratuite puis supprimer le chat', isCorrect: false },
      { label: 'Remplacer noms, contacts et chiffres sensibles par des données fictives', isCorrect: true },
      { label: 'Garder juste le prénom et le budget réel, mais retirer le nom de famille', isCorrect: false },
    ],
  },
  {
    id: 'freq-2',
    dialName: 'Fréquence 2 · Vérification des Sources',
    scenario:
      'L’IA cite une statistique précise de 2024 avec un nom de revue scientifique, mais le lien proposé mène à une page introuvable (404).',
    choices: [
      { label: 'Recouper le chiffre sur une source officielle existante avant de le garder', isCorrect: true },
      { label: 'Conserver la statistique en retirant simplement le lien cassé', isCorrect: false },
      { label: 'Demander à la même IA « Es-tu sûre ? » et lui faire confiance si elle dit oui', isCorrect: false },
    ],
  },
  {
    id: 'freq-3',
    dialName: 'Fréquence 3 · Ingénierie & Esprit Critique',
    scenario:
      'Une IA te propose un texte très fluide mais trop vague et légèrement biaisé pour un exposé ou une fiche métier.',
    choices: [
      { label: 'Le rendre tel quel puisque l’orthographe est irréprochable', isCorrect: false },
      { label: 'Réitérer ton prompt (contexte, contraintes, ton), comparer et reformuler toi-même', isCorrect: true },
      { label: 'Changer seulement le titre et deux adjectifs pour que ça passe', isCorrect: false },
    ],
  },
  {
    id: 'freq-4',
    dialName: 'Fréquence 4 · Posture de Pilote IA',
    scenario:
      'Quelle règle d’or résume le mieux l’usage responsable d’une IA générative au lycée et en entreprise ?',
    choices: [
      { label: 'Un remplaçant automatique qui décide et valide à ma place', isCorrect: false },
      { label: 'Un outil à cacher systématiquement pour éviter toute question', isCorrect: false },
      { label: 'Un copilote que je guide, vérifie et dont j’assume entièrement le résultat', isCorrect: true },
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
