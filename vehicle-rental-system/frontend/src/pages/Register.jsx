import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Input from '../components/Input';
import Button from '../components/Button';
import Alert from '../components/Alert';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CUSTOMER' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.post('/users/register', form);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={{ textAlign: 'center', marginBottom: '8px' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>🚗</div>
          <h1 style={s.title}>Join FlexiDrive</h1>
          <p style={s.sub}>Create your account and start driving</p>
        </div>
        <div style={s.card}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Alert type="error"   message={error}   />
            <Alert type="success" message={success} />
            <Input label="Full Name" placeholder="John Doe"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <Input label="Email address" type="email" placeholder="john@example.com"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            <Input label="Password" type="password" placeholder="••••••••"
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>Role</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} style={s.select}>
                <option value="CUSTOMER">Customer</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <Button type="submit" loading={loading}
              style={{ width: '100%', padding: '11px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', border: 'none' }}>
              Create Account
            </Button>
          </form>
        </div>
        <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' },
  container: { width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '20px' },
  title: { fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' },
  sub: { fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' },
  card: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '28px', boxShadow: 'var(--shadow-lg)' },
  select: { padding: '9px 12px', borderRadius: '7px', border: '1px solid var(--border)', fontSize: '14px', color: 'var(--text-primary)', background: 'var(--bg-input)', width: '100%', outline: 'none' },
};
