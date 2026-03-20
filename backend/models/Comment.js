const { pool } = require('../db');

class Comment {
    // Создать комментарий
    static async create(content, itemId, userId) {
        const [result] = await pool.execute(
            'INSERT INTO comments (content, item_id, user_id) VALUES (?, ?, ?)',
            [content, itemId, userId]
        );
        return this.findById(result.insertId);
    }

    // Найти комментарий по ID
    static async findById(id) {
        const [rows] = await pool.execute(
            `SELECT c.*, u.username as author 
             FROM comments c 
             JOIN users u ON c.user_id = u.id 
             WHERE c.id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    // Получить все комментарии для записи
    static async findByItem(itemId) {
        const [rows] = await pool.execute(
            `SELECT c.*, u.username as author 
             FROM comments c 
             JOIN users u ON c.user_id = u.id 
             WHERE c.item_id = ?
             ORDER BY c.created_at ASC`,
            [itemId]
        );
        return rows;
    }

    // Обновить комментарий
    static async update(id, content, userId) {
        await pool.execute(
            'UPDATE comments SET content = ? WHERE id = ? AND user_id = ?',
            [content, id, userId]
        );
        return this.findById(id);
    }

    // Удалить комментарий
    static async delete(id, userId) {
        const [result] = await pool.execute(
            'DELETE FROM comments WHERE id = ? AND user_id = ?',
            [id, userId]
        );
        return result.affectedRows > 0;
    }

    // Получить комментарии пользователя
    static async findByUser(userId) {
        const [rows] = await pool.execute(
            `SELECT c.*, i.title as item_title 
             FROM comments c 
             JOIN items i ON c.item_id = i.id 
             WHERE c.user_id = ?
             ORDER BY c.created_at DESC`,
            [userId]
        );
        return rows;
    }
}

module.exports = Comment;
