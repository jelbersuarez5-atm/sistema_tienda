<?php


define('DB_PATH', __DIR__ . '/../data/inventario.db');

function getDB() {
   
    if (!is_dir(__DIR__ . '/../data')) {
        mkdir(__DIR__ . '/../data', 0755, true);
    }

    $db = new PDO('sqlite:' . DB_PATH);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $db->exec('PRAGMA foreign_keys = ON;');

    crearTablas($db);
    return $db;
}

function crearTablas($db) {
   
    $db->exec("
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            rol TEXT NOT NULL CHECK(rol IN ('admin','employee')),
            nombre TEXT NOT NULL,
            creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ");

    $db->exec("
        CREATE TABLE IF NOT EXISTS productos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            price REAL NOT NULL DEFAULT 0,
            stock INTEGER NOT NULL DEFAULT 0,
            minStock INTEGER NOT NULL DEFAULT 5,
            category TEXT NOT NULL,
            sales INTEGER NOT NULL DEFAULT 0,
            creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ");

    
    $db->exec("
        CREATE TABLE IF NOT EXISTS empleados (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone TEXT,
            role TEXT NOT NULL,
            area TEXT NOT NULL,
            status TEXT DEFAULT 'active',
            shift TEXT DEFAULT 'morning',
            hireDate TEXT,
            salary REAL DEFAULT 0,
            performance INTEGER DEFAULT 85,
            attendance INTEGER DEFAULT 95,
            tasksCompleted INTEGER DEFAULT 0,
            lastLogin TEXT,
            address TEXT,
            creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ");

    
    $count = $db->query("SELECT COUNT(*) as c FROM usuarios")->fetch()['c'];
    if ($count == 0) {
        insertarDatosIniciales($db);
    }
}

function insertarDatosIniciales($db) {
   
    $db->exec("
        INSERT INTO usuarios (username, password, rol, nombre) VALUES
        ('admin', '" . password_hash('admin123', PASSWORD_DEFAULT) . "', 'admin', 'Administrador'),
        ('empleado', '" . password_hash('emp123', PASSWORD_DEFAULT) . "', 'employee', 'Empleado Demo')
    ");

   
    $productos = [
        ['Camiseta Básica Blanca','Camiseta de algodón 100%, tallas S-XL',19.99,45,15,'Camisetas',234],
        ['Jeans Slim Fit Azul','Pantalón de mezclilla corte slim, tallas 28-38',49.99,8,12,'Pantalones',156],
        ['Vestido Floral Primavera','Vestido ligero con estampado floral, tallas XS-L',39.99,22,10,'Vestidos',98],
        ['Chaqueta de Cuero Negro','Chaqueta de cuero sintético, tallas S-XXL',89.99,12,8,'Chaquetas',67],
        ['Bufanda de Lana Gris','Bufanda tejida de lana merino, unisex',24.99,3,10,'Accesorios',45],
        ['Sudadera con Capucha Negro','Sudadera de algodón con capucha, tallas M-XXL',34.99,28,15,'Sudaderas',189],
        ['Falda Plisada Rosa','Falda midi plisada, tallas XS-L',29.99,18,8,'Faldas',76],
        ['Camisa Oxford Celeste','Camisa formal de algodón, tallas S-XL',35.99,2,10,'Camisas',23],
        ['Pantalón Deportivo Negro','Pantalón deportivo de poliéster, tallas M-XXL',27.99,32,12,'Deportivo',143],
        ['Bolso de Mano Beige','Bolso de cuero sintético con correa',44.99,15,8,'Accesorios',112],
        ['Gorra Deportiva Negra','Gorra ajustable de algodón, unisex',14.99,5,15,'Accesorios',201],
        ['Blusa Elegante Roja','Blusa de seda sintética para ocasiones especiales',42.99,9,6,'Blusas',54],
    ];
    $stmt = $db->prepare("INSERT INTO productos (name,description,price,stock,minStock,category,sales) VALUES (?,?,?,?,?,?,?)");
    foreach ($productos as $p) $stmt->execute($p);

   
    $empleados = [
        ['E001','María González','maria.gonzalez@tienda.com','+52 555 1234-5678','Cajero','Ventas','active','morning','2022-01-15',8500,95,98,245,'2024-02-24 08:30','Calle Principal 123, CDMX'],
        ['E002','Juan Pérez','juan.perez@tienda.com','+52 555 2345-6789','Supervisor','Inventario','on-shift','afternoon','2021-06-20',12000,92,96,178,'2024-02-24 14:15','Av. Reforma 456, CDMX'],
        ['E003','Ana Martínez','ana.martinez@tienda.com','+52 555 3456-7890','Vendedor','Ventas','active','morning','2023-03-10',7500,88,94,156,'2024-02-24 09:00','Col. Centro 789, CDMX'],
        ['E004','Carlos Rodríguez','carlos.rodriguez@tienda.com','+52 555 4567-8901','Almacenista','Inventario','on-break','night','2020-09-05',9000,90,97,298,'2024-02-24 22:00','Zona Industrial 321, CDMX'],
        ['E005','Laura Sánchez','laura.sanchez@tienda.com','+52 555 5678-9012','Cajero','Ventas','inactive','afternoon','2023-11-01',8500,85,89,87,'2024-02-23 16:45','Col. Del Valle 654, CDMX'],
        ['E006','Roberto Fernández','roberto.fernandez@tienda.com','+52 555 6789-0123','Vendedor','Ventas','absent','morning','2022-07-12',7500,78,82,134,'2024-02-22 10:30','San Ángel 987, CDMX'],
        ['E007','Sofía López','sofia.lopez@tienda.com','+52 555 7890-1234','Supervisor','Ventas','on-shift','afternoon','2021-02-28',12000,94,99,312,'2024-02-24 13:20','Polanco 147, CDMX'],
        ['E008','Diego Torres','diego.torres@tienda.com','+52 555 8901-2345','Almacenista','Inventario','active','night','2023-05-18',9000,87,91,142,'2024-02-24 21:45','Narvarte 258, CDMX'],
    ];
    $stmt = $db->prepare("INSERT INTO empleados (id,name,email,phone,role,area,status,shift,hireDate,salary,performance,attendance,tasksCompleted,lastLogin,address) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
    foreach ($empleados as $e) $stmt->execute($e);
}
