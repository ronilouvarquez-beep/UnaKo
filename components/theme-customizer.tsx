"use client"

import * as React from "react"
import { useTheme } from "@/components/theme-provider"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import {
  DEFAULT_THEME,
  FONT_SIZE_LABELS,
  GRAY_COLORS,
  PRIMARY_COLORS,
  THEME_PRESETS,
  getGray,
  getPreset,
  getPrimary,
  randomTheme,
  themeToCss,
  type ThemeConfig,
  type ThemeMode,
} from "@/lib/theme-config"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ComputerIcon,
  Moon01Icon,
  PaletteIcon,
  RefreshIcon,
  Sun01Icon,
} from "@hugeicons/core-free-icons"

const STORAGE_KEY = "ckcm-theme"

type ThemeCustomizerContextValue = {
  config: ThemeConfig
  setConfig: React.Dispatch<React.SetStateAction<ThemeConfig>>
  setMode: (mode: ThemeMode) => void
  toggleMode: (resolvedTheme?: string) => void
  reset: () => void
  shuffle: () => void
}

const ThemeCustomizerContext =
  React.createContext<ThemeCustomizerContextValue | null>(null)

export function useThemeCustomizer() {
  const context = React.useContext(ThemeCustomizerContext)
  if (!context) {
    throw new Error("useThemeCustomizer must be used within ThemeCustomizerProvider")
  }
  return context
}

export function ThemeCustomizerProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { setTheme } = useTheme()
  const [config, setConfig] = React.useState<ThemeConfig>(DEFAULT_THEME)
  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setConfig({ ...DEFAULT_THEME, ...JSON.parse(stored) })
      } catch {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    }
    setReady(true)
  }, [])

  React.useEffect(() => {
    if (!ready) {
      return
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  }, [config, ready])

  React.useEffect(() => {
    if (!ready) {
      return
    }
    setTheme(config.mode)
  }, [config.mode, ready, setTheme])

  const setMode = React.useCallback((mode: ThemeMode) => {
    setConfig((current) => ({ ...current, mode }))
  }, [])

  const toggleMode = React.useCallback((resolvedTheme?: string) => {
    setConfig((current) => ({
      ...current,
      mode: resolvedTheme === "dark" ? "light" : "dark",
    }))
  }, [])

  const reset = React.useCallback(() => {
    setConfig(DEFAULT_THEME)
  }, [])

  const shuffle = React.useCallback(() => {
    setConfig((current) => ({ ...randomTheme(), mode: current.mode }))
  }, [])

  return (
    <ThemeCustomizerContext.Provider
      value={{ config, setConfig, setMode, toggleMode, reset, shuffle }}
    >
      <style>{themeToCss(config)}</style>
      {children}
    </ThemeCustomizerContext.Provider>
  )
}

function ColorSwatch({
  color,
  selected,
  onSelect,
  label,
}: {
  color: string
  selected: boolean
  onSelect: () => void
  label: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "size-5 rounded-full outline-offset-2 transition-[outline-width]",
        selected && "outline-2"
      )}
      style={{
        background: color,
        outlineColor: color,
      }}
    />
  )
}

export function ThemeCustomizer() {
  const { config, setConfig, setMode, reset, shuffle } = useThemeCustomizer()
  const selectedPrimary = getPrimary(config.primary)
  const selectedGray = getGray(config.gray)
  const selectedPreset = getPreset(config.preset)

  return (
    <PopoverTrigger>
      <Button variant="ghost" size="icon" aria-label="Customize theme">
        <HugeiconsIcon icon={PaletteIcon} strokeWidth={2} />
      </Button>
      <Popover
        placement="bottom end"
        className="w-80 gap-4 p-4"
      >
        <PopoverHeader>
          <PopoverTitle className="text-base font-semibold">
            Customize
          </PopoverTitle>
          <PopoverDescription>
            Pick a style and color for your components.
          </PopoverDescription>
        </PopoverHeader>
        <Separator />

        <div className="grid gap-1.5">
          <Label className="text-xs text-muted-foreground">Themes</Label>
          <Select
            aria-label="Themes"
            selectedKey={config.preset}
            onSelectionChange={(key) => {
              if (typeof key !== "string") {
                return
              }
              const preset = getPreset(key)
              setConfig((current) => ({
                ...current,
                preset: preset.id,
                primary: preset.primary,
                gray: preset.gray,
              }))
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                <span className="flex items-center gap-2">
                  <span
                    className="size-4 rounded-full"
                    style={{ background: selectedPrimary.swatch }}
                  />
                  {selectedPreset.name}
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {THEME_PRESETS.map((preset) => {
                const primary = getPrimary(preset.primary)
                return (
                  <SelectItem key={preset.id} id={preset.id} textValue={preset.name}>
                    <span
                      className="size-4 rounded-full"
                      style={{ background: primary.swatch }}
                    />
                    {preset.name}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>
        <Separator />

        <div className="grid gap-2">
          <Label className="text-xs text-muted-foreground">Primary Color</Label>
          <div className="grid grid-cols-7 gap-2">
            {PRIMARY_COLORS.map((color) => (
              <ColorSwatch
                key={color.id}
                color={color.swatch}
                label={color.name}
                selected={config.primary === color.id}
                onSelect={() =>
                  setConfig((current) => ({ ...current, primary: color.id }))
                }
              />
            ))}
          </div>
        </div>
        <Separator />

        <div className="grid gap-2">
          <Label className="text-xs text-muted-foreground">Gray Color</Label>
          <div className="grid grid-cols-7 gap-2">
            {GRAY_COLORS.map((color) => (
              <ColorSwatch
                key={color.id}
                color={color.swatch}
                label={color.name}
                selected={config.gray === color.id}
                onSelect={() =>
                  setConfig((current) => ({ ...current, gray: color.id }))
                }
              />
            ))}
          </div>
        </div>
        <Separator />

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">Radius</Label>
            <span className="text-xs text-muted-foreground">
              {config.radius.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}
            </span>
          </div>
          <Slider
            aria-label="Radius"
            value={config.radius}
            minValue={0}
            maxValue={1.5}
            step={0.125}
            onChange={(value) =>
              setConfig((current) => ({
                ...current,
                radius: typeof value === "number" ? value : value[0],
              }))
            }
          />
        </div>
        <Separator />

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">Font Size</Label>
            <span className="text-xs text-muted-foreground">
              {FONT_SIZE_LABELS[config.fontSize] ?? `${config.fontSize}px`}
            </span>
          </div>
          <Slider
            aria-label="Font size"
            value={config.fontSize}
            minValue={14}
            maxValue={18}
            step={1}
            onChange={(value) =>
              setConfig((current) => ({
                ...current,
                fontSize: typeof value === "number" ? value : value[0],
              }))
            }
          />
        </div>
        <Separator />

        <div className="grid gap-2">
          <Label className="text-xs text-muted-foreground">Mode</Label>
          <ToggleGroup
            selectionMode="single"
            selectedKeys={new Set([config.mode])}
            onSelectionChange={(keys) => {
              const value = [...keys][0]
              if (typeof value === "string") {
                setMode(value as ThemeMode)
              }
            }}
            className="grid w-full grid-cols-3"
            variant="outline"
          >
            <ToggleGroupItem id="system" className="w-full gap-1.5 text-xs">
              <HugeiconsIcon icon={ComputerIcon} strokeWidth={2} />
              System
            </ToggleGroupItem>
            <ToggleGroupItem id="light" className="w-full gap-1.5 text-xs">
              <HugeiconsIcon icon={Sun01Icon} strokeWidth={2} />
              Light
            </ToggleGroupItem>
            <ToggleGroupItem id="dark" className="w-full gap-1.5 text-xs">
              <HugeiconsIcon icon={Moon01Icon} strokeWidth={2} />
              Dark
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <Separator />

        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onPress={reset}>
            <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
            Reset
          </Button>
          <Button onPress={shuffle}>
            <HugeiconsIcon icon={PaletteIcon} strokeWidth={2} />
            Shuffle
          </Button>
        </div>
      </Popover>
    </PopoverTrigger>
  )
}
