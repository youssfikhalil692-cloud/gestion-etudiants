import React from 'react';
import { cardStyle } from '../styles/theme';

export default function NotificationsPanel({ notifications, onMarkRead, onMarkAllRead, onClear }) {
  return (
    <div style={{ ...cardStyle, borderLeft: '5px solid #f59e0b' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
        <h3 style={{ margin: 0, color: '#0f172a', fontSize: '16px' }}>🔔 Journal des Notifications (Saisie de Notes par Enseignant)</h3>
        {notifications.length > 0 && (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={onMarkAllRead} style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
              Tout marquer comme lu
            </button>
            <button onClick={onClear} style={{ background: '#64748b', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
              Effacer tout
            </button>
          </div>
        )}
      </div>

      {notifications.length === 0 ? (
        <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
          Aucune notification pour le moment. Lorsqu'un enseignant saisit une note, l'alerte apparaîtra ici.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {notifications.map(notif => (
            <div
              key={notif.id}
              style={{
                padding: '12px 15px',
                borderRadius: '8px',
                background: notif.lu ? '#f8fafc' : '#fffbeb',
                border: notif.lu ? '1px solid #e2e8f0' : '1px solid #fcd34d',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '15px',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ fontSize: '14px' }}>
                <div style={{ color: '#0f172a' }}>{notif.message}</div>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {notif.createdAt ? new Date(`${notif.createdAt.replace(' ', 'T')}Z`).toLocaleString() : ''}
                </span>
              </div>
              {!notif.lu ? (
                <button
                  onClick={() => onMarkRead(notif.id)}
                  style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
                >
                  Marquer lu
                </button>
              ) : (
                <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 'bold' }}>✓ Lu</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}