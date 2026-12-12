import React, { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { cardStyle, inputStyle, sectionTitleStyle } from '../styles/theme';

export default function EnseignantsPage({ apiUrl, enseignants, fetchEnseignants }) {
  const [nomEns, setNomEns] = useState('');
  const [prenomEns, setPrenomEns] = useState('');
  const [deptEns, setDeptEns] = useState('');
  const [emailEns, setEmailEns] = useState('');
  const [matiereEns, setMatiereEns] = useState('');
  const [editId, setEditId] = useState(null);
  const [editNomEns, setEditNomEns] = useState('');
  const [editPrenomEns, setEditPrenomEns] = useState('');
  const [editDeptEns, setEditDeptEns] = useState('');
  const [editEmailEns, setEditEmailEns] = useState('');
  const [editMatiereEns, setEditMatiereEns] = useState('');

  const addEnseignant = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${apiUrl}/enseignants`, { nom: nomEns, prenom: prenomEns, departement: deptEns, email: emailEns, matiere: matiereEns });
      await fetchEnseignants();
      Swal.fire('Succès', 'Enseignant ajouté avec sa matière !', 'success');
      setNomEns(''); setPrenomEns(''); setDeptEns(''); setEmailEns(''); setMatiereEns('');
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible d’enregistrer l’enseignant.', 'error');
    }
  };

  const saveEnseignant = async (id) => {
    const misAJour = { nom: editNomEns, prenom: editPrenomEns, departement: editDeptEns, email: editEmailEns, matiere: editMatiereEns };
    try {
      await axios.put(`${apiUrl}/enseignants/${id}`, misAJour);
      await fetchEnseignants();
      Swal.fire('Modifié !', 'Enseignant mis à jour.', 'success');
      setEditId(null);
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible de modifier l’enseignant.', 'error');
    }
  };

  const deleteEnseignant = async (id) => {
    try {
      await axios.delete(`${apiUrl}/enseignants/${id}`);
      await fetchEnseignants();
      Swal.fire('Supprimé !', 'Enseignant supprimé.', 'success');
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible de supprimer l’enseignant.', 'error');
    }
  };

  return (
    <div style={cardStyle}>
      <h3 style={sectionTitleStyle}>3. Gestion des Enseignants & Matières</h3>
      <form onSubmit={addEnseignant} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
        <input placeholder="Nom" value={nomEns} onChange={e => setNomEns(e.target.value)} required style={inputStyle} />
        <input placeholder="Prénom" value={prenomEns} onChange={e => setPrenomEns(e.target.value)} required style={inputStyle} />
        <input placeholder="Département" value={deptEns} onChange={e => setDeptEns(e.target.value)} required style={inputStyle} />
        <input placeholder="Email" value={emailEns} onChange={e => setEmailEns(e.target.value)} required style={inputStyle} />
        <input placeholder="Matière enseignée" value={matiereEns} onChange={e => setMatiereEns(e.target.value)} required style={inputStyle} />
        <button type="submit" style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '11px 16px', fontWeight: 'bold', cursor: 'pointer', borderRadius: '6px' }}>Ajouter Enseignant</button>
      </form>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#ea580c', color: '#fff' }}>
              <th style={{ padding: '11px' }}>Nom & Prénom</th><th style={{ padding: '11px' }}>Département</th><th style={{ padding: '11px' }}>Email</th><th style={{ padding: '11px' }}>Matière Enseignée</th><th style={{ padding: '11px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {enseignants.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '14px', textAlign: 'center', color: '#64748b' }}>Aucun enseignant enregistré.</td></tr>
            ) : enseignants.map(en => (
              <tr key={en.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                {editId === en.id ? (
                  <>
                    <td style={{ padding: '8px' }}><input style={{ ...inputStyle, marginBottom: '6px' }} value={editNomEns} onChange={e => setEditNomEns(e.target.value)} placeholder="Nom" /><input style={inputStyle} value={editPrenomEns} onChange={e => setEditPrenomEns(e.target.value)} placeholder="Prénom" /></td>
                    <td style={{ padding: '8px' }}><input style={inputStyle} value={editDeptEns} onChange={e => setEditDeptEns(e.target.value)} /></td>
                    <td style={{ padding: '8px' }}><input style={inputStyle} value={editEmailEns} onChange={e => setEditEmailEns(e.target.value)} /></td>
                    <td style={{ padding: '8px' }}><input style={inputStyle} value={editMatiereEns} onChange={e => setEditMatiereEns(e.target.value)} /></td>
                    <td style={{ padding: '8px' }}>
                      <button onClick={() => saveEnseignant(en.id)} style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '6px 10px', marginRight: '6px', borderRadius: '4px', cursor: 'pointer' }}>Enregistrer</button>
                      <button onClick={() => setEditId(null)} style={{ background: '#64748b', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>Annuler</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: '11px' }}>{en.nom} {en.prenom}</td>
                    <td style={{ padding: '11px' }}>{en.departement}</td>
                    <td style={{ padding: '11px' }}>{en.email}</td>
                    <td style={{ padding: '11px', fontWeight: 'bold', color: '#2563eb' }}>{en.matiere || 'Non assignée'}</td>
                    <td style={{ padding: '11px' }}>
                      <button onClick={() => { setEditId(en.id); setEditNomEns(en.nom); setEditPrenomEns(en.prenom); setEditDeptEns(en.departement); setEditEmailEns(en.email); setEditMatiereEns(en.matiere || ''); }} style={{ background: '#f59e0b', color: '#fff', border: 'none', padding: '6px 10px', marginRight: '6px', borderRadius: '4px', cursor: 'pointer' }}>Modifier</button>
                      <button onClick={() => deleteEnseignant(en.id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>Supprimer</button>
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