import { useState, useEffect } from 'react';
import { getProducts, getCompanies, getRecommendations } from './api';
import MapComponent from './MapComponent';

const styles = {
  app: { maxWidth: 1240, margin: '0 auto', padding: 20, fontFamily: "'Segoe UI', Arial, sans-serif", background: '#f1f1ef', minHeight: '100vh' },
  header: { background: '#131316', color: '#fff', padding: '50px 30px', marginBottom: 40, borderRadius: 12 },
  logo: { fontSize: '2.5rem', fontWeight: 700 },
  tagline: { color: '#ffd9c9', marginTop: 10, fontSize: '1.1rem' },
  section: { marginBottom: 50 },
  title: { fontSize: '1.8rem', marginBottom: 20, color: '#131316' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 },
  card: { background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #d7d7d1', transition: 'all 0.3s' },
  cardRec: { background: '#fff', borderRadius: 10, overflow: 'hidden', border: '2px solid #ff4a15' },
  image: { height: 200, background: '#e7e7e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' },
  info: { padding: 20 },
  name: { fontSize: '1.2rem', marginBottom: 8, fontWeight: 600 },
  category: { display: 'inline-block', padding: '4px 10px', background: '#f1f1ef', borderRadius: 4, fontSize: '0.85rem', color: '#5a5a62', marginBottom: 12, textTransform: 'uppercase' },
  price: { fontSize: '1.4rem', fontWeight: 700, color: '#c93607' },
  btn: { background: '#ff4a15', color: '#fff', border: 'none', padding: '16px 32px', fontSize: '1.1rem', fontWeight: 700, borderRadius: 6, cursor: 'pointer', marginBottom: 30 },
  footer: { background: '#131316', color: '#dcdcd8', padding: 30, textAlign: 'center', marginTop: 60, borderRadius: 12 },
};

function App() {
  const [products, setProducts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProducts(), getCompanies()])
      .then(([p, c]) => { setProducts(p); setCompanies(c); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const loadRecs = async () => {
    try { setRecommendations(await getRecommendations()); }
    catch (e) { alert('Ошибка'); }
  };

  if (loading) return <div style={styles.app}>Загрузка...</div>;

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h1 style={styles.logo}>CustomizeHub</h1>
        <p style={styles.tagline}>Товар → Рекомендация → Мастерская рядом</p>
      </header>

      <section style={styles.section}>
        <h2 style={styles.title}>Каталог товаров</h2>
        <div style={styles.grid}>
          {products.map(p => (
            <div key={p.id} style={styles.card}>
              <div style={styles.image}>{p.image_url ? <img src={p.image_url} alt={p.name} style={{width:'100%',height:'100%',objectFit:'cover'}}/> : '📦'}</div>
              <div style={styles.info}>
                <h3 style={styles.name}>{p.name}</h3>
                <span style={styles.category}>{p.category}</span>
                <div style={styles.price}>{p.price} ₽</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{...styles.section, textAlign: 'center'}}>
        <button style={styles.btn} onClick={loadRecs}>✨ Показать персональные рекомендации</button>
        {recommendations.length > 0 && (
          <div style={styles.grid}>
            {recommendations.map(p => (
              <div key={p.id} style={styles.cardRec}>
                <div style={styles.image}>{p.image_url ? <img src={p.image_url} alt={p.name} style={{width:'100%',height:'100%',objectFit:'cover'}}/> : '⭐'}</div>
                <div style={styles.info}>
                  <h3 style={styles.name}>{p.name}</h3>
                  <span style={styles.category}>{p.category}</span>
                  <div style={styles.price}>{p.price} ₽</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={styles.section}>
        <h2 style={styles.title}>Локальные мастерские</h2>
        <MapComponent companies={companies} />
      </section>

      <footer style={styles.footer}>
        <p>© 2026 CustomizeHub · Федоров И.К., НИ ТГУ</p>
      </footer>
    </div>
  );
}

export default App;
