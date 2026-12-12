import React, { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { cardStyle, inputStyle, sectionTitleStyle } from '../styles/theme';

export default function EtudiantsPage({ apiUrl, etudiants, fetchEtudiants }) {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [classe, setClasse] = useState('');
  const [email, setEmail] = useState('');
  const [editId, setEditId] = useState(null);
  const [editNom, setEditNom] = useState('');
  const [editPrenom, setEditPrenom] = useState('');
  const [editClasse, setEditClasse] = useState('');
  const [editEmail, setEditEmail] = useState('');

  const addEtudiant = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${apiUrl}/etudiants`, { nom, prenom, classe, email });
      await fetchEtudiants();
      Swal.fire('Succès', 'Étudiant ajouté !', 'success');
      setNom(''); setPrenom(''); setClasse(''); setEmail('');
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible d’enregistrer l’étudiant.', 'error');
    }
  };

  const saveEtudiant = async (id) => {
    const misAJour = { nom: editNom, prenom: editPrenom, classe: editClasse, email: editEmail };
    try {
      await axios.put(`${apiUrl}/etudiants/${id}`, misAJour);
      await fetchEtudiants();
      Swal.fire('Modifié !', 'Mis à jour.', 'success');
      setEditId(null);
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible de modifier l’étudiant.', 'error');
    }
  };

  const deleteEtudiant = async (id) => {
    try {
      await axios.delete(`${apiUrl}/etudiants/${id}`);
      await fetchEtudiants();
      Swal.fire('Supprimé !', '', 'success');
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.error || 'Impossible de supprimer l’étudiant.', 'error');
    }
  };

  return (
    <div style={cardStyle}>
      <h3 style={sectionTitleStyle}>1. Gestion des Étudiants</h3>
      <form onSubmit={addEtudiant} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
        <input placeholder="Nom" value={nom} onChange={e => setNom(e.target.value)} required style={inputStyle} />
        <input placeholder="Prénom" value={prenom} onChange={e => setPrenom(e.target.value)} required style={inputStyle} />
        <input placeholder="Classe" value={classe} onChange={e => setClasse(e.target.value)} required style={inputStyle} />
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={inputStyle} />
        <button type="submit" style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '11px 16px', fontWeight: 'bold', cursor: 'pointer', borderRadius: '6px' }}>Ajouter</button>
      </form>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#2563eb', color: '#fff' }}>
              <th style={{ padding: '11px' }}>Nom</th><th style={{ padding: '11px' }}>Prénom</th><th style={{ padding: '11px' }}>Classe</th><th style={{ padding: '11px' }}>Email</th><th style={{ padding: '11px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {etudiants.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '14px', textAlign: 'center', color: '#64748b' }}>Aucun étudiant enregistré.</td></tr>
            ) : etudiants.map(et => (
              <tr key={et.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                {editId === et.id ? (
                  <>
                    <td style={{ padding: '8px' }}><input style={inputStyle} value={editNom} onChange={e => setEditNom(e.target.value)} /></td>
                    <td style={{ padding: '8px' }}><input style={inputStyle} value={editPrenom} onChange={e => setEditPrenom(e.target.value)} /></td>
                    <td style={{ padding: '8px' }}><input style={inputStyle} value={editClasse} onChange={e => setEditClasse(e.target.value)} /></td>
                    <td style={{ padding: '8px' }}><input style={inputStyle} value={editEmail} onChange={e => setEditEmail(e.target.value)} /></td>
                    <td style={{ padding: '8px' }}>
                      <button onClick={() => saveEtudiant(et.id)} style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '6px 10px', marginRight: '6px', borderRadius: '4px', cursor: 'pointer' }}>Enregistrer</button>
                      <button onClick={() => setEditId(null)} style={{ background: '#64748b', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>Annuler</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: '11px' }}>{et.nom}</td><td style={{ padding: '11px' }}>{et.prenom}</td><td style={{ padding: '11px' }}>{et.classe}</td><td style={{ padding: '11px' }}>{et.email}</td>
                    <td style={{ padding: '11px' }}>
                      <button onClick={() => { setEditId(et.id); setEditNom(et.nom); setEditPrenom(et.prenom); setEditClasse(et.classe); setEditEmail(et.email); }} style={{ background: '#f59e0b', color: '#fff', border: 'none', padding: '6px 10px', marginRight: '6px', borderRadius: '4px', cursor: 'pointer' }}>Modifier</button>
                      <button onClick={() => deleteEtudiant(et.id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>Supprimer</button>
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