"use client";

import { useEffect, useRef } from "react";

// tldraw dynamically mounts overflow tools and replaces the style panel on mobile.
// The page menu and board actions render into the header through portals.
export function CanvasTooltips() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tip = ref.current!;
    const studio = tip.parentElement!;
    const container =
      studio.closest<HTMLElement>('[data-slot="sidebar-inset"]') ?? studio;
    let active: HTMLElement | null = null;
    let title: string | null = null;
    let suppliedLabel = false;
    let timer: number | undefined;

    function hide() {
      clearTimeout(timer);
      if (active && title && !active.hasAttribute("title")) {
        active.title = title;
      }
      if (
        active &&
        suppliedLabel &&
        active.getAttribute("aria-label") === title
      ) {
        active.removeAttribute("aria-label");
      }
      active = null;
      tip.hidden = true;
    }

    function show(event: PointerEvent | FocusEvent) {
      if (
        event instanceof PointerEvent &&
        (event.buttons || event.pointerType !== "mouse")
      )
        return;
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>(
        "button, a[href], [role=slider], .studio-avatar",
      );
      if (!target || target === active) return;
      const header = target.closest(".studio-bar, .ws-trigger");
      if (!header && target.matches(":disabled")) return;
      const panel = target.closest(
        ".tlui-toolbar, .tlui-style-panel, .tlui-toolbar__overflow, .tlui-buttons__grid, .tlui-navigation-panel",
      );
      if (
        (!header && !panel) ||
        (event.type === "focusin" && !target.matches(":focus-visible"))
      )
        return;
      const label = target.title || target.getAttribute("aria-label");
      if (!label) return;
      hide();
      active = target;
      title = target.getAttribute("title");
      // Preserve native accessible names on buttons that only have a title.
      suppliedLabel = !target.hasAttribute("aria-label");
      if (suppliedLabel) target.setAttribute("aria-label", label);
      target.removeAttribute("title");
      timer = window.setTimeout(
        () => {
          if (!target.isConnected || !target.matches(":hover, :focus-visible"))
            return hide();
          const rect = target.getBoundingClientRect();
          const canvas = studio.getBoundingClientRect();
          tip.textContent = target.matches(".tlui-page-menu__trigger")
            ? "Manage pages"
            : label;
          tip.hidden = false;
          const { offsetWidth: w, offsetHeight: h } = tip;
          const beside =
            target.closest(".tlui-style-panel") &&
            rect.left - canvas.left > w + 12;
          const x = beside
            ? rect.left - w - 9
            : rect.left + (rect.width - w) / 2;
          const y = header
            ? rect.bottom + 8
            : beside
              ? rect.top + (rect.height - h) / 2
              : rect.top - h - 9;
          tip.style.left =
            Math.round(
              Math.max(6, Math.min(x - canvas.left, canvas.width - w - 6)),
            ) + "px";
          tip.style.top =
            Math.round(
              Math.max(6, Math.min(y - canvas.top, canvas.height - h - 6)),
            ) + "px";
        },
        event.type === "focusin" ? 0 : 320,
      );
    }

    function leave(event: PointerEvent | FocusEvent) {
      if (
        active &&
        (!(event.relatedTarget instanceof Node) ||
          !active.contains(event.relatedTarget))
      )
        hide();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") hide();
    }

    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    container.addEventListener("pointerover", show, options);
    container.addEventListener("focusin", show, options);
    container.addEventListener("pointerout", leave, options);
    container.addEventListener("focusout", leave, options);
    container.addEventListener("pointerdown", hide, options);
    container.addEventListener("scroll", hide, options);
    window.addEventListener("keydown", escape, options);
    window.addEventListener("resize", hide, options);
    window.addEventListener("blur", hide, options);
    return () => {
      controller.abort();
      hide();
    };
  }, []);

  return <div ref={ref} className="studio-tip" hidden aria-hidden="true" />;
}
