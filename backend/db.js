const mysql = require('mysql2/promise');
require('dotenv').config();

// Создание пула подключений к базе данных
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'my_website_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Проверка подключения
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('[DB] ✅ Успешное подключение к базе данных');
        connection.release();
        return true;
    } catch (error) {
        console.error('[DB] ❌ Ошибка подключения к базе данных:', error.message);
        return false;
    }
}

module.exports = { pool, testConnection };
