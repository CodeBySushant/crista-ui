"use client";

import { useEffect } from "react";

/** Follows theme changes made in the parent page (same-origin storage events). */
export function ThemeSync() {
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "theme") document.documentElement.classList.toggle("dark", e.newValue !== "light");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}
