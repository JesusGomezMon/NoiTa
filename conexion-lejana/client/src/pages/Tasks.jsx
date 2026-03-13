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

  if (loading) return <div className="animate" style={{ color: "var(--ink)" }}>{t("common.loading")}</div>;

  const tagDone = t("tasks.complete") === "Completar" ? "Hecho" : "Done";
  const tagPending = t("tasks.pending") === "Pendiente" ? "Pendiente" : "Pending";

  return (
    <div className="animate">
      <div className="section-header">
        <h1 className="section-title">{t("tasks.title")}</h1>
      </div>
      <div className="card">
        <form onSubmit={handleCreate} className="input-group" style={{ flexWrap: "wrap", marginBottom: "1rem" }}>
          <input
            className="field"
            placeholder={t("tasks.titlePlaceholder")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ minWidth: 200 }}
          />
          <input
            className="field"
            placeholder={t("tasks.descPlaceholder")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ minWidth: 180 }}
          />
          <button type="submit" className="btn-primary">
            {t("tasks.create")}
          </button>
        </form>
        <div className="divider" />
        <ul style={{ listStyle: "none" }}>
          {tasks.map((task) => (
            <li key={task._id} className="task-item" style={{ paddingRight: 0 }}>
              <div
                className={`task-check ${task.status === "completed" ? "done" : ""}`}
                onClick={() => toggleStatus(task)}
                onKeyDown={(e) => e.key === "Enter" && toggleStatus(task)}
                role="button"
                tabIndex={0}
              />
              <div style={{ flex: 1 }}>
                <span className={`task-text ${task.status === "completed" ? "done" : ""}`}>{task.title}</span>
                {task.description && (
                  <div style={{ fontSize: "0.8rem", color: "var(--ink-light)", marginTop: "0.2rem" }}>{task.description}</div>
                )}
              </div>
              <span className={`task-tag ${task.status === "completed" ? "tag-done" : "tag-pending"}`}>
                {task.status === "completed" ? tagDone : tagPending}
              </span>
              <button
                type="button"
                className="btn-delete"
                onClick={() => handleDelete(task._id)}
              >
                {t("tasks.delete")}
              </button>
            </li>
          ))}
        </ul>
        {tasks.length === 0 && (
          <p style={{ color: "var(--ink-light)", marginTop: "1rem", fontSize: "0.9rem" }}>{t("tasks.empty")}</p>
        )}
      </div>
    </div>
  );
}
