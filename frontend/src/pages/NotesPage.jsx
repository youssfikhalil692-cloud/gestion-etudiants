import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { cardStyle, sectionTitleStyle, inputStyle, btnStyle, palette } from '../styles/theme';

const SEMESTRES = ['Semestre 1', 'Semestre 2'];

const getMention = (m) => {
  if (m === null || Number.isNaN(m)) return { statut: '—', mention: '—', color: palette.muted };
  if (m < 10) return { statut: 'Ajourné', mention: 'Aucune', color: palette.rose };
  if (m < 12) return { statut: 'Admis', mention: 'Passable', color: palette.amber };
  if (m < 14) return { statut: 'Admis', mention: 'Assez Bien', color: palette.primary };
  if (m < 16) return { statut: 'Admis', mention: 'Bien', color: palette.indigo };
  return { statut: 'Admis', mention: 'Très Bien', color: palette.emerald };
};

const computeSubjectAvg = (item) => {
  const hasDs = item.ds !== '' && item.ds !== null && item.ds !== undefined && !Number.isNaN(Number(item.ds));
  const hasEx = item.examen !== '' && item.examen !== null && item.examen !== undefined && !Number.isNaN(Number(item.examen));
  const hasTp = item.tp !== '' && item.tp !== null && item.tp !== undefined && !Number.isNaN(Number(item.tp));

  if (!hasDs && !hasEx && !hasTp) return null;

  if (hasDs && hasEx) {
    const val = Number(item.ds) * 0.3 + Number(item.examen) * 0.7;
    return Number(val.toFixed(2));
  }

  const parts = [];
  if (hasDs) parts.push({ v: Number(item.ds), w: 0.3 });
  if (hasEx) parts.push({ v: Number(item.examen), w: 0.7 });
  if (hasTp) parts.push({ v: Number(item.tp), w: 1 });

  const sumW = parts.reduce((acc, x) => acc + x.w, 0);
  const sumV = parts.reduce((acc, x) => acc + x.v * x.w, 0);
  return sumW ? Number((sumV / sumW).toFixed(2)) : null;
};

const computeGeneralAvg = (rows) => {
  const valid = rows
    .map((r) => ({ avg: computeSubjectAvg(r), coef: Number(r.coefficient) || 1 }))
    .filter((x) => x.avg !== null && x.coef > 0);

  if (!valid.length) return null;
  const num = valid.reduce((acc, x) => acc + x.avg * x.coef, 0);
  return Number((num / 10).toFixed(2));
};

const fmtNote = (val) => {
  if (val === '' || val === null || val === undefined || Number.isNaN(Number(val))) return '—';
  return Number(val).toFixed(2);
};

export default function NotesPage({
  apiUrl,
  userRole = 'administrateur',
  etudiants = [],
  matieres = [],
  enseignants = [],
  notesStock = {},
  setNotesStock,
  onAddNotification
}) {
  const canEdit = userRole === 'administrateur' || userRole === 'enseignant';

  useEffect(() => {
    axios.get(`${apiUrl}/bulletins`)
      .then(({ data }) => {
        setNotesStock(data.reduce((records, record) => {
          const studentId = String(record.idEtudiant);
          records[studentId] = [...(records[studentId] || []), record];
          return records;
        }, {}));
      })
      .catch((error) => {
        Swal.fire('Erreur', error.response?.data?.error || 'Impossible de charger les bulletins enregistrés.', 'error');
      });
  }, [apiUrl, setNotesStock]);

  const [enseignantId, setEnseignantId] = useState('');
  const [etudiantId, setEtudiantId] = useState('');
  const [matiereId, setMatiereId] = useState('');
  const [semestre, setSemestre] = useState('Semestre 1');
  const [noteDS, setNoteDS] = useState('');
  const [noteExamen, setNoteExamen] = useState('');
  const [noteTP, setNoteTP] = useState('');
  const [coefficient, setCoefficient] = useState('');

  const [bulletinEtudiantId, setBulletinEtudiantId] = useState('');
  const [bulletinSemestre, setBulletinSemestre] = useState('Tous');
  const [bulletinVisible, setBulletinVisible] = useState(false);

  const handleMatiereChange = (val) => {
    setMatiereId(val);
    const found = matieres.find((m) => String(m.id) === String(val));
    if (found?.coefficient) setCoefficient(String(found.coefficient));
  };

  const validateNote = (val) => {
    if (val === '') return true;
    const n = Number(val);
    return !Number.isNaN(n) && n >= 0 && n <= 20;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const coefNum = Number(coefficient);

    if (!etudiantId || !matiereId) {
      return Swal.fire('Champ requis', 'Sélectionnez un étudiant et une matière.', 'warning');
    }
    if (!validateNote(noteDS) || !validateNote(noteExamen) || !validateNote(noteTP)) {
      return Swal.fire('Note invalide', 'Chaque note doit être comprise entre 0 et 20.', 'error');
    }
    if (noteDS === '' && noteExamen === '' && noteTP === '') {
      return Swal.fire('Note manquante', 'Saisissez au moins une note (DS, Examen ou TP).', 'warning');
    }
    if (Number.isNaN(coefNum) || coefNum <= 0) {
      return Swal.fire('Coefficient invalide', 'Le coefficient doit être supérieur à 0.', 'error');
    }

    const etu = etudiants.find((x) => String(x.id) === String(etudiantId));
    const mat = matieres.find((x) => String(x.id) === String(matiereId));
    const ens = enseignants.find((x) => String(x.id) === String(enseignantId));

    const record = {
      id: `${etudiantId}-${matiereId}-${semestre}`,
      idEtudiant: etudiantId,
      etudiantNom: etu ? `${etu.nom || ''} ${etu.prenom || ''}`.trim() : `Étudiant #${etudiantId}`,
      idMatiere: matiereId,
      matiereNom: mat?.intitule || `Matière #${matiereId}`,
      enseignantNom: ens ? `${ens.nom || ''} ${ens.prenom || ''}`.trim() : (mat?.enseignant || '—'),
      semestre,
      ds: noteDS === '' ? '' : Number(noteDS),
      examen: noteExamen === '' ? '' : Number(noteExamen),
      tp: noteTP === '' ? '' : Number(noteTP),
      coefficient: coefNum
    };

    const notification = {
      id: Date.now(),
      lu: false,
      message: `${record.etudiantNom} — ${record.matiereNom} (${semestre}) enregistrée.`
    };

    let savedRecord;
    try {
      const response = await axios.post(`${apiUrl}/bulletins`, record);
      savedRecord = response.data.data;
    } catch (error) {
      return Swal.fire('Erreur', error.response?.data?.error || 'Impossible d’enregistrer le bulletin.', 'error');
    }

    setNotesStock?.((prev) => {
      const currentList = Array.isArray(prev[etudiantId]) ? prev[etudiantId] : [];
      const filtered = currentList.filter((r) => !(String(r.idMatiere) === String(matiereId) && r.semestre === semestre));
      return { ...prev, [etudiantId]: [...filtered, savedRecord] };
    });

    setNoteDS('');
    setNoteExamen('');
    setNoteTP('');
    try {
      await onAddNotification?.(notification);
      Swal.fire('Enregistré', `Notes (${semestre}) enregistrées et administration notifiée.`, 'success');
    } catch (error) {
      Swal.fire('Notes enregistrées', 'Le bulletin est sauvegardé, mais la notification n’a pas pu être enregistrée.', 'warning');
    }
  };

  const allRecords = useMemo(() => {
    if (Array.isArray(notesStock)) return notesStock;
    return Object.values(notesStock || {}).flat();
  }, [notesStock]);

  const filteredRecords = useMemo(() => {
    return allRecords.filter((r) => {
      const matchStudent = !bulletinEtudiantId || String(r.idEtudiant) === String(bulletinEtudiantId);
      const matchSem = bulletinSemestre === 'Tous' || r.semestre === bulletinSemestre;
      return matchStudent && matchSem;
    });
  }, [allRecords, bulletinEtudiantId, bulletinSemestre]);

  const moyenneGenerale = useMemo(() => computeGeneralAvg(filteredRecords), [filteredRecords]);
  const mentionObj = getMention(moyenneGenerale);

  const selectedBulletinStudent = etudiants.find((x) => String(x.id) === String(bulletinEtudiantId));
  const studentDisplayName = selectedBulletinStudent
    ? `${selectedBulletinStudent.nom || ''} ${selectedBulletinStudent.prenom || ''}`.trim()
    : (filteredRecords[0]?.etudiantNom || '—');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; }
        }
      `}</style>

      {canEdit && (
        <section style={cardStyle} className="no-print">
          <h2 style={sectionTitleStyle}>4. Saisie des Notes par Enseignant &amp; Coefficient</h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <select value={enseignantId} onChange={(e) => setEnseignantId(e.target.value)} style={inputStyle}>
                <option value="">Enseignant (optionnel)</option>
                {enseignants.map((ens) => (
                  <option key={ens.id} value={ens.id}>
                    {ens.nom} {ens.prenom}
                  </option>
                ))}
              </select>

              <select value={etudiantId} onChange={(e) => setEtudiantId(e.target.value)} style={inputStyle}>
                <option value="">Sélectionner un étudiant</option>
                {etudiants.map((etu) => (
                  <option key={etu.id} value={etu.id}>
                    {etu.nom} {etu.prenom}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <select value={matiereId} onChange={(e) => handleMatiereChange(e.target.value)} style={inputStyle}>
                <option value="">Sélectionner une matière</option>
                {matieres.map((mat) => (
                  <option key={mat.id} value={mat.id}>
                    {mat.intitule}
                  </option>
                ))}
              </select>

              <input
                type="number"
                step="0.01"
                min="0"
                max="20"
                placeholder="Note DS (0-20)"
                value={noteDS}
                onChange={(e) => setNoteDS(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <input
                type="number"
                step="0.01"
                min="0"
                max="20"
                placeholder="Note Examen (0-20)"
                value={noteExamen}
                onChange={(e) => setNoteExamen(e.target.value)}
                style={inputStyle}
              />

              <input
                type="number"
                step="0.01"
                min="0"
                max="20"
                placeholder="Note TP (0-20)"
                value={noteTP}
                onChange={(e) => setNoteTP(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <input
                type="number"
                step="0.5"
                min="0.5"
                placeholder="Coefficient"
                value={coefficient}
                onChange={(e) => setCoefficient(e.target.value)}
                style={inputStyle}
              />

              <select value={semestre} onChange={(e) => setSemestre(e.target.value)} style={inputStyle}>
                {SEMESTRES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <button type="submit" style={btnStyle('linear-gradient(90deg, #16a34a, #059669)')}>
                Enregistrer Note &amp; Notifier l&apos;Administration
              </button>
            </div>
          </form>
        </section>
      )}

      <section style={cardStyle}>
        <h2 style={sectionTitleStyle}>Afficher le Bulletin Détaillé &amp; Calcul Automatique</h2>

        <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '22px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <select
              value={bulletinEtudiantId}
              onChange={(e) => setBulletinEtudiantId(e.target.value)}
              style={inputStyle}
            >
              <option value="">Sélectionner un étudiant pour afficher son bulletin</option>
              {etudiants.map((etu) => (
                <option key={etu.id} value={etu.id}>
                  {etu.nom} {etu.prenom}
                </option>
              ))}
            </select>

            <select
              value={bulletinSemestre}
              onChange={(e) => setBulletinSemestre(e.target.value)}
              style={inputStyle}
            >
              <option value="Tous">Tous les semestres</option>
              {SEMESTRES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setBulletinVisible(true)}
              style={btnStyle('linear-gradient(90deg, #2563eb, #4f46e5)')}
            >
              Afficher le Bulletin
            </button>

            <button
              type="button"
              onClick={() => {
                setBulletinVisible(true);
                setTimeout(() => window.print(), 100);
              }}
              style={btnStyle('linear-gradient(90deg, #0f172a, #334155)')}
            >
              🖨️ Imprimer Bulletin
            </button>
          </div>
        </div>

        {(bulletinVisible || filteredRecords.length > 0) && (
          <div
            style={{
              background: '#fff',
              borderRadius: '14px',
              padding: '22px',
              border: `1px solid ${palette.border}`,
              borderLeft: `4px solid ${palette.primary}`,
              boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)'
            }}
          >
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '700', color: palette.navy }}>
              📊 Bulletin de Notes et Moyenne Générale :
            </h3>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px',
                marginBottom: '18px',
                fontSize: '15px'
              }}
            >
              <div>
                <span style={{ fontWeight: '700', color: palette.navy }}>Étudiant : </span>
                <span style={{ fontWeight: '700', color: palette.primary }}>{studentDisplayName}</span>
              </div>

              <div>
                <span style={{ fontWeight: '700', color: palette.navy }}>Moyenne Générale : </span>
                <span style={{ fontWeight: '700', color: palette.primary }}>
                  {moyenneGenerale !== null ? `${moyenneGenerale.toFixed(2)} / 20` : '—'}
                </span>
              </div>

              <div>
                <span style={{ fontWeight: '700', color: palette.navy }}>Mention : </span>
                <span style={{ fontWeight: '600', color: palette.navy }}>{mentionObj.mention}</span>
              </div>

              <div>
                <span style={{ fontWeight: '700', color: palette.navy }}>Statut : </span>
                <span style={{ fontWeight: '700', color: mentionObj.color }}>{mentionObj.statut}</span>
              </div>
            </div>

            <div
              style={{
                border: '1.5px dashed #93c5fd',
                borderRadius: '12px',
                padding: '16px 20px',
                marginBottom: '20px',
                background: '#fafcff'
              }}
            >
              <div style={{ fontWeight: '700', color: palette.primary, fontSize: '14px', marginBottom: '8px' }}>
                📐 Méthode de Calcul Détaillée (Norme LMD) :
              </div>
              <ul style={{ margin: 0, paddingLeft: '20px', color: palette.navy, fontSize: '14px', lineHeight: '1.7' }}>
                <li>
                  <strong>Moyenne par Matière :</strong> (DS × 0.3) + (Examen × 0.7)
                </li>
                <li>
                  <strong>Moyenne Générale :</strong> Somme (Moyenne Matière × Coefficient) / 10
                </li>
                <li>
                  <strong>Validation :</strong> Admis si Moyenne Générale ≥ 10/20.
                </li>
              </ul>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: '#1e293b', color: '#fff', textAlign: 'left' }}>
                    <th style={{ padding: '12px 14px' }}>Étudiant</th>
                    <th style={{ padding: '12px 14px' }}>Matière</th>
                    <th style={{ padding: '12px 14px' }}>Semestre</th>
                    <th style={{ padding: '12px 14px' }}>DS (30%)</th>
                    <th style={{ padding: '12px 14px' }}>Examen (70%)</th>
                    <th style={{ padding: '12px 14px' }}>TP</th>
                    <th style={{ padding: '12px 14px' }}>Coefficient</th>
                    <th style={{ padding: '12px 14px' }}>Moyenne Matière</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length ? (
                    filteredRecords.map((r, idx) => {
                      const avg = computeSubjectAvg(r);
                      return (
                        <tr
                          key={r.id || idx}
                          style={{
                            background: idx % 2 === 0 ? '#fff' : '#f8fafc',
                            borderBottom: `1px solid ${palette.border}`
                          }}
                        >
                          <td style={{ padding: '12px 14px', fontWeight: '700', color: palette.navy }}>{r.etudiantNom}</td>
                          <td style={{ padding: '12px 14px', color: palette.navy }}>{r.matiereNom}</td>
                          <td style={{ padding: '12px 14px', color: palette.navy }}>{r.semestre || 'Semestre 1'}</td>
                          <td style={{ padding: '12px 14px', color: palette.navy }}>{fmtNote(r.ds)}</td>
                          <td style={{ padding: '12px 14px', color: palette.navy }}>{fmtNote(r.examen)}</td>
                          <td style={{ padding: '12px 14px', color: palette.navy }}>{fmtNote(r.tp)}</td>
                          <td style={{ padding: '12px 14px', color: palette.navy }}>{r.coefficient}</td>
                          <td style={{ padding: '12px 14px', fontWeight: '700', color: palette.primary }}>
                            {avg !== null ? `${avg.toFixed(2)} / 20` : '—'}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="8" style={{ padding: '16px', textAlign: 'center', color: palette.muted }}>
                        Aucune note disponible pour cette sélection.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}