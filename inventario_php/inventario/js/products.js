

let productosData = [];
let productosFiltrados = [];
let busquedaProducto = '';
let filtroCategoria = 'all';

async function loadProductsSection() {
    const content = document.getElementById('productsContent');
    content.innerHTML = '<div class="loading"><div class="spinner"></div> Cargando productos...</div>';

    try {
        productosData = await apiFetch('productos');
        productosFiltrados = productosData;
        renderProductos(content);
    } catch (err) {
        content.innerHTML = errorHtml(err.message);
    }
}

function renderProductos(content) {
    const categorias = [...new Set(productosData.map(p => p.category))].sort();
    const lowCount = productosData.filter(p => p.stock <= p.minStock).length;

    content.innerHTML = `
        <div class="flex-between">
            <div>
                <h2 style="font-size:24px;margin-bottom:4px;">Gestión de Productos</h2>
                <p style="color:var(--gray-500);">Inventario de la tienda</p>
            </div>
            ${isAdmin() ? `<button class="btn btn-primary" onclick="abrirModalAgregarProducto()"><i class="fas fa-plus"></i> Nuevo Producto</button>` : ''}
        </div>

        ${lowCount > 0 ? `<div class="alert alert-warning"><i class="fas fa-exclamation-triangle"></i><div class="alert-content"><h4>Stock bajo</h4><p>${lowCount} producto(s) necesitan reposición.</p></div></div>` : ''}

        <div class="card">
            <div class="card-body">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="buscarProducto" placeholder="Buscar por nombre, categoría o descripción..." oninput="filtrarProductos(this.value)">
                </div>
                <div class="filter-bar">
                    <select id="filtroCategoria" onchange="filtrarCategoria(this.value)">
                        <option value="all">Todas las categorías</option>
                        ${categorias.map(c => `<option value="${c}">${c}</option>`).join('')}
                    </select>
                    <select id="filtroStock" onchange="filtrarStock(this.value)">
                        <option value="all">Todo el stock</option>
                        <option value="low">Stock bajo</option>
                        <option value="ok">Stock OK</option>
                        <option value="empty">Sin stock</option>
                    </select>
                    <button class="btn btn-outline" onclick="limpiarFiltrosProductos()"><i class="fas fa-redo"></i> Limpiar</button>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <h3 class="card-title"><i class="fas fa-box"></i> Productos (${productosFiltrados.length})</h3>
                <button class="btn btn-outline btn-sm" onclick="exportarProductosCSV()"><i class="fas fa-download"></i> Exportar CSV</button>
            </div>
            <div class="card-body" id="tablaProductosContainer">
                ${renderTablaProductos()}
            </div>
        </div>
    `;
}

function renderTablaProductos() {
    if (!productosFiltrados.length) return `
        <div style="text-align:center;padding:48px;color:var(--gray-500);">
            <i class="fas fa-box-open" style="font-size:48px;margin-bottom:16px;display:block;"></i>
            <p>No se encontraron productos</p>
        </div>`;

    return `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>ID</th><th>Producto</th><th>Categoría</th>
                        <th>Precio</th><th>Stock</th><th>Mínimo</th><th>Ventas</th><th>Estado</th>
                        <th style="text-align:right;">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${productosFiltrados.map(p => `
                        <tr>
                            <td><strong>#${p.id}</strong></td>
                            <td>
                                <div style="font-weight:500;">${p.name}</div>
                                <div style="font-size:12px;color:var(--gray-500);">${p.description}</div>
                            </td>
                            <td><span class="badge badge-secondary">${p.category}</span></td>
                            <td><strong>${formatPrice(p.price)}</strong></td>
                            <td>
                                <span style="font-weight:700;color:${p.stock == 0 ? 'var(--danger)' : p.stock <= p.minStock ? 'var(--warning)' : 'var(--success)'};">
                                    ${p.stock}
                                </span>
                            </td>
                            <td>${p.minStock}</td>
                            <td>${p.sales}</td>
                            <td>${getStatusBadge(p.stock, p.minStock)}</td>
                            <td style="text-align:right;">
                                <div style="display:flex;gap:6px;justify-content:flex-end;">
                                    ${isAdmin() ? `
                                        <button class="btn btn-outline btn-sm" onclick="abrirModalVenta(${p.id},'${escHtml(p.name)}',${p.stock})" title="Registrar venta"><i class="fas fa-shopping-cart"></i></button>
                                        <button class="btn btn-outline btn-sm" onclick="abrirModalEditarProducto(${p.id})" title="Editar"><i class="fas fa-edit"></i></button>
                                        <button class="btn btn-outline btn-sm" onclick="eliminarProducto(${p.id},'${escHtml(p.name)}')" title="Eliminar"><i class="fas fa-trash" style="color:var(--danger);"></i></button>
                                    ` : `<span style="font-size:12px;color:var(--gray-500);">Solo lectura</span>`}
                                </div>
                            </td>
                        </tr>`).join('')}
                </tbody>
            </table>
        </div>`;
}


let filtroStockActual = 'all';

function filtrarProductos(val) {
    busquedaProducto = val;
    aplicarFiltros();
}

function filtrarCategoria(val) {
    filtroCategoria = val;
    aplicarFiltros();
}

function filtrarStock(val) {
    filtroStockActual = val;
    aplicarFiltros();
}

function limpiarFiltrosProductos() {
    busquedaProducto = '';
    filtroCategoria = 'all';
    filtroStockActual = 'all';
    document.getElementById('buscarProducto').value = '';
    document.getElementById('filtroCategoria').value = 'all';
    document.getElementById('filtroStock').value = 'all';
    aplicarFiltros();
}

function aplicarFiltros() {
    productosFiltrados = productosData.filter(p => {
        const matchSearch = !busquedaProducto ||
            p.name.toLowerCase().includes(busquedaProducto.toLowerCase()) ||
            p.category.toLowerCase().includes(busquedaProducto.toLowerCase()) ||
            p.description.toLowerCase().includes(busquedaProducto.toLowerCase());
        const matchCat = filtroCategoria === 'all' || p.category === filtroCategoria;
        const matchStock =
            filtroStockActual === 'all'   ? true :
            filtroStockActual === 'low'   ? (p.stock > 0 && p.stock <= p.minStock) :
            filtroStockActual === 'ok'    ? p.stock > p.minStock :
            filtroStockActual === 'empty' ? p.stock == 0 : true;
        return matchSearch && matchCat && matchStock;
    });
    document.getElementById('tablaProductosContainer').innerHTML = renderTablaProductos();
}


function abrirModalAgregarProducto() {
    createModal('Nuevo Producto', `
        <form id="formProducto">
            <div class="grid-2">
                <div class="form-group">
                    <label>Nombre *</label>
                    <input type="text" name="name" required placeholder="Ej: Camiseta Blanca">
                </div>
                <div class="form-group">
                    <label>Categoría *</label>
                    <input type="text" name="category" required placeholder="Ej: Camisetas" list="listaCategorias">
                    <datalist id="listaCategorias">
                        ${[...new Set(productosData.map(p => p.category))].map(c => `<option value="${c}">`).join('')}
                    </datalist>
                </div>
            </div>
            <div class="form-group">
                <label>Descripción</label>
                <input type="text" name="description" placeholder="Descripción del producto">
            </div>
            <div class="grid-2">
                <div class="form-group">
                    <label>Precio *</label>
                    <input type="number" name="price" required min="0" step="0.01" placeholder="0.00">
                </div>
                <div class="form-group">
                    <label>Stock inicial *</label>
                    <input type="number" name="stock" required min="0" placeholder="0">
                </div>
            </div>
            <div class="form-group">
                <label>Stock mínimo *</label>
                <input type="number" name="minStock" required min="1" placeholder="5">
            </div>
        </form>`,
        `<button class="btn btn-outline" onclick="closeModal()">Cancelar</button>
         <button class="btn btn-primary" onclick="guardarProducto()">Guardar</button>`
    );
}

async function guardarProducto() {
    const form = document.getElementById('formProducto');
    const fd = new FormData(form);
    const data = { name: fd.get('name'), description: fd.get('description'), category: fd.get('category'), price: parseFloat(fd.get('price')), stock: parseInt(fd.get('stock')), minStock: parseInt(fd.get('minStock')) };
    try {
        await apiFetch('productos', 'POST', data);
        closeModal();
        showToast('Producto creado', 'success');
        loadProductsSection();
    } catch (err) { showToast(err.message, 'error'); }
}

async function abrirModalEditarProducto(id) {
    try {
        const p = await apiFetch('productos/' + id);
        createModal('Editar Producto', `
            <form id="formProducto">
                <div class="grid-2">
                    <div class="form-group"><label>Nombre *</label><input type="text" name="name" value="${escHtml(p.name)}" required></div>
                    <div class="form-group"><label>Categoría *</label><input type="text" name="category" value="${escHtml(p.category)}" required></div>
                </div>
                <div class="form-group"><label>Descripción</label><input type="text" name="description" value="${escHtml(p.description)}"></div>
                <div class="grid-2">
                    <div class="form-group"><label>Precio *</label><input type="number" name="price" value="${p.price}" required min="0" step="0.01"></div>
                    <div class="form-group"><label>Stock *</label><input type="number" name="stock" value="${p.stock}" required min="0"></div>
                </div>
                <div class="form-group"><label>Stock mínimo *</label><input type="number" name="minStock" value="${p.minStock}" required min="1"></div>
            </form>`,
            `<button class="btn btn-outline" onclick="closeModal()">Cancelar</button>
             <button class="btn btn-primary" onclick="actualizarProducto(${id})">Guardar</button>`
        );
    } catch (err) { showToast(err.message, 'error'); }
}

async function actualizarProducto(id) {
    const form = document.getElementById('formProducto');
    const fd = new FormData(form);
    const data = { name: fd.get('name'), description: fd.get('description'), category: fd.get('category'), price: parseFloat(fd.get('price')), stock: parseInt(fd.get('stock')), minStock: parseInt(fd.get('minStock')) };
    try {
        await apiFetch('productos/' + id, 'PUT', data);
        closeModal();
        showToast('Producto actualizado', 'success');
        loadProductsSection();
    } catch (err) { showToast(err.message, 'error'); }
}

function eliminarProducto(id, nombre) {
    confirmarAccion(`¿Eliminar el producto <strong>${nombre}</strong>? Esta acción no se puede deshacer.`, async () => {
        try {
            await apiFetch('productos/' + id, 'DELETE');
            showToast('Producto eliminado', 'success');
            loadProductsSection();
        } catch (err) { showToast(err.message, 'error'); }
    });
}

function abrirModalVenta(id, nombre, stockActual) {
    createModal('Registrar Venta', `
        <p style="margin-bottom:16px;">Producto: <strong>${nombre}</strong></p>
        <p style="margin-bottom:16px;">Stock disponible: <strong>${stockActual}</strong></p>
        <div class="form-group">
            <label>Cantidad vendida *</label>
            <input type="number" id="cantidadVenta" min="1" max="${stockActual}" value="1" required>
        </div>`,
        `<button class="btn btn-outline" onclick="closeModal()">Cancelar</button>
         <button class="btn btn-success" onclick="registrarVenta(${id})"><i class="fas fa-shopping-cart"></i> Registrar</button>`
    );
}

async function registrarVenta(id) {
    const qty = parseInt(document.getElementById('cantidadVenta').value);
    if (!qty || qty < 1) { showToast('Ingresa una cantidad válida', 'warning'); return; }
    try {
        await apiFetch('productos/' + id, 'PUT', { registrar_venta: true, cantidad: qty });
        closeModal();
        showToast('Venta registrada correctamente', 'success');
        loadProductsSection();
    } catch (err) { showToast(err.message, 'error'); }
}

async function exportarProductosCSV() {
    exportToCSV(productosFiltrados.map(p => ({
        ID: p.id, Nombre: p.name, Categoria: p.category, Precio: p.price,
        Stock: p.stock, StockMinimo: p.minStock, Ventas: p.sales
    })), 'productos_inventario.csv');
}

function escHtml(str) {
    return String(str).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function errorHtml(msg) {
    return `<div class="alert alert-danger"><i class="fas fa-exclamation-triangle"></i><div class="alert-content"><h4>Error</h4><p>${msg}</p></div></div>`;
}
