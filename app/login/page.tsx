"use client"

import { useCallback, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { LoginForm } from "@/components/login-form"
import { LoginSplash } from "@/components/login-splash"
import { useThemeCustomizer } from "@/components/theme-customizer"
import { Button, LinkButton } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, Moon01Icon, Sun01Icon } from "@hugeicons/core-free-icons"

export default function LoginPage() {
  const { toggleMode } = useThemeCustomizer()
  const [showSplash, setShowSplash] = useState(true)
  const hideSplash = useCallback(() => setShowSplash(false), [])

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      {showSplash ? <LoginSplash onDone={hideSplash} /> : null}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4 md:p-6">
        <LinkButton variant="ghost" size="icon" href="/" aria-label="Back">
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
        </LinkButton>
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
      </div>

      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link href="/" className="flex items-center gap-2 self-center font-medium">
          <span className="flex size-8 items-center justify-center rounded-md bg-neutral-900 dark:bg-transparent">
            <Image
              src="/logo-dark.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-auto object-contain"
              priority
            />
          </span>
          UnaKo
        </Link>
        <LoginForm />
      </div>
    </div>
  )
}
