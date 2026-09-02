export type TellerQueuePlan = {
  id: string
  transaction: string
  window: string
  numbersPerDay: number
  date: string
  status: "Active" | "Inactive"
}

const PLANS_KEY = "unako-teller-queue-plans"
const PLANS_EVENT = "unako-teller-queue-plans"

const seedPlans: TellerQueuePlan[] = [
  {
    id: "plan-payment",
    transaction: "Payment Processing",
    window: "Window 1",
    numbersPerDay: 40,
    date: "08/29/2026",
    status: "Active",
  },
  {
    id: "plan-document",
    transaction: "Document Request",
    window: "Window 2",
    numbersPerDay: 30,
    date: "08/29/2026",
    status: "Active",
  },
  {
    id: "plan-tuition",
    transaction: "Tuition Payment",
    window: "Window 3",
    numbersPerDay: 25,
    date: "08/29/2026",
    status: "Active",
  },
]

function notify() {
  window.dispatchEvent(new Event(PLANS_EVENT))
}

export function loadTellerPlans(): TellerQueuePlan[] {
  if (typeof window === "undefined") return seedPlans
  try {
    const raw = localStorage.getItem(PLANS_KEY)
    if (!raw) {
      localStorage.setItem(PLANS_KEY, JSON.stringify(seedPlans))
      return seedPlans
    }
    return JSON.parse(raw) as TellerQueuePlan[]
  } catch {
    return seedPlans
  }
}

export function saveTellerPlans(plans: TellerQueuePlan[]) {
  localStorage.setItem(PLANS_KEY, JSON.stringify(plans))
  notify()
}

export function subscribeTellerPlans(onChange: () => void) {
  const handler = () => onChange()
  window.addEventListener(PLANS_EVENT, handler)
  window.addEventListener("storage", handler)
  return () => {
    window.removeEventListener(PLANS_EVENT, handler)
    window.removeEventListener("storage", handler)
  }
}
