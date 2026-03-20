const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const likeController = require('../controllers/likeController');
const commentController = require('../controllers/commentController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// GET /api/items - Получить все записи (с пагинацией)
router.get('/', itemController.getAll);

// GET /api/items/search?search=... - Поиск записей
router.get('/search', itemController.search);

// GET /api/items/:id - Получить одну запись
router.get('/:id', optionalAuth, itemController.getById);

// POST /api/items - Создать новую запись (требуется авторизация)
router.post('/', authenticateToken, itemController.create);

// PUT /api/items/:id - Обновить запись (требуется авторизация)
router.put('/:id', authenticateToken, itemController.update);

// DELETE /api/items/:id - Удалить запись (требуется авторизация)
router.delete('/:id', authenticateToken, itemController.remove);

// === МАРШРУТЫ ДЛЯ ЛАЙКОВ ===
// POST /api/items/:id/likes - Добавить лайк
router.post('/:id/likes', authenticateToken, likeController.addLike);

// DELETE /api/items/:id/likes - Удалить лайк
router.delete('/:id/likes', authenticateToken, likeController.removeLike);

// GET /api/items/:id/likes - Получить лайки
router.get('/:id/likes', optionalAuth, likeController.getLikes);

// === МАРШРУТЫ ДЛЯ КОММЕНТАРИЕВ ===
// GET /api/items/:id/comments - Получить комментарии
router.get('/:id/comments', commentController.getComments);

// POST /api/items/:id/comments - Создать комментарий
router.post('/:id/comments', authenticateToken, commentController.createComment);

// PUT /api/items/:id/comments/:cid - Обновить комментарий
router.put('/:id/comments/:cid', authenticateToken, commentController.updateComment);

// DELETE /api/items/:id/comments/:cid - Удалить комментарий
router.delete('/:id/comments/:cid', authenticateToken, commentController.deleteComment);

module.exports = router;
