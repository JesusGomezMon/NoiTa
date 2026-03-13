import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

const COLORS = ["#f2a8bc", "#fce8ed", "#e07a94", "#c45c78"];

export default function Statistics() {
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/statistics");
        setStats(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="animate" style={{ color: "var(--ink)" }}>{t("common.loading")}</div>;

  if (!stats || (stats.message && !stats.daysTogether && !stats.tasksCompleted)) {
    return (
      <div className="animate">
        <div className="section-header">
          <h1 className="section-title">{t("statistics.title")}</h1>
        </div>
        <div className="card">
          <p style={{ color: "var(--ink-light)" }}>{t("statistics.needPartner")}</p>
        </div>
      </div>
    );
  }

  const barData = [
    { name: t("statistics.daysTogether"), value: stats.daysTogether ?? 0, fill: COLORS[0] },
    { name: t("statistics.tasksCompleted"), value: stats.tasksCompleted ?? 0, fill: COLORS[1] },
    { name: t("statistics.goalsAchieved"), value: stats.goalsAchieved ?? 0, fill: COLORS[2] },
    { name: t("statistics.surpriseMessages"), value: stats.surpriseMessagesSent ?? 0, fill: COLORS[3] }
  ];

  let pieData = barData.filter((d) => d.value > 0);
  if (pieData.length === 0) pieData = [{ name: t("statistics.noData"), value: 1, fill: "var(--border)" }];

  return (
    <div className="animate">
      <div className="section-header">
        <h1 className="section-title">{t("statistics.title")}</h1>
      </div>
      <div className="stats-grid" style={{ marginBottom: "2rem" }}>
        <div className="stat-card" style={{ cursor: "default", pointerEvents: "none" }}>
          <div className="num">{stats.daysTogether ?? 0}</div>
          <div className="label">{t("statistics.daysTogether")}</div>
        </div>
        <div className="stat-card" style={{ cursor: "default", pointerEvents: "none" }}>
          <div className="num">{stats.tasksCompleted ?? 0}</div>
          <div className="label">{t("statistics.tasksCompleted")}</div>
        </div>
        <div className="stat-card" style={{ cursor: "default", pointerEvents: "none" }}>
          <div className="num">{stats.goalsAchieved ?? 0}</div>
          <div className="label">{t("statistics.goalsAchieved")}</div>
        </div>
        <div className="stat-card" style={{ cursor: "default", pointerEvents: "none" }}>
          <div className="num">{stats.surpriseMessagesSent ?? 0}</div>
          <div className="label">{t("statistics.surpriseMessages")}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div className="card-title">{t("statistics.summary")}</div>
        <div style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--ink-light)" fontSize={12} />
              <YAxis stroke="var(--ink-light)" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12 }}
                labelStyle={{ color: "var(--ink)" }}
              />
              <Bar dataKey="value" fill="var(--rose-deep)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {pieData.some((d) => d.value > 0) && (
        <div className="card">
          <div className="card-title">{t("statistics.distribution")}</div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
