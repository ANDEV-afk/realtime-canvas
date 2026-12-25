"use client";
import { useSyncExternalStore } from "react";
const fallback = new Map<string, string>();
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("cb-settings", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("cb-settings", update);
  };
}
export function usePreference(key: string, enabled: string) {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) === enabled;
      } catch {
        return fallback.get(key) === enabled;
      }
    },
    () => false,
  );
}
export function savePreference(key: string, value: string) {
  fallback.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {}
  window.dispatchEvent(new Event("cb-settings"));
}
