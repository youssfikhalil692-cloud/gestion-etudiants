import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import LoginPage from './components/LoginPage';
import Navbar from './components/Navbar';
import NotificationsPanel from './components/NotificationsPanel';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import EtudiantsPage from './pages/EtudiantsPage';
import MatieresPage from './pages/MatieresPage';
import EnseignantsPage from './pages/EnseignantsPage';
import NotesPage from './pages/NotesPage';
import ScolaritePage from './pages/ScolaritePage';

const API_URL = 'http://localhost:5000';
const PAGES = ['accueil', 'etudiants', 'matieres', 'enseignants', 'notes', 'scolarite'];

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(localStorage.getItem('isLoggedIn') === 'true');
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || 'administrateur');
  const [userName, setUserName] = useState(localStorage.getItem('userName') || 'Administrateur');
  const [currentPage, setCurrentPage] = useState('accueil');
  const [data, setData] = useState({ etudiants: [], matieres: [], enseignants: [] });
  const [scolariteList, setScolariteList] = useState([]);
  const [notesStock, setNotesStock] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  const navigateTo = (page) => {
    setCurrentPage(page);
    window.location.hash = page;
  };

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (PAGES.includes(hash)) setCurrentPage(hash);
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const fetchCollection = useCallback((key) => {
    axios.get(`${API_URL}/${key}`)
      .then((res) => setData((prev) => ({ ...prev, [key]: res.data })))
      .catch((error) => {
        console.error(`Impossible de charger ${key}:`, error);
        throw error;
      });
  }, []);

  const fetchScolarite = useCallback(() => axios.get(`${API_URL}/scolarite`)
    .then((res) => setScolariteList(res.data)), []);
  const fetchNotifications = useCallback(() => axios.get(`${API_URL}/notifications`)
    .then((res) => setNotifications(res.data)), []);
  const fetchAll = useCallback(() => Promise.all([
    ...['etudiants', 'matieres', 'enseignants'].map(fetchCollection),
    fetchScolarite(),
    fetchNotifications()
  ]), [fetchCollection, fetchScolarite, fetchNotifications]);

  useEffect(() => {
    if (isLoggedIn) {
      fetchAll().catch((error) => {
        console.error('Impossible de charger les données enregistrées:', error);
        Swal.fire('Erreur de chargement', 'Vérifiez que le serveur et la base de données sont disponibles.', 'error');
      });
    }
  }, [isLoggedIn, fetchAll]);

  const handleLogout = () => {
    ['isLoggedIn', 'userRole', 'userName'].forEach((k) => localStorage.removeItem(k));
    setIsLoggedIn(false);
  };

  const handleLoginSuccess = ({ role, name }) => {
    setIsLoggedIn(true);
    if (role) {
      const target = role === 'etudiant' ? 'notes' : 'accueil';
      setUserRole(role);
      setCurrentPage(target);
      window.location.hash = target;
    }
    if (name) setUserName(name);
  };

  if (!isLoggedIn) return <LoginPage onSuccess={handleLoginSuccess} />;

  const { etudiants, matieres, enseignants } = data;

  const pageMap = {
    accueil: <HomePage navigateTo={navigateTo} userRole={userRole} etudiantsCount={etudiants.length} matieresCount={matieres.length} enseignantsCount={enseignants.length} notificationsCount={notifications.length} />,
    etudiants: <EtudiantsPage apiUrl={API_URL} userRole={userRole} etudiants={etudiants} fetchEtudiants={() => fetchCollection('etudiants')} />,
    matieres: <MatieresPage apiUrl={API_URL} userRole={userRole} matieres={matieres} fetchMatieres={() => fetchCollection('matieres')} />,
    enseignants: <EnseignantsPage apiUrl={API_URL} userRole={userRole} enseignants={enseignants} fetchEnseignants={() => fetchCollection('enseignants')} />,
    notes: <NotesPage apiUrl={API_URL} userRole={userRole} etudiants={etudiants} matieres={matieres} enseignants={enseignants} notesStock={notesStock} setNotesStock={setNotesStock} onAddNotification={async (notif) => {
      await axios.post(`${API_URL}/notifications`, { message: notif.message });
      await fetchNotifications();
    }} />,
    scolarite: <ScolaritePage apiUrl={API_URL} userRole={userRole} etudiants={etudiants} scolariteList={scolariteList} fetchScolarite={fetchScolarite} />
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif', backgroundColor: '#f1f5f9' }}>
      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        navigateTo={navigateTo}
        userRole={userRole}
        userName={userName}
        counts={{ etudiants: etudiants.length, matieres: matieres.length, enseignants: enseignants.length }}
        unreadCount={notifications.filter((n) => !n.lu).length}
        showNotifPanel={showNotifPanel}
        setShowNotifPanel={setShowNotifPanel}
        onLogout={handleLogout}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <main style={{ flex: 1, padding: '28px', boxSizing: 'border-box' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
            {showNotifPanel && (
              <NotificationsPanel
                notifications={notifications}
                onMarkRead={async (id) => {
                  try {
                    await axios.put(`${API_URL}/notifications/${id}`);
                    await fetchNotifications();
                  } catch (error) {
                    Swal.fire('Erreur', 'Impossible de mettre à jour la notification.', 'error');
                  }
                }}
                onMarkAllRead={async () => {
                  try {
                    await axios.put(`${API_URL}/notifications/read-all`);
                    await fetchNotifications();
                  } catch (error) {
                    Swal.fire('Erreur', 'Impossible de mettre à jour les notifications.', 'error');
                  }
                }}
                onClear={async () => {
                  try {
                    await axios.delete(`${API_URL}/notifications`);
                    await fetchNotifications();
                  } catch (error) {
                    Swal.fire('Erreur', 'Impossible de supprimer les notifications.', 'error');
                  }
                }}
              />
            )}
            {pageMap[currentPage] || pageMap.accueil}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}