"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { useWorkspace } from "./workspace-context";

export function BoardTitle({ boardId, name }: { boardId: string; name: string }) {
  const { renameBoard } = useWorkspace();
  const reducedMotion = useReducedMotion();
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState("");

  async function save(value: string) {
    setEditing(false);
    const title = value.trim();
    if (!title || title === name) return;
    setPending(title);
    try {
      await renameBoard(boardId, title);
    } catch {
      toast.error("Could not rename the board");
    } finally {
      setPending("");
    }
  }

  return (
    <>
      <button
        type="button"
        className="studio-title-button"
        title="Rename board"
        aria-label={`Rename board: ${pending || name}`}
        disabled={editing || !!pending}
        onClick={() => setEditing(true)}
      >
        <strong>{pending || name}</strong>
        <Pencil aria-hidden="true" />
      </button>
      {editing && (
        <motion.input
          className="studio-title-input"
          initial={reducedMotion ? false : { scale: 0.94, y: 3 }}
          animate={{ scale: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 540,
            damping: 33,
          }}
          aria-label="Board name"
          defaultValue={name}
          autoFocus
          enterKeyHint="done"
          onFocus={(event) => event.currentTarget.select()}
          onBlur={(event) => void save(event.currentTarget.value)}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape" || event.key === "Enter") {
              event.preventDefault();
              if (event.key === "Escape") event.currentTarget.value = name;
              event.currentTarget.blur();
            }
          }}
        />
      )}
    </>
  );
}
