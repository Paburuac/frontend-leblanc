// src/pages/Login.jsx
import { useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Alert,
  Card,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("admin@leblanc.cl"); // para pruebas rápidas
  const [password, setPassword] = useState("Futaba123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 👇 login del AuthContext espera { email, password }
      const usuario = await login({ email, password });

      // Redirección según rol
      if (usuario.rol === "administrador") {
        navigate("/admin");
      } else if (usuario.rol === "empleado") {
        navigate("/empleado");
      } else if (usuario.rol === "cliente") {
        navigate("/cliente"); // aquí entra el cliente para usar el carrito
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error(err);
      setError("Credenciales inválidas o error al iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={6} lg={4}>
          <Card>
            <Card.Body>
              <Card.Title className="mb-4 text-center">
                Iniciar sesión
              </Card.Title>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Correo electrónico</Form.Label>
                  <Form.Control
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Contraseña</Form.Label>
                  <Form.Control
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? "Ingresando..." : "Ingresar"}
                </Button>
              </Form>

              <div
                className="mt-3 text-muted"
                style={{ fontSize: "0.85rem" }}
              >
                <p className="mb-1">Para pruebas rápidas:</p>
                <ul className="mb-0">
                  <li>
                    Admin: <code>admin@leblanc.cl / Futaba123</code>
                  </li>
                  <li>
                    Empleado: <code>empleado@leblanc.cl / joker123</code>
                  </li>
                </ul>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
