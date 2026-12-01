import { useState, useEffect } from 'react';
import axios from 'axios';
import MapComponent from './MapComponent';

const API_URL = 'http://127.0.0.1:8000/api';

function App() {
  const [products, setProducts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Загружаем товары
        const productsRes = await axios.get(`${API_URL}/products/`);
        setProducts(productsRes.data);

        // Загружаем компании для карты
        const companiesRes = await axios.get(`${API_URL}/companies/`);
        setCompanies(companiesRes.data);
        
        setLoading(false);
      } catch (error) {
        console.error("Ошибка загрузки данных:", error);
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const res = await axios.get(`${API_URL}/recommendations/`);
      setRecommendations(res.data);
    } catch (error) {
      console.error("Ошибка при получении рекомендаций:", error);
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Загрузка...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      
      {/* Секция Товаров */}
      <section className="mb-12">
        <h1 className="text-3xl font-bold mb-6 text-center text-blue-600">
          Каталог товаров (из вашей курсовой!)
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {products.map((product) => (
            <div key={product.id} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition border border-gray-100">
              <h2 className="text-xl font-semibold">{product.name}</h2>
              <p className="text-gray-500 text-sm uppercase mt-1">{product.category}</p>
              <div className="mt-4 flex justify-between items-end">
                <span className="text-2xl font-bold text-green-600">{product.price} ₽</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Кнопка рекомендаций */}
      <div className="text-center mb-8">
        <button 
          onClick={fetchRecommendations} 
          className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
        >
          Показать персональные рекомендации
        </button>
      </div>

      {/* Блок рекомендаций */}
      {recommendations.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4 text-center text-purple-600">Рекомендации для вас:</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {recommendations.map(p => (
              <div key={p.id} className="bg-white p-4 rounded shadow border-l-4 border-purple-500">
                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-sm text-gray-500">{p.category}</p>
                <p className="text-green-600 font-bold">{p.price} ₽</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Секция Карты */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          Локальные сервисы (Компании)
        </h2>
        <p className="mb-4 text-gray-600">
          Найдите мастерские рядом с вами:
        </p>
        <MapComponent companies={companies} />
      </section>

    </div>
  );
}

export default App;