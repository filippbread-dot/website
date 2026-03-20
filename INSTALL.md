# Инструкция по установке и запуску проекта

## ⚠️ Требования

Для работы проекта необходимо установить:

### 1. Node.js (рекомендуется)
- Скачайте с https://nodejs.org/ (версия LTS)
- Установите и перезагрузите компьютер

### 2. MySQL Server
- Скачайте MySQL Community Server с https://dev.mysql.com/downloads/
- Или используйте XAMPP/OpenServer (включает MySQL + phpMyAdmin)

### 3. Альтернатива: OpenServer
- Скачайте с https://ospanel.io/
- Запустите OpenServer - он автоматически запустит Apache, MySQL и PHP

---

## 📋 Пошаговая установка

### Шаг 1: Установка Node.js зависимостей

```bash
cd backend
npm install
```

### Шаг 2: Настройка базы данных

1. Запустите MySQL (через XAMPP/OpenServer или отдельно)
2. Откройте phpMyAdmin (http://localhost/phpmyadmin)
3. Создайте базу данных `my_website_db` с кодировкой `utf8mb4_unicode_ci`
4. Выполните SQL файл `database/schema.sql` (вкладка SQL или Импорт)

### Шаг 3: Настройка .env

Откройте `backend/.env` и укажите:

```
DB_HOST=localhost
DB_USER=root
DB_PASS=ваш_пароль_от_mysql
DB_NAME=my_website_db
JWT_SECRET=my-super-secret-key-2026
PORT=3001
```

### Шаг 4: Запуск сервера

```bash
cd backend
npm run dev
```

Сервер запустится на http://localhost:3001

### Шаг 5: Открытие фронтенда

Просто откройте файл `frontend/index.html` в браузере.

---

## 🧪 Проверка работоспособности

### Тест через браузер:
1. Откройте `frontend/index.html`
2. Зарегистрируйтесь
3. Войдите
4. Создайте запись
5. Проверьте лайки и комментарии

### Тест через консоль (если установлен Node.js):
```bash
cd backend
node test.js
```

---

## 🔧 Возможные проблемы

### Ошибка: "npm не является внутренней или внешней командой"
→ Установите Node.js с https://nodejs.org/

### Ошибка: "ECONNREFUSED" при подключении к БД
→ Запустите MySQL сервер
→ Проверьте логин/пароль в .env

### Ошибка CORS
→ Убедитесь, что сервер запущен
→ Проверьте, что frontend обращается к правильному URL

---

## 📞 Контакты

При возникновении проблем проверьте логи в консоли сервера.
