export default function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>{label}</label>}
      <input {...props} style={{ padding: '9px 12px', borderRadius: '7px', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`, fontSize: '14px', color: 'var(--text-primary)', outline: 'none', background: 'var(--bg-input)', width: '100%', transition: 'border 0.15s', ...props.style }} />
      {error && <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>}
    </div>
  );
}
