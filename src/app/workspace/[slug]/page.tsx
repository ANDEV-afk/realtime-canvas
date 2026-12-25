"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWorkspace } from "@/features/workspace/workspace-context";
import { WorkspaceDashboard } from "@/features/workspace/workspace-dashboard";

export default function WorkspaceSlugPage() {
  const { workspace, boards, loading, error } = useWorkspace();
  const router = useRouter();
  const first = boards[0]?.id;
  useEffect(() => {
    if (loading || error) return;
    if (!workspace) router.replace("/workspace");
    else if (first)
      router.replace(`/workspace/${workspace.slug}/board/${first}`);
  }, [loading, error, workspace, first, router]);
  if (first && !error) return null;
  return <WorkspaceDashboard />;
}
