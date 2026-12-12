import React from 'react';

const NAV_ITEMS = [
  { key: 'accueil', label: 'Accueil', roles: ['administrateur', 'enseignant'] },
  { key: 'etudiants', label: 'Étudiants', roles: ['administrateur', 'enseignant'] },
  { key: 'matieres', label: 'Matières', roles: ['administrateur', 'enseignant'] },
  { key: 'enseignants', label: 'Enseignants', roles: ['administrateur'] },
  { key: 'notes', label: 'Notes & Bulletin', roles: ['administrateur', 'enseignant', 'etudiant'] },
  { key: 'scolarite', label: 'Scolarité', roles: ['administrateur', 'etudiant'] }
];

export default function Navbar({
  currentPage,
  setCurrentPage,
  navigateTo,
  userRole = 'administrateur',
  userName = '',
  counts = {},
  unreadCount = 0,
  showNotifPanel,
  setShowNotifPanel,
  onLogout
}) {
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(userRole));

  const handleNavClick = (key) => {
    const fn = navigateTo || setCurrentPage;
    if (typeof fn === 'function') fn(key);
  };

  const getCountText = (key) => {
    if (key === 'etudiants' && typeof counts.etudiants === 'number') return ` (${counts.etudiants})`;
    if (key === 'matieres' && typeof counts.matieres === 'number') return ` (${counts.matieres})`;
    if (key === 'enseignants' && typeof counts.enseignants === 'number') return ` (${counts.enseignants})`;
    return '';
  };

  return (
    <aside
      style={{
        width: '250px',
        minWidth: '250px',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px 14px',
        background: '#0f172a',
        color: '#fff',
        boxSizing: 'border-box'
      }}
    >
      <div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '22px', paddingBottom: '14px', borderBottom: '1px solid #1e293b' }}>
          <span style={{ fontWeight: 'bold', fontSize: '16px' }}>🎓 Portail Académique</span>
          {userName && (
            <span
              style={{
                alignSelf: 'flex-start',
                fontSize: '12px',
                fontWeight: '600',
                padding: '3px 10px',
                borderRadius: '999px',
                background: '#1e293b',
                color: '#93c5fd'
              }}
            >
              {userName}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {visibleItems.map((item) => {
            const isActive = currentPage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item.key)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  background: isActive ? '#2563eb' : '#1e293b',
                  color: '#fff'
                }}
              >
                {item.label}
                {getCountText(item.key)}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '20px', paddingTop: '14px', borderTop: '1px solid #1e293b' }}>
        {typeof setShowNotifPanel === 'function' && (
          <button
            type="button"
            onClick={() => setShowNotifPanel(!showNotifPanel)}
            style={{
              width: '100%',
              textAlign: 'left',
              padding: '10px 14px',
              borderRadius: '8px',
              border: 'none',
              background: '#334155',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '13px'
            }}
          >
            🔔 Notifications ({unreadCount})
          </button>
        )}

        {typeof onLogout === 'function' && (
          <button
            type="button"
            onClick={onLogout}
            style={{
              width: '100%',
              textAlign: 'left',
              padding: '10px 14px',
              borderRadius: '8px',
              border: 'none',
              background: '#dc2626',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '13px'
            }}
          >
            Déconnexion
          </button>
        )}
      </div>
    </aside>
  );
}