"use client";

import { Tldraw } from "tldraw";
import "tldraw/tldraw.css";
import { useStorageStore } from "@/hooks/useStorageStore";
import { useSelf } from "@liveblocks/react/suspense";
import { getUserColor } from "@/lib/user-color";

export function CollaborativeBoard() {
  // Current authenticated user info fetch karo
  const me = useSelf();

  const storeWithStatus = useStorageStore({
    user: {
      id: me?.id ?? "guest-id",
      color: me?.info?.color ?? getUserColor(me?.id),
      name: me?.info?.name ?? "Guest User",
    },
  });

  return (
    <div className="h-screen w-full relative overflow-hidden">
      <Tldraw store={storeWithStatus} autoFocus />
    </div>
  );
}