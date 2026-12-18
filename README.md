# Дифференцированный зачёт — «Подарки Деда Мороза»

Учебный проект для Аурелиу Бэжеряну. Исходное приложение предоставлено преподавателем; набор тестов подготовлен с помощью ChatGPT. Результаты реального запуска необходимо получить локально.

## Установка (macOS, Node.js 20/22)

```bash
npm install
cp -n .env.example .env
```

В тестах используются отдельные настройки БД и секреты, `.env` не публикуется. Для обычного сервера при необходимости замените JWT_SECRET в `.env` на собственный секрет.

## Запуск тестов

```bash
npm run test:unit     # 32 теста сервисов
npm run test:api      # 19 API-тестов
npm test              # все 51 тест Jest
npm run test:e2e      # 30 E2E, установленный Google Chrome
npm run report        # HTML-отчёт Playwright
```

При отсутствии Google Chrome можно использовать штатный Chromium:

```bash
npx playwright install chromium
PW_BROWSER=chromium npm run test:e2e
```

Команда `npm run test:all` последовательно запускает Jest и E2E (второй набор запускается только при успехе первого). Playwright сам поднимает сервер на порту 3100. Отдельно запускать приложение перед E2E не нужно. Для ручной проверки сайта: `npm start` → http://localhost:3000.

## Покрытие сценариев

| Группа | Файл | Тестов |
| --- | --- | ---: |
| Jest, сервисы | tests/unit/services/auth.test.js | 8 |
| Jest, сервисы | tests/unit/services/gift.test.js | 12 |
| Jest, сервисы | tests/unit/services/order.test.js | 12 |
| Jest + Supertest | tests/unit/api/auth.test.js | 6 |
| Jest + Supertest | tests/unit/api/gifts.test.js | 3 |
| Jest + Supertest | tests/unit/api/orders.test.js | 7 |
| Jest + Supertest | tests/unit/api/profile.test.js | 3 |
| Playwright | tests/e2e/auth.spec.js | 10 |
| Playwright | tests/e2e/gifts.spec.js | 6 |
| Playwright | tests/e2e/orders.spec.js | 10 |
| Playwright | tests/e2e/profile.spec.js | 4 |
| **Всего** | | **81** |

## Изоляция тестов

- Jest: настоящая SQLite в памяти, схема пересоздаётся между сценариями. Supertest импортирует Express-приложение без запуска отдельного сервера.
- Playwright: отдельная SQLite в `.test-data`, один worker, новые browser contexts, очистка заказов и пользователей и восстановление количества подарков перед каждым тестом. Внешние URL картинок блокируются для независимости от сети; проверяется локальный fallback.
- Тест отката транзакции моделирует сбой вставки заказа после изменения баланса и склада; проверяет, что изменения не сохранились.

## Найденное несоответствие и исправление

В исходном `src/routes/pages.js` использовался API-middleware `requireAuth`: гость при переходе на `/profile` получал 401 с JSON вместо редиректа `/login`, требуемого заданием. Добавлен отдельный `requirePageAuth` для HTML-страниц `/profile` и `/orders`. API по-прежнему возвращает 401. Остальная бизнес-логика не менялась.

## Отчёт

См. `TEST_REPORT.md`. Фактические результаты, ошибки и скриншоты добавляются после запуска. Синтаксис JS проверен через `node --check`; запуск тестов в среде подготовки не выполнен из-за отсутствия доступа к npm registry.
