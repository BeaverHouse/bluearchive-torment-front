"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Home,
  Calculator,
  CircleHelp,
  ClipboardCheck,
  ListChecks,
  Users,
  Search,
  Video,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/design-system/components/ui/sidebar";
import { useTranslations } from "@/lib/i18n";
import { LOCAL_EDIT_ENABLED } from "@/constants/video-edit";
import { VIDEO_LIST_URL } from "@/constants/video-list";

type MenuItem = {
  titleKey: string;
  url: string;
  icon?: typeof Home;
  image?: string;
};

const menuItems: MenuItem[] = [
  { titleKey: "nav.home", url: "/", icon: Home },
  { titleKey: "common.aronaArchive", url: "/guide", image: "/arona.webp" },
  { titleKey: "common.partyFinder", url: "/party", icon: Search },
  { titleKey: "common.videos", url: VIDEO_LIST_URL, icon: Video },
  { titleKey: "plan.title", url: "/plan", icon: ListChecks },
  { titleKey: "common.students", url: "/students", icon: Users },
  { titleKey: "common.siteGuide", url: "/help", icon: CircleHelp },
  {
    titleKey: "common.scoreCalculator",
    url: "/calculator/score",
    icon: Calculator,
  },
  // The review page exists only on a local server.
  ...(LOCAL_EDIT_ENABLED
    ? [
        {
          titleKey: "videoAnalysis.review.title",
          url: "/video-analysis/review",
          icon: ClipboardCheck,
        },
      ]
    : []),
];

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpen, setOpenMobile, isMobile } = useSidebar();
  const { t } = useTranslations();

  const handleMenuClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    } else {
      setOpen(false);
    }
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="ba-body ba-item">
          <h2 className="ba-heading justify-self-start">BA Torment</h2>
          <p className="ba-dim">{t("site.tagline")}</p>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("nav.menu")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const title = t(item.titleKey);
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.titleKey}>
                    <SidebarMenuButton
                      asChild
                      isActive={
                        item.url === "/"
                          ? pathname === "/"
                          : pathname === item.url ||
                            pathname.startsWith(`${item.url}/`)
                      }
                    >
                      <Link href={item.url} onClick={handleMenuClick}>
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={title}
                            width={16}
                            height={16}
                            className="rounded-full object-cover"
                          />
                        ) : (
                          Icon && <Icon />
                        )}
                        <span>{title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
