const Like = require('../models/Like');
const Item = require('../models/Item');

// Добавить лайк
async function addLike(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        console.log('[LIKE CONTROLLER] Добавление лайка:', { itemId: id, userId });

        // Проверка существования записи
        const item = await Item.findById(id);
        if (!item) {
            console.log('[LIKE CONTROLLER] ❌ Запись не найдена');
            return res.status(404).json({ error: 'Запись не найдена' });
        }

        const added = await Like.add(id, userId);
        if (!added) {
            console.log('[LIKE CONTROLLER] ℹ️ Лайк уже существует');
            return res.status(400).json({ error: 'Вы уже лайкнули эту запись' });
        }

        const likesCount = await Like.countByItem(id);
        console.log('[LIKE CONTROLLER] ✅ Лайк добавлен, всего лайков:', likesCount);

        res.json({
            message: 'Лайк добавлен',
            likesCount
        });
    } catch (error) {
        console.error('[LIKE CONTROLLER] ❌ Ошибка добавления лайка:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Удалить лайк
async function removeLike(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        console.log('[LIKE CONTROLLER] Удаление лайка:', { itemId: id, userId });

        const removed = await Like.remove(id, userId);
        if (!removed) {
            console.log('[LIKE CONTROLLER] ℹ️ Лайк не найден');
            return res.status(400).json({ error: 'Лайк не найден' });
        }

        const likesCount = await Like.countByItem(id);
        console.log('[LIKE CONTROLLER] ✅ Лайк удален, всего лайков:', likesCount);

        res.json({
            message: 'Лайк удален',
            likesCount
        });
    } catch (error) {
        console.error('[LIKE CONTROLLER] ❌ Ошибка удаления лайка:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Получить количество лайков
async function getLikes(req, res) {
    try {
        const { id } = req.params;
        console.log('[LIKE CONTROLLER] Получение лайков:', { itemId: id });

        const likesCount = await Like.countByItem(id);
        const userLiked = req.user ? await Like.userLiked(id, req.user.id) : false;

        res.json({
            itemId: parseInt(id),
            likesCount,
            userLiked
        });
    } catch (error) {
        console.error('[LIKE CONTROLLER] ❌ Ошибка получения лайков:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

module.exports = { addLike, removeLike, getLikes };
