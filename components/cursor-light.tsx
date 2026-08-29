"use client"

import * as React from "react"

export function CursorLight({ children }: { children: React.ReactNode }) {
  const rootRef = React.useRef<HTMLDivElement>(null)

  const onMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const root = rootRef.current
    if (!root) return
    const rect = root.getBoundingClientRect()
    root.style.setProperty("--cursor-x", `${event.clientX - rect.left}px`)
    root.style.setProperty("--cursor-y", `${event.clientY - rect.top}px`)
    root.querySelectorAll<HTMLElement>("[data-cursor-light]").forEach((box) => {
      const boxRect = box.getBoundingClientRect()
      box.style.setProperty("--glow-x", `${event.clientX - boxRect.left}px`)
      box.style.setProperty("--glow-y", `${event.clientY - boxRect.top}px`)
    })
  }

  return (
    <div
      ref={rootRef}
      onMouseMove={onMouseMove}
      className="relative flex min-h-svh flex-1 flex-col overflow-hidden bg-background text-foreground"
      style={{ "--cursor-x": "50%", "--cursor-y": "18%" } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
