import { useState, useEffect } from 'react';

const API = 'http://localhost:8000/api';
const [filters, setFilters] = useState({ category: '', maxPrice: '' });

const filteredProducts = products.filter(p => {
  if (filters.category && p.category !== filters.category) return false;
  if (filters.maxPrice && p.price > filters.maxPrice) return false;
  return true;
});
const s = {
  app: { fontFamily: "'Segoe UI', Arial, sans-serif", background: '#f1f1ef', minHeight: '100vh', margin: 0 },
  header: { background: '#131316', color: '#fff', padding: '50px 30px', textAlign: 'center' },
  logo: { fontSize: '2.8rem', fontWeight: 700, margin: 0, letterSpacing: '-0.03em' },
  tagline: { color: '#ff8a5c', marginTop: '10px', fontSize: '1.1rem' },
  main: { maxWidth: '1240px', margin: '0 auto', padding: '40px 20px' },
  title: { fontSize: '1.8rem', marginBottom: '20px', color: '#131316' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' },
  card: { background: '#fff', borderRadius: '10px', overflow: 'hidden', border: '1px solid #d7d7d1', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  cardRec: { background: '#fff', borderRadius: '10px', overflow: 'hidden', border: '2px solid #ff4a15', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  image: { height: '180px', background: '#e7e7e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem' },
  info: { padding: '20px' },
  name: { fontSize: '1.2rem', marginBottom: '8px', fontWeight: 600, color: '#131316' },
  cat: { display: 'inline-block', padding: '4px 10px', background: '#f1f1ef', borderRadius: '4px', fontSize: '0.8rem', color: '#5a5a62', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' },
  price: { fontSize: '1.4rem', fontWeight: 700, color: '#c93607' },
  btn: { background: '#ff4a15', color: '#fff', border: 'none', padding: '16px 36px', fontSize: '1.1rem', fontWeight: 700, borderRadius: '6px', cursor: 'pointer', display: 'block', margin: '40px auto', fontFamily: 'inherit' },
  map: { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', height: '300px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.3rem', fontWeight: 600, position: 'relative', overflow: 'hidden' },
  pin: { position: 'absolute', width: '24px', height: '24px', background: '#ff4a15', borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' },
  compList: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px', marginTop: '20px' },
  compCard: { background: '#fff', padding: '18px', borderRadius: '10px', border: '1px solid #d7d7d1' },
  footer: { background: '#131316', color: '#dcdcd8', padding: '30px', textAlign: 'center', marginTop: '60px' },
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/products/`).then(r => r.json()),
      fetch(`${API}/companies/`).then(r => r.json()),
    ])
      .then(([p, c]) => { setProducts(p); setCompanies(c); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);
  
  const trackActivity = async (productId, action) => {
    await fetch('http://localhost:8000/api/track-activity/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 1, // пока захардкожено
        product_id: productId,
        action: action
      })
    });
  };
  
  const loadRecs = async () => {
    try {
      const r = await fetch(`${API}/recommendations/`);
      setRecs(await r.json());
    } catch (e) { alert('Ошибка'); }
  };

  if (loading) return <div style={s.app}>Загрузка...</div>;

  return (
    <div style={s.app}>
      <header style={s.header}>
        <h1 style={s.logo}>CustomizeHub</h1>
        <p style={s.tagline}>Товар → Рекомендация → Мастерская рядом</p>
      </header>

      <main style={s.main}>
        <section>
          <h2 style={s.title}>Каталог товаров</h2>
          <div style={s.grid}>
            {products.map(p => (
              <div key={p.id} style={s.card}>
                <div style={s.image}>📦</div>
                <div style={s.info}>
                  <h3 style={s.name}>{p.name}</h3>
                  <span style={s.cat}>{p.category}</span>
                  <div style={s.price}>{p.price} ₽</div>
                </div>
              </div>
            ))}
          </div>
        </section>
        <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
          <select onChange={e => setFilters({...filters, category: e.target.value})}>
            <option value="">Все категории</option>
            <option value="Обувь">Обувь</option>
            <option value="Одежда">Одежда</option>
            <option value="Аксессуары">Аксессуары</option>
          </select>
          <input 
            type="number" 
            placeholder="Макс. цена" 
            onChange={e => setFilters({...filters, maxPrice: e.target.value})}
          />
        </div>

        <button style={s.btn} onClick={loadRecs}>
          ✨ Показать персональные рекомендации
        </button>

        {recs.length > 0 && (
          <section>
            <h2 style={s.title}>Рекомендовано для вас</h2>
            <div style={s.grid}>
              {recs.map(p => (
                <div key={p.id} style={s.cardRec}>
                  <div style={s.image}>⭐</div>
                  <div style={s.info}>
                    <h3 style={s.name}>{p.name}</h3>
                    <span style={s.cat}>{p.category}</span>
                    <div style={s.price}>{p.price} ₽</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        

        <section>
          <h2 style={s.title}>Локальные мастерские</h2>
          <div style={s.map}>
            <div style={{ ...s.pin, top: '30%', left: '40%' }}></div>
            <div style={{ ...s.pin, top: '55%', left: '60%' }}></div>
            <div style={{ ...s.pin, top: '40%', left: '75%' }}></div>
            <div style={{ zIndex: 1, textAlign: 'center' }}>
              🗺️ Яндекс.Карты
              <div style={{ fontSize: '0.95rem', marginTop: '8px', opacity: 0.9 }}>
                {companies.length} мастерских рядом
              </div>
            </div>
          </div>
          <div style={s.compList}>
            {companies.map(c => (
              <div key={c.id} style={s.compCard}>
                <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem' }}>{c.name}</h3>
                <p style={{ margin: '0 0 4px', color: '#5a5a62', fontSize: '0.95rem' }}>📍 {c.address}</p>
                <p style={{ margin: 0, color: '#5a5a62', fontSize: '0.95rem' }}>📞 {c.phone || '—'}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer style={s.footer}>
        <p>© 2026 CustomizeHub · Федоров И.К., НИ ТГУ</p>
      </footer>
    </div>
  );
}
