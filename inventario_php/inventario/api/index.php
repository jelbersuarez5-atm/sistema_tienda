<?php


session_start();
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once 'database.php';

$method = $_SERVER['REQUEST_METHOD'];
$path   = $_GET['path'] ?? '';
$parts  = explode('/', trim($path, '/'));
$resource = $parts[0] ?? '';
$id       = $parts[1] ?? null;

$body = json_decode(file_get_contents('php://input'), true) ?? [];

try {
    switch ($resource) {

        case 'login':
            if ($method !== 'POST') { responder(405, ['error' => 'Método no permitido']); break; }
            $db = getDB();
            $username = $body['username'] ?? '';
            $password = $body['password'] ?? '';
            $rol      = $body['rol'] ?? '';

            if (!$username || !$password || !$rol) {
                responder(400, ['error' => 'Usuario, contraseña y rol son requeridos']);
                break;
            }

            $stmt = $db->prepare("SELECT * FROM usuarios WHERE username = ? AND rol = ?");
            $stmt->execute([$username, $rol]);
            $user = $stmt->fetch();

            if ($user && password_verify($password, $user['password'])) {
                $_SESSION['user'] = ['id' => $user['id'], 'username' => $user['username'], 'rol' => $user['rol'], 'nombre' => $user['nombre']];
                responder(200, ['success' => true, 'user' => ['username' => $user['username'], 'rol' => $user['rol'], 'nombre' => $user['nombre']]]);
            } else {
                responder(401, ['error' => 'Usuario, contraseña o rol incorrecto']);
            }
            break;

   
        case 'logout':
            session_destroy();
            responder(200, ['success' => true]);
            break;

        case 'productos':
            requireAuth();
            $db = getDB();

            if ($method === 'GET') {
                if ($id === 'low-stock') {
                    $rows = $db->query("SELECT * FROM productos WHERE stock <= minStock ORDER BY stock ASC")->fetchAll();
                    responder(200, $rows);
                } elseif ($id === 'top-selling') {
                    $row = $db->query("SELECT * FROM productos ORDER BY sales DESC LIMIT 1")->fetch();
                    responder(200, $row ?: null);
                } elseif ($id === 'least-selling') {
                    $row = $db->query("SELECT * FROM productos ORDER BY sales ASC LIMIT 1")->fetch();
                    responder(200, $row ?: null);
                } elseif ($id) {
                    $stmt = $db->prepare("SELECT * FROM productos WHERE id = ?");
                    $stmt->execute([$id]);
                    $row = $stmt->fetch();
                    responder($row ? 200 : 404, $row ?: ['error' => 'No encontrado']);
                } else {
                    $search = $_GET['search'] ?? '';
                    $cat    = $_GET['categoria'] ?? '';
                    $sql    = "SELECT * FROM productos WHERE 1=1";
                    $params = [];
                    if ($search) { $sql .= " AND (name LIKE ? OR description LIKE ? OR category LIKE ?)"; $params = array_merge($params, ["%$search%","%$search%","%$search%"]); }
                    if ($cat)    { $sql .= " AND category = ?"; $params[] = $cat; }
                    $sql .= " ORDER BY name ASC";
                    $stmt = $db->prepare($sql);
                    $stmt->execute($params);
                    responder(200, $stmt->fetchAll());
                }

            } elseif ($method === 'POST') {
                requireAdmin();
                validar($body, ['name','price','stock','minStock','category']);
                $stmt = $db->prepare("INSERT INTO productos (name,description,price,stock,minStock,category,sales) VALUES (?,?,?,?,?,?,0)");
                $stmt->execute([$body['name'], $body['description'] ?? '', $body['price'], $body['stock'], $body['minStock'], $body['category']]);
                responder(201, ['success' => true, 'id' => $db->lastInsertId(), 'message' => 'Producto creado']);

            } elseif ($method === 'PUT') {
                requireAdmin();
                if (!$id) { responder(400, ['error' => 'ID requerido']); break; }

            
                if (isset($body['registrar_venta'])) {
                    $qty = (int)($body['cantidad'] ?? 1);
                    $prod = $db->prepare("SELECT * FROM productos WHERE id = ?");
                    $prod->execute([$id]);
                    $p = $prod->fetch();
                    if (!$p) { responder(404, ['error' => 'Producto no encontrado']); break; }
                    if ($p['stock'] < $qty) { responder(400, ['error' => 'Stock insuficiente']); break; }
                    $db->prepare("UPDATE productos SET stock = stock - ?, sales = sales + ? WHERE id = ?")->execute([$qty, $qty, $id]);
                    responder(200, ['success' => true, 'message' => 'Venta registrada']);
                    break;
                }

                $stmt = $db->prepare("UPDATE productos SET name=?,description=?,price=?,stock=?,minStock=?,category=? WHERE id=?");
                $stmt->execute([$body['name'],$body['description']??'',$body['price'],$body['stock'],$body['minStock'],$body['category'],$id]);
                responder(200, ['success' => true, 'message' => 'Producto actualizado']);

            } elseif ($method === 'DELETE') {
                requireAdmin();
                if (!$id) { responder(400, ['error' => 'ID requerido']); break; }
                $db->prepare("DELETE FROM productos WHERE id = ?")->execute([$id]);
                responder(200, ['success' => true, 'message' => 'Producto eliminado']);
            }
            break;

        
        case 'empleados':
            requireAuth();
            requireAdmin();
            $db = getDB();

            if ($method === 'GET') {
                if ($id) {
                    $stmt = $db->prepare("SELECT * FROM empleados WHERE id = ?");
                    $stmt->execute([$id]);
                    $row = $stmt->fetch();
                    responder($row ? 200 : 404, $row ?: ['error' => 'No encontrado']);
                } else {
                    $search = $_GET['search'] ?? '';
                    $status = $_GET['status'] ?? '';
                    $area   = $_GET['area'] ?? '';
                    $rol    = $_GET['role'] ?? '';
                    $sql    = "SELECT * FROM empleados WHERE 1=1";
                    $params = [];
                    if ($search) { $sql .= " AND (name LIKE ? OR email LIKE ? OR id LIKE ?)"; $params = array_merge($params, ["%$search%","%$search%","%$search%"]); }
                    if ($status) { $sql .= " AND status = ?"; $params[] = $status; }
                    if ($area)   { $sql .= " AND area = ?"; $params[] = $area; }
                    if ($rol)    { $sql .= " AND role = ?"; $params[] = $rol; }
                    $sql .= " ORDER BY name ASC";
                    $stmt = $db->prepare($sql);
                    $stmt->execute($params);
                    responder(200, $stmt->fetchAll());
                }

            } elseif ($method === 'POST') {
                validar($body, ['name','email','role','area']);
                $empleados = $db->query("SELECT COUNT(*) as c FROM empleados")->fetch()['c'];
                $newId = 'E' . str_pad($empleados + 1, 3, '0', STR_PAD_LEFT);
                $stmt = $db->prepare("INSERT INTO empleados (id,name,email,phone,role,area,status,shift,hireDate,salary,performance,attendance,tasksCompleted,lastLogin,address) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
                $stmt->execute([$newId,$body['name'],$body['email'],$body['phone']??'',$body['role'],$body['area'],$body['status']??'active',$body['shift']??'morning',$body['hireDate']??date('Y-m-d'),$body['salary']??0,$body['performance']??85,$body['attendance']??95,0,date('Y-m-d H:i'),$body['address']??'']);
                responder(201, ['success' => true, 'id' => $newId, 'message' => 'Empleado creado']);

            } elseif ($method === 'PUT') {
                if (!$id) { responder(400, ['error' => 'ID requerido']); break; }
                $stmt = $db->prepare("UPDATE empleados SET name=?,email=?,phone=?,role=?,area=?,status=?,shift=?,salary=?,performance=?,attendance=?,address=? WHERE id=?");
                $stmt->execute([$body['name'],$body['email'],$body['phone']??'',$body['role'],$body['area'],$body['status']??'active',$body['shift']??'morning',$body['salary']??0,$body['performance']??85,$body['attendance']??95,$body['address']??'',$id]);
                responder(200, ['success' => true, 'message' => 'Empleado actualizado']);

            } elseif ($method === 'DELETE') {
                if (!$id) { responder(400, ['error' => 'ID requerido']); break; }
                $db->prepare("DELETE FROM empleados WHERE id = ?")->execute([$id]);
                responder(200, ['success' => true, 'message' => 'Empleado eliminado']);
            }
            break;

       
        case 'reportes':
            requireAuth();
            $db = getDB();
            $tipo = $parts[1] ?? 'resumen';

            if ($tipo === 'resumen') {
                $productos  = $db->query("SELECT COUNT(*) as c FROM productos")->fetch()['c'];
                $empleados  = $db->query("SELECT COUNT(*) as c FROM empleados")->fetch()['c'];
                $valorTotal = $db->query("SELECT SUM(price * stock) as v FROM productos")->fetch()['v'] ?? 0;
                $ventasTotal= $db->query("SELECT SUM(sales) as v FROM productos")->fetch()['v'] ?? 0;
                $lowStock   = $db->query("SELECT COUNT(*) as c FROM productos WHERE stock <= minStock")->fetch()['c'];
                $ingresos   = $db->query("SELECT SUM(price * sales) as v FROM productos")->fetch()['v'] ?? 0;
                responder(200, compact('productos','empleados','valorTotal','ventasTotal','lowStock','ingresos'));
            } elseif ($tipo === 'categorias') {
                $rows = $db->query("SELECT category, COUNT(*) as count, SUM(stock) as totalStock, SUM(sales) as totalSales, SUM(price*stock) as value FROM productos GROUP BY category ORDER BY totalSales DESC")->fetchAll();
                responder(200, $rows);
            } elseif ($tipo === 'top-productos') {
                $rows = $db->query("SELECT * FROM productos ORDER BY sales DESC LIMIT 10")->fetchAll();
                responder(200, $rows);
            } elseif ($tipo === 'stock-bajo') {
                $rows = $db->query("SELECT * FROM productos WHERE stock <= minStock ORDER BY stock ASC")->fetchAll();
                responder(200, $rows);
            }
            break;

        default:
            responder(404, ['error' => 'Ruta no encontrada']);
    }
} catch (Exception $e) {
    responder(500, ['error' => 'Error del servidor: ' . $e->getMessage()]);
}


function responder($code, $data) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function requireAuth() {
    if (empty($_SESSION['user'])) {
        responder(401, ['error' => 'No autenticado. Por favor inicia sesión.']);
    }
}

function requireAdmin() {
    requireAuth();
    if ($_SESSION['user']['rol'] !== 'admin') {
        responder(403, ['error' => 'Acceso denegado. Se requiere rol de administrador.']);
    }
}

function validar($data, $campos) {
    foreach ($campos as $campo) {
        if (!isset($data[$campo]) || $data[$campo] === '') {
            responder(400, ['error' => "El campo '$campo' es requerido"]);
        }
    }
}
