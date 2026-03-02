import { useState, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

export default function Goals() {
  const { t } = useLanguage();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("");

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const { data } = await api.get("/goals");
      setGoals(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !targetAmount) return;
    try {
      await api.post("/goals", {
        title: title.trim(),
        targetAmount: Number(targetAmount),
        currentAmount: Number(currentAmount) || 0
      });
      setTitle("");
      setTargetAmount("");
      setCurrentAmount("");
      loadGoals();
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  const updateProgress = async (goal, newCurrent) => {
    try {
      const achieved = newCurrent >= goal.targetAmount;
      await api.put(`/goals/${goal._id}`, { currentAmount: newCurrent, achieved });
      loadGoals();
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm(t("goals.deleteConfirm"))) return;
    try {
      await api.delete(`/goals/${id}`);
      loadGoals();
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  if (loading) return <div style={{ color: "var(--color-text)" }}>{t("common.loading")}</div>;

  const inputStyle = {
    padding: "0.6rem",
    borderRadius: "8px",
    border: "1px solid var(--color-border)",
    background: "var(--color-surface)",
    color: "var(--color-text)"
  };

  return (
    <div>
      <h1 style={{ color: "var(--color-text)" }}>{t("goals.title")}</h1>
      <form onSubmit={handleCreate} style={{ marginTop: "1.5rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <input
          placeholder={t("goals.titlePlaceholder")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ ...inputStyle, minWidth: 150 }}
        />
        <input
          type="number"
          placeholder={t("goals.target")}
          value={targetAmount}
          onChange={(e) => setTargetAmount(e.target.value)}
          style={{ ...inputStyle, width: 100 }}
        />
        <input
          type="number"
          placeholder={t("goals.current")}
          value={currentAmount}
          onChange={(e) => setCurrentAmount(e.target.value)}
          style={{ ...inputStyle, width: 100 }}
        />
        <button
          type="submit"
          style={{
            background: "var(--color-primary)",
            color: "white",
            border: "none",
            padding: "0.6rem 1.2rem",
            borderRadius: "8px"
          }}
        >
          {t("goals.create")}
        </button>
      </form>
      <ul style={{ listStyle: "none", marginTop: "2rem" }}>
        {goals.map((goal) => {
          const pct = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
          return (
            <li
              key={goal._id}
              style={{
                background: "var(--color-surface)",
                padding: "1rem",
                borderRadius: "8px",
                marginBottom: "0.5rem",
                border: "1px solid var(--color-border)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 600, color: "var(--color-text)" }}>{goal.title}</span>
                <span style={{ color: "var(--color-text-muted)" }}>
                  {goal.currentAmount} / {goal.targetAmount}
                </span>
              </div>
              <div
                style={{
                  height: 8,
                  background: "var(--color-border)",
                  borderRadius: 4,
                  marginTop: "0.5rem",
                  overflow: "hidden"
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    background: goal.achieved ? "var(--color-primary)" : "var(--color-accent)",
                    transition: "width 0.3s"
                  }}
                />
              </div>
              <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
                {!goal.achieved && (
                  <input
                    type="number"
                    placeholder={t("goals.add")}
                    style={{
                      width: 80,
                      padding: "0.3rem",
                      borderRadius: "6px",
                      border: "1px solid var(--color-border)",
                      background: "var(--color-bg)",
                      color: "var(--color-text)"
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const val = Number(e.target.value);
                        if (!isNaN(val)) updateProgress(goal, goal.currentAmount + val);
                        e.target.value = "";
                      }
                    }}
                  />
                )}
                <button
                  onClick={() => handleDelete(goal._id)}
                  style={{
                    background: "#d32f2f",
                    color: "white",
                    border: "1px solid #b71c1c",
                    padding: "0.3rem 0.6rem",
                    borderRadius: "6px",
                    fontSize: "0.85rem",
                    fontWeight: 700
                  }}
                >
                  {t("goals.delete")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {goals.length === 0 && (
        <p style={{ color: "var(--color-text-muted)", marginTop: "1rem" }}>{t("goals.empty")}</p>
      )}
    </div>
  );
}
