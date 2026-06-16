export default function Button({ children, variant = 'primary', loading, style = {}, ...props }) {
  const base = { padding: '10px 20px', borderRadius: '7px', fontSize: '14px', fontWeight: 600, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.15s', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', opacity: loading ? 0.7 : 1 };
  const v = { primary: { background: 'var(--primary)', color: '#fff' }, secondary: { background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }, danger: { background: 'var(--danger)', color: '#fff' }, success: { background: 'var(--success)', color: '#fff' }, outline: { background: 'var(--bg-card)', color: 'var(--primary)', border: '1px solid var(--primary)' } };
  return <button style={{ ...base, ...v[variant], ...style }} disabled={loading} {...props}>{loading ? '⏳ Loading...' : children}</button>;
}
