export type ThemeMode = "system" | "light" | "dark"

export type ThemeConfig = {
  preset: string
  primary: string
  gray: string
  radius: number
  fontSize: number
  mode: ThemeMode
}

export const DEFAULT_THEME: ThemeConfig = {
  preset: "black",
  primary: "black",
  gray: "neutral",
  radius: 0.625,
  fontSize: 16,
  mode: "system",
}

type ColorPair = {
  id: string
  name: string
  swatch: string
  light: string
  dark: string
  foregroundLight: string
  foregroundDark: string
}

type GrayScale = {
  id: string
  name: string
  swatch: string
  light: {
    background: string
    foreground: string
    card: string
    secondary: string
    muted: string
    mutedForeground: string
    border: string
    sidebar: string
  }
  dark: {
    background: string
    foreground: string
    card: string
    secondary: string
    muted: string
    mutedForeground: string
    border: string
    sidebar: string
  }
}

function hueColor(
  id: string,
  name: string,
  hue: number,
  chroma = 0.2
): ColorPair {
  return {
    id,
    name,
    swatch: `oklch(0.68 ${chroma} ${hue})`,
    light: `oklch(0.55 ${chroma} ${hue})`,
    dark: `oklch(0.72 ${chroma * 0.9} ${hue})`,
    foregroundLight: "oklch(0.985 0 0)",
    foregroundDark: "oklch(0.205 0 0)",
  }
}

export const PRIMARY_COLORS: ColorPair[] = [
  {
    id: "black",
    name: "Black",
    swatch: "oklch(0.205 0 0)",
    light: "oklch(0.205 0 0)",
    dark: "oklch(0.922 0 0)",
    foregroundLight: "oklch(0.985 0 0)",
    foregroundDark: "oklch(0.205 0 0)",
  },
  hueColor("red", "Red", 25, 0.22),
  hueColor("orange", "Orange", 50, 0.2),
  hueColor("amber", "Amber", 75, 0.18),
  hueColor("yellow", "Yellow", 95, 0.17),
  hueColor("lime", "Lime", 125, 0.19),
  hueColor("green", "Green", 145, 0.18),
  hueColor("emerald", "Emerald", 160, 0.16),
  hueColor("teal", "Teal", 180, 0.14),
  hueColor("cyan", "Cyan", 200, 0.14),
  hueColor("sky", "Sky", 230, 0.14),
  hueColor("blue", "Blue", 255, 0.18),
  hueColor("indigo", "Indigo", 275, 0.18),
  hueColor("violet", "Violet", 290, 0.18),
  hueColor("purple", "Purple", 305, 0.18),
  hueColor("fuchsia", "Fuchsia", 330, 0.2),
  hueColor("pink", "Pink", 350, 0.18),
  hueColor("rose", "Rose", 15, 0.2),
  hueColor("brown", "Brown", 55, 0.1),
  {
    id: "zinc",
    name: "Zinc",
    swatch: "oklch(0.37 0.01 260)",
    light: "oklch(0.37 0.01 260)",
    dark: "oklch(0.87 0.01 260)",
    foregroundLight: "oklch(0.985 0 0)",
    foregroundDark: "oklch(0.205 0 0)",
  },
  {
    id: "slate",
    name: "Slate",
    swatch: "oklch(0.37 0.04 260)",
    light: "oklch(0.37 0.04 260)",
    dark: "oklch(0.87 0.03 260)",
    foregroundLight: "oklch(0.985 0 0)",
    foregroundDark: "oklch(0.205 0 0)",
  },
]

export const GRAY_COLORS: GrayScale[] = [
  {
    id: "neutral",
    name: "Neutral",
    swatch: "oklch(0.37 0 0)",
    light: {
      background: "oklch(1 0 0)",
      foreground: "oklch(0.145 0 0)",
      card: "oklch(1 0 0)",
      secondary: "oklch(0.97 0 0)",
      muted: "oklch(0.97 0 0)",
      mutedForeground: "oklch(0.556 0 0)",
      border: "oklch(0.922 0 0)",
      sidebar: "oklch(0.985 0 0)",
    },
    dark: {
      background: "oklch(0.145 0 0)",
      foreground: "oklch(0.985 0 0)",
      card: "oklch(0.205 0 0)",
      secondary: "oklch(0.269 0 0)",
      muted: "oklch(0.269 0 0)",
      mutedForeground: "oklch(0.708 0 0)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.205 0 0)",
    },
  },
  {
    id: "stone",
    name: "Stone",
    swatch: "oklch(0.37 0.02 70)",
    light: {
      background: "oklch(0.99 0.005 80)",
      foreground: "oklch(0.16 0.02 70)",
      card: "oklch(0.995 0.004 80)",
      secondary: "oklch(0.96 0.01 80)",
      muted: "oklch(0.96 0.01 80)",
      mutedForeground: "oklch(0.55 0.02 70)",
      border: "oklch(0.91 0.015 75)",
      sidebar: "oklch(0.98 0.008 80)",
    },
    dark: {
      background: "oklch(0.16 0.015 70)",
      foreground: "oklch(0.98 0.01 80)",
      card: "oklch(0.22 0.015 70)",
      secondary: "oklch(0.28 0.015 70)",
      muted: "oklch(0.28 0.015 70)",
      mutedForeground: "oklch(0.71 0.02 70)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.22 0.015 70)",
    },
  },
  {
    id: "zinc",
    name: "Zinc",
    swatch: "oklch(0.37 0.01 260)",
    light: {
      background: "oklch(1 0 0)",
      foreground: "oklch(0.14 0.02 260)",
      card: "oklch(1 0 0)",
      secondary: "oklch(0.97 0.005 260)",
      muted: "oklch(0.97 0.005 260)",
      mutedForeground: "oklch(0.55 0.02 260)",
      border: "oklch(0.92 0.01 260)",
      sidebar: "oklch(0.985 0.004 260)",
    },
    dark: {
      background: "oklch(0.14 0.02 260)",
      foreground: "oklch(0.985 0 0)",
      card: "oklch(0.21 0.02 260)",
      secondary: "oklch(0.27 0.015 260)",
      muted: "oklch(0.27 0.015 260)",
      mutedForeground: "oklch(0.71 0.02 260)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.21 0.02 260)",
    },
  },
  {
    id: "slate",
    name: "Slate",
    swatch: "oklch(0.37 0.04 260)",
    light: {
      background: "oklch(0.99 0.005 250)",
      foreground: "oklch(0.15 0.04 260)",
      card: "oklch(1 0.004 250)",
      secondary: "oklch(0.96 0.015 250)",
      muted: "oklch(0.96 0.015 250)",
      mutedForeground: "oklch(0.55 0.03 260)",
      border: "oklch(0.91 0.02 250)",
      sidebar: "oklch(0.98 0.01 250)",
    },
    dark: {
      background: "oklch(0.15 0.03 260)",
      foreground: "oklch(0.98 0.01 250)",
      card: "oklch(0.21 0.03 260)",
      secondary: "oklch(0.28 0.03 260)",
      muted: "oklch(0.28 0.03 260)",
      mutedForeground: "oklch(0.71 0.03 250)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.21 0.03 260)",
    },
  },
  {
    id: "gray",
    name: "Gray",
    swatch: "oklch(0.4 0.01 250)",
    light: {
      background: "oklch(1 0 0)",
      foreground: "oklch(0.15 0.01 250)",
      card: "oklch(1 0 0)",
      secondary: "oklch(0.96 0.008 250)",
      muted: "oklch(0.96 0.008 250)",
      mutedForeground: "oklch(0.55 0.015 250)",
      border: "oklch(0.92 0.01 250)",
      sidebar: "oklch(0.985 0.005 250)",
    },
    dark: {
      background: "oklch(0.15 0.01 250)",
      foreground: "oklch(0.985 0 0)",
      card: "oklch(0.21 0.01 250)",
      secondary: "oklch(0.27 0.01 250)",
      muted: "oklch(0.27 0.01 250)",
      mutedForeground: "oklch(0.71 0.01 250)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.21 0.01 250)",
    },
  },
  {
    id: "mauve",
    name: "Mauve",
    swatch: "oklch(0.4 0.04 320)",
    light: {
      background: "oklch(0.99 0.01 320)",
      foreground: "oklch(0.16 0.03 320)",
      card: "oklch(0.995 0.008 320)",
      secondary: "oklch(0.96 0.015 320)",
      muted: "oklch(0.96 0.015 320)",
      mutedForeground: "oklch(0.55 0.03 320)",
      border: "oklch(0.91 0.02 320)",
      sidebar: "oklch(0.98 0.012 320)",
    },
    dark: {
      background: "oklch(0.16 0.03 320)",
      foreground: "oklch(0.98 0.01 320)",
      card: "oklch(0.22 0.03 320)",
      secondary: "oklch(0.28 0.03 320)",
      muted: "oklch(0.28 0.03 320)",
      mutedForeground: "oklch(0.71 0.03 320)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.22 0.03 320)",
    },
  },
  {
    id: "olive",
    name: "Olive",
    swatch: "oklch(0.4 0.04 130)",
    light: {
      background: "oklch(0.99 0.01 130)",
      foreground: "oklch(0.16 0.03 130)",
      card: "oklch(0.995 0.008 130)",
      secondary: "oklch(0.96 0.015 130)",
      muted: "oklch(0.96 0.015 130)",
      mutedForeground: "oklch(0.55 0.03 130)",
      border: "oklch(0.91 0.02 130)",
      sidebar: "oklch(0.98 0.012 130)",
    },
    dark: {
      background: "oklch(0.16 0.03 130)",
      foreground: "oklch(0.98 0.01 130)",
      card: "oklch(0.22 0.03 130)",
      secondary: "oklch(0.28 0.03 130)",
      muted: "oklch(0.28 0.03 130)",
      mutedForeground: "oklch(0.71 0.03 130)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.22 0.03 130)",
    },
  },
  {
    id: "mist",
    name: "Mist",
    swatch: "oklch(0.42 0.03 230)",
    light: {
      background: "oklch(0.99 0.01 230)",
      foreground: "oklch(0.16 0.03 230)",
      card: "oklch(0.995 0.008 230)",
      secondary: "oklch(0.96 0.015 230)",
      muted: "oklch(0.96 0.015 230)",
      mutedForeground: "oklch(0.55 0.03 230)",
      border: "oklch(0.91 0.02 230)",
      sidebar: "oklch(0.98 0.012 230)",
    },
    dark: {
      background: "oklch(0.16 0.03 230)",
      foreground: "oklch(0.98 0.01 230)",
      card: "oklch(0.22 0.03 230)",
      secondary: "oklch(0.28 0.03 230)",
      muted: "oklch(0.28 0.03 230)",
      mutedForeground: "oklch(0.71 0.03 230)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.22 0.03 230)",
    },
  },
  {
    id: "taupe",
    name: "Taupe",
    swatch: "oklch(0.4 0.03 50)",
    light: {
      background: "oklch(0.99 0.01 55)",
      foreground: "oklch(0.16 0.03 50)",
      card: "oklch(0.995 0.008 55)",
      secondary: "oklch(0.96 0.015 55)",
      muted: "oklch(0.96 0.015 55)",
      mutedForeground: "oklch(0.55 0.03 50)",
      border: "oklch(0.91 0.02 50)",
      sidebar: "oklch(0.98 0.012 55)",
    },
    dark: {
      background: "oklch(0.16 0.03 50)",
      foreground: "oklch(0.98 0.01 55)",
      card: "oklch(0.22 0.03 50)",
      secondary: "oklch(0.28 0.03 50)",
      muted: "oklch(0.28 0.03 50)",
      mutedForeground: "oklch(0.71 0.03 50)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.22 0.03 50)",
    },
  },
  {
    id: "midnight",
    name: "Midnight",
    swatch: "oklch(0.28 0.05 270)",
    light: {
      background: "oklch(0.99 0.01 270)",
      foreground: "oklch(0.16 0.04 270)",
      card: "oklch(0.995 0.008 270)",
      secondary: "oklch(0.96 0.015 270)",
      muted: "oklch(0.96 0.015 270)",
      mutedForeground: "oklch(0.55 0.03 270)",
      border: "oklch(0.91 0.02 270)",
      sidebar: "oklch(0.98 0.012 270)",
    },
    dark: {
      background: "oklch(0.14 0.04 270)",
      foreground: "oklch(0.98 0.01 270)",
      card: "oklch(0.2 0.04 270)",
      secondary: "oklch(0.27 0.04 270)",
      muted: "oklch(0.27 0.04 270)",
      mutedForeground: "oklch(0.71 0.03 270)",
      border: "oklch(1 0 0 / 10%)",
      sidebar: "oklch(0.2 0.04 270)",
    },
  },
]

export const THEME_PRESETS = [
  { id: "black", name: "Black", primary: "black", gray: "neutral" },
  { id: "neutral", name: "Neutral", primary: "zinc", gray: "neutral" },
  { id: "stone", name: "Stone", primary: "brown", gray: "stone" },
  { id: "zinc", name: "Zinc", primary: "zinc", gray: "zinc" },
  { id: "slate", name: "Slate", primary: "slate", gray: "slate" },
  { id: "gray", name: "Gray", primary: "zinc", gray: "gray" },
] as const

export function getPrimary(id: string) {
  return PRIMARY_COLORS.find((color) => color.id === id) ?? PRIMARY_COLORS[0]
}

export function getGray(id: string) {
  return GRAY_COLORS.find((color) => color.id === id) ?? GRAY_COLORS[0]
}

export function getPreset(id: string) {
  return THEME_PRESETS.find((preset) => preset.id === id) ?? THEME_PRESETS[0]
}

export function themeToCss(config: ThemeConfig) {
  const primary = getPrimary(config.primary)
  const gray = getGray(config.gray)

  return `:root {
  --primary: ${primary.light};
  --primary-foreground: ${primary.foregroundLight};
  --accent: ${primary.light};
  --accent-foreground: ${primary.foregroundLight};
  --ring: ${primary.light};
  --sidebar-primary: ${primary.light};
  --sidebar-primary-foreground: ${primary.foregroundLight};
  --radius: ${config.radius}rem;
  --background: ${gray.light.background};
  --foreground: ${gray.light.foreground};
  --card: ${gray.light.card};
  --card-foreground: ${gray.light.foreground};
  --popover: ${gray.light.card};
  --popover-foreground: ${gray.light.foreground};
  --secondary: ${gray.light.secondary};
  --secondary-foreground: ${gray.light.foreground};
  --muted: ${gray.light.muted};
  --muted-foreground: ${gray.light.mutedForeground};
  --border: ${gray.light.border};
  --input: ${gray.light.border};
  --sidebar: ${gray.light.sidebar};
  --sidebar-foreground: ${gray.light.foreground};
  --sidebar-accent: ${gray.light.muted};
  --sidebar-accent-foreground: ${gray.light.foreground};
  --sidebar-border: ${gray.light.border};
  --sidebar-ring: ${primary.light};
}
.dark {
  --primary: ${primary.dark};
  --primary-foreground: ${primary.foregroundDark};
  --accent: ${primary.dark};
  --accent-foreground: ${primary.foregroundDark};
  --ring: ${primary.dark};
  --sidebar-primary: ${primary.dark};
  --sidebar-primary-foreground: ${primary.foregroundDark};
  --background: ${gray.dark.background};
  --foreground: ${gray.dark.foreground};
  --card: ${gray.dark.card};
  --card-foreground: ${gray.dark.foreground};
  --popover: ${gray.dark.card};
  --popover-foreground: ${gray.dark.foreground};
  --secondary: ${gray.dark.secondary};
  --secondary-foreground: ${gray.dark.foreground};
  --muted: ${gray.dark.muted};
  --muted-foreground: ${gray.dark.mutedForeground};
  --border: ${gray.dark.border};
  --input: ${gray.dark.border};
  --sidebar: ${gray.dark.sidebar};
  --sidebar-foreground: ${gray.dark.foreground};
  --sidebar-accent: ${gray.dark.muted};
  --sidebar-accent-foreground: ${gray.dark.foreground};
  --sidebar-border: ${gray.dark.border};
  --sidebar-ring: ${primary.dark};
}
html { font-size: ${config.fontSize}px; }`
}

export function randomTheme(): ThemeConfig {
  const primary =
    PRIMARY_COLORS[Math.floor(Math.random() * PRIMARY_COLORS.length)]
  const gray = GRAY_COLORS[Math.floor(Math.random() * GRAY_COLORS.length)]
  const matchingPreset =
    THEME_PRESETS.find(
      (preset) => preset.primary === primary.id && preset.gray === gray.id
    )?.id ?? "black"

  return {
    preset: matchingPreset,
    primary: primary.id,
    gray: gray.id,
    radius: Number((Math.round(Math.random() * 12) * 0.125).toFixed(3)),
    fontSize: 14 + Math.floor(Math.random() * 5),
    mode: DEFAULT_THEME.mode,
  }
}

export const FONT_SIZE_LABELS: Record<number, string> = {
  14: "Small",
  15: "Compact",
  16: "Default",
  17: "Comfortable",
  18: "Large",
}
