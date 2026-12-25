"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Settings2 } from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { getPhotoUrl, isDirectlyUsableUrl } from "@/lib/photo-url";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface SidebarUserProps {
  user: { name: string; email: string; image?: string | null };
  workspaceSlug: string;
}

export function SidebarUser({ user: initialUser, workspaceSlug }: SidebarUserProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user || initialUser;
  const [photo, setPhoto] = useState<{ key: string; url: string }>();
  const image = user.image;
  const avatarUrl = image && isDirectlyUsableUrl(image)
    ? image
    : photo?.key === image ? photo?.url : null;

  useEffect(() => {
    if (!image || isDirectlyUsableUrl(image)) return;
    const controller = new AbortController();
    void getPhotoUrl(image, controller.signal).then((url) => {
      if (url && !controller.signal.aborted) setPhoto({ key: image, url });
    });
    return () => controller.abort();
  }, [image]);

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent">
              <Avatar size="sm" className="rounded-lg overflow-hidden">
                {avatarUrl ? (
                  <AvatarImage src={avatarUrl} alt={user.name} className="object-cover h-full w-full" />
                ) : null}
                <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{user.name}</span>
                <span className="truncate text-xs text-muted-foreground">{user.email}</span>
              </div>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={4} className="w-56">
            <DropdownMenuItem onClick={() => router.push(`/workspace/${workspaceSlug}/settings`)}>
              <Settings2 className="size-4" />
              Workspace settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => authClient.signOut().then(() => router.push("/login"))}
            >
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
