# Flower Shop Platform - цветочный магазин
# Flower Shop Platform - платформа для цветточного магазина

Платформа цветочного магазина: **React SPA + Django REST API**.

## Структура

- `backend/` — Django + Django REST Framework + SimpleJWT
- `frontend/` — React 19 + Vite + React Router 8

## Роли

- **Покупатель** — просматривает каталог, оформляет заказы, смотрит свои заказы.
- **Сотрудник (менеджер)** — управляет заказами и каталогом, смотрит отчёты.

## Сценарии

### Покупатель может
1. Просматривать каталог с фильтрами по категории и поводу, поиском, сортировкой и пагинацией.
2. Открыть карточку товара.
3. Добавить товар в корзину и изменить количество.
4. Оформить заказ с датой, временем доставки и текстом открытки.
5. Видеть свои заказы и статус каждого.
6. Открыть страницу конкретного заказа.
7. Зарегистрироваться, войти и выйти из аккаунта.
8. Переключить светлую/тёмную тему.

### Сотрудник может
1. Видеть список всех заказов с фильтром по статусу.
2. Менять статус заказа допустимыми переходами (`new → done`, `new → cancelled`).
3. Видеть список товаров каталога.
4. Добавлять и редактировать товары, загружать фото с предпросмотром.
5. Смотреть отчёты за период: выручка по дням, заказы по статусам, топ-10 товаров.
6. Сортировать таблицу топ-10 товаров по столбцам.
7. Скачивать CSV-отчёт за период.
8. Открыть документацию API в Swagger (`/api/docs/`).

## API

| Метод | Адрес | Доступ | Что делает |
|---|---|---|---|
| GET | `/api/catalog/products/` | все | список товаров (пагинация, фильтры, поиск, сортировка) |
| GET | `/api/catalog/products/:id/` | все | один товар |
| GET | `/api/catalog/categories/` | все | категории |
| GET | `/api/catalog/occasions/` | все | поводы |
| POST | `/api/auth/register/` | все | регистрация |
| POST | `/api/auth/token/` | все | вход → access + refresh |
| POST | `/api/auth/token/refresh/` | все | новый access по refresh |
| GET | `/api/auth/me/` | вошедшие | пользователь + роль (`is_manager`) |
| GET | `/api/orders/` | покупатель | свои заказы |
| POST | `/api/orders/` | покупатель | оформить заказ |
| GET | `/api/orders/:id/` | владелец | заказ |
| GET | `/api/manager/orders/` | менеджер | все заказы, фильтр по статусу |
| POST | `/api/manager/orders/:id/status/` | менеджер | сменить статус |
| GET | `/api/manager/products/` | менеджер | список товаров |
| POST | `/api/manager/products/` | менеджер | создать товар |
| PATCH | `/api/manager/products/:id/` | менеджер | изменить товар (multipart) |
| GET | `/api/manager/reports/summary/?from=&to=` | менеджер | отчёт за период |
| GET | `/api/manager/reports/export/?from=&to=` | менеджер | CSV за период |
| GET | `/api/schema/` | все | OpenAPI-схема |
| GET | `/api/docs/` | все | Swagger UI |

Параметры каталога: `?page=`, `?page_size=`, `?category=<slug>`, `?occasion=<slug>`, `?search=`, `?ordering=price|-price|title|-title`.

Права:
- каталог, регистрация и вход — открыты (`AllowAny`);
- заказы покупателя — только свои (`IsAuthenticated`);
- адреса `/api/manager/...` — только группа «Менеджеры» / суперпользователь (`IsManager`);
- покупатель на `/api/manager/...` получает `403`, чужой заказ — `404`.

## Примеры JSON

### `GET /api/catalog/products/`

```json
{
  "count": 22,
  "next": "http://127.0.0.1:8000/api/catalog/products/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "title": "Букет из 101 алой розы",
      "category": "Монобукеты",
      "category_slug": "monobukety",
      "occasions": [],
      "description": "101 красная роза с эвкалиптом",
      "price": 15000.0,
      "stock": 6,
      "status": "in_stock",
      "image": "http://127.0.0.1:8000/media/products/101.jpg"
    }
  ]
}
```

### `POST /api/auth/token/`

```json
{
  "username": "anna",
  "password": "test-pass-123"
}
```

```json
{
  "refresh": "eyJ...",
  "access": "eyJ..."
}
```

### `GET /api/auth/me/`

```json
{
  "id": 1,
  "username": "anna",
  "email": "anna@example.com",
  "first_name": "Анна",
  "last_name": "Смирнова",
  "is_manager": false
}
```

Для менеджера: `"is_manager": true`.

### `POST /api/orders/`

```json
{
  "full_name": "Анна Смирнова",
  "phone": "+7 913 000-00-00",
  "address": "Новосибирск, ул. Ленина, 1",
  "delivery_date": "2026-12-25",
  "delivery_time": "14:00",
  "postcard_text": "С праздником!",
  "items": [
    { "product_id": 1, "quantity": 1 }
  ]
}
```

### `GET /api/manager/reports/summary/?from=2026-11-19&to=2026-12-19`

```json
{
  "from": "2026-11-19",
  "to": "2026-12-19",
  "revenue_by_day": [
    { "date": "2026-12-17", "revenue": 7500.0 }
  ],
  "statuses": [
    { "status": "new", "count": 2 },
    { "status": "done", "count": 1 }
  ],
  "top_products": [
    { "title": "Букет из 101 алой розы", "quantity": 1, "revenue": 15000.0 }
  ]
}
```

## Модуль М4. Отчёты для менеджера

- Страница отчётов в кабинете менеджера (`/manager/reports`).
- Период `from` / `to` хранится в адресе (`useSearchParams`), по умолчанию — последние 30 дней.
- График выручки по дням (без сторонних библиотек, CSS-столбики).
- Количество заказов по статусам.
- Таблица топ-10 товаров с сортировкой по столбцам на клиенте.
- Скачивание CSV через `fetch` + `Blob` с JWT-токеном (не простая ссылка).
- Сервер формирует CSV в UTF-8 с BOM, разделитель `;`, русские заголовки и дату `дд.мм.гггг чч:мм`.

## Расширения

- **Р10. Тёмная тема** — CSS-переменные, поддержка `prefers-color-scheme`, переключатель 🌙/☀️ в шапке, выбор сохраняется в `localStorage` (`flower-shop-theme`).
- **Р6. Разбиение кода** — страницы менеджера загружаются лениво через `React.lazy` + `Suspense`.
  В `npm run build` они вынесены в отдельные файлы:
  - `index-*.js` — 285.81 kB (gzip 89.41 kB)
  - `ManagerOrdersPage-*.js` — 2.65 kB
  - `ManagerReportsPage-*.js` — 3.82 kB
  - `ManagerProductsPage-*.js` — 4.49 kB
- **Р7. Документация API** — `drf-spectacular`: OpenAPI-схема `/api/schema/`, Swagger UI `/api/docs/`, русские описания у основных эндпоинтов.

Также реализованы:
- Error Boundary на уровне каркаса (`Layout`) — вместо белого экрана «Что-то пошло не так».
- Debounce поиска (`useDebounce`, 300 мс) и защита от гонки запросов.
- Серверная пагинация, поиск без учёта регистра (включая кириллицу), фильтры и сортировка.
- Команда `seed_demo` для наполнения базы без дублей.

## Запуск

### Backend

```powershell
cd backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

Сервер: `http://127.0.0.1:8000/`
Swagger: `http://127.0.0.1:8000/api/docs/`

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Приложение: `http://localhost:5173/`

Vite проксирует `/api` и `/media` на `http://127.0.0.1:8000` (см. `vite.config.js`).
Пример переменной окружения — `frontend/.env.example`:

```dotenv
VITE_API_URL=http://127.0.0.1:8000
```

## Демо-пользователи

| Роль | Логин | Пароль |
|---|---|---|
| Покупатель | `anna` | `test-pass-123` |
| Менеджер | `manager` | `manager-pass-123` |

## Проверки

Backend:

```powershell
cd backend
venv\Scripts\Activate.ps1
python manage.py check
python manage.py makemigrations --check
python manage.py test
```

Frontend:

```powershell
cd frontend
npm run lint
npm run build
```

## Примечания

- `db.sqlite3`, `media/`, `venv/`, `node_modules/`, `dist/` не коммитятся (см. `.gitignore`).
- Для чистого развёртывания достаточно `migrate` + `seed_demo`.
- Медиа товаров раздаётся Django в режиме `DEBUG=True` и проксируется Vite по `/media`.
- CSV-отчёт открывается в Excel как таблица: разделитель `;`, кодировка UTF-8 с BOM.


## Автор
Глоба Полина, группа ПИ402


## Мобильный клиент (Expo)

В папке `mobile/` — мобильный клиент на Expo (React Native) к тому же API Django.

### Что реализовано
- Каталог с поиском и чипсами категорий (`FlatList`).
- Карточка товара.
- Корзина (AsyncStorage), оформление заказа.
- Вход/регистрация по JWT (`expo-secure-store`).
- «Мои заказы» и экран заказа.
- Маска телефона (`+7 XXX XXX-XX-XX`) и даты (`ДД.ММ.ГГГГ`).

### Запуск

1. Django:
   ```powershell
   cd backend
   venv\Scripts\Activate.ps1
   python manage.py runserver 0.0.0.0:8000
   ```
2. Metro:
   ```powershell
   cd mobile
   npx expo start -c
   ```
3. Открыть в Safari на телефоне: `http://192.168.1.208:8081`
   или в Expo Go по QR (`npx expo login` + тот же аккаунт в Expo Go).

### Настройки
- `backend/config/settings.py`:
  `ALLOWED_HOSTS = ["localhost", "127.0.0.1", "192.168.1.208"]`,
  `CORS_ALLOWED_ORIGINS = ["http://192.168.1.208:8081", "http://localhost:8081"]`.
- `mobile/src/config.js`: `API_URL = 'http://192.168.1.208:8000'`.

### Как узнать IP компьютера
```powershell
ipconfig
```
Нужен «IPv4-адрес» у адаптера **Беспроводная сеть Wi-Fi** (у нас `192.168.1.208`).
`192.168.56.1` — виртуальный адаптер, он не подходит.

### Демо-пользователи
| Роль | Логин | Пароль |
|---|---|---|
| Покупатель | `anna` | `test-pass-123` |
| Менеджер | `manager` | `manager-pass-123` |