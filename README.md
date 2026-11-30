# api-inventario

API REST de inventario de productos con **Node.js + Express + MySQL**, desplegada en **Ubuntu Server** (VirtualBox).

## Requisitos

- Node.js 18 o superior
- MySQL 8

## Instalación

```bash
npm install
```

Crear el archivo `.env`:

```
PORT=3000
DB_HOST=localhost
DB_USER=inventario
DB_PASSWORD=ClaveSegura2026!
DB_NAME=bd_inventario
```

## Base de datos

```sql
CREATE DATABASE bd_inventario;

CREATE USER 'inventario'@'localhost' IDENTIFIED BY 'ClaveSegura2026!';

GRANT ALL PRIVILEGES ON bd_inventario.* TO 'inventario'@'localhost';

FLUSH PRIVILEGES;
```

Luego cargar `schema.sql` con los datos de ejemplo.

## Ejecutar

```bash
npm start
```

La API queda disponible en `http://<IP_DE_UBUNTU>:3000`

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/productos` | Listar productos |
| GET | `/api/productos/:id` | Obtener un producto |
| POST | `/api/productos` | Crear producto |
| PUT | `/api/productos/:id` | Actualizar producto |
| DELETE | `/api/productos/:id` | Eliminar producto |

## Ejemplo

```bash
curl http://192.168.1.48:3000/api/productos
```
