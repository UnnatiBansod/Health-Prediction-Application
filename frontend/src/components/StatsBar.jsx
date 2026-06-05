export default function StatsBar({ patients }) {
  const today = new Date().toISOString().slice(0, 10)
  const stats = [
    { icon: '👤', label: 'Total Patients',  value: patients.length,                                          color: '#0ea5a5' },
    { icon: '📅', label: 'Added Today',     value: patients.filter(p => p.created_at?.startsWith(today)).length, color: '#f59e0b' },
    { icon: '🤖', label: 'AI Predictions',  value: patients.filter(p => p.remarks?.length > 10).length,      color: '#6366f1' },
  ]
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
      {stats.map((s, i) => (
        <div key={i} style={{
          background: '#fff', borderRadius: '16px', padding: '1.2rem 1.4rem',
          boxShadow: '0 4px 16px rgba(0,0,0,.06)', borderTop: `4px solid ${s.color}`,
          display: 'flex', alignItems: 'center', gap: '1rem', animation: 'fadeIn .5s ease',
        }}>
          <div style={{ fontSize: '2rem' }}>{s.icon}</div>
          <div>
            <div style={{ fontSize: '.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 600 }}>{s.label}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: s.color, fontFamily: 'Syne, sans-serif', lineHeight: 1, marginTop: '.15rem' }}>{s.value}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
