// src/pages/Productos.jsx
import { useEffect, useState } from "react";
import { productoApi } from "../api/api";
import { useAuth } from "../auth/AuthContext";

export default function Productos({ onAddToCart }) {
  const { user } = useAuth();
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const data = await productoApi.listActivos();
        setProductos(data);
      } catch (e) {
        console.error("Error cargando productos", e);
      }
    };
    fetchProductos();
  }, []);

  const handleAgregarCarrito = (producto) => {
    // Si viene la función desde App, usamos el carrito real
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
      // Fallback por si acaso
      alert(`(DEMO) Agregado al carrito: ${producto.nombre}`);
    }
  };

  const esAdmin = user?.rol === "administrador";
  const esEmpleado = user?.rol === "empleado";
  const esCliente = user?.rol === "cliente";

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">Nuestro menú</h1>

      <div className="row">
        {productos.map((p) => (
          <div className="col-md-4 mb-4" key={p.id}>
            <div className="card h-100">
              <img
                src={p.imagen}
                className="card-img-top"
                alt={p.nombre}
                style={{ height: "260px", objectFit: "cover" }}
              />

              <div className="card-body d-flex flex-column">
                <h5 className="card-title">{p.nombre}</h5>
                <p className="card-text">{p.descripcion}</p>

                <p>
                  <strong>${p.precio.toLocaleString()}</strong>
                </p>
                <p>Stock: {p.stock}</p>

                {/* BOTÓN PARA CLIENTE */}
                {esCliente && (
                  <button
                    className="btn btn-primary mt-auto"
                    onClick={() => handleAgregarCarrito(p)}
                  >
                    Agregar al carrito
                  </button>
                )}

                {/* INDICADOR PARA ADMIN o STAFF (sin botones de edición aquí) */}
                {(esAdmin || esEmpleado) && (
                  <span className="badge bg-secondary mt-auto">
                    Modo gestión (sin acciones aquí)
                  </span>
                )}

                {/* USUARIO NO LOGUEADO */}
                {!user && (
                  <button
                    className="btn btn-outline-primary mt-auto"
                    onClick={() =>
                      alert("Inicia sesión para agregar al carrito")
                    }
                  >
                    Iniciar sesión para comprar
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
