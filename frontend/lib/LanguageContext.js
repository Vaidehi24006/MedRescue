"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "./translations";

const LanguageContext = createContext({
  lang: "en",
  setLang: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("medrescue_lang");
    if (saved && translations[saved]) {
      setLangState(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function setLang(newLang) {
    setLangState(newLang);
    window.localStorage.setItem("medrescue_lang", newLang);
  }

  function t(key, params = {}) {
    let value = translations[lang]?.[key] ?? translations.en[key] ?? key;
    return value.replace(/\{(\w+)\}/g, (_, param) => params[param] ?? `{${param}}`);
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
