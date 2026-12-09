
const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());

// =====================================================
// PRODUCTOS
// =====================================================

const productos = [
  // =========================
  // PIZZAS
  // =========================
  {
    id: 1,
    tipo: "pizza",
    nombre: "Pizza Pepperoni",
    precio: 7.5,
    size: "PEQUENYA",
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
    nombre: "Pizza Pepperoni",
    precio: 9,
    size: "MEDIANA",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 2, nombre: "Pepperoni", stock: 0, esVegano: false },
      { id: 3, nombre: "Salsa de tomate", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 3,
    tipo: "pizza",
    nombre: "Pizza Pepperoni",
    precio: 11,
    size: "GRANDE",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 2, nombre: "Pepperoni", stock: 0, esVegano: false },
      { id: 3, nombre: "Salsa de tomate", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 4,
    tipo: "pizza",
    nombre: "Pizza de Champiñones",
    precio: 7,
    size: "PEQUENYA",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 5, nombre: "Champiñones", stock: 0, esVegano: false },
      { id: 3, nombre: "Salsa de tomate", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 5,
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
    id: 6,
    tipo: "pizza",
    nombre: "Pizza de Champiñones",
    precio: 10.5,
    size: "GRANDE",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 5, nombre: "Champiñones", stock: 0, esVegano: false },
      { id: 3, nombre: "Salsa de tomate", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 7,
    tipo: "pizza",
    nombre: "Pizza Boloñesa",
    precio: 8.5,
    size: "PEQUENYA",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 6, nombre: "Salsa boloñesa", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 8,
    tipo: "pizza",
    nombre: "Pizza Boloñesa",
    precio: 10,
    size: "MEDIANA",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 6, nombre: "Salsa boloñesa", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 9,
    tipo: "pizza",
    nombre: "Pizza Boloñesa",
    precio: 12,
    size: "GRANDE",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 6, nombre: "Salsa boloñesa", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 10,
    tipo: "pizza",
    nombre: "Pizza Cuatro Quesos",
    precio: 10.5,
    size: "MEDIANA",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 8, nombre: "Queso parmesano", stock: 0, esVegano: false },
      { id: 9, nombre: "Queso azul", stock: 0, esVegano: false },
      { id: 10, nombre: "Queso de cabra", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },
  {
    id: 11,
    tipo: "pizza",
    nombre: "Pizza Barbacoa",
    precio: 10,
    size: "MEDIANA",
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 11, nombre: "Pollo", stock: 0, esVegano: false },
      { id: 12, nombre: "Salsa barbacoa", stock: 0, esVegano: false },
      { id: 13, nombre: "Cebolla", stock: 0, esVegano: false },
      { id: 4, nombre: "Masa de pizza", stock: 0, esVegano: false }
    ]
  },

  // =========================
  // BEBIDAS
  // =========================
  {
    id: 12,
    tipo: "bebida",
    nombre: "Cola",
    precio: 1.5,
    size: "PEQUENYA",
    ingredientes: []
  },
  {
    id: 13,
    tipo: "bebida",
    nombre: "Cola",
    precio: 2,
    size: "MEDIANA",
    ingredientes: []
  },
  {
    id: 14,
    tipo: "bebida",
    nombre: "Cola",
    precio: 2.7,
    size: "GRANDE",
    ingredientes: []
  },
  {
    id: 15,
    tipo: "bebida",
    nombre: "Naranja",
    precio: 1.5,
    size: "PEQUENYA",
    ingredientes: []
  },
  {
    id: 16,
    tipo: "bebida",
    nombre: "Naranja",
    precio: 2,
    size: "MEDIANA",
    ingredientes: []
  },
  {
    id: 17,
    tipo: "bebida",
    nombre: "Naranja",
    precio: 2.7,
    size: "GRANDE",
    ingredientes: []
  },
  {
    id: 18,
    tipo: "bebida",
    nombre: "Agua",
    precio: 1,
    size: "PEQUENYA",
    ingredientes: []
  },
  {
    id: 19,
    tipo: "bebida",
    nombre: "Agua",
    precio: 1.5,
    size: "MEDIANA",
    ingredientes: []
  },
  {
    id: 20,
    tipo: "bebida",
    nombre: "Agua",
    precio: 2.2,
    size: "GRANDE",
    ingredientes: []
  },
  {
    id: 21,
    tipo: "bebida",
    nombre: "Limón",
    precio: 1.5,
    size: "PEQUENYA",
    ingredientes: []
  },
  {
    id: 22,
    tipo: "bebida",
    nombre: "Limón",
    precio: 2,
    size: "MEDIANA",
    ingredientes: []
  },
  {
    id: 23,
    tipo: "bebida",
    nombre: "Limón",
    precio: 2.7,
    size: "GRANDE",
    ingredientes: []
  },
  {
    id: 24,
    tipo: "bebida",
    nombre: "Té frío",
    precio: 1.7,
    size: "PEQUENYA",
    ingredientes: []
  },
  {
    id: 25,
    tipo: "bebida",
    nombre: "Té frío",
    precio: 2.2,
    size: "MEDIANA",
    ingredientes: []
  },
  {
    id: 26,
    tipo: "bebida",
    nombre: "Té frío",
    precio: 2.9,
    size: "GRANDE",
    ingredientes: []
  },

  // =========================
  // PASTAS
  // =========================
  {
    id: 27,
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
    id: 28,
    tipo: "pasta",
    nombre: "Pasta con Queso",
    precio: 6.5,
    size: null,
    ingredientes: [
      { id: 1, nombre: "Queso mozzarella", stock: 0, esVegano: false },
      { id: 7, nombre: "Masa de pasta", stock: 0, esVegano: false }
    ]
  },
  {
    id: 29,
    tipo: "pasta",
    nombre: "Pasta Carbonara",
    precio: 8,
    size: null,
    ingredientes: [
      { id: 14, nombre: "Bacon", stock: 0, esVegano: false },
      { id: 15, nombre: "Nata", stock: 0, esVegano: false },
      { id: 8, nombre: "Queso parmesano", stock: 0, esVegano: false },
      { id: 7, nombre: "Masa de pasta", stock: 0, esVegano: false }
    ]
  },
  {
    id: 30,
    tipo: "pasta",
    nombre: "Pasta al Pesto",
    precio: 7.8,
    size: null,
    ingredientes: [
      { id: 16, nombre: "Salsa pesto", stock: 0, esVegano: false },
      { id: 8, nombre: "Queso parmesano", stock: 0, esVegano: false },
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
  }
];

// Contador de pedidos y líneas
let siguientePedidoId = 1;
let siguienteLineaId = 1;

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
    password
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

// Simulación de pedidos almacenados en memoria.
// productoId representa la relación con Producto.
// metodoPago permanece a null en esta práctica.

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

// Calcular subtotal de una línea
const calcularSubtotalLinea = (linea) => {
  const producto = buscarProducto(linea.productoId);

  if (!producto) {
    return 0;
  }

  return producto.precio * linea.cantidad;
};

// Calcular total de un pedido
const calcularTotalPedido = (pedido) => {
  return pedido.lineasPedidos.reduce(
    (total, linea) => total + calcularSubtotalLinea(linea),
    0
  );
};

// Preparar respuesta de una línea
const lineaPublica = (linea) => {
  const producto = buscarProducto(linea.productoId);

  return {
    id: linea.id,
    cantidad: linea.cantidad,
    producto: producto ? { ...producto } : null,
    precioUnitario: producto ? producto.precio : null,
    subtotal: calcularSubtotalLinea(linea)
  };
};

// Preparar respuesta completa de un pedido
const pedidoPublico = (pedido) => {
  return {
    id: pedido.id,
    clienteId: pedido.clienteId,
    fecha: pedido.fecha,
    estadoPedido: pedido.estadoPedido,
    metodoPago: pedido.metodoPago,
    lineasPedidos: pedido.lineasPedidos.map(lineaPublica),
    totalUnidades: pedido.lineasPedidos.reduce(
      (total, linea) => total + linea.cantidad,
      0
    ),
    precioTotal: calcularTotalPedido(pedido)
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
    metodoPago: null,
    lineasPedidos: []
  };

  pedidos.push(nuevoPedido);

  return nuevoPedido;
};


// =====================================================
// AÑADIR LÍNEA DE PEDIDO
// POST /pedidos/lineas
// =====================================================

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

  // Obtener o crear pedido pendiente
  const pedido = obtenerOCrearPedidoPendiente(cliente);

  // Comprobar que no existan varios pedidos pendientes
  if (!pedido) {
    return res.status(409).json({
      message: 'Hay más de un pedido pendiente para este cliente'
    });
  }

  // Buscar si el producto ya tiene una línea en el pedido
  const lineaExistente = pedido.lineasPedidos.find(
    linea => linea.productoId === producto.id
  );

  if (lineaExistente) {

    // Si existe, sumar la cantidad
    lineaExistente.cantidad += cantidad;

  } else {

    // Si no existe, crear una nueva línea
    pedido.lineasPedidos.push({
      id: siguienteLineaId++,
      productoId: producto.id,
      cantidad
    });
  }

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

  res.status(200).json({
    pedidoId: pedido.id,
    lineasPedidos: pedido.lineasPedidos.map(lineaPublica),
    totalUnidades: pedido.lineasPedidos.reduce(
      (total, linea) => total + linea.cantidad,
      0
    ),
    precioTotal: calcularTotalPedido(pedido)
  });
});


// =====================================================
// OBTENER PEDIDOS DE UN CLIENTE
// GET /pedidos/cliente/:clienteId
// =====================================================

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


// =====================================================
// INICIAR SERVIDOR
// =====================================================

app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto: ${port}`);
});
