import React, { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { cardStyle, inputStyle, sectionTitleStyle } from '../styles/theme';

export default function ScolaritePage({ apiUrl, etudiants, scolariteList, fetchScolarite }) {
  const [selectedEtudiantScolarite, setSelectedEtudiantScolarite] = useState('');
  const [anneeUniversitaire, setAnneeUniversitaire] = useState('2025-2026');
  const [statutInscription, setStatutInscription] = useState('Inscrit');

  const handleScolariteSubmit = async (e) => {
    e.preventDefault();
    const etObj = etudiants.find(et => et.id.toString() === selectedEtudiantScolarite.toString());
    if (!etObj) return;
    try {
      await axios.post(`${apiUrl}/scolarite`, {
        idEtudiant: etObj.id,
        etudiant: `${etObj.nom} ${etObj.prenom}`,
        classe: etObj.classe,
        annee: anneeUniversitaire,
        statut: statutInscription
      });
      await fetchScolarite();
      Swal.fire('Succès', 'Scolarité mise à jour !', 'success');
      setSelectedEtudiantScolarite('');
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible d’enregistrer la scolarité.', 'error');
    }
  };

  return (
    <div style={cardStyle}>
      <h3 style={sectionTitleStyle}>5. Gestion de la Scolarité</h3>
      <form onSubmit={handleScolariteSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
        <select value={selectedEtudiantScolarite} onChange={e => setSelectedEtudiantScolarite(e.target.value)} required style={inputStyle}>
          <option value="">Sélectionner un étudiant</option>
          {etudiants.map(et => <option key={et.id} value={et.id}>{et.nom} {et.prenom}</option>)}
        </select>
        <input placeholder="Année (ex: 2025-2026)" value={anneeUniversitaire} onChange={e => setAnneeUniversitaire(e.target.value)} required style={inputStyle} />
        <select value={statutInscription} onChange={e => setStatutInscription(e.target.value)} style={inputStyle}>
          <option value="Inscrit">Inscrit</option><option value="Réinscrit">Réinscrit</option><option value="Suspendu">Suspendu</option>
        </select>
        <button type="submit" style={{ background: '#7c3aed', color: '#fff', border: 'none', padding: '11px 16px', fontWeight: 'bold', cursor: 'pointer', borderRadius: '6px' }}>Valider</button>
      </form>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#7c3aed', color: '#fff' }}>
              <th style={{ padding: '11px' }}>Étudiant</th><th style={{ padding: '11px' }}>Classe</th><th style={{ padding: '11px' }}>Année</th><th style={{ padding: '11px' }}>Statut</th>
            </tr>
          </thead>
          <tbody>
            {scolariteList.length === 0 ? (
              <tr><td colSpan="4" style={{ padding: '14px', textAlign: 'center', color: '#64748b' }}>Aucune inscription enregistrée.</td></tr>
            ) : scolariteList.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '11px' }}>{item.etudiant}</td><td style={{ padding: '11px' }}>{item.classe}</td><td style={{ padding: '11px' }}>{item.annee}</td><td style={{ padding: '11px', color: '#16a34a', fontWeight: 'bold' }}>{item.statut}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}