// Тестовый скрипт для проверки API
const http = require('http');

const BASE_URL = 'http://localhost:3001/api';

// Утилита для HTTP запросов
function request(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port || 3001,
            path: url.pathname + url.search,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(body);
                    console.log(`[${method}] ${path} - ${res.statusCode}`);
                    resolve({ status: res.statusCode, data: json });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', reject);
        
        if (data) {
            req.write(JSON.stringify(data));
        }
        
        req.end();
    });
}

// Запуск тестов
async function runTests() {
    console.log('=== ЗАПУСК ТЕСТОВ API ===\n');
    
    try {
        // Тест 1: Проверка главного эндпоинта
        console.log('1. Проверка главного эндпоинта...');
        const main = await request('GET', '/');
        console.log('   Ответ:', main.data.message || 'OK');
        
        // Тест 2: Регистрация
        console.log('\n2. Регистрация пользователя...');
        const email = `test${Date.now()}@mail.ru`;
        const register = await request('POST', '/auth/register', {
            username: 'TestUser',
            email: email,
            password: '12345'
        });
        console.log('   Статус:', register.status);
        console.log('   Ответ:', register.data.message || register.data.error);
        
        // Тест 3: Вход
        console.log('\n3. Вход в систему...');
        const login = await request('POST', '/auth/login', {
            email: email,
            password: '12345'
        });
        console.log('   Статус:', login.status);
        const token = login.data.token;
        if (token) {
            console.log('   Токен получен:', token.substring(0, 20) + '...');
        }
        
        // Тест 4: Создание записи (с токеном)
        if (token) {
            console.log('\n4. Создание записи...');
            const createItem = await request('POST', '/items', {
                title: 'Тестовая запись',
                content: 'Это тестовая запись для проверки API',
                tags: ['тест', 'api']
            }, { 'Authorization': `Bearer ${token}` });
            console.log('   Статус:', createItem.status);
            console.log('   Ответ:', createItem.data.message || createItem.data.error);
        }
        
        // Тест 5: Получение списка записей
        console.log('\n5. Получение списка записей...');
        const items = await request('GET', '/items?page=1&limit=10');
        console.log('   Статус:', items.status);
        console.log('   Записей:', items.data.items ? items.data.items.length : 0);
        
        // Тест 6: Поиск
        console.log('\n6. Поиск записей...');
        const search = await request('GET', '/items/search?search=тест');
        console.log('   Статус:', search.status);
        console.log('   Найдено:', search.data.items ? search.data.items.length : 0);
        
        console.log('\n=== ТЕСТЫ ЗАВЕРШЕНЫ ===');
        
    } catch (error) {
        console.error('Ошибка тестирования:', error.message);
        console.log('\nУбедитесь, что сервер запущен (npm run dev)');
    }
}

runTests();
