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
    { to: "/notifications", label: t("nav.notifications") }
  ];

  const initials = user?.name ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "?";

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <nav className="nav">
        <div className="nav-left">
          <NavLink to="/" className="nav-logo">
            NoiTa <span>♡</span>
          </NavLink>
        </div>

        <div className="nav-center">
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
        </div>

        <div className="nav-right">
          {unreadCount > 0 && (
            <Link to="/notifications" className="nav-notif-badge" title={t("nav.notifications")}>
              {unreadCount}
            </Link>
          )}
          <button type="button" className="nav-lang" onClick={toggleLang}>
            {lang === "es" ? "EN" : "ES"}
          </button>
          <Link to="/profile" className="nav-user nav-user-link" title={t("nav.profile")}>
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="avatar-img avatar-sm" />
            ) : (
              <div className="avatar-sm">{initials}</div>
            )}
            <span>{user?.name || "Usuario"}</span>
          </Link>
          <button type="button" className="btn-logout" onClick={logout} title={t("nav.logout")}>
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
