
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import api from "../../services/api";
import "./Register.css";

const avatars = [
    { id: "avatar-1", label: "Foto 1" },
    { id: "avatar-2", label: "Foto 2" },
    { id: "avatar-3", label: "Foto 3" }
];

function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [photo, setPhoto] = useState("avatar-1");

    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setMessage("");
        setSuccess(false);

        if (!name.trim() || !email.trim() || !password) {
            setMessage("Preencha todos os campos.");
            return;
        }

        if (password.length < 8) {
            setMessage("A senha precisa ter pelo menos 8 caracteres.");
            return;
        }

        if (password !== confirmPassword) {
            setMessage("As senhas não coincidem.");
            return;
        }

        try {
            setLoading(true);

            await api.post("/api/auth/register", {
                name: name.trim(),
                email: email.trim(),
                password,
                photo
            });

            setSuccess(true);
            setMessage("Conta criada com sucesso!");

        } catch (error) {
            console.error("Erro ao criar conta:", error);

            setMessage(
                error.response?.data?.message ||
                "Não foi possível criar sua conta."
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="register-page">

            <section className="register-card">

                <div className="register-logo">
                    <div className="logo-icon">
                        <span>C</span>
                    </div>

                    <h1>Gestão de Células</h1>
                    <p>Faça parte da nossa comunidade.</p>
                </div>

                <div className="register-heading">
                    <h2>Criar conta</h2>
                    <p>Preencha seus dados para se cadastrar.</p>
                </div>

                {success ? (

                    <div className="register-success">
                        <h3>Cadastro realizado!</h3>

                        <p>
                            Sua conta foi criada. Agora você já pode entrar
                            no sistema.
                        </p>

                        <button
                            type="button"
                            className="register-button"
                            onClick={() => navigate("/login")}
                        >
                            Ir para o login
                        </button>
                    </div>

                ) : (

                    <form onSubmit={handleSubmit}>

                        <div className="register-form-group">
                            <label htmlFor="register-name">
                                Nome completo
                            </label>

                            <input
                                id="register-name"
                                type="text"
                                placeholder="Digite seu nome"
                                value={name}
                                onChange={event => setName(event.target.value)}
                                maxLength={100}
                                autoComplete="name"
                                required
                            />
                        </div>

                        <div className="register-form-group">
                            <label htmlFor="register-email">
                                E-mail
                            </label>

                            <input
                                id="register-email"
                                type="email"
                                placeholder="seuemail@exemplo.com"
                                value={email}
                                onChange={event => setEmail(event.target.value)}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="register-form-group">
                            <label htmlFor="register-password">
                                Senha
                            </label>

                            <input
                                id="register-password"
                                type="password"
                                placeholder="Mínimo de 8 caracteres"
                                value={password}
                                onChange={event => setPassword(event.target.value)}
                                minLength={8}
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <div className="register-form-group">
                            <label htmlFor="register-confirm-password">
                                Confirmar senha
                            </label>

                            <input
                                id="register-confirm-password"
                                type="password"
                                placeholder="Digite a senha novamente"
                                value={confirmPassword}
                                onChange={event =>
                                    setConfirmPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <div className="avatar-selection">

                            <label>Escolha sua foto de perfil</label>

                            <div className="avatar-options">

                                {avatars.map(avatar => (

                                    <button
                                        key={avatar.id}
                                        type="button"
                                        className={`avatar-option ${
                                            photo === avatar.id ? "selected" : ""
                                        }`}
                                        onClick={() => setPhoto(avatar.id)}
                                        aria-label={avatar.label}
                                        aria-pressed={photo === avatar.id}
                                    >
                                        <img
                                            src={`/avatars/${avatar.id}.png`}
                                            alt={avatar.label}
                                        />

                                        <span>{avatar.label}</span>

                                    </button>

                                ))}

                            </div>

                        </div>

                        {message && (
                            <div className="register-message">
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="register-button"
                            disabled={loading}
                        >
                            {loading ? "Criando conta..." : "Criar conta"}
                        </button>

                    </form>

                )}

                <div className="register-footer">
                    <p>
                        Já possui uma conta?{" "}
                        <Link to="/login">Entrar</Link>
                    </p>

                    <span>Gestão de Células © 2026</span>
                </div>

            </section>

        </main>
    );
}

export default Register;
