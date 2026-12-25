"use client";

import { LoaderCircle } from "lucide-react";
import { usePreference } from "@/hooks/use-preference";

export default function Loading() {
  const day = usePreference("cb-workspace-appearance", "day");
  return (
    <div
      role="status"
      className={
        "flex h-dvh items-center justify-center gap-3 text-sm font-medium " +
        (day ? "bg-[#f6f7fb] text-[#171b30]" : "bg-black text-[#f3f4fc]")
      }
    >
      <LoaderCircle className="size-5 text-violet-500 motion-safe:animate-spin" />
      Opening workspace...
    </div>
  );
}
