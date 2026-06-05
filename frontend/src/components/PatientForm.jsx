import { useState, useEffect } from 'react'

const FIELDS = [
  { id: 'full_name',   label: 'Full Name',           type: 'text',   placeholder: 'e.g. Unnati Bansod',   span: 2 },
  { id: 'dob',         label: 'Date of Birth',       type: 'date',   placeholder: '',                  span: 1 },
  { id: 'email',       label: 'Email Address',       type: 'email',  placeholder: 'unnati@example.com',  span: 1 },
  { id: 'glucose',     label: 'Glucose (mg/dL)',     type: 'number', placeholder: 'e.g. 95',  step:'0.1', span: 1 },
  { id: 'haemoglobin', label: 'Haemoglobin (g/dL)',  type: 'number', placeholder: 'e.g. 14.5',step:'0.1', span: 1 },
  { id: 'cholesterol', label: 'Cholesterol (mg/dL)', type: 'number', placeholder: 'e.g. 180', step:'0.1', span: 1 },
]
const empty = { full_name:'', dob:'', email:'', glucose:'', haemoglobin:'', cholesterol:'' }

export default function PatientForm({ initial, onSubmit, onCancel, loading, errors }) {
  const [form, setForm] = useState(empty)
  useEffect(() => { setForm(initial ? { ...initial } : empty) }, [initial])
  const set = (id, val) => setForm(f => ({ ...f, [id]: val }))

  return (
    <div style={{ background:'#fff', borderRadius:'20px', padding:'2rem', boxShadow:'0 4px 24px rgba(0,0,0,.07)', animation:'fadeIn .4s ease' }}>
      <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:'1.35rem', fontWeight:700, color:'#0d6e6e', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'.6rem' }}>
        {initial ? '✏️ Edit Patient Record' : '➕ Add New Patient'}
      </h2>

      {errors.length > 0 && (
        <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', padding:'.85rem 1.1rem', marginBottom:'1.2rem' }}>
          {errors.map((e, i) => <div key={i} style={{ fontSize:'.83rem', color:'#dc2626', marginBottom:'.2rem' }}>⚠ {e}</div>)}
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'1rem' }}>
        {FIELDS.map(f => (
          <div key={f.id} style={{ display:'flex', flexDirection:'column', gap:'.35rem', gridColumn:`span ${f.span}` }}>
            <label style={{ fontSize:'.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'.08em', color:'#64748b' }}>{f.label}</label>
            <input
              type={f.type} step={f.step} placeholder={f.placeholder} value={form[f.id]}
              onChange={e => set(f.id, e.target.value)}
              style={{ border:'1.5px solid #cbd5e1', borderRadius:'8px', padding:'.6rem .9rem', fontFamily:'Epilogue,sans-serif', fontSize:'.9rem', color:'#0f172a', background:'#f8fafc', outline:'none', width:'100%' }}
              onFocus={e => e.target.style.borderColor='#0ea5a5'}
              onBlur={e  => e.target.style.borderColor='#cbd5e1'}
            />
          </div>
        ))}
      </div>

      <div style={{ display:'flex', gap:'.75rem', marginTop:'1.5rem', flexWrap:'wrap' }}>
        <button
          onClick={() => onSubmit(form)} disabled={loading}
          style={{ padding:'.65rem 1.4rem', borderRadius:'8px', border:'none', cursor:'pointer', background:'#0d6e6e', color:'#fff', fontFamily:'Epilogue,sans-serif', fontWeight:600, fontSize:'.88rem', display:'flex', alignItems:'center', gap:'.4rem', opacity: loading ? .7 : 1 }}
        >
          {loading
            ? <><span style={{ display:'inline-block', width:'14px', height:'14px', border:'2px solid rgba(255,255,255,.4)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin .7s linear infinite' }} /> Analyzing with AI…</>
            : <>{initial ? '🔄 Re-analyze & Save' : '🤖 Analyze & Save'}</>}
        </button>
        {onCancel && (
          <button onClick={onCancel} style={{ padding:'.65rem 1.4rem', borderRadius:'8px', border:'1.5px solid #cbd5e1', background:'#f1f5f9', color:'#334155', cursor:'pointer', fontFamily:'Epilogue,sans-serif', fontWeight:600, fontSize:'.88rem' }}>Cancel</button>
        )}
        {!initial && (
          <button onClick={() => setForm(empty)} style={{ padding:'.65rem 1.4rem', borderRadius:'8px', border:'1.5px solid #e2e8f0', background:'transparent', color:'#64748b', cursor:'pointer', fontFamily:'Epilogue,sans-serif', fontWeight:600, fontSize:'.88rem' }}>Clear</button>
        )}
      </div>
    </div>
  )
}
