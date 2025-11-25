// frontend/src/App.jsx
import { useState } from "react";
import { Routes, Route } from "react-router-dom";

import AppNavbar from "./components/AppNavbar";

// páginas
import Home from "./pages/Home";
import Productos from "./pages/Productos";
import Contacto from "./pages/Contacto";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VistaAdmin from "./pages/VistaAdmin";
import VistaStaff from "./pages/VistaStaff";
import VistaCliente from "./pages/VistaCliente";
import Carrito from "./pages/Carrito";

// auth
import ProtectedRoute from "./auth/ProtectedRoute";

export default function App() {
  // 🛒 --- CARRITO GLOBAL ---
  const [carrito, setCarrito] = useState([]);

  /** Agregar producto */
  const addToCart = (producto, cantidad = 1) => {
    setCarrito(prev => {
      const encontrado = prev.find(item => item.id === producto.id);
      if (encontrado) {
        return prev.map(item =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        );
      }
      return [...prev, { ...producto, cantidad }];
    });
  };

  /** Quitar producto */
  const removeFromCart = (id) => {
    setCarrito(prev => prev.filter(item => item.id !== id));
  };

  /** Restar cantidad */
  const decreaseQuantity = (id) => {
    setCarrito(prev =>
      prev.map(item =>
        item.id === id && item.cantidad > 1
          ? { ...item, cantidad: item.cantidad - 1 }
          : item
      )
    );
  };

  /** Vaciar carrito */
  const clearCart = () => setCarrito([]);

  return (
    <div className="page-container">
      <AppNavbar />

      <main className="content-wrapper">
        <Routes>
          {/* Público */}
          <Route path="/" element={<Home />} />
          <Route
            path="/productos"
            element={<Productos onAddToCart={addToCart} />}
          />
          <Route path="/contactanos" element={<Contacto />} />

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Panel administrador */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["administrador"]}>
                <VistaAdmin />
              </ProtectedRoute>
            }
          />

          {/* Panel empleado */}
          <Route
            path="/empleado"
            element={
              <ProtectedRoute roles={["empleado", "administrador"]}>
                <VistaStaff />
              </ProtectedRoute>
            }
          />

          {/* Vista cliente */}
          <Route
            path="/cliente"
            element={
              <ProtectedRoute roles={["cliente", "empleado", "administrador"]}>
                <VistaCliente onAddToCart={addToCart} />
              </ProtectedRoute>
            }
          />

          {/* 🛒 CARRITO */}
          <Route
            path="/carrito"
            element={
              <ProtectedRoute roles={["cliente"]}>
                <Carrito
                  items={carrito}
                  onRemove={removeFromCart}
                  onDecreaseQuantity={decreaseQuantity}
                  onAdd={addToCart}
                  onClear={clearCart}
                />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
