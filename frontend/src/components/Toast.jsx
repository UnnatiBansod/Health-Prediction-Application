import { useState, useEffect } from 'react'

export function useToast() {
  const [toast, setToast] = useState(null)
  const show = (message, type = 'success') => setToast({ message, type, id: Date.now() })
  return { toast, show }
}

export function Toast({ toast }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!toast) return
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 3200)
    return () => clearTimeout(t)
  }, [toast])
  if (!toast) return null
  const colors = {
    success: { bg: '#042f2e', border: '#0ea5a5', icon: '✅' },
    error:   { bg: '#450a0a', border: '#ef4444', icon: '❌' },
  }
  const c = colors[toast.type] || colors.success
  return (
    <div style={{
      position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999,
      background: c.bg, borderLeft: `4px solid ${c.border}`,
      color: '#fff', padding: '.85rem 1.4rem', borderRadius: '10px',
      boxShadow: '0 8px 32px rgba(0,0,0,.35)', fontSize: '.88rem',
      fontFamily: 'Epilogue, sans-serif', fontWeight: 500,
      display: 'flex', alignItems: 'center', gap: '.6rem',
      transform: visible ? 'translateY(0)' : 'translateY(80px)',
      opacity: visible ? 1 : 0,
      transition: 'all .3s cubic-bezier(.34,1.56,.64,1)',
      maxWidth: '340px',
    }}>
      <span>{c.icon}</span><span>{toast.message}</span>
    </div>
  )
}
