// API модуль для взаимодействия с бэкендом
const API_URL = 'http://localhost:3001/api';

// Получение токена из localStorage
function getToken() {
    return localStorage.getItem('token');
}

// Сохранение токена
function setToken(token) {
    localStorage.setItem('token', token);
}

// Удаление токена
function removeToken() {
    localStorage.removeItem('token');
}

// Базовый запрос к API
async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    
    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        }
    };
    
    console.log('[API] Запрос:', endpoint, config.method);
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Ошибка запроса');
        }
        
        console.log('[API] Ответ:', data);
        return data;
    } catch (error) {
        console.error('[API] Ошибка:', error.message);
        throw error;
    }
}

// === АВТОРИЗАЦИЯ ===
async function register(username, email, password) {
    return apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password })
    });
}

async function login(email, password) {
    const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
    });
    if (data.token) {
        setToken(data.token);
    }
    return data;
}

function logout() {
    removeToken();
}

async function getProfile() {
    return apiRequest('/auth/me');
}

// === ЗАПИСИ ===
async function getItems(page = 1, limit = 10) {
    return apiRequest(`/items?page=${page}&limit=${limit}`);
}

async function getItemById(id) {
    return apiRequest(`/items/${id}`);
}

async function createItem(title, content, tags) {
    return apiRequest('/items', {
        method: 'POST',
        body: JSON.stringify({ title, content, tags })
    });
}

async function updateItem(id, title, content, tags) {
    return apiRequest(`/items/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ title, content, tags })
    });
}

async function deleteItem(id) {
    return apiRequest(`/items/${id}`, {
        method: 'DELETE'
    });
}

async function searchItems(query, page = 1, limit = 10) {
    return apiRequest(`/items/search?search=${encodeURIComponent(query)}&page=${page}&limit=${limit}`);
}

// === ЛАЙКИ ===
async function addLike(itemId) {
    return apiRequest(`/items/${itemId}/likes`, {
        method: 'POST'
    });
}

async function removeLike(itemId) {
    return apiRequest(`/items/${itemId}/likes`, {
        method: 'DELETE'
    });
}

async function getLikes(itemId) {
    return apiRequest(`/items/${itemId}/likes`);
}

// === КОММЕНТАРИИ ===
async function getComments(itemId) {
    return apiRequest(`/items/${itemId}/comments`);
}

async function createComment(itemId, content) {
    return apiRequest(`/items/${itemId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content })
    });
}

async function updateComment(itemId, commentId, content) {
    return apiRequest(`/items/${itemId}/comments/${commentId}`, {
        method: 'PUT',
        body: JSON.stringify({ content })
    });
}

async function deleteComment(itemId, commentId) {
    return apiRequest(`/items/${itemId}/comments/${commentId}`, {
        method: 'DELETE'
    });
}

// Экспорт функций
window.API = {
    // Авторизация
    register,
    login,
    logout,
    getProfile,
    getToken,
    
    // Записи
    getItems,
    getItemById,
    createItem,
    updateItem,
    deleteItem,
    searchItems,
    
    // Лайки
    addLike,
    removeLike,
    getLikes,
    
    // Комментарии
    getComments,
    createComment,
    updateComment,
    deleteComment
};
