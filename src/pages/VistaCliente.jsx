// src/pages/VistaCliente.jsx
import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Badge } from "react-bootstrap";
import { useAuth } from "../auth/AuthContext";
import { productoApi } from "../api/api";

export default function VistaCliente({ onAddToCart }) {
  const { user } = useAuth();

  const [productos, setProductos] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // cargar productos activos
  useEffect(() => {
    fetchProductos();
  }, []);

  const fetchProductos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productoApi.listActivos();

      // 🔥 NORMALIZACIÓN — si tu backend aún trae estos nombres, se adaptan aquí.
      const normalizados = data.map((p) => ({
        id: p.idProducto ?? p.id,
        nombre: p.nombreProducto ?? p.nombre,
        descripcion:
          (p.descripcionProducto ?? p.descripcion) === "Seba Trabaja"
            ? ""
            : p.descripcionProducto ?? p.descripcion,
        precio: p.precioUnitario ?? p.precio,
        stock: p.cantidadStock ?? p.stock,
        imagen: p.urlImagen ?? p.imagen,
      }));

      setProductos(normalizados);
    } catch (err) {
      console.error(err);
      setError("Error cargando productos");
    } finally {
      setLoading(false);
    }
  };

  const handleAgregarCarrito = (producto) => {
    if (onAddToCart) {
      const item = {
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
        categoria: "Menú",
      };
      onAddToCart(item, 1);
    } else {
      alert(`(DEMO) Agregado al carrito: ${producto.nombre}`);
    }
  };

  if (!user || user.rol !== "cliente") {
    return (
      <Container className="mt-4">
        <h3>Acceso restringido</h3>
        <p>Esta vista está disponible solo para clientes.</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <h2>Bienvenido, {user.nombre} 👋</h2>
          <p>
            Rol actual: <Badge bg="info">{user.rol}</Badge>
          </p>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col>
          <h4>Productos disponibles</h4>
        </Col>
      </Row>

      {loading && <p>Cargando productos...</p>}
      {error && <p className="text-danger">{error}</p>}

      <Row>
        {productos.map((p) => (
          <Col md={4} lg={3} key={p.id} className="mb-3">
            <Card>
              {p.imagen && (
                <Card.Img
                  variant="top"
                  src={p.imagen}
                  style={{ height: "200px", objectFit: "cover" }}
                />
              )}
              <Card.Body>
                <Card.Title>{p.nombre}</Card.Title>
                <Card.Text>{p.descripcion}</Card.Text>
                <Card.Text>
                  <strong>${p.precio}</strong>
                </Card.Text>
                <Button
                  variant="primary"
                  onClick={() => handleAgregarCarrito(p)}
                >
                  Agregar al carrito
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {productos.length === 0 && !loading && (
        <p>No hay productos disponibles por ahora.</p>
      )}
    </Container>
  );
}
