import { Outlet, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const { t, lang, toggleLang } = useLanguage();

  const navItems = [
    { to: "/", label: t("nav.home") },
    { to: "/tasks", label: t("nav.tasks") },
    { to: "/goals", label: t("nav.goals") },
    { to: "/feed", label: t("nav.feed") },
    { to: "/surprises", label: t("nav.surprises") },
    { to: "/statistics", label: t("nav.statistics") },
    { to: "/badges", label: t("nav.badges") },
    { to: "/profile", label: t("nav.profile") }
  ];

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header
        style={{
          background: "var(--color-surface)",
          borderBottom: "1px solid var(--color-border)",
          padding: "1rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 1px 3px rgba(248, 180, 196, 0.2)"
        }}
      >
        <NavLink to="/" style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-primary)" }}>
          NoiTa
        </NavLink>
        <nav style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              style={({ isActive }) => ({
                color: isActive ? "#e88a9d" : "var(--color-text-muted)",
                fontWeight: isActive ? 600 : 400
              })}
            >
              {item.label}
            </NavLink>
          ))}
          <button
            onClick={toggleLang}
            style={{
              background: "var(--color-accent)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text)",
              padding: "0.3rem 0.6rem",
              borderRadius: "6px",
              fontSize: "0.85rem"
            }}
          >
            {lang === "es" ? "EN" : "ES"}
          </button>
          <span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>{user?.name}</span>
          <button
            onClick={logout}
            style={{
              background: "transparent",
              border: "1px solid var(--color-border)",
              color: "var(--color-text-muted)",
              padding: "0.4rem 0.8rem",
              borderRadius: "6px"
            }}
          >
            {t("nav.logout")}
          </button>
        </nav>
      </header>
      <main style={{ flex: 1, padding: "2rem" }}>
        <Outlet />
      </main>
    </div>
  );
}
