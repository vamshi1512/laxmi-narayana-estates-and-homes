"use client";
import { CalendarDays } from "lucide-react";
export function SiteVisitLink() {
  return (
    <a className="text-link" href="#site-visit">
      <CalendarDays size={16} />
      Schedule a site visit
    </a>
  );
}
