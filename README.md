# apirest-pizzeria (fork para la app de la pizzería)

Fork de [javiuribe/apirest-pizzeria](https://github.com/javiuribe/apirest-pizzeria) adaptado al modelo de la app Android de la Práctica 3 ([Fran12275/Frontend--Pizzeria](https://github.com/Fran12275/Frontend--Pizzeria)). Es un único `src/server.js` con Express y los datos en memoria.

Los requisitos del servicio (REQ-061 a REQ-073) están en el `requisitos.md` de la app, en la tabla «Servicio REST (fork)».

## Arrancarlo

**En local** (hace falta [Node.js](https://nodejs.org)):

```powershell
npm install --no-package-lock
npm start
```

- Escucha en `http://localhost:3000`. Desde el emulador de Android es `http://10.0.2.2:3000`, y la app tiene que permitir HTTP sin cifrar hacia esa dirección.
- `--no-package-lock`: el repositorio trae `yarn.lock` y no se quiere un `package-lock.json` además.
- Se para con Ctrl+C.

**En Render:** `https://apirest-pizzeria-fran.onrender.com` (Web Service, plan Free).

- Build Command: `yarn install --frozen-lockfile` (instala las versiones de `yarn.lock`: Express 4.18.2).
- Start Command: `yarn start`. El puerto lo pone Render en la variable `PORT`.
- Se despliega solo con cada push a `main`.
- En el plan gratuito se duerme tras un rato sin uso; la primera petición después tarda en responder.

**Datos en memoria:** al reiniciar (o al dormirse en Render) se pierden los clientes registrados, los pedidos y los tokens. Solo queda el cliente de prueba del servicio original, `juan@gmail.com` con contraseña `1234`.

## Rutas

| Método | Ruta | Token | Qué hace |
|--------|------|-------|----------|
| GET | `/productos` | No | Los 8 productos de la app |
| GET | `/imagenes/<archivo>.jpg` | No | La foto de un producto (la ruta viene en su campo `imagen`) |
| POST | `/clientes` | No | Registro → 201 `{ cliente, token }` |
| POST | `/clientes/login` | No | Login → 200 `{ cliente, token }` |
| POST | `/clientes/logout` | Sí | Cierra la sesión: el token deja de valer → 204 |
| GET | `/clientes/:clienteId` | Sí, el propio | Datos del cliente |
| PUT | `/clientes/:clienteId` | Sí, el propio | Cambia solo los campos enviados |
| POST | `/pedidos/lineas` | Sí | Añade al pedido PENDIENTE (lo crea si no hay) → 201 con el pedido |
| PUT | `/pedidos/lineas/:lineaId` | Sí | Cambia la cantidad → 200 con el pedido |
| DELETE | `/pedidos/lineas/:lineaId` | Sí | Quita la línea → 200 con el pedido |
| GET | `/pedidos/:pedidoId/lineas` | Sí | Lista de líneas del pedido |
| GET | `/pedidos/cliente/:clienteId` | Sí, el propio | Pedidos del cliente |

**Token:** cabecera `Authorization: Bearer <token>`, con el token que devuelven el login y el registro. Un login nuevo no invalida los tokens anteriores.

**Errores:** JSON `{ "message": "..." }`.

| Código | Cuándo |
|--------|--------|
| 400 | Datos que faltan o no encajan (email o DNI repetido, cantidad, tamaño, masa…) |
| 401 | Login incorrecto, o `Tu sesión no es válida. Vuelve a iniciar sesión.` (sin token o con uno que no vale) |
| 403 | `No puedes acceder a los datos de otro cliente.` (otro id en la ruta, otro `clienteId` en el cuerpo, o un pedido o línea de otro) |
| 404 | No existe el cliente, producto, pedido o línea |
| 409 | El cliente tiene más de un pedido pendiente |

Las rutas que no existen (por ejemplo `GET /clientes`, que se quitó) y las imágenes que no existen dan el 404 por defecto de Express, en HTML.

## Formato de los datos

Los nombres de campo son los de los DTO de la app (`ClienteDTO`, `ProductoDTO`, `LineaPedidoDTO`, `PedidoDTO`).

**Producto** (`GET /productos`):

```json
{
  "id": 1, "nombre": "Margarita", "precio": null, "tipo": "PIZZA",
  "imagen": "/imagenes/pizza_margarita.jpg",
  "size": null, "masa": "CLASICA", "pasta": null,
  "preciosPorTamanyo": { "PEQUENYA": 7, "MEDIANA": 9, "GRANDE": 10 },
  "ingredientes": [ { "id": 1, "nombre": "Tomate", "stock": 60, "alergenos": null }, "..." ]
}
```

- Pizzas y bebidas: precio por tamaño en `preciosPorTamanyo` y `precio` a `null`. Pasta: `precio` único y sin tamaños.
- `masa` (pizzas) y `pasta` (platos de pasta) son la que trae el producto de serie.

**Añadir al pedido** (`POST /pedidos/lineas`):

```json
{ "clienteId": 1, "productoId": 1, "cantidad": 2, "size": "GRANDE", "masa": "CLASICA", "pasta": null, "ingredientesQuitados": [3] }
```

- Pizzas y bebidas necesitan `size`; las pizzas, `masa`; los platos de pasta, `pasta`. Lo que no corresponde al producto da 400.
- `ingredientesQuitados` es opcional y solo admite ids de ingredientes del producto.
- El precio unitario sale del tamaño (o del precio único de la pasta) y se guarda en la línea.
- Si ya hay una línea igual (producto, tamaño, masa, pasta e ingredientes quitados), se suma la cantidad; si algo cambia, es otra línea.

**Pedido** (respuesta de las rutas de líneas y de `GET /pedidos/cliente/:clienteId`):

```json
{
  "id": 1, "fecha": "2026-12-11", "precio": 21.2, "estadoPedido": "PENDIENTE", "clienteId": 1,
  "lineas": [ { "id": 1, "cantidad": 2, "precioUnitario": 10, "producto": { "...": "el producto tal como se pidió" } } ]
}
```

- `precio` es el total redondeado a céntimos.
- El `producto` de cada línea lleva el tamaño, la masa y la pasta elegidos, `preciosPorTamanyo` vacío y sin los ingredientes quitados.
- Los clientes nunca llevan `password` en las respuestas.

## Cambios respecto al servicio original

| Commit | Qué cambia | Requisitos |
|--------|------------|------------|
| `e91d246` | Los 8 productos de la app; clientes sin contraseña; añadir línea con tamaño, masa o pasta e ingredientes quitados; nombres de la app en pedidos y líneas | REQ-060 a REQ-065 |
| `97487d5` | Imágenes en `public/imagenes/` servidas en `/imagenes` y campo `imagen` | REQ-066 y REQ-067 |
| `6a1d64d` | Sesiones con token, 401 y 403, logout; se quita `GET /clientes` | REQ-069 a REQ-073 |
| `2febd7d` | Puerto de la variable `PORT` para Render | — |

Rutas, códigos HTTP y mensajes de error del original se mantienen, salvo `GET /clientes` (quitada) y las respuestas de login y registro (ahora `{ cliente, token }`).

## Pruebas

No hay librería de tests: se prueba con peticiones reales, con dos scripts de Node sin dependencias.

```powershell
node pruebas/probar.mjs 6
node pruebas/probar-remoto.mjs https://apirest-pizzeria-fran.onrender.com
```

- `probar.mjs <grupo>` arranca el servidor en local (puerto 3000 libre), lanza las peticiones y lo para. Grupos: `1-2` catálogo y clientes, `3` añadir líneas, `4` formato del pedido, `5` imágenes, `6` sesiones con token.
- `probar-remoto.mjs <URL>` prueba el servicio desplegado solo con peticiones que no inician sesión ni crean datos: catálogo, imágenes, 404 y 401.
