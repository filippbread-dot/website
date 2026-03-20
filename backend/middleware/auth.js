const jwt = require('jsonwebtoken');

// Middleware для проверки JWT-токена
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    console.log('[AUTH] Проверка токена:', token ? 'токен получен' : 'токен отсутствует');

    if (!token) {
        console.log('[AUTH] ❌ Токен не предоставлен');
        return res.status(401).json({ error: 'Токен не предоставлен' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            console.log('[AUTH] ❌ Ошибка проверки токена:', err.message);
            return res.status(403).json({ error: 'Неверный токен' });
        }
        console.log('[AUTH] ✅ Токен проверен, пользователь:', user.username);
        req.user = user;
        next();
    });
}

// Опциональный middleware (не требует авторизацию)
function optionalAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (!err) {
                req.user = user;
            }
        });
    }
    next();
}

module.exports = { authenticateToken, optionalAuth };
