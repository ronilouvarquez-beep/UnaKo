"use client"

import { useTheme } from "@/components/theme-provider"
import { ThemeCustomizer, useThemeCustomizer } from "@/components/theme-customizer"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { Moon01Icon, Sun01Icon } from "@hugeicons/core-free-icons"

export function LandingThemeControls() {
  const { resolvedTheme } = useTheme()
  const { toggleMode } = useThemeCustomizer()
  const isDark = resolvedTheme === "dark"

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size="icon"
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        onPress={() => toggleMode(resolvedTheme)}
      >
        <HugeiconsIcon icon={isDark ? Sun01Icon : Moon01Icon} strokeWidth={2} />
      </Button>
      <ThemeCustomizer />
    </div>
  )
}
