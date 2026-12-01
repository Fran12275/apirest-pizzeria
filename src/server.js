
const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());

// =====================================================
// PRODUCTOS
// =====================================================

const productos = [
  {
    id: 1,
    tipo: "pizza",
    nombre: "Pizza Pepperoni",
    precio: 9.0,
    size: "GRANDE",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 2, nombre: "Pepperoni", stock: 0, esVegano: false },
      { id: 3, nombre: "Salsa de tomate", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 2,
    tipo: "pizza",
    nombre: "Pizza de Champiñones",
    precio: 8.5,
    size: "MEDIANA",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 5, nombre: "Champiñones", stock: 0, esVegano: false },
      { id: 3, nombre: "Salsa de tomate", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 3,
    tipo: "pizza",
    nombre: "Pizza Boloñesa",
    precio: 10.0,
    size: "PEQUENYA",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 6, nombre: "Salsa boloñesa", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 4,
    tipo: "bebida",
    nombre: "Cola",
    precio: 2.0,
    size: "MEDIANA",
    ingredientes: []
  },
  {
    id: 5,
    tipo: "bebida",
    nombre: "Naranja",
    precio: 2.0,
    size: "GRANDE",
    ingredientes: []
  },
  {
    id: 6,
    tipo: "bebida",
    nombre: "Agua",
    precio: 1.5,
    size: "PEQUENYA",
    ingredientes: []
  },
  {
    id: 7,
    tipo: "pasta",
    nombre: "Pasta Boloñesa",
    precio: 7.5,
    size: null,
    ingredientes: [
      { id: 6, nombre: "Salsa boloñesa", stock: 0, esVegano: false },
      { id: 7, nombre: "Masa de pasta", stock: 0, esVegano: false }
    ]
  },
  {
    id: 8,
    tipo: "pasta",
    nombre: "Pasta con Queso",
    precio: 6.5,
    size: null,
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 7, nombre: "Masa de pasta", stock: 0, esVegano: false }
    ]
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
    dni: "12345678A",
    nombre: "Juan Pérez",
    direccion: "Calle Falsa 123",
    telefono: "555123456",
    email: "juan@gmail.com",
    password: "1234",
    pedidos: []
  }
];

// Funciones auxiliares

const clientePublico = (cliente) => {
  const { password, ...datos } = cliente;
  return datos;
};

const buscarCliente = (id) => {
  return clientes.find(c => c.id === Number(id));
};

// Obtener todos los clientes
app.get('/clientes', (req, res) => {
  res.status(200).json(clientes.map(clientePublico));
});

// Obtener cliente por ID
app.get('/clientes/:clienteId', (req, res) => {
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
    password,
    pedidos: []
  };

  clientes.push(nuevoCliente);

  res.status(201).json(clientePublico(nuevoCliente));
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

  res.status(200).json(clientePublico(cliente));
});

// Editar cliente
app.put('/clientes/:clienteId', (req, res) => {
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

// Simulación de pedidos almacenados en memoria
let pedidos = [
  {
    id: 1,
    clienteId: 1,
    estado: "PENDIENTE",
    fechaCreacion: new Date().toISOString(),
    fechaFinalizacion: null,
    lineas: [
      {
        id: 1,
        productoId: 1,
        cantidad: 2,
        precioUnitario: 9.0
      },
      {
        id: 2,
        productoId: 4,
        cantidad: 1,
        precioUnitario: 2.0
      }
    ]
  }
];

// Contadores de identificadores
let siguientePedidoId = 2;
let siguienteLineaId = 3;

// Buscar pedido
const buscarPedido = (id) => {
  return pedidos.find(p => p.id === Number(id));
};

// Buscar línea de pedido
const buscarLinea = (lineaId) => {
  for (const pedido of pedidos) {
    const linea = pedido.lineas.find(
      l => l.id === Number(lineaId)
    );

    if (linea) {
      return { pedido, linea };
    }
  }

  return null;
};

// Calcular total de un pedido
const calcularTotalPedido = (pedido) => {
  return pedido.lineas.reduce(
    (total, linea) =>
      total + linea.precioUnitario * linea.cantidad,
    0
  );
};

// Preparar respuesta de una línea con los datos del producto
const lineaPublica = (linea) => {
  const producto = productos.find(
    p => p.id === linea.productoId
  );

  return {
    id: linea.id,
    productoId: linea.productoId,
    nombreProducto: producto ? producto.nombre : null,
    tipoProducto: producto ? producto.tipo : null,
    size: producto ? producto.size : null,
    cantidad: linea.cantidad,
    precioUnitario: linea.precioUnitario,
    subtotal: linea.precioUnitario * linea.cantidad
  };
};

// Preparar respuesta completa de un pedido
const pedidoPublico = (pedido) => {
  return {
    id: pedido.id,
    clienteId: pedido.clienteId,
    estado: pedido.estado,
    fechaCreacion: pedido.fechaCreacion,
    fechaFinalizacion: pedido.fechaFinalizacion,
    lineas: pedido.lineas.map(lineaPublica),
    totalUnidades: pedido.lineas.reduce(
      (total, linea) => total + linea.cantidad, 0
    ),
    precioTotal: calcularTotalPedido(pedido)
  };
};

// Buscar pedido pendiente de un cliente.
// Si no existe, crear uno nuevo.
const obtenerOCrearPedidoPendiente = (cliente) => {

  let pedido = pedidos.find(
    p => p.clienteId === cliente.id &&
         p.estado === "PENDIENTE"
  );

  if (!pedido) {
    pedido = {
      id: siguientePedidoId++,
      clienteId: cliente.id,
      estado: "PENDIENTE",
      fechaCreacion: new Date().toISOString(),
      fechaFinalizacion: null,
      lineas: []
    };

    pedidos.push(pedido);
    cliente.pedidos.push(pedido.id);
  }

  return pedido;
};


// -----------------------------------------------------
// AÑADIR LÍNEA DE PEDIDO
// POST /pedidos/lineas
// -----------------------------------------------------

app.post('/pedidos/lineas', (req, res) => {

  const { clienteId, productoId, cantidad } = req.body;

  // Comprobar cliente
  const cliente = buscarCliente(clienteId);

  if (!cliente) {
    return res.status(404).json({
      message: 'Cliente no encontrado'
    });
  }

  // Comprobar producto
  const producto = productos.find(
    p => p.id === Number(productoId)
  );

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

  // Obtener o crear pedido pendiente
  const pedido = obtenerOCrearPedidoPendiente(cliente);

  // Comprobar si el producto ya está en el pedido
  const lineaExistente = pedido.lineas.find(
    l => l.productoId === producto.id
  );

  if (lineaExistente) {
    // Si existe, incrementar cantidad
    lineaExistente.cantidad += cantidad;
  } else {
    // Si no existe, crear nueva línea
    pedido.lineas.push({
      id: siguienteLineaId++,
      productoId: producto.id,
      cantidad,
      precioUnitario: producto.precio
    });
  }

  res.status(201).json(pedidoPublico(pedido));
});


// -----------------------------------------------------
// ACTUALIZAR LÍNEA DE PEDIDO
// PUT /pedidos/lineas/:lineaId
// -----------------------------------------------------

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

  if (pedido.estado !== "PENDIENTE") {
    return res.status(400).json({
      message: 'No se puede modificar un pedido que no está pendiente'
    });
  }

  // Sustituir cantidad
  linea.cantidad = cantidad;

  res.status(200).json(pedidoPublico(pedido));
});


// -----------------------------------------------------
// ELIMINAR LÍNEA DE PEDIDO
// DELETE /pedidos/lineas/:lineaId
// -----------------------------------------------------

app.delete('/pedidos/lineas/:lineaId', (req, res) => {

  const resultado = buscarLinea(req.params.lineaId);

  if (!resultado) {
    return res.status(404).json({
      message: 'Línea de pedido no encontrada'
    });
  }

  const { pedido, linea } = resultado;

  if (pedido.estado !== "PENDIENTE") {
    return res.status(400).json({
      message: 'No se puede modificar un pedido que no está pendiente'
    });
  }

  pedido.lineas = pedido.lineas.filter(
    l => l.id !== linea.id
  );

  res.status(200).json(pedidoPublico(pedido));
});


// -----------------------------------------------------
// OBTENER LÍNEAS DE UN PEDIDO
// GET /pedidos/:pedidoId/lineas
// -----------------------------------------------------

app.get('/pedidos/:pedidoId/lineas', (req, res) => {

  const pedido = buscarPedido(req.params.pedidoId);

  if (!pedido) {
    return res.status(404).json({
      message: 'Pedido no encontrado'
    });
  }

  res.status(200).json({
    pedidoId: pedido.id,
    lineas: pedido.lineas.map(lineaPublica),
    totalUnidades: pedido.lineas.reduce(
      (total, linea) => total + linea.cantidad, 0
    ),
    precioTotal: calcularTotalPedido(pedido)
  });
});


// -----------------------------------------------------
// OBTENER PEDIDOS DE UN CLIENTE
// GET /pedidos/cliente/:clienteId
// -----------------------------------------------------

app.get('/pedidos/cliente/:clienteId', (req, res) => {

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


// -----------------------------------------------------
// FINALIZAR PEDIDO
// PUT /pedidos/finalizarPedido
// -----------------------------------------------------

app.put('/pedidos/finalizarPedido', (req, res) => {

  const { pedidoId } = req.body;

  const pedido = buscarPedido(pedidoId);

  if (!pedido) {
    return res.status(404).json({
      message: 'Pedido no encontrado'
    });
  }

  if (pedido.estado !== "PENDIENTE") {
    return res.status(400).json({
      message: 'El pedido no se encuentra pendiente'
    });
  }

  if (pedido.lineas.length === 0) {
    return res.status(400).json({
      message: 'No se puede finalizar un pedido vacío'
    });
  }

  pedido.estado = "FINALIZADO";
  pedido.fechaFinalizacion = new Date().toISOString();

  res.status(200).json(pedidoPublico(pedido));
});


// -----------------------------------------------------
// CANCELAR PEDIDO
// PUT /pedidos/cancelarPedido
// -----------------------------------------------------

app.put('/pedidos/cancelarPedido', (req, res) => {

  const { pedidoId } = req.body;

  const pedido = buscarPedido(pedidoId);

  if (!pedido) {
    return res.status(404).json({
      message: 'Pedido no encontrado'
    });
  }

  if (pedido.estado !== "PENDIENTE") {
    return res.status(400).json({
      message: 'Solo se pueden cancelar pedidos pendientes'
    });
  }

  pedido.estado = "CANCELADO";
  pedido.fechaFinalizacion = new Date().toISOString();

  res.status(200).json(pedidoPublico(pedido));
});


// =====================================================
// INICIAR SERVIDOR
// =====================================================

app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto: ${port}`);
});
