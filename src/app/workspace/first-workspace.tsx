"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Loading from "./loading";

// Only create a workspace after the first visit mounts, never on prefetch.
export function FirstWorkspace({ name, dashboard }: { name: string; dashboard: boolean }) {
  const started = useRef(false);
  const [failed, setFailed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    async function create() {
      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: `${name}'s Workspace` }),
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error();
      const { workspaceSlug, boardId } = await res.json();
      const target = dashboard ? "dashboard" : `board/${boardId}`;
      router.replace(`/workspace/${workspaceSlug}/${target}`);
    }
    void create().catch(() => setFailed(true));
  }, [name, dashboard, router]);

  if (!failed) return <Loading />;
  return (
    <div className="grid h-dvh place-content-center gap-3" role="alert">
      Could not create your workspace.
      <button onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}
