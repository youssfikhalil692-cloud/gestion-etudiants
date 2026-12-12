export const palette = {
  primary: '#2563eb',
  indigo: '#4f46e5',
  navy: '#0f172a',
  slate: '#334155',
  muted: '#64748b',
  bg: '#eef4ff',
  surface: 'linear-gradient(145deg, #ffffff 0%, #f5f9ff 65%, #eef2ff 100%)',
  border: '#c7d2fe',
  emerald: '#059669',
  amber: '#d97706',
  rose: '#e11d48',
  skyBg: '#e0f2fe',
  skyBorder: '#7dd3fc',
  skyText: '#0369a1'
};

export const cardStyle = {
  background: palette.surface,
  borderRadius: '18px',
  padding: '24px',
  border: `1.5px solid ${palette.border}`,
  boxShadow: '0 12px 30px rgba(37, 99, 235, 0.08)'
};

export const sectionTitleStyle = {
  margin: '0 0 18px 0',
  paddingBottom: '12px',
  borderBottom: '2px solid #bfdbfe',
  color: palette.navy,
  fontSize: '20px',
  fontWeight: '700'
};

export const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: '11px',
  border: '1.5px solid #93c5fd',
  fontSize: '14px',
  color: palette.navy,
  background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
  boxSizing: 'border-box',
  outline: 'none'
};

export const btnStyle = (gradient) => ({
  background: gradient,
  color: '#fff',
  border: 'none',
  padding: '9px 14px',
  borderRadius: '10px',
  fontWeight: '600',
  fontSize: '13px',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.14)'
});