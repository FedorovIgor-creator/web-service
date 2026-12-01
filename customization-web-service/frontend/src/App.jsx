import { useState, useEffect } from 'react';
import { getProducts, getCompanies, getRecommendations } from './api';
import MapComponent from './MapComponent';

const styles = {
  app: {
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: "'Segoe UI', Arial, sans-serif",
    background: '#f1f1ef',
    minHeight: '100vh',
  },
  header: {
    background: '#131316',
    color: '#fff',
    padding: '50px 30px',
    marginBottom: '40px',
    borderRadius: '12px',
  },
  logo: {
    fontSize: '2.5rem',
    fontWeight: 700,
    margin: 0,
  },
  tagline: {
    color: '#ffd9c9',
    marginTop: '10px',
    fontSize: '1.1rem',
  },
  section: {
    marginBottom: '50px',
  },
  title: {
    fontSize: '1.8rem',
    marginBottom: '20px',
    color: '#131316',
  },
  subtitle: {
    color: '#5a5a62',
    marginBottom: '20px',
    fontSize: '1.1rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  card: {
    background: '#fff',
    borderRadius: '10px',
    overflow: 'hidden',
    border: '1px solid #d7d7d1',
    transition: 'all 0.3s',
  },
  cardRec: {
    background: '#fff',
    borderRadius: '10px',
    overflow: 'hidden',
    border: '2px solid #ff4a15',
  },
  image: {
    height: '200px',
    background: '#e7e7e2',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '4rem',
  },
  info: {
    padding: '20px',
  },
  name: {
    fontSize: '1.2rem',
    marginBottom: '8px',
    fontWeight: 600,
    color: '#131316',
  },
  category: {
    display: 'inline-block',
    padding: '4px 10px',
    background: '#f1f1ef',
    borderRadius: '4px',
    fontSize: '0.85rem',
    color: '#5a5a62',
    marginBottom: '12px',
    textTransform: 'uppercase',
  },
  price: {
    fontSize: '1.4rem',
    fontWeight: 700,
    color: '#c93607',
  },
  btn: {
    background: '#ff4a15',
    color: '#fff',
    border: 'none',
    padding: '16px 32px',
    fontSize: '1.1rem',
    fontWeight: 700,
    borderRadius: '6px',
    cursor: 'pointer',
    marginBottom: '30px',
  },
  companiesList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
    marginTop: '24px',
  },
  companyCard: {
    background: '#fff',
    padding: '20px',
    borderRadius: '10px',
    border: '1px solid #d7d7d1',
  },
  footer: {
    background: '#131316',
    color: '#dcdcd8',
    padding: '30px',
    textAlign: 'center',
    marginTop: '60px',
    borderRadius: '12px',
  },
};

function App() {
  const [products, setProducts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProducts(), getCompanies()])
      .then(([p, c]) => {
        setProducts(p);
        setCompanies(c);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const loadRecs = async () => {
    try {
      const recs = await getRecommendations();
      setRecommendations(recs);
    } catch (e) {
      alert('Ошибка загрузки рекомендаций');
    }
  };

  if (loading) {
    return <div style={styles.app}>Загрузка...</div>;
  }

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
              <div style={styles.image}>📦</div>
              <div style={styles.info}>
                <h3 style={styles.name}>{p.name}</h3>
                <span style={styles.category}>{p.category}</span>
                <div style={styles.price}>{p.price} ₽</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ ...styles.section, textAlign: 'center' }}>
        <button style={styles.btn} onClick={loadRecs}>
          ✨ Показать персональные рекомендации
        </button>
        {recommendations.length > 0 && (
          <div style={styles.grid}>
            {recommendations.map(p => (
              <div key={p.id} style={styles.cardRec}>
                <div style={styles.image}>⭐</div>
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
        <p style={styles.subtitle}>Найдите ателье рядом с вами</p>
        <MapComponent companies={companies} />
        <div style={styles.companiesList}>
          {companies.map(c => (
            <div key={c.id} style={styles.companyCard}>
              <h3 style={{ marginBottom: '10px', color: '#131316' }}>{c.name}</h3>
              <p style={{ marginBottom: '6px', color: '#5a5a62' }}>📍 {c.address}</p>
              <p style={{ marginBottom: '6px', color: '#5a5a62' }}>📞 {c.phone || 'не указан'}</p>
            </div>
          ))}
        </div>
      </section>

      <footer style={styles.footer}>
        <p>© 2026 CustomizeHub · Федоров И.К., НИ ТГУ</p>
      </footer>
    </div>
  );
}

export default App;
