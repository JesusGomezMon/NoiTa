import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();
  const [couple, setCouple] = useState(null);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchEmail, setSearchEmail] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        if (user?.coupleId) {
          const [coupleRes, statsRes] = await Promise.all([
            api.get("/couples/me"),
            api.get("/statistics").catch(() => ({ data: null }))
          ]);
          setCouple(coupleRes.data);
          setStats(statsRes.data);
        } else {
          const reqRes = await api.get("/couples/requests").catch(() => ({ data: [] }));
          setRequests(reqRes.data || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.coupleId]);

  if (loading) return <div style={{ color: "var(--color-text)" }}>{t("dashboard.loading")}</div>;

  const handleSearch = async () => {
    if (searchEmail.length < 2) return;
    try {
      const { data } = await api.get(`/users/search?email=${encodeURIComponent(searchEmail)}`);
      setSearchResults(data);
    } catch (e) {
      setSearchResults([]);
    }
  };

  const sendRequest = async (toUserId) => {
    try {
      await api.post("/couples/request", { toUserId });
      setSearchResults((prev) => prev.filter((u) => u._id !== toUserId));
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  if (!user?.coupleId) {
    return (
      <div>
        <h1 style={{ color: "var(--color-text)" }}>{t("dashboard.welcome")}, {user?.name}</h1>
        <p style={{ marginTop: "1rem", color: "var(--color-text-muted)" }}>
          {t("dashboard.noPartner")}
        </p>
        <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.5rem" }}>
          <input
            type="email"
            placeholder={t("dashboard.searchPlaceholder")}
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            style={{
              padding: "0.6rem",
              borderRadius: "8px",
              border: "1px solid var(--color-border)",
              background: "var(--color-surface)",
              color: "var(--color-text)",
              minWidth: 200
            }}
          />
          <button
            onClick={handleSearch}
            style={{
              background: "var(--color-primary)",
              color: "white",
              border: "none",
              padding: "0.6rem 1.2rem",
              borderRadius: "8px"
            }}
          >
            {t("dashboard.search")}
          </button>
        </div>
        {searchResults.length > 0 && (
          <div style={{ marginTop: "1rem" }}>
            {searchResults.map((u) => (
              <div
                key={u._id}
                style={{
                  background: "var(--color-surface)",
                  padding: "0.75rem",
                  borderRadius: "8px",
                  marginTop: "0.5rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  border: "1px solid var(--color-border)"
                }}
              >
                <span style={{ color: "var(--color-text)" }}>{u.name} ({u.email})</span>
                <button
                  onClick={() => sendRequest(u._id)}
                  style={{
                    background: "var(--color-primary)",
                    color: "white",
                    border: "none",
                    padding: "0.4rem 0.8rem",
                    borderRadius: "6px"
                  }}
                >
                  {t("dashboard.sendRequest")}
                </button>
              </div>
            ))}
          </div>
        )}
        {requests.length > 0 && (
          <div style={{ marginTop: "2rem" }}>
            <h2 style={{ color: "var(--color-text)" }}>{t("dashboard.pendingRequests")}</h2>
            {requests.map((r) => (
              <div
                key={r._id}
                style={{
                  background: "var(--color-surface)",
                  padding: "1rem",
                  borderRadius: "8px",
                  marginTop: "0.5rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  border: "1px solid var(--color-border)"
                }}
              >
                <span style={{ color: "var(--color-text)" }}>{r.fromUserId?.name} {t("dashboard.sentRequest")}</span>
                <button
                  onClick={async () => {
                    const { data } = await api.post("/couples/accept", { requestId: r._id });
                    updateUser({ coupleId: data._id });
                  }}
                  style={{
                    background: "var(--color-primary)",
                    color: "white",
                    border: "none",
                    padding: "0.5rem 1rem",
                    borderRadius: "6px"
                  }}
                >
                  {t("dashboard.accept")}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const partner = couple?.user1?._id === user._id ? couple?.user2 : couple?.user1;

  return (
    <div>
      <h1 style={{ color: "var(--color-text)" }}>{t("dashboard.hello")}, {user?.name}</h1>
      <p style={{ color: "var(--color-text-muted)", marginTop: "0.5rem" }}>
        {t("dashboard.connectedWith")} {partner?.name}
      </p>

      {stats && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "1rem",
            marginTop: "2rem"
          }}
        >
          <Link
            to="/statistics"
            style={{
              background: "var(--color-surface)",
              padding: "1.5rem",
              borderRadius: "12px",
              textAlign: "center",
              border: "1px solid var(--color-border)"
            }}
          >
            <div style={{ fontSize: "2rem", color: "#e88a9d" }}>{stats.daysTogether}</div>
            <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("dashboard.daysTogether")}</div>
          </Link>
          <Link
            to="/tasks"
            style={{
              background: "var(--color-surface)",
              padding: "1.5rem",
              borderRadius: "12px",
              textAlign: "center",
              border: "1px solid var(--color-border)"
            }}
          >
            <div style={{ fontSize: "2rem", color: "#e88a9d" }}>{stats.tasksCompleted}</div>
            <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("dashboard.tasksCompleted")}</div>
          </Link>
          <Link
            to="/goals"
            style={{
              background: "var(--color-surface)",
              padding: "1.5rem",
              borderRadius: "12px",
              textAlign: "center",
              border: "1px solid var(--color-border)"
            }}
          >
            <div style={{ fontSize: "2rem", color: "#e88a9d" }}>{stats.goalsAchieved}</div>
            <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("dashboard.goalsAchieved")}</div>
          </Link>
          <Link
            to="/surprises"
            style={{
              background: "var(--color-surface)",
              padding: "1.5rem",
              borderRadius: "12px",
              textAlign: "center",
              border: "1px solid var(--color-border)"
            }}
          >
            <div style={{ fontSize: "2rem", color: "#e88a9d" }}>{stats.surpriseMessagesSent}</div>
            <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{t("dashboard.surpriseMessages")}</div>
          </Link>
        </div>
      )}

      <div style={{ marginTop: "2rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <Link
          to="/tasks"
          style={{
            background: "var(--color-primary)",
            color: "white",
            padding: "0.75rem 1.5rem",
            borderRadius: "8px",
            fontWeight: 600
          }}
        >
          {t("dashboard.viewTasks")}
        </Link>
        <Link
          to="/goals"
          style={{
            background: "var(--color-accent)",
            color: "var(--color-text)",
            padding: "0.75rem 1.5rem",
            borderRadius: "8px",
            fontWeight: 600,
            border: "1px solid var(--color-border)"
          }}
        >
          {t("dashboard.viewGoals")}
        </Link>
        <Link
          to="/feed"
          style={{
            background: "var(--color-surface)",
            color: "var(--color-text)",
            padding: "0.75rem 1.5rem",
            borderRadius: "8px",
            border: "1px solid var(--color-border)"
          }}
        >
          Feed
        </Link>
      </div>
    </div>
  );
}
