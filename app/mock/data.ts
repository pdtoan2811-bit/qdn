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

/** Where the collection came from. Drives the Collections tabs. */
export type CollectionSource = "shopify" | "qsortby" | "smart";

/** Collection sort status. */
export type SortStatus = "Live" | "Paused" | "Draft" | "Archived";

export const SOURCE_LABELS: Record<CollectionSource, string> = {
  shopify: "From Shopify",
  qsortby: "From qSortBy",
  smart: "Smart collection",
};

/** Tone + copy for each collection status. */
export const SORT_STATUS_META: Record<
  SortStatus,
  { label: string; tone: "info" | "attention" | "success" | "warning" | undefined; help: string }
> = {
  Live: { label: "Live", tone: "success", help: "Actively re-sorting on your storefront." },
  Paused: { label: "Paused", tone: "warning", help: "Smart sort is paused; order is frozen." },
  Draft: { label: "Draft", tone: "info", help: "Configured but not applied yet." },
  Archived: { label: "Archived", tone: undefined, help: "Retired — no longer sorting." },
};

export type CollectionRow = {
  id: string;
  title: string;
  source: CollectionSource;
  /** Shopify collection membership type. */
  membership: "Manual" | "Automated";
  products: number;
  activeRule: SortSignal | null;
  sortStatus: SortStatus;
  schedule: "Real-time" | "Hourly" | "Daily" | "Manual";
  ctr: string;
  views30d: string;
  lastSorted: string;
};

export const COLLECTIONS: CollectionRow[] = [
  { id: "c-1001", title: "Best Sellers", source: "shopify", membership: "Manual", products: 84, activeRule: "BEST_SELLERS", sortStatus: "Live", schedule: "Daily", ctr: "5.2%", views30d: "18.4k", lastSorted: "2 hours ago" },
  { id: "c-1002", title: "New Arrivals", source: "shopify", membership: "Automated", products: 42, activeRule: "NEWEST", sortStatus: "Live", schedule: "Real-time", ctr: "4.1%", views30d: "9.7k", lastSorted: "Live" },
  { id: "c-1003", title: "Summer Edit", source: "qsortby", membership: "Manual", products: 126, activeRule: "TRENDING", sortStatus: "Draft", schedule: "Hourly", ctr: "4.8%", views30d: "12.1k", lastSorted: "Preview only" },
  { id: "c-1004", title: "Clearance", source: "shopify", membership: "Automated", products: 57, activeRule: "MOST_INVENTORY", sortStatus: "Paused", schedule: "Daily", ctr: "2.9%", views30d: "5.3k", lastSorted: "5 days ago" },
  { id: "c-1005", title: "Editor's Picks", source: "qsortby", membership: "Manual", products: 18, activeRule: "HIGHEST_CTR", sortStatus: "Draft", schedule: "Daily", ctr: "3.4%", views30d: "2.2k", lastSorted: "Never" },
  { id: "c-1006", title: "Trending Now", source: "smart", membership: "Automated", products: 33, activeRule: "HIGHEST_CTR", sortStatus: "Live", schedule: "Real-time", ctr: "6.1%", views30d: "21.8k", lastSorted: "30 minutes ago" },
  { id: "c-1007", title: "Back in Stock", source: "smart", membership: "Automated", products: 29, activeRule: "MOST_INVENTORY", sortStatus: "Draft", schedule: "Hourly", ctr: "3.8%", views30d: "4.6k", lastSorted: "Never" },
  { id: "c-1008", title: "Gift Guide", source: "qsortby", membership: "Manual", products: 24, activeRule: "HIGHEST_REVENUE", sortStatus: "Archived", schedule: "Manual", ctr: "4.4%", views30d: "7.0k", lastSorted: "6 hours ago" },
];

export function getCollection(id: string) {
  return COLLECTIONS.find((c) => c.id === id) ?? null;
}

/** Per-collection performance stats for the Insights table (with a CTR trendline). */
export const COLLECTION_TRENDS: Record<
  string,
  { revenue: string; uplift: string; convRate: string; ctrTrend: number[] }
> = {
  "c-1001": { revenue: "$18.2k", uplift: "+1.6pt", convRate: "3.1%", ctrTrend: [3.6, 3.8, 4.1, 4.0, 4.5, 4.8, 5.0, 5.2] },
  "c-1002": { revenue: "$9.4k", uplift: "+0.7pt", convRate: "2.4%", ctrTrend: [3.5, 3.4, 3.6, 3.8, 3.7, 3.9, 4.0, 4.1] },
  "c-1003": { revenue: "$14.8k", uplift: "+1.1pt", convRate: "2.8%", ctrTrend: [3.9, 4.2, 4.0, 4.3, 4.6, 4.5, 4.7, 4.8] },
  "c-1004": { revenue: "$3.1k", uplift: "-0.4pt", convRate: "1.6%", ctrTrend: [3.6, 3.4, 3.3, 3.1, 3.2, 3.0, 2.9, 2.9] },
  "c-1005": { revenue: "$1.2k", uplift: "0.0pt", convRate: "1.9%", ctrTrend: [3.3, 3.4, 3.3, 3.4, 3.3, 3.4, 3.4, 3.4] },
  "c-1006": { revenue: "$22.6k", uplift: "+2.0pt", convRate: "3.7%", ctrTrend: [4.1, 4.4, 4.8, 5.2, 5.5, 5.7, 5.9, 6.1] },
  "c-1007": { revenue: "$2.4k", uplift: "+0.3pt", convRate: "2.1%", ctrTrend: [3.4, 3.5, 3.6, 3.5, 3.7, 3.6, 3.8, 3.8] },
  "c-1008": { revenue: "$7.8k", uplift: "+0.9pt", convRate: "2.6%", ctrTrend: [3.6, 3.8, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4] },
};

export function collectionsBySource(source: CollectionSource | "all") {
  return source === "all" ? COLLECTIONS : COLLECTIONS.filter((c) => c.source === source);
}

/** Mocked run history for the collection detail "monitor + debug" panel. */
export type SortRun = {
  id: string;
  time: string;
  signal: SortSignal;
  moved: number;
  status: "Success" | "Skipped" | "Failed";
  note: string;
};

export const SORT_RUNS: SortRun[] = [
  { id: "run-1", time: "Today, 09:12", signal: "BEST_SELLERS", moved: 14, status: "Success", note: "Reordered via collectionReorderProducts job #A91" },
  { id: "run-2", time: "Yesterday, 09:10", signal: "BEST_SELLERS", moved: 9, status: "Success", note: "Reordered 9 products" },
  { id: "run-3", time: "2 days ago, 09:11", signal: "BEST_SELLERS", moved: 0, status: "Skipped", note: "No ranking change since last run" },
  { id: "run-4", time: "3 days ago, 09:09", signal: "BEST_SELLERS", moved: 21, status: "Success", note: "Initial sort applied" },
];

export type RuleStatus = "Running" | "Paused" | "Off";

export type RuleRow = {
  id: string;
  name: string;
  signal: SortSignal;
  appliesTo: string;
  schedule: "Real-time" | "Hourly" | "Daily" | "Manual";
  status: RuleStatus;
  lastRun: string;
};

export const RULES: RuleRow[] = [
  { id: "r-01", name: "Promote best sellers", signal: "BEST_SELLERS", appliesTo: "Best Sellers", schedule: "Daily", status: "Running", lastRun: "2 hours ago" },
  { id: "r-02", name: "Surface trending products", signal: "TRENDING", appliesTo: "Summer Edit", schedule: "Hourly", status: "Running", lastRun: "40 minutes ago" },
  { id: "r-03", name: "Newest first", signal: "NEWEST", appliesTo: "New Arrivals", schedule: "Real-time", status: "Running", lastRun: "Live" },
  { id: "r-04", name: "Clear old stock", signal: "MOST_INVENTORY", appliesTo: "Clearance", schedule: "Daily", status: "Paused", lastRun: "5 days ago" },
  { id: "r-05", name: "Holiday gift ranking", signal: "HIGHEST_REVENUE", appliesTo: "Gift Guide", schedule: "Daily", status: "Off", lastRun: "Never" },
  { id: "r-06", name: "Boost new launches", signal: "NEWEST", appliesTo: "Back in Stock", schedule: "Hourly", status: "Off", lastRun: "Never" },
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

/* ---------- Products inside a collection (Manual order / Preview tabs) ---------- */

export type ProductStat = {
  id: string;
  title: string;
  status: "Active" | "Archived";
  sold: number;
  views: number;
  clicks: number;
  ctr: number; // percent
  addToCart: number;
  dwell: number; // seconds
  pinned?: boolean;
};

export const PRODUCTS: ProductStat[] = [
  { id: "p-1", title: "The Collection Snowboard: Liquid", status: "Active", sold: 142, views: 5400, clicks: 320, ctr: 5.9, addToCart: 95, dwell: 48, pinned: true },
  { id: "p-2", title: "The Multi-managed Snowboard", status: "Active", sold: 88, views: 3100, clicks: 150, ctr: 4.8, addToCart: 60, dwell: 39 },
  { id: "p-3", title: "The Multi-location Snowboard", status: "Active", sold: 64, views: 2200, clicks: 120, ctr: 5.5, addToCart: 41, dwell: 33 },
  { id: "p-4", title: "The Complete Snowboard", status: "Active", sold: 120, views: 4800, clicks: 260, ctr: 5.4, addToCart: 80, dwell: 52 },
  { id: "p-5", title: "The Hidden Snowboard", status: "Active", sold: 22, views: 900, clicks: 30, ctr: 3.3, addToCart: 12, dwell: 21 },
  { id: "p-6", title: "The Collection Snowboard: Hydrogen", status: "Active", sold: 99, views: 3600, clicks: 210, ctr: 5.8, addToCart: 70, dwell: 44 },
  { id: "p-7", title: "The Archived Snowboard", status: "Archived", sold: 5, views: 210, clicks: 6, ctr: 2.9, addToCart: 2, dwell: 12 },
  { id: "p-8", title: "The Compare at Price Snowboard", status: "Active", sold: 76, views: 2600, clicks: 130, ctr: 5.0, addToCart: 48, dwell: 36 },
  // Additional products (deterministic) so pagination has enough rows to demo.
  ...Array.from({ length: 16 }, (_, i) => ({
    id: `p-${i + 9}`,
    title: `Snowboard Model ${String.fromCharCode(65 + i)}`,
    status: (i % 7 === 0 ? "Archived" : "Active") as ProductStat["status"],
    sold: 200 - i * 9,
    views: 4200 - i * 130,
    clicks: 230 - i * 8,
    ctr: Number((6 - i * 0.18).toFixed(1)),
    addToCart: 92 - i * 4,
    dwell: 51 - i,
  })),
];

/* ---------- Customer Events (the "debug" tab in Insights) ---------- */

export type Visitor = {
  id: string;
  kind: "Guest" | "Customer";
  events: number;
  topAction: string;
  device: string;
  ip: string;
  lastSeen: string;
};

export const VISITORS: Visitor[] = [
  { id: "3b6a78f2-a…f73f", kind: "Guest", events: 2297, topAction: "Went idle", device: "Desktop · Chrome", ip: "42.112.231.188", lastSeen: "3d ago" },
  { id: "d2764d53-5…dd4a", kind: "Guest", events: 264, topAction: "Went idle", device: "Desktop · Chrome", ip: "113.166.215.146", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_xnv", kind: "Customer", events: 40, topAction: "Saw product", device: "Mobile · Safari", ip: "77.16.240.57", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_vuy", kind: "Guest", events: 40, topAction: "Searched", device: "Mobile · Safari", ip: "84.253.107.91", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_ior", kind: "Customer", events: 38, topAction: "Viewed product", device: "Mobile · Safari", ip: "95.231.77.105", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_zqr", kind: "Guest", events: 34, topAction: "Viewed product", device: "Mobile · Safari", ip: "9.156.8.216", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_74b", kind: "Guest", events: 44, topAction: "Purchase", device: "Mobile · Safari", ip: "92.226.35.17", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_n43", kind: "Customer", events: 38, topAction: "Added to cart", device: "Mobile · Safari", ip: "95.28.205.49", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_lj4", kind: "Guest", events: 44, topAction: "Added to cart", device: "Mobile · Safari", ip: "99.8.129.130", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_u1o", kind: "Customer", events: 46, topAction: "Viewed product", device: "Mobile · Safari", ip: "8.79.146.171", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_wv1", kind: "Guest", events: 44, topAction: "Added to cart", device: "Mobile · Safari", ip: "98.94.121.147", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_tu6", kind: "Guest", events: 44, topAction: "Added to cart", device: "Mobile · Safari", ip: "95.127.61.253", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_rlg", kind: "Customer", events: 40, topAction: "Saw product", device: "Mobile · Safari", ip: "75.81.183.110", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_9fy", kind: "Customer", events: 28, topAction: "Viewed product", device: "Mobile · Safari", ip: "83.13.234.126", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_tah", kind: "Customer", events: 44, topAction: "Session start", device: "Mobile · Safari", ip: "96.27.86.49", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_gac", kind: "Customer", events: 54, topAction: "Viewed product", device: "Mobile · Safari", ip: "7.254.61.21", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_kba", kind: "Customer", events: 34, topAction: "Saw product", device: "Desktop · Chrome", ip: "97.230.85.141", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_2ex", kind: "Guest", events: 26, topAction: "Viewed product", device: "Mobile · Safari", ip: "7.42.194.151", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_di0", kind: "Guest", events: 56, topAction: "Viewed product", device: "Mobile · Safari", ip: "9.7.201.247", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_cbg", kind: "Customer", events: 32, topAction: "Viewed product", device: "Mobile · Safari", ip: "51.33.5.220", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_d4o", kind: "Guest", events: 44, topAction: "Searched", device: "Mobile · Safari", ip: "92.97.91.57", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_te0", kind: "Guest", events: 28, topAction: "Saw product", device: "Mobile · Safari", ip: "98.189.240.92", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_fxp", kind: "Guest", events: 46, topAction: "Searched", device: "Mobile · Safari", ip: "90.124.221.209", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_uv8", kind: "Customer", events: 62, topAction: "Viewed product", device: "Mobile · Safari", ip: "85.187.114.105", lastSeen: "4d ago" },
  { id: "v_mqj15yyx_fff", kind: "Guest", events: 36, topAction: "Viewed product", device: "Mobile · Safari", ip: "78.236.39.40", lastSeen: "4d ago" },
];

export const VISITOR_TOTAL = 50000;

/** A single visitor's event timeline (shown when a row is clicked). */
export type TimelineEntry = { time: string; action: string; detail: string; signal?: boolean };

export const VISITOR_TIMELINE: TimelineEntry[] = [
  { time: "10:42:09", action: "Session start", detail: "Landing: /collections/best-sellers" },
  { time: "10:42:14", action: "Viewed product", detail: "Aurora Hoodie", signal: true },
  { time: "10:42:51", action: "Clicked product", detail: "Drift Sneakers (position 3 → CTR signal)", signal: true },
  { time: "10:43:20", action: "Searched", detail: 'Query: "rain jacket"' },
  { time: "10:44:02", action: "Added to cart", detail: "Aurora Hoodie ×1", signal: true },
  { time: "10:46:38", action: "Went idle", detail: "No activity for 90s" },
  { time: "10:51:10", action: "Purchase", detail: "Order #1042 · $128.00", signal: true },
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

/* ---------- Insights: customer emotions / heatmap / journey ---------- */

/**
 * The 12 emotional states the Emotional AI classifier assigns to each session.
 * `share` is the % of sessions in that state; `tone` drives the badge colour.
 */
export type EmotionTone = "positive" | "neutral" | "negative";

export type EmotionState = {
  id: string;
  label: string;
  share: number; // percent of classified sessions
  delta: string; // vs previous period
  tone: EmotionTone;
};

export const EMOTIONS: EmotionState[] = [
  { id: "excited", label: "Excited", share: 18, delta: "+3.2pt", tone: "positive" },
  { id: "content", label: "Content", share: 15, delta: "+1.1pt", tone: "positive" },
  { id: "curious", label: "Curious", share: 13, delta: "+0.8pt", tone: "positive" },
  { id: "hopeful", label: "Hopeful", share: 9, delta: "+0.4pt", tone: "positive" },
  { id: "calm", label: "Calm", share: 8, delta: "0.0pt", tone: "neutral" },
  { id: "neutral", label: "Neutral", share: 7, delta: "-0.6pt", tone: "neutral" },
  { id: "surprised", label: "Surprised", share: 6, delta: "+0.5pt", tone: "neutral" },
  { id: "confused", label: "Confused", share: 6, delta: "+1.4pt", tone: "negative" },
  { id: "anxious", label: "Anxious", share: 6, delta: "+0.9pt", tone: "negative" },
  { id: "impatient", label: "Impatient", share: 5, delta: "-0.3pt", tone: "negative" },
  { id: "frustrated", label: "Frustrated", share: 4, delta: "-1.2pt", tone: "negative" },
  { id: "disappointed", label: "Disappointed", share: 3, delta: "-0.7pt", tone: "negative" },
];

/** Headline numbers + the AI-written takeaway shown above the emotion grid. */
export const EMOTION_SUMMARY = {
  sessionsClassified: "48,210",
  dominant: "Excited",
  positiveShare: "55%",
  negativeShare: "24%",
  headline:
    "Shoppers arriving from Best Sellers skew excited and content, but a rising share turn confused on Clearance — likely the dense grid. Sessions that hit a sort signal early convert 2.3× more often.",
};

/**
 * Heatmap of session intensity by weekday (rows) × 3-hour block (cols).
 * Values are 0–100 relative intensity; the UI maps them to opacity.
 */
export const HEATMAP_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const HEATMAP_HOURS = ["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"];
export const HEATMAP: number[][] = [
  [8, 4, 10, 38, 55, 60, 72, 40],
  [10, 5, 12, 42, 58, 63, 70, 38],
  [9, 4, 11, 45, 62, 68, 78, 44],
  [12, 6, 14, 48, 66, 71, 82, 50],
  [14, 7, 16, 52, 70, 76, 88, 58],
  [20, 10, 22, 60, 80, 92, 100, 74],
  [18, 9, 19, 50, 68, 78, 84, 64],
];

/** A simple journey funnel: stage, sessions reaching it, and dominant emotion. */
export type JourneyStage = {
  id: string;
  label: string;
  sessions: number;
  emotion: string;
  emotionTone: EmotionTone;
};

export const JOURNEY_STAGES: JourneyStage[] = [
  { id: "landing", label: "Landing", sessions: 48210, emotion: "Curious", emotionTone: "positive" },
  { id: "collection", label: "Collection view", sessions: 39140, emotion: "Excited", emotionTone: "positive" },
  { id: "product", label: "Product view", sessions: 24880, emotion: "Content", emotionTone: "positive" },
  { id: "cart", label: "Add to cart", sessions: 9320, emotion: "Hopeful", emotionTone: "positive" },
  { id: "checkout", label: "Checkout", sessions: 5410, emotion: "Anxious", emotionTone: "negative" },
  { id: "purchase", label: "Purchase", sessions: 3980, emotion: "Content", emotionTone: "positive" },
];

/** Most common multi-step paths through the store. */
export const JOURNEY_PATHS: { path: string; sessions: string; share: string }[] = [
  { path: "Home → Best Sellers → Product → Cart", sessions: "6,120", share: "12.7%" },
  { path: "Search → Product → Cart → Checkout", sessions: "4,540", share: "9.4%" },
  { path: "New Arrivals → Product → Idle", sessions: "3,910", share: "8.1%" },
  { path: "Clearance → Collection → Exit", sessions: "3,200", share: "6.6%" },
  { path: "Trending Now → Product → Purchase", sessions: "2,870", share: "6.0%" },
];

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
