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
    <div>
      <h1 style={{ color: "var(--color-text)" }}>{t("feed.title")}</h1>
      <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
        <button
          onClick={() => setTab("public")}
          style={{
            background: tab === "public" ? "var(--color-primary)" : "var(--color-surface)",
            color: tab === "public" ? "white" : "var(--color-text)",
            border: tab === "public" ? "none" : "1px solid var(--color-border)",
            padding: "0.5rem 1rem",
            borderRadius: "8px"
          }}
        >
          {t("feed.public")}
        </button>
        {user?.coupleId && (
          <button
            onClick={() => setTab("mine")}
            style={{
              background: tab === "mine" ? "var(--color-primary)" : "var(--color-surface)",
              color: tab === "mine" ? "white" : "var(--color-text)",
              border: tab === "mine" ? "none" : "1px solid var(--color-border)",
              padding: "0.5rem 1rem",
              borderRadius: "8px"
            }}
          >
            {t("feed.myPosts")}
          </button>
        )}
      </div>

      {user?.coupleId && tab === "mine" && (
        <form onSubmit={handleCreate} style={{ marginTop: "1.5rem" }}>
          <textarea
            placeholder={t("feed.placeholder")}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            style={{
              width: "100%",
              maxWidth: 500,
              padding: "0.75rem",
              borderRadius: "8px",
              border: "1px solid var(--color-border)",
              background: "var(--color-surface)",
              color: "var(--color-text)",
              resize: "vertical"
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
            {t("feed.post")}
          </button>
        </form>
      )}

      <div style={{ marginTop: "2rem" }}>
        {list.map((post) => (
          <div
            key={post._id}
            style={{
              background: "var(--color-surface)",
              padding: "1.5rem",
              borderRadius: "12px",
              marginBottom: "1rem",
              maxWidth: 600,
              border: "1px solid var(--color-border)"
            }}
          >
            <div style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", marginBottom: "0.5rem" }}>
              {post.coupleId ? t("feed.couple") : t("feed.publication")}
            </div>
            <p style={{ color: "var(--color-text)" }}>{post.content}</p>
            <div style={{ marginTop: "1rem", display: "flex", gap: "1rem", alignItems: "center" }}>
              <button
                onClick={() => toggleLike(post._id)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: post.likes?.some((l) => String(l._id || l) === String(user?._id)) ? "#e88a9d" : "var(--color-text-muted)"
                }}
              >
                ❤️ {post.likes?.length || 0}
              </button>
            </div>
          </div>
        ))}
      </div>
      {list.length === 0 && (
        <p style={{ color: "var(--color-text-muted)", marginTop: "1rem" }}>{t("feed.empty")}</p>
      )}
    </div>
  );
}
