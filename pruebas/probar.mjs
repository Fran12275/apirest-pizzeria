// Pruebas por petición del servicio en local (REQ-061 a REQ-073).
// Uso, desde la carpeta del fork: node pruebas/probar.mjs <grupo>
//   1-2 catálogo y clientes · 3 añadir líneas · 4 formato del pedido · 5 imágenes · 6 sesiones con token
// Cada grupo arranca su propio servidor en el puerto 3000 (así los datos empiezan limpios), hace las
// peticiones, dice qué pasa y qué falla, y lo para. El puerto 3000 tiene que estar libre.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Carpeta del fork: la de encima de esta (pruebas/..), se lance desde donde se lance.
const repo = fileURLToPath(new URL('..', import.meta.url));
const grupo = process.argv[2];
const BASE = 'http://localhost:3000';
if (!['1-2', '3', '4', '5', '6'].includes(grupo)) {
  console.log('Uso: node pruebas/probar.mjs <1-2 | 3 | 4 | 5 | 6>');
  process.exit(1);
}

// Arrancar el servidor en el puerto 3000 y esperar a que diga que escucha.
const server = spawn(process.execPath, ['src/server.js'], { cwd: repo, env: { ...process.env, PORT: '3000' } });
let salidaError = '';
server.stderr.on('data', d => { salidaError += d; });
await new Promise((resolve, reject) => {
  const espera = setTimeout(() => reject(new Error('El servidor no arranca: ' + salidaError)), 10000);
  server.stdout.on('data', d => {
    if (String(d).includes('Servidor escuchando')) { clearTimeout(espera); resolve(); }
  });
  server.on('exit', () => reject(new Error('El servidor se ha cerrado: ' + salidaError)));
});

// Token de la sesión con la que se hacen las peticiones (null = sin cabecera Authorization).
let token = null;

// Entra como Juan y guarda su token para las peticiones siguientes.
async function entrarComoJuan() {
  const r = await pedir('POST', '/clientes/login', { email: 'juan@gmail.com', password: '1234' });
  token = r.json.token;
}

// Hace una petición y devuelve el código y el JSON de la respuesta (null si no trae JSON).
// conToken permite usar otro token que el de la sesión actual, o null para no enviar ninguno.
async function pedir(method, path, body, conToken = token) {
  const headers = { 'Content-Type': 'application/json' };
  if (conToken !== null) headers.Authorization = `Bearer ${conToken}`;
  const r = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const texto = await r.text();
  let json = null;
  try { json = JSON.parse(texto); } catch (e) { json = null; }
  return { status: r.status, json, texto };
}

let fallos = 0;
function comprobar(nombre, ok, detalle) {
  console.log((ok ? 'OK    ' : 'FALLO ') + nombre + (ok ? '' : '\n      -> ' + JSON.stringify(detalle)));
  if (!ok) fallos++;
}

const sinPassword = (c) => c !== null && typeof c === 'object' && !('password' in c);

async function pasos12() {
  // REQ-060 y REQ-064: catálogo
  const p = await pedir('GET', '/productos');
  const campos = 'id,nombre,precio,tipo,imagen,size,masa,pasta,preciosPorTamanyo,ingredientes';
  comprobar('GET /productos: 200 y 8 productos con ids 1-8',
    p.status === 200 && p.json.map(x => x.id).join() === '1,2,3,4,5,6,7,8', p);
  comprobar('Cada producto trae los campos de ProductoDTO, en orden y sin imagen',
    p.json.every(x => Object.keys(x).join() === campos), p.json.map(x => Object.keys(x).join()));
  comprobar('Cada ingrediente trae id, nombre, stock y alergenos (sin esVegano)',
    p.json.flatMap(x => x.ingredientes).every(i => Object.keys(i).join() === 'id,nombre,stock,alergenos'), null);
  const marg = p.json[0];
  const carb = p.json[3];
  const agua = p.json[5];
  comprobar('Margarita: PIZZA, precio null, PEQUENYA 7 / MEDIANA 9 / GRANDE 10, CLASICA, 3 ingredientes',
    marg.nombre === 'Margarita' && marg.tipo === 'PIZZA' && marg.precio === null &&
    JSON.stringify(marg.preciosPorTamanyo) === '{"PEQUENYA":7,"MEDIANA":9,"GRANDE":10}' &&
    marg.masa === 'CLASICA' && marg.ingredientes.length === 3, marg);
  comprobar('Carbonara: PASTA, precio 9, pasta NORMAL, sin precios por tamaño',
    carb.nombre === 'Espaguetis a la carbonara' && carb.tipo === 'PASTA' && carb.precio === 9 &&
    carb.pasta === 'NORMAL' && JSON.stringify(carb.preciosPorTamanyo) === '{}', carb);
  comprobar('Agua: BEBIDA, PEQUENYA 1.2, sin ingredientes',
    agua.tipo === 'BEBIDA' && agua.preciosPorTamanyo.PEQUENYA === 1.2 && agua.ingredientes.length === 0, agua);
  comprobar('Mozzarella con alérgeno Lácteos y Tomate con alergenos null',
    JSON.stringify(marg.ingredientes[1].alergenos) === '["Lácteos"]' && marg.ingredientes[0].alergenos === null, marg.ingredientes);

  // REQ-065: clientes sin contraseña
  let r = await pedir('POST', '/clientes/login', { email: 'juan@gmail.com', password: '1234' });
  comprobar('Login correcto: 200, cliente 1 y sin password', r.status === 200 && r.json.cliente.id === 1 && sinPassword(r.json.cliente), r);
  token = r.json.token;
  r = await pedir('POST', '/clientes/login', { email: 'juan@gmail.com', password: '9999' });
  comprobar('Login incorrecto: 401 "Email o contraseña incorrectos"',
    r.status === 401 && r.json.message === 'Email o contraseña incorrectos', r);
  const nuevo = { dni: '00000000T', nombre: 'Prueba', direccion: 'Calle Prueba 1', telefono: '600000000', email: 'prueba@test.com', password: 'abcd' };
  r = await pedir('POST', '/clientes', nuevo);
  comprobar('Registro: 201, id 2 y sin password', r.status === 201 && r.json.cliente.id === 2 && sinPassword(r.json.cliente), r);
  const tokenPrueba = r.json.token;
  r = await pedir('POST', '/clientes', { ...nuevo, dni: '11111111H', email: 'juan@gmail.com' });
  comprobar('Registro con email repetido: 400 "El email ya está registrado"',
    r.status === 400 && r.json.message === 'El email ya está registrado', r);
  r = await pedir('POST', '/clientes', { ...nuevo, dni: '12345678Z', email: 'otro@test.com' });
  comprobar('Registro con DNI repetido: 400 "El DNI ya está registrado"',
    r.status === 400 && r.json.message === 'El DNI ya está registrado', r);
  r = await pedir('GET', '/clientes/1');
  comprobar('GET /clientes/1 (con el token de Juan): sin password', r.status === 200 && sinPassword(r.json), r);
  r = await pedir('PUT', '/clientes/2', { nombre: 'Prueba P.' }, tokenPrueba);
  comprobar('PUT /clientes/2 (con su token): nombre cambiado y sin password',
    r.status === 200 && r.json.nombre === 'Prueba P.' && sinPassword(r.json), r);
  r = await pedir('PUT', '/clientes/2', { email: 'juan@gmail.com' }, tokenPrueba);
  comprobar('PUT con el email de otro: 400 "El email ya está registrado por otro cliente"',
    r.status === 400 && r.json.message === 'El email ya está registrado por otro cliente', r);
  r = await pedir('POST', '/clientes/login', { email: 'prueba@test.com', password: 'abcd' });
  comprobar('La contraseña guardada sigue sirviendo para entrar', r.status === 200 && r.json.cliente.id === 2, r);
}

async function paso3() {
  await entrarComoJuan();
  const ING = 'Hay ingredientes que no son de este producto';
  // Cuerpos de ejemplo; una clave con undefined no se envía (JSON.stringify la quita).
  const linea = (extra) => ({ clienteId: 1, cantidad: 1, ...extra });
  const marg = (extra) => linea({ productoId: 1, size: 'GRANDE', masa: 'CLASICA', ...extra });
  const carb = (extra) => linea({ productoId: 4, pasta: 'NORMAL', ...extra });

  // REQ-061: lo que no encaja con el producto se rechaza con 400
  const errores = [
    ['Pizza sin tamaño', marg({ size: undefined }), 'Falta el tamaño'],
    ['Pizza con tamaño XL', marg({ size: 'XL' }), 'El tamaño no es válido para este producto'],
    ['Pasta con tamaño', carb({ size: 'MEDIANA' }), 'El tamaño no es válido para este producto'],
    ['Pizza sin masa', marg({ masa: undefined }), 'Falta la masa'],
    ['Pizza con masa inexistente', marg({ masa: 'GORDA' }), 'La masa no es válida para este producto'],
    ['Pasta con masa', carb({ masa: 'CLASICA' }), 'La masa no es válida para este producto'],
    ['Bebida con masa', linea({ productoId: 6, size: 'PEQUENYA', masa: 'FINA' }), 'La masa no es válida para este producto'],
    ['Pizza con tipo de pasta', marg({ pasta: 'NORMAL' }), 'El tipo de pasta no es válido para este producto'],
    ['Pasta sin tipo de pasta', carb({ pasta: undefined }), 'Falta el tipo de pasta'],
    ['Margarita quitando la carne picada (id 5, no es suya)', marg({ ingredientesQuitados: [5] }), ING],
    ['Bebida quitando un ingrediente', linea({ productoId: 6, size: 'PEQUENYA', ingredientesQuitados: [1] }), ING],
    ['ingredientesQuitados que no es una lista', marg({ ingredientesQuitados: '3' }), ING],
  ];
  for (const [nombre, body, mensaje] of errores) {
    const r = await pedir('POST', '/pedidos/lineas', body);
    comprobar(`${nombre}: 400 "${mensaje}"`, r.status === 400 && r.json.message === mensaje, r);
  }
  let r = await pedir('GET', '/pedidos/cliente/1');
  comprobar('Las peticiones con error no dejan creado un pedido vacío', r.status === 200 && r.json.length === 0, r);

  // REQ-062 y REQ-063: precio por tamaño y líneas iguales juntas
  r = await pedir('POST', '/pedidos/lineas', marg({ cantidad: 2 }));
  const l = () => r.json.lineas;
  comprobar('2 Margaritas grandes clásicas: 201, 1 línea, precio unitario 10, total 20',
    r.status === 201 && l().length === 1 && l()[0].precioUnitario === 10 && r.json.precio === 20, r);
  r = await pedir('POST', '/pedidos/lineas', marg());
  comprobar('+1 igual: sigue habiendo 1 línea, ahora de 3', l().length === 1 && l()[0].cantidad === 3, r);
  r = await pedir('POST', '/pedidos/lineas', marg({ masa: 'FINA' }));
  comprobar('+1 Margarita grande fina: 2 líneas', l().length === 2 && l()[1].cantidad === 1, r);
  r = await pedir('POST', '/pedidos/lineas', carb());
  comprobar('Carbonara: línea nueva con precio unitario 9', l().length === 3 && l()[2].precioUnitario === 9, r);
  r = await pedir('POST', '/pedidos/lineas', marg({ ingredientesQuitados: [3, 1] }));
  comprobar('Margarita grande clásica sin [3, 1]: línea nueva', l().length === 4 && l()[3].cantidad === 1, r);
  r = await pedir('POST', '/pedidos/lineas', marg({ ingredientesQuitados: [1, 3, 3] }));
  comprobar('Margarita grande clásica sin [1, 3, 3]: se suma a la anterior', l().length === 4 && l()[3].cantidad === 2, r);
  r = await pedir('POST', '/pedidos/lineas', linea({ productoId: 6, size: 'PEQUENYA' }));
  comprobar('Agua pequeña: línea nueva con precio unitario 1.2', l().length === 5 && l()[4].precioUnitario === 1.2, r);
  comprobar('Total: 30 + 10 + 9 + 20 + 1,20 = 70,20', r.json.precio === 70.2, r.json.precio);

  // PUT y DELETE de líneas siguen funcionando con el precio guardado
  const primera = l()[0].id;
  const agua = l()[4].id;
  r = await pedir('PUT', `/pedidos/lineas/${primera}`, { cantidad: 1 });
  comprobar('PUT cantidad 1 en la primera línea: total 50,20', r.status === 200 && r.json.precio === 50.2, r.json);
  r = await pedir('DELETE', `/pedidos/lineas/${agua}`);
  comprobar('DELETE del agua: 4 líneas y total 49', r.status === 200 && l().length === 4 && r.json.precio === 49, r.json);
}

async function paso4() {
  await entrarComoJuan();
  const camposProducto = 'id,nombre,precio,tipo,imagen,size,masa,pasta,preciosPorTamanyo,ingredientes';
  // REQ-064: forma del pedido y de la línea; el producto va tal como se pidió
  let r = await pedir('POST', '/pedidos/lineas',
    { clienteId: 1, productoId: 1, cantidad: 2, size: 'GRANDE', masa: 'CLASICA', ingredientesQuitados: [3] });
  const pedido = r.json;
  comprobar('El pedido trae id, fecha, precio, estadoPedido, clienteId y lineas (en ese orden)',
    r.status === 201 && Object.keys(pedido).join() === 'id,fecha,precio,estadoPedido,clienteId,lineas', pedido);
  comprobar('fecha AAAA-MM-DD, PENDIENTE, cliente 1 y precio 20',
    /^\d{4}-\d{2}-\d{2}$/.test(pedido.fecha) && pedido.estadoPedido === 'PENDIENTE' && pedido.clienteId === 1 && pedido.precio === 20, pedido);
  const linea = pedido.lineas[0];
  comprobar('La línea trae id, cantidad, precioUnitario y producto (en ese orden)',
    Object.keys(linea).join() === 'id,cantidad,precioUnitario,producto', linea);
  const p = linea.producto;
  comprobar('Margarita pedida: campos de ProductoDTO, GRANDE, CLASICA, sin tabla de precios, precio null',
    Object.keys(p).join() === camposProducto && p.size === 'GRANDE' && p.masa === 'CLASICA' && p.pasta === null &&
    JSON.stringify(p.preciosPorTamanyo) === '{}' && p.precio === null, p);
  comprobar('Margarita sin albahaca: solo Tomate y Mozzarella',
    p.ingredientes.map(i => i.nombre).join() === 'Tomate,Mozzarella', p.ingredientes);

  r = await pedir('POST', '/pedidos/lineas', { clienteId: 1, productoId: 4, cantidad: 1, pasta: 'INTEGRAL' });
  const carb = r.json.lineas[1].producto;
  comprobar('Carbonara pedida: precio 9, pasta INTEGRAL, sin tamaño, con sus 3 ingredientes',
    carb.precio === 9 && carb.pasta === 'INTEGRAL' && carb.size === null && carb.ingredientes.length === 3, carb);

  // Redondeo a céntimos con otro cliente: 3 × 1,20 debe dar 3.6 y no 3.5999999999999996
  const registro = await pedir('POST', '/clientes', { dni: '00000000T', nombre: 'Prueba', direccion: 'Calle 1', telefono: '600000000', email: 'prueba@test.com', password: 'abcd' });
  r = await pedir('POST', '/pedidos/lineas', { clienteId: 2, productoId: 6, cantidad: 3, size: 'PEQUENYA' }, registro.json.token);
  comprobar('3 aguas pequeñas: precio 3.6', r.status === 201 && r.json.precio === 3.6, r.json.precio);

  // GET /pedidos/:pedidoId/lineas devuelve una lista de LineaPedidoDTO
  r = await pedir('GET', `/pedidos/${pedido.id}/lineas`);
  comprobar('GET /pedidos/1/lineas: lista con las 2 líneas y la forma de LineaPedidoDTO',
    r.status === 200 && Array.isArray(r.json) && r.json.length === 2 &&
    r.json.every(x => Object.keys(x).join() === 'id,cantidad,precioUnitario,producto'), r.json);
  r = await pedir('GET', '/pedidos/999/lineas');
  comprobar('GET /pedidos/999/lineas: 404 "Pedido no encontrado"', r.status === 404 && r.json.message === 'Pedido no encontrado', r);
  r = await pedir('GET', '/pedidos/cliente/1');
  comprobar('GET /pedidos/cliente/1: lista con 1 pedido con la forma de PedidoDTO y precio 29',
    r.status === 200 && r.json.length === 1 && Object.keys(r.json[0]).join() === 'id,fecha,precio,estadoPedido,clienteId,lineas' &&
    r.json[0].precio === 29, r.json);

  // Pedir no modifica el catálogo
  r = await pedir('GET', '/productos');
  const marg = r.json[0];
  comprobar('El catálogo no cambia: la Margarita sigue con 3 ingredientes, sin tamaño y con sus 3 precios',
    marg.ingredientes.length === 3 && marg.size === null && Object.keys(marg.preciosPorTamanyo).length === 3, marg);
}

async function paso5() {
  await entrarComoJuan();
  // REQ-066: cada producto trae la ruta de su imagen
  const { readFileSync } = await import('node:fs');
  // Las fotos del repositorio (copiadas tal cual de res/drawable-nodpi de la app).
  const IMAGENES = new URL('../public/imagenes/', import.meta.url);
  const esperadas = ['pizza_margarita', 'pizza_barbacoa', 'pizza_cuatro_quesos', 'pasta_carbonara',
    'pasta_bolonesa', 'bebida_agua', 'bebida_cola', 'bebida_zumo_naranja'];
  const p = await pedir('GET', '/productos');
  comprobar('Cada producto trae imagen "/imagenes/<archivo>.jpg" según su id',
    p.json.map(x => x.imagen).join() === esperadas.map(n => `/imagenes/${n}.jpg`).join(), p.json.map(x => x.imagen));

  // REQ-067: el servicio sirve cada imagen, con el tipo correcto y los mismos bytes que la app
  for (const producto of p.json) {
    const r = await fetch(BASE + producto.imagen);
    const bytes = Buffer.from(await r.arrayBuffer());
    const original = readFileSync(new URL(producto.imagen.split('/').pop(), IMAGENES));
    comprobar(`GET ${producto.imagen}: 200, image/jpeg y la misma foto que la app (${bytes.length} bytes)`,
      r.status === 200 && r.headers.get('content-type') === 'image/jpeg' && bytes.equals(original),
      { status: r.status, tipo: r.headers.get('content-type'), bytes: bytes.length, original: original.length });
  }
  const falta = await fetch(BASE + '/imagenes/no_existe.jpg');
  comprobar('GET /imagenes/no_existe.jpg: 404', falta.status === 404, falta.status);

  // La línea del pedido hereda la imagen del producto
  const r = await pedir('POST', '/pedidos/lineas', { clienteId: 1, productoId: 6, cantidad: 1, size: 'MEDIANA' });
  comprobar('El producto de la línea trae su imagen', r.status === 201 && r.json.lineas[0].producto.imagen === '/imagenes/bebida_agua.jpg', r.json);
}

async function paso6() {
  const SESION = 'Tu sesión no es válida. Vuelve a iniciar sesión.';
  const OTRO = 'No puedes acceder a los datos de otro cliente.';
  const es401 = (r) => r.status === 401 && r.json?.message === SESION;
  const es403 = (r) => r.status === 403 && r.json?.message === OTRO;
  const juan = { email: 'juan@gmail.com', password: '1234' };

  // REQ-069: login y registro devuelven { cliente, token }
  let r = await pedir('POST', '/clientes/login', juan, null);
  comprobar('Login: 200 con exactamente "cliente" y "token"', r.status === 200 && Object.keys(r.json).join() === 'cliente,token', r.json);
  comprobar('El cliente es Juan (id 1) y no trae password', r.json.cliente.id === 1 && !('password' in r.json.cliente), r.json.cliente);
  comprobar('El token es un texto no vacío', typeof r.json.token === 'string' && r.json.token.length > 0, r.json.token);
  const tokenJuan = r.json.token;
  r = await pedir('POST', '/clientes/login', juan, null);
  const otroTokenJuan = r.json.token;
  comprobar('Dos logins seguidos dan dos tokens distintos', otroTokenJuan !== tokenJuan, [tokenJuan, otroTokenJuan]);
  r = await pedir('POST', '/clientes', { dni: '00000000T', nombre: 'Ana', direccion: 'Calle 1', telefono: '600000000', email: 'ana@test.com', password: 'abcd' }, null);
  comprobar('Registro: 201 con "cliente" (id 2, sin password) y "token"',
    r.status === 201 && Object.keys(r.json).join() === 'cliente,token' && r.json.cliente.id === 2 && !('password' in r.json.cliente), r.json);
  const tokenAna = r.json.token;

  // REQ-070: rutas que exigen token y rutas que no
  comprobar('GET /pedidos/cliente/1 sin cabecera: 401 con el mensaje aprobado', es401(await pedir('GET', '/pedidos/cliente/1', undefined, null)), null);
  comprobar('GET /pedidos/cliente/1 con un token inventado: 401', es401(await pedir('GET', '/pedidos/cliente/1', undefined, 'inventado')), null);
  r = await fetch(BASE + '/pedidos/cliente/1', { headers: { Authorization: tokenJuan } });
  comprobar('Token sin la palabra "Bearer ": 401', r.status === 401, r.status);
  comprobar('GET /pedidos/cliente/1 con el token de Juan: 200', (await pedir('GET', '/pedidos/cliente/1', undefined, tokenJuan)).status === 200, null);
  comprobar('GET /clientes/1 sin cabecera: 401', es401(await pedir('GET', '/clientes/1', undefined, null)), null);
  comprobar('PUT /clientes/1 sin cabecera: 401', es401(await pedir('PUT', '/clientes/1', { nombre: 'X' }, null)), null);
  comprobar('POST /pedidos/lineas sin cabecera: 401',
    es401(await pedir('POST', '/pedidos/lineas', { clienteId: 1, productoId: 4, cantidad: 1, pasta: 'NORMAL' }, null)), null);
  comprobar('GET /productos sin cabecera: 200', (await pedir('GET', '/productos', undefined, null)).status === 200, null);
  comprobar('GET /imagenes/pizza_margarita.jpg sin cabecera: 200', (await fetch(BASE + '/imagenes/pizza_margarita.jpg')).status === 200, null);

  // REQ-071: con el token de Juan no se puede tocar nada de Ana (id 2)
  r = await pedir('POST', '/pedidos/lineas', { clienteId: 2, productoId: 4, cantidad: 1, pasta: 'NORMAL' }, tokenAna);
  const pedidoAna = r.json.id;
  const lineaAna = r.json.lineas[0].id;
  comprobar('Ana añade a su pedido con su token: 201', r.status === 201, r);
  comprobar('Juan: GET /clientes/2 → 403', es403(await pedir('GET', '/clientes/2', undefined, tokenJuan)), null);
  comprobar('Juan: PUT /clientes/2 → 403', es403(await pedir('PUT', '/clientes/2', { nombre: 'Hackeada' }, tokenJuan)), null);
  comprobar('Juan: GET /clientes/99 (no existe) → 403', es403(await pedir('GET', '/clientes/99', undefined, tokenJuan)), null);
  comprobar('Juan: POST /pedidos/lineas con clienteId 2 → 403',
    es403(await pedir('POST', '/pedidos/lineas', { clienteId: 2, productoId: 4, cantidad: 1, pasta: 'NORMAL' }, tokenJuan)), null);
  comprobar('Juan: GET /pedidos/cliente/2 → 403', es403(await pedir('GET', '/pedidos/cliente/2', undefined, tokenJuan)), null);
  comprobar(`Juan: GET /pedidos/${pedidoAna}/lineas (de Ana) → 403`, es403(await pedir('GET', `/pedidos/${pedidoAna}/lineas`, undefined, tokenJuan)), null);
  comprobar(`Juan: PUT /pedidos/lineas/${lineaAna} (de Ana) → 403`, es403(await pedir('PUT', `/pedidos/lineas/${lineaAna}`, { cantidad: 5 }, tokenJuan)), null);
  comprobar(`Juan: DELETE /pedidos/lineas/${lineaAna} (de Ana) → 403`, es403(await pedir('DELETE', `/pedidos/lineas/${lineaAna}`, undefined, tokenJuan)), null);
  r = await pedir('GET', `/pedidos/${pedidoAna}/lineas`, undefined, tokenAna);
  comprobar('La línea de Ana sigue igual (cantidad 1)', r.status === 200 && r.json.length === 1 && r.json[0].cantidad === 1, r.json);
  r = await pedir('GET', '/clientes/2', undefined, tokenAna);
  comprobar('El nombre de Ana sigue siendo "Ana"', r.status === 200 && r.json.nombre === 'Ana', r.json);
  r = await pedir('PUT', '/clientes/1', { nombre: 'Juan Pérez' }, tokenJuan);
  comprobar('Juan: PUT /clientes/1 → 200', r.status === 200 && r.json.nombre === 'Juan Pérez', r);

  // REQ-072: logout invalida solo ese token
  r = await pedir('POST', '/clientes/logout', undefined, tokenJuan);
  comprobar('Logout con el token de Juan: 204 sin cuerpo', r.status === 204 && r.texto === '', r);
  comprobar('Después del logout, ese token da 401', es401(await pedir('GET', '/pedidos/cliente/1', undefined, tokenJuan)), null);
  comprobar('Un segundo logout con el mismo token da 401', es401(await pedir('POST', '/clientes/logout', undefined, tokenJuan)), null);
  comprobar('El otro token de Juan (del segundo login) sigue valiendo',
    (await pedir('GET', '/pedidos/cliente/1', undefined, otroTokenJuan)).status === 200, null);
  comprobar('Logout sin cabecera: 401', es401(await pedir('POST', '/clientes/logout', undefined, null)), null);

  // REQ-073: ya no existe la lista de clientes
  r = await pedir('GET', '/clientes', undefined, otroTokenJuan);
  comprobar('GET /clientes → 404 (aunque se mande un token válido)', r.status === 404, r.status);
}

try {
  const grupos = { '1-2': pasos12, '3': paso3, '4': paso4, '5': paso5, '6': paso6 };
  await grupos[grupo]();
} finally {
  server.kill();
}
console.log(fallos === 0 ? '\nTodo correcto' : `\n${fallos} fallo(s)`);
