
import { useState } from "react";
import { useNavigate,Link } from "react-router-dom";


import api from "../../services/api";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    // Estados dos campos
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Estados da tela
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Executado ao enviar o formulário
    async function handleSubmit(event) {
        event.preventDefault();

        setMessage("");

        if (!email.trim() || !password) {
            setMessage("Preencha todos os campos.");
            return;
        }

        try {
            setLoading(true);

            // Enviar credenciais ao backend
            const response = await api.post("/api/auth/login", {
                email: email.trim(),
                password
            });

            // Receber os dados retornados pelo backend
            const { token, user } = response.data;

            // Guardar o token e os dados do usuário
            sessionStorage.setItem("token", token);
            sessionStorage.setItem("user", JSON.stringify(user));

            // Redirecionar para o dashboard
            navigate("/dashboard");

        } catch (error) {
            console.error("Erro no login:", error);

            const errorMessage =
                error.response?.data?.message ||
                "Não foi possível conectar ao servidor.";

            setMessage(errorMessage);

        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="login-page">

            <section className="login-card">

                <div className="login-logo">
                    <div className="logo-icon">
                        <span>C</span>
                    </div>

                    <h1>Gestão de Células</h1>
                    <p>Organize sua comunidade em um só lugar.</p>
                </div>

                <div className="login-heading">
                    <h2>Bem-vindo!</h2>
                    <p>Entre com seus dados para continuar.</p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label htmlFor="email">E-mail</label>

                        <input
                            id="email"
                            type="email"
                            placeholder="seuemail@exemplo.com"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Senha</label>

                        <input
                            id="password"
                            type="password"
                            placeholder="Digite sua senha"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            required
                        />
                    </div>

                    {message && (
                        <div className="login-message">
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? "Entrando..." : "Entrar"}
                    </button>

                </form>

                <div className="login-footer">

                    <p>
                        Ainda não possui uma conta?{" "}
                        <Link to="/register">Criar conta</Link>
                    </p>

                    <p>Gestão de Células © 2026</p>

                </div>

            </section>

        </main>
    );
}

export default Login;
