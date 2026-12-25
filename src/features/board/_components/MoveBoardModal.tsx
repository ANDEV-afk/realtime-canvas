"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

import {
  WorkspaceAvatar,
  WorkspaceDialogHeader,
} from "@/features/workspace/workspace-dialog";
import { useWorkspace } from "@/features/workspace/workspace-context";

interface MoveBoardModalProps {
  boardId: string | null;
  boardTitle?: string;
  currentWorkspaceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMoved?: (boardId: string) => void;
}

export function MoveBoardModal({
  boardId,
  boardTitle,
  currentWorkspaceId,
  open,
  onOpenChange,
  onMoved,
}: MoveBoardModalProps) {
  const router = useRouter();
  const { workspaces } = useWorkspace();
  const destinations = workspaces.filter((ws) => ws.id !== currentWorkspaceId);
  const [choice, setChoice] = useState("");
  const targetWorkspaceId =
    destinations.find((ws) => ws.id === choice)?.id ?? destinations[0]?.id;
  const [isMoving, setIsMoving] = useState(false);

  const handleMove = async () => {
    if (!boardId || !targetWorkspaceId) {
      toast.error("Please select a target workspace");
      return;
    }

    setIsMoving(true);
    try {
      const res = await fetch(`/api/boards/${boardId}/move`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetWorkspaceId }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to move board");
      }

      toast.success("Board moved successfully!");
      if (boardId) onMoved?.(boardId);
      onOpenChange(false);
      router.refresh();
    } catch (error: unknown) {
      toast.error((error as Error)?.message || "Failed to move board");
    } finally {
      setIsMoving(false);
    }
  };

  if (!boardId) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isMoving) onOpenChange(next);
      }}
    >
      <DialogContent
        className="ws-manage max-h-[88dvh] overflow-y-auto sm:max-w-[440px]"
        showCloseButton={!isMoving}
      >
        <WorkspaceDialogHeader title="Move board" />
        <fieldset className="min-w-0" disabled={isMoving}>
          <legend
            className="mb-2 w-full truncate font-medium"
            title={boardTitle}
          >
            Destination for {boardTitle || "this board"}
          </legend>
          {destinations.length === 0 ? (
            <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">
              Create or join another workspace to move this board.
            </p>
          ) : (
            <div className="max-h-60 space-y-2 overflow-y-auto p-1">
              {destinations.map((ws) => (
                <label key={ws.id} className="ws-destination">
                  <WorkspaceAvatar
                    photo={ws.icon}
                    initials={ws.name.slice(0, 1).toUpperCase()}
                  />
                  <span
                    className="min-w-0 flex-1 truncate font-medium"
                    title={ws.name}
                  >
                    {ws.name}
                  </span>
                  <input
                    type="radio"
                    name="destination"
                    className="size-4 shrink-0 accent-violet-600 dark:accent-violet-400"
                    checked={targetWorkspaceId === ws.id}
                    onChange={() => setChoice(ws.id)}
                  />
                </label>
              ))}
            </div>
          )}
        </fieldset>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isMoving}
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-xl px-4"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isMoving || !targetWorkspaceId}
            onClick={handleMove}
            className="ws-create ws-submit"
          >
            {isMoving && <Loader2 className="motion-safe:animate-spin" />}
            {isMoving ? "Moving..." : "Move board"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
