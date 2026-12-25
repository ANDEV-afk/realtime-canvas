"use client";
import { useParams } from "next/navigation";
import { WorkspaceProvider } from "@/features/workspace/workspace-context";
import { WorkspaceShell } from "@/features/workspace/workspace-shell";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { slug } = useParams<{ slug: string }>();
  return (
    <WorkspaceProvider slug={slug} key={slug}>
      <WorkspaceShell slug={slug}>{children}</WorkspaceShell>
    </WorkspaceProvider>
  );
}
