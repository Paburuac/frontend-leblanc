import { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Table,
  Button,
  Form,
  Badge,
  Card,
} from "react-bootstrap";
import { useAuth } from "../auth/AuthContext";
import { ingredienteApi, ventaApi, productoApi } from "../api/api.js";

export default function VistaStaff() {
  const { user } = useAuth();

  const [ingredientes, setIngredientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [resumen, setResumen] = useState(null);

  const [ventaForm, setVentaForm] = useState({
    productoId: "",
    cantidad: 1,
    pago: "efectivo",
  });

  const [stockEdits, setStockEdits] = useState({});
  const [ordenarMasValues, setOrdenarMasValues] = useState({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    fetchAll();
  }, [user]);

  const fetchAll = async () => {
    try {
      setLoading(true);
      setError(null);

      const [ings, res, vs, prods] = await Promise.all([
        ingredienteApi.list(),
        ventaApi.resumenMensual(),
        ventaApi.list(),
        productoApi.listTodos(), // ← CAMBIO IMPORTANTE
      ]);

      setIngredientes(ings);
      setResumen(res);
      setVentas(vs);
      setProductos(prods);
    } catch (err) {
      console.error(err);
      setError("Error cargando datos desde el backend");
    } finally {
      setLoading(false);
    }
  };

  const handleVentaChange = (e) => {
    const { name, value } = e.target;
    setVentaForm((prev) => ({
      ...prev,
      [name]: name === "cantidad" ? Number(value) : value,
    }));
  };

  const handleVentaSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!ventaForm.productoId || !ventaForm.cantidad) {
      setError("Debe seleccionar un producto y una cantidad.");
      return;
    }

    try {
      setLoading(true);

      await ventaApi.registrar({
        productoId: Number(ventaForm.productoId),
        cantidad: Number(ventaForm.cantidad),
        pago: ventaForm.pago,
      });

      await fetchAll();

      setVentaForm({
        productoId: "",
        cantidad: 1,
        pago: "efectivo",
      });
    } catch (err) {
      console.error(err);
      setError("Error al registrar la venta");
    } finally {
      setLoading(false);
    }
  };

  const handleStockEditChange = (id, value) => {
    setStockEdits((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleOrdenarMasChange = (id, value) => {
    setOrdenarMasValues((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleActualizarStock = async (ing) => {
    const value = stockEdits[ing.id];
    if (!value && value !== 0) {
      setError("Debe ingresar un nuevo stock.");
      return;
    }

    try {
      setLoading(true);
      await ingredienteApi.actualizarStock(ing.id, Number(value));
      await fetchAll();
      setStockEdits((prev) => ({ ...prev, [ing.id]: "" }));
    } catch {
      setError("Error al actualizar stock");
    } finally {
      setLoading(false);
    }
  };

  const handleOrdenarMas = async (ing) => {
    const value = ordenarMasValues[ing.id];
    if (!value || Number(value) <= 0) {
      setError("Debe ingresar cantidad válida.");
      return;
    }

    try {
      setLoading(true);
      await ingredienteApi.ordenarMas(ing.id, Number(value));
      await fetchAll();
      setOrdenarMasValues((prev) => ({ ...prev, [ing.id]: "" }));
    } catch {
      setError("Error al ordenar más stock");
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.rol !== "empleado") {
    return (
      <Container className="mt-4">
        <h3>Acceso restringido</h3>
        <p>Esta vista solo está disponible para empleados.</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="mb-3">
        <Col>
          <h2>Panel de Empleado</h2>
          <p>
            Bienvenido, {user.nombre} ({user.rol})
          </p>
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <div className="alert alert-danger">{error}</div>
          </Col>
        </Row>
      )}

      {/* Resumen */}
      <Row className="mb-4">
        <Col md={4}>
          <Card>
            <Card.Body>
              <Card.Title>Resumen últimos 30 días</Card.Title>
              {resumen ? (
                <>
                  <p>Ventas: <strong>{resumen.cantidadVentas}</strong></p>
                  <p>Unidades: <strong>{resumen.totalUnidades}</strong></p>
                  <p>Monto: <strong>${resumen.totalMonto}</strong></p>
                </>
              ) : (
                <p>No hay datos aún.</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Registrar venta */}
      <Row className="mb-4">
        <Col md={6}>
          <h4>Registrar venta</h4>
          <Form onSubmit={handleVentaSubmit}>
            <Form.Group className="mb-2">
              <Form.Label>Producto</Form.Label>
              <Form.Select
                name="productoId"
                value={ventaForm.productoId}
                onChange={handleVentaChange}
              >
                <option value="">Seleccione un producto</option>
                {productos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} - ${p.precio} (Stock: {p.stock})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Cantidad</Form.Label>
              <Form.Control
                type="number"
                name="cantidad"
                min="1"
                value={ventaForm.cantidad}
                onChange={handleVentaChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Método de pago</Form.Label>
              <Form.Select
                name="pago"
                value={ventaForm.pago}
                onChange={handleVentaChange}
              >
                <option value="efectivo">Efectivo</option>
                <option value="tarjeta">Tarjeta</option>
                <option value="transferencia">Transferencia</option>
              </Form.Select>
            </Form.Group>

            <Button type="submit" variant="primary">
              Registrar venta
            </Button>
          </Form>
        </Col>

        <Col md={6}>
          <h4>Ventas recientes</h4>
          <div style={{ maxHeight: "300px", overflowY: "auto" }}>
            <Table striped bordered hover size="sm">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Total</th>
                  <th>Pago</th>
                </tr>
              </thead>
              <tbody>
                {ventas.map((v) => (
                  <tr key={v.id}>
                    <td>{v.id}</td>
                    <td>{v.producto?.nombre}</td>
                    <td>{v.cantidad}</td>
                    <td>${v.total}</td>
                    <td><Badge bg="secondary">{v.pago}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Col>
      </Row>

      {/* Stock ingredientes */}
      <Row className="mb-4">
        <Col>
          <h4>Stock de ingredientes</h4>
          <Table striped bordered hover size="sm">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Stock</th>
                <th>Actualizar</th>
                <th>Ordenar</th>
              </tr>
            </thead>
            <tbody>
              {ingredientes.map((ing) => (
                <tr key={ing.id}>
                  <td>{ing.id}</td>
                  <td>{ing.nombre}</td>
                  <td>{ing.stock}</td>
                  <td>
                    <Form className="d-flex gap-2">
                      <Form.Control
                        type="number"
                        value={stockEdits[ing.id] ?? ""}
                        onChange={(e) =>
                          handleStockEditChange(ing.id, e.target.value)
                        }
                        placeholder="Nuevo stock"
                        style={{ maxWidth: "120px" }}
                      />
                      <Button
                        variant="warning"
                        size="sm"
                        onClick={() => handleActualizarStock(ing)}
                      >
                        Actualizar
                      </Button>
                    </Form>
                  </td>
                  <td>
                    <Form className="d-flex gap-2">
                      <Form.Control
                        type="number"
                        value={ordenarMasValues[ing.id] ?? ""}
                        onChange={(e) =>
                          handleOrdenarMasChange(ing.id, e.target.value)
                        }
                        placeholder="+ cantidad"
                        style={{ maxWidth: "120px" }}
                      />
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleOrdenarMas(ing)}
                      >
                        Ordenar
                      </Button>
                    </Form>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>
    </Container>
  );
}
