import React from 'react';
import { cardStyle, sectionTitleStyle } from '../styles/theme';

export default function HomePage({ navigateTo, etudiantsCount, matieresCount, enseignantsCount, notificationsCount }) {
  return (
    <div style={cardStyle}>
      <h2 style={sectionTitleStyle}>🏠 Bienvenue sur le Portail Académique</h2>
      <p style={{ color: '#475569', marginBottom: '20px', fontSize: '15px' }}>
        Plateforme web dédiée à la gestion des étudiants, matières, enseignants, notes, bulletins et scolarité.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
        <div onClick={() => navigateTo('etudiants')} style={{ background: '#2563eb', color: '#fff', padding: '20px', borderRadius: '10px', cursor: 'pointer' }}>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Étudiants</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '6px' }}>{etudiantsCount}</div>
        </div>
        <div onClick={() => navigateTo('matieres')} style={{ background: '#16a34a', color: '#fff', padding: '20px', borderRadius: '10px', cursor: 'pointer' }}>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Matières</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '6px' }}>{matieresCount}</div>
        </div>
        <div onClick={() => navigateTo('enseignants')} style={{ background: '#ea580c', color: '#fff', padding: '20px', borderRadius: '10px', cursor: 'pointer' }}>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Enseignants</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '6px' }}>{enseignantsCount}</div>
        </div>
        <div onClick={() => navigateTo('notes')} style={{ background: '#7c3aed', color: '#fff', padding: '20px', borderRadius: '10px', cursor: 'pointer' }}>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Notifications Notes</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '6px' }}>{notificationsCount}</div>
        </div>
      </div>
    </div>
  );
}