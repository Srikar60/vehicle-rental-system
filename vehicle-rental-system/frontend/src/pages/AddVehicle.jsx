import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import Alert from '../components/Alert';

export default function AddVehicle() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ type: 'SUV', brand: '', model: '', pricePerDay: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.post('/vehicles', { ...form, pricePerDay: parseFloat(form.pricePerDay) });
      setSuccess('Vehicle added successfully!');
      setTimeout(() => navigate('/vehicles'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add vehicle');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={s.header}>
          <h1 style={s.title}>Add New Vehicle</h1>
          <p style={s.sub}>Fill in the details to add a vehicle to the fleet</p>
        </div>
        <Card>
          <form onSubmit={handleSubmit} style={s.form}>
            <Alert type="error" message={error} />
            <Alert type="success" message={success} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={s.label}>Vehicle Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={s.select}>
                {['SUV', 'Sedan', 'Hatchback', 'Truck', 'Van'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <Input label="Brand" placeholder="e.g. Toyota"
              value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} required />
            <Input label="Model" placeholder="e.g. Fortuner"
              value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} required />
            <Input label="Price Per Day (₹)" type="number" placeholder="e.g. 3000"
              value={form.pricePerDay} onChange={e => setForm({ ...form, pricePerDay: e.target.value })} required />
            <div style={s.actions}>
              <Button type="button" variant="secondary" onClick={() => navigate('/vehicles')}>Cancel</Button>
              <Button type="submit" loading={loading}>Add Vehicle</Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#f9fafb', padding: '40px 24px' },
  container: { maxWidth: '480px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' },
  header: {},
  title: { fontSize: '24px', fontWeight: 700, color: '#111827' },
  sub: { fontSize: '14px', color: '#6b7280', marginTop: '4px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  label: { fontSize: '13px', fontWeight: 500, color: '#374151' },
  select: { padding: '9px 12px', borderRadius: '7px', border: '1px solid #d1d5db', fontSize: '14px', background: '#fff' },
  actions: { display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' },
};
