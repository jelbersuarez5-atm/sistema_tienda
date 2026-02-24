<?php
?>
<?php


$conexion = new mysqli("localhost", "root", "", "tienda_ropa");

if ($conexion->connect_error) {
    die("Error de conexión");
}


$accion = $_GET['accion'] ?? '';


if ($accion == "login") {

    $correo = $_POST['correo'];
    $contraseña = $_POST['contraseña'];

    $sql = "SELECT id_usuario, nombre, rol, estado 
            FROM usuario 
            WHERE correo='$correo' AND contraseña='$contraseña'";

    $resultado = $conexion->query($sql);

    if ($resultado->num_rows > 0) {
        echo json_encode($resultado->fetch_assoc());
    } else {
        echo json_encode(["mensaje" => "Credenciales incorrectas"]);
    }
}


if ($accion == "editar_perfil") {

    $id = $_POST['id_usuario'];
    $nombre = $_POST['nombre'];
    $correo = $_POST['correo'];

    $sql = "UPDATE usuario 
            SET nombre='$nombre', correo='$correo'
            WHERE id_usuario=$id";

    if ($conexion->query($sql)) {
        echo json_encode(["mensaje" => "Perfil actualizado"]);
    }
}


if ($accion == "listar_productos") {

    $sql = "SELECT * FROM producto";
    $resultado = $conexion->query($sql);

    $productos = [];
    while ($fila = $resultado->fetch_assoc()) {
        $productos[] = $fila;
    }

    echo json_encode($productos);
}

if ($accion == "agregar_producto") {

    $sql = "INSERT INTO producto 
    (codigo, nombre, tipo_prenda, talla, precio, cantidad, stock_minimo, estado_stock)
    VALUES (
        '{$_POST['codigo']}',
        '{$_POST['nombre']}',
        '{$_POST['tipo_prenda']}',
        '{$_POST['talla']}',
        {$_POST['precio']},
        {$_POST['cantidad']},
        {$_POST['stock_minimo']},
        '{$_POST['estado_stock']}'
    )";

    if ($conexion->query($sql)) {
        echo json_encode(["mensaje" => "Producto agregado"]);
    }
}


if ($accion == "alertas_stock") {

    $sql = "SELECT nombre, cantidad, stock_minimo 
            FROM producto 
            WHERE cantidad <= stock_minimo";

    $resultado = $conexion->query($sql);

    $alertas = [];
    while ($fila = $resultado->fetch_assoc()) {
        $alertas[] = $fila;
    }

    echo json_encode($alertas);
}


if ($accion == "registrar_venta") {

    $total = $_POST['total'];
    $id_usuario = $_POST['id_usuario'];

    $sql = "INSERT INTO venta (fecha, total, id_usuario)
            VALUES (NOW(), $total, $id_usuario)";

    if ($conexion->query($sql)) {
        echo json_encode(["mensaje" => "Venta registrada"]);
    }
}


if ($accion == "top_ventas") {

    $sql = "SELECT p.nombre, SUM(dv.cantidad_vendida) AS total_vendido
            FROM detalle_venta dv
            JOIN producto p ON dv.id_producto = p.id_producto
            GROUP BY dv.id_producto
            ORDER BY total_vendido DESC";

    $resultado = $conexion->query($sql);
    $datos = [];

    while ($fila = $resultado->fetch_assoc()) {
        $datos[] = $fila;
    }

    echo json_encode([
        "mas_vendido" => $datos[0] ?? null,
        "menos_vendido" => end($datos)
    ]);
}


if ($accion == "reporte_diario") {

    $sql = "SELECT DATE(fecha) AS fecha, SUM(total) AS total_ventas
            FROM venta
            GROUP BY DATE(fecha)";

    $resultado = $conexion->query($sql);
    $reporte = [];

    while ($fila = $resultado->fetch_assoc()) {
        $reporte[] = $fila;
    }

    echo json_encode($reporte);
}


if ($accion == "reporte_semanal") {

    $sql = "SELECT WEEK(fecha) AS semana, SUM(total) AS total_ventas
            FROM venta
            GROUP BY WEEK(fecha)";

    $resultado = $conexion->query($sql);
    $reporte = [];

    while ($fila = $resultado->fetch_assoc()) {
        $reporte[] = $fila;
    }

    echo json_encode($reporte);
}


if ($accion == "reporte_mensual") {

    $sql = "SELECT MONTH(fecha) AS mes, SUM(total) AS total_ventas
            FROM venta
            GROUP BY MONTH(fecha)";

    $resultado = $conexion->query($sql);
    $reporte = [];

    while ($fila = $resultado->fetch_assoc()) {
        $reporte[] = $fila;
    }

    echo json_encode($reporte);
}

?>