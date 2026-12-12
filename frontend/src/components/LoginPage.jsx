import React, { useState } from 'react';
import Swal from 'sweetalert2';
import './LoginPage.css';

const ACCOUNTS = [
  { u: 'admin', e: 'admin@portail.tn', p: '123', role: 'administrateur', name: 'Administrateur' },
  { u: 'enseignant', e: 'enseignant@portail.tn', p: '123', role: 'enseignant', name: 'Enseignant' },
  { u: 'etudiant', e: 'etudiant@portail.tn', p: '123', role: 'etudiant', name: 'Étudiant' }
];

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '11px',
  border: '1.5px solid #cbd5e1',
  fontSize: '14px',
  background: '#f8fafc',
  color: '#0f172a',
  boxSizing: 'border-box',
  outline: 'none'
};

const linkButtonStyle = {
  background: 'none',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: '600'
};

export default function LoginPage({ onSuccess }) {
  const [idVal, setIdVal] = useState('');
  const [pwd, setPwd] = useState('');

  const loginAs = (role, name) => {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userRole', role);
    localStorage.setItem('userName', name);
    onSuccess?.({ role, name });
  };

  const submit = (e) => {
    e.preventDefault();
    const v = idVal.trim().toLowerCase();
    const p = pwd.trim();
    if (!v || !p) return Swal.fire('Attention', 'Saisissez votre nom d’utilisateur ou email et votre mot de passe.', 'warning');

    const acc = ACCOUNTS.find((a) => (a.u === v || a.e === v) && a.p === p);
    if (acc) return loginAs(acc.role, acc.name);

    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      const role = v.includes('admin') ? 'administrateur' : v.includes('ens') ? 'enseignant' : 'etudiant';
      return loginAs(role, idVal.trim().split('@')[0]);
    }

    Swal.fire('Erreur', 'Nom d’utilisateur ou email invalide.', 'error');
  };

  const showAccountInfo = () => {
    Swal.fire({
      title: 'Créer un compte',
      text: 'Pour obtenir un compte, veuillez contacter le service de scolarité ou l’administrateur de votre établissement.',
      icon: 'info',
      confirmButtonColor: '#4f46e5'
    });
  };

  return (
    <main className="portal-landing">
      <div className="landing-card">
        <section className="landing-login">
          <div className="login-card-header">
            <div className="login-card-icon" aria-hidden="true">🎓</div>
            <h2>Connexion Portail</h2>
            <div className="login-card-subtitle">Espace Académique • Gestion &amp; Bulletins</div>
          </div>

          <form className="login-card-content" onSubmit={submit}>
            <div className="login-role-list" aria-label="Types de compte">
              <span className="login-role admin-role">Admin</span>
              <span className="login-role teacher-role">Enseignant</span>
              <span className="login-role student-role">Étudiant</span>
            </div>

            <label className="login-field-label" htmlFor="portal-identity">Nom d’utilisateur ou e-mail</label>
            <input
              id="portal-identity"
              type="text"
              autoComplete="username"
              placeholder="Nom d'utilisateur ou e-mail"
              value={idVal}
              onChange={(e) => setIdVal(e.target.value)}
              style={{ ...inputStyle, borderColor: '#3b82f6' }}
            />

            <label className="login-field-label" htmlFor="portal-password">Mot de passe</label>
            <input
              id="portal-password"
              type="password"
              autoComplete="current-password"
              placeholder="Mot de passe"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              style={{ ...inputStyle, borderColor: '#8b5cf6' }}
            />

            <button className="login-submit" type="submit">Se Connecter</button>
            <button className="create-account-button" type="button" onClick={showAccountInfo}>
              Créer un compte
            </button>

            <div className="login-card-links">
              <button
                type="button"
                style={{ ...linkButtonStyle, color: '#2563eb', textDecoration: 'underline' }}
                onClick={() => Swal.fire('Mot de passe oublié ?', 'Contactez la scolarité ou l’administrateur.', 'info')}
              >
                Mot de passe oublié ?
              </button>
              <button
                type="button"
                style={{ ...linkButtonStyle, color: '#4f46e5' }}
                onClick={() =>
                  Swal.fire({
                    title: 'Comptes de test',
                    html: '<b>Admin :</b> admin / admin@portail.tn (123)<br><b>Enseignant :</b> enseignant / enseignant@portail.tn (123)<br><b>Étudiant :</b> etudiant / etudiant@portail.tn (123)',
                    icon: 'info'
                  })
                }
              >
                Voir les comptes de test
              </button>
            </div>
          </form>
        </section>

        <section className="landing-welcome">
          <div className="landing-welcome-copy">
            <span className="landing-eyebrow">VOTRE ESPACE ACADÉMIQUE</span>
            <h1>Apprenez. Progressez. <span>Réussissez.</span></h1>
            <p>Retrouvez vos cours, vos notes et les services de votre établissement dans un seul espace.</p>
          </div>
          <img
            className="landing-illustration"
            src="/academic-hero.svg"
            alt="Étudiante travaillant à son bureau avec ses livres"
          />
          <div className="landing-welcome-note"><span aria-hidden="true">✓</span> Un portail pensé pour votre réussite</div>
        </section>
      </div>
    </main>
  );
}
