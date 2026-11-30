
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute() {
    const token = sessionStorage.getItem("token");

    // Sem token, volta para o login
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Com token, permite acessar a página
    return <Outlet />;
}

export default ProtectedRoute;
