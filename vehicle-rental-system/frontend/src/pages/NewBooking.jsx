import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

const today = new Date().toISOString().split('T')[0];
const typeIcon = (t) => ({ SUV: '🚙', Sedan: '🚗', Hatchback: '🚘', Truck: '🚛', Van: '🚐' }[t] || '🚗');

const PAYMENT_MODES = [
  { value: 'CARD',        icon: '💳', label: 'Credit / Debit Card',  desc: 'Visa, Mastercard, Rupay' },
  { value: 'UPI',         icon: '📱', label: 'UPI',                  desc: 'GPay, PhonePe, Paytm' },
  { value: 'NET_BANKING', icon: '🏦', label: 'Net Banking',          desc: 'All major banks' },
  { value: 'CASH',        icon: '💵', label: 'Cash',                 desc: 'Pay at pickup' },
];

export default function NewBooking() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const vehicle = state?.vehicle;

  const [form, setForm]           = useState({ startDate: '', endDate: '', paymentMode: 'CARD' });
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  if (!vehicle) { navigate('/vehicles'); return null; }

  const days = form.startDate && form.endDate
    ? Math.max(0, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / 86400000))
    : 0;
  const total    = days * vehicle.pricePerDay;
  const isValid  = form.startDate && form.endDate && days > 0 && form.paymentMode;
  const selected = PAYMENT_MODES.find(p => p.value === form.paymentMode);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) { setError('Please fill in all fields.'); return; }
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/bookings', {
        userId: parseInt(user.userId),
        vehicleId: vehicle.id,
        startDate: form.startDate,
        endDate: form.endDate,
        paymentMode: form.paymentMode,
      });
      setConfirmed(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    } finally { setLoading(false); }
  };

  // ── Success Screen ──
  if (confirmed) return (
    <div style={s.successPage}>
      <div className="animate-scaleIn" style={s.successBox}>
        <div style={{ fontSize: '64px', marginBottom: '12px' }}>
          {confirmed.status === 'CONFIRMED' ? '🎉' : confirmed.status === 'PENDING' ? '⏳' : '❌'}
        </div>
        <h2 style={{ ...s.successTitle, color: confirmed.status === 'CONFIRMED' ? 'var(--success)' : confirmed.status === 'PENDING' ? 'var(--warning)' : 'var(--danger)' }}>
          Booking {confirmed.status}!
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '14px' }}>
          {confirmed.status === 'CONFIRMED' && 'Your vehicle has been reserved and payment is successful.'}
          {confirmed.status === 'PENDING'   && 'Your booking is pending. Cash payment will be collected at pickup.'}
          {confirmed.status === 'FAILED'    && 'Payment failed. Please try booking again with a different payment mode.'}
        </p>
        <div style={s.successDetails}>
          {[
            ['Booking ID',   `#${confirmed.id}`],
            ['Vehicle',      `${vehicle.brand} ${vehicle.model}`],
            ['Dates',        `${confirmed.startDate} → ${confirmed.endDate}`],
            ['Duration',     `${days} days`],
            ['Payment Mode', selected?.label],
            ['Total Paid',   `₹${confirmed.totalAmount?.toLocaleString()}`],
            ['Status',       confirmed.status],
          ].map(([k, v]) => (
            <div key={k} style={s.successRow}>
              <span style={{ color: 'var(--text-muted)' }}>{k}</span>
              <span style={{
                fontWeight: 600,
                color: k === 'Total Paid' ? 'var(--primary)' : k === 'Status' ? 'var(--success)' : 'var(--text-primary)',
                fontSize: k === 'Total Paid' ? '16px' : '14px'
              }}>{v}</span>
            </div>
          ))}
        </div>
        <button onClick={() => navigate('/bookings')} style={s.successBtn}>View My Bookings →</button>
        {confirmed.status === 'FAILED'
          ? <button onClick={() => navigate('/vehicles')} style={{ ...s.successBtnOutline, borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', color: 'var(--danger)' }}>🔄 Try Again</button>
          : <button onClick={() => navigate('/vehicles')} style={s.successBtnOutline}>Book Another Vehicle</button>
        }
      </div>
    </div>
  );

  return (
    <div style={s.page}>
      <div style={s.container}>
        <button onClick={() => navigate('/vehicles')} style={s.backBtn}>← Back to Vehicles</button>
        <h1 style={s.title}>Complete Your Booking</h1>

        <div style={s.layout}>
          {/* Left side */}
          <div style={s.leftSide}>
            {/* Vehicle card */}
            <div style={s.vehicleCard}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ fontSize: '36px' }}>{typeIcon(vehicle.type)}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text-primary)' }}>{vehicle.brand} {vehicle.model}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{vehicle.type}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--primary)' }}>₹{vehicle.pricePerDay?.toLocaleString()}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-faint)' }}>per day</div>
              </div>
            </div>

            {/* Dates */}
            <div style={s.card}>
              <div style={s.cardTitle}>📅 Select Dates</div>
              <div style={s.dateGrid}>
                <div style={s.dateField}>
                  <label style={s.label}>Start Date</label>
                  <input type="date" min={today} value={form.startDate}
                    onChange={e => setForm({ ...form, startDate: e.target.value, endDate: '' })}
                    style={s.dateInput} required />
                </div>
                <div style={s.dateField}>
                  <label style={s.label}>End Date</label>
                  <input type="date" min={form.startDate || today} value={form.endDate}
                    onChange={e => setForm({ ...form, endDate: e.target.value })}
                    style={s.dateInput} required />
                </div>
              </div>
              {form.startDate && form.endDate && days === 0 && (
                <p style={{ fontSize: '12px', color: 'var(--danger)', marginTop: '8px' }}>
                  ⚠ End date must be after start date
                </p>
              )}
            </div>

            {/* Payment Mode */}
            <div style={s.card}>
              <div style={s.cardTitle}>💳 Payment Mode</div>
              <div style={s.paymentGrid}>
                {PAYMENT_MODES.map(({ value, icon, label, desc }) => (
                  <div key={value} onClick={() => setForm({ ...form, paymentMode: value })}
                    style={{ ...s.paymentOption, ...(form.paymentMode === value ? s.paymentOptionActive : {}) }}>
                    <span style={{ fontSize: '24px' }}>{icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{label}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{desc}</div>
                    </div>
                    <div style={{ ...s.radioCircle, ...(form.paymentMode === value ? s.radioCircleActive : {}) }}>
                      {form.paymentMode === value && <div style={s.radioDot} />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Alert type="error" message={error} />
          </div>

          {/* Right — Order Summary */}
          <div style={s.rightSide}>
            <div style={s.summaryCard}>
              <div style={s.summaryHeader}>Order Summary</div>
              <div style={s.summaryBody}>
                <div style={s.summaryVehicle}>
                  <span style={{ fontSize: '28px' }}>{typeIcon(vehicle.type)}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>{vehicle.brand} {vehicle.model}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{vehicle.type}</div>
                  </div>
                </div>

                <div style={s.summaryRows}>
                  <div style={s.summaryRow}><span>Price/day</span><span>₹{vehicle.pricePerDay?.toLocaleString()}</span></div>
                  <div style={s.summaryRow}>
                    <span>Duration</span>
                    <span style={{ color: days > 0 ? 'var(--text-primary)' : 'var(--text-faint)' }}>
                      {days > 0 ? `${days} days` : '—'}
                    </span>
                  </div>
                  <div style={s.summaryRow}>
                    <span>Payment</span>
                    <span>{selected ? `${selected.icon} ${selected.label}` : '—'}</span>
                  </div>
                </div>

                <div style={s.totalRow}>
                  <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)' }}>Total</span>
                  <span style={{ fontSize: '26px', fontWeight: 800, color: 'var(--primary)' }}>
                    {days > 0 ? `₹${total.toLocaleString()}` : '—'}
                  </span>
                </div>

                {/* Progress bar */}
                {days > 0 && (
                  <div style={{ height: '5px', background: 'var(--border)', borderRadius: '99px', overflow: 'hidden', marginTop: '4px' }}>
                    <div style={{ height: '100%', width: `${Math.min((days / 30) * 100, 100)}%`, background: 'linear-gradient(90deg,#2563eb,#7c3aed)', borderRadius: '99px', transition: 'width 0.4s' }} />
                  </div>
                )}

                <button onClick={handleSubmit} disabled={!isValid || loading}
                  style={{ ...s.confirmBtn, opacity: (!isValid || loading) ? 0.6 : 1, cursor: (!isValid || loading) ? 'not-allowed' : 'pointer' }}>
                  {loading ? '⏳ Processing...' : `✅ Confirm & Pay${days > 0 ? ` · ₹${total.toLocaleString()}` : ''}`}
                </button>

                <p style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-faint)', marginTop: '8px' }}>
                  🔒 100% Secure & Encrypted
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: 'var(--bg-secondary)', padding: '40px 40px' },
  container: { maxWidth: '1000px', margin: '0 auto' },
  backBtn: { background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '14px', cursor: 'pointer', marginBottom: '16px', padding: 0 },
  title: { fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '24px' },
  layout: { display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' },
  leftSide: { flex: 2, minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '16px' },
  rightSide: { flex: 1, minWidth: '280px', position: 'sticky', top: '80px' },

  vehicleCard: { background: 'var(--bg-card)', borderRadius: '14px', border: '1px solid var(--border)', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: 'var(--shadow-card)' },
  card: { background: 'var(--bg-card)', borderRadius: '14px', border: '1px solid var(--border)', padding: '20px', boxShadow: 'var(--shadow-card)' },
  cardTitle: { fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' },
  dateGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  dateField: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' },
  dateInput: { padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', width: '100%', background: 'var(--bg-input)', color: 'var(--text-primary)' },

  paymentGrid: { display: 'flex', flexDirection: 'column', gap: '10px' },
  paymentOption: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '10px', border: '1.5px solid var(--border)', cursor: 'pointer', transition: 'all 0.15s', background: 'var(--bg-input)' },
  paymentOptionActive: { borderColor: 'var(--primary)', background: 'var(--primary-light)' },
  radioCircle: { width: '18px', height: '18px', borderRadius: '50%', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  radioCircleActive: { borderColor: 'var(--primary)' },
  radioDot: { width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)' },

  summaryCard: { background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' },
  summaryHeader: { padding: '16px 22px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, fontSize: '15px' },
  summaryBody: { padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '16px' },
  summaryVehicle: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '10px' },
  summaryRows: { display: 'flex', flexDirection: 'column', gap: '10px' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-secondary)' },
  totalRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid var(--border)', paddingTop: '14px' },
  confirmBtn: { width: '100%', padding: '13px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, fontSize: '14px', transition: 'all 0.2s' },

  successPage: { minHeight: '100vh', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' },
  successBox: { background: 'var(--bg-card)', borderRadius: '20px', padding: '48px 40px', maxWidth: '480px', width: '100%', textAlign: 'center', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)' },
  successTitle: { fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' },
  successDetails: { background: 'var(--bg-secondary)', borderRadius: '12px', padding: '20px', textAlign: 'left', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '10px' },
  successRow: { display: 'flex', justifyContent: 'space-between', fontSize: '14px' },
  successBtn: { width: '100%', padding: '13px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, fontSize: '14px', cursor: 'pointer', marginBottom: '10px' },
  successBtnOutline: { width: '100%', padding: '12px', borderRadius: '10px', border: '1.5px solid var(--primary-border)', background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 600, fontSize: '14px', cursor: 'pointer' },
};
