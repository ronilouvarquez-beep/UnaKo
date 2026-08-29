"use client"

import * as React from "react"

type ThemeProviderProps = {
  children: React.ReactNode
  attribute?: "class" | "data-theme"
  defaultTheme?: string
  enableSystem?: boolean
  disableTransitionOnChange?: boolean
}

type ThemeContextValue = {
  theme: string
  resolvedTheme: string
  setTheme: (theme: string) => void
  themes: string[]
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

export function ThemeProvider({
  children,
  attribute = "data-theme",
  defaultTheme = "system",
  enableSystem = true,
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState(defaultTheme)
  const [resolvedTheme, setResolvedTheme] = React.useState("light")

  const setTheme = React.useCallback((nextTheme: string) => {
    setThemeState(nextTheme)
    window.localStorage.setItem("theme", nextTheme)
  }, [])

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const resolve = (current: string) =>
      current === "system" && enableSystem
        ? media.matches
          ? "dark"
          : "light"
        : current

    const apply = (current: string) => {
      const resolved = resolve(current)
      setResolvedTheme(resolved)
      const root = document.documentElement
      if (attribute === "class") {
        root.classList.remove("light", "dark")
        root.classList.add(resolved)
      } else {
        root.setAttribute("data-theme", resolved)
      }
    }

    apply(theme)
    const onChange = () => apply(theme)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [attribute, enableSystem, theme])

  return (
    <ThemeContext.Provider
      value={{ theme, resolvedTheme, setTheme, themes: ["light", "dark", "system"] }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = React.useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider")
  }
  return context
}
