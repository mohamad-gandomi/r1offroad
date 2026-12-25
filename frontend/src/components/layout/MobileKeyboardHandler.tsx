"use client"

import { useEffect } from "react"

const EDITABLE_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="file"]):not([type="range"]):not([type="color"]), textarea, select, [contenteditable="true"]'

function isEditable(el: Element | null): el is HTMLElement {
  return Boolean(el && el instanceof HTMLElement && el.matches(EDITABLE_SELECTOR))
}

function getKeyboardOverlap(): number {
  const vv = window.visualViewport
  if (!vv) return 0
  // Compare full layout height vs visible height excluding keyboard.
  return Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))
}

function scrollFieldIntoView(el: HTMLElement) {
  if (!el.isConnected) return
  const vv = window.visualViewport
  const visibleTop = vv ? vv.offsetTop + 16 : 16
  // Keep extra clearance above fixed bottom nav / checkout action bar.
  const bottomBarClearance = 88
  const visibleBottom = (vv ? vv.offsetTop + vv.height : window.innerHeight) - bottomBarClearance
  const rect = el.getBoundingClientRect()

  if (rect.bottom > visibleBottom || rect.top < visibleTop) {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    el.scrollIntoView({
      block: "center",
      inline: "nearest",
      behavior: prefersReduced ? "auto" : "smooth",
    })
  }
}

export function MobileKeyboardHandler() {
  useEffect(() => {
    if (typeof window === "undefined") return

    const root = document.documentElement
    let timer: ReturnType<typeof setTimeout> | null = null

    const scheduleEnsureVisible = (delay = 120) => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        const active = document.activeElement
        if (isEditable(active)) {
          scrollFieldIntoView(active)
        }
      }, delay)
    }

    const syncViewportState = () => {
      const overlap = getKeyboardOverlap()
      const keyboardOpen = overlap > 80
      root.style.setProperty("--kb-offset", keyboardOpen ? `${overlap}px` : "0px")
      if (keyboardOpen) {
        root.dataset.keyboardOpen = "true"
        scheduleEnsureVisible(80)
      } else {
        delete root.dataset.keyboardOpen
      }
    }

    const onFocusIn = (e: FocusEvent) => {
      if (isEditable(e.target as Element | null)) {
        // Delay gives mobile OS keyboard animation time to resize the viewport.
        scheduleEnsureVisible(250)
      }
    }

    const onFocusOut = () => {
      setTimeout(() => {
        if (!isEditable(document.activeElement) && getKeyboardOverlap() <= 80) {
          root.style.setProperty("--kb-offset", "0px")
          delete root.dataset.keyboardOpen
        }
      }, 150)
    }

    const vv = window.visualViewport
    vv?.addEventListener("resize", syncViewportState)
    vv?.addEventListener("scroll", syncViewportState)
    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("focusout", onFocusOut)

    return () => {
      if (timer) clearTimeout(timer)
      vv?.removeEventListener("resize", syncViewportState)
      vv?.removeEventListener("scroll", syncViewportState)
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("focusout", onFocusOut)
      root.style.removeProperty("--kb-offset")
      delete root.dataset.keyboardOpen
    }
  }, [])

  return null
}
