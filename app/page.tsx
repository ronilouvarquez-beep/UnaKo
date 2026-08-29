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
  { href: "#preview", label: "UnaKo Preview" },
  { href: "#features", label: "Features" },
  { href: "#offices", label: "UnaKo Offices" },
  { href: "/dashboard/queuing-system/registrar/viewer", label: "Live Viewer" },
]

const offices = ["Registrar", "Teller", "Finance", "Admin", "Cashier"]

const highlights = [
  "UnaKo Ticket Generation",
  "Live Queue Display",
  "Smart Queue Registration",
  "Real-Time Office Analytics",
]

const features = [
  {
    title: "UnaKo Live Viewer",
    description: "Real-time public display showing now-serving windows, active ticket queues, waiting times, and campus announcements.",
    icon: ComputerIcon,
    wide: true,
  },
  {
    title: "Call Next UnaKo Ticket",
    description: "Announce the next ticket automatically or manually, with audio/visual alerts to keep every window synchronized.",
    icon: VolumeHighIcon,
    wide: false,
  },
  {
    title: "UnaKo Registration",
    description: "Create queue tickets by transaction type and window with intelligent routing and priority handling.",
    icon: StudentCardIcon,
    wide: false,
  },
  {
    title: "UnaKo Office Dashboards",
    description: "Specialized dashboards for registrar, teller, finance, and admin teams with performance metrics, queue insights, and operational controls.",
    icon: DashboardSquare01Icon,
    wide: true,
  },
]

const previewWindows: Array<{ window: string; transaction: string; number: string }> = []

// UnaKo Queuing System - Utility Functions
async function fetchUnaKoQueueData() {
  try {
    const response = await fetch("/api/queues", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
    return await response.json()
  } catch (error) {
    console.error("Failed to fetch UnaKo queue data:", error)
    return []
  }
}

async function callNextUnaKoNumber(windowId: string, queueId: string) {
  try {
    const response = await fetch("/api/queues/call-next", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ windowId, queueId }),
    })
    return await response.json()
  } catch (error) {
    console.error("Failed to call next number in UnaKo:", error)
    return null
  }
}

interface UnaKoTicket {
  id: string
  number: string
  transaction: string
  status: "waiting" | "serving" | "completed"
  createdAt: string
}

interface UnaKoWindow {
  id: string
  name: string
  currentTicket: UnaKoTicket | null
  isActive: boolean
}

interface UnaKoQueueMetrics {
  totalWaiting: number
  averageWaitTime: number
  windowsActive: number
  completedTickets: number
}

interface UnaKoTransaction {
  id: string
  name: string
  code: string
  estimatedTime: number
  department: "registrar" | "teller" | "finance" | "admin"
}

// UnaKo Queue Management Functions
async function createUnaKoTicket(transactionId: string, department: string) {
  try {
    const response = await fetch("/api/tickets/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactionId, department, timestamp: new Date() }),
    })
    return await response.json()
  } catch (error) {
    console.error("Failed to create UnaKo ticket:", error)
    return null
  }
}

async function completeUnaKoTicket(ticketId: string, windowId: string) {
  try {
    const response = await fetch("/api/tickets/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId, windowId, completedAt: new Date() }),
    })
    return await response.json()
  } catch (error) {
    console.error("Failed to complete UnaKo ticket:", error)
    return null
  }
}

async function getUnaKoQueueMetrics(queueId: string): Promise<UnaKoQueueMetrics | null> {
  try {
    const response = await fetch(`/api/queues/${queueId}/metrics`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
    return await response.json()
  } catch (error) {
    console.error("Failed to fetch UnaKo queue metrics:", error)
    return null
  }
}

async function announceUnaKoTicket(ticketNumber: string, windowName: string, transaction: string) {
  try {
    const response = await fetch("/api/announcement/announce", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketNumber, windowName, transaction, announceTime: new Date() }),
    })
    return await response.json()
  } catch (error) {
    console.error("Failed to announce UnaKo ticket:", error)
    return null
  }
}

async function updateUnaKoWindowStatus(windowId: string, isActive: boolean) {
  try {
    const response = await fetch(`/api/windows/${windowId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive, updatedAt: new Date() }),
    })
    return await response.json()
  } catch (error) {
    console.error("Failed to update UnaKo window status:", error)
    return null
  }
}

async function getAllUnaKoTransactions(): Promise<UnaKoTransaction[]> {
  try {
    const response = await fetch("/api/transactions", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
    return await response.json()
  } catch (error) {
    console.error("Failed to fetch UnaKo transactions:", error)
    return []
  }
}

async function getUnaKoWindowStatistics(windowId: string) {
  try {
    const response = await fetch(`/api/windows/${windowId}/statistics`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
    return await response.json()
  } catch (error) {
    console.error("Failed to fetch UnaKo window statistics:", error)
    return null
  }
}

// UnaKo Helper Utilities
const UnaKoQueueHelpers = {
  generateTicketNumber: (department: string, timestamp: Date): string => {
    const code = department.substring(0, 1).toUpperCase()
    const count = Math.floor(Math.random() * 1000)
    return `${code}-${String(count).padStart(3, "0")}`
  },

  calculateWaitTime: (ticketCreatedAt: Date, currentTime: Date): number => {
    return Math.floor((currentTime.getTime() - ticketCreatedAt.getTime()) / 1000 / 60)
  },

  isWindowBusy: (window: UnaKoWindow): boolean => {
    return window.currentTicket !== null && window.isActive
  },

  sortQueueByPriority: (tickets: UnaKoTicket[]): UnaKoTicket[] => {
    return tickets.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
  },

  getWindowCapacity: (activeWindows: UnaKoWindow[], totalTickets: number): number => {
    return activeWindows.length > 0 ? totalTickets / activeWindows.length : 0
  },
}

export default function Home() {
  return (
    <CursorLight>
      <style>{`
        .card-container {
          perspective: 1000px;
        }

        .card-canvas {
          position: relative;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          grid-template-rows: repeat(5, 1fr);
          width: 100%;
          height: 100%;
          gap: 0;
        }

        .card-tracker {
          position: absolute;
          width: 100%;
          height: 100%;
          cursor: pointer;
          z-index: 50;
        }

        .card-content {
          position: absolute;
          inset: 0;
          z-index: 10;
          display: flex;
          flex-direction: column;
          padding: 1.5rem;
          border-radius: 1rem;
          border: 1px solid;
          background: rgba(10, 10, 10, 0.5);
          transition: all 300ms ease-in-out;
        }

        /* Orange Card - Real-time Synchronization */
        .card-1:hover {
          --tx: var(--tracker-x);
          --ty: var(--tracker-y);
        }

        .card-container.card-1 .card-tracker:nth-child(1):hover ~ .card-content { transform: rotateX(20deg) rotateY(-10deg); }
        .card-container.card-1 .card-tracker:nth-child(2):hover ~ .card-content { transform: rotateX(20deg) rotateY(-5deg); }
        .card-container.card-1 .card-tracker:nth-child(3):hover ~ .card-content { transform: rotateX(20deg) rotateY(0deg); }
        .card-container.card-1 .card-tracker:nth-child(4):hover ~ .card-content { transform: rotateX(20deg) rotateY(5deg); }
        .card-container.card-1 .card-tracker:nth-child(5):hover ~ .card-content { transform: rotateX(20deg) rotateY(10deg); }
        
        .card-container.card-1 .card-tracker:nth-child(6):hover ~ .card-content { transform: rotateX(10deg) rotateY(-10deg); }
        .card-container.card-1 .card-tracker:nth-child(7):hover ~ .card-content { transform: rotateX(10deg) rotateY(-5deg); }
        .card-container.card-1 .card-tracker:nth-child(8):hover ~ .card-content { transform: rotateX(10deg) rotateY(0deg); }
        .card-container.card-1 .card-tracker:nth-child(9):hover ~ .card-content { transform: rotateX(10deg) rotateY(5deg); }
        .card-container.card-1 .card-tracker:nth-child(10):hover ~ .card-content { transform: rotateX(10deg) rotateY(10deg); }
        
        .card-container.card-1 .card-tracker:nth-child(11):hover ~ .card-content { transform: rotateX(0deg) rotateY(-10deg); }
        .card-container.card-1 .card-tracker:nth-child(12):hover ~ .card-content { transform: rotateX(0deg) rotateY(-5deg); }
        .card-container.card-1 .card-tracker:nth-child(13):hover ~ .card-content { transform: rotateX(0deg) rotateY(0deg); }
        .card-container.card-1 .card-tracker:nth-child(14):hover ~ .card-content { transform: rotateX(0deg) rotateY(5deg); }
        .card-container.card-1 .card-tracker:nth-child(15):hover ~ .card-content { transform: rotateX(0deg) rotateY(10deg); }
        
        .card-container.card-1 .card-tracker:nth-child(16):hover ~ .card-content { transform: rotateX(-10deg) rotateY(-10deg); }
        .card-container.card-1 .card-tracker:nth-child(17):hover ~ .card-content { transform: rotateX(-10deg) rotateY(-5deg); }
        .card-container.card-1 .card-tracker:nth-child(18):hover ~ .card-content { transform: rotateX(-10deg) rotateY(0deg); }
        .card-container.card-1 .card-tracker:nth-child(19):hover ~ .card-content { transform: rotateX(-10deg) rotateY(5deg); }
        .card-container.card-1 .card-tracker:nth-child(20):hover ~ .card-content { transform: rotateX(-10deg) rotateY(10deg); }
        
        .card-container.card-1 .card-tracker:nth-child(21):hover ~ .card-content { transform: rotateX(-20deg) rotateY(-10deg); }
        .card-container.card-1 .card-tracker:nth-child(22):hover ~ .card-content { transform: rotateX(-20deg) rotateY(-5deg); }
        .card-container.card-1 .card-tracker:nth-child(23):hover ~ .card-content { transform: rotateX(-20deg) rotateY(0deg); }
        .card-container.card-1 .card-tracker:nth-child(24):hover ~ .card-content { transform: rotateX(-20deg) rotateY(5deg); }
        .card-container.card-1 .card-tracker:nth-child(25):hover ~ .card-content { transform: rotateX(-20deg) rotateY(10deg); }

        /* Same hover rules for card-2 and card-3 */
        .card-container.card-2 .card-tracker:nth-child(1):hover ~ .card-content { transform: rotateX(20deg) rotateY(-10deg); }
        .card-container.card-2 .card-tracker:nth-child(2):hover ~ .card-content { transform: rotateX(20deg) rotateY(-5deg); }
        .card-container.card-2 .card-tracker:nth-child(3):hover ~ .card-content { transform: rotateX(20deg) rotateY(0deg); }
        .card-container.card-2 .card-tracker:nth-child(4):hover ~ .card-content { transform: rotateX(20deg) rotateY(5deg); }
        .card-container.card-2 .card-tracker:nth-child(5):hover ~ .card-content { transform: rotateX(20deg) rotateY(10deg); }
        
        .card-container.card-2 .card-tracker:nth-child(6):hover ~ .card-content { transform: rotateX(10deg) rotateY(-10deg); }
        .card-container.card-2 .card-tracker:nth-child(7):hover ~ .card-content { transform: rotateX(10deg) rotateY(-5deg); }
        .card-container.card-2 .card-tracker:nth-child(8):hover ~ .card-content { transform: rotateX(10deg) rotateY(0deg); }
        .card-container.card-2 .card-tracker:nth-child(9):hover ~ .card-content { transform: rotateX(10deg) rotateY(5deg); }
        .card-container.card-2 .card-tracker:nth-child(10):hover ~ .card-content { transform: rotateX(10deg) rotateY(10deg); }
        
        .card-container.card-2 .card-tracker:nth-child(11):hover ~ .card-content { transform: rotateX(0deg) rotateY(-10deg); }
        .card-container.card-2 .card-tracker:nth-child(12):hover ~ .card-content { transform: rotateX(0deg) rotateY(-5deg); }
        .card-container.card-2 .card-tracker:nth-child(13):hover ~ .card-content { transform: rotateX(0deg) rotateY(0deg); }
        .card-container.card-2 .card-tracker:nth-child(14):hover ~ .card-content { transform: rotateX(0deg) rotateY(5deg); }
        .card-container.card-2 .card-tracker:nth-child(15):hover ~ .card-content { transform: rotateX(0deg) rotateY(10deg); }
        
        .card-container.card-2 .card-tracker:nth-child(16):hover ~ .card-content { transform: rotateX(-10deg) rotateY(-10deg); }
        .card-container.card-2 .card-tracker:nth-child(17):hover ~ .card-content { transform: rotateX(-10deg) rotateY(-5deg); }
        .card-container.card-2 .card-tracker:nth-child(18):hover ~ .card-content { transform: rotateX(-10deg) rotateY(0deg); }
        .card-container.card-2 .card-tracker:nth-child(19):hover ~ .card-content { transform: rotateX(-10deg) rotateY(5deg); }
        .card-container.card-2 .card-tracker:nth-child(20):hover ~ .card-content { transform: rotateX(-10deg) rotateY(10deg); }
        
        .card-container.card-2 .card-tracker:nth-child(21):hover ~ .card-content { transform: rotateX(-20deg) rotateY(-10deg); }
        .card-container.card-2 .card-tracker:nth-child(22):hover ~ .card-content { transform: rotateX(-20deg) rotateY(-5deg); }
        .card-container.card-2 .card-tracker:nth-child(23):hover ~ .card-content { transform: rotateX(-20deg) rotateY(0deg); }
        .card-container.card-2 .card-tracker:nth-child(24):hover ~ .card-content { transform: rotateX(-20deg) rotateY(5deg); }
        .card-container.card-2 .card-tracker:nth-child(25):hover ~ .card-content { transform: rotateX(-20deg) rotateY(10deg); }

        .card-container.card-3 .card-tracker:nth-child(1):hover ~ .card-content { transform: rotateX(20deg) rotateY(-10deg); }
        .card-container.card-3 .card-tracker:nth-child(2):hover ~ .card-content { transform: rotateX(20deg) rotateY(-5deg); }
        .card-container.card-3 .card-tracker:nth-child(3):hover ~ .card-content { transform: rotateX(20deg) rotateY(0deg); }
        .card-container.card-3 .card-tracker:nth-child(4):hover ~ .card-content { transform: rotateX(20deg) rotateY(5deg); }
        .card-container.card-3 .card-tracker:nth-child(5):hover ~ .card-content { transform: rotateX(20deg) rotateY(10deg); }
        
        .card-container.card-3 .card-tracker:nth-child(6):hover ~ .card-content { transform: rotateX(10deg) rotateY(-10deg); }
        .card-container.card-3 .card-tracker:nth-child(7):hover ~ .card-content { transform: rotateX(10deg) rotateY(-5deg); }
        .card-container.card-3 .card-tracker:nth-child(8):hover ~ .card-content { transform: rotateX(10deg) rotateY(0deg); }
        .card-container.card-3 .card-tracker:nth-child(9):hover ~ .card-content { transform: rotateX(10deg) rotateY(5deg); }
        .card-container.card-3 .card-tracker:nth-child(10):hover ~ .card-content { transform: rotateX(10deg) rotateY(10deg); }
        
        .card-container.card-3 .card-tracker:nth-child(11):hover ~ .card-content { transform: rotateX(0deg) rotateY(-10deg); }
        .card-container.card-3 .card-tracker:nth-child(12):hover ~ .card-content { transform: rotateX(0deg) rotateY(-5deg); }
        .card-container.card-3 .card-tracker:nth-child(13):hover ~ .card-content { transform: rotateX(0deg) rotateY(0deg); }
        .card-container.card-3 .card-tracker:nth-child(14):hover ~ .card-content { transform: rotateX(0deg) rotateY(5deg); }
        .card-container.card-3 .card-tracker:nth-child(15):hover ~ .card-content { transform: rotateX(0deg) rotateY(10deg); }
        
        .card-container.card-3 .card-tracker:nth-child(16):hover ~ .card-content { transform: rotateX(-10deg) rotateY(-10deg); }
        .card-container.card-3 .card-tracker:nth-child(17):hover ~ .card-content { transform: rotateX(-10deg) rotateY(-5deg); }
        .card-container.card-3 .card-tracker:nth-child(18):hover ~ .card-content { transform: rotateX(-10deg) rotateY(0deg); }
        .card-container.card-3 .card-tracker:nth-child(19):hover ~ .card-content { transform: rotateX(-10deg) rotateY(5deg); }
        .card-container.card-3 .card-tracker:nth-child(20):hover ~ .card-content { transform: rotateX(-10deg) rotateY(10deg); }
        
        .card-container.card-3 .card-tracker:nth-child(21):hover ~ .card-content { transform: rotateX(-20deg) rotateY(-10deg); }
        .card-container.card-3 .card-tracker:nth-child(22):hover ~ .card-content { transform: rotateX(-20deg) rotateY(-5deg); }
        .card-container.card-3 .card-tracker:nth-child(23):hover ~ .card-content { transform: rotateX(-20deg) rotateY(0deg); }
        .card-container.card-3 .card-tracker:nth-child(24):hover ~ .card-content { transform: rotateX(-20deg) rotateY(5deg); }
        .card-container.card-3 .card-tracker:nth-child(25):hover ~ .card-content { transform: rotateX(-20deg) rotateY(10deg); }

        @keyframes jump {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        .social-icon {
          position: relative;
          display: inline-block;
        }

        .social-icon:hover {
          animation: jump 0.5s ease-in-out;
        }

        .social-icon::after {
          content: attr(data-tooltip);
          position: absolute;
          bottom: 110%;
          left: 50%;
          transform: translateX(-50%);
          background-color: rgba(0, 0, 0, 0.8);
          color: white;
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 12px;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s;
          z-index: 10;
        }

        .social-icon:hover::after {
          opacity: 1;
        }

        .social-icon::before {
          content: '';
          position: absolute;
          bottom: 104%;
          left: 50%;
          transform: translateX(-50%);
          border: 4px solid transparent;
          border-top-color: rgba(0, 0, 0, 0.8);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s;
          z-index: 10;
        }

        .social-icon:hover::before {
          opacity: 1;
        }
      `}</style>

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
            UnaKo - Smart Queue Management
            <span className="hologram-text font-medium">Next Generation</span>
          </p>
          <h1 className="max-w-4xl text-5xl font-semibold tracking-tight sm:text-7xl sm:leading-[1.05]">
            The <span className="hologram-text">queuing system</span> for campus offices.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
           UnaKo — Smart Queuing for Better Service, Less Waiting, and a More Organized Student Experience.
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
            <span>unako.start() — Generate your first ticket with UnaKo</span>
          </div>
        </section>

        <section id="preview" className="relative w-full pb-24">
          <div className="pointer-events-none absolute left-1/2 top-8 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full hologram-orb opacity-35 blur-3xl" />
          <div className="relative w-full">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Built on a foundation of intelligent queue management
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
                UnaKo combines real-time synchronization, smart routing, and comprehensive analytics for seamless campus operations.
              </p>
            </div>

            {/* Circuit Board Background */}
            <div className="relative mb-12">
              <svg className="absolute inset-0 h-full w-full" style={{ minHeight: "600px" }} preserveAspectRatio="none">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border" />
                  </pattern>
                  <linearGradient id="circuitGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgb(249, 115, 22)" stopOpacity="0.3" />
                    <stop offset="50%" stopColor="rgb(59, 130, 246)" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="rgb(16, 185, 129)" stopOpacity="0.3" />
                  </linearGradient>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
                
                {/* Top horizontal line */}
                <line x1="5%" y1="8%" x2="95%" y2="8%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                
                {/* Left card connection */}
                <line x1="22%" y1="8%" x2="22%" y2="25%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                <line x1="22%" y1="25%" x2="5%" y2="25%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                <line x1="5%" y1="25%" x2="5%" y2="95%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                <line x1="5%" y1="95%" x2="22%" y2="95%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                
                {/* Center card connection */}
                <line x1="50%" y1="8%" x2="50%" y2="95%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                
                {/* Right card connection */}
                <line x1="78%" y1="8%" x2="78%" y2="25%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                <line x1="78%" y1="25%" x2="95%" y2="25%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                <line x1="95%" y1="25%" x2="95%" y2="95%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                <line x1="95%" y1="95%" x2="78%" y2="95%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                
                {/* Bottom horizontal line connecting all cards */}
                <line x1="22%" y1="95%" x2="78%" y2="95%" stroke="url(#circuitGradient)" strokeWidth="2" className="opacity-60" />
                
                {/* Circuit junction dots */}
                {[0.22, 0.5, 0.78].map((x, i) => (
                  <g key={i}>
                    {/* Top junction */}
                    <circle cx={`${x * 100}%`} cy="8%" r="3" fill={i === 0 ? "rgb(249, 115, 22)" : i === 1 ? "rgb(59, 130, 246)" : "rgb(16, 185, 129)"} opacity="0.8" />
                    {/* Bottom junction */}
                    <circle cx={`${x * 100}%`} cy="95%" r="3" fill={i === 0 ? "rgb(249, 115, 22)" : i === 1 ? "rgb(59, 130, 246)" : "rgb(16, 185, 129)"} opacity="0.8" />
                  </g>
                ))}
              </svg>

              {/* Animated lights at top */}
              <div className="absolute left-[22%] top-[8%] -translate-x-1/2 -translate-y-1/2 z-10">
                <div className="h-3 w-3 rounded-full bg-orange-400 animate-pulse" />
                <div className="absolute h-3 w-3 rounded-full bg-orange-400/50 animate-ping" />
              </div>
              <div className="absolute left-1/2 top-[8%] -translate-x-1/2 -translate-y-1/2 z-10">
                <div className="h-3 w-3 rounded-full bg-blue-400 animate-pulse" />
                <div className="absolute h-3 w-3 rounded-full bg-blue-400/50 animate-ping" />
              </div>
              <div className="absolute right-[22%] top-[8%] translate-x-1/2 -translate-y-1/2 z-10">
                <div className="h-3 w-3 rounded-full bg-emerald-400 animate-pulse" />
                <div className="absolute h-3 w-3 rounded-full bg-emerald-400/50 animate-ping" />
              </div>

              {/* "Powered By" Center Label */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                <div className="rounded-lg border border-border bg-background/95 px-6 py-3 backdrop-blur-sm shadow-lg">
                  <p className="text-sm font-semibold text-foreground">Powered By</p>
                  <p className="text-xs text-muted-foreground">UnaKo Queue</p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {/* Card 1 - Real-time Synchronization */}
              <div className="card-container card-1 h-80 rounded-2xl border border-border overflow-hidden" style={{ perspective: "1000px" }}>
                {[...Array(25)].map((_, i) => (
                  <div key={i} className="card-tracker" />
                ))}
                <div className="card-content border-orange-400/30 hover:border-orange-400/50 hover:shadow-xl hover:shadow-orange-400/10 hover:bg-background/80">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-muted/40 hover:bg-orange-400/10">
                    <svg className="h-6 w-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">Real-time Synchronization</h3>
                  <p className="mt-2 text-sm leading-6 dark:text-gray-300 text-gray-700">
                    Live queue updates across all windows and departments with millisecond latency. Instant ticket announcements and status changes.
                  </p>
                  <div className="mt-auto pt-4 inline-flex items-center text-sm font-medium text-orange-400 hover:text-orange-300 hover:gap-2 transition-all">
                    Learn more <span className="ml-2">→</span>
                  </div>
                </div>
              </div>

              {/* Card 2 - Intelligent Routing */}
              <div className="card-container card-2 h-80 rounded-2xl border border-border overflow-hidden" style={{ perspective: "1000px" }}>
                {[...Array(25)].map((_, i) => (
                  <div key={i} className="card-tracker" />
                ))}
                <div className="card-content border-blue-400/30 hover:border-blue-400/50 hover:shadow-xl hover:shadow-blue-400/10 hover:bg-background/80">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-muted/40 hover:bg-blue-400/10">
                    <svg className="h-6 w-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">Intelligent Routing</h3>
                  <p className="mt-2 text-sm leading-6 dark:text-gray-300 text-gray-700">
                    Smart ticket assignment based on transaction type, window capacity, and priority levels. Optimized for student flow and office efficiency.
                  </p>
                  <div className="mt-auto pt-4 inline-flex items-center text-sm font-medium text-blue-400 hover:text-blue-300 hover:gap-2 transition-all">
                    Learn more <span className="ml-2">→</span>
                  </div>
                </div>
              </div>

              {/* Card 3 - Comprehensive Analytics */}
              <div className="card-container card-3 h-80 rounded-2xl border border-border overflow-hidden" style={{ perspective: "1000px" }}>
                {[...Array(25)].map((_, i) => (
                  <div key={i} className="card-tracker" />
                ))}
                <div className="card-content border-emerald-400/30 hover:border-emerald-400/50 hover:shadow-xl hover:shadow-emerald-400/10 hover:bg-background/80">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-muted/40 hover:bg-emerald-400/10">
                    <svg className="h-6 w-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">Comprehensive Analytics</h3>
                  <p className="mt-2 text-sm leading-6 dark:text-gray-300 text-gray-700">
                    Real-time dashboards with wait time metrics, window performance, transaction analytics, and historical queue data for optimization.
                  </p>
                  <div className="mt-auto pt-4 inline-flex items-center text-sm font-medium text-emerald-400 hover:text-emerald-300 hover:gap-2 transition-all">
                    Learn more <span className="ml-2">→</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="offices" className="w-full border-y border-border py-10">
          <p className="mb-6 text-center text-sm text-muted-foreground">UnaKo Integrated Across Campus Offices</p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-lg font-semibold tracking-tight text-muted-foreground/80">
            {offices.map((office) => (
              <span key={office}>{office}</span>
            ))}
          </div>
        </section>

        <section id="features" className="w-full py-24 text-left">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">What Makes UnaKo Different?</h2>
            <p className="mt-4 text-muted-foreground">
              UnaKo provides comprehensive queue management with intelligent ticket routing, real-time window synchronization, and performance metrics for every campus office.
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
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Transform Your Campus Queue with UnaKo</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Integrate UnaKo with your office workflow. Create tickets, call students, track performance, and optimize queue management in real-time.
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
              <Image src="/logo.png" alt="" width={24} height={24} className="size-6 rounded-md object-cover" />
              <span className="text-sm font-semibold">UnaKo</span>
            </Link>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              UnaKo Smart Queue Management System for CKCM
            </p>
          </div>
          <div>
            <p className="text-sm font-medium">UnaKo Features</p>
            <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
              <li><Link href="#preview" className="hover:text-foreground">Queue Preview</Link></li>
              <li><Link href="/dashboard/queuing-system/registrar/viewer" className="hover:text-foreground">Live Viewer</Link></li>
              <li><Link href="/dashboard/queuing-system/registrar/registration" className="hover:text-foreground">Ticket Registration</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium">UnaKo Offices</p>
            <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
              <li><Link href="/dashboard/queuing-system/registrar" className="hover:text-foreground">Registrar Office</Link></li>
              <li><Link href="/dashboard/queuing-system/teller" className="hover:text-foreground">Teller Service</Link></li>
              <li><Link href="/dashboard" className="hover:text-foreground">Finance & Admin</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium">UnaKo Resources</p>
            <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
              <li><Link href="/login" className="hover:text-foreground">Sign in to UnaKo</Link></li>
              <li><Link href="#features" className="hover:text-foreground">UnaKo Features</Link></li>
              <li><Link href="#offices" className="hover:text-foreground">Supported Offices</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="mx-auto flex w-full max-w-6xl flex-col sm:flex-row items-center justify-between px-6 py-6">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} UnaKo
            </p>
            <div className="mt-4 sm:mt-0 flex items-center gap-4">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon text-muted-foreground hover:text-orange-400 transition-colors" aria-label="Instagram" data-tooltip="Instagram">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.69.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/>
                  <path d="M5.838 12a6.162 6.162 0 1 1 12.324 0 6.162 6.162 0 0 1-12.324 0zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.965-10.322a1.44 1.44 0 1 1 2.881.001 1.44 1.44 0 0 1-2.881-.001z"/>
                </svg>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon text-muted-foreground hover:text-blue-500 transition-colors" aria-label="Facebook" data-tooltip="Facebook">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-icon text-muted-foreground hover:text-gray-600 dark:hover:text-gray-300 transition-colors" aria-label="Github" data-tooltip="Github">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v 3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </a>
              <a href="https://google.com" target="_blank" rel="noopener noreferrer" className="social-icon text-muted-foreground hover:text-red-500 transition-colors" aria-label="Google" data-tooltip="Google">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </CursorLight>
  )
}
