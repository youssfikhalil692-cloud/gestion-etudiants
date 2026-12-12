const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 5000;
const databasePath = path.resolve(
  process.env.DATABASE_PATH || path.join(__dirname, '..', 'database.sqlite')
);
const db = new sqlite3.Database(databasePath);

app.use(cors());
app.use(express.json());

const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function onRun(error) {
    if (error) return reject(error);
    resolve({ lastID: this.lastID, changes: this.changes });
  });
});

const get = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (error, row) => {
    if (error) return reject(error);
    resolve(row);
  });
});

const all = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (error, rows) => {
    if (error) return reject(error);
    resolve(rows);
  });
});

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const validId = (value) => Number.isSafeInteger(Number(value)) && Number(value) > 0;

app.get('/etudiants', asyncRoute(async (req, res) => {
  res.json(await all('SELECT id, nom, prenom, classe, email FROM etudiants ORDER BY id'));
}));

app.post('/etudiants', asyncRoute(async (req, res) => {
  const { nom, prenom, classe, email } = req.body;
  if (!nom || !prenom || !classe || !email) {
    return res.status(400).json({ error: 'Tous les champs sont obligatoires.' });
  }
  const result = await run(
    'INSERT INTO etudiants (nom, prenom, classe, email) VALUES (?, ?, ?, ?)',
    [nom, prenom, classe, email]
  );
  res.status(201).json({
    message: 'Étudiant ajouté avec succès',
    data: { id: result.lastID, nom, prenom, classe, email }
  });
}));

app.put('/etudiants/:id', asyncRoute(async (req, res) => {
  const id = Number(req.params.id);
  const current = await get('SELECT * FROM etudiants WHERE id = ?', [id]);
  if (!current) return res.status(404).json({ error: 'Étudiant introuvable.' });

  const updated = {
    nom: req.body.nom ?? current.nom,
    prenom: req.body.prenom ?? current.prenom,
    classe: req.body.classe ?? current.classe,
    email: req.body.email ?? current.email
  };
  await run(
    'UPDATE etudiants SET nom = ?, prenom = ?, classe = ?, email = ? WHERE id = ?',
    [updated.nom, updated.prenom, updated.classe, updated.email, id]
  );
  res.json({ message: 'Étudiant modifié', data: { id, ...updated } });
}));

app.delete('/etudiants/:id', asyncRoute(async (req, res) => {
  const id = Number(req.params.id);
  await run('DELETE FROM etudiants WHERE id = ?', [id]);
  await run('DELETE FROM notes WHERE idEtudiant = ?', [id]);
  await run('DELETE FROM bulletins WHERE idEtudiant = ?', [id]);
  await run('DELETE FROM scolarite WHERE idEtudiant = ?', [id]);
  res.json({ message: 'Étudiant supprimé' });
}));

app.get('/matieres', asyncRoute(async (req, res) => {
  res.json(await all('SELECT id, intitule, coefficient FROM matieres ORDER BY id'));
}));

app.post('/matieres', asyncRoute(async (req, res) => {
  const { intitule, coefficient } = req.body;
  const coefficientNumber = Number(coefficient);
  if (!intitule || coefficient === undefined || !Number.isFinite(coefficientNumber)) {
    return res.status(400).json({ error: 'Intitulé et coefficient obligatoires.' });
  }
  const result = await run(
    'INSERT INTO matieres (intitule, coefficient) VALUES (?, ?)',
    [intitule, coefficientNumber]
  );
  res.status(201).json({
    message: 'Matière ajoutée avec succès',
    data: { id: result.lastID, intitule, coefficient: coefficientNumber }
  });
}));

const updateMatiere = async (id, body) => {
  const current = await get('SELECT * FROM matieres WHERE id = ?', [id]);
  if (!current) return null;
  const updated = {
    intitule: body.intitule ?? current.intitule,
    coefficient: body.coefficient !== undefined ? Number(body.coefficient) : current.coefficient
  };
  if (!Number.isFinite(updated.coefficient)) {
    const error = new Error('Coefficient invalide.');
    error.status = 400;
    throw error;
  }
  await run(
    'UPDATE matieres SET intitule = ?, coefficient = ? WHERE id = ?',
    [updated.intitule, updated.coefficient, id]
  );
  return { id, ...updated };
};

app.put('/matieres/:id', asyncRoute(async (req, res) => {
  const updated = await updateMatiere(Number(req.params.id), req.body);
  if (!updated) return res.status(404).json({ error: 'Matière introuvable.' });
  res.json({ message: 'Matière modifiée', data: updated });
}));

app.post('/modifier-matiere', asyncRoute(async (req, res) => {
  const updated = await updateMatiere(Number(req.body.id), req.body);
  if (!updated) return res.status(404).json({ error: 'Matière introuvable.' });
  res.json({ message: 'Matière modifiée', data: updated });
}));

app.delete('/matieres/:id', asyncRoute(async (req, res) => {
  const id = Number(req.params.id);
  await run('DELETE FROM matieres WHERE id = ?', [id]);
  await run('DELETE FROM notes WHERE idMatiere = ?', [id]);
  await run('DELETE FROM bulletins WHERE idMatiere = ?', [id]);
  res.json({ message: 'Matière supprimée' });
}));

app.get('/enseignants', asyncRoute(async (req, res) => {
  res.json(await all('SELECT id, nom, prenom, departement, email, matiere FROM enseignants ORDER BY id'));
}));

app.post('/enseignants', asyncRoute(async (req, res) => {
  const { nom, prenom, departement, email, matiere } = req.body;
  const result = await run(
    'INSERT INTO enseignants (nom, prenom, departement, email, matiere) VALUES (?, ?, ?, ?, ?)',
    [nom, prenom, departement, email, matiere]
  );
  res.status(201).json({
    message: 'Enseignant ajouté',
    data: { id: result.lastID, nom, prenom, departement, email, matiere }
  });
}));

app.put('/enseignants/:id', asyncRoute(async (req, res) => {
  const id = Number(req.params.id);
  const current = await get('SELECT * FROM enseignants WHERE id = ?', [id]);
  if (!current) return res.status(404).json({ error: 'Enseignant introuvable.' });
  const updated = {
    nom: req.body.nom ?? current.nom,
    prenom: req.body.prenom ?? current.prenom,
    departement: req.body.departement ?? current.departement,
    email: req.body.email ?? current.email,
    matiere: req.body.matiere ?? current.matiere
  };
  await run(
    'UPDATE enseignants SET nom = ?, prenom = ?, departement = ?, email = ?, matiere = ? WHERE id = ?',
    [updated.nom, updated.prenom, updated.departement, updated.email, updated.matiere, id]
  );
  res.json({ message: 'Enseignant modifié', data: { id, ...updated } });
}));

app.delete('/enseignants/:id', asyncRoute(async (req, res) => {
  await run('DELETE FROM enseignants WHERE id = ?', [Number(req.params.id)]);
  res.json({ message: 'Enseignant supprimé' });
}));

app.post('/notes', asyncRoute(async (req, res) => {
  const { idEtudiant, idMatiere, valeur, type } = req.body;
  const noteVal = Number(valeur);
  if (!validId(idEtudiant) || !validId(idMatiere) || !Number.isFinite(noteVal) || noteVal < 0 || noteVal > 20) {
    return res.status(400).json({ error: 'Données de note invalides (0 à 20).' });
  }
  const result = await run(
    'INSERT INTO notes (idEtudiant, idMatiere, valeur, type) VALUES (?, ?, ?, ?)',
    [Number(idEtudiant), Number(idMatiere), noteVal, type || 'DS']
  );
  res.status(201).json({
    message: 'Note enregistrée',
    data: { id: result.lastID, idEtudiant: Number(idEtudiant), idMatiere: Number(idMatiere), valeur: noteVal, type: type || 'DS' }
  });
}));

app.get('/etudiants/:id/moyenne', asyncRoute(async (req, res) => {
  const idEtudiant = Number(req.params.id);
  const notesEtudiant = await all(
    'SELECT n.valeur, m.coefficient FROM notes n LEFT JOIN matieres m ON m.id = n.idMatiere WHERE n.idEtudiant = ?',
    [idEtudiant]
  );
  if (notesEtudiant.length === 0) {
    return res.json({ moyenne: '0.00', mention: 'Aucune note', statut: 'Refusé' });
  }

  let sommePoints = 0;
  let sommeCoefs = 0;
  notesEtudiant.forEach((note) => {
    const coef = Number(note.coefficient) || 1;
    sommePoints += note.valeur * coef;
    sommeCoefs += coef;
  });
  const moyenneNum = sommeCoefs > 0 ? sommePoints / sommeCoefs : 0;
  const mention =
    moyenneNum >= 16 ? 'Très Bien' :
    moyenneNum >= 14 ? 'Bien' :
    moyenneNum >= 12 ? 'Assez Bien' :
    moyenneNum >= 10 ? 'Passable' : 'Ajourné';
  res.json({
    moyenne: moyenneNum.toFixed(2),
    mention,
    statut: moyenneNum >= 10 ? 'Admis' : 'Refusé'
  });
}));

app.get('/bulletins', asyncRoute(async (req, res) => {
  res.json(await all('SELECT * FROM bulletins ORDER BY id'));
}));

app.post('/bulletins', asyncRoute(async (req, res) => {
  const { idEtudiant, idMatiere, etudiantNom, matiereNom, enseignantNom, semestre, ds, examen, tp, coefficient } = req.body;
  const numericNotes = [ds, examen, tp].filter((value) => value !== '' && value !== null && value !== undefined);
  const coefficientNumber = Number(coefficient);
  if (
    !validId(idEtudiant) ||
    !validId(idMatiere) ||
    !semestre ||
    numericNotes.some((value) => !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 20) ||
    !Number.isFinite(coefficientNumber) ||
    coefficientNumber <= 0
  ) {
    return res.status(400).json({ error: 'Données de bulletin invalides.' });
  }

  const result = await run(
    `INSERT INTO bulletins
      (idEtudiant, etudiantNom, idMatiere, matiereNom, enseignantNom, semestre, ds, examen, tp, coefficient)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(idEtudiant, idMatiere, semestre) DO UPDATE SET
       etudiantNom = excluded.etudiantNom,
       matiereNom = excluded.matiereNom,
       enseignantNom = excluded.enseignantNom,
       ds = excluded.ds,
       examen = excluded.examen,
       tp = excluded.tp,
       coefficient = excluded.coefficient`,
    [
      Number(idEtudiant), etudiantNom || '', Number(idMatiere), matiereNom || '',
      enseignantNom || '', semestre,
      ds === '' || ds === undefined ? null : Number(ds),
      examen === '' || examen === undefined ? null : Number(examen),
      tp === '' || tp === undefined ? null : Number(tp),
      coefficientNumber
    ]
  );
  const record = await get(
    'SELECT * FROM bulletins WHERE idEtudiant = ? AND idMatiere = ? AND semestre = ?',
    [Number(idEtudiant), Number(idMatiere), semestre]
  );
  res.status(201).json({ message: 'Bulletin enregistré', data: record, changes: result.changes });
}));

app.get('/scolarite', asyncRoute(async (req, res) => {
  res.json(await all('SELECT * FROM scolarite ORDER BY id'));
}));

app.post('/scolarite', asyncRoute(async (req, res) => {
  const { idEtudiant, etudiant, classe, annee, statut } = req.body;
  if (!validId(idEtudiant) || !etudiant || !classe || !annee || !statut) {
    return res.status(400).json({ error: 'Données de scolarité invalides.' });
  }
  const result = await run(
    'INSERT INTO scolarite (idEtudiant, etudiant, classe, annee, statut) VALUES (?, ?, ?, ?, ?)',
    [Number(idEtudiant), etudiant, classe, annee, statut]
  );
  res.status(201).json({
    message: 'Scolarité enregistrée',
    data: { id: result.lastID, idEtudiant: Number(idEtudiant), etudiant, classe, annee, statut }
  });
}));

app.get('/notifications', asyncRoute(async (req, res) => {
  res.json(await all('SELECT id, message, lu = 1 AS lu, createdAt FROM notifications ORDER BY id DESC'));
}));

app.post('/notifications', asyncRoute(async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Le message est obligatoire.' });
  const result = await run('INSERT INTO notifications (message, lu) VALUES (?, 0)', [message]);
  res.status(201).json({ id: result.lastID, message, lu: false });
}));

app.put('/notifications/read-all', asyncRoute(async (req, res) => {
  await run('UPDATE notifications SET lu = 1');
  res.json({ message: 'Notifications marquées comme lues' });
}));

app.put('/notifications/:id', asyncRoute(async (req, res) => {
  const result = await run('UPDATE notifications SET lu = 1 WHERE id = ?', [Number(req.params.id)]);
  if (!result.changes) return res.status(404).json({ error: 'Notification introuvable.' });
  res.json({ message: 'Notification marquée comme lue' });
}));

app.delete('/notifications', asyncRoute(async (req, res) => {
  await run('DELETE FROM notifications');
  res.json({ message: 'Notifications supprimées' });
}));

app.use((error, req, res, next) => {
  console.error('Erreur API:', error);
  res.status(error.status || 500).json({ error: error.status ? error.message : 'Erreur interne du serveur.' });
});

const initializeDatabase = async () => {
  await run(`CREATE TABLE IF NOT EXISTS etudiants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT,
    prenom TEXT,
    classe TEXT,
    email TEXT
  )`);
  await run(`CREATE TABLE IF NOT EXISTS matieres (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    intitule TEXT,
    coefficient REAL
  )`);
  await run(`CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idEtudiant INTEGER,
    idMatiere INTEGER,
    valeur REAL,
    type TEXT
  )`);
  await run(`CREATE TABLE IF NOT EXISTS enseignants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT,
    prenom TEXT,
    departement TEXT,
    email TEXT,
    matiere TEXT
  )`);
  await run(`CREATE TABLE IF NOT EXISTS bulletins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idEtudiant INTEGER NOT NULL,
    etudiantNom TEXT NOT NULL,
    idMatiere INTEGER NOT NULL,
    matiereNom TEXT NOT NULL,
    enseignantNom TEXT NOT NULL,
    semestre TEXT NOT NULL,
    ds REAL,
    examen REAL,
    tp REAL,
    coefficient REAL NOT NULL,
    UNIQUE(idEtudiant, idMatiere, semestre)
  )`);
  await run(`CREATE TABLE IF NOT EXISTS scolarite (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idEtudiant INTEGER NOT NULL,
    etudiant TEXT NOT NULL,
    classe TEXT NOT NULL,
    annee TEXT NOT NULL,
    statut TEXT NOT NULL
  )`);
  await run(`CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message TEXT NOT NULL,
    lu INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
};

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Serveur backend démarré sur http://localhost:${PORT}`);
      console.log(`Base de données persistante : ${databasePath}`);
    });
  })
  .catch((error) => {
    console.error('Impossible d’initialiser la base de données:', error);
    process.exitCode = 1;
  });
