"use client"

import * as React from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

export function LoginSplash({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = React.useState<"run" | "logo" | "out">("run")

  React.useEffect(() => {
    const logoTimer = window.setTimeout(() => setPhase("logo"), 1700)
    const outTimer = window.setTimeout(() => setPhase("out"), 2800)
    const doneTimer = window.setTimeout(onDone, 3400)
    return () => {
      window.clearTimeout(logoTimer)
      window.clearTimeout(outTimer)
      window.clearTimeout(doneTimer)
    }
  }, [onDone])

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-background transition-opacity duration-500",
        phase === "out" && "pointer-events-none opacity-0"
      )}
    >
      <div
        className={cn(
          "absolute flex flex-col items-center transition-all duration-500",
          phase === "run" ? "scale-100 opacity-100" : "scale-75 opacity-0"
        )}
      >
        <div style={{ animation: "splash-run 1.55s ease-out forwards" }}>
          <div style={{ animation: "splash-bob 0.32s ease-in-out infinite" }}>
            <RunningPerson />
          </div>
        </div>
        <span
          className="mt-2 h-1 w-16 rounded-full bg-foreground/20"
          style={{ animation: "splash-dust 0.32s ease-in-out infinite" }}
        />
      </div>

      <div
        className={cn(
          "flex flex-col items-center gap-3 transition-all duration-500",
          phase === "run" ? "scale-90 opacity-0" : "scale-100 opacity-100"
        )}
      >
        <Image
          src="/logo-dark.png"
          alt=""
          width={88}
          height={88}
          className="h-20 w-auto object-contain"
          priority
        />
        <p className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">UnaKo</p>
      </div>
    </div>
  )
}

function RunningPerson() {
  return (
    <svg
      viewBox="0 0 80 110"
      className="h-28 w-auto text-foreground"
      aria-hidden="true"
    >
      <circle cx="48" cy="16" r="8" fill="currentColor" />
      <path
        d="M46 24c-2 10-4 18-8 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <g style={{ transformOrigin: "38px 48px", animation: "splash-stride-opp 0.32s ease-in-out infinite" }}>
        <path
          d="M38 48c8 4 14 2 20-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
      <g style={{ transformOrigin: "38px 48px", animation: "splash-stride 0.32s ease-in-out infinite" }}>
        <path
          d="M38 48c-6 6-4 12 4 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
      <g style={{ transformOrigin: "38px 72px", animation: "splash-stride 0.32s ease-in-out infinite" }}>
        <path
          d="M38 72c-8 10-6 20 2 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      <g style={{ transformOrigin: "38px 72px", animation: "splash-stride-opp 0.32s ease-in-out infinite" }}>
        <path
          d="M38 72c10 8 8 18 2 26"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      <circle cx="62" cy="78" r="3.5" className="fill-orange-400" />
    </svg>
  )
}
