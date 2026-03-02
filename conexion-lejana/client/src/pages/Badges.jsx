import { useState, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

export default function Badges() {
  const { t } = useLanguage();
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/badges");
        setBadges(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div style={{ color: "var(--color-text)" }}>{t("common.loading")}</div>;

  return (
    <div>
      <h1 style={{ color: "var(--color-text)" }}>{t("badges.title")}</h1>
      <p style={{ color: "var(--color-text-muted)", marginTop: "0.5rem" }}>
        {t("badges.description")}
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: "1rem",
          marginTop: "1.5rem"
        }}
      >
        {badges.map((badge) => (
          <div
            key={badge._id}
            style={{
              background: "var(--color-surface)",
              padding: "1.5rem",
              borderRadius: "12px",
              textAlign: "center",
              border: "1px solid var(--color-border)"
            }}
          >
            <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🏅</div>
            <div style={{ fontWeight: 600, color: "var(--color-text)" }}>{badge.name}</div>
            <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
              {badge.description}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginTop: "0.5rem" }}>
              {badge.conditionType}: {badge.threshold}
            </div>
          </div>
        ))}
      </div>
      {badges.length === 0 && (
        <p style={{ color: "var(--color-text-muted)", marginTop: "1rem" }}>
          {t("badges.empty")}
        </p>
      )}
    </div>
  );
}
