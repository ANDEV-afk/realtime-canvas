"use client";

import { createContext, useContext } from "react";
import { createPortal } from "react-dom";
import { DefaultMenuPanel } from "tldraw";
import { usePreference } from "@/hooks/use-preference";

export const MenuHost = createContext<HTMLDivElement | null>(null);

// Render the native panel within tldraw's UI providers, but outside the canvas.
export function HeaderPageMenu(){
 const target=useContext(MenuHost);
 const day=usePreference("cb-workspace-appearance","day");
 return target ? createPortal(<div className={"tl-container tl-theme__"+(day?"light":"dark")}><DefaultMenuPanel/></div>,target) : null;
}
