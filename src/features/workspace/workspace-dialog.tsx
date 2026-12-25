"use client";

import { useEffect, useState } from "react";
import { LayoutDashboard } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getPhotoUrl } from "@/lib/photo-url";
import { useWorkspace } from "./workspace-context";

export function WorkspaceAvatar({ photo, initials }: {
  photo?: string | null;
  initials?: string;
}) {
  const [image, setImage] = useState<{ photo: string; url: string }>();
  useEffect(() => {
    if (!photo) return;
    const controller = new AbortController();
    void getPhotoUrl(photo, controller.signal).then((url) => {
      if (url && !controller.signal.aborted) setImage({ photo, url });
    });
    return () => controller.abort();
  }, [photo]);

  return (
    <Avatar size={initials === undefined ? "lg" : "default"} aria-hidden="true">
      {image && image.photo === photo && <AvatarImage src={image.url} alt="" />}
      <AvatarFallback className="bg-violet-500/10 text-xs font-semibold text-violet-700 dark:text-violet-300">
        {initials ?? <LayoutDashboard size={19} />}
      </AvatarFallback>
    </Avatar>
  );
}

export function WorkspaceDialogHeader({ title }: { title: string }) {
  const { workspace, user } = useWorkspace();
  return (
    <DialogHeader className="flex-row items-center gap-3">
      <WorkspaceAvatar photo={workspace?.icon || user?.image} />
      <div className="min-w-0">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="truncate">{workspace?.name}</DialogDescription>
      </div>
    </DialogHeader>
  );
}
