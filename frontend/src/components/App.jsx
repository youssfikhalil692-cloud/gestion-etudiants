import React, { useState } from 'react';
import Login from './components/Login';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(localStorage.getItem('isLoggedIn') === 'true');

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', background: '#0f172a', color: '#fff', padding: '15px 20px', borderRadius: '8px' }}>
        <h2>🎓 Gestion Académique - Espace Administrateur</h2>
        <button 
          onClick={handleLogout}
          style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Déconnexion
        </button>
      </header>

      {/* Houni t-hott el-code mtaà el-CRUD mteek (Étudiants, Matières, Notes) */}
      <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <h3>Tableau de Bord - Gestion</h3>
        <p>Marhbé bik, el-système sécurisé mrigel w m-sakkad!</p>
      </div>
    </div>
  );
}

export default App;