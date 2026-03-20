const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const { testConnection } = require('./db');
const authRoutes = require('./routes/auth');
const itemRoutes = require('./routes/items');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Логирование запросов
app.use((req, res, next) => {
    console.log(`[API] ${req.method} ${req.path}`);
    next();
});

// Маршруты
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);

// Главный маршрут
app.get('/', (req, res) => {
    res.json({
        message: 'Добро пожаловать в API личного блога',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                logout: 'POST /api/auth/logout',
                profile: 'GET /api/auth/me'
            },
            items: {
                list: 'GET /api/items?page=1&limit=10',
                get: 'GET /api/items/:id',
                create: 'POST /api/items',
                update: 'PUT /api/items/:id',
                delete: 'DELETE /api/items/:id',
                search: 'GET /api/items/search?search=...',
                likes: 'POST/DELETE /api/items/:id/likes',
                comments: 'GET/POST /api/items/:id/comments'
            }
        }
    });
});

// Обработка 404
app.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
});

// Обработка ошибок
app.use((err, req, res, next) => {
    console.error('[ERROR]', err.message);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

// Запуск сервера
async function startServer() {
    console.log('[SERVER] 🚀 Запуск сервера...');
    
    // Проверка подключения к БД
    const dbConnected = await testConnection();
    if (!dbConnected) {
        console.log('[SERVER] ⚠️  Сервер запущен без подключения к базе данных');
    }
    
    app.listen(PORT, () => {
        console.log(`[SERVER] ✅ Сервер запущен на http://localhost:${PORT}`);
        console.log(`[SERVER] 📡 API доступно на http://localhost:${PORT}/api`);
    });
}

startServer();

module.exports = app;
