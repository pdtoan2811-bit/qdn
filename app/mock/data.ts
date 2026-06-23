/**
 * Centralized mock data for the UI skeleton.
 *
 * Everything in this app is placeholder UX — no real Shopify Admin API calls.
 * When you start wiring real logic, replace the functions below with Admin
 * GraphQL queries (see app/shopify.server.ts -> authenticate.admin) and keep
 * the same return shapes so the UI keeps working.
 */

export type SortSignal =
  | "BEST_SELLERS"
  | "HIGHEST_CTR"
  | "HIGHEST_REVENUE"
  | "NEWEST"
  | "MOST_INVENTORY"
  | "TRENDING"
  | "MANUAL";

export const SORT_SIGNALS: { value: SortSignal; label: string; help: string }[] = [
  { value: "BEST_SELLERS", label: "Best sellers", help: "Units sold over the selected window" },
  { value: "HIGHEST_CTR", label: "Highest CTR", help: "Product click-through rate from collection views" },
  { value: "HIGHEST_REVENUE", label: "Highest revenue", help: "Gross revenue contribution" },
  { value: "NEWEST", label: "Newest", help: "Most recently published products first" },
  { value: "MOST_INVENTORY", label: "Most inventory", help: "Surface well-stocked products" },
  { value: "TRENDING", label: "Trending (velocity)", help: "Fastest-growing sales velocity" },
  { value: "MANUAL", label: "Manual pinning", help: "Merchant-defined pinned order" },
];

export function signalLabel(signal: SortSignal) {
  return SORT_SIGNALS.find((s) => s.value === signal)?.label ?? signal;
}

export type CollectionRow = {
  id: string;
  title: string;
  products: number;
  type: "Smart" | "Manual";
  activeRule: SortSignal | null;
  lastSorted: string;
  status: "Active" | "Paused" | "Draft";
};

export const COLLECTIONS: CollectionRow[] = [
  { id: "c-1001", title: "Best Sellers", products: 84, type: "Smart", activeRule: "BEST_SELLERS", lastSorted: "2 hours ago", status: "Active" },
  { id: "c-1002", title: "New Arrivals", products: 42, type: "Smart", activeRule: "NEWEST", lastSorted: "1 day ago", status: "Active" },
  { id: "c-1003", title: "Summer Collection", products: 126, type: "Manual", activeRule: "TRENDING", lastSorted: "3 hours ago", status: "Active" },
  { id: "c-1004", title: "Clearance", products: 57, type: "Smart", activeRule: "MOST_INVENTORY", lastSorted: "5 days ago", status: "Paused" },
  { id: "c-1005", title: "Editor's Picks", products: 18, type: "Manual", activeRule: "MANUAL", lastSorted: "Never", status: "Draft" },
  { id: "c-1006", title: "Trending Now", products: 33, type: "Smart", activeRule: "HIGHEST_CTR", lastSorted: "30 minutes ago", status: "Active" },
];

export function getCollection(id: string) {
  return COLLECTIONS.find((c) => c.id === id) ?? null;
}

export type RuleRow = {
  id: string;
  name: string;
  signal: SortSignal;
  appliesTo: string;
  schedule: "Real-time" | "Hourly" | "Daily" | "Manual";
  status: "Active" | "Paused";
  lastRun: string;
};

export const RULES: RuleRow[] = [
  { id: "r-01", name: "Promote best sellers", signal: "BEST_SELLERS", appliesTo: "Best Sellers", schedule: "Daily", status: "Active", lastRun: "2 hours ago" },
  { id: "r-02", name: "Surface trending products", signal: "TRENDING", appliesTo: "Summer Collection", schedule: "Hourly", status: "Active", lastRun: "40 minutes ago" },
  { id: "r-03", name: "Newest first", signal: "NEWEST", appliesTo: "New Arrivals", schedule: "Real-time", status: "Active", lastRun: "Live" },
  { id: "r-04", name: "Clear old stock", signal: "MOST_INVENTORY", appliesTo: "Clearance", schedule: "Daily", status: "Paused", lastRun: "5 days ago" },
];

export function getRule(id: string) {
  return RULES.find((r) => r.id === id) ?? null;
}

export type EventRow = {
  id: string;
  time: string;
  type: "product_viewed" | "product_clicked" | "added_to_cart" | "checkout_completed";
  product: string;
  collection: string;
};

export const EVENTS: EventRow[] = [
  { id: "e-1", time: "12:04:21", type: "product_clicked", product: "Aurora Hoodie", collection: "Best Sellers" },
  { id: "e-2", time: "12:04:18", type: "product_viewed", product: "Drift Sneakers", collection: "Trending Now" },
  { id: "e-3", time: "12:03:55", type: "added_to_cart", product: "Aurora Hoodie", collection: "Best Sellers" },
  { id: "e-4", time: "12:03:40", type: "checkout_completed", product: "Coastal Tee", collection: "Summer Collection" },
  { id: "e-5", time: "12:03:12", type: "product_viewed", product: "Pinnacle Cap", collection: "New Arrivals" },
  { id: "e-6", time: "12:02:58", type: "product_clicked", product: "Drift Sneakers", collection: "Trending Now" },
];

export const EVENT_LABELS: Record<EventRow["type"], string> = {
  product_viewed: "Product viewed",
  product_clicked: "Product clicked",
  added_to_cart: "Added to cart",
  checkout_completed: "Checkout completed",
};

/** Dashboard KPI tiles. */
export const METRICS = [
  { label: "Collections managed", value: "6", delta: "+2 this week", trend: "up" as const },
  { label: "Avg. collection CTR", value: "4.8%", delta: "+0.6pt", trend: "up" as const },
  { label: "Auto-sorts run (30d)", value: "1,284", delta: "+18%", trend: "up" as const },
  { label: "Revenue influenced", value: "$42.1k", delta: "+12%", trend: "up" as const },
];

/** Simple mocked series for the inline bar chart on Insights. */
export const CTR_SERIES = [3.1, 3.4, 3.0, 3.8, 4.2, 4.0, 4.6, 4.4, 4.8, 5.1, 4.9, 5.3];

export type Plan = {
  id: string;
  name: string;
  price: string;
  cadence: string;
  tagline: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
  contactSales?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: "$0",
    cadence: "/ month",
    tagline: "For new stores getting started with smart sorting.",
    features: ["Up to 3 collections", "Daily auto-sort", "Best sellers & newest signals", "Email support"],
    cta: "Current plan",
  },
  {
    id: "growth",
    name: "Growth",
    price: "$19",
    cadence: "/ month",
    tagline: "For growing stores that need real-time optimization.",
    features: ["Up to 25 collections", "Hourly & real-time sort", "All sort signals", "CTR & revenue insights", "Priority support"],
    cta: "Start 7-day free trial",
    highlighted: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$49",
    cadence: "/ month",
    tagline: "For high-volume stores with advanced needs.",
    features: ["Unlimited collections", "Real-time sort", "A/B test sort rules", "Advanced analytics & exports", "Dedicated support"],
    cta: "Start 7-day free trial",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    cadence: "",
    tagline: "For large merchants and Shopify Plus.",
    features: ["Custom limits & SLAs", "Dedicated success manager", "Custom sort models", "SSO & audit logs", "Onboarding & migration"],
    cta: "Contact sales",
    contactSales: true,
  },
];

/** Onboarding checklist shown on the Dashboard and the wizard. */
export const ONBOARDING_STEPS = [
  { id: "connect", title: "Connect your store data", description: "We sync your collections and start logging storefront events.", done: true },
  { id: "pixel", title: "Enable event tracking", description: "Add the web pixel so we can capture views, clicks and CTR.", done: true },
  { id: "rule", title: "Create your first sort rule", description: "Pick a signal like best sellers or trending and apply it to a collection.", done: false },
  { id: "schedule", title: "Choose an automation schedule", description: "Real-time, hourly, or daily — you decide how often we re-sort.", done: false },
  { id: "plan", title: "Pick a plan", description: "Start your 7-day free trial to unlock real-time sorting.", done: false },
];
