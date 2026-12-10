"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SidebarProvider } from "@/design-system/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { TouchProvider } from "@/design-system/components/ui/custom/hybrid-tooltip";
import { DarkModeToggle } from "@/components/layout/dark-mode-toggle";
import { CustomSidebarTrigger } from "@/components/layout/sidebar-trigger";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { Footer } from "@/components/layout/footer";
import { ScrollToTop } from "@/components/common/scroll-to-top";
import NormalAnnounce from "@/components/common/normal-announce";
import { I18nProvider } from "@/lib/i18n";
import { useState } from "react";

export function ClientProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: true,
          },
        },
      }),
  );

  return (
    <I18nProvider>
      <TouchProvider>
        <QueryClientProvider client={queryClient}>
          <SidebarProvider>
            <AppSidebar />
            <div className="flex-1 flex flex-col min-h-screen">
              <header className="ba-band z-40 backdrop-blur">
                <CustomSidebarTrigger />
                <div className="flex-1" />
                <NormalAnnounce />
                <LanguageSwitcher compact />
                <DarkModeToggle />
              </header>
              {children}
              <Footer />
              <ScrollToTop />
            </div>
          </SidebarProvider>
        </QueryClientProvider>
      </TouchProvider>
    </I18nProvider>
  );
}
