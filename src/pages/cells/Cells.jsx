
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import {
    Search,
    MapPin,
    Users,
    UserRound,
    Building2,
    RefreshCw,
    AlertCircle,
    Plus,
    X
} from "lucide-react";

import api from "../../services/api";
import "./Cells.css";

function Cells() {
    const navigate = useNavigate();

    const [cells, setCells] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const user = JSON.parse(
        sessionStorage.getItem("user") || "null"
    );

    const isMaster = user?.role === "master";

    // Estados do formulário
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [admins, setAdmins] = useState([]);
    const [loadingAdmins, setLoadingAdmins] = useState(false);

    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [description, setDescription] = useState("");
    const [adminId, setAdminId] = useState("");

    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState("");

    const [successMessage, setSuccessMessage] = useState("");

    const roles = {
        master: "Master",
        admin: "Administrador",
        user: "Membro"
    };

    // Carregar células
    async function loadCells() {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/cells");

            setCells(response.data.cells || []);

        } catch (error) {
            console.error("Erro ao carregar células:", error);

            setError(
                error.response?.data?.message ||
                "Não foi possível carregar as células."
            );

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCells();
    }, []);

    // Buscar administradores disponíveis
    async function loadAdmins() {
        try {
            setLoadingAdmins(true);
            setCreateError("");

            const response = await api.get(
                "/api/cells/available-admins"
            );

            const availableAdmins = response.data.admins || [];

            setAdmins(availableAdmins);

            // Selecionar automaticamente o primeiro administrador
            if (availableAdmins.length > 0) {
                setAdminId(availableAdmins[0]._id);
            } else {
                setAdminId("");
            }

        } catch (error) {
            console.error("Erro ao buscar administradores:", error);

            setCreateError(
                error.response?.data?.message ||
                "Não foi possível carregar os administradores."
            );

        } finally {
            setLoadingAdmins(false);
        }
    }

    // Abrir formulário
    async function openCreateModal() {
        setName("");
        setAddress("");
        setDescription("");
        setAdminId("");
        setCreateError("");

        setShowCreateModal(true);

        await loadAdmins();
    }

    // Fechar formulário
    function closeCreateModal() {
        if (creating) return;

        setShowCreateModal(false);
        setCreateError("");
    }

    // Criar célula
    async function handleCreateCell(event) {
        event.preventDefault();

        setCreateError("");
        setSuccessMessage("");

        if (!name.trim() || !address.trim() || !adminId) {
            setCreateError(
                "Preencha o nome, endereço e administrador."
            );
            return;
        }

        try {
            setCreating(true);

            await api.post("/api/cells", {
                name: name.trim(),
                address: address.trim(),
                description: description.trim(),
                adminId
            });

            setShowCreateModal(false);

            setName("");
            setAddress("");
            setDescription("");
            setAdminId("");

            setSuccessMessage("Célula criada com sucesso!");

            // Atualizar a listagem
            await loadCells();

            // Atualizar a lista de administradores
            await loadAdmins();

        } catch (error) {
            console.error("Erro ao criar célula:", error);

            setCreateError(
                error.response?.data?.message ||
                "Não foi possível criar a célula."
            );

        } finally {
            setCreating(false);
        }
    }

    // Filtrar células
    const filteredCells = cells.filter((cell) => {
        const searchText = search.toLowerCase();

        return (
            cell.name?.toLowerCase().includes(searchText) ||
            cell.address?.toLowerCase().includes(searchText) ||
            cell.adminId?.name?.toLowerCase().includes(searchText)
        );
    });

    return (
        <div className="cells-page">

            <div className="cells-heading">

                <div>
                    <h1>Células</h1>

                    <p>
                        Visualize e acompanhe as células da sua comunidade.
                    </p>
                </div>

                <div className="cells-heading-actions">

                    {isMaster && (
                        <button
                            className="create-cell-button"
                            onClick={openCreateModal}
                        >
                            <Plus size={18} />
                            Criar célula
                        </button>
                    )}

                    <button
                        className="refresh-button"
                        onClick={loadCells}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Atualizar
                    </button>

                </div>

            </div>

            {successMessage && (
                <div className="cells-success-message">
                    {successMessage}
                </div>
            )}

            <div className="cells-summary">

                <div className="summary-icon">
                    <Building2 size={23} />
                </div>

                <div>
                    <span>Total de células</span>
                    <strong>{cells.length}</strong>
                </div>

                <div className="summary-role">
                    Acesso: {roles[user?.role] || "Usuário"}
                </div>

            </div>

            <div className="cells-toolbar">

                <div className="cells-search">

                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Buscar por nome, endereço ou administrador..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                </div>

            </div>

            {loading ? (

                <div className="cells-feedback">
                    <RefreshCw size={25} className="loading-icon" />
                    <p>Carregando células...</p>
                </div>

            ) : error ? (

                <div className="cells-feedback error">

                    <AlertCircle size={27} />

                    <h3>Não foi possível carregar</h3>

                    <p>{error}</p>

                    <button onClick={loadCells}>
                        Tentar novamente
                    </button>

                </div>

            ) : filteredCells.length === 0 ? (

                <div className="cells-feedback">

                    <div className="empty-cells-icon">
                        <Building2 size={30} />
                    </div>

                    <h3>
                        {search
                            ? "Nenhuma célula encontrada"
                            : "Nenhuma célula disponível"}
                    </h3>

                    <p>
                        {search
                            ? "Tente pesquisar usando outro termo."
                            : "As células disponíveis para sua conta aparecerão aqui."}
                    </p>

                </div>

            ) : (

                <div className="cells-grid">

                    {filteredCells.map((cell) => (

                        <article className="cell-card" key={cell._id}>

                            <div className="cell-card-top">

                                <div className="cell-card-icon">
                                    <Building2 size={22} />
                                </div>

                            </div>

                            <h3>{cell.name}</h3>

                            <p className="cell-description">
                                {cell.description || "Sem descrição cadastrada."}
                            </p>

                            <div className="cell-info">

                                <div>
                                    <MapPin size={17} />

                                    <span>
                                        {cell.address || "Endereço não informado"}
                                    </span>
                                </div>

                                <div>
                                    <UserRound size={17} />

                                    <span>
                                        {cell.adminId?.name || "Administrador não informado"}
                                    </span>
                                </div>

                                <div>
                                    <Users size={17} />

                                    <span>
                                        {cell.members?.length || 0} membros
                                    </span>
                                </div>

                            </div>

                            <button
                                className="cell-details-button"
                                onClick={() => navigate(`/cells/${cell._id}`)}
                            >
                                Ver detalhes
                                <span>→</span>
                            </button>

                        </article>

                    ))}

                </div>

            )}

            {/* Modal de criação de célula */}
            {showCreateModal && (

                <div
                    className="create-cell-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeCreateModal();
                        }
                    }}
                >

                    <div
                        className="create-cell-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-cell-title"
                    >

                        <div className="create-cell-modal-header">

                            <div>
                                <h2 id="create-cell-title">
                                    Criar nova célula
                                </h2>

                                <p>
                                    Preencha as informações da nova célula.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="close-modal-button"
                                onClick={closeCreateModal}
                                disabled={creating}
                                aria-label="Fechar"
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form
                            className="create-cell-form"
                            onSubmit={handleCreateCell}
                        >

                            <div className="create-cell-field">

                                <label htmlFor="cell-name">
                                    Nome da célula *
                                </label>

                                <input
                                    id="cell-name"
                                    type="text"
                                    placeholder="Ex: Célula Esperança"
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    maxLength={100}
                                    required
                                />

                            </div>

                            <div className="create-cell-field">

                                <label htmlFor="cell-address">
                                    Endereço *
                                </label>

                                <input
                                    id="cell-address"
                                    type="text"
                                    placeholder="Rua, número, bairro..."
                                    value={address}
                                    onChange={(event) => setAddress(event.target.value)}
                                    maxLength={200}
                                    required
                                />

                            </div>

                            <div className="create-cell-field">

                                <label htmlFor="cell-description">
                                    Descrição
                                </label>

                                <textarea
                                    id="cell-description"
                                    placeholder="Descreva brevemente a célula..."
                                    value={description}
                                    onChange={(event) => setDescription(event.target.value)}
                                    maxLength={1000}
                                    rows={3}
                                />

                            </div>

                            <div className="create-cell-field">

                                <label htmlFor="cell-admin">
                                    Administrador responsável *
                                </label>

                                {loadingAdmins ? (

                                    <div className="admin-loading">
                                        <RefreshCw
                                            size={17}
                                            className="loading-icon"
                                        />
                                        Buscando administradores...
                                    </div>

                                ) : admins.length > 0 ? (

                                    <select
                                        id="cell-admin"
                                        value={adminId}
                                        onChange={(event) => setAdminId(event.target.value)}
                                        required
                                    >

                                        <option value="">
                                            Selecione um administrador
                                        </option>

                                        {admins.map((admin) => (

                                            <option
                                                key={admin._id}
                                                value={admin._id}
                                            >
                                                {admin.name} — {admin.email}
                                            </option>

                                        ))}

                                    </select>

                                ) : (

                                    <div className="no-admins-message">
                                        Nenhum administrador disponível.
                                    </div>

                                )}

                                <small>
                                    Somente administradores que ainda não
                                    possuem uma célula aparecem nesta lista.
                                </small>

                            </div>

                            {createError && (
                                <div className="create-cell-error">
                                    <AlertCircle size={17} />
                                    {createError}
                                </div>
                            )}

                            <div className="create-cell-actions">

                                <button
                                    type="button"
                                    className="cancel-create-button"
                                    onClick={closeCreateModal}
                                    disabled={creating}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="confirm-create-button"
                                    disabled={
                                        creating ||
                                        loadingAdmins ||
                                        admins.length === 0 ||
                                        !adminId
                                    }
                                >
                                    {creating
                                        ? "Criando..."
                                        : "Criar célula"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Cells;

