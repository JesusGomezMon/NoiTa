import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

export default function Feed() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [content, setContent] = useState("");
  const [tab, setTab] = useState("public");

  useEffect(() => {
    loadPosts();
  }, [tab]);

  const loadPosts = async () => {
    try {
      if (tab === "public") {
        const { data } = await api.get("/posts/public");
        setPosts(data);
      } else {
        const { data } = await api.get("/posts");
        setMyPosts(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      await api.post("/posts", { content: content.trim() });
      setContent("");
      loadPosts();
    } catch (e) {
      alert(e.response?.data?.message || "Error");
    }
  };

  const toggleLike = async (postId) => {
    try {
      await api.post(`/posts/${postId}/like`);
      loadPosts();
    } catch (e) {
      console.error(e);
    }
  };

  const list = tab === "public" ? posts : myPosts;

  return (
    <div className="animate">
      <div className="section-header">
        <h1 className="section-title">{t("feed.title")}</h1>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <button
            type="button"
            className={tab === "public" ? "btn-primary" : "btn-ghost"}
            onClick={() => setTab("public")}
            style={{ fontSize: "0.8rem" }}
          >
            {t("feed.public")}
          </button>
          {user?.coupleId && (
            <button
              type="button"
              className={tab === "mine" ? "btn-primary" : "btn-ghost"}
              onClick={() => setTab("mine")}
              style={{ fontSize: "0.8rem" }}
            >
              {t("feed.myPosts")}
            </button>
          )}
        </div>
      </div>
      <div className="card">
        {user?.coupleId && tab === "mine" && (
          <form onSubmit={handleCreate} style={{ marginBottom: "1.5rem" }}>
            <textarea
              className="field"
              placeholder={t("feed.placeholder")}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              style={{ width: "100%", resize: "vertical", padding: "0.75rem" }}
            />
            <button type="submit" className="btn-primary" style={{ marginTop: "0.5rem" }}>
              {t("feed.post")}
            </button>
          </form>
        )}
        {list.map((post) => (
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
        {list.length === 0 && (
          <p style={{ color: "var(--ink-light)", fontSize: "0.9rem" }}>{t("feed.empty")}</p>
        )}
      </div>
    </div>
  );
}
