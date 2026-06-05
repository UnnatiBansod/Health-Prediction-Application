import PatientForm from './PatientForm'

export default function EditModal({ patient, onSubmit, onCancel, loading, errors }) {
  if (!patient) return null
  return (
    <div onClick={onCancel} style={{ position:'fixed', inset:0, background:'rgba(4,47,46,.6)', backdropFilter:'blur(4px)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
      <div onClick={e => e.stopPropagation()} style={{ width:'95%', maxWidth:'640px', maxHeight:'90vh', overflowY:'auto', animation:'popIn .25s ease' }}>
        <PatientForm initial={patient} onSubmit={onSubmit} onCancel={onCancel} loading={loading} errors={errors} />
      </div>
    </div>
  )
}
