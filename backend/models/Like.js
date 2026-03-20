const { pool } = require('../db');

class Like {
    // Добавить лайк
    static async add(itemId, userId) {
        try {
            await pool.execute(
                'INSERT INTO likes (item_id, user_id) VALUES (?, ?)',
                [itemId, userId]
            );
            return true;
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return false; // Лайк уже существует
            }
            throw error;
        }
    }

    // Удалить лайк
    static async remove(itemId, userId) {
        const [result] = await pool.execute(
            'DELETE FROM likes WHERE item_id = ? AND user_id = ?',
            [itemId, userId]
        );
        return result.affectedRows > 0;
    }

    // Получить количество лайков для записи
    static async countByItem(itemId) {
        const [rows] = await pool.execute(
            'SELECT COUNT(*) as count FROM likes WHERE item_id = ?',
            [itemId]
        );
        return rows[0].count;
    }

    // Проверить, лайкнул ли пользователь
    static async userLiked(itemId, userId) {
        const [rows] = await pool.execute(
            'SELECT * FROM likes WHERE item_id = ? AND user_id = ?',
            [itemId, userId]
        );
        return rows.length > 0;
    }

    // Получить все лайки пользователя
    static async findByUser(userId) {
        const [rows] = await pool.execute(
            'SELECT * FROM likes WHERE user_id = ?',
            [userId]
        );
        return rows;
    }
}

module.exports = Like;
