import { useEffect, useState, useRef } from 'react';
import api from '../api/axios';

const SM = {
  CONFIRMED: { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', icon: '✅' },
  PENDING:   { bg: '#fffbeb', color: '#d97706', border: '#fde68a', icon: '⏳' },
  FAILED:    { bg: '#fef2f2', color: '#dc2626', border: '#fecaca', icon: '❌' },
};

function StatusBadge({ status }) {
  const m = SM[status] || { bg: 'var(--bg-tertiary)', color: 'var(--text-muted)', border: 'var(--border)', icon: '•' };
  return (
    <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, background: m.bg, color: m.color, border: `1px solid ${m.border}` }}>
      {m.icon} {status}
    </span>
  );
}

export default function AdminBookings() {
  const [users, setUsers]               = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [bookings, setBookings]         = useState([]);
  const [singleBooking, setSingleBooking] = useState(null);
  const [bookingId, setBookingId]       = useState('');
  const [error, setError]               = useState('');
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [searchUser, setSearchUser]     = useState('');
  const [expandedId, setExpandedId]     = useState(null);
  const debounceRef = useRef(null);

  // Load all customers on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('http://localhost:8080/users/customers', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]))
      .finally(() => setLoadingUsers(false));
  }, []);

  const fetchBookingsByUser = async (user) => {
    setSelectedUser(user);
    setSingleBooking(null);
    setBookingId('');
    setError('');
    setLoadingBookings(true);
    try {
      const { data } = await api.get(`/bookings/user/${user.id}`);
      setBookings(Array.isArray(data) ? data : [data]);
    } catch (err) {
      setError(err.response?.data?.error || 'No bookings found for this user');
      setBookings([]);
    } finally { setLoadingBookings(false); }
  };

  const fetchByBookingId = async (val) => {
    if (!val) { setSingleBooking(null); return; }
    setLoadingBookings(true); setError(''); setBookings([]);
    try {
      const { data } = await api.get(`/bookings/${val}`);
      setSingleBooking(data);
      setSelectedUser(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking not found');
      setSingleBooking(null);
    } finally { setLoadingBookings(false); }
  };

  const handleBookingIdChange = (val) => {
    if (val !== '' && (isNaN(val) || Number(val) < 0)) return;
    setBookingId(val);
    clearTimeout(debounceRef.current);
    if (val) debounceRef.current = setTimeout(() => fetchByBookingId(val), 500);
    else { setSingleBooking(null); setError(''); }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchUser.toLowerCase()) ||
    String(u.id).includes(searchUser)
  );

  const allBookings = singleBooking ? [singleBooking] : bookings;
  const stats = {
    total:     allBookings.length,
    confirmed: allBookings.filter(b => b.status === 'CONFIRMED').length,
    pending:   allBookings.filter(b => b.status === 'PENDING').length,
    failed:    allBookings.filter(b => b.status === 'FAILED').length,
    revenue:   allBookings.filter(b => b.status === 'CONFIRMED').reduce((s, b) => s + (b.totalAmount || 0), 0),
  };

  return (
    <div style={s.page}>
      {/* Header */}
      <div className="animate-fadeInUp" style={s.header}>
        <div>
          <h1 style={s.title}>Booking Management</h1>
          <p style={s.sub}>View all registered customers and their bookings</p>
        </div>
        <div style={s.adminBadge}>👑 Admin Panel</div>
      </div>

      <div style={s.layout}>
        {/* ── Left: Users List ── */}
        <div className="animate-slideLeft" style={s.userPanel}>
          <div style={s.panelHeader}>
            <div style={s.panelTitle}>👥 Registered Customers</div>
            <span style={s.userCount}>{users.length}</span>
          </div>
          <input placeholder="🔍 Search customers..."
            value={searchUser} onChange={e => setSearchUser(e.target.value)}
            style={s.searchInput} />

          {loadingUsers ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: '64px', borderRadius: '10px' }} />)}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div style={s.noUsers}>No users found</div>
          ) : (
            <div style={s.userList}>
              {filteredUsers.map(u => (
                <div key={u.id} onClick={() => fetchBookingsByUser(u)}
                  style={{ ...s.userCard, ...(selectedUser?.id === u.id ? s.userCardActive : {}) }}>
                  <div style={{ ...s.userAvatar, background: u.role === 'ADMIN' ? '#ede9fe' : 'var(--primary-light)', color: u.role === 'ADMIN' ? '#7c3aed' : 'var(--primary)' }}>
                    {u.role === 'ADMIN' ? '👑' : '👤'}
                  </div>
                  <div style={s.userInfo}>
                    <div style={s.userName}>{u.name}</div>
                    <div style={s.userEmail}>{u.email}</div>
                  </div>
                  <div style={s.userMeta}>
                    <span style={{ ...s.roleBadge, background: u.role === 'ADMIN' ? '#ede9fe' : 'var(--primary-light)', color: u.role === 'ADMIN' ? '#7c3aed' : 'var(--primary)' }}>
                      {u.role}
                    </span>
                    <span style={s.userId}>#{u.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Right: Bookings ── */}
        <div className="animate-slideRight" style={s.bookingsPanel}>
          {/* Booking ID search */}
          <div style={s.bookingSearchBar}>
            <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>🎫 Quick search by Booking ID:</span>
            <input type="number" placeholder="Enter booking ID..."
              value={bookingId} onChange={e => handleBookingIdChange(e.target.value)}
              min="0" style={s.bookingIdInput} />
          </div>

          {/* No selection state */}
          {!selectedUser && !singleBooking && !error && (
            <div style={s.emptyState}>
              <div style={{ fontSize: '52px', marginBottom: '16px' }}>👈</div>
              <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>Select a User</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                Click any user from the left panel to view their bookings,<br />
                or search directly by Booking ID above.
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{ padding: '14px 18px', borderRadius: '10px', background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger)', fontSize: '14px', marginBottom: '16px' }}>
              ❌ {error}
            </div>
          )}

          {/* Selected user header */}
          {selectedUser && (
            <div style={s.selectedUserBar}>
              <div style={s.selectedUserInfo}>
                <div style={{ ...s.userAvatar, width: '40px', height: '40px', fontSize: '18px', background: 'var(--primary-light)', color: 'var(--primary)' }}>👤</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)' }}>{selectedUser.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{selectedUser.email} · ID #{selectedUser.id}</div>
                </div>
              </div>
              <button onClick={() => { setSelectedUser(null); setBookings([]); setError(''); }} style={s.clearBtn}>✕ Clear</button>
            </div>
          )}

          {/* Stats row */}
          {allBookings.length > 0 && (
            <div style={s.statsRow}>
              {[
                { label: 'Total',     val: stats.total,                             icon: '🎫', color: 'var(--primary)' },
                { label: 'Confirmed', val: stats.confirmed,                         icon: '✅', color: 'var(--success)' },
                { label: 'Pending',   val: stats.pending,                           icon: '⏳', color: 'var(--warning)' },
                { label: 'Failed',    val: stats.failed,                            icon: '❌', color: 'var(--danger)' },
                { label: 'Revenue',   val: `₹${stats.revenue.toLocaleString()}`,    icon: '💰', color: '#7c3aed' },
              ].map(({ label, val, icon, color }) => (
                <div key={label} style={s.statCard}>
                  <span style={{ fontSize: '18px' }}>{icon}</span>
                  <span style={{ fontSize: '18px', fontWeight: 800, color }}>{val}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{label}</span>
                </div>
              ))}
            </div>
          )}

          {/* Loading */}
          {loadingBookings && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '12px' }} />)}
            </div>
          )}

          {/* Bookings list */}
          {!loadingBookings && allBookings.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {allBookings.map((b, i) => {
                const days = b.startDate && b.endDate
                  ? Math.ceil((new Date(b.endDate) - new Date(b.startDate)) / 86400000) : 0;
                const isExp = expandedId === b.id;
                return (
                  <div key={b.id} className={`animate-fadeInUp delay-${Math.min(i+1,5)}`}
                    style={{ ...s.bookingCard, boxShadow: isExp ? '0 4px 16px rgba(37,99,235,0.1)' : 'var(--shadow-card)' }}>
                    <div style={s.bookingMain} onClick={() => setExpandedId(isExp ? null : b.id)}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>Booking #{b.id}</span>
                          <StatusBadge status={b.status} />
                          {b.paymentMode && (
                            <span style={{ fontSize: '11px', color: 'var(--text-faint)', background: 'var(--bg-tertiary)', padding: '2px 8px', borderRadius: '10px' }}>
                              {b.paymentMode}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '12px', color: 'var(--text-muted)' }}>
                          <span>👤 User #{b.userId}</span>
                          <span>🚗 Vehicle #{b.vehicleId}</span>
                          <span>📅 {b.startDate} → {b.endDate}</span>
                          <span>🕐 {days} days</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>₹{b.totalAmount?.toLocaleString()}</div>
                        <div style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 600, marginTop: '4px' }}>{isExp ? '▲' : '▼'} Details</div>
                      </div>
                    </div>

                    {/* Expanded detail */}
                    {isExp && (
                      <div className="animate-fadeIn" style={{ padding: '0 18px 16px', borderTop: '1px solid var(--border)', paddingTop: '14px', marginTop: '2px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '10px' }}>
                          {[
                            ['Booking ID',    `#${b.id}`],
                            ['User ID',       `#${b.userId}`],
                            ['Vehicle ID',    `#${b.vehicleId}`],
                            ['Start Date',    b.startDate],
                            ['End Date',      b.endDate],
                            ['Duration',      `${days} days`],
                            ['Payment Mode',  b.paymentMode || 'CARD'],
                            ['Total Amount',  `₹${b.totalAmount?.toLocaleString()}`],
                          ].map(([k, v]) => (
                            <div key={k} style={{ background: 'var(--bg-secondary)', borderRadius: '8px', padding: '10px 12px' }}>
                              <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>{k}</div>
                              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{v}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* No bookings found */}
          {!loadingBookings && selectedUser && allBookings.length === 0 && !error && (
            <div style={s.emptyState}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>📋</div>
              <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>No Bookings Yet</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{selectedUser.name} hasn't made any bookings.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { padding: '32px 48px', maxWidth: '1300px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' },
  title: { fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' },
  sub: { fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' },
  adminBadge: { padding: '8px 18px', borderRadius: '20px', fontSize: '13px', fontWeight: 600, background: '#ede9fe', color: '#7c3aed', border: '1px solid #ddd6fe' },

  layout: { display: 'flex', gap: '24px', alignItems: 'flex-start' },

  // User panel
  userPanel: { width: '300px', flexShrink: 0, background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-card)', position: 'sticky', top: '80px' },
  panelHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' },
  panelTitle: { fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' },
  userCount: { fontSize: '12px', fontWeight: 600, background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '99px' },
  searchInput: { width: '100%', padding: '10px 14px', border: 'none', borderBottom: '1px solid var(--border)', fontSize: '13px', background: 'var(--bg-input)', color: 'var(--text-primary)', outline: 'none' },
  userList: { maxHeight: '600px', overflowY: 'auto' },
  userCard: { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', borderBottom: '1px solid var(--border-light)', cursor: 'pointer', transition: 'background 0.15s' },
  userCardActive: { background: 'var(--primary-light)', borderLeft: '3px solid var(--primary)' },
  userAvatar: { width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 },
  userInfo: { flex: 1, minWidth: 0 },
  userName: { fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userEmail: { fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userMeta: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px', flexShrink: 0 },
  roleBadge: { fontSize: '10px', fontWeight: 600, padding: '2px 7px', borderRadius: '99px' },
  userId: { fontSize: '10px', color: 'var(--text-faint)' },
  noUsers: { padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' },

  // Bookings panel
  bookingsPanel: { flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' },
  bookingSearchBar: { display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-card)', borderRadius: '12px', padding: '14px 18px', border: '1px solid var(--border)', flexWrap: 'wrap' },
  bookingIdInput: { padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', background: 'var(--bg-input)', color: 'var(--text-primary)', outline: 'none', width: '200px' },
  emptyState: { background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border)', padding: '60px 20px', textAlign: 'center' },
  selectedUserBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--primary-light)', border: '1px solid var(--primary-border)', borderRadius: '12px', padding: '12px 18px' },
  selectedUserInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
  clearBtn: { padding: '5px 12px', borderRadius: '6px', border: '1px solid var(--primary-border)', background: 'transparent', color: 'var(--primary)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' },
  statsRow: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
  statCard: { flex: 1, minWidth: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', padding: '12px', background: 'var(--bg-card)', borderRadius: '10px', border: '1px solid var(--border)' },
  bookingCard: { background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden', transition: 'box-shadow 0.2s' },
  bookingMain: { padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', gap: '12px', flexWrap: 'wrap' },
};
