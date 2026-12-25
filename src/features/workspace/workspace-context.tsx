"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export type Workspace = {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
};
export type Board = {
  id: string;
  title: string;
  updatedAt: string;
  createdBy: { name: string } | null;
};
type WorkspaceInfo = {
  workspaces: Workspace[];
  workspace: Workspace | null;
  boards: Board[];
  user: { name: string; email: string; image?: string | null } | null;
  loading: boolean;
  error: boolean;
  refresh: () => void;
  renameBoard: (id: string, title: string) => Promise<void>;
  updateWorkspace: (value: Workspace) => void;
};
export const WorkspaceContext = createContext<WorkspaceInfo | null>(null);
export function useWorkspace() {
  const data = useContext(WorkspaceContext);
  if (!data) throw new Error("WorkspaceProvider is missing");
  return data;
}
export function WorkspaceProvider({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const inEditor = Boolean(useParams().boardId);
  const { data: session, isPending } = useSession();
  const userId = session?.user.id;
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [revision, change] = useState(0);
  const refresh = () => {
    setFailed(false);
    change((k) => k + 1);
  };
  useEffect(() => {
    window.addEventListener("workspaces-changed", refresh);
    return () => window.removeEventListener("workspaces-changed", refresh);
  }, []);
  useEffect(() => {
    if (isPending) return;
    if (!userId) {
      router.replace("/login");
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const response = await fetch("/api/workspaces", { signal });
      if (!response.ok) throw new Error();
      const all: Workspace[] = await response.json();
      const current = all.find((w) => w.slug === slug);
      if (signal.aborted) return;
      setWorkspaces(all);
      if (current) {
        const res = await fetch(`/api/workspaces/${current.id}/boards`, {
          signal,
        });
        if (!res.ok) throw new Error();
        const list = await res.json();
        if (!Array.isArray(list)) throw new Error();
        if (signal.aborted) return;
        setBoards(list);
      }
      setLoaded(true);
    }
    load().catch(() => {
      if (!signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [isPending, userId, slug, revision, router, inEditor]);
  async function renameBoard(id: string, name: string) {
    const title = name.trim();
    const response = await fetch(`/api/boards/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (!response.ok) throw new Error("Could not rename the board");
    setBoards((prev) => prev.map((board) =>
      board.id === id ? { ...board, title } : board,
    ));
  }
  const updateWorkspace = (value: Workspace) =>
    setWorkspaces((prev) => prev.map((w) => (w.id === value.id ? value : w)));
  return (
    <WorkspaceContext.Provider
      value={{
        user: session?.user ?? null,
        workspace: workspaces.find((w) => w.slug === slug) ?? null,
        workspaces,
        boards,
        renameBoard,
        refresh,
        updateWorkspace,
        loading: isPending || !loaded,
        error: failed,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
