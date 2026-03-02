import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

export default function SurpriseMessages() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [surprises, setSurprises] = useState([]);
  const [content, setContent] = useState("");
  const [unlockDate, setUnlockDate] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSurprises();
  }, []);

  const loadSurprises = async () => {
    try {
      const { data } = await api.get("/surprises");
      setSurprises(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!content.trim() || !unlockDate) return;
    try {
      await api.post("/surprises", { content: content.trim(), unlockDate });
      setContent("");
      setUnlockDate("");
      loadSurprises();
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  const openSurprise = async (id) => {
    try {
      await api.put(`/surprises/${id}/open`);
      loadSurprises();
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  if (loading) return <div style={{ color: "var(--color-text)" }}>{t("common.loading")}</div>;

  if (!user?.coupleId) {
    return (
      <div>
        <h1 style={{ color: "var(--color-text)" }}>{t("surprises.title")}</h1>
        <p style={{ color: "var(--color-text-muted)", marginTop: "1rem" }}>{t("surprises.needPartner")}</p>
      </div>
    );
  }

  const received = surprises.filter((s) => s.receiverId?._id === user._id);
  const sent = surprises.filter((s) => s.senderId?._id === user._id);

  return (
    <div>
      <h1 style={{ color: "var(--color-text)" }}>{t("surprises.title")}</h1>
      <p style={{ color: "var(--color-text-muted)", marginTop: "0.5rem" }}>
        {t("surprises.description")}
      </p>

      <form onSubmit={handleCreate} style={{ marginTop: "1.5rem" }}>
        <textarea
          placeholder={t("surprises.placeholder")}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          style={{
            width: "100%",
            maxWidth: 400,
            padding: "0.75rem",
            borderRadius: "8px",
            border: "1px solid var(--color-border)",
            background: "var(--color-surface)",
            color: "var(--color-text)",
            resize: "vertical"
          }}
        />
        <input
          type="datetime-local"
          value={unlockDate}
          onChange={(e) => setUnlockDate(e.target.value)}
          required
          style={{
            display: "block",
            marginTop: "0.5rem",
            padding: "0.5rem",
            borderRadius: "8px",
            border: "1px solid var(--color-border)",
            background: "var(--color-surface)",
            color: "var(--color-text)"
          }}
        />
        <button
          type="submit"
          style={{
            marginTop: "0.5rem",
            background: "var(--color-primary)",
            color: "white",
            border: "none",
            padding: "0.5rem 1rem",
            borderRadius: "8px"
          }}
        >
          {t("surprises.send")}
        </button>
      </form>

      <h2 style={{ marginTop: "2rem", fontSize: "1.1rem", color: "var(--color-text)" }}>{t("surprises.received")}</h2>
      {received.map((s) => {
        const canOpen = new Date() >= new Date(s.unlockDate);
        return (
          <div
            key={s._id}
            style={{
              background: "var(--color-surface)",
              padding: "1rem",
              borderRadius: "8px",
              marginTop: "0.5rem",
              maxWidth: 400,
              border: "1px solid var(--color-border)"
            }}
          >
            {s.opened ? (
              <p style={{ color: "var(--color-text)" }}>{s.content}</p>
            ) : canOpen ? (
              <div>
                <p style={{ color: "var(--color-text-muted)", marginBottom: "0.5rem" }}>{t("surprises.from")} {s.senderId?.name}</p>
                <button
                  onClick={() => openSurprise(s._id)}
                  style={{
                    background: "var(--color-primary)",
                    color: "white",
                    border: "none",
                    padding: "0.5rem 1rem",
                    borderRadius: "8px"
                  }}
                >
                  {t("surprises.openMessage")}
                </button>
              </div>
            ) : (
              <p style={{ color: "var(--color-text-muted)" }}>
                {t("surprises.unlocksOn")} {new Date(s.unlockDate).toLocaleDateString()}
              </p>
            )}
          </div>
        );
      })}

      <h2 style={{ marginTop: "2rem", fontSize: "1.1rem", color: "var(--color-text)" }}>{t("surprises.sent")}</h2>
      {sent.map((s) => (
        <div
          key={s._id}
          style={{
            background: "var(--color-surface)",
            padding: "1rem",
            borderRadius: "8px",
            marginTop: "0.5rem",
            maxWidth: 400,
            border: "1px solid var(--color-border)"
          }}
        >
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>{t("surprises.to")} {s.receiverId?.name}</p>
          <p style={{ color: "var(--color-text)" }}>{s.opened ? t("surprises.opened") : `${t("surprises.unlock")}: ${new Date(s.unlockDate).toLocaleDateString()}`}</p>
        </div>
      ))}
    </div>
  );
}
