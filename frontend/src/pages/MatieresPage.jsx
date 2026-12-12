import React, { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { cardStyle, inputStyle, sectionTitleStyle } from '../styles/theme';

export default function MatieresPage({ apiUrl, matieres, fetchMatieres }) {
  const [intitule, setIntitule] = useState('');
  const [coefficient, setCoefficient] = useState('');
  const [editId, setEditId] = useState(null);
  const [editIntitule, setEditIntitule] = useState('');
  const [editCoefficient, setEditCoefficient] = useState('');

  const addMatiere = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${apiUrl}/matieres`, { intitule, coefficient });
      await fetchMatieres();
      Swal.fire('Succès', 'Matière ajoutée !', 'success');
      setIntitule(''); setCoefficient('');
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible d’enregistrer la matière.', 'error');
    }
  };

  const saveMatiere = async (id) => {
    const misAJour = { intitule: editIntitule, coefficient: editCoefficient };
    try {
      await axios.post(`${apiUrl}/modifier-matiere`, { id, ...misAJour });
      await fetchMatieres();
      Swal.fire('Modifié !', '', 'success');
      setEditId(null);
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible de modifier la matière.', 'error');
    }
  };

  const deleteMatiere = async (id) => {
    try {
      await axios.delete(`${apiUrl}/matieres/${id}`);
      await fetchMatieres();
      Swal.fire('Supprimé !', '', 'success');
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible de supprimer la matière.', 'error');
    }
  };

  return (
    <div style={cardStyle}>
      <h3 style={sectionTitleStyle}>2. Gestion des Matières</h3>
      <form onSubmit={addMatiere} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
        <input placeholder="Intitulé de la matière" value={intitule} onChange={e => setIntitule(e.target.value)} required style={inputStyle} />
        <input placeholder="Coefficient" type="number" step="0.1" value={coefficient} onChange={e => setCoefficient(e.target.value)} required style={inputStyle} />
        <button type="submit" style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '11px 16px', fontWeight: 'bold', cursor: 'pointer', borderRadius: '6px' }}>Ajouter</button>
      </form>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#2563eb', color: '#fff' }}>
              <th style={{ padding: '11px' }}>Intitulé</th><th style={{ padding: '11px' }}>Coefficient</th><th style={{ padding: '11px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {matieres.length === 0 ? (
              <tr><td colSpan="3" style={{ padding: '14px', textAlign: 'center', color: '#64748b' }}>Aucune matière enregistrée.</td></tr>
            ) : matieres.map(m => (
              <tr key={m.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                {editId === m.id ? (
                  <>
                    <td style={{ padding: '8px' }}><input style={inputStyle} value={editIntitule} onChange={e => setEditIntitule(e.target.value)} /></td>
                    <td style={{ padding: '8px' }}><input style={inputStyle} type="number" step="0.1" value={editCoefficient} onChange={e => setEditCoefficient(e.target.value)} /></td>
                    <td style={{ padding: '8px' }}>
                      <button onClick={() => saveMatiere(m.id)} style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '6px 10px', marginRight: '6px', borderRadius: '4px', cursor: 'pointer' }}>Enregistrer</button>
                      <button onClick={() => setEditId(null)} style={{ background: '#64748b', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>Annuler</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: '11px' }}>{m.intitule}</td><td style={{ padding: '11px' }}>{m.coefficient}</td>
                    <td style={{ padding: '11px' }}>
                      <button onClick={() => { setEditId(m.id); setEditIntitule(m.intitule); setEditCoefficient(m.coefficient); }} style={{ background: '#f59e0b', color: '#fff', border: 'none', padding: '6px 10px', marginRight: '6px', borderRadius: '4px', cursor: 'pointer' }}>Modifier</button>
                      <button onClick={() => deleteMatiere(m.id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>Supprimer</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}