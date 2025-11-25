// src/pages/VistaAdmin.jsx
import { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Table,
  Button,
  Form,
  Badge,
  ButtonGroup,
} from "react-bootstrap";
import { usuarioApi, productoApi } from "../api/api";
import { useAuth } from "../auth/AuthContext";

export default function VistaAdmin() {
  const { user } = useAuth();

  // === USUARIOS ===
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioForm, setUsuarioForm] = useState({
    id: null,
    nombre: "",
    apellido: "",
    email: "",
    password: "",
    rol: "empleado",
  });
  const [editingUsuario, setEditingUsuario] = useState(false);

  // === PRODUCTOS ===
  const [productos, setProductos] = useState([]);
  const [productoForm, setProductoForm] = useState({
    id: null,
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
    imagen: "",
  });
  const [editingProducto, setEditingProducto] = useState(false);

  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("usuarios");
  const [error, setError] = useState(null);

  // Cargar datos iniciales
  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);

    // USUARIOS
    try {
      const u = await usuarioApi.list();
      setUsuarios(
        u.map((x) => ({
          id: x.id,
          nombre: x.nombre,
          apellido: x.apellido,
          email: x.email,
          rol: x.rol,
        }))
      );
    } catch (err) {
      console.error("Error cargando usuarios", err);
    }

    // PRODUCTOS
    try {
      const p = await productoApi.listTodos();
      setProductos(
        p.map((x) => ({
          id: x.id,
          nombre: x.nombre,
          descripcion: x.descripcion,
          precio: x.precio,
          stock: x.stock,
          imagen: x.imagen,
          activo: x.activo,
        }))
      );
    } catch (err) {
      console.error("Error cargando productos", err);
      setError("Error cargando datos desde el backend");
    } finally {
      setLoading(false);
    }
  };

  /* ================== MANEJO USUARIOS ================== */

  const handleUsuarioChange = (e) => {
    const { name, value } = e.target;
    setUsuarioForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUsuarioSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!usuarioForm.nombre || !usuarioForm.apellido || !usuarioForm.email) {
      setError("Nombre, Apellido y Email son obligatorios.");
      return;
    }

    try {
      setLoading(true);
      if (editingUsuario && usuarioForm.id) {
        const payload = {
          nombre: usuarioForm.nombre,
          apellido: usuarioForm.apellido,
          email: usuarioForm.email,
          rol: usuarioForm.rol,
        };
        await usuarioApi.update(usuarioForm.id, payload);
      } else {
        if (!usuarioForm.password) {
          setError("La contraseña es obligatoria para crear un usuario.");
          setLoading(false);
          return;
        }
        const payload = {
          nombre: usuarioForm.nombre,
          apellido: usuarioForm.apellido,
          email: usuarioForm.email,
          password: usuarioForm.password,
          rol: usuarioForm.rol,
        };
        await usuarioApi.create(payload);
      }

      await fetchAll();
      resetUsuarioForm();
    } catch (err) {
      console.error(err);
      setError(err.message || "Error al guardar el usuario");
    } finally {
      setLoading(false);
    }
  };

  const handleEditarUsuario = (u) => {
    setEditingUsuario(true);
    setUsuarioForm({
      id: u.id,
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      password: "",
      rol: u.rol,
    });
  };

  const handleEliminarUsuario = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este usuario?")) return;
    try {
      setLoading(true);
      await usuarioApi.remove(id);
      await fetchAll();
    } catch (err) {
      console.error(err);
      setError("Error al eliminar usuario");
    } finally {
      setLoading(false);
    }
  };

  const resetUsuarioForm = () => {
    setEditingUsuario(false);
    setUsuarioForm({
      id: null,
      nombre: "",
      apellido: "",
      email: "",
      password: "",
      rol: "empleado",
    });
  };

  /* ================== MANEJO PRODUCTOS ================== */

  const handleProductoChange = (e) => {
    const { name, value } = e.target;
    setProductoForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductoSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!productoForm.nombre || !productoForm.precio || !productoForm.stock) {
      setError("Nombre, Precio y Stock son obligatorios.");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        nombre: productoForm.nombre,
        descripcion: productoForm.descripcion,
        precio: parseFloat(productoForm.precio),
        stock: parseInt(productoForm.stock, 10),
        imagen: productoForm.imagen,
      };

      if (editingProducto && productoForm.id) {
        await productoApi.update(productoForm.id, payload);
      } else {
        await productoApi.create(payload);
      }

      await fetchAll();
      resetProductoForm();
    } catch (err) {
      console.error(err);
      setError("Error al guardar el producto");
    } finally {
      setLoading(false);
    }
  };

  const handleEditarProducto = (p) => {
    setEditingProducto(true);
    setProductoForm({
      id: p.id,
      nombre: p.nombre,
      descripcion: p.descripcion || "",
      precio: p.precio || "",
      stock: p.stock || "",
      imagen: p.imagen || "",
    });
  };

  const handleEliminarProducto = async (id) => {
    if (!window.confirm("¿Deseas dar de baja este producto?")) return;
    try {
      setLoading(true);
      await productoApi.eliminar(id);
      await fetchAll();
    } catch (err) {
      console.error(err);
      setError("Error al eliminar (baja lógica) del producto");
    } finally {
      setLoading(false);
    }
  };

  const handleRestaurarProducto = async (id) => {
    try {
      setLoading(true);
      await productoApi.restaurar(id);
      await fetchAll();
    } catch (err) {
      console.error(err);
      setError("Error al restaurar producto");
    } finally {
      setLoading(false);
    }
  };

  const resetProductoForm = () => {
    setEditingProducto(false);
    setProductoForm({
      id: null,
      nombre: "",
      descripcion: "",
      precio: "",
      stock: "",
      imagen: "",
    });
  };

  /* ================== RENDER ================== */

  if (!user || user.rol !== "administrador") {
    return (
      <Container className="mt-4">
        <h3>Acceso restringido</h3>
        <p>Esta vista solo está disponible para administradores.</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="mb-3">
        <Col>
          <h2>Panel de Administración</h2>
          <p>
            Bienvenido, {user.nombre} ({user.rol})
          </p>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col>
          <ButtonGroup>
            <Button
              variant={tab === "usuarios" ? "primary" : "outline-primary"}
              onClick={() => setTab("usuarios")}
            >
              Usuarios
            </Button>
            <Button
              variant={tab === "productos" ? "primary" : "outline-primary"}
              onClick={() => setTab("productos")}
            >
              Productos
            </Button>
          </ButtonGroup>
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <div className="alert alert-danger">{error}</div>
          </Col>
        </Row>
      )}

      {loading && (
        <Row className="mb-3">
          <Col>
            <div className="alert alert-info">Cargando...</div>
          </Col>
        </Row>
      )}

      {/* ---------------- TAB USUARIOS ---------------- */}
      {tab === "usuarios" && (
        <Row>
          <Col md={7}>
            <h4>Listado de usuarios</h4>
            <Table striped bordered hover size="sm">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Apellido</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.nombre}</td>
                    <td>{u.apellido}</td>
                    <td>{u.email}</td>
                    <td>
                      <Badge bg="secondary">{u.rol}</Badge>
                    </td>
                    <td>
                      <Button
                        variant="warning"
                        size="sm"
                        className="me-2"
                        onClick={() => handleEditarUsuario(u)}
                      >
                        Editar
                      </Button>
                      {u.email !== user.email && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleEliminarUsuario(u.id)}
                        >
                          Eliminar
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Col>

          <Col md={5}>
            <h4>{editingUsuario ? "Editar usuario" : "Crear usuario"}</h4>
            <Form onSubmit={handleUsuarioSubmit}>
              <Form.Group className="mb-2">
                <Form.Label>Nombre</Form.Label>
                <Form.Control
                  type="text"
                  name="nombre"
                  value={usuarioForm.nombre}
                  onChange={handleUsuarioChange}
                />
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Apellido</Form.Label>
                <Form.Control
                  type="text"
                  name="apellido"
                  value={usuarioForm.apellido}
                  onChange={handleUsuarioChange}
                />
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={usuarioForm.email}
                  onChange={handleUsuarioChange}
                />
              </Form.Group>

              {!editingUsuario && (
                <Form.Group className="mb-2">
                  <Form.Label>Contraseña</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={usuarioForm.password}
                    onChange={handleUsuarioChange}
                  />
                </Form.Group>
              )}

              <Form.Group className="mb-3">
                <Form.Label>Rol</Form.Label>
                <Form.Select
                  name="rol"
                  value={usuarioForm.rol}
                  onChange={handleUsuarioChange}
                >
                  <option value="administrador">Administrador</option>
                  <option value="empleado">Empleado</option>
                  <option value="cliente">Cliente</option>
                </Form.Select>
              </Form.Group>

              <div className="d-flex gap-2">
                <Button variant="primary" type="submit" disabled={loading}>
                  {editingUsuario ? "Actualizar" : "Crear"}
                </Button>
                {editingUsuario && (
                  <Button variant="secondary" onClick={resetUsuarioForm}>
                    Cancelar
                  </Button>
                )}
              </div>
            </Form>
          </Col>
        </Row>
      )}

      {/* ---------------- TAB PRODUCTOS ---------------- */}
      {tab === "productos" && (
        <Row>
          <Col md={7}>
            <h4>Listado de productos</h4>
            <Table striped bordered hover size="sm">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Activo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.nombre}</td>
                    <td>${p.precio}</td>
                    <td>{p.stock}</td>
                    <td>
                      {p.activo ? (
                        <Badge bg="success">Sí</Badge>
                      ) : (
                        <Badge bg="danger">No</Badge>
                      )}
                    </td>
                    <td>
                      <Button
                        variant="warning"
                        size="sm"
                        className="me-2"
                        onClick={() => handleEditarProducto(p)}
                      >
                        Editar
                      </Button>
                      {p.activo ? (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleEliminarProducto(p.id)}
                        >
                          Baja
                        </Button>
                      ) : (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleRestaurarProducto(p.id)}
                        >
                          Restaurar
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Col>

          <Col md={5}>
            <h4>{editingProducto ? "Editar producto" : "Crear producto"}</h4>
            <Form onSubmit={handleProductoSubmit}>
              <Form.Group className="mb-2">
                <Form.Label>Nombre</Form.Label>
                <Form.Control
                  type="text"
                  name="nombre"
                  value={productoForm.nombre}
                  onChange={handleProductoChange}
                />
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Descripción</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="descripcion"
                  value={productoForm.descripcion}  
                  onChange={handleProductoChange}
                />
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Precio</Form.Label>
                <Form.Control
                  type="number"
                  name="precio"
                  value={productoForm.precio}
                  onChange={handleProductoChange}
                />
              </Form.Group>

              <Form.Group className="mb-2">
                <Form.Label>Stock</Form.Label>
                <Form.Control
                  type="number"
                  name="stock"
                  value={productoForm.stock}
                  onChange={handleProductoChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>URL de imagen</Form.Label>
                <Form.Control
                  type="text"
                  name="imagen"
                  value={productoForm.imagen}
                  onChange={handleProductoChange}
                />
              </Form.Group>

              <div className="d-flex gap-2">
                <Button variant="primary" type="submit" disabled={loading}>
                  {editingProducto ? "Actualizar" : "Crear"}
                </Button>
                {editingProducto && (
                  <Button variant="secondary" onClick={resetProductoForm}>
                    Cancelar
                  </Button>
                )}
              </div>
            </Form>
          </Col>
        </Row>
      )}
    </Container>
  );
}
