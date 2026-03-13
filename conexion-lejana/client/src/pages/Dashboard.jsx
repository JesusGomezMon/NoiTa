import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

export default function Dashboard() {
  const { user, refreshProfile } = useAuth();
  const { t } = useLanguage();
  const [couple, setCouple] = useState(null);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [posts, setPosts] = useState([]);
  const [surprises, setSurprises] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchEmail, setSearchEmail] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        if (user?.coupleId) {
          const [coupleRes, statsRes, tasksRes, goalsRes, postsRes, surprisesRes, badgesRes] = await Promise.all([
            api.get("/couples/me"),
            api.get("/statistics").catch(() => ({ data: null })),
            api.get("/tasks").catch(() => ({ data: [] })),
            api.get("/goals").catch(() => ({ data: [] })),
            api.get("/posts/public").catch(() => ({ data: [] })),
            api.get("/surprises").catch(() => ({ data: [] })),
            api.get("/badges").catch(() => ({ data: [] }))
          ]);
          setCouple(coupleRes.data);
          setStats(statsRes.data);
          setTasks(tasksRes.data || []);
          setGoals(goalsRes.data || []);
          setPosts(postsRes.data || []);
          setSurprises(surprisesRes.data || []);
          setBadges(badgesRes.data || []);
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

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await api.post("/tasks", { title: newTaskTitle.trim() });
      setNewTaskTitle("");
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  const toggleTask = async (task) => {
    try {
      await api.put(`/tasks/${task._id}`, {
        status: task.status === "completed" ? "pending" : "completed"
      });
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    try {
      await api.post("/posts", { content: newPostContent.trim() });
      setNewPostContent("");
      const { data } = await api.get("/posts/public");
      setPosts(data);
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  const toggleLike = async (postId) => {
    try {
      await api.post(`/posts/${postId}/like`);
      const { data } = await api.get("/posts/public");
      setPosts(data);
    } catch (e) {
      console.error(e);
    }
  };

  const openSurprise = async (id) => {
    try {
      await api.put(`/surprises/${id}/open`);
      const { data } = await api.get("/surprises");
      setSurprises(data);
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  if (loading) return <div className="animate" style={{ color: "var(--ink)" }}>{t("dashboard.loading")}</div>;

  if (!user?.coupleId) {
    return (
      <div className="animate">
        <div className="hero">
          <div className="hero-text">
            <h1>{t("dashboard.welcome")}, <em>{user?.name}</em></h1>
            <p>{t("dashboard.noPartner")}</p>
          </div>
        </div>
        <div className="card" style={{ maxWidth: 500 }}>
          <div className="card-title">{t("dashboard.searchPlaceholder")}</div>
          <div className="input-group" style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
            <input
              type="email"
              className="field"
              placeholder={t("dashboard.searchPlaceholder")}
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <button type="button" className="btn-primary" onClick={handleSearch}>
              {t("dashboard.search")}
            </button>
          </div>
          {searchResults.length > 0 && (
            <div style={{ marginTop: "1rem" }}>
              {searchResults.map((u) => (
                <div key={u._id} className="profile-card" style={{ marginBottom: "0.5rem" }}>
                  <div className="profile-info">
                    <strong>{u.name}</strong>
                    <small>{u.email}</small>
                  </div>
                  <button type="button" className="btn-primary" onClick={() => sendRequest(u._id)}>
                    {t("dashboard.sendRequest")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        {requests.length > 0 && (
          <div className="card" style={{ maxWidth: 500, marginTop: "1.5rem" }}>
            <div className="card-title">{t("dashboard.pendingRequests")}</div>
            {requests.map((r) => (
              <div key={r._id} className="profile-card" style={{ marginBottom: "0.5rem" }}>
                <div className="profile-info">
                  <strong>{r.fromUserId?.name}</strong>
                  <small>{t("dashboard.sentRequest")}</small>
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={async () => {
                    await api.post("/couples/accept", { requestId: r._id });
                    await refreshProfile();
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
  const receivedSurprises = surprises.filter((s) => s.receiverId?._id === user._id);
  const badgesList = Array.isArray(badges) ? badges : (badges?.all || badges?.earned || []);
  const badgesCount = stats?.badgesCount ?? (Array.isArray(badges) ? badges.length : badgesList.filter((b) => b.earned).length);

  return (
    <div>
      {/* Hero */}
      <div className="hero animate d1">
        <div className="hero-text">
          <h1>{t("dashboard.hello")}, <em>{user?.name}</em></h1>
          <p>{t("dashboard.connectedWith")} <strong style={{ color: "var(--ink-mid)" }}>{partner?.name}</strong></p>
          <div style={{ marginTop: "1.2rem", display: "flex", gap: "0.75rem" }}>
            <Link to="/tasks" className="btn-primary">{t("dashboard.viewTasks")}</Link>
            <Link to="/goals" className="btn-ghost">{t("dashboard.viewGoals")}</Link>
          </div>
        </div>
        <div className="heart-badge animate d2">
          <div className="days">{stats?.daysTogether ?? 0}</div>
          <div className="days-label">{t("dashboard.daysTogether")}</div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid animate d2">
        <Link to="/tasks" className="stat-card">
          <div className="num">{stats?.tasksCompleted ?? 0}</div>
          <div className="label">{t("dashboard.tasksCompleted")}</div>
        </Link>
        <Link to="/goals" className="stat-card">
          <div className="num">{stats?.goalsAchieved ?? 0}</div>
          <div className="label">{t("dashboard.goalsAchieved")}</div>
        </Link>
        <Link to="/surprises" className="stat-card">
          <div className="num">{stats?.surpriseMessagesSent ?? 0}</div>
          <div className="label">{t("dashboard.surpriseMessages")}</div>
        </Link>
        <Link to="/badges" className="stat-card">
          <div className="num">{badgesCount}</div>
          <div className="label">{t("nav.badges")}</div>
        </Link>
      </div>

      {/* Three columns: Tasks | Goals | Surprises+Badges */}
      <div className="three-col">
        <div className="card animate d3">
          <div className="card-title">{t("nav.tasks")}</div>
          <div className="page-label">{t("nav.tasks")}</div>
          {tasks.slice(0, 5).map((task) => (
            <div key={task._id} className="task-item">
              <div
                className={`task-check ${task.status === "completed" ? "done" : ""}`}
                onClick={() => toggleTask(task)}
                onKeyDown={(e) => e.key === "Enter" && toggleTask(task)}
                role="button"
                tabIndex={0}
              />
              <span className={`task-text ${task.status === "completed" ? "done" : ""}`}>{task.title}</span>
              <span className={`task-tag ${task.status === "completed" ? "tag-done" : "tag-pending"}`}>
                {task.status === "completed" ? (t("tasks.complete") === "Completar" ? "Hecho" : "Done") : (t("tasks.pending") === "Pendiente" ? "Pendiente" : "Pending")}
              </span>
            </div>
          ))}
          <div className="divider" style={{ marginTop: "0.9rem" }} />
          <form onSubmit={handleCreateTask} style={{ marginTop: "0.9rem", display: "flex", gap: "0.5rem" }}>
            <input
              className="field"
              placeholder={t("tasks.titlePlaceholder")}
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              style={{ fontSize: "0.8rem", padding: "0.5rem 0.75rem" }}
            />
            <button type="submit" className="btn-primary" style={{ padding: "0.5rem 0.9rem", fontSize: "0.8rem", flexShrink: 0 }}>
              +
            </button>
          </form>
        </div>

        <div className="card animate d4">
          <div className="card-title">{t("nav.goals")}</div>
          <div className="page-label">{t("goals.title")}</div>
          {goals.slice(0, 5).map((goal) => {
            const pct = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
            return (
              <div key={goal._id} className="goal-item">
                <div className="goal-header">
                  <span className="goal-name">{goal.title}</span>
                  <span className="goal-nums">{goal.currentAmount} / {goal.targetAmount}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          <Link to="/goals" className="btn-ghost" style={{ width: "100%", marginTop: "1.1rem", justifyContent: "center", fontSize: "0.8rem", textDecoration: "none" }}>
            + {t("goals.title")}
          </Link>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="card animate d5">
            <div className="card-title">{t("nav.surprises")}</div>
            {receivedSurprises.slice(0, 2).map((s) => {
              const canOpen = new Date() >= new Date(s.unlockDate);
              return (
                <div key={s._id} className="surprise-item">
                  <div className="surprise-icon">{s.opened ? "🎁" : canOpen ? "🎁" : "🔒"}</div>
                  <div className="surprise-body">
                    <div className="surprise-from">{t("surprises.from")} {s.senderId?.name}</div>
                    <div className="surprise-status">{s.opened ? s.content : canOpen ? t("surprises.openMessage") : t("surprises.unlocksOn")}</div>
                    <div className="surprise-date">
                      {s.opened ? "✓ " + t("surprises.opened") : canOpen ? "🔓 " + t("surprises.unlock") : "📅 " + new Date(s.unlockDate).toLocaleDateString()}
                    </div>
                  </div>
                  {s.opened ? (
                    <span className="btn-locked">✓</span>
                  ) : canOpen ? (
                    <button type="button" className="btn-open" onClick={() => openSurprise(s._id)}>{t("surprises.openMessage")}</button>
                  ) : (
                    <div className="btn-locked">🔒</div>
                  )}
                </div>
              );
            })}
            <Link to="/surprises" className="btn-primary" style={{ width: "100%", justifyContent: "center", fontSize: "0.8rem", marginTop: "0.75rem", textDecoration: "none" }}>
              + {t("surprises.send")}
            </Link>
          </div>

          <div className="card animate d6">
            <div className="card-title">{t("nav.badges")}</div>
            <div className="badges-grid">
              {badgesList.slice(0, 6).map((badge) => (
                <div key={badge._id} className={`badge-item ${badge.earned ? "" : "locked"}`}>
                  <div className="badge-icon">{badge.icon || "🏅"}</div>
                  <div className="badge-name">{badge.name}</div>
                  <div className="badge-desc">{badge.description}</div>
                </div>
              ))}
            </div>
            <Link to="/badges" className="section-link" style={{ display: "block", marginTop: "0.75rem" }}>Ver todas →</Link>
          </div>
        </div>
      </div>

      {/* Two columns: Feed | Profile */}
      <div className="two-col animate d4">
        <div className="card">
          <div className="section-header">
            <div className="card-title">{t("feed.title")}</div>
            <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
              <span className="chip">{t("feed.public")}</span>
              <Link to="/feed" className="section-link">{t("feed.myPosts")} →</Link>
            </div>
          </div>
          {posts.slice(0, 3).map((post) => (
            <div key={post._id} className="post-item">
              <div className="post-meta">
                <span className="post-badge">{post.coupleId ? t("feed.couple") : t("feed.publication")}</span>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="post-content">{post.content}</p>
              <div className="post-actions">
                <button
                  type="button"
                  className={`like-btn ${post.likes?.some((l) => String(l._id || l) === String(user?._id)) ? "liked" : ""}`}
                  onClick={() => toggleLike(post._id)}
                >
                  ❤️ {post.likes?.length || 0}
                </button>
              </div>
            </div>
          ))}
          <div className="divider" />
          <form onSubmit={handleCreatePost} style={{ marginTop: "0.9rem" }}>
            <textarea
              className="field"
              rows={2}
              placeholder={t("feed.placeholder")}
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              style={{ resize: "none", padding: "0.65rem 0.9rem", width: "100%" }}
            />
            <div style={{ textAlign: "right", marginTop: "0.5rem" }}>
              <button type="submit" className="btn-primary" style={{ fontSize: "0.8rem" }}>
                {t("feed.post")}
              </button>
            </div>
          </form>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="card">
            <div className="card-title">{t("profile.title")}</div>
            <div className="profile-card">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="avatar-img avatar-lg" />
              ) : (
                <div className="avatar-lg">
                  {user?.name ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "?"}
                </div>
              )}
              <div className="profile-info">
                <strong>{user?.name}</strong>
                <small>{user?.email}</small>
              </div>
              <div className="partner-link">
                <small>{t("profile.partner")}</small>
                <strong>{partner?.name || t("profile.noPartner")}</strong>
              </div>
            </div>
            <Link to="/profile" className="btn-ghost" style={{ width: "100%", marginTop: "1rem", justifyContent: "center", fontSize: "0.8rem", textDecoration: "none" }}>
              {t("profile.title")}
            </Link>
          </div>

          <div className="card">
            <div className="card-title">{t("statistics.title")}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.82rem", color: "var(--ink-light)" }}>{t("statistics.daysTogether")}</span>
                <span style={{ fontFamily: "var(--font-serif)", fontSize: "1.2rem", color: "var(--rose-deep)", fontWeight: 600 }}>{stats?.daysTogether ?? 0}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${Math.min(100, (stats?.daysTogether ?? 0) / 3.65)}%` }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.3rem" }}>
                <span style={{ fontSize: "0.82rem", color: "var(--ink-light)" }}>{t("statistics.tasksCompleted")}</span>
                <span style={{ fontFamily: "var(--font-serif)", fontSize: "1.2rem", color: "var(--rose-deep)", fontWeight: 600 }}>{stats?.tasksCompleted ?? 0}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${Math.min(100, ((stats?.tasksCompleted ?? 0) / 20) * 100)}%` }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.3rem" }}>
                <span style={{ fontSize: "0.82rem", color: "var(--ink-light)" }}>{t("statistics.surpriseMessages")}</span>
                <span style={{ fontFamily: "var(--font-serif)", fontSize: "1.2rem", color: "var(--rose-deep)", fontWeight: 600 }}>{stats?.surpriseMessagesSent ?? 0}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${Math.min(100, ((stats?.surpriseMessagesSent ?? 0) / 10) * 100)}%` }} />
              </div>
            </div>
            <div style={{ marginTop: "1rem", textAlign: "center" }}>
              <Link to="/statistics" className="section-link">{t("statistics.title")} →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
