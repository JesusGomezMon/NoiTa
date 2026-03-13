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

  if (loading) return <div className="animate" style={{ color: "var(--ink)" }}>{t("common.loading")}</div>;

  return (
    <div className="animate">
      <div className="section-header">
        <h1 className="section-title">{t("goals.title")}</h1>
      </div>
      <div className="card">
        <form onSubmit={handleCreate} className="input-group" style={{ flexWrap: "wrap", marginBottom: "1rem", gap: "0.5rem" }}>
          <input
            className="field"
            placeholder={t("goals.titlePlaceholder")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ minWidth: 150 }}
          />
          <input
            type="number"
            className="field"
            placeholder={t("goals.target")}
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            style={{ width: 100 }}
          />
          <input
            type="number"
            className="field"
            placeholder={t("goals.current")}
            value={currentAmount}
            onChange={(e) => setCurrentAmount(e.target.value)}
            style={{ width: 100 }}
          />
          <button type="submit" className="btn-primary">
            {t("goals.create")}
          </button>
        </form>
        <div className="divider" />
        <ul style={{ listStyle: "none" }}>
          {goals.map((goal) => {
            const pct = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
            return (
              <li key={goal._id} className="goal-item" style={{ padding: "1rem", background: "var(--rose-petal)", borderRadius: 14, marginBottom: "0.75rem", border: "1px solid var(--border)" }}>
                <div className="goal-header">
                  <span className="goal-name">{goal.title}</span>
                  <span className="goal-nums">{goal.currentAmount} / {goal.targetAmount}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  {!goal.achieved && (
                    <input
                      type="number"
                      className="field"
                      placeholder={t("goals.add")}
                      style={{ width: 80, padding: "0.3rem 0.5rem" }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const val = Number(e.target.value);
                          if (!isNaN(val)) updateProgress(goal, goal.currentAmount + val);
                          e.target.value = "";
                        }
                      }}
                    />
                  )}
                  <button type="button" className="btn-delete" onClick={() => handleDelete(goal._id)}>
                    {t("goals.delete")}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {goals.length === 0 && (
          <p style={{ color: "var(--ink-light)", marginTop: "1rem", fontSize: "0.9rem" }}>{t("goals.empty")}</p>
        )}
      </div>
    </div>
  );
}
