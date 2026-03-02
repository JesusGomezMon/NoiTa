import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import LanguageToggle from "../components/LanguageToggle";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register(name, email, password, city || undefined);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || t("register.error"));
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
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.75rem", color: "var(--color-text)" }}>{t("register.title")}</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {error && <div style={{ color: "#e88a9d", fontSize: "0.9rem" }}>{error}</div>}
        <input
          type="text"
          placeholder={t("register.name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="email"
          placeholder={t("register.email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="password"
          placeholder={t("register.password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="text"
          placeholder={t("register.city")}
          value={city}
          onChange={(e) => setCity(e.target.value)}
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
          {t("register.submit")}
        </button>
      </form>
      <p style={{ marginTop: "1rem", color: "var(--color-text-muted)" }}>
        {t("register.hasAccount")} <Link to="/login">{t("register.login")}</Link>
      </p>
    </div>
  );
}
