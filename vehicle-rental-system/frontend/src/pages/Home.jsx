import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div style={{ background: 'var(--bg)' }}>
      {/* Hero */}
      <section style={s.hero}>
        <div style={s.heroContent}>
          <div style={s.badge}>🚗 Premium Vehicle Rental</div>
          <h1 style={s.heroTitle}>
            Drive on Your Terms<br />
            <span style={s.heroAccent}>with FlexiDrive</span>
          </h1>
          <p style={s.heroSub}>
            Choose from our wide range of vehicles. Book instantly, pay flexibly, drive confidently.
          </p>
          <div style={s.heroBtns}>
            <Link to="/vehicles" style={s.primaryBtn}>Browse Vehicles</Link>
            {!user && <Link to="/register" style={s.outlineBtn}>Get Started Free →</Link>}
          </div>
          <div style={s.trustRow}>
            {['⭐ 4.9 Rating', '✅ Verified Fleet', '🔒 Secure Payments'].map(t => (
              <span key={t} style={s.trustItem}>{t}</span>
            ))}
          </div>
        </div>
        <div style={s.heroVisual}>
          {[
            { icon: '🚙', title: 'Instant Booking',  sub: 'Book in under 2 minutes' },
            { icon: '💳', title: 'Flexible Payment', sub: 'Card, UPI, Net Banking, Cash' },
            { icon: '📍', title: 'Wide Selection',   sub: 'SUVs, Sedans, Hatchbacks' },
          ].map(({ icon, title, sub }) => (
            <div key={title} className="card-hover" style={s.floatingCard}>
              <span style={{ fontSize: '28px' }}>{icon}</span>
              <div>
                <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{title}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{sub}</p>
              </div>
              <span style={{ marginLeft: 'auto', color: 'var(--text-faint)' }}>→</span>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section style={s.stats}>
        {[
          { n: '500+', l: 'Vehicles',        icon: '🚗' },
          { n: '10K+', l: 'Happy Customers', icon: '😊' },
          { n: '24/7', l: 'Support',         icon: '🎧' },
          { n: '99%',  l: 'Satisfaction',    icon: '⭐' },
        ].map(({ n, l, icon }) => (
          <div key={l} style={s.statItem}>
            <span style={{ fontSize: '24px' }}>{icon}</span>
            <span style={s.statNum}>{n}</span>
            <span style={s.statLabel}>{l}</span>
          </div>
        ))}
      </section>

      {/* Features */}
      <section style={s.features}>
        <h2 style={s.sectionTitle}>Why Choose FlexiDrive?</h2>
        <div style={s.featureGrid}>
          {[
            { icon: '⚡', title: 'Instant Booking',   desc: 'Book your vehicle in seconds with our streamlined process.' },
            { icon: '💳', title: 'Flexible Payment',  desc: 'Pay by Card, UPI, Net Banking or Cash at pickup.' },
            { icon: '🛡️', title: 'Fully Insured',     desc: 'All vehicles come with comprehensive insurance coverage.' },
            { icon: '🔄', title: 'Free Cancellation', desc: 'Cancel anytime before your trip starts at no cost.' },
          ].map(({ icon, title, desc }, i) => (
            <div key={title} className={`animate-fadeInUp delay-${i+1} card-hover`} style={s.featureCard}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>{icon}</div>
              <h3 style={s.featureTitle}>{title}</h3>
              <p style={s.featureDesc}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section style={{ padding: '0 80px 80px' }}>
          <div style={s.ctaBox}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#fff', marginBottom: '12px' }}>Ready to Hit the Road?</h2>
            <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.8)', marginBottom: '28px' }}>
              Join thousands of happy customers on FlexiDrive.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" style={{ padding: '13px 28px', borderRadius: '10px', background: '#fff', color: '#2563eb', fontWeight: 700, fontSize: '15px', textDecoration: 'none' }}>
                Create Free Account
              </Link>
              <Link to="/vehicles" style={{ padding: '13px 28px', borderRadius: '10px', background: 'transparent', color: '#fff', fontWeight: 700, fontSize: '15px', textDecoration: 'none', border: '1.5px solid rgba(255,255,255,0.4)' }}>
                View Vehicles
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

const s = {
  hero: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '80px', gap: '60px', maxWidth: '1200px', margin: '0 auto', flexWrap: 'wrap' },
  heroContent: { flex: 1, minWidth: '300px' },
  badge: { display: 'inline-block', padding: '6px 14px', borderRadius: '20px', background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '13px', fontWeight: 600, marginBottom: '20px', border: '1px solid var(--primary-border)' },
  heroTitle: { fontSize: '48px', fontWeight: 800, lineHeight: 1.15, color: 'var(--text-primary)', marginBottom: '16px' },
  heroAccent: { background: 'linear-gradient(135deg,#2563eb,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  heroSub: { fontSize: '17px', color: 'var(--text-muted)', marginBottom: '32px', lineHeight: 1.6 },
  heroBtns: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' },
  primaryBtn: { padding: '12px 28px', borderRadius: '9px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, fontSize: '15px', textDecoration: 'none' },
  outlineBtn: { padding: '12px 28px', borderRadius: '9px', background: 'var(--bg-card)', color: 'var(--primary)', fontWeight: 700, fontSize: '15px', textDecoration: 'none', border: '1.5px solid var(--primary-border)' },
  trustRow: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  trustItem: { fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 },
  heroVisual: { flex: 1, minWidth: '260px', maxWidth: '340px', display: 'flex', flexDirection: 'column', gap: '12px' },
  floatingCard: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: 'var(--shadow-card)' },

  stats: { display: 'flex', justifyContent: 'center', gap: '0', background: 'linear-gradient(135deg,#1e40af,#7c3aed)', padding: '40px 80px', flexWrap: 'wrap' },
  statItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 48px', borderRight: '1px solid rgba(255,255,255,0.2)', gap: '4px' },
  statNum: { fontSize: '32px', fontWeight: 800, color: '#fff' },
  statLabel: { fontSize: '13px', color: 'rgba(255,255,255,0.8)', fontWeight: 500 },

  features: { padding: '80px', maxWidth: '1200px', margin: '0 auto' },
  sectionTitle: { fontSize: '30px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '40px', textAlign: 'center' },
  featureGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' },
  featureCard: { padding: '28px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-card)', textAlign: 'center' },
  featureTitle: { fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' },
  featureDesc: { fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 },

  ctaBox: { background: 'linear-gradient(135deg,#1e40af,#7c3aed)', borderRadius: '20px', padding: '60px', textAlign: 'center', maxWidth: '800px', margin: '0 auto', boxShadow: '0 20px 60px rgba(37,99,235,0.25)' },
};
