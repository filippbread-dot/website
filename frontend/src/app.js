// Основное приложение
let currentPage = 1;
let currentPostId = null;

// Показ уведомления
function showNotification(message, type = 'info') {
    const container = document.getElementById('notifications');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    container.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Переключение секций
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'none';
    });
    document.getElementById(sectionId).style.display = 'block';
    
    // Скрываем форму создания/авторизации при переключении
    if (sectionId !== 'createSection' && sectionId !== 'loginSection' && sectionId !== 'registerSection') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Загрузка записей
async function loadPosts(page = 1, searchQuery = null) {
    const postsList = document.getElementById('postsList');
    postsList.innerHTML = '<p class="loading">Загрузка записей...</p>';
    
    try {
        let data;
        if (searchQuery) {
            data = await API.searchItems(searchQuery, page, 10);
        } else {
            data = await API.getItems(page, 10);
        }
        
        currentPage = page;
        
        if (data.items.length === 0) {
            postsList.innerHTML = '<p class="loading">Записей не найдено</p>';
            document.getElementById('pagination').innerHTML = '';
            return;
        }
        
        postsList.innerHTML = data.items.map(item => `
            <div class="post-card">
                <h3><a href="#" onclick="viewPost(${item.id}); return false;">${escapeHtml(item.title)}</a></h3>
                <div class="post-meta">
                    <span>Автор: ${escapeHtml(item.author)}</span> | 
                    <span>${new Date(item.created_at).toLocaleDateString('ru-RU')}</span>
                </div>
                <p>${escapeHtml(item.content ? item.content.substring(0, 200) : '')}${item.content && item.content.length > 200 ? '...' : ''}</p>
                ${item.tags && item.tags.length > 0 ? `
                    <div class="post-tags">
                        ${JSON.parse(item.tags).map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `).join('');
        
        // Пагинация
        renderPagination(data.pagination);
        
    } catch (error) {
        postsList.innerHTML = `<p class="loading">Ошибка: ${error.message}</p>`;
        showNotification('Ошибка загрузки записей', 'error');
    }
}

// Рендер пагинации
function renderPagination(pagination) {
    const paginationEl = document.getElementById('pagination');
    if (pagination.pages <= 1) {
        paginationEl.innerHTML = '';
        return;
    }
    
    let html = '';
    for (let i = 1; i <= pagination.pages; i++) {
        html += `<button class="${i === pagination.page ? 'active' : ''}" onclick="loadPosts(${i})">${i}</button>`;
    }
    paginationEl.innerHTML = html;
}

// Просмотр записи
async function viewPost(id) {
    currentPostId = id;
    showSection('viewPostSection');
    
    const postDetail = document.getElementById('postDetail');
    postDetail.innerHTML = '<p class="loading">Загрузка...</p>';
    
    try {
        const data = await API.getItemById(id);
        const item = data.item;
        const tags = item.tags ? JSON.parse(item.tags) : [];
        
        postDetail.innerHTML = `
            <h1>${escapeHtml(item.title)}</h1>
            <div class="post-meta">
                <span>Автор: ${escapeHtml(item.author)}</span> | 
                <span>${new Date(item.created_at).toLocaleDateString('ru-RU')}</span>
            </div>
            <div class="post-content">${escapeHtml(item.content || '')}</div>
            ${tags.length > 0 ? `
                <div class="post-tags">
                    ${tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
                </div>
            ` : ''}
            <div class="post-actions">
                <button class="btn btn-secondary like-btn" onclick="toggleLike(${item.id})">
                    ❤️ <span id="likesCount">${item.likesCount || 0}</span>
                </button>
                ${Auth.getCurrentUser() && Auth.getCurrentUser().id === item.user_id ? `
                    <button class="btn btn-danger btn-small" onclick="deletePost(${item.id})">Удалить</button>
                ` : ''}
            </div>
        `;
        
        // Загрузка комментариев
        loadComments(id);
        
        // Показ формы комментария если авторизован
        const commentForm = document.getElementById('commentForm');
        commentForm.style.display = Auth.getCurrentUser() ? 'flex' : 'none';
        
    } catch (error) {
        postDetail.innerHTML = `<p class="loading">Ошибка: ${error.message}</p>`;
        showNotification('Ошибка загрузки записи', 'error');
    }
}

// Переключение лайка
async function toggleLike(itemId) {
    if (!Auth.requireAuth()) return;
    
    try {
        const data = await API.getLikes(itemId);
        let result;
        
        if (data.userLiked) {
            result = await API.removeLike(itemId);
        } else {
            result = await API.addLike(itemId);
        }
        
        document.getElementById('likesCount').textContent = result.likesCount;
        showNotification(data.userLiked ? 'Лайк удален' : 'Лайк добавлен', 'success');
        
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Удаление записи
async function deletePost(id) {
    if (!confirm('Вы уверены, что хотите удалить эту запись?')) return;
    
    try {
        await API.deleteItem(id);
        showNotification('Запись удалена', 'success');
        showSection('postsSection');
        loadPosts();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Загрузка комментариев
async function loadComments(itemId) {
    const commentsList = document.getElementById('commentsList');
    commentsList.innerHTML = '<p class="loading">Загрузка комментариев...</p>';
    
    try {
        const data = await API.getComments(itemId);
        
        if (data.comments.length === 0) {
            commentsList.innerHTML = '<p class="loading">Комментариев нет</p>';
            return;
        }
        
        commentsList.innerHTML = data.comments.map(comment => `
            <div class="comment">
                <div class="comment-author">${escapeHtml(comment.author)}</div>
                <div class="comment-content">${escapeHtml(comment.content)}</div>
                <div class="comment-date">${new Date(comment.created_at).toLocaleString('ru-RU')}</div>
                ${Auth.getCurrentUser() && (Auth.getCurrentUser().id === comment.user_id) ? `
                    <button class="btn btn-danger btn-small" onclick="deleteComment(${itemId}, ${comment.id})">Удалить</button>
                ` : ''}
            </div>
        `).join('');
        
    } catch (error) {
        commentsList.innerHTML = `<p class="loading">Ошибка: ${error.message}</p>`;
    }
}

// Создание комментария
async function handleCommentSubmit(e) {
    e.preventDefault();
    
    if (!Auth.requireAuth()) return;
    
    const content = document.getElementById('commentContent').value;
    
    try {
        await API.createComment(currentPostId, content);
        document.getElementById('commentContent').value = '';
        loadComments(currentPostId);
        showNotification('Комментарий добавлен', 'success');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Удаление комментария
async function deleteComment(itemId, commentId) {
    if (!confirm('Удалить комментарий?')) return;
    
    try {
        await API.deleteComment(itemId, commentId);
        loadComments(itemId);
        showNotification('Комментарий удален', 'success');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Создание записи
async function handleCreatePost(e) {
    e.preventDefault();
    
    if (!Auth.requireAuth()) return;
    
    const title = document.getElementById('itemTitle').value;
    const content = document.getElementById('itemContent').value;
    const tagsInput = document.getElementById('itemTags').value;
    const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(t => t) : [];
    
    try {
        await API.createItem(title, content, tags);
        document.getElementById('createForm').reset();
        showNotification('Запись создана!', 'success');
        showSection('postsSection');
        loadPosts();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Поиск
function handleSearch() {
    const query = document.getElementById('searchInput').value.trim();
    if (query) {
        loadPosts(1, query);
    } else {
        loadPosts();
    }
}

// Очистка поиска
function clearSearch() {
    document.getElementById('searchInput').value = '';
    loadPosts();
}

// Экранирование HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    // Навигация
    document.querySelector('a[href="#posts"]').addEventListener('click', (e) => {
        e.preventDefault();
        showSection('postsSection');
        loadPosts();
    });
    
    document.querySelector('a[href="#create"]').addEventListener('click', (e) => {
        e.preventDefault();
        if (Auth.requireAuth()) {
            showSection('createSection');
        }
    });
    
    document.querySelector('a[href="#login"]').addEventListener('click', (e) => {
        e.preventDefault();
        showSection('loginSection');
    });
    
    document.querySelector('a[href="#register"]').addEventListener('click', (e) => {
        e.preventDefault();
        showSection('registerSection');
    });
    
    // Создание записи
    document.getElementById('createForm').addEventListener('submit', handleCreatePost);
    
    // Комментарии
    document.getElementById('commentForm').addEventListener('submit', handleCommentSubmit);
    
    // Поиск
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('clearSearchBtn').addEventListener('click', clearSearch);
    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Возврат к записям
    document.getElementById('backToPosts').addEventListener('click', () => {
        showSection('postsSection');
        loadPosts(currentPage);
    });
    
    // Загрузка записей
    loadPosts();
    
    console.log('[APP] Приложение инициализировано');
});
