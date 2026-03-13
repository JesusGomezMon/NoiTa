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

  if (loading) return <div className="animate" style={{ color: "var(--ink)" }}>{t("common.loading")}</div>;

  if (!user?.coupleId) {
    return (
      <div className="animate">
        <div className="section-header">
          <h1 className="section-title">{t("surprises.title")}</h1>
        </div>
        <div className="card">
          <p style={{ color: "var(--ink-light)" }}>{t("surprises.needPartner")}</p>
        </div>
      </div>
    );
  }

  const received = surprises.filter((s) => s.receiverId?._id === user._id);
  const sent = surprises.filter((s) => s.senderId?._id === user._id);

  return (
    <div className="animate">
      <div className="section-header">
        <h1 className="section-title">{t("surprises.title")}</h1>
      </div>
      <p style={{ color: "var(--ink-light)", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
        {t("surprises.description")}
      </p>

      <div className="two-col">
        <div className="card">
          <div className="card-title">{t("surprises.received")}</div>
          {received.map((s) => {
            const canOpen = new Date() >= new Date(s.unlockDate);
            return (
              <div key={s._id} className="surprise-item">
                <div className="surprise-icon">{s.opened ? "🎁" : canOpen ? "🎁" : "🔒"}</div>
                <div className="surprise-body">
                  <div className="surprise-from">{t("surprises.from")} {s.senderId?.name}</div>
                  <div className="surprise-status">
                    {s.opened ? s.content : canOpen ? t("surprises.openMessage") : t("surprises.unlocksOn") + " " + new Date(s.unlockDate).toLocaleDateString()}
                  </div>
                </div>
                {s.opened ? (
                  <span className="btn-locked">✓</span>
                ) : canOpen ? (
                  <button type="button" className="btn-open" onClick={() => openSurprise(s._id)}>
                    {t("surprises.openMessage")}
                  </button>
                ) : (
                  <div className="btn-locked">🔒</div>
                )}
              </div>
            );
          })}
          {received.length === 0 && <p style={{ color: "var(--ink-light)", fontSize: "0.9rem" }}>—</p>}
        </div>

        <div>
          <div className="card" style={{ marginBottom: "1rem" }}>
            <div className="card-title">{t("surprises.sent")}</div>
            {sent.map((s) => (
              <div key={s._id} className="surprise-item">
                <div className="surprise-icon">📤</div>
                <div className="surprise-body">
                  <div className="surprise-from">{t("surprises.to")} {s.receiverId?.name}</div>
                  <div className="surprise-status">{s.opened ? t("surprises.opened") : new Date(s.unlockDate).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
            {sent.length === 0 && <p style={{ color: "var(--ink-light)", fontSize: "0.9rem" }}>—</p>}
          </div>

          <div className="card">
            <div className="card-title">+ {t("surprises.send")}</div>
            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <textarea
                className="field"
                placeholder={t("surprises.placeholder")}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                style={{ resize: "vertical", padding: "0.75rem" }}
              />
              <input
                type="datetime-local"
                className="field"
                value={unlockDate}
                onChange={(e) => setUnlockDate(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary">
                {t("surprises.send")}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
