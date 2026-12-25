"use client";
import Link from "next/link";
import { LayoutGrid, PanelLeftClose } from "lucide-react";
import { useWorkspace } from "@/features/workspace/workspace-context";
import { useSidebar } from "@/components/ui/sidebar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspaceSwitcher } from "@/features/workspace/_components/workspace-switcher";
import { BoardList } from "@/features/board/_components/board-list";
import { CreateBoardButton } from "@/features/board/_components/create-board-button";
import { SidebarUser } from "./sidebar-user";
import { Separator } from "@/components/ui/separator";
import ManageBoard from "@/features/board/_components/manage-board";

export function AppSidebar({
  currentSlug,
  dashboard,
}: {
  currentSlug: string;
  dashboard: boolean;
}) {
  const {
    workspaces,
    workspace,
    user,
    boards,
    refresh,
    updateWorkspace,
    error,
  } = useWorkspace();
  const { setOpenMobile } = useSidebar();
  if (!user)
    return (
      <Sidebar>
        <SidebarContent className="p-4">
          <Skeleton className="h-12" />
          <Skeleton className="h-8" />
        </SidebarContent>
      </Sidebar>
    );
  return (
    <Sidebar>
      <SidebarHeader className="ws-head">
        <div className="ws-brand-row">
          <Link href="/" className="ws-wordmark">
            <svg width="24" height="26" viewBox="0 0 34 36" aria-hidden>
              <path
                d="M3 32 16 3Q17 1 18 3L31 32 17 24Z"
                fill="#7355ff"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="17" cy="16" r="3" fill="white" />
            </svg>
            CoolBoard
          </Link>
          <button
            aria-label="Close navigation"
            onClick={() => setOpenMobile(false)}
            className="md:hidden"
          >
            <PanelLeftClose size={17} />
          </button>
        </div>
        <WorkspaceSwitcher workspaces={workspaces} currentSlug={currentSlug} />
      </SidebarHeader>
      <SidebarContent className="ws-nav">
        <SidebarMenu className="px-2">
          <SidebarMenuItem>
            <Link
              href={`/workspace/${currentSlug}/dashboard`}
              aria-current={dashboard ? "page" : undefined}
              onClick={() => setOpenMobile(false)}
              className="ws-home"
            >
              <LayoutGrid size={17} /> All boards
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
        <ManageBoard
          workspace={workspace}
          onWorkspaceUpdate={updateWorkspace}
        />
        <Separator />
        {error ? (
          <button className="ws-retry" onClick={refresh}>
            Reload boards
          </button>
        ) : (
          <BoardList
            boards={boards}
            workspaceSlug={currentSlug}
            workspaceId={workspace?.id}
            onBoardsChange={refresh}
          />
        )}
      </SidebarContent>
      <SidebarFooter className="ws-foot">
        <SidebarMenu>
          <SidebarMenuItem>
            <CreateBoardButton
              workspaceSlug={currentSlug}
              onCreated={refresh}
            />
          </SidebarMenuItem>
        </SidebarMenu>
        <Separator />
        <SidebarUser user={user} workspaceSlug={currentSlug} />
      </SidebarFooter>
    </Sidebar>
  );
}
