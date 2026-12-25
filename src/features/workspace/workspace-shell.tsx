"use client";
import { useEffect, useLayoutEffect } from "react";

import { useParams, usePathname } from "next/navigation";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "@/features/sidebar/_components/app-sidebar";
import { usePreference } from "@/hooks/use-preference";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./workspace.css";
import "./studio.css";
import "./canvas-controls.css";

function NavigationSync() {
  const path = usePathname();
  const { setOpenMobile } = useSidebar();
  useEffect(() => setOpenMobile(false), [path, setOpenMobile]);
  return null;
}

export function WorkspaceShell({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const params = useParams();
  const path = usePathname();
  const dashboard = !params.boardId && !path.endsWith("/settings");
  const day = usePreference("cb-workspace-appearance", "day");
  useLayoutEffect(() => {
    const html = document.documentElement;
    const previous = html.classList.contains("dark");

    return () => {
      html.classList.toggle("dark", previous);
    };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", !day);
  }, [day]);
  return (
    <SidebarProvider className="ws-shell">
      <NavigationSync />
      <TooltipProvider>
        <AppSidebar currentSlug={slug} dashboard={dashboard} />
      </TooltipProvider>
      <SidebarInset className="relative min-w-0 h-dvh p-0">
        <div className="ws-trigger absolute left-3 top-[10px] z-30">
          <SidebarTrigger aria-label="Toggle sidebar" className="ws-toggle size-8 rounded-lg" />
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
