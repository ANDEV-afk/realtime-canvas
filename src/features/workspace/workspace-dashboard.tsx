"use client";
import Link from "next/link";
import { ArrowUpRight, Settings2, LoaderCircle } from "lucide-react";
import { useWorkspace } from "./workspace-context";
import { BoardList } from "@/features/board/_components/board-list";
import { CreateBoardButton } from "@/features/board/_components/create-board-button";
import { WorkspaceTheme } from "./workspace-theme";

export function WorkspaceDashboard() {
  const { user, workspace, boards, loading, error, refresh } = useWorkspace();

  if (error)
    return (
      <div className="ws-message" role="alert">
        Couldn’t load your boards.{" "}
        <button className="ws-retry" onClick={refresh}>
          Try again
        </button>
      </div>
    );
  if (loading || !user)
    return (
      <div role="status" className="ws-message">
        <LoaderCircle className="motion-safe:animate-spin" /> Loading workspace…
      </div>
    );
  if (!workspace)
    return (
      <div className="ws-message">
        Workspace unavailable.{" "}
        <Link href="/workspace">Open your workspace</Link>
      </div>
    );
  const base = `/workspace/${workspace.slug}`;
  const firstName = user.name.trim().split(/\s+/)[0];
  return (
    <div className="ws-dashboard">
      <div className="ws-top">
        <strong>{workspace.name}</strong>
        <WorkspaceTheme />
        <Link href={base + "/settings"} aria-label="Workspace settings">
          <Settings2 />
        </Link>
      </div>
      <div className="ws-wrap">
        <section className="ws-welcome">
          <div>
            <h1>
              Welcome back
              {firstName && (
                <>
                  , <em>{firstName}.</em>
                </>
              )}
            </h1>
            <p>
              {boards.length
                ? "Pick up where you left off or start a fresh canvas."
                : "Create your first board to start sketching."}
            </p>
            <div className="ws-quick">
              <CreateBoardButton
                workspaceSlug={workspace.slug}
                onCreated={refresh}
                prominent
              />
              {boards[0] && (
                <Link
                  href={base + "/board/" + boards[0].id}
                  title={boards[0].title}
                >
                  Open latest <ArrowUpRight size={16} />
                </Link>
              )}
            </div>
          </div>
        </section>
        <BoardList
          gallery
          boards={boards}
          workspaceSlug={workspace.slug}
          workspaceId={workspace.id}
          onBoardsChange={refresh}
        />
      </div>
    </div>
  );
}
