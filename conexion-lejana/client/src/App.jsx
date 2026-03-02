import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { useLanguage } from "./context/LanguageContext";
import AppRouter from "./router/AppRouter";

function App() {
  const { loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "var(--color-bg)", color: "var(--color-text)" }}>
        {t("common.loading")}
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/*" element={<AppRouter />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
