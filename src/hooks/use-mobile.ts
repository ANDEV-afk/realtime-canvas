import * as React from "react"

const MOBILE_BREAKPOINT = 768
const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(onStoreChange: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY)
  // `change` can be missed when a window is maximized, moved between displays
  // or resized while the main thread is busy (for example while a board loads).
  // Listen to resize as well and always re-read the media query.
  mql.addEventListener("change", onStoreChange)
  window.addEventListener("resize", onStoreChange)
  window.addEventListener("orientationchange", onStoreChange)
  return () => {
    mql.removeEventListener("change", onStoreChange)
    window.removeEventListener("resize", onStoreChange)
    window.removeEventListener("orientationchange", onStoreChange)
  }
}

function getSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches
}

function getServerSnapshot() {
  return false
}

export function useIsMobile() {
  // useSyncExternalStore keeps this in lockstep with the same media query CSS
  // uses (Tailwind's `md:` breakpoint), so the mobile Sheet can never stay
  // mounted on a desktop viewport.
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
