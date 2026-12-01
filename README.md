# Веб-сервис персонализированного подбора товаров и услуг кастомизации

**Автор:** Федоров И.К., группа 932303, НИ ТГУ

## Описание
Веб-сервис объединяет каталог товаров, ML-рекомендации и карту локальных мастерских.

## Структура
- `backend/` — Django REST API
- `frontend/` — React + Vite
- `ml/` — модуль рекомендаций

## Запуск

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver


### Frontend
cd frontend
npm install
npm run dev

### Адреса
Frontend
http://localhost:5173
API товаров
http://localhost:8000/api/products/
API компаний
http://localhost:8000/api/companies/
API рекомендаций
http://localhost:8000/api/recommendations/
Админка Django
http://localhost:8000/admin/n/


### Frontend
cd frontend
npm install --legacy-peer-deps
npm run dev

Технологии
Frontend: React.js, Vite, Tailwind CSS, Axios
Backend: Python, Django, Django REST Framework
Database: PostgreSQL
ML: scikit-learn, Pandas, joblib
API: Yandex Maps
DevOps: Git, Docker

Демо-интерфейс (UX-прототип)
https://seriously-colorful-albite.tilda.ws

