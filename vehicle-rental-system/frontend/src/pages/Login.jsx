import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import Alert from '../components/Alert';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/users/login', form);
      login(data);
      navigate(data.role === 'ADMIN' ? '/admin/bookings' : '/vehicles');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.leftPanel}>
        <div style={s.leftContent}>
          <div className="animate-float" style={{ fontSize: '64px', marginBottom: '20px' }}>🚗</div>
          <h2 style={s.leftTitle}>Welcome Back!</h2>
          <p style={s.leftSub}>Your next drive is just a login away.</p>
          <div style={s.features}>
            {['✅ Instant vehicle booking', '🔒 Secure & encrypted', '📅 Flexible dates', '💳 Multiple payment modes'].map(f => (
              <div key={f} style={s.featureItem}>{f}</div>
            ))}
          </div>
        </div>
      </div>
      <div style={s.rightPanel}>
        <div className="animate-scaleIn" style={s.formBox}>
          <div style={{ marginBottom: '28px' }}>
            <h1 style={s.title}>Sign In</h1>
            <p style={s.sub}>Sign in to your FlexiDrive account</p>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Alert type="error" message={error} />
            <Input label="Email address" type="email" placeholder="john@example.com"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            <Input label="Password" type="password" placeholder="••••••••"
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            <Button type="submit" loading={loading}
              style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', border: 'none', borderRadius: '9px', fontSize: '15px' }}>
              Sign In →
            </Button>
          </form>
          <div style={{ height: '1px', background: 'var(--border)', margin: '20px 0' }} />
          <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', display: 'flex' },
  leftPanel: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#1e40af,#7c3aed)', padding: '60px' },
  leftContent: { maxWidth: '340px', textAlign: 'center' },
  leftTitle: { fontSize: '30px', fontWeight: 800, color: '#fff', marginBottom: '10px' },
  leftSub: { fontSize: '15px', color: 'rgba(255,255,255,0.8)', marginBottom: '32px', lineHeight: 1.6 },
  features: { display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left' },
  featureItem: { padding: '11px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.9)', fontSize: '14px', fontWeight: 500 },
  rightPanel: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)', padding: '60px 40px' },
  formBox: { width: '100%', maxWidth: '400px', background: 'var(--bg-card)', borderRadius: '20px', padding: '40px', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)' },
  title: { fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' },
  sub: { fontSize: '14px', color: 'var(--text-muted)' },
};
