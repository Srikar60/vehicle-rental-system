import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [hoveredLogout, setHoveredLogout] = useState(false);

  const isActive = (path) => location.pathname.startsWith(path);
  const linkStyle = (path) => ({
    padding: '6px 14px', borderRadius: '7px', fontSize: '14px', fontWeight: 500,
    textDecoration: 'none', transition: 'all 0.15s',
    background: isActive(path) ? 'var(--primary-light)' : 'transparent',
    color: isActive(path) ? 'var(--primary)' : 'var(--text-muted)',
  });

  return (
    <nav style={s.nav}>
      <div style={s.left}>
        <Link to="/" style={s.brand}>
          <span style={{ fontSize: '22px' }}>🚗</span>
          <span style={s.brandText}>FlexiDrive</span>
        </Link>
        {user && (
          <div style={s.links}>
            <Link to="/vehicles" style={linkStyle('/vehicles')}>Vehicles</Link>
            {user.role === 'CUSTOMER' && <Link to="/bookings" style={linkStyle('/bookings')}>My Bookings</Link>}
            {user.role === 'ADMIN' && <>
              <Link to="/admin/bookings" style={linkStyle('/admin/bookings')}>All Bookings</Link>
              <Link to="/admin/vehicles/add" style={linkStyle('/admin/vehicles')}>Add Vehicle</Link>
            </>}
          </div>
        )}
      </div>

      <div style={s.right}>
        {user ? (
          <div style={s.userArea}>
            <span style={s.badge(user.role)}>{user.role === 'ADMIN' ? '👑' : '👤'} {user.role}</span>
            <button onClick={() => { logout(); navigate('/login'); }}
              onMouseEnter={() => setHoveredLogout(true)} onMouseLeave={() => setHoveredLogout(false)}
              style={{ ...s.logoutBtn, ...(hoveredLogout ? { background: 'var(--danger-bg)', color: 'var(--danger)', borderColor: 'var(--danger-border)' } : {}) }}>
              Logout
            </button>
          </div>
        ) : (
          <div style={s.authLinks}>
            <Link to="/login" style={s.loginBtn}>Login</Link>
            <Link to="/register" style={s.registerBtn}>Get Started</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

const s = {
  nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', height: '64px', background: 'var(--nav-bg)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', position: 'sticky', top: 0, zIndex: 100, transition: 'background 0.3s' },
  left: { display: 'flex', alignItems: 'center', gap: '32px' },
  brand: { display: 'flex', alignItems: 'center', gap: '8px' },
  brandText: { fontSize: '20px', fontWeight: 800, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  links: { display: 'flex', gap: '4px' },
  right: { display: 'flex', alignItems: 'center', gap: '16px' },
  userArea: { display: 'flex', alignItems: 'center', gap: '10px' },
  badge: (role) => ({ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, background: role === 'ADMIN' ? '#ede9fe' : 'var(--primary-light)', color: role === 'ADMIN' ? '#7c3aed' : 'var(--primary)' }),
  logoutBtn: { padding: '7px 16px', borderRadius: '7px', fontSize: '13px', fontWeight: 600, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.15s' },
  authLinks: { display: 'flex', gap: '8px' },
  loginBtn: { padding: '7px 18px', borderRadius: '7px', fontSize: '14px', fontWeight: 500, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-secondary)', textDecoration: 'none' },
  registerBtn: { padding: '7px 18px', borderRadius: '7px', fontSize: '14px', fontWeight: 600, border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', textDecoration: 'none' },
};
