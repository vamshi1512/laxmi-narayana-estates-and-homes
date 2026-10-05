import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: {
    default:
      "Laxmi Narayana Estates and Homes | Hyderabad Property Consultancy",
    template: "%s | Laxmi Narayana Estates and Homes",
  },
  description:
    "Explore apartments, villas and farmland opportunities across Hyderabad and Telangana. Property consultation with Rajeev at Laxmi Narayana Estates and Homes.",
  icons: { icon: "/favicon.svg", apple: "/icons/apple-touch.png" },
  appleWebApp: { capable: true, title: "LNE Homes", statusBarStyle: "default" },
};
export const viewport: Viewport = {
  themeColor: "#0e2131",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
