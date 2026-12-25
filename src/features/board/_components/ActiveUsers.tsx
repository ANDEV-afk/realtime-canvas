// components/ActiveUsers.tsx
"use client";

import { useOthers, useSelf } from "@liveblocks/react/suspense";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { getUserColor } from "@/lib/user-color";

function Participant({ info, id, self = false }: {
  info?: { name?: string; avatar?: string; color?: string };
  id?: string;
  self?: boolean;
}) {
  const name = info?.name || (self ? "Anonymous" : "Guest User");
  const photo = info?.avatar;
  return (
    <div
      role="img"
      tabIndex={0}
      aria-label={self ? `You (${name})` : name}
      className="studio-avatar relative rounded-full font-semibold ring-2 ring-background hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-violet-400 motion-safe:transition-transform hover:scale-105"
    >
      <Avatar className="size-full">
        {photo && /^https?:\/\//i.test(photo) && <AvatarImage src={photo} alt="" />}
        <AvatarFallback className="text-white uppercase" style={{ backgroundColor: info?.color || getUserColor(id || name) }}>
          {name[0]}
        </AvatarFallback>
      </Avatar>
    </div>
  );
}

export const ActiveUsers = () => {
  // Current Liveblocks room mein connected saare doosre users
  const others = useOthers();
  // Current logged-in user
  const self = useSelf();

  const maxVisibleAvatars = 3;
  const visibleOthers = others.slice(0, maxVisibleAvatars);
  const remainingCount = others.length - maxVisibleAvatars;

  return (
    <div className="studio-presence flex shrink-0 items-center gap-1">
        <div className="flex items-center -space-x-2 overflow-visible">
          {self && <Participant info={self.info} id={self.id} self />}
          {visibleOthers.map(({ connectionId, id, info }) => (
            <Participant key={connectionId} info={info} id={id} />
          ))}

          {/* Excess Users Counter Badge */}
          {remainingCount > 0 && (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium ring-2 ring-background pointer-events-auto">
              +{remainingCount}
            </div>
          )}
        </div>

      {/* Online Counter Text */}
      <span className="ml-2 text-xs font-medium text-muted-foreground">
        {others.length + 1}
        <span className="studio-online"> online</span>
      </span>
    </div>
  );
};
