import { PwaRegistration } from "@/components/pwa-registration";
import { Header, Footer, MobileContact } from "@/components/chrome";
import { BusinessProvider } from "@/components/business-provider";
import { settings } from "@/lib/store";
export const dynamic = "force-dynamic";
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await settings();
  return (
    <BusinessProvider settings={s}>
      <PwaRegistration />
      <Header />
      {children}
      <Footer notice={s.notice} />
      <MobileContact />
    </BusinessProvider>
  );
}
