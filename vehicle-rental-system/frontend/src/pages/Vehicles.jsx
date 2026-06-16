import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import Button from '../components/Button';

const typeIcon  = (t) => ({ SUV:'🚙', Sedan:'🚗', Hatchback:'🚘', Truck:'🚛', Van:'🚐' }[t] || '🚗');
const typeColor = (t) => ({ SUV:'#dbeafe', Sedan:'#dcfce7', Hatchback:'#f3e8ff', Truck:'#fef9c3', Van:'#fee2e2' }[t] || '#f3f4f6');

function SkeletonCard() {
  return (
    <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div className="skeleton" style={{ height: '48px', width: '48px', borderRadius: '12px' }} />
      <div className="skeleton" style={{ height: '16px', width: '70%', borderRadius: '6px' }} />
      <div className="skeleton" style={{ height: '14px', width: '45%', borderRadius: '6px' }} />
      <div className="skeleton" style={{ height: '38px', borderRadius: '8px', marginTop: '6px' }} />
    </div>
  );
}

export default function Vehicles() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vehicles, setVehicles]     = useState([]);
  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [filterType, setFilterType] = useState('All');
  const [sortBy, setSortBy]         = useState('default');
  const [viewMode, setViewMode]     = useState('grid');
  const [hoveredId, setHoveredId]   = useState(null);
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [priceMax, setPriceMax]     = useState(10000);

  useEffect(() => {
    api.get('/vehicles')
      .then(r => {
        setVehicles(r.data);
        if (r.data.length > 0) {
          const max = Math.max(...r.data.map(v => v.pricePerDay || 0));
          const roundedMax = Math.ceil(max / 1000) * 1000;
          setPriceMax(roundedMax);
          setPriceRange([0, roundedMax]);
        }
      })
      .catch(e => setError(e.response?.data?.error || 'Failed to load vehicles'))
      .finally(() => setLoading(false));
  }, []);

  const types = ['All', ...new Set(vehicles.map(v => v.type).filter(Boolean))];

  const filtered = useMemo(() => vehicles
    .filter(v => filterType === 'All' || v.type === filterType)
    .filter(v => `${v.brand} ${v.model}`.toLowerCase().includes(search.toLowerCase()))
    .filter(v => v.pricePerDay >= priceRange[0] && v.pricePerDay <= priceRange[1])
    .sort((a, b) => {
      if (sortBy === 'price-asc')  return a.pricePerDay - b.pricePerDay;
      if (sortBy === 'price-desc') return b.pricePerDay - a.pricePerDay;
      if (sortBy === 'name')       return `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`);
      return 0;
    }), [vehicles, filterType, search, priceRange, sortBy]);

  return (
    <div style={s.page}>
      {/* Header */}
      <div className="animate-fadeInUp" style={s.header}>
        <div>
          <h1 style={s.title}>Our Fleet</h1>
          <p style={s.sub}>{loading ? 'Loading...' : `${filtered.length} of ${vehicles.length} vehicles`}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {/* Grid / List Toggle */}
          <div style={s.viewToggle}>
            <button onClick={() => setViewMode('grid')} title="Grid View"
              style={{ ...s.viewBtn, ...(viewMode === 'grid' ? s.viewBtnActive : {}) }}>⊞</button>
            <button onClick={() => setViewMode('list')} title="List View"
              style={{ ...s.viewBtn, ...(viewMode === 'list' ? s.viewBtnActive : {}) }}>☰</button>
          </div>
          {user?.role === 'ADMIN' && (
            <Button onClick={() => navigate('/admin/vehicles/add')}
              style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)', border: 'none' }}>
              + Add Vehicle
            </Button>
          )}
        </div>
      </div>

      <div style={s.layout}>
        {/* ── Sidebar Filters ── */}
        <aside className="animate-slideLeft" style={s.sidebar}>
          <div style={s.sidebarCard}>
            <div style={s.sidebarTitle}>🔍 Search</div>
            <input placeholder="Brand or model..."
              value={search} onChange={e => setSearch(e.target.value)} style={s.searchInput} />
          </div>

          <div style={s.sidebarCard}>
            <div style={s.sidebarTitle}>🚗 Vehicle Type</div>
            <div style={s.typeList}>
              {types.map(t => (
                <button key={t} onClick={() => setFilterType(t)}
                  style={{ ...s.typeBtn, ...(filterType === t ? s.typeBtnActive : {}) }}>
                  {t !== 'All' && <span>{typeIcon(t)}</span>} {t}
                  <span style={s.typeCount}>
                    {t === 'All' ? vehicles.length : vehicles.filter(v => v.type === t).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Price Range ── */}
          <div style={s.sidebarCard}>
            <div style={s.sidebarTitle}>💰 Price Range / Day</div>
            <div style={s.priceDisplay}>
              <span style={s.priceLabel}>₹{priceRange[0].toLocaleString()}</span>
              <span style={s.priceSep}>—</span>
              <span style={s.priceLabel}>₹{priceRange[1].toLocaleString()}</span>
            </div>
            <div style={s.sliderWrap}>
              <div style={s.sliderTrackWrap}>
                <div style={{
                  ...s.sliderFill,
                  left: `${(priceRange[0] / priceMax) * 100}%`,
                  width: `${((priceRange[1] - priceRange[0]) / priceMax) * 100}%`
                }} />
              </div>
              <input type="range" min={0} max={priceMax} step={500}
                value={priceRange[0]}
                onChange={e => { const v = Number(e.target.value); if (v < priceRange[1]) setPriceRange([v, priceRange[1]]); }}
                style={s.rangeInput} />
              <input type="range" min={0} max={priceMax} step={500}
                value={priceRange[1]}
                onChange={e => { const v = Number(e.target.value); if (v > priceRange[0]) setPriceRange([priceRange[0], v]); }}
                style={s.rangeInput} />
            </div>
            <div style={s.priceSteps}>
              <span>₹0</span>
              <span>₹{(priceMax / 2).toLocaleString()}</span>
              <span>₹{priceMax.toLocaleString()}</span>
            </div>
            <button onClick={() => setPriceRange([0, priceMax])} style={s.resetBtn}>Reset</button>
          </div>

          <div style={s.sidebarCard}>
            <div style={s.sidebarTitle}>↕ Sort By</div>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={s.sortSelect}>
              <option value="default">Default</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="name">Name A → Z</option>
            </select>
          </div>
        </aside>

        {/* ── Vehicle Grid / List ── */}
        <div style={{ flex: 1 }}>
          <Alert type="error" message={error} />

          {!loading && filtered.length === 0 && !error && (
            <div style={s.empty}>
              <div style={{ fontSize: '52px' }}>🔍</div>
              <h3 style={{ color: 'var(--text-primary)', marginTop: '12px' }}>No vehicles found</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>Try adjusting your filters or price range</p>
              <button onClick={() => { setSearch(''); setFilterType('All'); setPriceRange([0, priceMax]); setSortBy('default'); }}
                style={s.clearFiltersBtn}>Clear All Filters</button>
            </div>
          )}

          <div style={viewMode === 'grid' ? s.grid : s.listCol}>
            {loading
              ? Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
              : filtered.map((v, i) => {
                  const hovered = hoveredId === v.id;
                  if (viewMode === 'list') return (
                    <div key={v.id} className={`animate-fadeInUp delay-${Math.min(i+1,5)}`}
                      onMouseEnter={() => setHoveredId(v.id)} onMouseLeave={() => setHoveredId(null)}
                      style={{ ...s.listCard, boxShadow: hovered ? '0 8px 24px rgba(37,99,235,0.12)' : 'var(--shadow-card)', transition: 'all 0.2s' }}>
                      <div style={{ ...s.listIconWrap, background: typeColor(v.type) }}>
                        <span style={{ fontSize: '36px' }}>{typeIcon(v.type)}</span>
                      </div>
                      <div style={s.listBody}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>{v.brand} {v.model}</h3>
                          <span style={s.typePill}>{v.type}</span>
                        </div>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Vehicle ID #{v.id}</span>
                      </div>
                      <div style={s.listRight}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px' }}>
                          <span style={{ fontSize: '22px', fontWeight: 800, color: 'var(--primary)' }}>₹{v.pricePerDay?.toLocaleString()}</span>
                          <span style={{ fontSize: '12px', color: 'var(--text-faint)' }}>/day</span>
                        </div>
                        {user?.role === 'CUSTOMER' && (
                          <button onClick={() => navigate('/bookings/new', { state: { vehicle: v } })} style={s.bookBtnSm}>Book Now →</button>
                        )}
                        {!user && <button onClick={() => navigate('/login')} style={s.loginBtnSm}>Login to Book</button>}
                      </div>
                    </div>
                  );

                  return (
                    <div key={v.id} className={`animate-fadeInUp delay-${Math.min(i+1,5)}`}
                      onMouseEnter={() => setHoveredId(v.id)} onMouseLeave={() => setHoveredId(null)}
                      style={{ ...s.card, transform: hovered ? 'translateY(-6px)' : 'translateY(0)', boxShadow: hovered ? '0 16px 40px rgba(37,99,235,0.15)' : 'var(--shadow-card)', transition: 'all 0.25s' }}>
                      <div style={{ ...s.cardTop, background: typeColor(v.type) }}>
                        <span style={{ fontSize: '44px' }}>{typeIcon(v.type)}</span>
                        <span style={s.typePill}>{v.type}</span>
                      </div>
                      <div style={s.cardBody}>
                        <h3 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>{v.brand} {v.model}</h3>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                          <span style={{ fontSize: '26px', fontWeight: 800, color: 'var(--primary)' }}>₹{v.pricePerDay?.toLocaleString()}</span>
                          <span style={{ fontSize: '13px', color: 'var(--text-faint)' }}>/day</span>
                        </div>
                        {user?.role === 'CUSTOMER' && (
                          <button onClick={() => navigate('/bookings/new', { state: { vehicle: v } })}
                            style={{ ...s.bookBtn, ...(hovered ? { boxShadow: '0 4px 16px rgba(37,99,235,0.4)' } : {}) }}>
                            Book Now →
                          </button>
                        )}
                        {!user && <button onClick={() => navigate('/login')} style={s.loginBtn}>Login to Book</button>}
                      </div>
                    </div>
                  );
                })
            }
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { padding: '32px 48px', maxWidth: '1300px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' },
  title: { fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' },
  sub: { fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' },
  layout: { display: 'flex', gap: '24px', alignItems: 'flex-start' },

  sidebar: { width: '260px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '16px', position: 'sticky', top: '80px' },
  sidebarCard: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px', boxShadow: 'var(--shadow-card)' },
  sidebarTitle: { fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  searchInput: { width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', background: 'var(--bg-input)', color: 'var(--text-primary)', outline: 'none' },
  typeList: { display: 'flex', flexDirection: 'column', gap: '6px' },
  typeBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-input)', color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left' },
  typeBtnActive: { background: 'var(--primary-light)', color: 'var(--primary)', borderColor: 'var(--primary-border)', fontWeight: 600 },
  typeCount: { marginLeft: 'auto', fontSize: '11px', background: 'var(--bg-tertiary)', color: 'var(--text-faint)', padding: '2px 7px', borderRadius: '99px' },

  priceDisplay: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' },
  priceLabel: { fontSize: '15px', fontWeight: 700, color: 'var(--primary)' },
  priceSep: { color: 'var(--text-faint)', fontSize: '12px' },
  sliderWrap: { position: 'relative', height: '28px', marginBottom: '8px' },
  sliderTrackWrap: { position: 'absolute', top: '50%', left: 0, right: 0, height: '4px', background: 'var(--border)', borderRadius: '99px', transform: 'translateY(-50%)' },
  sliderFill: { position: 'absolute', height: '100%', background: 'linear-gradient(90deg,#2563eb,#7c3aed)', borderRadius: '99px' },
  rangeInput: { position: 'absolute', width: '100%', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'auto', background: 'transparent' },
  priceSteps: { display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-faint)', marginBottom: '10px' },
  resetBtn: { width: '100%', padding: '7px', borderRadius: '7px', border: '1px solid var(--border)', background: 'var(--bg-tertiary)', color: 'var(--text-muted)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' },

  sortSelect: { width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', background: 'var(--bg-input)', color: 'var(--text-primary)', outline: 'none' },

  viewToggle: { display: 'flex', background: 'var(--bg-tertiary)', borderRadius: '8px', padding: '3px', gap: '2px', border: '1px solid var(--border)' },
  viewBtn: { padding: '6px 12px', borderRadius: '6px', border: 'none', background: 'transparent', color: 'var(--text-muted)', fontSize: '16px', cursor: 'pointer', transition: 'all 0.15s', lineHeight: 1 },
  viewBtnActive: { background: 'var(--bg-card)', color: 'var(--primary)', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },

  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '18px' },
  listCol: { display: 'flex', flexDirection: 'column', gap: '12px' },

  card: { background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column' },
  cardTop: { padding: '22px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cardBody: { padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 },
  typePill: { padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, background: 'rgba(255,255,255,0.85)', color: '#374151' },

  listCard: { background: 'var(--bg-card)', borderRadius: '14px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', overflow: 'hidden' },
  listIconWrap: { width: '88px', minHeight: '88px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  listBody: { flex: 1, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '4px' },
  listRight: { padding: '14px 18px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 },

  bookBtn: { width: '100%', padding: '11px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' },
  loginBtn: { width: '100%', padding: '11px', borderRadius: '9px', border: '1.5px solid var(--primary-border)', background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 600, fontSize: '14px', cursor: 'pointer' },
  bookBtnSm: { padding: '7px 16px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 600, fontSize: '13px', cursor: 'pointer', whiteSpace: 'nowrap' },
  loginBtnSm: { padding: '7px 16px', borderRadius: '8px', border: '1.5px solid var(--primary-border)', background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 600, fontSize: '13px', cursor: 'pointer', whiteSpace: 'nowrap' },

  empty: { textAlign: 'center', padding: '80px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' },
  clearFiltersBtn: { marginTop: '12px', padding: '10px 24px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 600, fontSize: '14px', cursor: 'pointer' },
};
