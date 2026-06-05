import { useState } from 'react'

function ValueBadge({ value, low, high, unit }) {
  const n = parseFloat(value)
  const ok = n >= low && n <= high
  return (
    <span style={{ display:'inline-block', padding:'.22rem .65rem', borderRadius:'20px', fontSize:'.78rem', fontWeight:600, whiteSpace:'nowrap', background: ok?'#d1fae5':'#fef3c7', color: ok?'#065f46':'#92400e', border:`1px solid ${ok?'#6ee7b7':'#fcd34d'}` }}>
      {value} <small style={{ opacity:.7 }}>{unit}</small>
    </span>
  )
}

export default function PatientTable({ patients, onEdit, onDelete }) {
  const [search, setSearch]     = useState('')
  const [expanded, setExpanded] = useState(null)

  const filtered = patients.filter(p =>
    p.full_name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase()) ||
    (p.remarks||'').toLowerCase().includes(search.toLowerCase())
  )

  const th = { padding:'.8rem 1rem', textAlign:'left', fontSize:'.7rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'.09em', color:'#64748b', background:'#f8fafc', borderBottom:'1px solid #e2e8f0', whiteSpace:'nowrap' }
  const td = { padding:'.85rem 1rem', fontSize:'.86rem', borderBottom:'1px solid #f1f5f9', verticalAlign:'top' }

  return (
    <div style={{ background:'#fff', borderRadius:'20px', boxShadow:'0 4px 24px rgba(0,0,0,.07)', overflow:'hidden' }}>
      {/* Header */}
      <div style={{ padding:'1.4rem 1.8rem', borderBottom:'1px solid #f1f5f9', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:'1.2rem', fontWeight:700, color:'#0d6e6e' }}>🗂 Patient Records</h2>
          <span style={{ fontSize:'.75rem', color:'#64748b', background:'#f1f5f9', padding:'.2rem .6rem', borderRadius:'20px', marginTop:'.3rem', display:'inline-block' }}>{patients.length} total</span>
        </div>
        <div style={{ position:'relative' }}>
          <span style={{ position:'absolute', left:'.7rem', top:'50%', transform:'translateY(-50%)', fontSize:'.85rem', pointerEvents:'none' }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients…"
            style={{ paddingLeft:'2.1rem', paddingRight:'.85rem', paddingTop:'.5rem', paddingBottom:'.5rem', border:'1.5px solid #e2e8f0', borderRadius:'8px', fontFamily:'Epilogue,sans-serif', fontSize:'.85rem', color:'#334155', background:'#f8fafc', outline:'none', width:'220px' }} />
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX:'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding:'4rem 2rem', textAlign:'center' }}>
            <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🩺</div>
            <p style={{ color:'#94a3b8', fontSize:'.95rem' }}>{patients.length === 0 ? 'No patient records yet. Add the first one above!' : 'No results match your search.'}</p>
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>{['#','Name','DOB','Email','Glucose','Haemoglobin','Cholesterol','AI Remarks','Actions'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={p.id} onMouseEnter={e=>e.currentTarget.style.background='#f0fafa'} onMouseLeave={e=>e.currentTarget.style.background=''} style={{ transition:'background .15s' }}>
                  <td style={td}><span style={{ display:'inline-flex', width:'26px', height:'26px', background:'#f0fafa', border:'1px solid #ccfbf1', borderRadius:'50%', alignItems:'center', justifyContent:'center', fontSize:'.78rem', fontWeight:700, color:'#0d6e6e' }}>{i+1}</span></td>
                  <td style={td}><strong style={{ fontSize:'.9rem' }}>{p.full_name}</strong></td>
                  <td style={td}><span style={{ background:'#f1f5f9', padding:'.2rem .65rem', borderRadius:'20px', fontSize:'.8rem', color:'#475569' }}>{p.dob}</span></td>
                  <td style={td}><a href={`mailto:${p.email}`} style={{ color:'#0d6e6e', textDecoration:'none', fontSize:'.85rem' }}>{p.email}</a></td>
                  <td style={td}><ValueBadge value={p.glucose}     low={70}  high={99}   unit="mg/dL" /></td>
                  <td style={td}><ValueBadge value={p.haemoglobin} low={12}  high={17.5} unit="g/dL"  /></td>
                  <td style={td}><ValueBadge value={p.cholesterol} low={0}   high={199}  unit="mg/dL" /></td>
                  <td style={{ ...td, maxWidth:'220px' }}>
                    <span onClick={() => setExpanded(expanded===p.id ? null : p.id)} style={{ fontSize:'.78rem', color:'#475569', lineHeight:1.6, cursor:'pointer', display:'block' }}>
                      {expanded===p.id ? p.remarks : (p.remarks||'').length>80 ? p.remarks.slice(0,80)+'… ' : p.remarks}
                      {(p.remarks||'').length>80 && <span style={{ color:'#0d6e6e', fontWeight:600 }}>{expanded===p.id?' less':' more'}</span>}
                    </span>
                  </td>
                  <td style={td}>
                    <div style={{ display:'flex', flexDirection:'column', gap:'.4rem' }}>
                      <button onClick={() => onEdit(p)}   style={{ padding:'.35rem .75rem', borderRadius:'6px', border:'1.5px solid #e2e8f0', background:'#f8fafc', cursor:'pointer', fontSize:'.78rem', fontWeight:600, color:'#334155' }}>✏️ Edit</button>
                      <button onClick={() => onDelete(p)} style={{ padding:'.35rem .6rem',  borderRadius:'6px', border:'1.5px solid #fecaca', background:'#fff5f5', cursor:'pointer', fontSize:'.82rem' }}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
