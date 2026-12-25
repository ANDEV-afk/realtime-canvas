"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { useWorkspace } from "@/features/workspace/workspace-context";
import { WorkspaceDialogHeader } from "@/features/workspace/workspace-dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";

interface CreateBoardButtonProps {
  workspaceSlug: string;
  prominent?: boolean;
  onCreated?: () => void;
}

export function CreateBoardButton({
  workspaceSlug,
  onCreated,
  prominent = false,
}: CreateBoardButtonProps) {
  const router = useRouter();
  const { workspace } = useWorkspace();
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading || workspace?.slug !== workspaceSlug) return;
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;

    try {
      const res = await fetch(`/api/workspaces/${workspace.id}/boards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });

      if (res.ok) {
        const board = await res.json();
        setOpen(false);
        onCreated?.();
        router.push(`/workspace/${workspaceSlug}/board/${board.id}`);
      } else toast.error("Could not create board");
    } catch {
      toast.error("Could not create board");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          disabled={workspace?.slug !== workspaceSlug}
          className={prominent ? "ws-create ws-primary" : "ws-create"}
        >
          <Plus className="size-4" />
          <span>Create board</span>
        </button>
      </DialogTrigger>
      <DialogContent className="ws-manage max-h-[88dvh] overflow-y-auto sm:max-w-[440px]">
        <WorkspaceDialogHeader title="Create board" />
        <form onSubmit={handleCreate} className="min-w-0 space-y-6" aria-busy={loading}>
          <div className="space-y-2">
            <Label htmlFor={inputId}>Board name</Label>
            <Input
              id={inputId}
              className="h-11 rounded-xl px-3 focus-visible:border-violet-500 focus-visible:ring-violet-500/15"
              name="title"
              placeholder="Untitled"
              disabled={loading}
              autoFocus
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={loading} className="h-10 rounded-xl px-4">Cancel</Button>
            </DialogClose>
            <Button type="submit" className="ws-create ws-submit" disabled={loading}>
              {loading ? <Loader2 className="motion-safe:animate-spin" /> : <Plus />}
              {loading ? "Creating…" : "Create board"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
