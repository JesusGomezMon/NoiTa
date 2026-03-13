import { Outlet, NavLink, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useNotifications } from "../../context/NotificationContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const { t, lang, toggleLang } = useLanguage();
  const { unreadCount } = useNotifications();

  const navItems = [
    { to: "/", label: t("nav.home") },
    { to: "/tasks", label: t("nav.tasks") },
    { to: "/goals", label: t("nav.goals") },
    { to: "/feed", label: t("nav.feed") },
    { to: "/surprises", label: t("nav.surprises") },
    { to: "/statistics", label: t("nav.statistics") },
    { to: "/badges", label: t("nav.badges") },
    { to: "/notifications", label: t("nav.notifications") },
    { to: "/profile", label: t("nav.profile") }
  ];

  const initials = user?.name ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "?";

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <nav className="nav">
        <NavLink to="/" className="nav-logo">
          NoiTa <span>♡</span>
        </NavLink>
        <ul className="nav-links">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => (isActive ? "active" : "")}
                title={item.label}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="nav-right">
          <button type="button" className="nav-lang" onClick={toggleLang}>
            {lang === "es" ? "EN" : "ES"}
          </button>
          {unreadCount > 0 && (
            <Link to="/notifications" className="chip" style={{ fontSize: "0.75rem", padding: "0.25rem 0.5rem" }} title={t("nav.notifications")}>
              {unreadCount}
            </Link>
          )}
          <div className="nav-user">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="avatar-img avatar-sm" />
            ) : (
              <div className="avatar-sm">{initials}</div>
            )}
            <span>{user?.name || "Usuario"}</span>
          </div>
          <button type="button" className="btn-logout" onClick={logout}>
            {t("nav.logout")}
          </button>
        </div>
      </nav>
      <main className="main-layout">
        <Outlet />
      </main>
    </div>
  );
}
