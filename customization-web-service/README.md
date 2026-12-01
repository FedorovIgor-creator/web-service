# Веб-сервис персонализированного подбора товаров и услуг кастомизации

**Автор:** Федоров Игорь Казанович, группа 932303, НИ ТГУ  
**Направление:** 09.03.03 Разработка программного обеспечения в цифровой экономике  
**Руководитель:** канд. физ.-мат. наук, доцент Морозова А.С.

## 📌 Описание

Веб-сервис объединяет каталог товаров с опциями кастомизации, 
ML-рекомендации на основе поведения пользователя и интерактивную 
карту локальных мастерских (Яндекс.Карты) в едином интерфейсе.

Решает проблему фрагментарности рынка: сейчас пользователь вынужден 
использовать три раздельных сервиса (маркетплейс + поисковик + переписка 
с мастером). Сервис собирает весь путь в один маршрут.

## 🏗 Архитектура

[React Frontend] → [Django REST API] → [PostgreSQL]
↓ ↓
[Yandex Maps] [ML Recommender]



## 📁 Структура проекта

- `backend/` — Django REST API (Python, DRF, PostgreSQL)
- `frontend/` — React-приложение (Vite, Tailwind CSS, Axios)
- `ml/` — модуль рекомендаций (scikit-learn, joblib)

## 🚀 Быстрый старт

### 1. Backend (Django)

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac

pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver


### 2. Frontend (React)
cd frontend
npm install --legacy-peer-deps
npm run dev

### 3. Наполнение БД тестовыми данными
cd backend
python manage.py shell
>>> from api.models import Company, Product
>>> c = Company.objects.create(
...     name="ООО Ромашка",
...     address="Москва, ул. Ленина 1",
...     location="55.751244,37.618423",
...     phone="+79991234567"
... )
>>> Product.objects.create(
...     name="Кроссовки Nike",
...     category="Обувь",
...     price=5000,
...     company=c
... )


###  🛠 Технологический стек
Frontend
React.js, Vite, Tailwind CSS, Axios
Backend
Python, Django, Django REST Framework
Database
PostgreSQL
ML
scikit-learn, Pandas, joblib
API
Yandex Maps
DevOps
Git, Docker

###   📊 Демонстрация UX
Интерактивный прототип интерфейса:
https://seriously-colorful-albite.tilda.ws

###📄 Лицензия
Учебный проект, НИ ТГУ, 2025–2026.


