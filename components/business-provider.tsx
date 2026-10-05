"use client";
import { createContext, useContext } from "react";
import { business as defaults, whatsapp as makeWhatsApp } from "@/lib/contact";
import type { Settings } from "@/lib/types";
import { contactFromSettings } from "@/lib/contact";
const Context = createContext<Settings>({
  tagline: "Trust Builds Better Tomorrows",
  notice: "",
});
export function BusinessProvider({
  settings,
  children,
}: {
  settings: Settings;
  children: React.ReactNode;
}) {
  return <Context.Provider value={settings}>{children}</Context.Provider>;
}
export function useBusiness() {
  const settings = useContext(Context),
    business = contactFromSettings(settings);
  return {
    settings,
    business: { ...defaults, ...business },
    whatsapp: (project?: string) =>
      makeWhatsApp(project, settings.whatsappNumber),
  };
}
