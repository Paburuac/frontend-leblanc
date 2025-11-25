import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function NavbarCafe() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.rol === "administrador";
  const isEmpleado = user?.rol === "empleado";
  const isCliente = user?.rol === "cliente";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-cafe-nav">
      <div className="container">
        <NavLink className="navbar-brand" to="/">
          Café Leblanc
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarCafe"
          aria-controls="navbarCafe"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navbarCafe">
          {/* IZQUIERDA */}
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">
                Inicio
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/productos">
                Productos
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/contactanos">
                Contáctanos
              </NavLink>
            </li>
          </ul>

          {/* DERECHA */}
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
            {!user && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/login">
                    Iniciar sesión
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink className="nav-link" to="/register">
                    Registrarse
                  </NavLink>
                </li>
              </>
            )}

            {user && (
              <>
                {isAdmin && (
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin">
                      Panel admin
                    </NavLink>
                  </li>
                )}

                {isEmpleado && (
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/empleado">
                      Panel empleado
                    </NavLink>
                  </li>
                )}

                {isCliente && (
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/carrito">
                      Carrito
                    </NavLink>
                  </li>
                )}

                <li className="nav-item">
                  <button
                    type="button"
                    className="btn btn-link nav-link"
                    onClick={handleLogout}
                  >
                    Cerrar sesión
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
