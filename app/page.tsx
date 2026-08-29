import Image from "next/image"
import Link from "next/link"
import { CursorLight } from "@/components/cursor-light"
import { LandingThemeControls } from "@/components/landing-theme-controls"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowRight01Icon,
  CommandIcon,
  ComputerIcon,
  DashboardSquare01Icon,
  StudentCardIcon,
  Tick02Icon,
  VolumeHighIcon,
} from "@hugeicons/core-free-icons"

const navLinks = [
  { href: "#preview", label: "Showcase" },
  { href: "#features", label: "Features" },
  { href: "#offices", label: "Offices" },
  { href: "/dashboard/queuing-system/registrar/viewer", label: "Viewer" },
]

const offices = ["Registrar", "Teller", "Finance", "Admin", "Cashier"]

const highlights = [
  "Call the next number",
  "Live window display",
  "Queue registration",
  "Office dashboards",
]

const features = [
  {
    title: "Live viewer",
    description: "A public display for now-serving windows, waiting lists, and announcements.",
    icon: ComputerIcon,
    wide: true,
  },
  {
    title: "Call next",
    description: "Announce the next ticket and keep every window moving.",
    icon: VolumeHighIcon,
    wide: false,
  },
  {
    title: "Registration",
    description: "Create queue tickets by transaction and window in a few clicks.",
    icon: StudentCardIcon,
    wide: false,
  },
  {
    title: "Dashboards",
    description: "Registrar, teller, and admin each get the tools for their office.",
    icon: DashboardSquare01Icon,
    wide: true,
  },
]

const previewWindows = [
  { window: "Window 1", transaction: "Enrollment", number: "R-108" },
  { window: "Window 2", transaction: "Transcript Request", number: "R-109" },
  { window: "Window 3", transaction: "Certification", number: "R-104" },
]

export default function Home() {
  return (
    <CursorLight>
      <div className="pointer-events-none absolute inset-0 cursor-page-light" />
      <div className="pointer-events-none absolute inset-0 cursor-grid-light bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-size-[72px_72px] opacity-70" />
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="Christ the King College de Maranding, Inc."
              width={48}
              height={48}
              className="h-12 w-auto object-contain dark:hidden"
              priority
            />
            <Image
              src="/logo-dark.png"
              alt=""
              width={48}
              height={48}
              className="hidden h-12 w-auto object-contain dark:block"
              priority
            />
            <span className="text-sm font-semibold tracking-tight">UnaKo</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            {navLinks.map((link) => (
              <Link key={link.label} href={link.href} className="transition-colors hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden h-8 items-center gap-2 rounded-full border border-border px-3 text-xs text-muted-foreground lg:flex">
              <HugeiconsIcon icon={CommandIcon} strokeWidth={2} className="size-3.5" />
              Search
              <kbd className="rounded-md border border-border px-1.5 py-0.5 font-sans text-[10px]">⌘K</kbd>
            </div>
            <LandingThemeControls />
            <Link
              href="/login"
              className="flex h-8 items-center rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="flex h-8 items-center rounded-full bg-foreground px-3.5 text-sm font-medium text-background transition-colors hover:bg-foreground/80"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-6">
        <section className="flex w-full flex-col items-center pt-20 pb-10 text-center sm:pt-28">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full hologram-orb" />
            Smart Queuing System
            <span className="hologram-text font-medium">Queuing System</span>
          </p>
          <h1 className="max-w-4xl text-5xl font-semibold tracking-tight sm:text-7xl sm:leading-[1.05]">
            The <span className="hologram-text">queuing system</span> for campus offices.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
            Used by registrar, teller, and admin teams to call numbers, manage windows, and serve students in order.
          </p>
          <div className="mt-10 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/login"
              className="relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-foreground px-6 text-sm font-medium text-background transition-colors hover:bg-foreground/80 sm:w-auto"
            >
              <span className="pointer-events-none absolute inset-0 hologram-sheen" />
              Get Started
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
            </Link>
            <Link
              href="/dashboard/queuing-system/registrar/viewer"
              className="flex h-12 w-full items-center justify-center rounded-full border border-border px-6 text-sm font-medium transition-colors hover:bg-muted sm:w-auto"
            >
              View live display
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-3 rounded-full border border-border bg-muted/40 px-4 py-2 font-mono text-sm text-muted-foreground">
            <span className="text-orange-400">$</span>
            <span>open /login — registrar@ckcm.edu.ph</span>
          </div>
        </section>

        <section id="preview" className="relative w-full pb-24">
          <div className="pointer-events-none absolute left-1/2 top-8 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full hologram-orb opacity-35 blur-3xl" />
          <div className="relative overflow-hidden rounded-xl p-px">
            <div className="pointer-events-none absolute inset-[-80%] hologram-orb opacity-90" />
            <div className="relative overflow-hidden rounded-[11px] bg-background shadow-2xl">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <span className="size-3 rounded-full bg-red-400/90" />
              <span className="size-3 rounded-full bg-amber-400/90" />
              <span className="size-3 rounded-full bg-emerald-400/90" />
              <div className="mx-auto rounded-md border border-border bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
                ckcm.edu.ph/queue
              </div>
            </div>
            <div className="grid gap-px bg-border sm:grid-cols-3">
              {previewWindows.map((item) => (
                <div
                  key={item.window}
                  data-cursor-light
                  className="flex flex-col items-center bg-background px-6 py-10 text-center"
                >
                  <div className="relative z-10">
                    <p className="text-lg font-semibold tracking-tight sm:text-xl">{item.window}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{item.transaction}</p>
                    <p className="mt-3 text-5xl font-semibold tracking-tight text-orange-400">{item.number}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
              <span>Now serving</span>
              <span>3 windows active</span>
            </div>
            </div>
          </div>
        </section>

        <section id="offices" className="w-full border-y border-border py-10">
          <p className="mb-6 text-center text-sm text-muted-foreground">Trusted by campus offices</p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-lg font-semibold tracking-tight text-muted-foreground/80">
            {offices.map((office) => (
              <span key={office}>{office}</span>
            ))}
          </div>
        </section>

        <section id="features" className="w-full py-24 text-left">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">What&apos;s in CKCM Queuing?</h2>
            <p className="mt-4 text-muted-foreground">
              Everything you need to run a campus queue — from the first ticket to the live display.
            </p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <div
                key={feature.title}
                data-cursor-light
                className={`rounded-2xl border border-border bg-background/80 p-6 ${feature.wide ? "sm:col-span-2 sm:flex sm:items-start sm:justify-between sm:gap-10" : ""}`}
              >
                <div className="relative z-10">
                  <div className="mb-4 flex size-10 items-center justify-center rounded-lg border border-border bg-muted/40">
                    <HugeiconsIcon icon={feature.icon} strokeWidth={2} className="size-5" />
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight">{feature.title}</h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{feature.description}</p>
                </div>
                {feature.wide ? (
                  <ul className="relative z-10 mt-6 grid gap-2 text-sm sm:mt-0 sm:min-w-56">
                    {highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-muted-foreground">
                        <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="size-4 text-orange-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section
          data-cursor-light
          className="mb-24 w-full rounded-3xl border border-border bg-muted/30 px-6 py-16 text-center sm:px-16"
        >
          <div className="relative z-10">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Start serving the next number.</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Sign in as registrar, teller, or admin and run the queue from one system.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/login"
              className="flex h-12 w-full items-center justify-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-colors hover:bg-foreground/80 sm:w-auto"
            >
              Get Started
            </Link>
            <Link
              href="/dashboard/queuing-system/registrar/viewer"
              className="flex h-12 w-full items-center justify-center rounded-full border border-border px-6 text-sm font-medium transition-colors hover:bg-muted sm:w-auto"
            >
              Explore the viewer
            </Link>
          </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 sm:grid-cols-4">
          <div className="sm:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <Image src="/ckcm.jpg" alt="" width={24} height={24} className="size-6 rounded-md object-cover" />
              <span className="text-sm font-semibold">CKCM Queuing</span>
            </Link>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Living Christ Values; Achieving Excellence
            </p>
          </div>
          <div>
            <p className="text-sm font-medium">Product</p>
            <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
              <li><Link href="/dashboard/queuing-system/registrar/viewer" className="hover:text-foreground">Viewer</Link></li>
              <li><Link href="/dashboard/queuing-system/registrar/registration" className="hover:text-foreground">Registration</Link></li>
              <li><Link href="/dashboard/queuing-system/teller" className="hover:text-foreground">Teller</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium">Offices</p>
            <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
              <li><Link href="/dashboard/queuing-system/registrar" className="hover:text-foreground">Registrar</Link></li>
              <li><Link href="/dashboard" className="hover:text-foreground">Finance</Link></li>
              <li><Link href="/dashboard/queuing-system" className="hover:text-foreground">Admin</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium">Resources</p>
            <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
              <li><Link href="/login" className="hover:text-foreground">Sign in</Link></li>
              <li><Link href="#features" className="hover:text-foreground">Features</Link></li>
              <li><Link href="#preview" className="hover:text-foreground">Showcase</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border">
          <p className="mx-auto flex w-full max-w-6xl px-6 py-6 text-xs text-muted-foreground">
            © {new Date().getFullYear()} Christ the King College de Maranding, Inc.
          </p>
        </div>
      </footer>
    </CursorLight>
  )
}
