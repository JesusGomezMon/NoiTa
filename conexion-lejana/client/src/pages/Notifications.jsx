import { useLanguage } from "../context/LanguageContext";
import { useNotifications } from "../context/NotificationContext";

export default function Notifications() {
  const { t } = useLanguage();
  const { notifications, markRead } = useNotifications();

  const getTypeLabel = (type) => {
    const key = `notifications.types.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  return (
    <div className="animate">
      <div className="section-header">
        <h1 className="section-title">{t("notifications.title")}</h1>
      </div>
      <div className="card">
        {notifications.length === 0 ? (
          <p style={{ color: "var(--ink-light)", fontSize: "0.9rem" }}>{t("notifications.empty")}</p>
        ) : (
          <ul style={{ listStyle: "none" }}>
            {notifications.map((n) => (
              <li
                key={n._id}
                className="post-item"
                style={{ opacity: n.read ? 0.8 : 1, cursor: n.read ? "default" : "pointer" }}
                onClick={() => !n.read && markRead(n._id)}
              >
                <div className="post-meta">
                  <span className="post-badge">{getTypeLabel(n.type)}</span>
                  {!n.read && <span className="chip" style={{ marginLeft: "0.5rem" }}>{t("notifications.new")}</span>}
                </div>
                <p className="post-content">{n.message}</p>
                <div style={{ fontSize: "0.72rem", color: "var(--ink-light)", marginTop: "0.3rem" }}>
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
