
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";


import {
    ArrowLeft,
    MapPin,
    Users,
    UserRound,
    Building2,
    RefreshCw,
    AlertCircle,
    CalendarDays,
    Megaphone,
    Image as ImageIcon,
    Search,
    UserPlus,
    UserMinus,
    Play,
    FileText
} from "lucide-react";

import api from "../../services/api";
import "./CellDetails.css";

function CellDetails() {
    const { cellId } = useParams();
    const navigate = useNavigate();

    const [cell, setCell] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Recupera o usuário autenticado
    const [currentUser] = useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    });

    // Estados da pesquisa e gerenciamento de membros
    const [searchTerm, setSearchTerm] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    const [memberActionId, setMemberActionId] = useState("");
    const [memberMessage, setMemberMessage] = useState("");
    const [memberError, setMemberError] = useState("");

    const canManageMembers = ["master", "admin"].includes(
        currentUser?.role
    );

    // Somente Master ou administrador responsável pela célula
    const canManageContent =
        currentUser?.role === "master" ||
        (
            currentUser?.role === "admin" &&
            String(currentUser?.id || currentUser?._id) ===
            String(cell?.adminId?._id || cell?.adminId)
        );
        

    const roles = {
        master: "Master",
        admin: "Administrador",
        user: "Membro"
    };

    // Estados de publicação de vídeos
    const [videoUrl, setVideoUrl] = useState("");
    const [videoCaption, setVideoCaption] = useState("");
    const [videoLoading, setVideoLoading] = useState(false);
    const [videoMessage, setVideoMessage] = useState("");
    const [videoError, setVideoError] = useState("");

    // Estados de publicação de avisos
    const [noticeTitle, setNoticeTitle] = useState("");
    const [noticeContent, setNoticeContent] = useState("");
    const [noticeLoading, setNoticeLoading] = useState(false);
    const [noticeMessage, setNoticeMessage] = useState("");
    const [noticeError, setNoticeError] = useState("");

    async function loadCell(showLoading = true) {
        try {
            if (showLoading) {
                setLoading(true);
            }

            setError("");

            const response = await api.get(`/api/cells/${cellId}`);

            setCell(response.data.cell);

        } catch (error) {
            console.error("Erro ao carregar célula:", error);

            setError(
                error.response?.data?.message ||
                "Não foi possível carregar os dados da célula."
            );

        } finally {
            if (showLoading) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        loadCell();
    }, [cellId]);

    function getInitials(name) {
        if (!name) return "?";

        return name
            .trim()
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0])
            .join("")
            .toUpperCase();
    }

    function formatDate(date) {
        if (!date) return "Não informado";

        return new Date(date).toLocaleDateString("pt-BR");
    }

    function Avatar({ name, photo, size = "normal" }) {
        return (
            <div className={`cell-avatar ${size}`}>
                {photo ? (
                    <img src={photo} alt={`Foto de ${name}`} />
                ) : (
                    <span>{getInitials(name)}</span>
                )}
            </div>
        );
    }

    // Pesquisar usuários que ainda não participam da célula
    async function searchAvailableMembers() {
        const query = searchTerm.trim();

        setMemberMessage("");
        setMemberError("");
        setSearchError("");
        setSearchResults([]);

        if (query.length < 2) {
            setSearchError(
                "Digite pelo menos dois caracteres para pesquisar."
            );
            return;
        }

        try {
            setSearching(true);

            const response = await api.get(
                `/api/cells/${cellId}/available-members`,
                {
                    params: { q: query }
                }
            );

            setSearchResults(response.data.users || []);

            if (!response.data.users?.length) {
                setSearchError(
                    "Nenhum usuário disponível foi encontrado."
                );
            }

        } catch (error) {
            console.error("Erro ao pesquisar usuários:", error);

            setSearchError(
                error.response?.data?.message ||
                "Não foi possível pesquisar usuários."
            );

        } finally {
            setSearching(false);
        }
    }

    // Adicionar usuário à célula
    async function handleAddMember(user) {
        try {
            setMemberActionId(user._id);
            setMemberMessage("");
            setMemberError("");

            const response = await api.post(
                `/api/cells/${cellId}/members`,
                {
                    userId: user._id
                }
            );

            setMemberMessage(
                response.data.message || "Membro adicionado com sucesso."
            );

            setSearchTerm("");
            setSearchResults([]);
            setSearchError("");

            await loadCell(false);

        } catch (error) {
            console.error("Erro ao adicionar membro:", error);

            setMemberError(
                error.response?.data?.message ||
                "Não foi possível adicionar o membro."
            );

        } finally {
            setMemberActionId("");
        }
    }

    // Remover usuário da célula
    async function handleRemoveMember(member) {
        const confirmed = window.confirm(
            `Tem certeza de que deseja remover ${member.name} desta célula?`
        );

        if (!confirmed) return;

        try {
            setMemberActionId(member._id);
            setMemberMessage("");
            setMemberError("");

            const response = await api.delete(
                `/api/cells/${cellId}/members/${member._id}`
            );

            setMemberMessage(
                response.data.message || "Membro removido com sucesso."
            );

            await loadCell(false);

        } catch (error) {
            console.error("Erro ao remover membro:", error);

            setMemberError(
                error.response?.data?.message ||
                "Não foi possível remover o membro."
            );

        } finally {
            setMemberActionId("");
        }
    }

    // Adicionar vídeo do YouTube
    async function handleAddVideo(event) {
        event.preventDefault();

        setVideoMessage("");
        setVideoError("");

        if (!videoUrl.trim()) {
            setVideoError("Informe o link do vídeo.");
            return;
        }

        try {
            setVideoLoading(true);

            const response = await api.post(
                `/api/cells/${cellId}/videos`,
                {
                    url: videoUrl.trim(),
                    caption: videoCaption.trim()
                }
            );

            setVideoMessage(
                response.data.message || "Vídeo adicionado com sucesso!"
            );

            setVideoUrl("");
            setVideoCaption("");

            await loadCell(false);

        } catch (error) {
            console.error("Erro ao adicionar vídeo:", error);

            setVideoError(
                error.response?.data?.message ||
                "Não foi possível adicionar o vídeo."
            );

        } finally {
            setVideoLoading(false);
        }
    }
    // Publicar aviso na célula
async function handleAddNotice(event) {
    event.preventDefault();

    setNoticeMessage("");
    setNoticeError("");

    if (!noticeTitle.trim() || !noticeContent.trim()) {
        setNoticeError("Preencha o título e o conteúdo do aviso.");
        return;
    }

    try {
        setNoticeLoading(true);

        const response = await api.post(
            `/api/cells/${cellId}/notices`,
            {
                title: noticeTitle.trim(),
                content: noticeContent.trim()
            }
        );

        setNoticeMessage(
            response.data.message || "Aviso publicado com sucesso!"
        );

        setNoticeTitle("");
        setNoticeContent("");

        await loadCell(false);

    } catch (error) {
        console.error("Erro ao publicar aviso:", error);

        setNoticeError(
            error.response?.data?.message ||
            "Não foi possível publicar o aviso."
        );

    } finally {
        setNoticeLoading(false);
    }
}

    if (loading) {
        return (
            <div className="details-feedback">
                <RefreshCw size={28} className="loading-icon" />
                <p>Carregando informações da célula...</p>
            </div>
        );
    }

    if (error || !cell) {
        return (
            <div className="details-feedback error">
                <AlertCircle size={30} />

                <h2>Não foi possível abrir a célula</h2>

                <p>{error || "Célula não encontrada."}</p>

                <button onClick={() => navigate("/cells")}>
                    Voltar para células
                </button>

                {error && (
                    <button
                        className="retry-button"
                        onClick={() => loadCell()}
                    >
                        Tentar novamente
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="cell-details-page">

            {/* Cabeçalho */}
            <div className="details-heading">

                <button
                    className="back-button"
                    onClick={() => navigate("/cells")}
                >
                    <ArrowLeft size={18} />
                    Voltar para células
                </button>

                <button
                    className="details-refresh"
                    onClick={() => loadCell()}
                >
                    <RefreshCw size={17} />
                    Atualizar
                </button>

            </div>

            {/* Apresentação da célula */}
            <section className="cell-hero">

                <div className="cell-hero-icon">
                    <Building2 size={32} />
                </div>

                <div className="cell-hero-content">

                    <span className="cell-hero-label">
                        DETALHES DA CÉLULA
                    </span>

                    <h1>{cell.name}</h1>

                    <p>
                        {cell.description ||
                            "Esta célula ainda não possui uma descrição."}
                    </p>

                </div>

            </section>

            {/* Indicadores */}
            <section className="details-stats">

                <div className="detail-stat-card">
                    <div className="detail-stat-icon blue">
                        <Users size={21} />
                    </div>

                    <div>
                        <span>Membros</span>
                        <strong>{cell.members?.length || 0}</strong>
                    </div>
                </div>

                <div className="detail-stat-card">
                    <div className="detail-stat-icon purple">
                        <Megaphone size={21} />
                    </div>

                    <div>
                        <span>Recados</span>
                        <strong>{cell.notices?.length || 0}</strong>
                    </div>
                </div>

                <div className="detail-stat-card">
                    <div className="detail-stat-icon orange">
                        <ImageIcon size={21} />
                    </div>

                    <div>
                        <span>Mídias</span>
                        <strong>{cell.media?.length || 0}</strong>
                    </div>
                </div>

            </section>

            {/* Conteúdo principal */}
            <div className="details-content">

                <div className="details-main-column">

                    {/* Informações */}
                    <section className="details-panel">

                        <div className="panel-heading">
                            <div>
                                <h2>Informações da célula</h2>
                                <p>Dados gerais da célula.</p>
                            </div>

                            <Building2 size={21} />
                        </div>

                        <div className="detail-information">

                            <div className="information-item">
                                <div className="information-icon">
                                    <MapPin size={19} />
                                </div>

                                <div>
                                    <span>Endereço</span>
                                    <strong>
                                        {cell.address || "Não informado"}
                                    </strong>
                                </div>
                            </div>

                            <div className="information-item">
                                <div className="information-icon">
                                    <CalendarDays size={19} />
                                </div>

                                <div>
                                    <span>Criada em</span>
                                    <strong>
                                        {formatDate(cell.createdAt)}
                                    </strong>
                                </div>
                            </div>

                        </div>

                    </section>

                    {/* Administrador */}
                    <section className="details-panel">

                        <div className="panel-heading">
                            <div>
                                <h2>Administrador responsável</h2>
                                <p>
                                    Responsável pelo gerenciamento da célula.
                                </p>
                            </div>

                            <UserRound size={21} />
                        </div>

                        {cell.adminId && (
                            <div className="admin-profile">

                                <Avatar
                                    name={cell.adminId.name}
                                    photo={`/avatars/${cell.adminId.photo}.png`}
                                    size="large"
                                />

                                <div className="admin-profile-info">
                                    <strong>{cell.adminId.name}</strong>
                                    <span>Administrador</span>
                                </div>

                                <span className="admin-role">
                                    {roles[cell.adminId.role] || "Administrador"}
                                </span>

                            </div>
                        )}

                    </section>

                </div>

                {/* Lista e gerenciamento de membros */}
                <section className="details-panel members-panel">

                    <div className="panel-heading">

                        <div>
                            <h2>Membros da célula</h2>
                            <p>
                                Pessoas que participam desta célula.
                            </p>
                        </div>

                        <span className="members-counter">
                            {cell.members?.length || 0}
                        </span>

                    </div>

                    {/* Mensagens das operações */}
                    {memberMessage && (
                        <div className="member-feedback success">
                            {memberMessage}
                        </div>
                    )}

                    {memberError && (
                        <div className="member-feedback error">
                            {memberError}
                        </div>
                    )}

                    {/* Pesquisa e adição: somente Master e Admin */}
                    {canManageMembers && (
                        <div className="member-management">

                            <h3>Adicionar membro</h3>

                            <p>
                                Pesquise pelo nome de um usuário cadastrado
                                para adicioná-lo à célula.
                            </p>

                            <div className="member-search">

                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={event => {
                                        setSearchTerm(event.target.value);
                                        setSearchResults([]);
                                        setSearchError("");
                                    }}
                                    onKeyDown={event => {
                                        if (event.key === "Enter") {
                                            searchAvailableMembers();
                                        }
                                    }}
                                    placeholder="Digite o nome do usuário..."
                                />

                                <button
                                    type="button"
                                    onClick={searchAvailableMembers}
                                    disabled={searching}
                                >
                                    <Search size={17} />
                                    {searching ? "Pesquisando..." : "Pesquisar"}
                                </button>

                            </div>

                            {searchError && (
                                <p className="member-search-message">
                                    {searchError}
                                </p>
                            )}

                            {searchResults.length > 0 && (
                                <div className="member-search-results">

                                    {searchResults.map(user => (
                                        <div
                                            className="member-search-item"
                                            key={user._id}
                                        >

                                            <Avatar
                                                name={user.name}
                                                photo={`/avatars/${user.photo}.png`}
                                            />

                                            <div className="member-info">
                                                <strong>{user.name}</strong>
                                                <span>
                                                    {roles[user.role] || "Membro"}
                                                </span>
                                            </div>

                                            <button
                                                type="button"
                                                className="add-member-button"
                                                onClick={() => handleAddMember(user)}
                                                disabled={Boolean(memberActionId)}
                                            >
                                                <UserPlus size={16} />
                                                {memberActionId === user._id
                                                    ? "Adicionando..."
                                                    : "Adicionar"}
                                            </button>

                                        </div>
                                    ))}

                                </div>
                            )}

                        </div>
                    )}

                    {/* Lista de membros cadastrados */}
                    {cell.members?.length > 0 ? (

                        <div className="members-list">

                            {cell.members.map(member => {

                                const isCellAdmin =
                                    member._id === cell.adminId?._id;

                                return (
                                    <div
                                        className="member-item"
                                        key={member._id}
                                    >

                                        <Avatar
                                            name={member.name}
                                            photo={`/avatars/${member.photo}.png`}
                                            
                                        />

                                        <div className="member-info">
                                            <strong>{member.name}</strong>

                                            <span>
                                                {member.role === "admin"
                                                    ? "Administrador"
                                                    : roles[member.role] || "Membro"}
                                            </span>
                                        </div>

                                        {isCellAdmin && (
                                            <span className="member-admin-label">
                                                Responsável
                                            </span>
                                        )}

                                        {canManageMembers && !isCellAdmin && (
                                            <button
                                                type="button"
                                                className="remove-member-button"
                                                title="Remover membro"
                                                onClick={() => handleRemoveMember(member)}
                                                disabled={Boolean(memberActionId)}
                                            >
                                                <UserMinus size={17} />
                                                {memberActionId === member._id
                                                    ? "Removendo..."
                                                    : "Remover"}
                                            </button>
                                        )}

                                    </div>
                                );
                            })}

                        </div>

                    ) : (

                        <div className="members-empty">
                            <Users size={30} />

                            <strong>Nenhum membro encontrado</strong>

                            <p>
                                Os membros cadastrados aparecerão aqui.
                            </p>
                        </div>

                    )}

                </section>

            </div>
            
            {/* =====================================
                VÍDEOS DA CÉLULA
            ====================================== */}

            <section className="details-panel content-panel">

                <div className="panel-heading">
                    <div>
                        <h2>Vídeos da célula</h2>
                        <p>
                            Vídeos e conteúdos compartilhados com os membros.
                        </p>
                    </div>

                    <Play size={22} />
                </div>

                {/* Formulário de publicação */}

                {canManageContent && (
                    <form
                        className="content-form"
                        onSubmit={handleAddVideo}
                    >

                        <h3>Adicionar vídeo</h3>

                        <label htmlFor="video-url">
                            Link do YouTube
                        </label>

                        <input
                            id="video-url"
                            type="url"
                            placeholder="https://www.youtube.com/watch?v=..."
                            value={videoUrl}
                            onChange={event =>
                                setVideoUrl(event.target.value)
                            }
                            required
                        />

                        <label htmlFor="video-caption">
                            Descrição (opcional)
                        </label>

                        <input
                            id="video-caption"
                            type="text"
                            placeholder="Escreva uma descrição..."
                            maxLength={200}
                            value={videoCaption}
                            onChange={event =>
                                setVideoCaption(event.target.value)
                            }
                        />

                        {videoError && (
                            <div className="content-feedback error">
                                {videoError}
                            </div>
                        )}

                        {videoMessage && (
                            <div className="content-feedback success">
                                {videoMessage}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="content-submit-button"
                            disabled={videoLoading}
                        >
                            <Play size={17} />

                            {videoLoading
                                ? "Adicionando..."
                                : "Adicionar vídeo"}
                        </button>

                    </form>
                )}

                {/* Lista de vídeos */}

                <div className="videos-list">

                    {cell.media?.filter(
                        media => media.type === "video"
                    ).length > 0 ? (

                        cell.media
                            .filter(media => media.type === "video")
                            .map(video => (

                                <article
                                    className="video-card"
                                    key={video._id}
                                >

                                    <div className="video-container">

                                        <iframe
                                            src={video.url}
                                            title={
                                                video.caption ||
                                                "Vídeo da célula"
                                            }
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                            allowFullScreen
                                            loading="lazy"
                                        />

                                    </div>

                                    <div className="video-card-info">

                                        {video.caption && (
                                            <p>{video.caption}</p>
                                        )}

                                        <div className="content-author">

                                            <Avatar
                                                name={video.authorId?.name || "Usuário"}
                                                photo={`/avatars/${video.authorId?.photo}.png`}
                                            />

                                            <div>
                                                <strong>
                                                    {video.authorId?.name ||
                                                        "Autor não identificado"}
                                                </strong>

                                                <span>
                                                    {formatDate(video.createdAt)}
                                                </span>
                                            </div>

                                        </div>

                                    </div>

                                </article>

                            ))

                    ) : (

                        <div className="content-empty">
                            <Play size={32} />

                            <strong>Nenhum vídeo publicado</strong>

                            <p>
                                Os vídeos compartilhados aparecerão aqui.
                            </p>
                        </div>

                    )}

                </div>

            </section>


            {/* =====================================
                AVISOS DA CÉLULA
            ====================================== */}

            <section className="details-panel content-panel">

                <div className="panel-heading">
                    <div>
                        <h2>Avisos da célula</h2>
                        <p>
                            Comunicados e informações importantes.
                        </p>
                    </div>

                    <Megaphone size={22} />
                </div>

                {/* Formulário de publicação */}

                {canManageContent && (
                    <form
                        className="content-form"
                        onSubmit={handleAddNotice}
                    >

                        <h3>Publicar novo aviso</h3>

                        <label htmlFor="notice-title">
                            Título
                        </label>

                        <input
                            id="notice-title"
                            type="text"
                            placeholder="Título do aviso"
                            maxLength={120}
                            value={noticeTitle}
                            onChange={event =>
                                setNoticeTitle(event.target.value)
                            }
                            required
                        />

                        <label htmlFor="notice-content">
                            Conteúdo
                        </label>

                        <textarea
                            id="notice-content"
                            placeholder="Escreva o comunicado..."
                            maxLength={5000}
                            rows={5}
                            value={noticeContent}
                            onChange={event =>
                                setNoticeContent(event.target.value)
                            }
                            required
                        />

                        <span className="character-counter">
                            {noticeContent.length}/5000 caracteres
                        </span>

                        {noticeError && (
                            <div className="content-feedback error">
                                {noticeError}
                            </div>
                        )}

                        {noticeMessage && (
                            <div className="content-feedback success">
                                {noticeMessage}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="content-submit-button"
                            disabled={noticeLoading}
                        >
                            <Megaphone size={17} />

                            {noticeLoading
                                ? "Publicando..."
                                : "Publicar aviso"}
                        </button>

                    </form>
                )}

                {/* Lista de avisos */}

                <div className="notices-list">

                    {cell.notices?.length > 0 ? (

                        [...cell.notices]
                            .reverse()
                            .map(notice => (

                                <article
                                    className="notice-card"
                                    key={notice._id}
                                >

                                    <div className="notice-card-heading">

                                        <div className="notice-icon">
                                            <FileText size={20} />
                                        </div>

                                        <div>
                                            <h3>{notice.title}</h3>

                                            <span>
                                                {formatDate(notice.createdAt)}
                                            </span>
                                        </div>

                                    </div>

                                    <p className="notice-content">
                                        {notice.content}
                                    </p>

                                    <div className="content-author">

                                        <Avatar
                                            name={notice.authorId?.name || "Usuário"}
                                            photo={`/avatars/${notice.authorId?.photo}.png`}
                                        />

                                        <div>
                                            <strong>
                                                {notice.authorId?.name ||
                                                    "Autor não identificado"}
                                            </strong>

                                            <span>Publicado por</span>
                                        </div>

                                    </div>

                                </article>

                            ))

                    ) : (

                        <div className="content-empty">
                            <Megaphone size={32} />

                            <strong>Nenhum aviso publicado</strong>

                            <p>
                                Os comunicados da célula aparecerão aqui.
                            </p>
                        </div>

                    )}

                </div>

            </section>


        </div>
    );
}

export default CellDetails;
