import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/sign-in" replace />;

  // Supports both wrapped children and nested routes via Outlet.
  return children ? children : <Outlet />;
}

export default ProtectedRoute;
