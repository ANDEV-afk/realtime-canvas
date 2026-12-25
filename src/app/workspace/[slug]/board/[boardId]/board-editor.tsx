"use client";

import "@liveblocks/react-ui/styles.css";
import { useEffect, useState, Suspense } from "react";
import { createPortal } from "react-dom";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Tldraw, useEditor, type TLStoreSnapshot } from "tldraw";
import "tldraw/tldraw.css";
import Link from "next/link";
import { LayoutGrid, Settings2 } from "lucide-react";
import { MenuHost, HeaderPageMenu } from "@/features/workspace/page-menu";
import { CanvasTooltips } from "@/features/workspace/canvas-tooltips";
import { BoardTitle } from "@/features/workspace/board-title";
import { StudioTools } from "@/features/workspace/studio-tools";
import { WorkspaceTheme } from "@/features/workspace/workspace-theme";
import { useWorkspace } from "@/features/workspace/workspace-context";
import { ActiveUsers } from "@/features/board/_components/ActiveUsers";
import { ShareModal } from "@/components/ShareModal";
import { useBoardPersistence } from "@/features/board/hooks/use-board-persistence";
import { useStorageStore } from "@/hooks/useStorageStore";
import { BoardLoading, Room } from "@/components/Room";
import { VersionHistoryModal } from "@/features/board/_components/VersionHistoryModal";
import { PresenceSync } from "@/features/board/_components/PresenceSync";
import { CommentsCanvas } from "@/features/board/_components/CommentsCanvas";
import { NotificationCenter } from "@/features/board/_components/NotificationCenter";
import { getUserColor } from "@/lib/user-color";

interface BoardData {
  id: string;
  title: string;
  accessMode: "editor" | "viewer";
  createdById: string;
  snapshot: Record<string, unknown> | null;
}

// Safely controls tldraw read-only state via official editor method
function ReadOnlyControlled({ isReadOnly }: { isReadOnly: boolean }) {
  const editor = useEditor();

  useEffect(() => {
    editor.updateInstanceState({ isReadonly: isReadOnly });
  }, [editor, isReadOnly]);

  return null;
}

// Connects DB persistence logic cleanly inside the Tldraw Context tree
function BoardPersistence({
  boardId,
  initialSnapshot,
  isReadOnly,
}: {
  boardId: string;
  initialSnapshot: Record<string, unknown> | null;
  isReadOnly: boolean;
}) {
  const editor = useEditor();

  useBoardPersistence({
    editor,
    boardId,
    initialSnapshot: initialSnapshot as unknown as TLStoreSnapshot | null,
    isReadOnly,
  });

  return null;
}

const components = { SharePanel: null, MenuPanel:HeaderPageMenu };
// Real-time Collaborative Canvas Inner Component
function InnerBoard({
  title,
  boardId,
  initialSnapshot,
  accessMode,
  isOwner,
  user,
}: {
  title: string;
  boardId: string;
  initialSnapshot: Record<string, unknown> | null;
  accessMode: "editor" | "viewer";
  isOwner: boolean;
  user: { id: string; name: string; color: string };
}) {
  const readOnly = !isOwner && accessMode === "viewer";

  // Pass readOnly flag to prevent liveblocks write storage error for viewers
  const storeWithStatus = useStorageStore({ user, isReadOnly: readOnly });

  const { slug } = useParams<{ slug: string }>();
  const { boards } = useWorkspace();
  const workspaceBoard = boards.find((board) => board.id === boardId);
  const name = workspaceBoard?.title ?? title;
  const [menu,setMenu]=useState<HTMLDivElement|null>(null);
  const [actions, setActions] = useState<HTMLDivElement | null>(null);
  const [comments, setComments] = useState<HTMLDivElement | null>(null);
  if (storeWithStatus.status === "loading") return <BoardLoading connecting />;
  return (
    <div className="studio">
      <CanvasTooltips />
      <header className="studio-bar">
        <Link
          href={"/workspace/" + slug + "/dashboard"}
          aria-label="All boards"
          title="All boards"
        >
          <LayoutGrid />
        </Link>
        <div className="studio-name">
          {workspaceBoard && !readOnly ? (
            <BoardTitle key={boardId} boardId={boardId} name={name} />
          ) : (
            <strong title={name}>{name}</strong>
          )}
          {readOnly && <small>View only</small>}
        </div>
        <div className="studio-pages" ref={setMenu}/>
        <Link
          href={"/workspace/" + slug + "/settings"}
          aria-label="Workspace settings"
          title="Workspace settings"
        >
          <Settings2 />
        </Link>
        <WorkspaceTheme />
        <div className="studio-actions" ref={setActions} />
      </header>
      <div className="studio-stage">
        <MenuHost.Provider value={menu}><Tldraw store={storeWithStatus} components={components} autoFocus>
          {actions &&
            createPortal(
              <>
                <StudioTools />
                <div className="studio-comments" ref={setComments} />
                <div className="studio-team">
                  <ActiveUsers />
                  <Suspense fallback={<div className="size-8" />}>
                    <NotificationCenter />
                  </Suspense>
                  <VersionHistoryModal boardId={boardId} isOwner={isOwner} />
                  <ShareModal
                    key={boardId + accessMode}
                    boardId={boardId}
                    initialAccessMode={accessMode}
                    isOwner={isOwner}
                  />
                </div>
              </>,
              actions,
            )}
          <ReadOnlyControlled isReadOnly={readOnly} />
          <BoardPersistence
            boardId={boardId}
            initialSnapshot={initialSnapshot}
            isReadOnly={readOnly}
          />
          <PresenceSync />

          {/* 2. Comments Canvas Layer Rendered Here */}
          <CommentsCanvas controls={comments} />
        </Tldraw></MenuHost.Provider>
      </div>
    </div>
  );
}

export default function BoardEditor() {
  const params = useParams();
  const boardId = params?.boardId as string;
  const router = useRouter();

  // Get session status
  const { data: session, isPending: isSessionPending } = useSession();
  const userId = session?.user.id;

  const [board, setBoard] = useState<BoardData | null>(null);

  // Strict Membership & Board Fetching Logic
  useEffect(() => {
    if (!boardId || isSessionPending) return;

    if (!userId) {
      const currentPath = window.location.pathname;
      router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }

    const controller = new AbortController();
    const url = `/api/boards/${boardId}`;
    // Next compiles routes on demand in dev. OPTIONS compiles the access
    // handler without creating a Liveblocks session or starting its auth timer.
    const ready = process.env.NODE_ENV === "development"
      ? fetch(`${url}/access`, {
          method: "OPTIONS",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
        }).catch(() => undefined)
      : undefined;
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(async (data) => {
        await ready;
        if (data && !controller.signal.aborted) setBoard(data);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error("Failed to load board:", err);
        router.replace(`/workspace/${params.slug}/dashboard`);
      });
    return () => controller.abort();
  }, [boardId, userId, isSessionPending, router, params.slug]);

  // Loading state while verifying user membership & fetching board metadata
  if (isSessionPending || !board || board.id !== boardId || !session) {
    return <BoardLoading />;
  }

  const isOwner = board.createdById === session.user.id;

  return (
    <div className="studio-frame">
      <Room roomId={boardId}>
        <InnerBoard
          title={board.title}
          boardId={boardId}
          initialSnapshot={board.snapshot}
          accessMode={board.accessMode}
          isOwner={isOwner}
          user={{
            id: session.user.id,
            name: session.user.name || "Anonymous",
            color: getUserColor(session.user.id),
          }}
        />
      </Room>
    </div>
  );
}
