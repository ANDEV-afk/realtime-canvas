"use client";
import Link from "next/link";
import { LayoutGrid, LoaderCircle } from "lucide-react";
import { WorkspaceSettingsForm } from "./workspace-settings-form";
import { useWorkspace } from "@/features/workspace/workspace-context";
import { WorkspaceTheme } from "@/features/workspace/workspace-theme";

export default function WorkspaceSettingsPage() {
  const { workspace, loading, error, refresh } = useWorkspace();
  if (error)
    return (
      <div className="ws-message" role="alert">
        Unable to load settings.{" "}
        <button onClick={refresh} className="ws-retry">
          Try again
        </button>
      </div>
    );
  if (loading)
    return (
      <div className="ws-message" role="status">
        <LoaderCircle className="motion-safe:animate-spin" />
        Loading settings…
      </div>
    );
  if (!workspace)
    return (
      <div className="ws-message">
        <Link href="/workspace">Return to your workspace</Link>
      </div>
    );
  return (
    <div className="ws-dashboard studio-settings">
      <header className="ws-top">
        <Link
          href={"/workspace/" + workspace.slug + "/dashboard"}
          title="All boards"
          aria-label="All boards"
        >
          <LayoutGrid />
        </Link>
        <strong>{workspace.name}</strong>
        <WorkspaceTheme />
      </header>
      <div className="studio-settings-body">
        <h1>
          Workspace <em>settings</em>
        </h1>
        <WorkspaceSettingsForm
          key={workspace.id}
          workspace={{ ...workspace, icon: workspace.icon ?? null }}
        />
      </div>
    </div>
  );
}
