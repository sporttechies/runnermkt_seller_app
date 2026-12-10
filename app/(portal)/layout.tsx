import { SessionProvider } from "@/components/session";
import { AppShell } from "@/components/app-shell";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AppShell>{children}</AppShell>
    </SessionProvider>
  );
}
