"use client"

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, Plus, LayoutDashboard, Loader2 } from "lucide-react";
import { WorkspaceAvatar } from "../workspace-dialog";
import { useWorkspace } from "../workspace-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Workspace = { id: string; name: string; slug: string };

interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  currentSlug: string;
}

export function WorkspaceSwitcher({ workspaces, currentSlug }: WorkspaceSwitcherProps) {
  const { user } = useWorkspace();
  const router = useRouter();
  const current = workspaces.find((w) => w.slug === currentSlug);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(false);
  const inputId = useId();
  const trigger = useRef<HTMLButtonElement>(null);

  async function createWorkspace(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating || !name.trim()) return;
    setCreating(true);
    setError(false);
    try {
      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!res.ok) throw new Error();
      const { workspaceSlug, boardId } = await res.json();
      setOpen(false);
      router.push(`/workspace/${workspaceSlug}/board/${boardId}`);
    } catch {
      setError(true);
    } finally {
      setCreating(false);
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild ref={trigger}>
            <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
              <div className="flex aspect-square size-8 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
                <LayoutDashboard className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{current?.name ?? "Select workspace"}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-(--radix-dropdown-menu-trigger-width)"
            sideOffset={4}
            onCloseAutoFocus={(event) => {
              if (open) event.preventDefault();
            }}
          >
            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
            {workspaces.map((ws) => (
              <DropdownMenuItem
                key={ws.id}
                onClick={() => router.push(`/workspace/${ws.slug}`)}
                className={ws.slug === currentSlug ? "bg-accent" : ""}
              >
                <LayoutDashboard className="size-4" />
                {ws.name}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => {
              setName("");
              setError(false);
              setOpen(true);
            }}>
              <Plus className="size-4" />
              Create workspace
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Dialog open={open} onOpenChange={(next) => {
          if (!creating) setOpen(next);
        }}>
          <DialogContent
            className="ws-manage max-h-[88dvh] overflow-y-auto sm:max-w-[440px]"
            showCloseButton={!creating}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              trigger.current?.focus();
            }}
          >
            <DialogHeader className="flex-row items-center gap-3">
              <WorkspaceAvatar photo={user?.image} />
              <div className="min-w-0">
                <DialogTitle>Create workspace</DialogTitle>
                <DialogDescription>Start with a blank board.</DialogDescription>
              </div>
            </DialogHeader>
            <form onSubmit={createWorkspace} className="min-w-0 space-y-6" aria-busy={creating}>
              <div className="space-y-2">
                <Label htmlFor={inputId}>Workspace name</Label>
                <Input
                  id={inputId}
                  name="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-11 rounded-xl px-3 focus-visible:border-violet-500 focus-visible:ring-violet-500/15"
                  placeholder="My workspace"
                  disabled={creating}
                  autoFocus
                  required
                />
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    Couldn’t create the workspace. Please try again.
                  </p>
                )}
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" disabled={creating} className="h-10 rounded-xl px-4">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" className="ws-create ws-submit" disabled={creating || !name.trim()}>
                  {creating ? <Loader2 className="motion-safe:animate-spin" /> : <Plus />}
                  {creating ? "Creating…" : "Create workspace"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
