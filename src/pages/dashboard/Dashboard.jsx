
import { useState, useEffect } from "react";

import {
    Users,
    UserRound,
    CalendarDays,
    Bell,
    ArrowUpRight,
    Plus
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";

import "./Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(
        sessionStorage.getItem("user") || "null"
    );

    const userName = user?.name || "Usuário";

    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [usersError, setUsersError] = useState("");

    // Buscar todos os usuários cadastrados
    useEffect(() => {
        async function fetchUsers() {
            try {
                const response = await api.get("/api/users");

                setUsers(response.data.users);

            } catch (error) {
                console.error("Erro ao buscar usuários:", error);

                setUsersError("Não foi possível carregar os usuários.");

            } finally {
                setLoadingUsers(false);
            }
        }

        fetchUsers();
    }, []);

    return (
        <div className="dashboard">

            {/* Título */}
            <div className="dashboard-heading">
                <div>
                    <h1>Olá, {userName}!</h1>

                    <p>
                        Bem-vindo ao painel de gestão da sua comunidade.
                    </p>
                </div>
            </div>

            {/* Indicadores */}
            <section className="dashboard-stats">

                <div className="stat-card">
                    <div className="stat-icon blue">
                        <Users size={22} />
                    </div>

                    <div className="stat-info">
                        <span>Total de células</span>
                        <h2>--</h2>
                        <p>Carregaremos esses dados depois</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">
                        <UserRound size={22} />
                    </div>

                    <div className="stat-info">
                        <span>Total de membros</span>
                        <h2>--</h2>
                        <p>Carregaremos esses dados depois</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon orange">
                        <CalendarDays size={22} />
                    </div>

                    <div className="stat-info">
                        <span>Reuniões</span>
                        <h2>--</h2>
                        <p>Em desenvolvimento</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon purple">
                        <Bell size={22} />
                    </div>

                    <div className="stat-info">
                        <span>Avisos</span>
                        <h2>--</h2>
                        <p>Em desenvolvimento</p>
                    </div>
                </div>

            </section>

            {/* Área inferior */}
            <section className="dashboard-bottom">

                <div className="dashboard-panel">

                    <div className="panel-heading">
                        <div>
                            <h3>Visão geral</h3>
                            <p>Resumo das atividades</p>
                        </div>

                        <ArrowUpRight size={20} />
                    </div>

                    <div className="empty-state">

                        <div className="empty-icon">
                            <Users size={30} />
                        </div>

                        <h4>Suas células aparecerão aqui</h4>

                        <p>
                            Em breve você poderá visualizar
                            as informações das células diretamente
                            pelo dashboard.
                        </p>

                    </div>

                </div>

                <div className="dashboard-panel quick-panel">

                    <div className="panel-heading">
                        <div>
                            <h3>Acesso rápido</h3>
                            <p>Atalhos do sistema</p>
                        </div>
                    </div>

                    <button
                        className="quick-action"
                        onClick={() => navigate("/cells")}
                    >
                        <div className="quick-icon">
                            <Plus size={19} />
                        </div>

                        <span>Gerenciar células</span>

                        <ArrowUpRight size={17} />
                    </button>

                    <div className="quick-action disabled">
                        <div className="quick-icon">
                            <Bell size={19} />
                        </div>

                        <span>Gerenciar avisos</span>
                    </div>

                </div>

            </section>

            {/* Usuários cadastrados */}
            <section className="dashboard-panel users-panel">

                <div className="panel-heading">
                    <div>
                        <h3>Usuários cadastrados</h3>
                        <p>
                            Pessoas registradas no sistema
                        </p>
                    </div>

                    <Users size={20} />
                </div>

                {loadingUsers ? (
                    <p className="users-message">
                        Carregando usuários...
                    </p>
                ) : usersError ? (
                    <p className="users-message error">
                        {usersError}
                    </p>
                ) : users.length === 0 ? (
                    <p className="users-message">
                        Nenhum usuário cadastrado.
                    </p>
                ) : (
                    <div className="users-list">

                        {users.map((item) => (
                            <div
                                className="user-item"
                                key={item._id}
                            >
                                <div className="user-avatar">
                                    <UserRound size={19} />
                                </div>

                                <span>{item.name}</span>
                            </div>
                        ))}

                    </div>
                )}

            </section>

        </div>
    );
}

export default Dashboard;


