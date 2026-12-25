"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { Upload, Camera, Settings2, Trash2 } from "lucide-react";
import { getPhotoUrl, isDirectlyUsableUrl } from "@/lib/photo-url";
import Image from "next/image";
import { calculateFileHash } from "@/lib/crypto";

interface WorkspaceSettingsFormProps {
  workspace: { id: string; name: string; slug: string; icon: string | null };
}

export function WorkspaceSettingsForm({
  workspace,
}: WorkspaceSettingsFormProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [name, setName] = useState(workspace.name);
  const [icon, setIcon] = useState(
    workspace.icon || session?.user?.image || null,
  );

  const initialIcon = workspace.icon || session?.user?.image || null;

  // FIX: displayUrl sirf tab set hoti hai jab woh directly usable ho.
  // Raw S3 key ko yahan kabhi mat daalo - blink isi se hota tha.
  const [displayUrl, setDisplayUrl] = useState<string | null>(
    initialIcon && isDirectlyUsableUrl(initialIcon) ? initialIcon : null,
  );

  // FIX: naya loading state - jab tak presigned URL resolve nahi hota,
  // spinner dikhao (blank box ya broken image ki jagah). Ye isUploading
  // se alag hai - ye "existing icon load ho raha hai" ke liye hai.
  const [isResolvingIcon, setIsResolvingIcon] = useState<boolean>(
    !!initialIcon && !isDirectlyUsableUrl(initialIcon),
  );

  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  useEffect(() => {
    if (displayUrl?.startsWith("blob:")) {
      return () => URL.revokeObjectURL(displayUrl);
    }
  }, [displayUrl]);

  // Never render a private object key as an image URL.
  useEffect(() => {
    if (
      !isResolvingIcon ||
      isUploading ||
      !initialIcon ||
      isDirectlyUsableUrl(initialIcon) ||
      initialIcon !== icon
    )
      return;
    const controller = new AbortController();
    void getPhotoUrl(initialIcon, controller.signal).then((url) => {
      if (controller.signal.aborted) return;
      setDisplayUrl(url);
      setIsResolvingIcon(false);
    });
    return () => controller.abort();
  }, [initialIcon, icon, isUploading, isResolvingIcon]);

  const userName = session?.user?.name || workspace.name;
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      file.type.startsWith("video/") ||
      /\.(mp4|mov|avi|webm|mkv|flv|wmv|m4v|3gp)$/i.test(file.name)
    ) {
      toast.error("Video files are not allowed for profile photos.");
      return;
    }

    // Immediate preview for snappy UI (blob: URL is directly usable, safe)
    const localPreview = URL.createObjectURL(file);
    setDisplayUrl(localPreview);
    setIsResolvingIcon(false);

    setIsUploading(true);

    try {
      // 🎯 Step 1: Client side SHA-256 Hash generate karo
      const fileHash = await calculateFileHash(file);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileHash", fileHash); //Step 2: Hash backend API route ko bhej do

      const res = await fetch("/api/upload/file", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to upload profile photo");

      const data = await res.json();
      const savedKeyOrUrl = data.key || data.url;

      if (!savedKeyOrUrl) throw new Error("Missing photo URL");
      {
        const saved = await fetch(`/api/workspaces/${workspace.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, icon: savedKeyOrUrl }),
        });
        if (!saved.ok) throw new Error("Failed to save workspace photo");
        setIcon(savedKeyOrUrl);

        await authClient
          .updateUser({ image: savedKeyOrUrl })
          .catch((err) =>
            console.warn("Failed to update user account image:", err),
          );

        toast.success(
          data.isDuplicate
            ? "Reused existing image"
            : "Profile photo updated successfully across your account and workspace",
        );
        window.dispatchEvent(new Event("workspaces-changed"));
        router.refresh();
      }
    } catch (err) {
      setDisplayUrl(await getPhotoUrl(icon));
      console.error("Profile photo upload error:", err);
      toast.error("Failed to upload profile photo");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSaving(true);
    try {
      const res = await fetch(`/api/workspaces/${workspace.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, icon }),
      });

      if (!res.ok) throw new Error("Failed to update workspace");

      toast.success("Workspace updated successfully");
      window.dispatchEvent(new Event("workspaces-changed"));
      router.refresh();
      router.push(`/workspace/${workspace.slug}`);
    } catch (err) {
      console.error("Update workspace error:", err);
      toast.error("Failed to update workspace");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="studio-profile">
      <form onSubmit={handleSubmit} className="studio-card space-y-5">
        <h2>
          <Settings2 size={19} /> General
        </h2>
        <div className="space-y-3">
          <Label className="text-sm font-medium">Profile photo</Label>
          <div className="flex items-center gap-4">
            <div
              className="studio-profile-photo size-20 shrink-0 rounded-2xl overflow-hidden grid place-items-center relative group"
              aria-busy={isUploading || isResolvingIcon || (!!displayUrl && loadedUrl !== displayUrl)}
            >
              <span aria-hidden="true" className="text-xl font-semibold">{initials}</span>
              {displayUrl && (
                <Image
                  key={displayUrl}
                  src={displayUrl}
                  alt={userName}
                  fill
                  unoptimized
                  priority
                  className="object-cover motion-safe:transition-opacity"
                  style={{ opacity: loadedUrl === displayUrl ? 1 : 0 }}
                  onLoad={() => setLoadedUrl(displayUrl)}
                  onError={() => setDisplayUrl(null)}
                />
              )}
              <label
                htmlFor="workspace-icon-upload"
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white cursor-pointer"
              >
                <Camera className="h-6 w-6 mb-1" />
                <span className="text-[10px] font-medium">Change</span>
              </label>
            </div>
            <div className="space-y-2">
              <input
                type="file"
                id="workspace-icon-upload"
                className="peer sr-only"
                accept="image/*"
                onChange={handleIconUpload}
                disabled={isUploading}
              />
              <Label
                htmlFor="workspace-icon-upload"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl peer-focus-visible:ring-2 studio-upload text-xs font-semibold cursor-pointer transition-all shadow-sm"
              >
                <Upload className="h-4 w-4" />
                {isUploading ? "Uploading..." : "Upload photo"}
              </Label>
              <p className="text-xs text-muted-foreground">
                Use a square PNG or JPG up to 100 MB. This also updates your
                account photo.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Workspace name</Label>
          <Input
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="slug">Workspace address</Label>
          <Input id="slug" value={"/workspace/" + workspace.slug} readOnly />
        </div>

        <Button
          className="studio-save"
          type="submit"
          disabled={isSaving || isUploading || !name.trim()}
        >
          {isSaving ? "Saving..." : "Save changes"}
        </Button>
      </form>

      <section className="studio-card studio-delete">
        <h2>
          <Trash2 size={17} /> Delete workspace
        </h2>
        <p className="text-sm text-muted-foreground">
          Deleting this workspace will permanently remove all boards and data.
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">Delete workspace</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete workspace</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete &ldquo;{workspace.name}&rdquo;?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  const res = await fetch(`/api/workspaces/${workspace.id}`, {
                    method: "DELETE",
                  });
                  if (!res.ok) toast.error("Unable to delete workspace");
                  else {
                    window.dispatchEvent(new Event("workspaces-changed"));
                    router.push("/workspace");
                  }
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/80"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </div>
  );
}
