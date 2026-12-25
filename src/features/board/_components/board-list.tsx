"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Loader2,
  ChevronDown,
  Search,
  LayoutGrid,
  List,
  X,
  PanelsTopLeft,
  ArrowUpRight,
  MoreHorizontal,
  Pencil,
  Trash2,
  Copy,
  FolderInput,
  Download,
} from "lucide-react";
import { MoveBoardModal } from "@/features/board/_components/MoveBoardModal";
import { toast } from "sonner";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { useSidebar } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkspaceDialogHeader } from "@/features/workspace/workspace-dialog";
import { useWorkspace } from "@/features/workspace/workspace-context";
import { Label } from "@/components/ui/label";

const sortLabels: Record<string, string> = {
  recent: "Last edited",
  name: "Name A–Z",
  oldest: "Oldest edit",
};
type Board = {
  id: string;
  title: string;
  updatedAt: string;
  createdBy: { name: string } | null;
};

interface BoardListProps {
  gallery?: boolean;
  boards: Board[];
  workspaceSlug: string;
  workspaceId?: string;
  onBoardsChange?: () => void;
}

export function BoardList({
  gallery = false,
  boards,
  workspaceSlug,
  workspaceId,
  onBoardsChange,
}: BoardListProps) {
  const router = useRouter();
  const params = useParams();
  const currentBoardId = params?.boardId as string | undefined;
  const [search, setSearch] = useState("");
  const { setOpenMobile, isMobile } = useSidebar();
  const sidebarMenu = !gallery && !isMobile;
  const { renameBoard } = useWorkspace();
  const [list, setList] = useState(false);
  const [sort, setSort] = useState("recent");
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameBoardId, setRenameBoardId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [moveBoardId, setMoveBoardId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const filtered = boards.filter((b) =>
    b.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  if (sort === "name") filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "oldest") filtered.reverse();

  const handleRename = async () => {
    if (loading || !renameBoardId || !renameTitle.trim()) return;
    setLoading(true);
    try {
      await renameBoard(renameBoardId, renameTitle);
      onBoardsChange?.();
      setRenameOpen(false);
      setRenameBoardId(null);
      setRenameTitle("");
    } catch {
      toast.error("Could not rename the board");
    } finally {
      setLoading(false);
    }
  };
  const handleDelete = async () => {
    if (loading || !deleteTarget) return;
    setLoading(true);
    try {
      const deletedId = deleteTarget.id;

      const res = await fetch(`/api/boards/${deletedId}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Could not delete the board");
        return;
      }
      if (deletedId === currentBoardId) {
        const next = boards.find((b) => b.id !== currentBoardId);
        router.replace(
          `/workspace/${workspaceSlug}/${next ? "board/" + next.id : "dashboard"}`,
        );
      }
      setDeleteTarget(null);
      onBoardsChange?.();
    } catch {
      toast.error("Could not delete the board");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (boardId: string, boardTitle: string) => {
    try {
      const res = await fetch(`/api/boards/${boardId}`);
      if (!res.ok) throw new Error("Failed to fetch board data");
      const data = await res.json();
      const snapshot = data.snapshot || {}; // can be there also cannot be there.
      // 1. Safe title & Blob preparation
      const safeTitle =
        boardTitle.trim().replace(/[^a-zA-Z0-9-_]/g, "_") || "whiteboard";
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: "application/json",
      });
      // 2. Direct link trigger (Clean 4-liner download)
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${safeTitle}.tldraw`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Board downloading (.tldraw)");
    } catch (error) {
      console.error("Download Error:", error);
      toast.error("Failed to download board");
    }
  };

  return (
    <>
      <section
        className={gallery ? "ws-gallery" : "ws-board-nav"}
        aria-label={gallery ? "Board library" : "Workspace boards"}
      >
        <div className="ws-tools">
          <h2>
            {gallery ? "All boards" : "Boards"} <span>{boards.length}</span>
          </h2>
          <div className="ws-search">
            <Search size={15} />
            <input
              type="search"
              aria-label={gallery ? "Search all boards" : "Search boards"}
              placeholder="Search boards"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button aria-label="Clear search" onClick={() => setSearch("")}>
                <X size={15} />
              </button>
            )}
          </div>
          {gallery && (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={"Sort boards: " + sortLabels[sort]}
                    className="ws-sort"
                  >
                    {sortLabels[sort]}
                    <ChevronDown size={15} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="ws-dropdown"
                  align="end"
                  collisionPadding={10}
                  sideOffset={6}
                >
                  <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                    {Object.entries(sortLabels).map(([value, label]) => (
                      <DropdownMenuRadioItem key={value} value={value}>
                        {label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <div className="ws-views">
                <button
                  aria-pressed={!list}
                  aria-label="Grid view"
                  onClick={() => setList(false)}
                >
                  <LayoutGrid />
                </button>
                <button
                  aria-pressed={list}
                  aria-label="List view"
                  onClick={() => setList(true)}
                >
                  <List />
                </button>
              </div>
            </>
          )}
        </div>
        {filtered.length === 0 && (
          <p className="ws-empty" role="status">
            {search
              ? "No matching boards"
              : gallery
                ? "Your boards will appear here."
                : "No boards yet"}
          </p>
        )}
        <ul className={gallery && !list ? "ws-cards" : "ws-rows"}>
          {filtered.map((board) => {
            const color =
              Array.from(board.id).reduce(
                (sum, c) => sum + c.charCodeAt(0),
                0,
              ) % 6;
            return (
              <li key={board.id} className={"ws-item tone-" + color}>
                <Link
                  aria-current={
                    currentBoardId === board.id ? "page" : undefined
                  }
                  href={`/workspace/${workspaceSlug}/board/${board.id}`}
                  prefetch={false}
                  onClick={() => setOpenMobile(false)}
                >
                  {gallery && !list ? (
                    <div className="ws-cover" aria-hidden>
                      <span />
                      <i />
                      <ArrowUpRight />
                    </div>
                  ) : (
                    <PanelsTopLeft size={16} />
                  )}
                  <div className="ws-meta">
                    <strong title={board.title}>{board.title}</strong>
                    {gallery && (
                      <small>
                        Edited{" "}
                        {formatDistanceToNowStrict(new Date(board.updatedAt), {
                          addSuffix: true,
                        })}
                        {board.createdBy?.name && " · " + board.createdBy.name}
                      </small>
                    )}
                  </div>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="ws-more"
                      aria-label={`More options for ${board.title}`}
                    >
                      <MoreHorizontal size={17} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side="bottom"
                    align={sidebarMenu ? "center" : "end"}
                    sideOffset={sidebarMenu ? -9 : 6}
                    aria-label={`Actions for ${board.title}`}
                    collisionPadding={10}
                    className={"ws-dropdown ws-board-options tone-" + color}
                  >
                    <DropdownMenuLabel className="ws-menu-board">
                      <span className="ws-cover" aria-hidden="true"><span /><i /></span>
                      <span className="min-w-0">
                        <strong className="block truncate">{board.title}</strong>
                        <small>Edited {formatDistanceToNowStrict(new Date(board.updatedAt), { addSuffix: true })}</small>
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() => {
                        setRenameBoardId(board.id);
                        setRenameTitle(board.title);
                        setRenameOpen(true);
                      }}
                    >
                      <Pencil />
                      Rename
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onSelect={async () => {
                        try {
                          const res = await fetch(
                            `/api/boards/${board.id}/duplicate`,
                            { method: "POST" },
                          );
                          if (res.ok) {
                            toast.success("Board duplicated successfully");
                            onBoardsChange?.();
                          } else {
                            toast.error("Failed to duplicate board");
                          }
                        } catch {
                          toast.error("Failed to duplicate board");
                        }
                      }}
                    >
                      <Copy />
                      Duplicate
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onSelect={() => {
                        handleDownload(board.id, board.title);
                      }}
                    >
                      <Download />
                      Download<span className="sr-only"> .tldraw file</span>
                    </DropdownMenuItem>

                    {workspaceId && (
                      <DropdownMenuItem
                        onSelect={() => {
                          setMoveBoardId(board.id);
                        }}
                      >
                        <FolderInput />
                        Move to workspace
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onSelect={() => {
                        setDeleteTarget({ id: board.id, title: board.title });
                      }}
                      variant="destructive"
                    >
                      <Trash2 />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            );
          })}
        </ul>
      </section>

      {workspaceId && (
        <MoveBoardModal
          key={moveBoardId}
          boardId={moveBoardId}
          boardTitle={boards.find((b) => b.id === moveBoardId)?.title}
          currentWorkspaceId={workspaceId}
          open={!!moveBoardId}
          onOpenChange={(open) => {
            if (!open) setMoveBoardId(null);
          }}
          onMoved={(id) => {
            if (id === currentBoardId) {
              const next = boards.find((b) => b.id !== currentBoardId);
              router.replace(
                `/workspace/${workspaceSlug}/${next ? "board/" + next.id : "dashboard"}`,
              );
            }
            onBoardsChange?.();
          }}
        />
      )}

      <Dialog
        open={renameOpen}
        onOpenChange={(open) => {
          if (!loading) setRenameOpen(open);
        }}
      >
        <DialogContent
          className="ws-manage max-h-[88dvh] overflow-y-auto sm:max-w-[440px]"
          showCloseButton={!loading}
        >
          <WorkspaceDialogHeader title="Rename board" />
          <form
            className="min-w-0 space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              void handleRename();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="rename-title">Board name</Label>
              <Input
                id="rename-title"
                value={renameTitle}
                onChange={(e) => setRenameTitle(e.target.value)}
                className="h-11 rounded-xl px-3 focus-visible:border-violet-500 focus-visible:ring-violet-500/15"
                autoFocus
                disabled={loading}
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={loading}
                  className="h-10 rounded-xl px-4"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                className="ws-create ws-submit"
                disabled={loading || !renameTitle.trim()}
              >
                {loading && <Loader2 className="motion-safe:animate-spin" />}
                {loading ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !loading) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="ws-manage max-h-[88dvh] overflow-y-auto">
          <AlertDialogHeader className="min-w-0">
            <div className="mb-2 grid size-10 place-items-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <Trash2 size={19} />
            </div>
            <AlertDialogTitle>Delete board?</AlertDialogTitle>
            <AlertDialogDescription className="max-w-full [overflow-wrap:anywhere]">
              &ldquo;{deleteTarget?.title}&rdquo; will be permanently deleted
              for everyone. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={loading}
              className="h-10 rounded-xl px-4"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              disabled={loading}
              className="h-10 rounded-xl bg-rose-600 px-4 text-white hover:bg-rose-700"
            >
              {loading && <Loader2 className="motion-safe:animate-spin" />}
              {loading ? "Deleting..." : "Delete board"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
