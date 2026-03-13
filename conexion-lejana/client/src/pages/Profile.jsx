import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

const MAX_SIZE = 300;
const QUALITY = 0.85;

function resizeImageToBase64(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let { width, height } = img;
      if (width > MAX_SIZE || height > MAX_SIZE) {
        const ratio = Math.min(MAX_SIZE / width, MAX_SIZE / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", QUALITY);
      resolve(dataUrl);
    };
    img.onerror = () => reject(new Error("No se pudo cargar la imagen"));
    img.src = URL.createObjectURL(file);
  });
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();
  const [partner, setPartner] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user?.coupleId) {
      api.get("/couples/me").then(({ data }) => {
        const p = data?.user1?._id === user._id ? data?.user2 : data?.user1;
        setPartner(p);
      }).catch(() => {});
    }
  }, [user?.coupleId, user?._id]);

  const initials = user?.name ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "?";
  const partnerName = partner?.name ?? (user?.coupleId ? t("profile.connected") : t("profile.noPartner"));

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setError(null);
    setUploading(true);
    try {
      const dataUrl = await resizeImageToBase64(file);
      const { data } = await api.put("/auth/profile", { avatar: dataUrl });
      updateUser({ avatar: data.avatar });
    } catch (err) {
      setError(err.response?.data?.message || "Error al subir la foto");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemovePhoto = async () => {
    setError(null);
    setUploading(true);
    try {
      const { data } = await api.put("/auth/profile", { avatar: null });
      updateUser({ avatar: data.avatar });
    } catch (err) {
      setError(err.response?.data?.message || "Error al quitar la foto");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="animate">
      <div className="section-header">
        <h1 className="section-title">{t("profile.title")}</h1>
      </div>
      <div className="card">
        <div className="profile-card">
          <div className="avatar-wrapper">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="avatar-img avatar-lg" />
            ) : (
              <div className="avatar-lg">{initials}</div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <div className="avatar-actions">
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? "..." : t("profile.changePhoto")}
              </button>
              {user?.avatar && (
                <button
                  type="button"
                  className="btn-ghost btn-sm btn-text"
                  onClick={handleRemovePhoto}
                  disabled={uploading}
                >
                  {t("profile.removePhoto")}
                </button>
              )}
            </div>
          </div>
          <div className="profile-info">
            <strong>{user?.name}</strong>
            <small>{user?.email}</small>
          </div>
          <div className="partner-link">
            <small>{t("profile.partner")}</small>
            <strong>{partnerName}</strong>
          </div>
        </div>
        {error && <p className="auth-error" style={{ marginTop: "1rem" }}>{error}</p>}
      </div>
    </div>
  );
}
