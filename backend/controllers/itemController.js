const Item = require('../models/Item');
const Like = require('../models/Like');
const Comment = require('../models/Comment');

// Получить все записи с пагинацией
async function getAll(req, res) {
    try {
        const page = req.query.page || 1;
        const limit = req.query.limit || 10;
        console.log('[ITEM CONTROLLER] Получение списка записей:', { page, limit });

        const result = await Item.findAll(page, limit);
        console.log('[ITEM CONTROLLER] ✅ Найдено записей:', result.items.length);

        res.json({
            items: result.items,
            pagination: result.pagination
        });
    } catch (error) {
        console.error('[ITEM CONTROLLER] ❌ Ошибка получения записей:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Получить одну запись по ID
async function getById(req, res) {
    try {
        const { id } = req.params;
        console.log('[ITEM CONTROLLER] Получение записи:', { id });

        const item = await Item.findById(id);
        if (!item) {
            console.log('[ITEM CONTROLLER] ❌ Запись не найдена');
            return res.status(404).json({ error: 'Запись не найдена' });
        }

        // Получаем количество лайков
        const likesCount = await Like.countByItem(id);
        const comments = await Comment.findByItem(id);

        console.log('[ITEM CONTROLLER] ✅ Запись получена');

        res.json({
            item: {
                ...item,
                likesCount,
                commentsCount: comments.length,
                comments
            }
        });
    } catch (error) {
        console.error('[ITEM CONTROLLER] ❌ Ошибка получения записи:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Создать новую запись
async function create(req, res) {
    try {
        const { title, content, tags } = req.body;
        const userId = req.user.id;
        console.log('[ITEM CONTROLLER] Создание записи:', { title, userId });

        if (!title) {
            console.log('[ITEM CONTROLLER] ❌ Отсутствует заголовок');
            return res.status(400).json({ error: 'Заголовок обязателен' });
        }

        const item = await Item.create(title, content, tags, userId);
        console.log('[ITEM CONTROLLER] ✅ Запись создана:', item.id);

        res.status(201).json({
            message: 'Запись успешно создана',
            item
        });
    } catch (error) {
        console.error('[ITEM CONTROLLER] ❌ Ошибка создания записи:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Обновить запись
async function update(req, res) {
    try {
        const { id } = req.params;
        const { title, content, tags } = req.body;
        const userId = req.user.id;
        console.log('[ITEM CONTROLLER] Обновление записи:', { id, userId });

        const item = await Item.findById(id);
        if (!item) {
            console.log('[ITEM CONTROLLER] ❌ Запись не найдена');
            return res.status(404).json({ error: 'Запись не найдена' });
        }

        // Проверка прав доступа
        if (item.user_id !== userId) {
            console.log('[ITEM CONTROLLER] ❌ Нет прав на редактирование');
            return res.status(403).json({ error: 'Нет прав на редактирование' });
        }

        const updatedItem = await Item.update(id, title, content, tags, userId);
        console.log('[ITEM CONTROLLER] ✅ Запись обновлена');

        res.json({
            message: 'Запись успешно обновлена',
            item: updatedItem
        });
    } catch (error) {
        console.error('[ITEM CONTROLLER] ❌ Ошибка обновления записи:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Удалить запись
async function remove(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        console.log('[ITEM CONTROLLER] Удаление записи:', { id, userId });

        const item = await Item.findById(id);
        if (!item) {
            console.log('[ITEM CONTROLLER] ❌ Запись не найдена');
            return res.status(404).json({ error: 'Запись не найдена' });
        }

        // Проверка прав доступа
        if (item.user_id !== userId) {
            console.log('[ITEM CONTROLLER] ❌ Нет прав на удаление');
            return res.status(403).json({ error: 'Нет прав на удаление' });
        }

        const deleted = await Item.delete(id, userId);
        if (deleted) {
            console.log('[ITEM CONTROLLER] ✅ Запись удалена');
            res.json({ message: 'Запись успешно удалена' });
        } else {
            console.log('[ITEM CONTROLLER] ❌ Ошибка удаления');
            res.status(500).json({ error: 'Ошибка при удалении' });
        }
    } catch (error) {
        console.error('[ITEM CONTROLLER] ❌ Ошибка удаления записи:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

// Поиск записей
async function search(req, res) {
    try {
        const query = req.query.search;
        const page = req.query.page || 1;
        const limit = req.query.limit || 10;
        console.log('[ITEM CONTROLLER] Поиск:', { query, page, limit });

        if (!query) {
            console.log('[ITEM CONTROLLER] ❌ Отсутствует поисковый запрос');
            return res.status(400).json({ error: 'Поисковый запрос обязателен' });
        }

        const result = await Item.search(query, page, limit);
        console.log('[ITEM CONTROLLER] ✅ Найдено записей:', result.items.length);

        res.json({
            items: result.items,
            pagination: result.pagination
        });
    } catch (error) {
        console.error('[ITEM CONTROLLER] ❌ Ошибка поиска:', error.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
}

module.exports = { getAll, getById, create, update, remove, search };
