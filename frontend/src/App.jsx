import { useState, useEffect } from 'react'
import PatientForm  from './components/PatientForm'
import PatientTable from './components/PatientTable'
import StatsBar     from './components/StatsBar'
import EditModal    from './components/EditModal'
import DeleteModal  from './components/DeleteModal'
import { Toast, useToast } from './components/Toast'
import { fetchPatients, createPatient, updatePatient, deletePatient } from './api/patients'

export default function App() {
  const [patients,      setPatients]      = useState([])
  const [addLoading,    setAddLoading]    = useState(false)
  const [addErrors,     setAddErrors]     = useState([])
  const [editPatient,   setEditPatient]   = useState(null)
  const [editLoading,   setEditLoading]   = useState(false)
  const [editErrors,    setEditErrors]    = useState([])
  const [deleteTarget,  setDeleteTarget]  = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const { toast, show } = useToast()

  const load = async () => {
    try { setPatients(await fetchPatients()) }
    catch { show('Failed to load patients', 'error') }
  }

  useEffect(() => { load() }, [])

  const handleAdd = async (form) => {
    setAddLoading(true); setAddErrors([])
    try { await createPatient(form); await load(); show('✅ Patient added with AI health prediction!') }
    catch (err) { err.errors ? setAddErrors(err.errors) : show('Something went wrong.', 'error') }
    finally { setAddLoading(false) }
  }

  const handleEdit = async (form) => {
    setEditLoading(true); setEditErrors([])
    try { await updatePatient(editPatient.id, form); await load(); setEditPatient(null); show('✅ Record updated with fresh AI analysis!') }
    catch (err) { err.errors ? setEditErrors(err.errors) : show('Update failed.', 'error') }
    finally { setEditLoading(false) }
  }

  const handleDelete = async () => {
    setDeleteLoading(true)
    try { await deletePatient(deleteTarget.id); await load(); setDeleteTarget(null); show('🗑️ Patient record deleted.') }
    catch { show('Delete failed.', 'error') }
    finally { setDeleteLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
      {/* Header */}
      <header style={{ background:'linear-gradient(135deg,#042f2e 0%,#065f46 40%,#0d6e6e 100%)', padding:'0 2rem', position:'sticky', top:0, zIndex:100, boxShadow:'0 2px 20px rgba(0,0,0,.25)' }}>
        <div style={{ maxWidth:'1280px', margin:'0 auto', height:'70px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'.85rem' }}>
            <div style={{ width:'44px', height:'44px', background:'#0ea5a5', borderRadius:'12px', display:'grid', placeItems:'center', fontSize:'1.5rem', boxShadow:'0 4px 12px rgba(14,165,165,.4)' }}>🧬</div>
            <div>
              <div style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.5rem', color:'#fff', lineHeight:1 }}>(HPA)</div>
              <div style={{ fontSize:'.65rem', color:'rgba(255,255,255,.65)', letterSpacing:'.1em', textTransform:'uppercase', marginTop:'.15rem' }}>Health Prediction Application</div>
            </div>
          </div>
          <div style={{ background:'rgba(255,255,255,.1)', border:'1px solid rgba(255,255,255,.2)', color:'rgba(255,255,255,.9)', padding:'.35rem 1rem', borderRadius:'20px', fontSize:'.75rem', letterSpacing:'.06em', display:'flex', alignItems:'center', gap:'.5rem' }}>
            <span style={{ display:'inline-block', width:'7px', height:'7px', background:'#0ea5a5', borderRadius:'50%', boxShadow:'0 0 0 3px rgba(14,165,165,.3)', animation:'pulse 2s infinite' }} />
            Health Prediction Platform
          </div>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth:'1280px', margin:'0 auto', width:'100%', padding:'2rem 1.5rem', flex:1 }}>
        <StatsBar patients={patients} />
        <PatientForm initial={null} onSubmit={handleAdd} loading={addLoading} errors={addErrors} />
        <div style={{ height:'1.5rem' }} />
        <PatientTable patients={patients} onEdit={setEditPatient} onDelete={setDeleteTarget} />
      </main>

      <EditModal   patient={editPatient}  onSubmit={handleEdit}   onCancel={() => { setEditPatient(null); setEditErrors([]) }} loading={editLoading}   errors={editErrors} />
      <DeleteModal patient={deleteTarget} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)}                     loading={deleteLoading} />
      <Toast toast={toast} />
    </div>
  )
}
