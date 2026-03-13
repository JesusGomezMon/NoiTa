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

  return (
    <div className="auth-page">
      <LanguageToggle />
      <div className="auth-card">
        <h1 className="auth-title">{t("register.title")}</h1>
        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          <input
            type="text"
            className="field"
            placeholder={t("register.name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="email"
            className="field"
            placeholder={t("register.email")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            className="field"
            placeholder={t("register.password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            type="text"
            className="field"
            placeholder={t("register.city")}
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button type="submit" className="btn-primary" style={{ width: "100%" }}>
            {t("register.submit")}
          </button>
        </form>
        <p className="auth-footer">
          {t("register.hasAccount")} <Link to="/login">{t("register.login")}</Link>
        </p>
      </div>
    </div>
  );
}
