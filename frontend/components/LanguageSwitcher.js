"use client";
import { useLanguage } from "../lib/LanguageContext";
import { languageNames } from "../lib/translations";

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value)}
      aria-label="Choose language"
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: 13,
        fontWeight: 600,
        padding: "7px 10px",
        borderRadius: 8,
        border: "1.5px solid var(--line)",
        background: "var(--paper-raised)",
        color: "var(--ink)",
        cursor: "pointer",
      }}
    >
      {Object.entries(languageNames).map(([code, name]) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  );
}
