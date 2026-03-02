import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

export default function Profile() {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <div>
      <h1 style={{ color: "var(--color-text)" }}>{t("profile.title")}</h1>
      <div
        style={{
          background: "var(--color-surface)",
          padding: "2rem",
          borderRadius: "12px",
          marginTop: "1.5rem",
          maxWidth: 400,
          border: "1px solid var(--color-border)"
        }}
      >
        <div style={{ marginBottom: "1rem" }}>
          <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("profile.name")}</div>
          <div style={{ fontSize: "1.1rem", color: "var(--color-text)" }}>{user?.name}</div>
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("profile.email")}</div>
          <div style={{ fontSize: "1.1rem", color: "var(--color-text)" }}>{user?.email}</div>
        </div>
        <div>
          <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("profile.partner")}</div>
          <div style={{ fontSize: "1.1rem", color: "var(--color-text)" }}>{user?.coupleId ? t("profile.connected") : t("profile.noPartner")}</div>
        </div>
      </div>
    </div>
  );
}
