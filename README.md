# Flower Shop Platform

Платформа цветочного магазина: React SPA + Django REST API.

## Структура

- `backend/` — Django + DRF + SimpleJWT
- `frontend/` — React + Vite + React Router

## Роли

- **Покупатель** — просматривает каталог, оформляет заказы, смотрит свои заказы.
- **Сотрудник (менеджер)** — управляет заказами и каталогом, смотрит отчёты.

## Сценарии

### Покупатель может
1. Просматривать каталог с фильтрами по категории и поводу, поиском и сортировкой.
2. Открыть карточку товара.
3. Добавить товар в корзину и изменить количество.
4. Оформить заказ с датой и временем доставки.
5. Видеть свои заказы и статус каждого.
6. Зарегистрироваться и войти.
7. Выйти из аккаунта.

### Сотрудник может
1. Видеть список всех заказов с фильтром по статусу.
2. Менять статус заказа допустимыми переходами.
3. Видеть список товаров каталога.
4. Добавлять и редактировать товары, загружать фото.
5. Смотреть отчёты за период: выручка по дням, заказы по статусам, топ-10 товаров, CSV.

## API

| Метод | Адрес | Доступ | Что делает |
|---|---|---|---|
| GET | `/api/catalog/products/` | все | список товаров (пагинация, фильтры, поиск, сортировка) |
| GET | `/api/catalog/products/:id/` | все | один товар |
| GET | `/api/catalog/categories/` | все | категории |
| GET | `/api/catalog/occasions/` | все | поводы |
| POST | `/api/auth/register/` | все | регистрация |
| POST | `/api/auth/token/` | все | вход → access + refresh |
| POST | `/api/auth/token/refresh/` | все | новый access |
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
| GET | `/api/manager/reports/export/?from=&to=` | менеджер | CSV |

Параметры каталога: `?page=`, `?page_size=`, `?category=<slug>`, `?occasion=<slug>`, `?search=`, `?ordering=price|-price|title|-title`.

## Расширения

- **Р6. Разбиение кода** — страницы менеджера загружаются лениво (`React.lazy` + `Suspense`).
  В `npm run build` они вынесены в отдельные файлы.
  До: `index-xxxx.js` — X КБ.
  После: `index-xxxx.js` — Y КБ + `ManagerOrdersPage-xxxx.js`, `ManagerProductsPage-xxxx.js`,
  `ManagerReportsPage-xxxx.js` (по Z КБ).

## Примеры JSON

### `GET /api/catalog/products/`

```json
{
  "count": 20,
  "next": "http://127.0.0.1:8000/api/catalog/products/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "title": "Букет из 101 алой розы",
      "category": "Монобукеты",
      "category_slug": "monobukety",
      "occasions": [],
      "description": "...",
      "price": 15000.0,
      "stock": 6,
      "status": "in_stock",
      "image": "http://127.0.0.1:8000/media/products/101.jpg"
    }
  ]
}

