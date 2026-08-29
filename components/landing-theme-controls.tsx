"use client"

import { ThemeCustomizer, useThemeCustomizer } from "@/components/theme-customizer"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { Moon01Icon, Sun01Icon } from "@hugeicons/core-free-icons"

export function LandingThemeControls() {
  const { toggleMode } = useThemeCustomizer()

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle theme"
        onPress={() => {
          const isDark = document.documentElement.classList.contains("dark")
          toggleMode(isDark ? "dark" : "light")
        }}
      >
        <HugeiconsIcon icon={Sun01Icon} strokeWidth={2} className="hidden dark:block" />
        <HugeiconsIcon icon={Moon01Icon} strokeWidth={2} className="dark:hidden" />
      </Button>
      <ThemeCustomizer />
    </div>
  )
}
