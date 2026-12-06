export default function Card({ children, style = {} }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: '24px',
      boxShadow: 'var(--shadow)',
      ...style
    }}>
      {children}
    </div>
  )
}

