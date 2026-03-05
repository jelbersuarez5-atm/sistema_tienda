

let empleadosData = [];
let empleadosFiltrados = [];

async function loadEmployeesSection() {
    const content = document.getElementById('employeesContent');

    if (!isAdmin()) {
        content.innerHTML = `<div class="alert alert-warning"><i class="fas fa-lock"></i><div class="alert-content"><h4>Acceso restringido</h4><p>Solo los administradores pueden ver la gestión de empleados.</p></div></div>`;
        return;
    }

    content.innerHTML = '<div class="loading"><div class="spinner"></div> Cargando empleados...</div>';

    try {
        empleadosData = await apiFetch('empleados');
        empleadosFiltrados = empleadosData;
        renderEmpleados(content);
    } catch (err) {
        content.innerHTML = `<div class="alert alert-danger"><i class="fas fa-exclamation-triangle"></i><div class="alert-content"><h4>Error</h4><p>${err.message}</p></div></div>`;
    }
}

function renderEmpleados(content) {
    const stats = calculateEmployeeStats(empleadosData);
    const ausentes = empleadosData.filter(e => e.status === 'absent');
    const bajoPer  = empleadosData.filter(e => e.performance < 80);

    content.innerHTML = `
        <div class="flex-between">
            <div>
                <h2 style="font-size:24px;margin-bottom:4px;">Gestión de Empleados</h2>
                <p style="color:var(--gray-500);">Personal de la tienda</p>
            </div>
            <button class="btn btn-primary" onclick="abrirModalAgregarEmpleado()"><i class="fas fa-plus"></i> Nuevo Empleado</button>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-card-header"><span class="stat-card-title">Total</span><i class="fas fa-users stat-card-icon" style="color:var(--primary);"></i></div>
                <div class="stat-card-value">${stats.total}</div><div class="stat-card-label">Personal registrado</div>
            </div>
            <div class="stat-card">
                <div class="stat-card-header"><span class="stat-card-title">Activos</span><i class="fas fa-check-circle stat-card-icon" style="color:var(--success);"></i></div>
                <div class="stat-card-value">${stats.active + stats.onShift}</div><div class="stat-card-label">En servicio hoy</div>
            </div>
            <div class="stat-card">
                <div class="stat-card-header"><span class="stat-card-title">Ausentes</span><i class="fas fa-user-slash stat-card-icon" style="color:var(--danger);"></i></div>
                <div class="stat-card-value">${stats.absent}</div><div class="stat-card-label">No presentes</div>
            </div>
            <div class="stat-card">
                <div class="stat-card-header"><span class="stat-card-title">Rendimiento</span><i class="fas fa-chart-line stat-card-icon" style="color:var(--info);"></i></div>
                <div class="stat-card-value">${stats.avgPerformance.toFixed(0)}%</div><div class="stat-card-label">Promedio general</div>
            </div>
        </div>

        ${ausentes.length ? `<div class="alert alert-danger"><i class="fas fa-exclamation-triangle"></i><div class="alert-content"><h4>Empleados Ausentes</h4><p>${ausentes.map(e => e.name).join(', ')}</p></div></div>` : ''}
        ${bajoPer.length  ? `<div class="alert alert-warning"><i class="fas fa-chart-line"></i><div class="alert-content"><h4>Alerta de Rendimiento</h4><p>${bajoPer.length} empleado(s) con rendimiento inferior al 80%</p></div></div>` : ''}

        <div class="card">
            <div class="card-body">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="buscarEmpleado" placeholder="Buscar por nombre, email o ID..." oninput="filtrarEmpleados(this.value)">
                </div>
                <div class="filter-bar">
                    <select onchange="filtrarEmpStatus(this.value)">
                        <option value="all">Todos los estados</option>
                        <option value="active">Activo</option>
                        <option value="on-shift">En Turno</option>
                        <option value="on-break">En Descanso</option>
                        <option value="inactive">Inactivo</option>
                        <option value="absent">Ausente</option>
                    </select>
                    <select onchange="filtrarEmpArea(this.value)">
                        <option value="all">Todas las áreas</option>
                        <option value="Ventas">Ventas</option>
                        <option value="Inventario">Inventario</option>
                        <option value="Administración">Administración</option>
                    </select>
                    <button class="btn btn-outline" onclick="loadEmployeesSection()"><i class="fas fa-redo"></i> Limpiar</button>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <h3 class="card-title"><i class="fas fa-users"></i> Lista (${empleadosFiltrados.length})</h3>
                <button class="btn btn-outline btn-sm" onclick="exportarEmpleadosCSV()"><i class="fas fa-download"></i> CSV</button>
            </div>
            <div class="card-body" id="tablaEmpleadosContainer">
                ${renderTablaEmpleados()}
            </div>
        </div>
    `;
}

function renderTablaEmpleados() {
    if (!empleadosFiltrados.length) return `<div style="text-align:center;padding:48px;color:var(--gray-500);"><i class="fas fa-users" style="font-size:48px;display:block;margin-bottom:16px;"></i><p>No se encontraron empleados</p></div>`;

    return `
        <div class="table-container">
            <table>
                <thead><tr><th>ID</th><th>Empleado</th><th>Rol / Área</th><th>Estado</th><th>Turno</th><th>Rendimiento</th><th>Asistencia</th><th style="text-align:right;">Acciones</th></tr></thead>
                <tbody>
                    ${empleadosFiltrados.map(e => `
                        <tr>
                            <td><strong>${e.id}</strong></td>
                            <td>
                                <div style="font-weight:500;">${e.name}</div>
                                <div style="font-size:12px;color:var(--gray-500);"><i class="fas fa-envelope"></i> ${e.email}</div>
                                <div style="font-size:12px;color:var(--gray-500);"><i class="fas fa-phone"></i> ${e.phone}</div>
                            </td>
                            <td>
                                <span class="badge badge-secondary">${e.role}</span>
                                <div style="font-size:12px;color:var(--gray-500);margin-top:4px;">${e.area}</div>
                            </td>
                            <td>${getEmployeeStatusBadge(e.status)}</td>
                            <td>${e.shift === 'morning' ? '☀️ Mañana' : e.shift === 'afternoon' ? '🌤️ Tarde' : '🌙 Noche'}</td>
                            <td>
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <div style="flex:1;background:var(--gray-200);height:6px;border-radius:3px;overflow:hidden;">
                                        <div style="width:${e.performance}%;height:100%;background:${e.performance>=90?'var(--success)':e.performance>=70?'var(--warning)':'var(--danger)'};"></div>
                                    </div>
                                    <span style="font-size:13px;font-weight:600;">${e.performance}%</span>
                                </div>
                            </td>
                            <td><strong style="color:${e.attendance>=95?'var(--success)':e.attendance>=85?'var(--warning)':'var(--danger)'};">${e.attendance}%</strong></td>
                            <td style="text-align:right;">
                                <div style="display:flex;gap:5px;justify-content:flex-end;">
                                    <button class="btn btn-outline btn-sm" onclick="verDetallesEmpleado('${e.id}')" title="Ver"><i class="fas fa-eye"></i></button>
                                    <button class="btn btn-outline btn-sm" onclick="abrirModalEditarEmpleado('${e.id}')" title="Editar"><i class="fas fa-edit"></i></button>
                                    <button class="btn btn-outline btn-sm" onclick="eliminarEmpleado('${e.id}','${e.name}')" title="Eliminar"><i class="fas fa-trash" style="color:var(--danger);"></i></button>
                                </div>
                            </td>
                        </tr>`).join('')}
                </tbody>
            </table>
        </div>`;
}


let empBusqueda = '', empStatus = 'all', empArea = 'all';

function filtrarEmpleados(v) { empBusqueda = v; aplicarFiltrosEmp(); }
function filtrarEmpStatus(v) { empStatus = v; aplicarFiltrosEmp(); }
function filtrarEmpArea(v)   { empArea   = v; aplicarFiltrosEmp(); }

function aplicarFiltrosEmp() {
    empleadosFiltrados = empleadosData.filter(e => {
        const ms = !empBusqueda || [e.name, e.email, e.id].some(f => f.toLowerCase().includes(empBusqueda.toLowerCase()));
        const mst = empStatus === 'all' || e.status === empStatus;
        const ma  = empArea   === 'all' || e.area   === empArea;
        return ms && mst && ma;
    });
    document.getElementById('tablaEmpleadosContainer').innerHTML = renderTablaEmpleados();
}

function abrirModalAgregarEmpleado() {
    createModal('Nuevo Empleado', `
        <form id="formEmpleado">
            <div class="grid-2">
                <div class="form-group"><label>Nombre *</label><input type="text" name="name" required placeholder="Nombre completo"></div>
                <div class="form-group"><label>Email *</label><input type="email" name="email" required placeholder="correo@tienda.com"></div>
            </div>
            <div class="grid-2">
                <div class="form-group"><label>Teléfono</label><input type="tel" name="phone" placeholder="+52 555 000-0000"></div>
                <div class="form-group"><label>Rol *</label>
                    <select name="role" required><option value="">Seleccionar...</option>
                        <option>Cajero</option><option>Vendedor</option><option>Almacenista</option><option>Supervisor</option>
                    </select>
                </div>
            </div>
            <div class="grid-2">
                <div class="form-group"><label>Área *</label>
                    <select name="area" required><option value="">Seleccionar...</option>
                        <option>Ventas</option><option>Inventario</option><option>Administración</option>
                    </select>
                </div>
                <div class="form-group"><label>Turno</label>
                    <select name="shift"><option value="morning">Mañana</option><option value="afternoon">Tarde</option><option value="night">Noche</option></select>
                </div>
            </div>
            <div class="grid-2">
                <div class="form-group"><label>Salario</label><input type="number" name="salary" placeholder="8500" min="0"></div>
                <div class="form-group"><label>Fecha de contratación</label><input type="date" name="hireDate" value="${new Date().toISOString().split('T')[0]}"></div>
            </div>
            <div class="form-group"><label>Dirección</label><input type="text" name="address" placeholder="Calle, colonia, ciudad"></div>
        </form>`,
        `<button class="btn btn-outline" onclick="closeModal()">Cancelar</button>
         <button class="btn btn-primary" onclick="guardarEmpleado()">Guardar</button>`
    );
}

async function guardarEmpleado() {
    const fd = new FormData(document.getElementById('formEmpleado'));
    const data = Object.fromEntries(fd.entries());
    data.salary = parseFloat(data.salary) || 0;
    if (!isValidEmail(data.email)) { showToast('Email inválido', 'error'); return; }
    try {
        await apiFetch('empleados', 'POST', data);
        closeModal();
        showToast('Empleado creado', 'success');
        loadEmployeesSection();
    } catch (err) { showToast(err.message, 'error'); }
}

async function abrirModalEditarEmpleado(id) {
    try {
        const e = await apiFetch('empleados/' + id);
        createModal('Editar Empleado', `
            <form id="formEmpleado">
                <div class="grid-2">
                    <div class="form-group"><label>Nombre</label><input type="text" name="name" value="${e.name}" required></div>
                    <div class="form-group"><label>Email</label><input type="email" name="email" value="${e.email}" required></div>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label>Teléfono</label><input type="tel" name="phone" value="${e.phone||''}"></div>
                    <div class="form-group"><label>Rol</label>
                        <select name="role">
                            ${['Cajero','Vendedor','Almacenista','Supervisor'].map(r => `<option ${e.role===r?'selected':''}>${r}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label>Área</label>
                        <select name="area">
                            ${['Ventas','Inventario','Administración'].map(a => `<option ${e.area===a?'selected':''}>${a}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group"><label>Turno</label>
                        <select name="shift">
                            <option value="morning"   ${e.shift==='morning'  ?'selected':''}>Mañana</option>
                            <option value="afternoon" ${e.shift==='afternoon'?'selected':''}>Tarde</option>
                            <option value="night"     ${e.shift==='night'    ?'selected':''}>Noche</option>
                        </select>
                    </div>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label>Salario</label><input type="number" name="salary" value="${e.salary}"></div>
                    <div class="form-group"><label>Estado</label>
                        <select name="status">
                            ${[['active','Activo'],['on-shift','En Turno'],['on-break','En Descanso'],['inactive','Inactivo'],['absent','Ausente']].map(([v,t]) => `<option value="${v}" ${e.status===v?'selected':''}>${t}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="form-group"><label>Dirección</label><input type="text" name="address" value="${e.address||''}"></div>
            </form>`,
            `<button class="btn btn-outline" onclick="closeModal()">Cancelar</button>
             <button class="btn btn-primary" onclick="actualizarEmpleado('${id}')">Guardar</button>`
        );
    } catch (err) { showToast(err.message, 'error'); }
}

async function actualizarEmpleado(id) {
    const fd = new FormData(document.getElementById('formEmpleado'));
    const data = Object.fromEntries(fd.entries());
    data.salary = parseFloat(data.salary) || 0;
    try {
        await apiFetch('empleados/' + id, 'PUT', data);
        closeModal();
        showToast('Empleado actualizado', 'success');
        loadEmployeesSection();
    } catch (err) { showToast(err.message, 'error'); }
}

async function verDetallesEmpleado(id) {
    try {
        const e = await apiFetch('empleados/' + id);
        createModal(`Detalles: ${e.name}`, `
            <div style="display:grid;gap:20px;">
                <div>
                    <h4 style="margin-bottom:12px;color:var(--primary);">Información Personal</h4>
                    ${detRow('ID', e.id)} ${detRow('Nombre', e.name)} ${detRow('Email', e.email)}
                    ${detRow('Teléfono', e.phone)} ${detRow('Dirección', e.address||'-')}
                </div>
                <div>
                    <h4 style="margin-bottom:12px;color:var(--primary);">Información Laboral</h4>
                    ${detRow('Rol', `<span class="badge badge-secondary">${e.role}</span>`)}
                    ${detRow('Área', e.area)} ${detRow('Estado', getEmployeeStatusBadge(e.status))}
                    ${detRow('Turno', e.shift==='morning'?'☀️ Mañana':e.shift==='afternoon'?'🌤️ Tarde':'🌙 Noche')}
                    ${detRow('Salario', formatPrice(e.salary))} ${detRow('Contratación', formatDate(e.hireDate))}
                </div>
                <div>
                    <h4 style="margin-bottom:12px;color:var(--primary);">Desempeño</h4>
                    ${detRow('Rendimiento', `<strong style="color:${e.performance>=90?'var(--success)':e.performance>=70?'var(--warning)':'var(--danger)'};">${e.performance}%</strong>`)}
                    ${detRow('Asistencia', `<strong>${e.attendance}%</strong>`)}
                    ${detRow('Tareas completadas', e.tasksCompleted)}
                </div>
            </div>`,
            `<button class="btn btn-primary" onclick="closeModal()">Cerrar</button>`
        );
    } catch (err) { showToast(err.message, 'error'); }
}

function eliminarEmpleado(id, nombre) {
    confirmarAccion(`¿Eliminar a <strong>${nombre}</strong>?`, async () => {
        try {
            await apiFetch('empleados/' + id, 'DELETE');
            showToast('Empleado eliminado', 'success');
            loadEmployeesSection();
        } catch (err) { showToast(err.message, 'error'); }
    });
}

function detRow(label, value) {
    return `<div class="flex-between" style="padding:8px 0;border-bottom:1px solid var(--gray-100);">
        <span style="color:var(--gray-500);font-size:13px;">${label}:</span>
        <span style="font-size:14px;">${value}</span>
    </div>`;
}

async function exportarEmpleadosCSV() {
    exportToCSV(empleadosFiltrados.map(e => ({
        ID: e.id, Nombre: e.name, Email: e.email, Telefono: e.phone,
        Rol: e.role, Area: e.area, Estado: e.status, Turno: e.shift,
        Salario: e.salary, Rendimiento: e.performance, Asistencia: e.attendance
    })), 'empleados.csv');
}
