-- Esquema de la base de datos de inventario
CREATE DATABASE IF NOT EXISTS bd_inventario;
USE bd_inventario;

CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Datos de ejemplo
INSERT INTO productos (nombre, precio, stock) VALUES
  ('Teclado mecanico', 149.90, 25),
  ('Mouse inalambrico', 79.50, 40),
  ('Monitor 24 pulgadas', 899.00, 12);
