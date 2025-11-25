// src/api/api.js

const BASE_URL =
  (import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.replace(/\/+$/, '')) ||
  'http://localhost:8080';

let authToken = null;

// El AuthContext va a llamar a esto cuando el usuario haga login/logout
export function setAuthToken(token) {
  authToken = token || null;
}

// Helper genérico para llamar al backend
async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;

  const headers = {
    ...(options.headers || {}),
  };

  // Si mandas body como objeto, lo convertimos a JSON
  let body = options.body;
  if (body && typeof body === 'object' && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  // Adjuntar token si existe
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body,
  });

  // Si es 204 No Content, devolvemos null
  if (response.status === 204) return null;

  let data;
  const text = await response.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      (data && data.message) ||
      (typeof data === 'string' ? data : 'Error en la petición al backend');
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

/* ======================  AUTH  ====================== */

async function login(credentials) {
  // credentials: { email, password }
  return request('/api/auth/login', {
    method: 'POST',
    body: credentials,
  });
}

async function register(payload) {
  // payload: { nombre, apellido, email, password } (ajusta a tu form)
  return request('/api/auth/register', {
    method: 'POST',
    body: payload,
  });
}

async function me() {
  return request('/api/auth/me', {
    method: 'GET',
  });
}

/* ====================  USUARIOS  ==================== */

async function listUsuarios() {
  return request('/api/usuarios', { method: 'GET' });
}

async function createUsuario(usuario) {
  return request('/api/usuarios', { method: 'POST', body: usuario });
}

async function updateUsuario(id, usuario) {
  return request(`/api/usuarios/${id}`, { method: 'PUT', body: usuario });
}

async function deleteUsuario(id) {
  return request(`/api/usuarios/${id}`, { method: 'DELETE' });
}

/* ====================  PRODUCTOS  ==================== */

async function listProductosActivos() {
  return request('/api/productos', { method: 'GET' });
}

async function listProductosTodos() {
  return request('/api/productos/todos', { method: 'GET' });
}

async function createProducto(producto) {
  return request('/api/productos', { method: 'POST', body: producto });
}

async function updateProducto(id, producto) {
  return request(`/api/productos/${id}`, { method: 'PUT', body: producto });
}

async function eliminarProducto(id) {
  return request(`/api/productos/${id}/eliminar`, { method: 'PATCH' });
}

async function restaurarProducto(id) {
  return request(`/api/productos/${id}/restaurar`, { method: 'PATCH' });
}

/* ==================  INGREDIENTES  =================== */

async function listIngredientes() {
  return request('/api/ingredientes', { method: 'GET' });
}

async function actualizarStockIngrediente(id, nuevoStock) {
  return request(`/api/ingredientes/${id}/stock`, {
    method: 'PUT',
    body: { stock: nuevoStock },
  });
}

async function ordenarMasIngrediente(id, cantidad) {
  return request(`/api/ingredientes/${id}/ordenar`, {
    method: 'POST',
    body: { cantidad },
  });
}

/* =======================  VENTAS  ==================== */

async function registrarVenta(venta) {
  // venta: { productoId, cantidad, pago }
  return request('/api/ventas', { method: 'POST', body: venta });
}

async function listVentas() {
  return request('/api/ventas', { method: 'GET' });
}

async function resumenMensual() {
  return request('/api/ventas/resumen-mensual', { method: 'GET' });
}

/* =====================  EXPORTS  ===================== */

export const authApi = { login, register, me };

export const usuarioApi = {
  list: listUsuarios,
  create: createUsuario,
  update: updateUsuario,
  remove: deleteUsuario,
};

export const productoApi = {
  listActivos: listProductosActivos,
  listTodos: listProductosTodos,
  create: createProducto,
  update: updateProducto,
  eliminar: eliminarProducto,
  restaurar: restaurarProducto,
};

export const ingredienteApi = {
  list: listIngredientes,
  actualizarStock: actualizarStockIngrediente,
  ordenarMas: ordenarMasIngrediente,
};

export const ventaApi = {
  registrar: registrarVenta,
  list: listVentas,
  resumenMensual,
};
