import CellDetails from "./pages/cells/CellDetails";
import Register from "./pages/auth/Register";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Cells from "./pages/cells/Cells";
import Login from "./pages/auth/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import ComingSoon from "./pages/ComingSoon";

import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./components/MainLayout";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Páginas públicas */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Páginas protegidas */}
                <Route element={<ProtectedRoute />}>

                    <Route element={<MainLayout />}>

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route path="/cells" element={<Cells />} />

                        <Route
                            path="/cells/:cellId"
                            element={<CellDetails />}
                        />

                        <Route
                            path="/announcements"
                            element={<ComingSoon title="Avisos" />}
                        />

                        <Route
                            path="/profile"
                            element={<ComingSoon title="Meu perfil" />}
                        />

                    </Route>

                </Route>

                {/* Página inicial */}
                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                {/* Página não encontrada */}
                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
