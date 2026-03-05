

async function loadReportsSection() {
    const content = document.getElementById('reportsContent');
    content.innerHTML = '<div class="loading"><div class="spinner"></div> Generando reportes...</div>';

    try {
        const [resumen, categorias, topProds, stockBajo] = await Promise.all([
            apiFetch('reportes/resumen'),
            apiFetch('reportes/categorias'),
            apiFetch('reportes/top-productos'),
            apiFetch('reportes/stock-bajo')
        ]);

        content.innerHTML = `
            <div class="flex-between">
                <div>
                    <h2 style="font-size:24px;margin-bottom:4px;">Reportes</h2>
                    <p style="color:var(--gray-500);">Análisis del inventario</p>
                </div>
                <button class="btn btn-outline" onclick="exportarReporte()"><i class="fas fa-download"></i> Exportar</button>
            </div>

            <!-- Resumen general -->
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-card-header"><span class="stat-card-title">Productos</span><i class="fas fa-box stat-card-icon" style="color:var(--primary);"></i></div>
                    <div class="stat-card-value">${resumen.productos}</div><div class="stat-card-label">En inventario</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-header"><span class="stat-card-title">Valor Inventario</span><i class="fas fa-warehouse stat-card-icon" style="color:var(--info);"></i></div>
                    <div class="stat-card-value">${formatPrice(resumen.valorTotal)}</div><div class="stat-card-label">Stock disponible</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-header"><span class="stat-card-title">Unidades Vendidas</span><i class="fas fa-shopping-cart stat-card-icon" style="color:var(--success);"></i></div>
                    <div class="stat-card-value">${resumen.ventasTotal}</div><div class="stat-card-label">Total vendido</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-header"><span class="stat-card-title">Ingresos</span><i class="fas fa-dollar-sign stat-card-icon" style="color:var(--warning);"></i></div>
                    <div class="stat-card-value">${formatPrice(resumen.ingresos)}</div><div class="stat-card-label">Por ventas</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-header"><span class="stat-card-title">Stock Bajo</span><i class="fas fa-exclamation-triangle stat-card-icon" style="color:var(--danger);"></i></div>
                    <div class="stat-card-value" style="color:${resumen.lowStock > 0 ? 'var(--danger)' : 'var(--success)'};">${resumen.lowStock}</div>
                    <div class="stat-card-label">Necesitan reposición</div>
                </div>
                ${isAdmin() ? `
                <div class="stat-card">
                    <div class="stat-card-header"><span class="stat-card-title">Empleados</span><i class="fas fa-users stat-card-icon" style="color:var(--secondary);"></i></div>
                    <div class="stat-card-value">${resumen.empleados}</div><div class="stat-card-label">Personal registrado</div>
                </div>` : ''}
            </div>

            <!-- Top productos y stock bajo -->
            <div class="grid-2">
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title"><i class="fas fa-trophy" style="color:var(--warning);"></i> Top 10 Más Vendidos</h3>
                    </div>
                    <div class="card-body">
                        <div class="table-container">
                            <table>
                                <thead><tr><th>#</th><th>Producto</th><th>Categoría</th><th>Ventas</th><th>Ingresos</th></tr></thead>
                                <tbody>
                                    ${topProds.map((p,i) => `
                                        <tr>
                                            <td><strong style="color:${i===0?'var(--warning)':i===1?'var(--gray-500)':i===2?'#cd7f32':'var(--gray-600)'};">${i+1}</strong></td>
                                            <td>${p.name}</td>
                                            <td><span class="badge badge-secondary">${p.category}</span></td>
                                            <td><strong>${p.sales}</strong></td>
                                            <td>${formatPrice(p.price * p.sales)}</td>
                                        </tr>`).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title"><i class="fas fa-exclamation-triangle" style="color:var(--danger);"></i> Stock Bajo / Agotado</h3>
                    </div>
                    <div class="card-body">
                        ${stockBajo.length === 0 ? `
                            <div style="text-align:center;padding:40px;color:var(--success);">
                                <i class="fas fa-check-circle" style="font-size:40px;display:block;margin-bottom:12px;"></i>
                                <p>¡Todo el stock está en niveles adecuados!</p>
                            </div>` : `
                            <div class="table-container">
                                <table>
                                    <thead><tr><th>Producto</th><th>Stock Actual</th><th>Mínimo</th><th>Estado</th></tr></thead>
                                    <tbody>
                                        ${stockBajo.map(p => `
                                            <tr>
                                                <td>${p.name}</td>
                                                <td><strong style="color:${p.stock==0?'var(--danger)':'var(--warning)'};">${p.stock}</strong></td>
                                                <td>${p.minStock}</td>
                                                <td>${p.stock == 0 ? '<span class="badge badge-danger">Agotado</span>' : '<span class="badge badge-warning">Stock Bajo</span>'}</td>
                                            </tr>`).join('')}
                                    </tbody>
                                </table>
                            </div>`}
                    </div>
                </div>
            </div>

            <!-- Categorías -->
            <div class="card">
                <div class="card-header"><h3 class="card-title"><i class="fas fa-tags"></i> Reporte por Categoría</h3></div>
                <div class="card-body">
                    <div class="table-container">
                        <table>
                            <thead><tr><th>Categoría</th><th>Productos</th><th>Stock Total</th><th>Total Vendido</th><th>Valor en Stock</th></tr></thead>
                            <tbody>
                                ${categorias.map(c => `
                                    <tr>
                                        <td><strong>${c.category}</strong></td>
                                        <td>${c.count}</td>
                                        <td>${c.totalStock}</td>
                                        <td><strong style="color:var(--success);">${c.totalSales}</strong></td>
                                        <td>${formatPrice(c.value)}</td>
                                    </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        // Guardar datos para exportar
        window._reporteData = { resumen, categorias, topProds, stockBajo };

    } catch (err) {
        content.innerHTML = `<div class="alert alert-danger"><i class="fas fa-exclamation-triangle"></i><div class="alert-content"><h4>Error</h4><p>${err.message}</p></div></div>`;
    }
}

function exportarReporte() {
    if (!window._reporteData) return;
    const { topProds } = window._reporteData;
    exportToCSV(topProds.map(p => ({
        Posicion: topProds.indexOf(p)+1, Nombre: p.name, Categoria: p.category,
        Precio: p.price, Stock: p.stock, Ventas: p.sales, Ingresos: (p.price*p.sales).toFixed(2)
    })), 'reporte_inventario.csv');
    showToast('Reporte exportado', 'success');
}
