

function loadDocumentationSection() {
    document.getElementById('documentationContent').innerHTML = `
        <div>
            <h2 style="font-size:24px;margin-bottom:4px;">Documentación</h2>
            <p style="color:var(--gray-500);">Manual del Sistema de Inventario</p>
        </div>

        <div class="card">
            <div class="card-body">
                <div class="doc-section">
                    <h3>🏪 Descripción del Sistema</h3>
                    <p>Sistema de Inventario para Tienda de Ropa desarrollado en <strong>PHP + SQLite</strong>, diseñado para correr en <strong>XAMPP</strong> sin necesidad de configurar una base de datos externa. Los datos se guardan automáticamente en un archivo <code>data/inventario.db</code>.</p>
                </div>

                <div class="doc-section">
                    <h3>👤 Roles y Accesos</h3>
                    <ul>
                        <li><strong>Administrador</strong> — Acceso completo: dashboard, productos (CRUD), empleados (CRUD), reportes, documentación.</li>
                        <li><strong>Empleado</strong> — Acceso limitado: dashboard (lectura), productos (solo ver), reportes, documentación. No puede agregar, editar ni eliminar.</li>
                    </ul>
                    <p style="margin-top:10px;">Usuarios de demostración:</p>
                    <ul>
                        <li><code>admin</code> / <code>admin123</code> → Administrador</li>
                        <li><code>empleado</code> / <code>emp123</code> → Empleado</li>
                    </ul>
                </div>

                <div class="doc-section">
                    <h3>📦 Módulo de Productos</h3>
                    <p>Permite gestionar el inventario completo de la tienda:</p>
                    <ul>
                        <li><strong>Ver</strong> — Lista todos los productos con su stock, precio y categoría.</li>
                        <li><strong>Crear</strong> — Agrega nuevos productos con nombre, descripción, precio, stock inicial y stock mínimo.</li>
                        <li><strong>Editar</strong> — Modifica cualquier dato de un producto existente.</li>
                        <li><strong>Eliminar</strong> — Borra permanentemente un producto del inventario.</li>
                        <li><strong>Registrar Venta</strong> — Descuenta unidades del stock y suma a las ventas del producto.</li>
                        <li><strong>Filtros</strong> — Busca por nombre, filtra por categoría o por nivel de stock.</li>
                        <li><strong>Exportar CSV</strong> — Descarga los productos en formato Excel-compatible.</li>
                    </ul>
                </div>

                <div class="doc-section">
                    <h3>⚠️ Alertas de Stock</h3>
                    <p>El sistema genera alertas automáticas cuando el stock de un producto es igual o menor a su <strong>stock mínimo</strong> configurado. Las alertas aparecen en:</p>
                    <ul>
                        <li>El <strong>Dashboard</strong> principal al iniciar sesión.</li>
                        <li>La sección de <strong>Productos</strong>.</li>
                        <li>La sección de <strong>Reportes</strong> con detalle de cada producto.</li>
                    </ul>
                </div>

                <div class="doc-section">
                    <h3>📊 Dashboard</h3>
                    <p>Vista general con métricas clave:</p>
                    <ul>
                        <li>Total de productos, valor del inventario, unidades vendidas e ingresos.</li>
                        <li><strong>Producto más vendido</strong> (destacado en verde).</li>
                        <li><strong>Producto menos vendido</strong> (destacado en rojo).</li>
                        <li>Gráfica de los 5 productos más vendidos.</li>
                        <li>Distribución de stock por categoría.</li>
                    </ul>
                </div>

                <div class="doc-section">
                    <h3>👥 Módulo de Empleados <span style="font-size:12px;color:var(--gray-500);">(Solo Admin)</span></h3>
                    <ul>
                        <li>CRUD completo de empleados.</li>
                        <li>Filtros por estado, área y rol.</li>
                        <li>Alertas de ausencias y rendimiento bajo.</li>
                        <li>Vista detallada con métricas de desempeño.</li>
                        <li>Exportación a CSV.</li>
                    </ul>
                </div>

                <div class="doc-section">
                    <h3>📈 Reportes</h3>
                    <ul>
                        <li>Resumen general del inventario.</li>
                        <li>Top 10 productos más vendidos con ingresos generados.</li>
                        <li>Listado de productos con stock bajo o agotado.</li>
                        <li>Reporte por categorías con totales de stock y ventas.</li>
                        <li>Exportación de reportes a CSV.</li>
                    </ul>
                </div>

                <div class="doc-section">
                    <h3>🛠️ Instalación en XAMPP</h3>
                    <ol style="padding-left:20px;font-size:14px;color:var(--gray-600);line-height:2;">
                        <li>Copia la carpeta <code>inventario/</code> dentro de <code>C:/xampp/htdocs/</code></li>
                        <li>Abre XAMPP y activa <strong>Apache</strong> (no necesitas MySQL).</li>
                        <li>Abre tu navegador y ve a <code>http://localhost/inventario/</code></li>
                        <li>La base de datos SQLite se crea automáticamente en el primer acceso.</li>
                        <li>Inicia sesión con: <code>admin</code> / <code>admin123</code></li>
                    </ol>
                </div>

                <div class="doc-section">
                    <h3>🗄️ Base de Datos (SQLite)</h3>
                    <p>El sistema usa <strong>SQLite</strong>, una base de datos que se guarda en un solo archivo. No necesitas configurar nada:</p>
                    <ul>
                        <li>Archivo: <code>data/inventario.db</code></li>
                        <li>Tablas: <code>usuarios</code>, <code>productos</code>, <code>empleados</code></li>
                        <li>Se crea automáticamente con datos de ejemplo.</li>
                        <li>Para hacer un respaldo, solo copia el archivo <code>.db</code>.</li>
                    </ul>
                </div>

                <div class="doc-section">
                    <h3>🔧 Tecnologías Utilizadas</h3>
                    <ul>
                        <li><strong>Backend:</strong> PHP 7.4+ con PDO SQLite</li>
                        <li><strong>Base de datos:</strong> SQLite 3 (sin instalación extra)</li>
                        <li><strong>Frontend:</strong> HTML5, CSS3, JavaScript puro (ES6+)</li>
                        <li><strong>Servidor:</strong> Apache (XAMPP)</li>
                        <li><strong>Iconos:</strong> Font Awesome 6</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
}
