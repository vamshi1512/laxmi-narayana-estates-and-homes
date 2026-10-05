import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Laxmi Narayana Estates & Homes — By KRV",
    short_name: "LNE Homes",
    description:
      "Personal property guidance with Rajeev in Hyderabad and Telangana",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0e2131",
    theme_color: "#0e2131",
    icons: [
      {
        src: "/icons/app-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/app-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
