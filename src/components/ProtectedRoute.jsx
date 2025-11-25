// src/components/ProtectedRoute.jsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";


/**
 * Uso:
 * <ProtectedRoute allowedRoles={['administrador']}>
 *    <VistaAdmin />
 * </ProtectedRoute>
 *
 * O en rutas anidadas con <Outlet />
 */
function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  // Mientras AuthContext está cargando sesión
  if (loading) {
    return <div>Cargando sesión...</div>;
  }

  // Si no hay usuario logueado → mandar a login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Si no se pasan roles permitidos, solo requiere estar logueado
  if (!allowedRoles || allowedRoles.length === 0) {
    return <Outlet />;
  }

  // Revisar si el rol del usuario está dentro de los permitidos
  const tienePermiso = allowedRoles.includes(user.rol);

  if (!tienePermiso) {
    // Sin permiso: podrías mandarlo a "/" o a "/403"
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
