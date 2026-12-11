// Pruebas del servicio desplegado, solo con peticiones que no inician sesión ni crean datos.
// Uso, desde la carpeta del fork: node pruebas/probar-remoto.mjs https://apirest-pizzeria-fran.onrender.com
import { readFileSync } from 'node:fs';

if (!process.argv[2]) {
  console.log('Uso: node pruebas/probar-remoto.mjs <URL del servicio>');
  process.exit(1);
}
const BASE = process.argv[2].replace(/\/$/, '');
// Las fotos del repositorio (copiadas tal cual de res/drawable-nodpi de la app).
const IMAGENES = new URL('../public/imagenes/', import.meta.url);
const SESION = 'Tu sesión no es válida. Vuelve a iniciar sesión.';

let fallos = 0;
function comprobar(nombre, ok, detalle) {
  console.log((ok ? 'OK    ' : 'FALLO ') + nombre + (ok ? '' : '\n      -> ' + JSON.stringify(detalle)));
  if (!ok) fallos++;
}

async function pedir(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const texto = await r.text();
  let json = null;
  try { json = JSON.parse(texto); } catch (e) { json = null; }
  return { status: r.status, json, tipo: r.headers.get('content-type') };
}

// Despertar el servicio (el plan gratuito se duerme) y medir cuánto tarda
const inicio = Date.now();
const p = await pedir('GET', '/productos');
console.log(`Primera respuesta en ${((Date.now() - inicio) / 1000).toFixed(1)} s\n`);

// REQ-066 y REQ-064: catálogo
const campos = 'id,nombre,precio,tipo,imagen,size,masa,pasta,preciosPorTamanyo,ingredientes';
comprobar('GET /productos: 200 y 8 productos con ids 1-8', p.status === 200 && p.json.map(x => x.id).join() === '1,2,3,4,5,6,7,8', p.status);
comprobar('Cada producto trae los campos de ProductoDTO en orden, con imagen', p.json.every(x => Object.keys(x).join() === campos), null);
comprobar('Cada ingrediente trae id, nombre, stock y alergenos',
  p.json.flatMap(x => x.ingredientes).every(i => Object.keys(i).join() === 'id,nombre,stock,alergenos'), null);
const [marg] = p.json;
const carb = p.json[3];
comprobar('Margarita: PEQUENYA 7 / MEDIANA 9 / GRANDE 10, CLASICA, 3 ingredientes, /imagenes/pizza_margarita.jpg',
  JSON.stringify(marg.preciosPorTamanyo) === '{"PEQUENYA":7,"MEDIANA":9,"GRANDE":10}' && marg.masa === 'CLASICA' &&
  marg.ingredientes.length === 3 && marg.imagen === '/imagenes/pizza_margarita.jpg', marg);
comprobar('Carbonara: precio 9, pasta NORMAL', carb.precio === 9 && carb.pasta === 'NORMAL', carb);

// REQ-067: imágenes, iguales byte a byte que las de la app
for (const producto of p.json) {
  const r = await fetch(BASE + producto.imagen);
  const bytes = Buffer.from(await r.arrayBuffer());
  const original = readFileSync(new URL(producto.imagen.split('/').pop(), IMAGENES));
  comprobar(`GET ${producto.imagen}: 200, image/jpeg y la misma foto que la app`,
    r.status === 200 && r.headers.get('content-type') === 'image/jpeg' && bytes.equals(original),
    { status: r.status, tipo: r.headers.get('content-type'), bytes: bytes.length, original: original.length });
}
comprobar('GET /imagenes/no_existe.jpg: 404', (await fetch(BASE + '/imagenes/no_existe.jpg')).status === 404, null);

// REQ-073: la lista de clientes ya no existe
comprobar('GET /clientes: 404', (await pedir('GET', '/clientes')).status === 404, null);

// REQ-070: sin token (o con uno inventado) las rutas protegidas responden 401 y no hacen nada
const protegidas = [
  ['GET', '/clientes/1'], ['PUT', '/clientes/1', { nombre: 'X' }], ['POST', '/clientes/logout'],
  ['GET', '/pedidos/cliente/1'], ['GET', '/pedidos/1/lineas'],
  ['POST', '/pedidos/lineas', { clienteId: 1, productoId: 4, cantidad: 1, pasta: 'NORMAL' }],
  ['PUT', '/pedidos/lineas/1', { cantidad: 2 }], ['DELETE', '/pedidos/lineas/1'],
];
for (const [method, path, body] of protegidas) {
  const r = await pedir(method, path, body);
  comprobar(`${method} ${path} sin token: 401 con el mensaje aprobado`, r.status === 401 && r.json?.message === SESION, r);
}
const inventado = await pedir('GET', '/pedidos/cliente/1', undefined, 'token-inventado');
comprobar('GET /pedidos/cliente/1 con un token inventado: 401', inventado.status === 401 && inventado.json?.message === SESION, inventado);

console.log(fallos === 0 ? '\nTodo correcto' : `\n${fallos} fallo(s)`);
