import { useState, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

export default function Tasks() {
  const { t } = useLanguage();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await api.post("/tasks", { title: title.trim(), description: description.trim() });
      setTitle("");
      setDescription("");
      loadTasks();
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  const toggleStatus = async (task) => {
    try {
      await api.put(`/tasks/${task._id}`, {
        status: task.status === "completed" ? "pending" : "completed"
      });
      loadTasks();
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm(t("tasks.deleteConfirm"))) return;
    try {
      await api.delete(`/tasks/${id}`);
      loadTasks();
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
    color: "var(--color-text)",
    minWidth: 200
  };

  return (
    <div>
      <h1 style={{ color: "var(--color-text)" }}>{t("tasks.title")}</h1>
      <form onSubmit={handleCreate} style={{ marginTop: "1.5rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <input
          placeholder={t("tasks.titlePlaceholder")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder={t("tasks.descPlaceholder")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={inputStyle}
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
          {t("tasks.create")}
        </button>
      </form>
      <ul style={{ listStyle: "none", marginTop: "2rem" }}>
        {tasks.map((task) => (
          <li
            key={task._id}
            style={{
              background: "var(--color-surface)",
              padding: "1rem",
              borderRadius: "8px",
              marginBottom: "0.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              border: "1px solid var(--color-border)"
            }}
          >
            <div>
              <span
                style={{
                  textDecoration: task.status === "completed" ? "line-through" : "none",
                  color: task.status === "completed" ? "var(--color-text-muted)" : "var(--color-text)"
                }}
              >
                {task.title}
              </span>
              {task.description && (
                <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
                  {task.description}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                onClick={() => toggleStatus(task)}
                style={{
                  background: task.status === "completed" ? "var(--color-text-muted)" : "var(--color-primary)",
                  color: "white",
                  border: "none",
                  padding: "0.4rem 0.8rem",
                  borderRadius: "6px",
                  fontSize: "0.85rem"
                }}
              >
                {task.status === "completed" ? t("tasks.pending") : t("tasks.complete")}
              </button>
              <button
                onClick={() => handleDelete(task._id)}
                style={{
                  background: "#d32f2f",
                  color: "white",
                  border: "1px solid #b71c1c",
                  padding: "0.4rem 0.8rem",
                  borderRadius: "6px",
                  fontSize: "0.85rem",
                  fontWeight: 700
                }}
              >
                {t("tasks.delete")}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {tasks.length === 0 && (
        <p style={{ color: "var(--color-text-muted)", marginTop: "1rem" }}>{t("tasks.empty")}</p>
      )}
    </div>
  );
}
