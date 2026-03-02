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

const COLORS = ["#f8b4c4", "#ffd1dc", "#f5a3b5", "#e88a9d"];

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

  if (loading) return <div style={{ color: "var(--color-text)" }}>{t("common.loading")}</div>;

  if (!stats) {
    return (
      <div>
        <h1 style={{ color: "var(--color-text)" }}>{t("statistics.title")}</h1>
        <p style={{ color: "var(--color-text-muted)", marginTop: "1rem" }}>{t("statistics.needPartner")}</p>
      </div>
    );
  }

  const barData = [
    { name: t("statistics.daysTogether"), value: stats.daysTogether, fill: COLORS[0] },
    { name: t("statistics.tasksCompleted"), value: stats.tasksCompleted, fill: COLORS[1] },
    { name: t("statistics.goalsAchieved"), value: stats.goalsAchieved, fill: COLORS[2] },
    { name: t("statistics.surpriseMessages"), value: stats.surpriseMessagesSent, fill: COLORS[3] }
  ];

  const pieData = barData.filter((d) => d.value > 0);
  if (pieData.length === 0) pieData.push({ name: t("statistics.noData"), value: 1, fill: "var(--color-border)" });

  return (
    <div>
      <h1 style={{ color: "var(--color-text)" }}>{t("statistics.title")}</h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "1rem",
          marginTop: "1.5rem"
        }}
      >
        <div style={{ background: "var(--color-surface)", padding: "1.5rem", borderRadius: "12px", textAlign: "center", border: "1px solid var(--color-border)" }}>
          <div style={{ fontSize: "2rem", color: "#e88a9d" }}>{stats.daysTogether}</div>
          <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("statistics.daysTogether")}</div>
        </div>
        <div style={{ background: "var(--color-surface)", padding: "1.5rem", borderRadius: "12px", textAlign: "center", border: "1px solid var(--color-border)" }}>
          <div style={{ fontSize: "2rem", color: "#e88a9d" }}>{stats.tasksCompleted}</div>
          <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("statistics.tasksCompleted")}</div>
        </div>
        <div style={{ background: "var(--color-surface)", padding: "1.5rem", borderRadius: "12px", textAlign: "center", border: "1px solid var(--color-border)" }}>
          <div style={{ fontSize: "2rem", color: "#e88a9d" }}>{stats.goalsAchieved}</div>
          <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("statistics.goalsAchieved")}</div>
        </div>
        <div style={{ background: "var(--color-surface)", padding: "1.5rem", borderRadius: "12px", textAlign: "center", border: "1px solid var(--color-border)" }}>
          <div style={{ fontSize: "2rem", color: "#e88a9d" }}>{stats.surpriseMessagesSent}</div>
          <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("statistics.surpriseMessages")}</div>
        </div>
      </div>

      <div style={{ marginTop: "2rem", height: 300 }}>
        <h2 style={{ marginBottom: "1rem", fontSize: "1.1rem", color: "var(--color-text)" }}>{t("statistics.summary")}</h2>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="name" stroke="var(--color-text-muted)" />
            <YAxis stroke="var(--color-text-muted)" />
            <Tooltip
              contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
              labelStyle={{ color: "var(--color-text)" }}
            />
            <Bar dataKey="value" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {pieData.some((d) => d.value > 0) && (
        <div style={{ marginTop: "2rem", height: 300 }}>
          <h2 style={{ marginBottom: "1rem", fontSize: "1.1rem", color: "var(--color-text)" }}>{t("statistics.distribution")}</h2>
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
                contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
