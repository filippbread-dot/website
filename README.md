# Личный блог - Проектная работа

Веб-приложение личного блога с возможностью создания записей, лайков и комментариев.

## 📋 Стек технологий

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Node.js + Express
- **База данных:** MySQL (phpMyAdmin)
- **Аутентификация:** JWT

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
cd backend
npm install
```

### 2. Настройка базы данных

1. Откройте phpMyAdmin (обычно http://localhost/phpmyadmin)
2. Создайте базу данных `my_website_db` (кодировка utf8mb4_unicode_ci)
3. Импортируйте файл `database/schema.sql`

### 3. Настройка конфигурации

Отредактируйте файл `backend/.env`:

```
DB_HOST=localhost
DB_USER=root
DB_PASS=ваш_пароль
DB_NAME=my_website_db
JWT_SECRET=ваш_секретный_ключ
PORT=3001
```

### 4. Запуск сервера

```bash
# Терминал 1 - Бэкенд
cd backend
npm run dev

# Терминал 2 - Фронтенд (опционально, можно открыть index.html в браузере)
# Просто откройте frontend/index.html в браузере
```

## 📡 API Endpoints

### Авторизация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `POST /api/auth/logout` - Выход
- `GET /api/auth/me` - Профиль

### Записи
- `GET /api/items?page=1&limit=10` - Список записей
- `GET /api/items/:id` - Одна запись
- `POST /api/items` - Создать запись
- `PUT /api/items/:id` - Обновить запись
- `DELETE /api/items/:id` - Удалить запись
- `GET /api/items/search?search=...` - Поиск

### Лайки
- `POST /api/items/:id/likes` - Добавить лайк
- `DELETE /api/items/:id/likes` - Удалить лайк
- `GET /api/items/:id/likes` - Получить лайки

### Комментарии
- `GET /api/items/:id/comments` - Список комментариев
- `POST /api/items/:id/comments` - Создать комментарий
- `PUT /api/items/:id/comments/:cid` - Обновить комментарий
- `DELETE /api/items/:id/comments/:cid` - Удалить комментарий

## 🧪 Тестирование

### Через curl

```bash
# Регистрация
curl -X POST http://localhost:3001/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"testuser\",\"email\":\"test@mail.ru\",\"password\":\"12345\"}"

# Вход
curl -X POST http://localhost:3001/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@mail.ru\",\"password\":\"12345\"}"

# Получить записи
curl http://localhost:3001/api/items
```

## 📁 Структура проекта

```
ПРОЕКТ/
├── database/
│   └── schema.sql
├── backend/
│   ├── app.js
│   ├── db.js
│   ├── .env
│   ├── package.json
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── middleware/
└── frontend/
    ├── index.html
    └── src/
        ├── api/
        ├── styles/
        ├── auth.js
        └── app.js
```

## 👨‍💻 Автор

Студент группы СИП-423/433/443

---

## 📤 Загрузка на GitHub

### Шаг 1. Инициализация Git

```bash
# Откройте PowerShell в папке проекта
cd c:\Users\3402p\Desktop\ПРОЕКТ

# Инициализируйте репозиторий
git init

# Добавьте все файлы
git add .
```

### Шаг 2. Создание коммита

```bash
git commit -m "Реализован полный функционал: авторизация, CRUD, лайки, комментарии"
```

### Шаг 3. Привязка к удалённому репозиторию

```bash
git branch -M main
git remote add origin https://github.com/filippbread-dot/website.git
```

### Шаг 4. Отправка на GitHub

```bash
git push -u origin main
```

### 🔁 Если нужно обновить проект после изменений:

```bash
git add .
git commit -m "Описание изменений"
git push origin main
```

### ⚠️ Важно!

Файл `.env` **не загружается** на GitHub (добавлен в `.gitignore`).
После клонирования репозитория создайте `.env` вручную на основе `.env.example`.
