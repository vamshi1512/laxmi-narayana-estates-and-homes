"use client";
import { useEffect } from "react";
export function PwaRegistration() {
  useEffect(() => {
    if (
      "serviceWorker" in navigator &&
      (location.protocol === "https:" ||
        location.hostname === "127.0.0.1" ||
        location.hostname === "localhost")
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* Normal browsing stays functional without installation support. */
      });
    }
  }, []);
  return null;
}
