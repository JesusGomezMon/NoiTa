import { useLanguage } from "../context/LanguageContext";

export default function LanguageToggle() {
  const { lang, toggleLang } = useLanguage();
  return (
    <button
      type="button"
      className="nav-lang"
      onClick={toggleLang}
      style={{
        position: "fixed",
        top: "1rem",
        right: "1rem",
        zIndex: 1000
      }}
    >
      {lang === "es" ? "EN" : "ES"}
    </button>
  );
}
