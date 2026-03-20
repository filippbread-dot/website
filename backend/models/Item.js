const { pool } = require('../db');

class Item {
    // Получить все записи с пагинацией
    static async findAll(page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const [rows] = await pool.execute(
            `SELECT i.*, u.username as author 
             FROM items i 
             JOIN users u ON i.user_id = u.id 
             ORDER BY i.created_at DESC 
             LIMIT ? OFFSET ?`,
            [parseInt(limit), parseInt(offset)]
        );
        
        const [countRows] = await pool.execute('SELECT COUNT(*) as total FROM items');
        const total = countRows[0].total;
        
        return {
            items: rows,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }

    // Найти запись по ID
    static async findById(id) {
        const [rows] = await pool.execute(
            `SELECT i.*, u.username as author 
             FROM items i 
             JOIN users u ON i.user_id = u.id 
             WHERE i.id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    // Создать новую запись
    static async create(title, content, tags, userId) {
        const tagsJson = tags ? JSON.stringify(tags) : '[]';
        const [result] = await pool.execute(
            'INSERT INTO items (title, content, tags, user_id) VALUES (?, ?, ?, ?)',
            [title, content, tagsJson, userId]
        );
        return this.findById(result.insertId);
    }

    // Обновить запись
    static async update(id, title, content, tags, userId) {
        const tagsJson = tags ? JSON.stringify(tags) : '[]';
        await pool.execute(
            'UPDATE items SET title = ?, content = ?, tags = ? WHERE id = ? AND user_id = ?',
            [title, content, tagsJson, id, userId]
        );
        return this.findById(id);
    }

    // Удалить запись
    static async delete(id, userId) {
        const [result] = await pool.execute(
            'DELETE FROM items WHERE id = ? AND user_id = ?',
            [id, userId]
        );
        return result.affectedRows > 0;
    }

    // Поиск по названию или тегам
    static async search(query, page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const searchTerm = `%${query}%`;
        
        const [rows] = await pool.execute(
            `SELECT i.*, u.username as author 
             FROM items i 
             JOIN users u ON i.user_id = u.id 
             WHERE i.title LIKE ? OR i.tags LIKE ?
             ORDER BY i.created_at DESC 
             LIMIT ? OFFSET ?`,
            [searchTerm, searchTerm, parseInt(limit), parseInt(offset)]
        );
        
        const [countRows] = await pool.execute(
            'SELECT COUNT(*) as total FROM items WHERE title LIKE ? OR tags LIKE ?',
            [searchTerm, searchTerm]
        );
        const total = countRows[0].total;
        
        return {
            items: rows,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }

    // Получить записи пользователя
    static async findByUser(userId) {
        const [rows] = await pool.execute(
            `SELECT i.*, u.username as author 
             FROM items i 
             JOIN users u ON i.user_id = u.id 
             WHERE i.user_id = ?
             ORDER BY i.created_at DESC`,
            [userId]
        );
        return rows;
    }
}

module.exports = Item;
