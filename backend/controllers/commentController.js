const Comment = require('../models/Comment');
const Item = require('../models/Item');

// Создать комментарий
async function createComment(req, res) {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const userId = req.user.id;
        console.log('[COMMENT CONTROLLER] Создание комментария:', { itemId: id, userId });

        // Проверка данных
        if (!content || content.trim() === '') {
            console.log('[COMMENT CONTROLLER] ❌ Пустой комментарий');
            return res.status(400).json({ error: 'Комментарий не может быть пустым' });
        }

        // Проверка существования записи
        const item = await Item.findById(id);
        if (!item) {
            console.log('[COMMENT CONTROLLER] ❌ Запись не найдена');
            return res.status(404).json({ error: 'Запись не найдена' });
        }

        const comment = await Comment.create(content, id, userId);
        console.log('[COMMENT CONTROLLER] ✅ Комментарий создан:', comment.id);

        res.status(201).json({
            message: 'Комментарий успешно создан',
            comment
        });
    } catch (error) {
        console.error('[COMMENT CONTROLLER] ❌ Ошибка создания комментария:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Обновить комментарий
async function updateComment(req, res) {
    try {
        const { id, cid } = req.params;
        const { content } = req.body;
        const userId = req.user.id;
        console.log('[COMMENT CONTROLLER] Обновление комментария:', { commentId: cid, userId });

        const comment = await Comment.findById(cid);
        if (!comment) {
            console.log('[COMMENT CONTROLLER] ❌ Комментарий не найден');
            return res.status(404).json({ error: 'Комментарий не найден' });
        }

        // Проверка прав доступа
        if (comment.user_id !== userId) {
            console.log('[COMMENT CONTROLLER] ❌ Нет прав на редактирование');
            return res.status(403).json({ error: 'Нет прав на редактирование' });
        }

        const updatedComment = await Comment.update(cid, content, userId);
        console.log('[COMMENT CONTROLLER] ✅ Комментарий обновлен');

        res.json({
            message: 'Комментарий успешно обновлен',
            comment: updatedComment
        });
    } catch (error) {
        console.error('[COMMENT CONTROLLER] ❌ Ошибка обновления комментария:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Удалить комментарий
async function deleteComment(req, res) {
    try {
        const { id, cid } = req.params;
        const userId = req.user.id;
        console.log('[COMMENT CONTROLLER] Удаление комментария:', { commentId: cid, userId });

        const comment = await Comment.findById(cid);
        if (!comment) {
            console.log('[COMMENT CONTROLLER] ❌ Комментарий не найден');
            return res.status(404).json({ error: 'Комментарий не найден' });
        }

        // Проверка прав доступа (автор комментария или автор записи)
        const item = await Item.findById(id);
        if (comment.user_id !== userId && item.user_id !== userId) {
            console.log('[COMMENT CONTROLLER] ❌ Нет прав на удаление');
            return res.status(403).json({ error: 'Нет прав на удаление' });
        }

        const deleted = await Comment.delete(cid, userId);
        if (deleted) {
            console.log('[COMMENT CONTROLLER] ✅ Комментарий удален');
            res.json({ message: 'Комментарий успешно удален' });
        } else {
            console.log('[COMMENT CONTROLLER] ❌ Ошибка удаления');
            res.status(500).json({ error: 'Ошибка при удалении' });
        }
    } catch (error) {
        console.error('[COMMENT CONTROLLER] ❌ Ошибка удаления комментария:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Получить все комментарии для записи
async function getComments(req, res) {
    try {
        const { id } = req.params;
        console.log('[COMMENT CONTROLLER] Получение комментариев:', { itemId: id });

        const comments = await Comment.findByItem(id);
        console.log('[COMMENT CONTROLLER] ✅ Найдено комментариев:', comments.length);

        res.json({ comments });
    } catch (error) {
        console.error('[COMMENT CONTROLLER] ❌ Ошибка получения комментариев:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

module.exports = { createComment, updateComment, deleteComment, getComments };
