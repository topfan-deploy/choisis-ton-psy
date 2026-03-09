import { useState } from 'react';
import { Link } from 'react-router-dom';

const specialties = [
  {
    id: 'psychologue-clinicien',
    title: 'Psychologue clinicien',
    icon: '🧠',
    color: '#2d6a4f',
    shortDesc: 'Le spécialiste de la souffrance psychique et des troubles mentaux.',
    description: 'Le psychologue clinicien est un professionnel formé à l\'université (Bac+5 minimum) spécialisé dans l\'évaluation et le traitement des troubles psychologiques. Il utilise des méthodes scientifiquement validées pour accompagner ses patients.',
    whenToConsult: [
      'Anxiété, stress chronique, crises d\'angoisse',
      'Dépression, tristesse persistante, perte de motivation',
      'Troubles du sommeil',
      'Difficultés relationnelles',
      'Faible estime de soi',
      'Deuil, perte d\'un proche',
    ],
    methods: ['Thérapie cognitive-comportementale (TCC)', 'Thérapie brève', 'Entretiens cliniques', 'Tests psychologiques'],
    duration: '45 min à 1h par séance',
    sessions: '8 à 20 séances en moyenne',
  },
  {
    id: 'psychologue-enfant',
    title: 'Psychologue de l\'enfant et de l\'adolescent',
    icon: '👶',
    color: '#e76f51',
    shortDesc: 'L\'expert du développement psychologique des jeunes.',
    description: 'Ce spécialiste accompagne les enfants et adolescents dans leurs difficultés émotionnelles, comportementales et d\'apprentissage. Il adapte ses méthodes à l\'âge et au développement de l\'enfant, souvent en impliquant la famille.',
    whenToConsult: [
      'Troubles de l\'apprentissage (dyslexie, dyscalculie)',
      'Harcèlement scolaire',
      'Problèmes de comportement, agressivité',
      'Anxiété de séparation, phobies',
      'Troubles de l\'attention (TDAH)',
      'Difficultés liées au divorce des parents',
      'Retard de développement',
    ],
    methods: ['Thérapie par le jeu', 'Art-thérapie', 'Tests de QI et neuropsychologiques', 'Guidance parentale'],
    duration: '30 à 45 min (enfants), 45 min à 1h (ados)',
    sessions: 'Variable selon la problématique',
  },
  {
    id: 'psychanalyste',
    title: 'Psychanalyste',
    icon: '🛋️',
    color: '#6c5ce7',
    shortDesc: 'L\'explorateur de l\'inconscient et des conflits intérieurs.',
    description: 'Le psychanalyste travaille sur l\'inconscient pour comprendre les origines profondes des difficultés psychiques. Inspirée des travaux de Freud et de ses successeurs, la psychanalyse explore les souvenirs, les rêves et les associations libres pour libérer le patient de ses blocages.',
    whenToConsult: [
      'Mal-être profond et récurrent',
      'Questionnements identitaires',
      'Répétition de schémas relationnels négatifs',
      'Blocages émotionnels',
      'Envie de mieux se comprendre en profondeur',
      'Névroses, angoisses existentielles',
    ],
    methods: ['Association libre', 'Analyse des rêves', 'Transfert et contre-transfert', 'Analyse du discours'],
    duration: '45 min à 1h par séance',
    sessions: 'Thérapie longue (1 à plusieurs années)',
  },
  {
    id: 'therapeute-couple',
    title: 'Thérapeute de couple et familial',
    icon: '💑',
    color: '#e17055',
    shortDesc: 'Le médiateur des relations conjugales et familiales.',
    description: 'Ce thérapeute travaille avec les couples et les familles pour résoudre les conflits, améliorer la communication et renforcer les liens. Il considère le système relationnel dans son ensemble plutôt que les individus isolément.',
    whenToConsult: [
      'Conflits de couple récurrents',
      'Infidélité, perte de confiance',
      'Problèmes de communication',
      'Préparation au mariage',
      'Gestion de la polygamie et de ses enjeux',
      'Difficultés après la naissance d\'un enfant',
      'Conflits familiaux, relations belles-familles',
      'Accompagnement à la séparation',
    ],
    methods: ['Thérapie systémique', 'Approche Gottman', 'Médiation familiale', 'Communication non violente (CNV)'],
    duration: '1h à 1h30 par séance',
    sessions: '10 à 20 séances en moyenne',
  },
  {
    id: 'psychotraumatologue',
    title: 'Psychotraumatologue',
    icon: '🛡️',
    color: '#0984e3',
    shortDesc: 'Le spécialiste des blessures psychiques et du stress post-traumatique.',
    description: 'Le psychotraumatologue accompagne les personnes ayant vécu des événements traumatisants : violences, accidents, conflits armés, catastrophes naturelles. Il utilise des techniques spécifiques pour aider à surmonter le trauma et retrouver une vie stable.',
    whenToConsult: [
      'Stress post-traumatique (PTSD)',
      'Victimes de violences physiques ou sexuelles',
      'Survivants de conflits armés ou déplacements',
      'Accidents graves',
      'Catastrophes naturelles',
      'Flashbacks, cauchemars récurrents',
      'Hypervigilance, sursauts',
    ],
    methods: ['EMDR (désensibilisation par mouvements oculaires)', 'Thérapie d\'exposition', 'Thérapie cognitive du trauma', 'Stabilisation émotionnelle'],
    duration: '1h par séance',
    sessions: '8 à 15 séances (EMDR), variable pour les autres approches',
  },
  {
    id: 'psychologue-interculturel',
    title: 'Psychologue interculturel / Ethnopsychiatre',
    icon: '🌍',
    color: '#00b894',
    shortDesc: 'Le pont entre les cultures et la santé mentale.',
    description: 'Ce spécialiste comprend l\'influence de la culture, des traditions et des croyances sur la santé mentale. Particulièrement pertinent en Afrique, il prend en compte les réalités culturelles locales (croyances traditionnelles, rôle de la communauté, spiritualité) dans l\'accompagnement thérapeutique.',
    whenToConsult: [
      'Conflits entre traditions et modernité',
      'Difficultés d\'adaptation culturelle',
      'Problèmes liés à la migration ou au retour au pays',
      'Questions identitaires culturelles',
      'Souffrance liée aux pressions communautaires',
      'Interaction entre croyances traditionnelles et santé mentale',
    ],
    methods: ['Ethnopsychiatrie', 'Thérapie narrative', 'Approche systémique culturelle', 'Médiation interculturelle'],
    duration: '1h par séance',
    sessions: 'Variable selon la situation',
  },
  {
    id: 'addictologue',
    title: 'Psychologue addictologue',
    icon: '🔗',
    color: '#d63031',
    shortDesc: 'L\'accompagnateur dans la lutte contre les dépendances.',
    description: 'L\'addictologue aide les personnes souffrant d\'addictions à comprendre les mécanismes de leur dépendance et à s\'en libérer. Il travaille sur les causes profondes et propose des stratégies concrètes pour retrouver le contrôle.',
    whenToConsult: [
      'Dépendance à l\'alcool',
      'Tabagisme',
      'Addiction aux drogues',
      'Dépendance aux jeux (jeux d\'argent, jeux vidéo)',
      'Addiction aux écrans et réseaux sociaux',
      'Dépendance affective',
      'Troubles du comportement alimentaire',
    ],
    methods: ['Entretien motivationnel', 'TCC des addictions', 'Prévention de la rechute', 'Thérapie de groupe'],
    duration: '45 min à 1h par séance',
    sessions: 'Suivi régulier sur plusieurs mois',
  },
  {
    id: 'neuropsychologue',
    title: 'Neuropsychologue',
    icon: '⚡',
    color: '#6c5ce7',
    shortDesc: 'L\'expert des liens entre cerveau et comportement.',
    description: 'Le neuropsychologue évalue et traite les troubles cognitifs liés au fonctionnement du cerveau. Il réalise des bilans neuropsychologiques et propose des programmes de rééducation cognitive adaptés.',
    whenToConsult: [
      'Troubles de l\'attention et de la concentration',
      'Difficultés de mémoire',
      'Troubles d\'apprentissage chez l\'enfant',
      'Suite de traumatisme crânien ou AVC',
      'Bilan de QI',
      'Suspicion de troubles neurodéveloppementaux',
    ],
    methods: ['Bilan neuropsychologique', 'Remédiation cognitive', 'Programmes d\'entraînement cérébral', 'Tests standardisés'],
    duration: '1h30 à 3h (bilan), 45 min (rééducation)',
    sessions: 'Bilan + 10 à 20 séances de rééducation',
  },
  {
    id: 'psychologue-travail',
    title: 'Psychologue du travail',
    icon: '💼',
    color: '#fdcb6e',
    shortDesc: 'Le spécialiste du bien-être professionnel.',
    description: 'Le psychologue du travail intervient sur les problématiques liées à la vie professionnelle : stress au travail, conflits, orientation de carrière, burn-out. Il aide à retrouver un équilibre entre vie professionnelle et personnelle.',
    whenToConsult: [
      'Burn-out, épuisement professionnel',
      'Stress au travail',
      'Harcèlement moral au travail',
      'Conflits avec les collègues ou la hiérarchie',
      'Perte de sens au travail',
      'Reconversion professionnelle',
      'Difficulté à trouver un emploi',
    ],
    methods: ['Coaching professionnel', 'Psychologie positive', 'Bilan de compétences', 'Gestion du stress'],
    duration: '45 min à 1h par séance',
    sessions: '5 à 15 séances en moyenne',
  },
  {
    id: 'psychologue-femme',
    title: 'Psychologue spécialisé(e) femmes',
    icon: '🌸',
    color: '#e84393',
    shortDesc: 'L\'accompagnement dédié aux problématiques féminines.',
    description: 'Ce psychologue accompagne les femmes dans les défis spécifiques qu\'elles rencontrent : violences conjugales, maternité, charge mentale, discrimination, autonomisation. L\'approche est sensible aux réalités vécues par les femmes en Afrique.',
    whenToConsult: [
      'Violences conjugales ou familiales',
      'Difficultés liées à la maternité (dépression post-partum)',
      'Charge mentale, épuisement',
      'Estime de soi, confiance en soi',
      'Mariages forcés, pressions familiales',
      'Traumatismes liés aux violences de genre',
      'Accompagnement vers l\'autonomisation',
    ],
    methods: ['Thérapie féministe', 'Approche centrée sur la personne', 'Groupe de parole', 'Thérapie du trauma'],
    duration: '45 min à 1h par séance',
    sessions: 'Variable selon les besoins',
  },
];

const faqItems = [
  {
    question: 'Quelle est la différence entre un psychologue et un psychiatre ?',
    answer: 'Le psychologue a un diplôme universitaire en psychologie (Bac+5) et utilise la parole et les thérapies pour aider ses patients. Le psychiatre est un médecin (Bac+10) qui peut prescrire des médicaments. Les deux peuvent se compléter : un psychiatre pour le traitement médicamenteux, un psychologue pour la thérapie.',
  },
  {
    question: 'Combien coûte une consultation en Afrique francophone ?',
    answer: 'Les tarifs varient selon le pays et le spécialiste. En général, comptez entre 10 000 et 30 000 FCFA par séance. Certains professionnels proposent des tarifs adaptés aux revenus du patient.',
  },
  {
    question: 'Est-ce que je peux consulter en ligne ?',
    answer: 'Oui ! De nombreux psychologues proposent des consultations en visioconférence ou par téléphone. C\'est une bonne option si vous êtes loin d\'un cabinet ou si vous préférez le confort de chez vous.',
  },
  {
    question: 'Combien de séances faut-il pour aller mieux ?',
    answer: 'Cela dépend de chaque personne et de la problématique. Certains soucis se règlent en 5-10 séances, d\'autres nécessitent un suivi plus long. Votre psychologue vous donnera une estimation après les premières séances.',
  },
  {
    question: 'Est-ce que c\'est confidentiel ?',
    answer: 'Absolument. Le psychologue est tenu au secret professionnel. Tout ce que vous dites en consultation reste strictement confidentiel, sauf en cas de danger immédiat pour vous-même ou autrui.',
  },
  {
    question: 'Aller voir un psy, c\'est pour les fous ?',
    answer: 'Pas du tout ! Consulter un psychologue est un acte de courage et de soin de soi. Tout le monde peut traverser des moments difficiles. Un psychologue vous aide à mieux vous comprendre, à développer vos ressources et à retrouver votre équilibre.',
  },
  {
    question: 'Comment choisir le bon psychologue ?',
    answer: 'Choisissez en fonction de votre problématique (consultez les spécialités ci-dessus), de la localisation, et du feeling. La relation de confiance avec votre psychologue est essentielle. N\'hésitez pas à en consulter plusieurs avant de choisir.',
  },
];

export default function Guide() {
  const [expandedSpec, setExpandedSpec] = useState(null);
  const [expandedFaq, setExpandedFaq] = useState(null);

  return (
    <div className="guide-page">
      {/* Hero */}
      <div className="guide-hero">
        <h1>Guide de la santé mentale</h1>
        <p>
          Tout ce que vous devez savoir sur la santé mentale, les troubles courants,
          les différents types de psychologues et comment ils peuvent vous aider.
        </p>
      </div>

      {/* Intro */}
      <section className="guide-intro">
        <h2>Pourquoi consulter un psychologue ?</h2>
        <div className="intro-cards">
          <div className="intro-card">
            <span className="intro-icon">&#128154;</span>
            <h3>Prendre soin de soi</h3>
            <p>La santé mentale est aussi importante que la santé physique. Un psychologue vous aide à maintenir votre équilibre émotionnel.</p>
          </div>
          <div className="intro-card">
            <span className="intro-icon">&#128161;</span>
            <h3>Mieux se comprendre</h3>
            <p>Comprendre vos émotions, vos réactions et vos schémas de pensée pour vivre plus sereinement.</p>
          </div>
          <div className="intro-card">
            <span className="intro-icon">&#128170;</span>
            <h3>Surmonter les difficultés</h3>
            <p>Traverser les épreuves de la vie avec un accompagnement professionnel et bienveillant.</p>
          </div>
        </div>
      </section>

      {/* Mental Health Section */}
      <section className="guide-mental-health">
        <h2>La santé mentale, c'est quoi ?</h2>
        <div className="mh-definition">
          <p>
            La santé mentale est un <strong>état de bien-être</strong> dans lequel une personne peut se réaliser,
            surmonter les tensions normales de la vie, travailler de manière productive et contribuer à sa communauté.
            Ce n'est pas simplement l'absence de troubles mentaux — c'est un équilibre entre les aspects émotionnels,
            psychologiques et sociaux de notre vie.
          </p>
        </div>

        <div className="mh-pillars">
          <h3>Les 3 piliers de la santé mentale</h3>
          <div className="pillar-grid">
            <div className="pillar-card" style={{ '--pillar-color': '#2d6a4f' }}>
              <span className="pillar-icon">&#129504;</span>
              <h4>Bien-être émotionnel</h4>
              <p>La capacité à reconnaître, comprendre et gérer ses émotions. Savoir exprimer sa joie, sa tristesse, sa colère de manière saine.</p>
            </div>
            <div className="pillar-card" style={{ '--pillar-color': '#e76f51' }}>
              <span className="pillar-icon">&#129309;</span>
              <h4>Bien-être social</h4>
              <p>Entretenir des relations saines avec sa famille, ses amis et sa communauté. Se sentir connecté et soutenu par les autres.</p>
            </div>
            <div className="pillar-card" style={{ '--pillar-color': '#6c5ce7' }}>
              <span className="pillar-icon">&#127793;</span>
              <h4>Bien-être psychologique</h4>
              <p>Avoir un sens de la vie, accepter qui l'on est, continuer à apprendre et à grandir. Se sentir capable de faire face aux défis.</p>
            </div>
          </div>
        </div>

        <div className="mh-africa">
          <h3>&#127757; La santé mentale en Afrique francophone</h3>
          <div className="africa-content">
            <div className="africa-stats">
              <div className="africa-stat">
                <span className="stat-big">1 sur 4</span>
                <span>personnes sera touchée par un trouble mental au cours de sa vie</span>
              </div>
              <div className="africa-stat">
                <span className="stat-big">75%</span>
                <span>des personnes atteintes en Afrique n'ont pas accès aux soins</span>
              </div>
              <div className="africa-stat">
                <span className="stat-big">0,1</span>
                <span>psychiatre pour 100 000 habitants en Afrique subsaharienne (contre 12 en Europe)</span>
              </div>
            </div>
            <div className="africa-text">
              <p>
                En Afrique francophone, la santé mentale reste un sujet encore tabou dans de nombreuses communautés.
                Les croyances traditionnelles attribuent souvent les troubles mentaux à des causes surnaturelles,
                ce qui retarde la prise en charge. Pourtant, les troubles mentaux sont des maladies comme les autres,
                qui se soignent avec un accompagnement adapté.
              </p>
              <p>
                Le manque de professionnels, la stigmatisation et le coût des soins sont des obstacles majeurs.
                C'est pourquoi des plateformes comme <strong>Choisis ton Psy</strong> existent : pour rendre
                la santé mentale accessible à tous, partout en Afrique francophone.
              </p>
            </div>
          </div>
        </div>

        <div className="mh-disorders">
          <h3>Les troubles mentaux les plus courants</h3>
          <div className="disorder-grid">
            <div className="disorder-card">
              <div className="disorder-header">
                <span className="disorder-icon">&#128546;</span>
                <h4>Dépression</h4>
              </div>
              <p>Plus qu'une simple tristesse. La dépression se manifeste par une perte d'intérêt durable, une fatigue intense, des troubles du sommeil et de l'appétit, et un sentiment de désespoir persistant pendant au moins 2 semaines.</p>
              <div className="disorder-signs">
                <strong>Signes :</strong> Tristesse permanente, perte de plaisir, fatigue, isolement, idées noires, difficultés de concentration.
              </div>
            </div>
            <div className="disorder-card">
              <div className="disorder-header">
                <span className="disorder-icon">&#128560;</span>
                <h4>Anxiété</h4>
              </div>
              <p>Un sentiment d'inquiétude excessive et incontrôlable qui perturbe la vie quotidienne. L'anxiété peut se manifester par des crises de panique, des phobies ou une anxiété généralisée.</p>
              <div className="disorder-signs">
                <strong>Signes :</strong> Inquiétude constante, tension musculaire, palpitations, troubles du sommeil, évitement de situations, irritabilité.
              </div>
            </div>
            <div className="disorder-card">
              <div className="disorder-header">
                <span className="disorder-icon">&#128148;</span>
                <h4>Stress post-traumatique (PTSD)</h4>
              </div>
              <p>Survient après un événement traumatisant (violence, accident, conflit armé, catastrophe). La personne revit le trauma à travers des flashbacks et des cauchemars, et évite tout ce qui le rappelle.</p>
              <div className="disorder-signs">
                <strong>Signes :</strong> Flashbacks, cauchemars, hypervigilance, sursauts, évitement, détachement émotionnel.
              </div>
            </div>
            <div className="disorder-card">
              <div className="disorder-header">
                <span className="disorder-icon">&#128564;</span>
                <h4>Troubles du sommeil</h4>
              </div>
              <p>Difficulté à s'endormir, réveils fréquents ou sommeil non réparateur. Les troubles du sommeil ont un impact majeur sur la santé physique et mentale, et sont souvent liés à d'autres troubles.</p>
              <div className="disorder-signs">
                <strong>Signes :</strong> Insomnie, fatigue diurne, irritabilité, difficultés de concentration, somnolence.
              </div>
            </div>
            <div className="disorder-card">
              <div className="disorder-header">
                <span className="disorder-icon">&#128532;</span>
                <h4>Burn-out</h4>
              </div>
              <p>L'épuisement professionnel résulte d'un stress chronique au travail. Il touche de plus en plus de personnes, notamment dans les grandes villes africaines où la pression économique est forte.</p>
              <div className="disorder-signs">
                <strong>Signes :</strong> Épuisement total, cynisme, baisse de performance, sentiment d'échec, détachement.
              </div>
            </div>
            <div className="disorder-card">
              <div className="disorder-header">
                <span className="disorder-icon">&#128542;</span>
                <h4>Troubles alimentaires</h4>
              </div>
              <p>Relation perturbée avec la nourriture et l'image corporelle. Bien que moins médiatisés en Afrique, ces troubles existent et méritent une prise en charge spécialisée.</p>
              <div className="disorder-signs">
                <strong>Signes :</strong> Restriction alimentaire, compulsions, obsession du poids, vomissements provoqués, exercice excessif.
              </div>
            </div>
          </div>
        </div>

        <div className="mh-warning">
          <h3>&#9888;&#65039; Quand faut-il consulter ?</h3>
          <p className="warning-intro">Si vous reconnaissez plusieurs de ces signes chez vous ou un proche, il est temps de parler à un professionnel :</p>
          <div className="warning-grid">
            <div className="warning-item">
              <span className="warning-check">&#10071;</span>
              <span>Tristesse ou anxiété qui dure plus de 2 semaines</span>
            </div>
            <div className="warning-item">
              <span className="warning-check">&#10071;</span>
              <span>Retrait social, isolement des proches</span>
            </div>
            <div className="warning-item">
              <span className="warning-check">&#10071;</span>
              <span>Changements importants de sommeil ou d'appétit</span>
            </div>
            <div className="warning-item">
              <span className="warning-check">&#10071;</span>
              <span>Difficultés à accomplir les tâches du quotidien</span>
            </div>
            <div className="warning-item">
              <span className="warning-check">&#10071;</span>
              <span>Consommation excessive d'alcool ou de substances</span>
            </div>
            <div className="warning-item">
              <span className="warning-check">&#10071;</span>
              <span>Colère ou agressivité inhabituelle</span>
            </div>
            <div className="warning-item">
              <span className="warning-check">&#10071;</span>
              <span>Pensées suicidaires ou d'automutilation</span>
            </div>
            <div className="warning-item">
              <span className="warning-check">&#10071;</span>
              <span>Sensation de ne plus pouvoir faire face</span>
            </div>
          </div>
          <div className="warning-urgent">
            <strong>En cas d'urgence :</strong> Si vous ou un proche avez des pensées suicidaires, contactez immédiatement les urgences de votre pays ou rendez-vous au service psychiatrique le plus proche.
          </div>
        </div>

        <div className="mh-myths">
          <h3>Mythes et réalités</h3>
          <div className="myths-list">
            <div className="myth-item">
              <div className="myth-wrong">
                <span className="myth-label">&#10060; MYTHE</span>
                <p>« Les problèmes mentaux, c'est pour les faibles »</p>
              </div>
              <div className="myth-right">
                <span className="myth-label">&#9989; RÉALITÉ</span>
                <p>Les troubles mentaux peuvent toucher n'importe qui, quels que soient sa force, son statut social ou son éducation. Demander de l'aide est un signe de courage.</p>
              </div>
            </div>
            <div className="myth-item">
              <div className="myth-wrong">
                <span className="myth-label">&#10060; MYTHE</span>
                <p>« C'est un sort ou un mauvais esprit »</p>
              </div>
              <div className="myth-right">
                <span className="myth-label">&#9989; RÉALITÉ</span>
                <p>Les troubles mentaux ont des causes biologiques, psychologiques et sociales. Ils se soignent avec des thérapies et parfois des médicaments, pas avec des rituels.</p>
              </div>
            </div>
            <div className="myth-item">
              <div className="myth-wrong">
                <span className="myth-label">&#10060; MYTHE</span>
                <p>« Il suffit de prier pour guérir »</p>
              </div>
              <div className="myth-right">
                <span className="myth-label">&#9989; RÉALITÉ</span>
                <p>La foi et la spiritualité peuvent aider, mais ne remplacent pas un accompagnement professionnel. Les deux peuvent se compléter harmonieusement.</p>
              </div>
            </div>
            <div className="myth-item">
              <div className="myth-wrong">
                <span className="myth-label">&#10060; MYTHE</span>
                <p>« Les enfants ne peuvent pas avoir de problèmes mentaux »</p>
              </div>
              <div className="myth-right">
                <span className="myth-label">&#9989; RÉALITÉ</span>
                <p>Les enfants sont particulièrement vulnérables. Anxiété, dépression, troubles de l'apprentissage et traumas les touchent aussi et une prise en charge précoce est essentielle.</p>
              </div>
            </div>
            <div className="myth-item">
              <div className="myth-wrong">
                <span className="myth-label">&#10060; MYTHE</span>
                <p>« Aller voir un psy, c'est honteux »</p>
              </div>
              <div className="myth-right">
                <span className="myth-label">&#9989; RÉALITÉ</span>
                <p>Consulter un psychologue est aussi normal que consulter un médecin pour un mal de ventre. La honte ne devrait jamais empêcher quelqu'un de se soigner.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mh-tips">
          <h3>&#128155; 10 conseils pour prendre soin de sa santé mentale</h3>
          <div className="tips-grid">
            <div className="tip-card">
              <span className="tip-number">1</span>
              <div>
                <strong>Parler de ses émotions</strong>
                <p>Ne gardez pas tout pour vous. Parlez à un proche de confiance, un ami ou un professionnel.</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="tip-number">2</span>
              <div>
                <strong>Rester actif physiquement</strong>
                <p>L'exercice physique libère des endorphines qui améliorent naturellement l'humeur. Marchez, dansez, faites du sport.</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="tip-number">3</span>
              <div>
                <strong>Bien dormir</strong>
                <p>Le sommeil est essentiel. Visez 7-8 heures par nuit, avec des horaires réguliers.</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="tip-number">4</span>
              <div>
                <strong>Manger équilibré</strong>
                <p>L'alimentation influence directement le cerveau. Privilégiez les fruits, légumes, protéines et céréales complètes.</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="tip-number">5</span>
              <div>
                <strong>Limiter les écrans</strong>
                <p>Les réseaux sociaux peuvent augmenter l'anxiété et affecter l'estime de soi. Faites des pauses régulières.</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="tip-number">6</span>
              <div>
                <strong>Cultiver les relations</strong>
                <p>Entourez-vous de personnes positives. La connexion humaine est un besoin fondamental.</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="tip-number">7</span>
              <div>
                <strong>Apprendre à dire non</strong>
                <p>Respectez vos limites. Dire non n'est pas égoïste, c'est nécessaire pour préserver votre énergie.</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="tip-number">8</span>
              <div>
                <strong>Pratiquer la gratitude</strong>
                <p>Chaque jour, notez 3 choses positives dans votre vie. Cela recâble le cerveau vers le positif.</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="tip-number">9</span>
              <div>
                <strong>Prendre du temps pour soi</strong>
                <p>Lecture, musique, prière, méditation, promenade... Accordez-vous des moments de calme chaque jour.</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="tip-number">10</span>
              <div>
                <strong>Demander de l'aide</strong>
                <p>Si vous n'allez pas bien, consultez un professionnel. C'est le geste le plus courageux et le plus intelligent que vous puissiez faire.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section className="guide-specialties">
        <h2>Les différentes spécialités</h2>
        <p className="section-subtitle">Cliquez sur une spécialité pour en savoir plus</p>

        <div className="specialty-list">
          {specialties.map((spec) => (
            <div
              key={spec.id}
              className={`specialty-item ${expandedSpec === spec.id ? 'expanded' : ''}`}
              style={{ '--spec-color': spec.color }}
            >
              <div
                className="specialty-header"
                onClick={() => setExpandedSpec(expandedSpec === spec.id ? null : spec.id)}
              >
                <span className="specialty-icon">{spec.icon}</span>
                <div className="specialty-title-area">
                  <h3>{spec.title}</h3>
                  <p className="specialty-short">{spec.shortDesc}</p>
                </div>
                <span className="specialty-arrow">{expandedSpec === spec.id ? '▲' : '▼'}</span>
              </div>

              {expandedSpec === spec.id && (
                <div className="specialty-details">
                  <p className="specialty-desc">{spec.description}</p>

                  <div className="detail-grid">
                    <div className="detail-block">
                      <h4>&#9989; Quand consulter ?</h4>
                      <ul>
                        {spec.whenToConsult.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="detail-block">
                      <h4>&#128736; Méthodes utilisées</h4>
                      <ul>
                        {spec.methods.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="detail-info-row">
                    <div className="detail-info">
                      <strong>Durée d'une séance :</strong> {spec.duration}
                    </div>
                    <div className="detail-info">
                      <strong>Nombre de séances :</strong> {spec.sessions}
                    </div>
                  </div>

                  <Link to="/psychologues" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                    Trouver un {spec.title.toLowerCase()}
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="guide-faq">
        <h2>Questions fréquentes</h2>
        <div className="faq-list">
          {faqItems.map((item, i) => (
            <div
              key={i}
              className={`faq-item ${expandedFaq === i ? 'expanded' : ''}`}
            >
              <div
                className="faq-question"
                onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
              >
                <span>{item.question}</span>
                <span className="faq-toggle">{expandedFaq === i ? '−' : '+'}</span>
              </div>
              {expandedFaq === i && (
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="guide-cta">
        <h2>Prêt(e) à franchir le pas ?</h2>
        <p>Trouvez le psychologue qui vous correspond et prenez rendez-vous en quelques clics.</p>
        <Link to="/psychologues" className="btn btn-primary btn-lg">
          Trouver un psychologue
        </Link>
      </section>
    </div>
  );
}
