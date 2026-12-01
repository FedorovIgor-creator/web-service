const API_BASE = 'http://localhost:8000/api';

export const getProducts = async () => {
  const res = await fetch(`${API_BASE}/products/`);
  if (!res.ok) throw new Error('Ошибка загрузки товаров');
  return res.json();
};

export const getCompanies = async () => {
  const res = await fetch(`${API_BASE}/companies/`);
  if (!res.ok) throw new Error('Ошибка загрузки компаний');
  return res.json();
};

export const getRecommendations = async () => {
  const res = await fetch(`${API_BASE}/recommendations/`);
  if (!res.ok) throw new Error('Ошибка загрузки рекомендаций');
  return res.json();
};
