"use client"

import { useTheme } from "@/components/theme-provider"
import { ThemeCustomizer, useThemeCustomizer } from "@/components/theme-customizer"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { Moon01Icon, Sun01Icon } from "@hugeicons/core-free-icons"

export function LandingThemeControls() {
  const { resolvedTheme } = useTheme()
  const { setMode } = useThemeCustomizer()
  const isDark = resolvedTheme === "dark"

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Light mode"
        aria-pressed={!isDark}
        className={!isDark ? "text-foreground" : "text-muted-foreground"}
        onPress={() => setMode("light")}
      >
        <HugeiconsIcon icon={Sun01Icon} strokeWidth={2} />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Dark mode"
        aria-pressed={isDark}
        className={isDark ? "text-foreground" : "text-muted-foreground"}
        onPress={() => setMode("dark")}
      >
        <HugeiconsIcon icon={Moon01Icon} strokeWidth={2} />
      </Button>
      <ThemeCustomizer />
    </div>
  )
}
