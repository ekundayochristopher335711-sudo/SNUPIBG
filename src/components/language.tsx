"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import bulgarian from "@/content/bulgarian.json";

export type Language = "en" | "bg";
const phrases: Record<string, string> = bulgarian;
const Locale = createContext<Language>("en");

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  useEffect(() => {
    function read() {
      let next: Language = document.documentElement.lang === "bg" ? "bg" : "en";
      try { next = localStorage.getItem("snupi-language") === "bg" ? "bg" : "en"; } catch {}
      document.documentElement.lang = next;
      setLanguage(next);
    }
    function sync(event: StorageEvent) { if (event.key === "snupi-language") read(); }
    read();
    window.addEventListener("snupi:language", read);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("snupi:language", read);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return <Locale.Provider value={language}>{children}</Locale.Provider>;
}

export function selectLanguage(value: Language) {
  document.documentElement.lang = value;
  try { localStorage.setItem("snupi-language", value); } catch {}
  window.dispatchEvent(new Event("snupi:language"));
}
export function useLanguage() { return useContext(Locale); }
export function Words({ children }: { children: string }) {
  return useLanguage() === "bg" ? phrases[children] ?? children : children;
}
