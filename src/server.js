
const express = require('express');
// path viene con Node: construye rutas de carpetas que valen en Windows y en Linux.
const path = require('path');
// crypto viene con Node: genera los tokens de sesión aleatorios (REQ-069).
const crypto = require('crypto');
const app = express();
// Puerto: Render (u otro hosting) indica cuál usar en la variable de entorno PORT; en local no
// existe y se usa el 3000 de siempre.
const port = process.env.PORT ?? 3000;

app.use(express.json());

// Sirve las fotos de los productos (REQ-067): GET /imagenes/pizza_margarita.jpg devuelve el archivo
// public/imagenes/pizza_margarita.jpg. express.static viene con Express y pone solo el tipo del
// archivo (image/jpeg); si el archivo no existe, Express responde 404.
// __dirname es la carpeta de este archivo (src), así la ruta vale se arranque desde donde se arranque.
app.use('/imagenes', express.static(path.join(__dirname, '..', 'public', 'imagenes')));

// =====================================================
// PRODUCTOS
// =====================================================

// Catálogo adaptado a la app (REQ-066): los mismos 8 productos que MockProducts, con los mismos
// ids, precios, stock y alérgenos, y los mismos nombres de campo que ProductoDTO (REQ-064).
//
// Diferencias con el servicio original:
// - Un producto por plato y no uno por tamaño: pizzas y bebidas llevan el precio de cada tamaño
//   en preciosPorTamanyo y el cliente elige el tamaño al pedir. Por eso en ellas precio es null.
// - La masa (pizzas) y el tipo de pasta (pastas) no son ingredientes: son un campo que el cliente
//   puede cambiar al pedir. Aquí va el que trae el producto de serie.
// - Los ingredientes llevan sus alérgenos (null si no tienen) en lugar de esVegano.
// - imagen es la ruta de la foto en este servicio (REQ-066 y REQ-067); la app le pone delante la URL del servidor.
// - tipo va en mayúsculas, igual que el enum TipoProducto de la app.

// Cada ingrediente se escribe una vez y se reutiliza en varios productos, como en MockProducts.
const tomate = { id: 1, nombre: "Tomate", stock: 60, alergenos: null };
const mozzarella = { id: 2, nombre: "Mozzarella", stock: 50, alergenos: ["Lácteos"] };
const albahaca = { id: 3, nombre: "Albahaca", stock: 20, alergenos: null };
const salsaBarbacoa = { id: 4, nombre: "Salsa barbacoa", stock: 25, alergenos: null };
const carnePicada = { id: 5, nombre: "Carne picada", stock: 30, alergenos: null };
const bacon = { id: 6, nombre: "Bacon", stock: 30, alergenos: null };
const cebolla = { id: 7, nombre: "Cebolla", stock: 35, alergenos: null };
const gorgonzola = { id: 8, nombre: "Gorgonzola", stock: 15, alergenos: ["Lácteos"] };
const parmesano = { id: 9, nombre: "Parmesano", stock: 25, alergenos: ["Lácteos"] };
const quesoCabra = { id: 10, nombre: "Queso de cabra", stock: 15, alergenos: ["Lácteos"] };
const huevo = { id: 11, nombre: "Huevo", stock: 30, alergenos: ["Huevo"] };

// Cada producto lleva todos los campos de ProductoDTO en el mismo orden; los que no usa su tipo
// van a null, {} o [], así el JSON muestra la misma forma para los tres tipos.
const productos = [
  // Pizzas (ids 1-3): precio por tamaño, masa clásica de serie y sin tamaño elegido.
  {
    id: 1,
    nombre: "Margarita",
    precio: null,
    tipo: "PIZZA",
    imagen: "/imagenes/pizza_margarita.jpg",
    size: null,
    masa: "CLASICA",
    pasta: null,
    preciosPorTamanyo: { PEQUENYA: 7.00, MEDIANA: 9.00, GRANDE: 10.00 },
    ingredientes: [tomate, mozzarella, albahaca]
  },
  {
    id: 2,
    nombre: "Barbacoa",
    precio: null,
    tipo: "PIZZA",
    imagen: "/imagenes/pizza_barbacoa.jpg",
    size: null,
    masa: "CLASICA",
    pasta: null,
    preciosPorTamanyo: { PEQUENYA: 9.50, MEDIANA: 11.50, GRANDE: 12.50 },
    ingredientes: [salsaBarbacoa, mozzarella, carnePicada, bacon, cebolla]
  },
  {
    id: 3,
    nombre: "Cuatro quesos",
    precio: null,
    tipo: "PIZZA",
    imagen: "/imagenes/pizza_cuatro_quesos.jpg",
    size: null,
    masa: "CLASICA",
    pasta: null,
    preciosPorTamanyo: { PEQUENYA: 9.00, MEDIANA: 11.00, GRANDE: 12.00 },
    ingredientes: [tomate, mozzarella, gorgonzola, parmesano, quesoCabra]
  },

  // Pastas (ids 4-5): sin tamaño, con un precio único y pasta normal de serie.
  {
    id: 4,
    nombre: "Espaguetis a la carbonara",
    precio: 9.00,
    tipo: "PASTA",
    imagen: "/imagenes/pasta_carbonara.jpg",
    size: null,
    masa: null,
    pasta: "NORMAL",
    preciosPorTamanyo: {},
    ingredientes: [bacon, huevo, parmesano]
  },
  {
    id: 5,
    nombre: "Macarrones a la boloñesa",
    precio: 8.50,
    tipo: "PASTA",
    imagen: "/imagenes/pasta_bolonesa.jpg",
    size: null,
    masa: null,
    pasta: "NORMAL",
    preciosPorTamanyo: {},
    ingredientes: [carnePicada, tomate, cebolla, parmesano]
  },

  // Bebidas (ids 6-8): precio por tamaño y sin ingredientes.
  {
    id: 6,
    nombre: "Agua",
    precio: null,
    tipo: "BEBIDA",
    imagen: "/imagenes/bebida_agua.jpg",
    size: null,
    masa: null,
    pasta: null,
    preciosPorTamanyo: { PEQUENYA: 1.20, MEDIANA: 1.60, GRANDE: 1.80 },
    ingredientes: []
  },
  {
    id: 7,
    nombre: "Refresco de cola",
    precio: null,
    tipo: "BEBIDA",
    imagen: "/imagenes/bebida_cola.jpg",
    size: null,
    masa: null,
    pasta: null,
    preciosPorTamanyo: { PEQUENYA: 1.60, MEDIANA: 2.20, GRANDE: 2.50 },
    ingredientes: []
  },
  {
    id: 8,
    nombre: "Zumo de naranja",
    precio: null,
    tipo: "BEBIDA",
    imagen: "/imagenes/bebida_zumo_naranja.jpg",
    size: null,
    masa: null,
    pasta: null,
    preciosPorTamanyo: { PEQUENYA: 2.00, MEDIANA: 2.70, GRANDE: 3.00 },
    ingredientes: []
  }
];

// Obtener productos
app.get('/productos', (req, res) => {
  res.status(200).json(productos);
});


// =====================================================
// CLIENTES
// =====================================================

let clientes = [
  {
    id: 1,
    dni: "12345678Z",
    nombre: "Juan Pérez",
    direccion: "Calle Falsa 123",
    telefono: "555123456",
    email: "juan@gmail.com",
    password: "1234",
  }
];

// Contador de pedidos y líneas
let siguientePedidoId = 1;
let siguienteLineaId = 1;

// Funciones auxiliares

// Prepara un cliente para enviarlo en una respuesta: copia todos sus campos menos la contraseña,
// como dice la documentación del servicio (REQ-065). Lo usan el login, el registro, el PUT y el
// GET de un cliente, así que basta con cambiarlo aquí.
// "{ password, ...datos } = cliente" es desestructuración: saca password a una variable aparte y
// mete el resto de campos en un objeto nuevo (datos). El cliente guardado no se modifica.
const clientePublico = (cliente) => {
  const { password, ...datos } = cliente;
  return datos;
};

const buscarCliente = (id) => {
  return clientes.find(c => c.id === Number(id));
};

// -----------------------------------------------------
// SESIONES CON TOKEN (REQ-069 a REQ-072)
// -----------------------------------------------------

// Textos de error aprobados para las sesiones.
const MENSAJE_SESION = 'Tu sesión no es válida. Vuelve a iniciar sesión.';
const MENSAJE_OTRO_CLIENTE = 'No puedes acceder a los datos de otro cliente.';

// Sesiones abiertas: a cada token le corresponde el id de su cliente.
// Es un Map y no un objeto {} porque en un objeto un "token" como "constructor" encontraría algo
// heredado y pasaría por válido; el Map solo tiene lo que se le mete.
// Está en memoria, como clientes y pedidos: al reiniciar el servidor todos los tokens dejan de valer.
const sesiones = new Map();

// Abre una sesión para el cliente (REQ-069): crea un token aleatorio, lo guarda y devuelve lo que
// reciben el login y el registro. randomUUID (módulo crypto de Node) da un valor distinto cada vez
// e imposible de adivinar. Un login nuevo no cierra las sesiones anteriores del cliente.
const crearSesion = (cliente) => {
  const token = crypto.randomUUID();
  sesiones.set(token, cliente.id);
  return { cliente: clientePublico(cliente), token };
};

// Saca el token de la cabecera "Authorization: Bearer <token>"; null si no viene o viene de otra forma.
const leerToken = (req) => {
  const cabecera = req.get('Authorization') ?? '';
  return cabecera.startsWith('Bearer ') ? cabecera.slice('Bearer '.length) : null;
};

// Middleware (REQ-070): se pone delante de las rutas que exigen sesión. Si el token no es de una
// sesión abierta, responde 401 y la ruta no llega a ejecutarse; si vale, apunta en req el token y
// el id del cliente de la sesión y llama a next() para seguir con la ruta.
const exigirSesion = (req, res, next) => {
  const token = leerToken(req);

  if (!sesiones.has(token)) {
    return res.status(401).json({ message: MENSAJE_SESION });
  }

  req.token = token;
  req.clienteId = sesiones.get(token);
  next();
};

// Responde 403 cuando la petición es sobre otro cliente (REQ-071).
const responderOtroCliente = (res) => {
  return res.status(403).json({ message: MENSAJE_OTRO_CLIENTE });
};

// Middleware para las rutas con :clienteId (REQ-071): solo deja pasar si es el cliente de la sesión.
// Va después de exigirSesion, que es quien rellena req.clienteId.
const exigirMismoCliente = (req, res, next) => {
  if (Number(req.params.clienteId) !== req.clienteId) {
    return responderOtroCliente(res);
  }
  next();
};

// GET /clientes (la lista de todos los clientes) se ha quitado: enseñaba los datos de todos (REQ-073).

// Obtener cliente por ID (solo el de la sesión)
app.get('/clientes/:clienteId', exigirSesion, exigirMismoCliente, (req, res) => {
  const cliente = buscarCliente(req.params.clienteId);

  if (!cliente) {
    return res.status(404).json({
      message: 'Cliente no encontrado'
    });
  }

  res.status(200).json(clientePublico(cliente));
});

// Registrar cliente
app.post('/clientes', (req, res) => {
  const {
    dni,
    nombre,
    direccion,
    telefono,
    email,
    password
  } = req.body;

  if (!dni || !nombre || !direccion ||
      !telefono || !email || !password) {
    return res.status(400).json({
      message: 'Todos los campos son obligatorios'
    });
  }

  const emailExistente = clientes.find(
    c => c.email.toLowerCase() === email.toLowerCase()
  );

  if (emailExistente) {
    return res.status(400).json({
      message: 'El email ya está registrado'
    });
  }

  const dniExistente = clientes.find(
    c => c.dni.toUpperCase() === dni.toUpperCase()
  );

  if (dniExistente) {
    return res.status(400).json({
      message: 'El DNI ya está registrado'
    });
  }

  const nuevoCliente = {
    id: clientes.length > 0
      ? Math.max(...clientes.map(c => c.id)) + 1
      : 1,
    dni,
    nombre,
    direccion,
    telefono,
    email,
    password
  };

  clientes.push(nuevoCliente);

  // El registro también abre sesión: devuelve el cliente y su token (REQ-069)
  res.status(201).json(crearSesion(nuevoCliente));
});

// Login
app.post('/clientes/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: 'Email y contraseña son obligatorios'
    });
  }

  const cliente = clientes.find(
    c => c.email.toLowerCase() === email.toLowerCase()
  );

  if (!cliente || cliente.password !== password) {
    return res.status(401).json({
      message: 'Email o contraseña incorrectos'
    });
  }

  // Devuelve el cliente y un token de sesión nuevo (REQ-069)
  res.status(200).json(crearSesion(cliente));
});

// Cerrar sesión (REQ-072): borra el token, que deja de valer. 204 = hecho, sin cuerpo en la respuesta.
app.post('/clientes/logout', exigirSesion, (req, res) => {
  sesiones.delete(req.token);
  res.status(204).end();
});

// Editar cliente (solo el de la sesión)
app.put('/clientes/:clienteId', exigirSesion, exigirMismoCliente, (req, res) => {
  const cliente = buscarCliente(req.params.clienteId);

  if (!cliente) {
    return res.status(404).json({
      message: 'Cliente no encontrado'
    });
  }

  const {
    dni,
    nombre,
    direccion,
    telefono,
    email,
    password
  } = req.body;

  // Comprobar email duplicado
  if (email !== undefined) {
    const emailExistente = clientes.find(
      c => c.email.toLowerCase() === email.toLowerCase()
        && c.id !== cliente.id
    );

    if (emailExistente) {
      return res.status(400).json({
        message: 'El email ya está registrado por otro cliente'
      });
    }
  }

  // Comprobar DNI duplicado
  if (dni !== undefined) {
    const dniExistente = clientes.find(
      c => c.dni.toUpperCase() === dni.toUpperCase()
        && c.id !== cliente.id
    );

    if (dniExistente) {
      return res.status(400).json({
        message: 'El DNI ya está registrado por otro cliente'
      });
    }
  }

  // Actualizar solamente los campos enviados
  if (dni !== undefined) cliente.dni = dni;
  if (nombre !== undefined) cliente.nombre = nombre;
  if (direccion !== undefined) cliente.direccion = direccion;
  if (telefono !== undefined) cliente.telefono = telefono;
  if (email !== undefined) cliente.email = email;
  if (password !== undefined) cliente.password = password;

  res.status(200).json(clientePublico(cliente));
});


// =====================================================
// PEDIDOS Y LÍNEAS DE PEDIDO
// =====================================================

// Simulación de pedidos almacenados en memoria.
// productoId representa la relación con Producto.

// Todas las rutas de /pedidos exigen sesión (REQ-070): app.use pone exigirSesion delante de
// cualquier ruta que empiece por /pedidos, así no hay que repetirlo en cada una.
app.use('/pedidos', exigirSesion);

let pedidos = [];

// -----------------------------------------------------
// FUNCIONES AUXILIARES
// -----------------------------------------------------

// Buscar pedido por ID
const buscarPedido = (id) => {
  return pedidos.find(p => p.id === Number(id));
};

// Buscar producto por ID
const buscarProducto = (id) => {
  return productos.find(p => p.id === Number(id));
};

// Buscar línea y el pedido al que pertenece
const buscarLinea = (lineaId) => {
  for (const pedido of pedidos) {
    const linea = pedido.lineasPedidos.find(
      l => l.id === Number(lineaId)
    );

    if (linea) {
      return { pedido, linea };
    }
  }

  return null;
};

// Calcular subtotal de una línea con el precio que se guardó al añadirla (REQ-062)
const calcularSubtotalLinea = (linea) => {
  return linea.precioUnitario * linea.cantidad;
};

// Redondea a 2 decimales (céntimos). En JavaScript las cuentas con decimales arrastran error:
// 3 × 1.20 da 3.5999999999999996. Se pasa a céntimos, se redondea al entero y se vuelve a euros.
const redondear = (importe) => Math.round(importe * 100) / 100;

// Calcular total de un pedido, redondeado a céntimos
const calcularTotalPedido = (pedido) => {
  return redondear(pedido.lineasPedidos.reduce(
    (total, linea) => total + calcularSubtotalLinea(linea),
    0
  ));
};

// El producto del catálogo con lo que eligió el cliente en esa línea, igual que
// ProductDetailUiState.orderedProduct en la app: con el tamaño, la masa y la pasta elegidos,
// sin la tabla de precios y sin los ingredientes quitados.
// "...producto" copia todos sus campos y los que vienen detrás los sustituyen; el producto del
// catálogo no se modifica.
const productoPedido = (producto, linea) => ({
  ...producto,
  size: linea.size,
  masa: linea.masa,
  pasta: linea.pasta,
  preciosPorTamanyo: {},
  ingredientes: producto.ingredientes.filter(i => !linea.ingredientesQuitados.includes(i.id))
});

// Preparar respuesta de una línea con los campos de LineaPedidoDTO, en su orden (REQ-064).
// El subtotal no se envía: la app lo calcula (precio unitario × cantidad).
const lineaPublica = (linea) => {
  return {
    id: linea.id,
    cantidad: linea.cantidad,
    precioUnitario: linea.precioUnitario,
    producto: productoPedido(buscarProducto(linea.productoId), linea)
  };
};

// Preparar respuesta completa de un pedido con los campos de PedidoDTO, en su orden (REQ-064).
// Las unidades no se envían: la app las suma con las cantidades de las líneas.
const pedidoPublico = (pedido) => {
  return {
    id: pedido.id,
    fecha: pedido.fecha,
    precio: calcularTotalPedido(pedido),
    estadoPedido: pedido.estadoPedido,
    clienteId: pedido.clienteId,
    lineas: pedido.lineasPedidos.map(lineaPublica)
  };
};

// -----------------------------------------------------
// OBTENER O CREAR PEDIDO PENDIENTE
// -----------------------------------------------------

const obtenerOCrearPedidoPendiente = (cliente) => {

  // Buscar todos los pedidos pendientes del cliente
  const pedidosPendientes = pedidos.filter(
    p => p.clienteId === cliente.id &&
         p.estadoPedido === "PENDIENTE"
  );

  // No puede haber más de un pedido pendiente
  if (pedidosPendientes.length > 1) {
    return null;
  }

  // Si existe uno, reutilizarlo
  if (pedidosPendientes.length === 1) {
    return pedidosPendientes[0];
  }

  // Si no existe ninguno, crear un pedido nuevo
  const nuevoPedido = {
    id: siguientePedidoId++,
    clienteId: cliente.id,
    fecha: new Date().toISOString().slice(0, 10),
    estadoPedido: "PENDIENTE",
    lineasPedidos: []
  };

  pedidos.push(nuevoPedido);

  return nuevoPedido;
};

// -----------------------------------------------------
// LO QUE ELIGE EL CLIENTE AL AÑADIR (REQ-061 a REQ-063)
// -----------------------------------------------------

// Valores admitidos: los mismos que los enums Size, TipoMasa y TipoPasta de la app.
const TAMANYOS = ["PEQUENYA", "MEDIANA", "GRANDE"];
const MASAS = ["CLASICA", "FINA", "INTEGRAL", "SIN_GLUTEN"];
const PASTAS = ["NORMAL", "INTEGRAL", "SIN_GLUTEN"];

// Mensajes de error de cada campo: uno si falta y otro si sobra o trae un valor que no existe.
const MENSAJES_TAMANYO = { falta: "Falta el tamaño", noValido: "El tamaño no es válido para este producto" };
const MENSAJES_MASA = { falta: "Falta la masa", noValido: "La masa no es válida para este producto" };
const MENSAJES_PASTA = { falta: "Falta el tipo de pasta", noValido: "El tipo de pasta no es válido para este producto" };
const MENSAJE_INGREDIENTES = "Hay ingredientes que no son de este producto";

// Pizzas y bebidas se piden con tamaño; la pasta no (como TipoProducto.tieneTamanyo en la app).
const tieneTamanyo = (producto) => producto.tipo === "PIZZA" || producto.tipo === "BEBIDA";

// Lee del cuerpo lo que eligió el cliente. Lo que no llega se guarda como null (o como lista vacía
// en los ingredientes quitados), así una línea con "masa": null y otra sin masa se ven iguales.
// "??" devuelve el valor de la derecha solo si el de la izquierda es null o undefined.
const leerEleccion = (body) => ({
  size: body.size ?? null,
  masa: body.masa ?? null,
  pasta: body.pasta ?? null,
  ingredientesQuitados: body.ingredientesQuitados ?? []
});

// Comprueba un campo de opción única (tamaño, masa o tipo de pasta) contra el producto.
// usaCampo dice si este producto lleva ese campo; valores, los que se admiten.
// Devuelve "falta" si el producto lo necesita y no llega, "no válido" si llega en un producto
// que no lo usa o con un valor que no existe, y null si encaja.
const validarOpcion = (valor, usaCampo, valores, mensajes) => {
  if (usaCampo && valor === null) {
    return mensajes.falta;
  }
  if (valor !== null && (!usaCampo || !valores.includes(valor))) {
    return mensajes.noValido;
  }
  return null;
};

// Comprueba que los ingredientes quitados sean una lista con ids de ingredientes de este producto.
// Las bebidas no tienen ingredientes, así que en ellas cualquier id da error.
const validarQuitados = (ids, producto) => {
  if (!Array.isArray(ids)) {
    return MENSAJE_INGREDIENTES;
  }
  const idsDelProducto = producto.ingredientes.map(i => i.id);
  return ids.every(id => idsDelProducto.includes(id)) ? null : MENSAJE_INGREDIENTES;
};

// Comprueba todo lo elegido contra el producto (REQ-061) y devuelve el primer error, o null.
// Cada "??" pasa a la siguiente comprobación solo si la anterior ha dado null (sin error).
const validarEleccion = (producto, eleccion) =>
  validarOpcion(eleccion.size, tieneTamanyo(producto), TAMANYOS, MENSAJES_TAMANYO)
  ?? validarOpcion(eleccion.masa, producto.tipo === "PIZZA", MASAS, MENSAJES_MASA)
  ?? validarOpcion(eleccion.pasta, producto.tipo === "PASTA", PASTAS, MENSAJES_PASTA)
  ?? validarQuitados(eleccion.ingredientesQuitados, producto);

// Precio de una unidad (REQ-062): el del tamaño elegido en pizzas y bebidas, o el precio único
// en la pasta. Es la misma regla que ProductoDTO.precioPara en la app.
const calcularPrecioUnitario = (producto, size) =>
  tieneTamanyo(producto) ? producto.preciosPorTamanyo[size] : producto.precio;

// Ordena los ids y quita los repetidos: quitar [3, 1] es lo mismo que quitar [1, 3].
// Set guarda cada valor una sola vez; (a, b) => a - b ordena como números y no como texto.
const ordenarIds = (ids) => [...new Set(ids)].sort((a, b) => a - b);

// Dos líneas son la misma si coinciden el producto, el tamaño, la masa, la pasta y los
// ingredientes quitados (REQ-063). Las listas de ids se comparan como texto: "1,3" === "1,3".
const esMismaLinea = (linea, productoId, eleccion, quitados) =>
  linea.productoId === productoId &&
  linea.size === eleccion.size &&
  linea.masa === eleccion.masa &&
  linea.pasta === eleccion.pasta &&
  linea.ingredientesQuitados.join() === quitados.join();

// Añade lo pedido al pedido (REQ-063): si ya hay una línea igual, le suma la cantidad; si algo
// cambia, crea otra. La línea guarda el precio de una unidad en el momento de pedirla.
const anyadirLinea = (pedido, producto, cantidad, eleccion) => {
  const quitados = ordenarIds(eleccion.ingredientesQuitados);
  const lineaExistente = pedido.lineasPedidos.find(
    linea => esMismaLinea(linea, producto.id, eleccion, quitados)
  );

  if (lineaExistente) {
    lineaExistente.cantidad += cantidad;
    return;
  }

  pedido.lineasPedidos.push({
    id: siguienteLineaId++,
    productoId: producto.id,
    cantidad,
    size: eleccion.size,
    masa: eleccion.masa,
    pasta: eleccion.pasta,
    ingredientesQuitados: quitados,
    precioUnitario: calcularPrecioUnitario(producto, eleccion.size)
  });
};


// =====================================================
// AÑADIR LÍNEA DE PEDIDO
// POST /pedidos/lineas
// =====================================================

app.post('/pedidos/lineas', (req, res) => {

  const { clienteId, productoId, cantidad } = req.body;
  // Lo que eligió el cliente en el detalle: tamaño, masa o pasta e ingredientes quitados.
  const eleccion = leerEleccion(req.body);

  // Solo se puede añadir al pedido propio (REQ-071)
  if (Number(clienteId) !== req.clienteId) {
    return responderOtroCliente(res);
  }

  // Comprobar cliente
  const cliente = buscarCliente(clienteId);

  if (!cliente) {
    return res.status(404).json({
      message: 'Cliente no encontrado'
    });
  }

  // Comprobar producto
  const producto = buscarProducto(productoId);

  if (!producto) {
    return res.status(404).json({
      message: 'Producto no encontrado'
    });
  }

  // Comprobar cantidad
  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    return res.status(400).json({
      message: 'La cantidad debe ser un entero mayor que cero'
    });
  }

  // Comprobar que lo elegido encaja con el producto (REQ-061). Va antes de buscar el pedido
  // para que una petición errónea no deje creado un pedido vacío.
  const error = validarEleccion(producto, eleccion);

  if (error) {
    return res.status(400).json({
      message: error
    });
  }

  // Obtener o crear pedido pendiente
  const pedido = obtenerOCrearPedidoPendiente(cliente);

  // Comprobar que no existan varios pedidos pendientes
  if (!pedido) {
    return res.status(409).json({
      message: 'Hay más de un pedido pendiente para este cliente'
    });
  }

  // Sumar a una línea igual o crear otra (REQ-063)
  anyadirLinea(pedido, producto, cantidad, eleccion);

  res.status(201).json(pedidoPublico(pedido));
});


// =====================================================
// ACTUALIZAR LÍNEA DE PEDIDO
// PUT /pedidos/lineas/:lineaId
// =====================================================

app.put('/pedidos/lineas/:lineaId', (req, res) => {

  const { cantidad } = req.body;

  // Comprobar cantidad
  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    return res.status(400).json({
      message: 'La cantidad debe ser un entero mayor que cero'
    });
  }

  // Buscar línea y pedido al que pertenece
  const resultado = buscarLinea(req.params.lineaId);

  if (!resultado) {
    return res.status(404).json({
      message: 'Línea de pedido no encontrada'
    });
  }

  const { pedido, linea } = resultado;

  // Solo se pueden tocar las líneas de un pedido propio (REQ-071)
  if (pedido.clienteId !== req.clienteId) {
    return responderOtroCliente(res);
  }

  // Solo se pueden modificar pedidos pendientes
  if (pedido.estadoPedido !== "PENDIENTE") {
    return res.status(400).json({
      message: 'No se puede modificar un pedido que no está pendiente'
    });
  }

  // Sustituir cantidad
  linea.cantidad = cantidad;

  res.status(200).json(pedidoPublico(pedido));
});


// =====================================================
// ELIMINAR LÍNEA DE PEDIDO
// DELETE /pedidos/lineas/:lineaId
// =====================================================

app.delete('/pedidos/lineas/:lineaId', (req, res) => {

  const resultado = buscarLinea(req.params.lineaId);

  if (!resultado) {
    return res.status(404).json({
      message: 'Línea de pedido no encontrada'
    });
  }

  const { pedido, linea } = resultado;

  // Solo se pueden tocar las líneas de un pedido propio (REQ-071)
  if (pedido.clienteId !== req.clienteId) {
    return responderOtroCliente(res);
  }

  // Solo se pueden modificar pedidos pendientes
  if (pedido.estadoPedido !== "PENDIENTE") {
    return res.status(400).json({
      message: 'No se puede modificar un pedido que no está pendiente'
    });
  }

  // Eliminar la línea del pedido
  pedido.lineasPedidos = pedido.lineasPedidos.filter(
    l => l.id !== linea.id
  );

  res.status(200).json(pedidoPublico(pedido));
});


// =====================================================
// OBTENER LÍNEAS DE UN PEDIDO
// GET /pedidos/:pedidoId/lineas
// =====================================================

app.get('/pedidos/:pedidoId/lineas', (req, res) => {

  const pedido = buscarPedido(req.params.pedidoId);

  if (!pedido) {
    return res.status(404).json({
      message: 'Pedido no encontrado'
    });
  }

  // Solo se pueden ver las líneas de un pedido propio (REQ-071)
  if (pedido.clienteId !== req.clienteId) {
    return responderOtroCliente(res);
  }

  // Solo la lista de líneas, cada una como LineaPedidoDTO (REQ-064).
  res.status(200).json(pedido.lineasPedidos.map(lineaPublica));
});


// =====================================================
// OBTENER PEDIDOS DE UN CLIENTE
// GET /pedidos/cliente/:clienteId
// =====================================================

// Solo los pedidos del cliente de la sesión (REQ-071)
app.get('/pedidos/cliente/:clienteId', exigirMismoCliente, (req, res) => {

  const cliente = buscarCliente(req.params.clienteId);

  if (!cliente) {
    return res.status(404).json({
      message: 'Cliente no encontrado'
    });
  }

  const pedidosCliente = pedidos
    .filter(p => p.clienteId === cliente.id)
    .map(pedidoPublico);

  res.status(200).json(pedidosCliente);
});


// =====================================================
// INICIAR SERVIDOR
// =====================================================

app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto: ${port}`);
});
