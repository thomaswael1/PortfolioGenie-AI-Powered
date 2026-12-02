// src/hooks/useLocalStorage.js
// Part 6 — Local Persistence hook.
// Drop-in replacement for useState that survives a page refresh.
//
//   const [draft, setDraft, clearDraft] = useLocalStorage("portfolio-preview:v2", {});

import { useCallback, useEffect, useRef, useState } from "react";

function read(key, initialValue) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? initialValue : JSON.parse(raw);
  } catch {
    return initialValue;
  }
}

export default function useLocalStorage(key, initialValue, { debounceMs = 300 } = {}) {
  const [value, setValue] = useState(() => {
    const initial = typeof initialValue === "function" ? initialValue() : initialValue;
    return read(key, initial);
  });
  const [error, setError] = useState(null);
  const timer = useRef(null);

  // Debounced write so typing in the form does not hit storage on every keystroke.
  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        setError(null);
      } catch (err) {
        // Quota exceeded (large images / PDF) or storage blocked.
        setError(err);
      }
    }, debounceMs);
    return () => window.clearTimeout(timer.current);
  }, [key, value, debounceMs]);

  // Keep several tabs in sync.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== key || event.storageArea !== window.localStorage) return;
      try { setValue(event.newValue === null ? initialValue : JSON.parse(event.newValue)); } catch { /* ignore */ }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const clear = useCallback(() => {
    try { window.localStorage.removeItem(key); } catch { /* ignore */ }
    setValue(typeof initialValue === "function" ? initialValue() : initialValue);
  }, [key, initialValue]);

  return [value, setValue, clear, error];
}
