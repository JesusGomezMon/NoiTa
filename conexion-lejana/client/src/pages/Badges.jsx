import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

const DEFAULT_PROGRESS_TARGETS = {
  daysTogether: 365,
  tasksCompleted: 50,
  goalsAchieved: 12,
  postsCreated: 40,
  surprisesSent: 25,
  surprisesOpened: 10
};

export default function Badges() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [data, setData] = useState({ earned: [], all: [], progress: {}, progressTargets: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data: res } = await api.get("/badges");
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="animate" style={{ color: "var(--ink)" }}>{t("common.loading")}</div>;

  if (!user?.coupleId) {
    return (
      <div className="animate">
        <div className="section-header">
          <h1 className="section-title">{t("badges.title")}</h1>
        </div>
        <div className="card">
          <p style={{ color: "var(--ink-light)" }}>{t("badges.needPartner")}</p>
        </div>
      </div>
    );
  }

  const { all = [], progress = {}, progressTargets = {} } = data;
  const earnedCount = all.filter((b) => b.earned).length;
  const earnedPoints = all.filter((b) => b.earned).reduce((sum, b) => sum + (b.points || 0), 0);
  const progressRows = [
    { key: "daysTogether", label: t("badges.daysTogether") },
    { key: "tasksCompleted", label: t("badges.tasksCompleted") },
    { key: "goalsAchieved", label: t("badges.goalsAchieved") },
    { key: "postsCreated", label: t("badges.postsCreated") },
    { key: "surprisesSent", label: t("badges.surprisesSent") },
    { key: "surprisesOpened", label: t("badges.surprisesOpened") }
  ];

  return (
    <div className="animate">
      <div className="section-header">
        <h1 className="section-title">{t("badges.title")}</h1>
        <span className="chip">{earnedCount} / {all.length} · {earnedPoints} GS</span>
      </div>
      <p style={{ color: "var(--ink-light)", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
        {t("badges.description")}
      </p>

      {/* Resumen de progreso */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div className="card-title">{t("badges.progress")}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {progressRows.map((row) => {
            const value = progress[row.key] ?? 0;
            const target = Math.max(1, progressTargets[row.key] || DEFAULT_PROGRESS_TARGETS[row.key] || 1);
            return (
              <div key={row.key}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginBottom: "0.3rem" }}>
                  <span style={{ color: "var(--ink-light)" }}>{row.label}</span>
                  <span style={{ fontWeight: 600, color: "var(--rose-deep)" }}>{value} / {target}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${Math.min(100, (value / target) * 100)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid de insignias */}
      <div className="card">
        <div className="card-title">{t("badges.title")}</div>
        <div className="badges-grid">
          {all.map((badge) => (
            <div
              key={badge._id}
              className={`badge-item ${badge.earned ? "" : "locked"}`}
              title={badge.earned ? t("badges.earned") : `${badge.current}/${badge.threshold}`}
            >
              <div className="badge-icon">{badge.icon || "🏅"}</div>
              <div className="badge-name">{badge.name}</div>
              <div className="badge-desc">{badge.description}</div>
              <div style={{ fontSize: "0.65rem", marginTop: "0.2rem", color: "var(--ink-light)" }}>
                {(badge.tier || "bronze").toUpperCase()} · {badge.points || 0} GS
              </div>
              {!badge.earned && (
                <div className="progress-track" style={{ marginTop: "0.5rem" }}>
                  <div className="progress-fill" style={{ width: `${badge.progress || 0}%` }} />
                </div>
              )}
              <div style={{ fontSize: "0.7rem", marginTop: "0.35rem", fontWeight: 600 }}>
                {badge.earned ? (
                  <span style={{ color: "var(--rose-deep)" }}>✓ {t("badges.earned")}</span>
                ) : (
                  <span style={{ color: "var(--ink-light)" }}>{badge.current} / {badge.threshold}</span>
                )}
              </div>
            </div>
          ))}
        </div>
        {all.length === 0 && (
          <p style={{ color: "var(--ink-light)", marginTop: "1rem", fontSize: "0.9rem" }}>
            {t("badges.empty")}
          </p>
        )}
      </div>
    </div>
  );
}
