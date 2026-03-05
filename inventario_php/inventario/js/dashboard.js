// ══════════════════════════════════════════════
//  DASHBOARD - Conectado a API PHP
// ══════════════════════════════════════════════

async function loadDashboardSection() {
    const content = document.getElementById('dashboardContent');
    content.innerHTML = '<div class="loading"><div class="spinner"></div> Cargando datos...</div>';

    try {
        const [productos, resumen, lowStock, topProd, leastProd] = await Promise.all([
            apiFetch('productos'),
            apiFetch('reportes/resumen'),
            apiFetch('productos/low-stock'),
            apiFetch('productos/top-selling'),
            apiFetch('productos/least-selling')
        ]);

        content.innerHTML = `
            <div>
                <h2 style="font-size:24px;margin-bottom:4px;">Bienvenido, ${getCurrentUser()?.nombre || 'Usuario'}</h2>
                <p style="color:var(--gray-500);">Panel de control · Tienda de Ropa</p>
            </div>

            ${renderAlertas(lowStock)}

            <div class="stats-grid">
                ${statCard('Total Productos', resumen.productos, 'Productos en inventario', 'fa-box', 'var(--primary)')}
                ${statCard('Valor Inventario', formatPrice(resumen.valorTotal), 'Valor total en stock', 'fa-dollar-sign', 'var(--success)')}
                ${statCard('Total Vendido', resumen.ventasTotal, 'Unidades vendidas', 'fa-shopping-cart', 'var(--info)')}
                ${statCard('Ingresos', formatPrice(resumen.ingresos), 'Por ventas registradas', 'fa-chart-line', 'var(--warning)')}
            </div>

            <div class="grid-2">
                ${topProd  ? renderDestacado(topProd,   'Producto Más Vendido',   'fa-arrow-trend-up',   'var(--success)', '#f0fdf4') : ''}
                ${leastProd? renderDestacado(leastProd, 'Producto Menos Vendido', 'fa-arrow-trend-down', 'var(--danger)',  '#fef2f2') : ''}
            </div>

            <div class="grid-2">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Top 5 por Ventas</h3></div>
                    <div class="card-body">${renderBarChart(productos)}</div>
                </div>
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Stock por Categoría</h3></div>
                    <div class="card-body">${renderCategoryChart(productos)}</div>
                </div>
            </div>
        `;
    } catch (err) {
        content.innerHTML = `<div class="alert alert-danger"><i class="fas fa-exclamation-triangle"></i><div class="alert-content"><h4>Error al cargar</h4><p>${err.message}</p></div></div>`;
    }
}

function statCard(title, value, label, icon, color) {
    return `
        <div class="stat-card">
            <div class="stat-card-header">
                <span class="stat-card-title">${title}</span>
                <i class="fas ${icon} stat-card-icon" style="color:${color};"></i>
            </div>
            <div class="stat-card-value">${value}</div>
            <div class="stat-card-label">${label}</div>
        </div>`;
}

function renderAlertas(lowStock) {
    if (!lowStock.length) return '';
    return `
        <div class="alert alert-danger">
            <i class="fas fa-exclamation-triangle" style="font-size:20px;"></i>
            <div class="alert-content">
                <h4>⚠️ Alerta de Stock Bajo</h4>
                <p>${lowStock.length} producto(s) con stock bajo o agotado:</p>
                <ul>${lowStock.map(p => `<li><strong>${p.name}</strong> — Stock: ${p.stock} / Mínimo: ${p.minStock}</li>`).join('')}</ul>
            </div>
        </div>`;
}

function renderDestacado(p, titulo, icon, color, bg) {
    return `
        <div class="card" style="border:2px solid ${color};background:${bg};">
            <div class="card-header" style="border-color:${color};">
                <h3 class="card-title" style="color:${color};"><i class="fas ${icon}"></i> ${titulo}</h3>
            </div>
            <div class="card-body">
                <div class="flex-between">
                    <div>
                        <h4 style="font-size:17px;margin-bottom:6px;">${p.name}</h4>
                        <p style="font-size:13px;color:var(--gray-500);margin-bottom:10px;">${p.description}</p>
                        <div style="display:flex;gap:6px;">
                            <span class="badge badge-secondary">${p.category}</span>
                            <span class="badge" style="background:${bg};color:${color};border:1px solid ${color};">${p.sales} ventas</span>
                        </div>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-size:22px;font-weight:700;">${formatPrice(p.price)}</div>
                        <div style="font-size:13px;color:var(--gray-500);">Stock: ${p.stock}</div>
                    </div>
                </div>
            </div>
        </div>`;
}

function renderBarChart(products) {
    const top = [...products].sort((a, b) => b.sales - a.sales).slice(0, 5);
    const max = Math.max(...top.map(p => p.sales), 1);
    return `<div style="padding:8px 0;">${top.map(p => `
        <div style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:5px;">
                <span style="font-size:13px;font-weight:500;">${p.name.length > 28 ? p.name.substring(0,28)+'…' : p.name}</span>
                <span style="font-size:13px;font-weight:700;color:var(--primary);">${p.sales}</span>
            </div>
            <div style="background:var(--gray-200);height:20px;border-radius:4px;overflow:hidden;">
                <div style="width:${(p.sales/max*100).toFixed(1)}%;height:100%;background:linear-gradient(90deg,var(--primary),var(--secondary));transition:width .4s;"></div>
            </div>
        </div>`).join('')}</div>`;
}

function renderCategoryChart(products) {
    const cats = groupByCategory(products);
    const total = cats.reduce((s, c) => s + c.totalStock, 0) || 1;
    const colors = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444'];
    return `<div style="padding:8px 0;">${cats.map((cat, i) => {
        const pct = ((cat.totalStock / total)*100).toFixed(1);
        const col = colors[i % colors.length];
        return `
            <div style="margin-bottom:14px;">
                <div style="display:flex;justify-content:space-between;margin-bottom:5px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <div style="width:11px;height:11px;border-radius:50%;background:${col};flex-shrink:0;"></div>
                        <span style="font-size:13px;font-weight:500;">${cat.category}</span>
                    </div>
                    <span style="font-size:13px;font-weight:600;">${pct}%</span>
                </div>
                <div style="background:var(--gray-200);height:7px;border-radius:4px;overflow:hidden;">
                    <div style="width:${pct}%;height:100%;background:${col};transition:width .4s;"></div>
                </div>
                <div style="font-size:11px;color:var(--gray-500);margin-top:3px;">${cat.totalStock} unidades</div>
            </div>`;
    }).join('')}</div>`;
}
