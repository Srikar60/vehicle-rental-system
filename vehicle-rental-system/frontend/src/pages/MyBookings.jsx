import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';

const SM = {
  CONFIRMED: { color: 'var(--success)', bg: 'var(--success-bg)', border: 'var(--success-border)', icon: '✅', stripe: '#16a34a' },
  PENDING:   { color: 'var(--warning)', bg: 'var(--warning-bg)', border: 'var(--warning-border)', icon: '⏳', stripe: '#d97706' },
  FAILED:    { color: 'var(--danger)',  bg: 'var(--danger-bg)',  border: 'var(--danger-border)',  icon: '❌', stripe: '#dc2626' },
};

const days = (s, e) => s && e ? Math.ceil((new Date(e) - new Date(s)) / 86400000) : 0;

export default function MyBookings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings]     = useState([]);
  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(true);
  const [filter, setFilter]         = useState('ALL');
  const [search, setSearch]         = useState('');
  const [sortBy, setSortBy]         = useState('newest');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    api.get(`/bookings/user/${user.userId}`)
      .then(r => setBookings(r.data))
      .catch(e => setError(e.response?.data?.error || 'Failed to load bookings'))
      .finally(() => setLoading(false));
  }, [user.userId]);

  const stats = {
    total:      bookings.length,
    confirmed:  bookings.filter(b => b.status === 'CONFIRMED').length,
    pending:    bookings.filter(b => b.status === 'PENDING').length,
    failed:     bookings.filter(b => b.status === 'FAILED').length,
    totalSpent: bookings.filter(b => b.status === 'CONFIRMED').reduce((s, b) => s + (b.totalAmount || 0), 0),
  };

  const filtered = bookings
    .filter(b => filter === 'ALL' || b.status === filter)
    .filter(b => !search || String(b.id).includes(search) || String(b.vehicleId).includes(search))
    .sort((a, b) => sortBy === 'newest' ? b.id - a.id : sortBy === 'oldest' ? a.id - b.id : sortBy === 'amount-hi' ? b.totalAmount - a.totalAmount : a.totalAmount - b.totalAmount);

  if (loading) return (
    <div style={s.page}>
      <div style={s.statCards}>{[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '14px' }} />)}</div>
      {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '14px', marginBottom: '10px' }} />)}
    </div>
  );

  return (
    <div style={s.page}>
      <div className="animate-fadeInUp" style={s.header}>
        <div>
          <h1 style={s.title}>My Bookings</h1>
          <p style={s.sub}>Track all your vehicle reservations</p>
        </div>
        <button onClick={() => navigate('/vehicles')} style={s.newBtn}>+ New Booking</button>
      </div>

      {/* Alert banners */}
      {stats.pending > 0 && (
        <div style={{ ...s.banner, background: 'var(--warning-bg)', border: '1px solid var(--warning-border)' }}>
          <span>⏳</span>
          <div style={{ flex: 1 }}>
            <b style={{ color: 'var(--warning)' }}>{stats.pending} Pending Booking{stats.pending > 1 ? 's' : ''}</b>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Awaiting payment confirmation.</p>
          </div>
          <button onClick={() => setFilter('PENDING')} style={{ ...s.bannerBtn, color: 'var(--warning)', borderColor: 'var(--warning-border)' }}>View →</button>
        </div>
      )}
      {stats.failed > 0 && (
        <div style={{ ...s.banner, background: 'var(--danger-bg)', border: '1px solid var(--danger-border)' }}>
          <span>❌</span>
          <div style={{ flex: 1 }}>
            <b style={{ color: 'var(--danger)' }}>{stats.failed} Failed Booking{stats.failed > 1 ? 's' : ''}</b>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Payment failed. Please try rebooking.</p>
          </div>
          <button onClick={() => navigate('/vehicles')} style={{ ...s.bannerBtn, color: 'var(--danger)', borderColor: 'var(--danger-border)' }}>Rebook →</button>
        </div>
      )}

      {/* Stats */}
      <div className="animate-fadeInUp delay-1" style={s.statCards}>
        {[
          { label: 'Total',      val: stats.total,                                  icon: '📋', tc: 'var(--primary)',   bg: 'var(--primary-light)' },
          { label: 'Confirmed',  val: stats.confirmed,                              icon: '✅', tc: 'var(--success)',   bg: 'var(--success-bg)' },
          { label: 'Pending',    val: stats.pending,                                icon: '⏳', tc: 'var(--warning)',   bg: 'var(--warning-bg)' },
          { label: 'Failed',     val: stats.failed,                                 icon: '❌', tc: 'var(--danger)',    bg: 'var(--danger-bg)' },
          { label: 'Total Spent',val: `₹${stats.totalSpent.toLocaleString()}`,      icon: '💳', tc: 'var(--secondary)', bg: '#fdf4ff' },
        ].map(({ label, val, icon, tc, bg }) => (
          <div key={label} style={{ ...s.statCard, background: bg }}
            onClick={() => ['Total','Total Spent'].includes(label) ? setFilter('ALL') : setFilter(label.toUpperCase())}>
            <span style={{ fontSize: '20px' }}>{icon}</span>
            <div style={{ fontSize: '22px', fontWeight: 800, color: tc }}>{val}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</div>
          </div>
        ))}
      </div>

      <Alert type="error" message={error} />

      {/* Toolbar */}
      {bookings.length > 0 && (
        <div className="animate-fadeInUp delay-2" style={s.toolbar}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['ALL','CONFIRMED','PENDING','FAILED'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{ ...s.filterTab, ...(filter === f ? s.filterTabActive : {}) }}>
                {f === 'ALL' ? `All (${bookings.length})` : `${SM[f]?.icon} ${f} (${bookings.filter(b => b.status === f).length})`}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input placeholder="🔍 Booking/Vehicle ID..." value={search}
              onChange={e => setSearch(e.target.value)} style={s.searchBox} />
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={s.sortSel}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount-hi">Amount: High → Low</option>
              <option value="amount-lo">Amount: Low → High</option>
            </select>
          </div>
        </div>
      )}

      {/* Empty */}
      {filtered.length === 0 && !error && (
        <div style={s.empty}>
          <div style={{ fontSize: '52px' }}>{filter === 'PENDING' ? '⏳' : filter === 'FAILED' ? '❌' : '📋'}</div>
          <h3 style={{ color: 'var(--text-primary)', marginTop: '12px', fontWeight: 700 }}>
            {filter !== 'ALL' ? `No ${filter.toLowerCase()} bookings` : 'No bookings yet'}
          </h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>
            {filter !== 'ALL' ? 'Great! Nothing here.' : 'Start exploring our fleet!'}
          </p>
          {filter === 'ALL' && (
            <button onClick={() => navigate('/vehicles')} style={s.explorBtn}>Browse Vehicles →</button>
          )}
        </div>
      )}

      {/* Booking Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filtered.map((b, i) => {
          const meta = SM[b.status] || { color: 'var(--text-muted)', bg: 'var(--bg-tertiary)', border: 'var(--border)', icon: '•', stripe: '#9ca3af' };
          const d = days(b.startDate, b.endDate);
          const isExp = expandedId === b.id;
          return (
            <div key={b.id} className={`animate-fadeInUp delay-${Math.min(i+1,5)}`}
              style={{ ...s.card, boxShadow: isExp ? '0 4px 20px rgba(37,99,235,0.12)' : 'var(--shadow-card)' }}>
              <div style={{ width: '5px', background: meta.stripe, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={s.cardMain} onClick={() => setExpandedId(isExp ? null : b.id)}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)' }}>Booking #{b.id}</span>
                      <span style={{ ...s.badge, background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}>{meta.icon} {b.status}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: 'var(--text-muted)' }}>
                      <span>🚗 Vehicle #{b.vehicleId}</span>
                      <span>📅 {b.startDate} → {b.endDate}</span>
                      <span>🕐 {d} days</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>₹{b.totalAmount?.toLocaleString()}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-faint)' }}>Total Paid</div>
                    <div style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 600, marginTop: '4px' }}>{isExp ? '▲ Less' : '▼ Details'}</div>
                  </div>
                </div>

                {isExp && (
                  <div className="animate-fadeIn" style={{ padding: '0 20px 20px' }}>
                    <div style={{ height: '1px', background: 'var(--border)', marginBottom: '16px' }} />
                    {/* Status info */}
                    <div style={{ padding: '10px 14px', borderRadius: '8px', background: meta.bg, border: `1px solid ${meta.border}`, fontSize: '13px', color: meta.color, marginBottom: '16px' }}>
                      {b.status === 'CONFIRMED' && '✅ Booking confirmed! Show this booking ID at pickup.'}
                      {b.status === 'PENDING'   && '⏳ Your booking is being processed. No action needed.'}
                      {b.status === 'FAILED'    && '❌ Payment failed. Please try rebooking.'}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: '12px' }}>
                      {[['📋 Booking', [['Booking ID',`#${b.id}`],['Vehicle ID',`#${b.vehicleId}`],['Duration',`${d} days`],['Status',b.status]]],
                        ['📅 Dates',   [['Start',b.startDate],['End',b.endDate],['Days',d]]],
                        ['💳 Payment', [['Per day',d > 0 ? `₹${Math.round(b.totalAmount/d).toLocaleString()}` : '—'],['Days',`× ${d}`],['Total',`₹${b.totalAmount?.toLocaleString()}`]]]
                      ].map(([title, rows]) => (
                        <div key={title} style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '14px', border: '1px solid var(--border)' }}>
                          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>{title}</div>
                          {rows.map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                              <span>{k}</span><strong style={{ color: 'var(--text-primary)' }}>{v}</strong>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                    {b.status === 'FAILED' && (
                      <button onClick={() => navigate('/vehicles')} style={{ marginTop: '14px', padding: '10px 20px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg,#dc2626,#b91c1c)', color: '#fff', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>
                        🔄 Rebook a Vehicle
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const s = {
  page: { padding: '40px 60px', maxWidth: '960px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' },
  title: { fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' },
  sub: { fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' },
  newBtn: { padding: '10px 20px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 600, fontSize: '14px', cursor: 'pointer' },
  banner: { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 18px', borderRadius: '12px', marginBottom: '12px' },
  bannerBtn: { padding: '6px 14px', borderRadius: '7px', border: '1px solid', background: 'transparent', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' },
  statCards: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: '12px', marginBottom: '20px' },
  statCard: { padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '4px', cursor: 'pointer', transition: 'transform 0.15s' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '10px', flexWrap: 'wrap' },
  filterTab: { padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 500, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.15s' },
  filterTabActive: { background: 'var(--primary-light)', color: 'var(--primary)', borderColor: 'var(--primary-border)', fontWeight: 600 },
  searchBox: { padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', width: '200px', outline: 'none', background: 'var(--bg-input)', color: 'var(--text-primary)' },
  sortSel: { padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--bg-card)', color: 'var(--text-primary)', outline: 'none' },
  card: { background: 'var(--bg-card)', borderRadius: '14px', border: '1px solid var(--border)', overflow: 'hidden', display: 'flex', transition: 'box-shadow 0.2s' },
  cardMain: { padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', gap: '16px', flexWrap: 'wrap' },
  badge: { padding: '3px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 },
  empty: { textAlign: 'center', padding: '80px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  explorBtn: { marginTop: '16px', padding: '11px 24px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 600, fontSize: '14px', cursor: 'pointer' },
};
