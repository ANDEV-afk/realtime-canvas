"use client";

import { ReactNode } from "react";
import {
  LiveblocksProvider,
  RoomProvider,
  ClientSideSuspense,
} from "@liveblocks/react/suspense";
import { LoaderCircle } from "lucide-react";
import { LiveMap } from "@liveblocks/client";
import { getUserColor } from "@/lib/user-color";

interface RoomProps {
  roomId: string;
  children: ReactNode;
}

export function BoardLoading({ connecting = false }: { connecting?: boolean }) {
  return (
    <div className="ws-message studio-loading text-sm font-medium" role="status">
      <LoaderCircle
        aria-hidden="true"
        className="size-5 motion-safe:animate-spin text-violet-600 dark:text-violet-400"
      />
      {connecting ? "Connecting to live board…" : "Opening board…"}
    </div>
  );
}

export function Room({ roomId, children }: RoomProps) {
  return (
    <LiveblocksProvider
      authEndpoint={`/api/boards/${roomId}/access`}
      resolveUsers={async ({ userIds }) => {
        try {
          const response = await fetch(`/api/users?ids=${userIds.join(",")}`);
          if (!response.ok) return [];

          const users: Array<{
            id: string;
            name: string;
            avatar?: string;
            color?: string;
          }> = await response.json();

          return users.map((user) => ({
            name: user.name || "Anonymous",
            avatar: user.avatar || "",
            color: user.color || getUserColor(user.id),
          }));
        } catch (error) {
          console.error("Error resolving users in Liveblocks:", error);
          return [];
        }
      }}
      //Mentions (@) Autocomplete Suggestion Callback
      resolveMentionSuggestions={async ({ text }) => {
        try {
          const response = await fetch(
            `/api/users/search?q=${encodeURIComponent(text)}`,
          );
          if (!response.ok) return [];

          const userIds: string[] = await response.json();
          return userIds; // Returns array of user IDs string for autocomplete
        } catch (error) {
          console.error("Error resolving mention suggestions:", error);
          return [];
        }
      }}
    >
      <RoomProvider
        id={roomId}
        initialPresence={{
          cursor: null,
          selection: null,
        }}
        initialStorage={{
          records: new LiveMap(),
        }}
      >
        <ClientSideSuspense fallback={<BoardLoading connecting />}>
          {children}
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
}
