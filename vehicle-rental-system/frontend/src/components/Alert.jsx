export default function Alert({ type = 'error', message }) {
  if (!message) return null;
  const m = { error: { bg: 'var(--danger-bg)', color: 'var(--danger)', border: 'var(--danger-border)', icon: '✕' }, success: { bg: 'var(--success-bg)', color: 'var(--success)', border: 'var(--success-border)', icon: '✓' }, warning: { bg: 'var(--warning-bg)', color: 'var(--warning)', border: 'var(--warning-border)', icon: '!' } }[type];
  return (
    <div style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px', background: m.bg, color: m.color, border: `1px solid ${m.border}` }}>
      <span style={{ fontWeight: 700 }}>{m.icon}</span>{message}
    </div>
  );
}
