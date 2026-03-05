

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity .3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function formatPrice(price) {
    return '$' + parseFloat(price).toFixed(2);
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const d = new Date(dateString + 'T00:00:00');
    return d.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatDateTime(dateString) {
    if (!dateString) return '-';
    const d = new Date(dateString);
    return d.toLocaleString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function getStatusBadge(stock, minStock) {
    if (stock == 0) return '<span class="badge badge-danger"><i class="fas fa-times-circle"></i> Sin Stock</span>';
    if (stock <= minStock) return '<span class="badge badge-warning"><i class="fas fa-exclamation-circle"></i> Stock Bajo</span>';
    return '<span class="badge badge-success"><i class="fas fa-check-circle"></i> Stock OK</span>';
}

function getEmployeeStatusBadge(status) {
    const cfg = {
        'active':   { cls: 'success',   icon: 'check-circle',      text: 'Activo' },
        'inactive': { cls: 'secondary', icon: 'circle',             text: 'Inactivo' },
        'on-shift': { cls: 'primary',   icon: 'clock',              text: 'En Turno' },
        'absent':   { cls: 'danger',    icon: 'times-circle',       text: 'Ausente' },
        'on-break': { cls: 'warning',   icon: 'coffee',             text: 'En Descanso' }
    };
    const c = cfg[status] || cfg['inactive'];
    return `<span class="badge badge-${c.cls}"><i class="fas fa-${c.icon}"></i> ${c.text}</span>`;
}

function createModal(title, content, footer = '') {
    const container = document.getElementById('modalContainer');
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
        <div class="modal">
            <div class="modal-header">
                <h3 class="modal-title">${title}</h3>
                <button class="modal-close" onclick="closeModal()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">${content}</div>
            ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
        </div>`;
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
    container.innerHTML = '';
    container.appendChild(overlay);
}

function closeModal() {
    document.getElementById('modalContainer').innerHTML = '';
}

function confirmarAccion(mensaje, callback) {
    createModal('Confirmar acción',
        `<p style="font-size:15px;">${mensaje}</p>`,
        `<button class="btn btn-outline" onclick="closeModal()">Cancelar</button>
         <button class="btn btn-danger" id="btnConfirmar">Confirmar</button>`
    );
    document.getElementById('btnConfirmar').onclick = () => { closeModal(); callback(); };
}

function calculateProductStats(products) {
    const total       = products.length;
    const totalValue  = products.reduce((s, p) => s + (p.price * p.stock), 0);
    const totalSales  = products.reduce((s, p) => s + parseInt(p.sales), 0);
    const avgStock    = total > 0 ? products.reduce((s, p) => s + parseInt(p.stock), 0) / total : 0;
    const totalRevenue= products.reduce((s, p) => s + (p.price * p.sales), 0);
    return { total, totalValue, totalSales, avgStock, totalRevenue };
}

function groupByCategory(products) {
    const grouped = {};
    products.forEach(p => {
        if (!grouped[p.category]) grouped[p.category] = { category: p.category, count: 0, totalStock: 0, totalSales: 0, value: 0 };
        grouped[p.category].count++;
        grouped[p.category].totalStock += parseInt(p.stock);
        grouped[p.category].totalSales += parseInt(p.sales);
        grouped[p.category].value += p.price * p.stock;
    });
    return Object.values(grouped);
}

function calculateEmployeeStats(employees) {
    const total          = employees.length;
    const active         = employees.filter(e => e.status === 'active').length;
    const onShift        = employees.filter(e => e.status === 'on-shift').length;
    const absent         = employees.filter(e => e.status === 'absent').length;
    const avgPerformance = total > 0 ? employees.reduce((s, e) => s + parseInt(e.performance), 0) / total : 0;
    const avgAttendance  = total > 0 ? employees.reduce((s, e) => s + parseInt(e.attendance), 0) / total : 0;
    return { total, active, onShift, absent, avgPerformance, avgAttendance };
}

function exportToCSV(data, filename) {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(','), ...data.map(row =>
        headers.map(h => {
            const v = row[h] ?? '';
            return typeof v === 'string' && v.includes(',') ? `"${v}"` : v;
        }).join(',')
    )].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
}

function debounce(fn, wait) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
