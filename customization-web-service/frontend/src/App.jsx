import { useState, useEffect } from 'react';
import { getProducts, getCompanies, getRecommendations } from './api';
import MapComponent from './MapComponent';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsData, companiesData] = await Promise.all([
        getProducts(),
        getCompanies(),
      ]);
      setProducts(productsData);
      setCompanies(companiesData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async () => {
    try {
      const recs = await getRecommendations();
      setRecommendations(recs);
    } catch (err) {
      alert('Не удалось загрузить рекомендации');
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (error) {
    return (
      <div className="error">
        <h2>Ошибка: {error}</h2>
        <p>Убедитесь, что backend запущен на http://localhost:8000</p>
        <button onClick={loadData}>Повторить</button>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <h1 className="logo">CustomizeHub</h1>
          <p className="tagline">Товар → Рекомендация → Мастерская рядом</p>
        </div>
      </header>

      <main className="container">
        {/* Секция каталога */}
        <section className="section">
          <h2 className="section-title">Каталог товаров</h2>
          {products.length === 0 ? (
            <p className="empty">Товары не найдены. Добавьте их через админку Django.</p>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <div key={product.id} className="product-card">
                  <div className="product-image">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} />
                    ) : (
                      <div className="product-placeholder">📦</div>
                    )}
                  </div>
                  <div className="product-info">
                    <h3 className="product-name">{product.name}</h3>
                    <span className="product-category">{product.category}</span>
                    <div className="product-price">{product.price} ₽</div>
                    {product.customization_options?.length > 0 && (
                      <div className="customization-options">
                        <strong>Опции:</strong>
                        <ul>
                          {product.customization_options.map((opt, i) => (
                            <li key={i}>{opt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Кнопка рекомендаций */}
        <section className="section recommendations-section">
          <button className="recommendations-btn" onClick={loadRecommendations}>
            ✨ Показать персональные рекомендации
          </button>

          {recommendations.length > 0 && (
            <div className="recommendations-grid">
              <h3 className="section-title">Рекомендовано для вас</h3>
              {recommendations.map((product) => (
                <div key={product.id} className="product-card recommended">
                  <div className="product-image">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} />
                    ) : (
                      <div className="product-placeholder">⭐</div>
                    )}
                  </div>
                  <div className="product-info">
                    <h3 className="product-name">{product.name}</h3>
                    <span className="product-category">{product.category}</span>
                    <div className="product-price">{product.price} ₽</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Секция карты */}
        <section className="section">
          <h2 className="section-title">Локальные мастерские</h2>
          <p className="section-subtitle">
            Найдите ателье рядом с вами
          </p>
          <MapComponent companies={companies} />

          {companies.length > 0 && (
            <div className="companies-list">
              {companies.map((company) => (
                <div key={company.id} className="company-card">
                  <h3>{company.name}</h3>
                  <p>📍 {company.address}</p>
                  <p>📞 {company.phone || 'не указан'}</p>
                  {company.description && <p>{company.description}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <p>© 2026 CustomizeHub · Федоров И.К., НИ ТГУ</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
