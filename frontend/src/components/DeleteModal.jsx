export default function DeleteModal({ patient, onConfirm, onCancel, loading }) {
  if (!patient) return null
  return (
    <div onClick={onCancel} style={{ position:'fixed', inset:0, background:'rgba(4,47,46,.6)', backdropFilter:'blur(4px)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:'#fff', borderRadius:'20px', padding:'2.5rem 2rem', width:'95%', maxWidth:'380px', textAlign:'center', boxShadow:'0 24px 64px rgba(0,0,0,.25)', animation:'popIn .25s ease' }}>
        <div style={{ fontSize:'2.8rem', marginBottom:'.75rem' }}>🗑️</div>
        <h3 style={{ fontFamily:'Syne,sans-serif', fontSize:'1.2rem', fontWeight:700, color:'#0f172a', marginBottom:'.5rem' }}>Delete Patient Record?</h3>
        <p style={{ fontSize:'.88rem', color:'#94a3b8', marginBottom:'.4rem' }}>This action cannot be undone.</p>
        <p style={{ fontWeight:600, color:'#0f172a', fontSize:'.95rem', marginBottom:'1.5rem' }}>{patient.full_name}</p>
        <div style={{ display:'flex', gap:'.75rem', justifyContent:'center' }}>
          <button onClick={onCancel}  style={{ padding:'.6rem 1.4rem', borderRadius:'8px', border:'1.5px solid #e2e8f0', background:'#f8fafc', color:'#334155', cursor:'pointer', fontFamily:'Epilogue,sans-serif', fontWeight:600 }}>Cancel</button>
          <button onClick={onConfirm} disabled={loading} style={{ padding:'.6rem 1.4rem', borderRadius:'8px', border:'none', background:'#ef4444', color:'#fff', cursor:'pointer', fontFamily:'Epilogue,sans-serif', fontWeight:600, opacity: loading?.7:1 }}>{loading?'Deleting…':'Yes, Delete'}</button>
        </div>
      </div>
    </div>
  )
}
