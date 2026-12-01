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
python manage.py runserver


### Frontend
cd frontend
npm install
npm run dev

Адреса
Frontend: http://localhost:5173
API: http://localhost:8000/api/
Админка: http://localhost:8000/admin/


### Шаг 3: Загрузи недостающие файлы на GitHub

```bash
git add .
git commit -m "Add requirements.txt, README, and missing files"
git push origin master
