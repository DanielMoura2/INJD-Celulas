
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    Users,
    Bell,
    UserRound,
    LogOut,
    Menu,
    X
} from "lucide-react";

import "./MainLayout.css";

function MainLayout() {
    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Recuperar usuário autenticado
    const user = JSON.parse(
        sessionStorage.getItem("user") || "null"
    );

    // Nome e nível de acesso
    const userName = user?.name || "Usuário";

    const roles = {
        master: "Master",
        admin: "Administrador",
        user: "Membro"
    };

    const userRole = roles[user?.role] || "Usuário";

    // Encerrar sessão
    function handleLogout() {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        navigate("/login", { replace: true });
    }

    // Fechar menu ao navegar
    function closeSidebar() {
        setSidebarOpen(false);
    }

    return (
        <div className="app-layout">

            {/* Fundo escuro no menu mobile */}
            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

                <div className="sidebar-brand">

                    <div className="brand-icon">
                        GC
                    </div>

                    <div className="brand-info">
                        <h2>Gestão de Células</h2>
                        <span>Painel administrativo</span>
                    </div>

                    <button
                        className="close-sidebar"
                        onClick={closeSidebar}
                    >
                        <X size={20} />
                    </button>

                </div>

                <div className="sidebar-section">

                    <span className="sidebar-label">
                        MENU PRINCIPAL
                    </span>

                    <nav className="sidebar-nav">

                        <NavLink
                            to="/dashboard"
                            className={({ isActive }) =>
                                isActive ? "nav-item active" : "nav-item"
                            }
                            onClick={closeSidebar}
                        >
                            <LayoutDashboard size={19} />
                            <span>Dashboard</span>
                        </NavLink>

                        <NavLink
                            to="/cells"
                            className={({ isActive }) =>
                                isActive ? "nav-item active" : "nav-item"
                            }
                            onClick={closeSidebar}
                        >
                            <Users size={19} />
                            <span>Células</span>
                        </NavLink>

                        <NavLink
                            to="/announcements"
                            className={({ isActive }) =>
                                isActive ? "nav-item active" : "nav-item"
                            }
                            onClick={closeSidebar}
                        >
                            <Bell size={19} />
                            <span>Avisos</span>
                        </NavLink>

                    </nav>

                </div>

                <div className="sidebar-bottom">

                    <NavLink
                        to="/profile"
                        className={({ isActive }) =>
                            isActive ? "nav-item active" : "nav-item"
                        }
                        onClick={closeSidebar}
                    >
                        <UserRound size={19} />
                        <span>Meu perfil</span>
                    </NavLink>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        <span>Sair da conta</span>
                    </button>

                </div>

            </aside>

            {/* Área principal */}
            <div className="main-content">

                <header className="topbar">

                    <button
                        className="menu-toggle"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <Menu size={23} />
                    </button>

                    <div className="topbar-title">
                        <h2>Gestão de Células</h2>
                    </div>

                    <div className="topbar-user">

                        <div className="user-avatar">
                            {user?.photo ? (
                                <img
                                    src={
                                        user.photo.startsWith("http")
                                            ? user.photo
                                            : `/avatars/${user.photo}.png`
                                    }
                                    alt={`Foto de perfil de ${userName}`}
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                        e.currentTarget.nextSibling.style.display = "block";
                                    }}
                                />
                            ) : null}

                            <UserRound
                                size={20}
                                style={{
                                    display: user?.photo ? "none" : "block"
                                }}
                            />
                        </div>

                        <div className="user-info">
                            <strong>{userName}</strong>
                            <span>{userRole}</span>
                        </div>

                    </div>

                </header>

                <main className="page-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default MainLayout;
