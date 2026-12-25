"use client";
import { useLayoutEffect } from "react";
import { useEditor, useValue, react } from "tldraw";
import { Grid3X3, Maximize2, Minimize2 } from "lucide-react";
import { savePreference, usePreference } from "@/hooks/use-preference";

export function StudioTools() {
  const editor = useEditor();
  const day = usePreference("cb-workspace-appearance", "day");
  const grid = useValue("grid", () => editor.getInstanceState().isGridMode, [
    editor,
  ]);
  const focus = useValue("focus", () => editor.getInstanceState().isFocusMode, [
    editor,
  ]);
  useLayoutEffect(() => {
    editor.user.updateUserPreferences({ colorScheme: day ? "light" : "dark" });
    // Native tldraw menu and keyboard shortcuts also change the shared theme.
    return react("Sync board appearance", () => {
      const dark = editor.user.getIsDarkMode();
      if (dark === day) savePreference("cb-workspace-appearance", dark ? "night" : "day");
    });
  }, [editor, day]);
  return (
    <div className="studio-tools" role="group" aria-label="Canvas view">
      <button
        type="button"
        title={grid ? "Hide grid" : "Show grid"}
        aria-label="Show grid"
        aria-pressed={grid}
        onClick={() => editor.updateInstanceState({ isGridMode: !grid })}
      >
        <Grid3X3 />
      </button>
      <button
        type="button"
        title={focus ? "Exit focus mode" : "Focus mode"}
        aria-label="Focus mode"
        aria-pressed={focus}
        onClick={() => editor.updateInstanceState({ isFocusMode: !focus })}
      >
        {focus ? <Minimize2 /> : <Maximize2 />}
      </button>
    </div>
  );
}
