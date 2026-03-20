// Модуль аутентификации
let currentUser = null;

// Проверка авторизации при загрузке
function checkAuth() {
    const token = API.getToken();
    if (token) {
        API.getProfile()
            .then(data => {
                currentUser = data.user;
                updateAuthUI();
                console.log('[AUTH] Пользователь авторизован:', currentUser.username);
            })
            .catch(err => {
                console.log('[AUTH] Токен недействителен, очистка');
                API.logout();
                updateAuthUI();
            });
    } else {
        updateAuthUI();
    }
}

// Обновление UI в зависимости от авторизации
function updateAuthUI() {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const profileBtn = document.getElementById('profileBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const createBtn = document.getElementById('createBtn');
    
    if (currentUser) {
        loginBtn.style.display = 'none';
        registerBtn.style.display = 'none';
        profileBtn.style.display = 'inline-block';
        logoutBtn.style.display = 'inline-block';
        createBtn.style.display = 'inline-block';
    } else {
        loginBtn.style.display = 'inline-block';
        registerBtn.style.display = 'inline-block';
        profileBtn.style.display = 'none';
        logoutBtn.style.display = 'none';
        createBtn.style.display = 'none';
    }
}

// Обработчик регистрации
async function handleRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    
    try {
        await API.register(username, email, password);
        showNotification('Регистрация успешна! Теперь войдите.', 'success');
        showSection('loginSection');
        document.getElementById('registerForm').reset();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Обработчик входа
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        await API.login(email, password);
        const data = await API.getProfile();
        currentUser = data.user;
        updateAuthUI();
        showNotification('Вход успешен!', 'success');
        showSection('postsSection');
        document.getElementById('loginForm').reset();
        loadPosts();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Обработчик выхода
function handleLogout(e) {
    e.preventDefault();
    API.logout();
    currentUser = null;
    updateAuthUI();
    showNotification('Вы вышли из системы', 'info');
    showSection('postsSection');
}

// Загрузка профиля
async function loadProfile() {
    try {
        const data = await API.getProfile();
        currentUser = data.user;
        const profileInfo = document.getElementById('profileInfo');
        profileInfo.innerHTML = `
            <p><strong>Имя пользователя:</strong> ${currentUser.username}</p>
            <p><strong>Email:</strong> ${currentUser.email}</p>
            <p><strong>Дата регистрации:</strong> ${new Date(currentUser.created_at).toLocaleDateString('ru-RU')}</p>
        `;
    } catch (error) {
        showNotification('Ошибка загрузки профиля', 'error');
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('profileBtn').addEventListener('click', () => {
        loadProfile();
        showSection('profileSection');
    });
});

// Проверка авторизации
function requireAuth() {
    if (!currentUser) {
        showNotification('Требуется авторизация', 'error');
        showSection('loginSection');
        return false;
    }
    return true;
}

// Экспорт
window.Auth = {
    checkAuth,
    updateAuthUI,
    requireAuth,
    getCurrentUser: () => currentUser
};
