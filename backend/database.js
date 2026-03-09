const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'choisis-ton-psy.db');
const IS_SERVERLESS = process.env.VERCEL === '1' || process.env.AWS_LAMBDA_FUNCTION_NAME;

let db;

async function getDb() {
  if (db) return db;

  const sqlConfig = {};
  // Explicitly point to the WASM file
  const wasmPath = path.join(path.dirname(require.resolve('sql.js')), 'sql-wasm.wasm');
  if (fs.existsSync(wasmPath)) {
    sqlConfig.locateFile = () => wasmPath;
  }
  const SQL = await initSqlJs(sqlConfig);

  if (!IS_SERVERLESS && fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
    initSchema();
    seedData();
    if (!IS_SERVERLESS) saveDb();
  }

  return db;
}

function saveDb() {
  if (IS_SERVERLESS) return; // Read-only filesystem on serverless
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

function initSchema() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'patient',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS psychologists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      specialty TEXT NOT NULL,
      description TEXT,
      photo TEXT,
      city TEXT NOT NULL,
      address TEXT,
      phone TEXT,
      email TEXT,
      price REAL,
      accepts_new_patients INTEGER DEFAULT 1,
      languages TEXT DEFAULT 'Français',
      approach TEXT,
      rating REAL DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      photo_url TEXT,
      diploma_url TEXT,
      verified INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      psychologist_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (psychologist_id) REFERENCES psychologists(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      psychologist_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      payment_status TEXT DEFAULT 'unpaid',
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (psychologist_id) REFERENCES psychologists(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL,
      receiver_id INTEGER NOT NULL,
      appointment_id INTEGER,
      content TEXT NOT NULL,
      read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_id) REFERENCES users(id),
      FOREIGN KEY (receiver_id) REFERENCES users(id),
      FOREIGN KEY (appointment_id) REFERENCES appointments(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      psychologist_id INTEGER NOT NULL,
      last_message TEXT,
      last_message_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (psychologist_id) REFERENCES psychologists(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appointment_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      psychologist_id INTEGER NOT NULL,
      amount INTEGER NOT NULL,
      doctor_share INTEGER NOT NULL,
      platform_share INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      payment_provider TEXT,
      phone_number TEXT,
      transaction_id TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (appointment_id) REFERENCES appointments(id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (psychologist_id) REFERENCES psychologists(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS withdrawals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      psychologist_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      amount INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      payment_provider TEXT,
      phone_number TEXT,
      status TEXT DEFAULT 'pending',
      processed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (psychologist_id) REFERENCES psychologists(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);
}

function seedData() {
  const bcrypt = require('bcryptjs');
  const hash = bcrypt.hashSync('password123', 10);

  // Seed users
  db.run(`INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)`,
    ['admin@choisistonpsy.com', hash, 'Admin', 'admin']);

  // Seed psychologists - French-speaking Africa
  const psychologists = [
    {
      name: 'Dr. Aminata Diallo',
      specialty: 'Psychologie clinique',
      description: 'Spécialisée en thérapie cognitive-comportementale avec 12 ans d\'expérience. Accompagnement des troubles anxieux, de la dépression et du stress post-traumatique. Approche sensible aux réalités culturelles africaines.',
      city: 'Dakar',
      address: 'Rue Félix Faure, Plateau, Dakar',
      phone: '+221 33 821 45 67',
      email: 'aminata.diallo@choisistonpsy.com',
      price: 25000,
      languages: 'Français, Wolof',
      approach: 'TCC, Thérapie interculturelle',
      rating: 4.8,
      review_count: 52
    },
    {
      name: 'Dr. Kouadio Yao',
      specialty: 'Psychologie de l\'enfant',
      description: 'Psychologue spécialisé dans l\'accompagnement des enfants et adolescents. Troubles de l\'apprentissage, harcèlement scolaire, anxiété et traumatismes familiaux.',
      city: 'Abidjan',
      address: 'Boulevard Latrille, Cocody, Abidjan',
      phone: '+225 27 22 44 55 66',
      email: 'kouadio.yao@choisistonpsy.com',
      price: 20000,
      languages: 'Français, Baoulé',
      approach: 'Thérapie par le jeu, Art-thérapie',
      rating: 4.9,
      review_count: 61
    },
    {
      name: 'Dr. Fatou Ndiaye',
      specialty: 'Thérapie de couple et familiale',
      description: 'Thérapeute de couple et familiale. Communication, gestion des conflits, problématiques liées à la polygamie, recomposition familiale et médiation.',
      city: 'Dakar',
      address: 'Avenue Cheikh Anta Diop, Fann, Dakar',
      phone: '+221 33 867 12 34',
      email: 'fatou.ndiaye@choisistonpsy.com',
      price: 30000,
      languages: 'Français, Wolof, Pulaar',
      approach: 'Thérapie systémique, Médiation familiale',
      rating: 4.7,
      review_count: 38
    },
    {
      name: 'Dr. Jean-Baptiste Nguema',
      specialty: 'Psychotraumatisme',
      description: 'Expert en psychotraumatisme et stress post-traumatique. Accompagnement des victimes de violences, conflits armés et catastrophes naturelles.',
      city: 'Douala',
      address: 'Rue Joss, Bonanjo, Douala',
      phone: '+237 233 42 56 78',
      email: 'jb.nguema@choisistonpsy.com',
      price: 15000,
      languages: 'Français, Anglais, Ewondo',
      approach: 'EMDR, Thérapie d\'exposition',
      rating: 4.6,
      review_count: 44
    },
    {
      name: 'Dr. Aïssatou Barry',
      specialty: 'Psychologie interculturelle',
      description: 'Accompagnement psychologique sensible aux enjeux culturels et spirituels. Spécialisée en identité culturelle, migration et adaptation sociale.',
      city: 'Conakry',
      address: 'Quartier Almamya, Kaloum, Conakry',
      phone: '+224 622 33 44 55',
      email: 'aissatou.barry@choisistonpsy.com',
      price: 150000,
      languages: 'Français, Peul, Soussou',
      approach: 'Ethnopsychiatrie, Thérapie narrative',
      rating: 4.5,
      review_count: 29
    },
    {
      name: 'Dr. Patrick Mbemba',
      specialty: 'Addictologie',
      description: 'Psychologue clinicien spécialisé en addictologie. Accompagnement des dépendances (alcool, substances, jeux). Approche adaptée au contexte local.',
      city: 'Kinshasa',
      address: 'Avenue du Commerce, Gombe, Kinshasa',
      phone: '+243 81 234 56 78',
      email: 'patrick.mbemba@choisistonpsy.com',
      price: 25000,
      languages: 'Français, Lingala, Kikongo',
      approach: 'Entretien motivationnel, TCC',
      rating: 4.7,
      review_count: 35
    },
    {
      name: 'Dr. Marie-Claire Ouédraogo',
      specialty: 'Psychologie clinique',
      description: 'Psychologue clinicienne avec 10 ans d\'expérience. Prise en charge de la dépression, de l\'anxiété et des troubles liés au stress. Consultations en présentiel et en ligne.',
      city: 'Ouagadougou',
      address: 'Avenue Kwame Nkrumah, Ouaga 2000',
      phone: '+226 25 36 47 58',
      email: 'mc.ouedraogo@choisistonpsy.com',
      price: 15000,
      languages: 'Français, Mooré',
      approach: 'TCC, Thérapie brève',
      rating: 4.8,
      review_count: 47
    },
    {
      name: 'Dr. Hervé Togbé',
      specialty: 'Neuropsychologie',
      description: 'Expert en évaluation neuropsychologique. Spécialisé dans les troubles de l\'attention, difficultés d\'apprentissage et accompagnement scolaire des enfants.',
      city: 'Lomé',
      address: 'Boulevard du 13 Janvier, Lomé',
      phone: '+228 22 21 33 44',
      email: 'herve.togbe@choisistonpsy.com',
      price: 10000,
      languages: 'Français, Éwé, Mina',
      approach: 'Neuropsychologie, Remédiation cognitive',
      rating: 4.6,
      review_count: 31
    },
    {
      name: 'Dr. Salamatou Harouna',
      specialty: 'Psychologie de la femme',
      description: 'Spécialisée dans l\'accompagnement psychologique des femmes. Violences conjugales, maternité, autonomisation et estime de soi.',
      city: 'Niamey',
      address: 'Quartier Plateau, Niamey',
      phone: '+227 20 73 45 67',
      email: 'salamatou.harouna@choisistonpsy.com',
      price: 10000,
      languages: 'Français, Haoussa, Zarma',
      approach: 'Thérapie féministe, Approche centrée sur la personne',
      rating: 4.9,
      review_count: 56
    },
    {
      name: 'Dr. Olivier Tshimanga',
      specialty: 'Psychologie du travail',
      description: 'Psychologue du travail et des organisations. Burn-out, gestion du stress professionnel, orientation de carrière et coaching.',
      city: 'Abidjan',
      address: 'Zone 4, Marcory, Abidjan',
      phone: '+225 07 08 99 11 22',
      email: 'olivier.tshimanga@choisistonpsy.com',
      price: 25000,
      languages: 'Français, Lingala',
      approach: 'Psychologie positive, Coaching cognitif',
      rating: 4.5,
      review_count: 33
    },
    {
      name: 'Dr. Géraldine Ahouandjinou',
      specialty: 'Psychologie clinique',
      description: 'Psychologue clinicienne spécialisée dans la gestion du stress, de l\'anxiété et des troubles de l\'humeur. 8 ans d\'expérience en accompagnement individuel et familial. Approche adaptée aux réalités béninoises.',
      city: 'Cotonou',
      address: 'Boulevard Saint-Michel, Ganhi, Cotonou',
      phone: '+229 21 31 45 67',
      email: 'geraldine.ahouandjinou@choisistonpsy.com',
      price: 15000,
      languages: 'Français, Fon, Yoruba',
      approach: 'TCC, Thérapie systémique',
      rating: 4.7,
      review_count: 42
    },
    {
      name: 'Dr. Codjo Hounkpatin',
      specialty: 'Psychologie de l\'enfant',
      description: 'Psychologue spécialisé dans le développement de l\'enfant et de l\'adolescent. Troubles du comportement, difficultés scolaires, accompagnement parental et médiation familiale.',
      city: 'Cotonou',
      address: 'Quartier Akpakpa, Cotonou',
      phone: '+229 97 88 12 34',
      email: 'codjo.hounkpatin@choisistonpsy.com',
      price: 12000,
      languages: 'Français, Fon, Mina',
      approach: 'Thérapie par le jeu, Psychologie du développement',
      rating: 4.8,
      review_count: 37
    }
  ];

  for (const psy of psychologists) {
    db.run(`INSERT INTO psychologists (name, specialty, description, city, address, phone, email, price, languages, approach, rating, review_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [psy.name, psy.specialty, psy.description, psy.city, psy.address, psy.phone, psy.email, psy.price, psy.languages, psy.approach, psy.rating, psy.review_count]
    );
  }
}

module.exports = { getDb, saveDb };
