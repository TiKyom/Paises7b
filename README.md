# CRUD de países

API REST hecha con Node.js, Express y MySQL. La base de datos se llama `paises_7B` y la tabla `paises`.

## Requisitos

- Node.js 18 o superior
- MySQL en ejecución

## Instalación y configuración

1. Desde esta carpeta, instale las dependencias con `npm install`.
2. Ejecute el archivo `database/schema.sql` en MySQL para crear la base de datos y la tabla.
3. Copie `.env.example` a `.env` y ajuste el usuario y la contraseña de MySQL.
4. Inicie la API con `npm run dev` (desarrollo) o `npm start`.

La API queda disponible en `http://localhost:3000` por defecto. No suba el archivo `.env` al repositorio.

## Endpoints

| Método | Ruta | Acción |
| --- | --- | --- |
| GET | `/api/paises` | Listar países |
| GET | `/api/paises/:id` | Consultar un país |
| POST | `/api/paises` | Crear país |
| PUT | `/api/paises/:id` | Actualizar uno o más campos |
| DELETE | `/api/paises/:id` | Eliminar país |
| GET | `/api/health` | Comprobar que la API está activa |

### Crear un país

Envíe `Content-Type: application/json` con un objeto como:

```json
{
  "nombre": "Chile",
  "capital": "Santiago",
  "continente": "América",
  "poblacion": 19600000
}
```

`nombre` es obligatorio y único. Los demás campos pueden omitirse o ser `null`. `poblacion` debe ser un entero no negativo.

### Actualizar

`PUT /api/paises/1` acepta cualquier subconjunto de `nombre`, `capital`, `continente` y `poblacion`. El cuerpo no puede estar vacío.
