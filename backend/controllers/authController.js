const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Регистрация нового пользователя
async function register(req, res) {
    try {
        const { username, email, password } = req.body;
        console.log('[AUTH CONTROLLER] Регистрация:', { username, email });

        // Проверка данных
        if (!username || !email || !password) {
            console.log('[AUTH CONTROLLER] ❌ Отсутствуют обязательные поля');
            return res.status(400).json({ error: 'Все поля обязательны' });
        }

        // Проверка существующего пользователя
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            console.log('[AUTH CONTROLLER] ❌ Email уже зарегистрирован');
            return res.status(400).json({ error: 'Email уже зарегистрирован' });
        }

        // Создание пользователя
        const user = await User.create(username, email, password);
        console.log('[AUTH CONTROLLER] ✅ Пользователь создан:', user.id);

        res.status(201).json({
            message: 'Пользователь успешно зарегистрирован',
            user: { id: user.id, username: user.username, email: user.email }
        });
    } catch (error) {
        console.error('[AUTH CONTROLLER] ❌ Ошибка регистрации:', error.message);
        res.status(500).json({ error: 'Ошибка сервера при регистрации' });
    }
}

// Вход в систему
async function login(req, res) {
    try {
        const { email, password } = req.body;
        console.log('[AUTH CONTROLLER] Вход:', { email });

        if (!email || !password) {
            console.log('[AUTH CONTROLLER] ❌ Отсутствуют email или пароль');
            return res.status(400).json({ error: 'Email и пароль обязательны' });
        }

        // Поиск пользователя
        const user = await User.findByEmail(email);
        if (!user) {
            console.log('[AUTH CONTROLLER] ❌ Пользователь не найден');
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }

        // Проверка пароля
        const isValid = await User.verifyPassword(password, user.password);
        if (!isValid) {
            console.log('[AUTH CONTROLLER] ❌ Неверный пароль');
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }

        // Генерация JWT токена
        const token = jwt.sign(
            { id: user.id, username: user.username, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('[AUTH CONTROLLER] ✅ Вход успешен, токен выдан');

        res.json({
            message: 'Вход успешен',
            token,
            user: { id: user.id, username: user.username, email: user.email }
        });
    } catch (error) {
        console.error('[AUTH CONTROLLER] ❌ Ошибка входа:', error.message);
        res.status(500).json({ error: 'Ошибка сервера при входе' });
    }
}

// Выход из системы (на клиенте удаляем токен)
async function logout(req, res) {
    console.log('[AUTH CONTROLLER] Выход пользователя');
    res.json({ message: 'Выход успешен' });
}

// Получение профиля текущего пользователя
async function getProfile(req, res) {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            console.log('[AUTH CONTROLLER] ❌ Пользователь не найден');
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        console.log('[AUTH CONTROLLER] ✅ Профиль получен:', user.username);
        res.json({ user });
    } catch (error) {
        console.error('[AUTH CONTROLLER] ❌ Ошибка получения профиля:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

module.exports = { register, login, logout, getProfile };
