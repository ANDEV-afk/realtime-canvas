"use client";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function Hint({ label, children }: { label: string; children: React.ReactElement }) {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent sideOffset={8} collisionPadding={10} className="pointer-events-none">
          {label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function TipButton(props: React.ComponentPropsWithoutRef<"button"> & { "aria-label": string }) {
  return (
    <Hint label={props["aria-label"]}>
      <button type="button" {...props} />
    </Hint>
  );
}
