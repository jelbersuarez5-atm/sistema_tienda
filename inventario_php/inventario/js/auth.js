
const API_BASE = 'api/index.php?path=';

let currentUser = null;
let selectedRole = null;

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupLoginEvents();
});

function setupLoginEvents() {
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedRole = btn.dataset.role;
        });
    });

    const form = document.getElementById('loginForm');
    if (form) form.addEventListener('submit', handleLogin);

    document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
    document.getElementById('logoutBtnMobile')?.addEventListener('click', handleLogout);
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');

    errorDiv.style.display = 'none';

    if (!selectedRole) {
        errorDiv.textContent = 'Por favor selecciona un rol';
        errorDiv.style.display = 'block';
        return;
    }
    if (!username || !password) {
        errorDiv.textContent = 'Completa todos los campos';
        errorDiv.style.display = 'block';
        return;
    }

    const btn = e.target.querySelector('button[type=submit]');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:16px;height:16px;border-width:2px;"></span> Entrando...';

    try {
        const res = await apiFetch('login', 'POST', { username, password, rol: selectedRole });
        currentUser = res.user;
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        mostrarApp();
        showToast('Bienvenido, ' + currentUser.nombre, 'success');
    } catch (err) {
        errorDiv.textContent = err.message || 'Credenciales incorrectas';
        errorDiv.style.display = 'block';
    } finally {
        btn.disabled = false;
        btn.innerHTML = 'Iniciar Sesión';
    }
}

async function handleLogout() {
    try { await apiFetch('logout', 'POST'); } catch(e) {}
    currentUser = null;
    selectedRole = null;
    sessionStorage.removeItem('currentUser');
    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    document.getElementById('loginError').style.display = 'none';
    document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
    showToast('Sesión cerrada', 'info');
}

function checkAuth() {
    const saved = sessionStorage.getItem('currentUser');
    if (saved) {
        currentUser = JSON.parse(saved);
        mostrarApp();
    } else {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
    }
}

function mostrarApp() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';
    document.getElementById('userRole').textContent = currentUser.rol === 'admin' ? 'Administrador' : 'Empleado';
    document.getElementById('userName').textContent = currentUser.nombre || currentUser.username;
    setupPermissions();
    showSection('dashboard');
}

function setupPermissions() {
    document.querySelectorAll('.admin-only').forEach(el => {
        el.style.display = currentUser?.rol === 'admin' ? '' : 'none';
    });
}

function isAdmin() { return currentUser?.rol === 'admin'; }
function getCurrentUser() { return currentUser; }

// ── API HELPER ──────────────────────────────
async function apiFetch(path, method = 'GET', body = null, params = '') {
    const url = API_BASE + path + (params ? '&' + params : '');
    const opts = {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin'
    };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error en el servidor');
    return data;
}
