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

  return (
    <div className="auth-page">
      <LanguageToggle />
      <div className="auth-card">
        <h1 className="auth-title">{t("login.title")}</h1>
        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          <input
            type="email"
            className="field"
            placeholder={t("login.email")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            className="field"
            placeholder={t("login.password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className="btn-primary" style={{ width: "100%" }}>
            {t("login.submit")}
          </button>
        </form>
        <p className="auth-footer">
          {t("login.noAccount")} <Link to="/register">{t("login.register")}</Link>
        </p>
      </div>
    </div>
  );
}
