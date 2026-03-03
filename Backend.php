<?php
session_start();

$conexion = new mysqli("localhost", "root", "", "tienda_ropa");
if ($conexion->connect_error) {
    die("Error de conexión");
}

$accion = $_POST['accion'] ?? $_GET['accion'] ?? "";

/* =========================
   LOGIN
========================= */
if ($accion == "login") {

    $correo = $_POST['correo'];
    $contraseña = $_POST['contraseña'];

    $sql = "SELECT id_usuario, nombre, rol 
            FROM usuario 
            WHERE correo='$correo' AND contraseña='$contraseña'";

    $resultado = $conexion->query($sql);

    if ($resultado->num_rows > 0) {
        $_SESSION['usuario'] = $resultado->fetch_assoc();
        header("Location: dashboard.php");
        exit;
    } else {
        header("Location: index.php?error=1");
        exit;
    }
}

/* =========================
   RECUPERAR CONTRASEÑA
========================= */
if ($accion == "recuperar") {

    $correo = $_POST['correo'];

    $sql = "SELECT id_usuario FROM usuario WHERE correo='$correo'";
    $resultado = $conexion->query($sql);

    if ($resultado->num_rows > 0) {
        echo "Se encontró la cuenta. Contacta al administrador para recuperar tu contraseña.";
    } else {
        echo "Correo no registrado.";
    }
}

/* =========================
   LISTAR PRODUCTOS
========================= */
if ($accion == "listar_productos") {

    $sql = "SELECT * FROM producto";
    $resultado = $conexion->query($sql);

    while ($fila = $resultado->fetch_assoc()) {
        echo $fila['nombre'] . " - " . $fila['cantidad'] . "<br>";
    }
}

/* =========================
   AGREGAR PRODUCTO
========================= */
if ($accion == "agregar_producto") {

    $sql = "INSERT INTO producto 
    (codigo, nombre, tipo_prenda, talla, precio, cantidad, stock_minimo)
    VALUES (
        '{$_POST['codigo']}',
        '{$_POST['nombre']}',
        '{$_POST['tipo_prenda']}',
        '{$_POST['talla']}',
        {$_POST['precio']},
        {$_POST['cantidad']},
        {$_POST['stock_minimo']}
    )";

    if ($conexion->query($sql)) {
        echo "Producto agregado correctamente";
    }
}

/* =========================
   ALERTAS DE STOCK
========================= */
if ($accion == "alertas_stock") {

    $sql = "SELECT nombre, cantidad FROM producto WHERE cantidad <= stock_minimo";
    $resultado = $conexion->query($sql);

    while ($fila = $resultado->fetch_assoc()) {
        echo $fila['nombre'] . " - " . $fila['cantidad'] . "<br>";
    }
}

/* =========================
   REGISTRAR VENTA
========================= */
if ($accion == "registrar_venta") {

    $total = $_POST['total'];
    $id_usuario = $_SESSION['usuario']['id_usuario'];

    $sql = "INSERT INTO venta (fecha, total, id_usuario)
            VALUES (NOW(), $total, $id_usuario)";

    if ($conexion->query($sql)) {
        echo "Venta registrada";
    }
}
?>