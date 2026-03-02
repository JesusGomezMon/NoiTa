import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import LanguageToggle from "../components/LanguageToggle";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      if (err.code === "ERR_NETWORK" || !err.response) {
        setError(t("login.errorServer"));
      } else {
        setError(err.response?.data?.message || t("login.errorLogin"));
      }
    }
  };

  const inputStyle = {
    padding: "0.75rem",
    borderRadius: "8px",
    border: "1px solid var(--color-border)",
    background: "var(--color-surface)",
    color: "var(--color-text)"
  };

  return (
    <div style={{ maxWidth: 400, margin: "4rem auto", padding: "2rem", position: "relative" }}>
      <LanguageToggle />
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.75rem", color: "var(--color-text)" }}>{t("login.title")}</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {error && <div style={{ color: "#e88a9d", fontSize: "0.9rem" }}>{error}</div>}
        <input
          type="email"
          placeholder={t("login.email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="password"
          placeholder={t("login.password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />
        <button
          type="submit"
          style={{
            padding: "0.75rem",
            background: "var(--color-primary)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontWeight: 600
          }}
        >
          {t("login.submit")}
        </button>
      </form>
      <p style={{ marginTop: "1rem", color: "var(--color-text-muted)" }}>
        {t("login.noAccount")} <Link to="/register">{t("login.register")}</Link>
      </p>
    </div>
  );
}
