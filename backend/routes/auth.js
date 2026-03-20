const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// POST /api/auth/register - Регистрация
router.post('/register', authController.register);

// POST /api/auth/login - Вход
router.post('/login', authController.login);

// POST /api/auth/logout - Выход
router.post('/logout', authenticateToken, authController.logout);

// GET /api/auth/me - Профиль текущего пользователя
router.get('/me', authenticateToken, authController.getProfile);

module.exports = router;
