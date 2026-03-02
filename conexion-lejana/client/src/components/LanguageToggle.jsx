import { useLanguage } from "../context/LanguageContext";

export default function LanguageToggle() {
  const { lang, toggleLang } = useLanguage();
  return (
    <button
      onClick={toggleLang}
      style={{
        position: "fixed",
        top: "1rem",
        right: "1rem",
        background: "var(--color-accent)",
        border: "1px solid var(--color-border)",
        color: "var(--color-text)",
        padding: "0.4rem 0.8rem",
        borderRadius: "8px",
        fontSize: "0.9rem",
        zIndex: 1000
      }}
    >
      {lang === "es" ? "EN" : "ES"}
    </button>
  );
}
