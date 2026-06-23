import { useState } from "react";
import {
  Page,
  Layout,
  Card,
  Tabs,
  BlockStack,
  InlineStack,
  Text,
  Badge,
  Button,
  Select,
  Checkbox,
  TextField,
  Divider,
  Box,
  Banner,
  Icon,
  InlineGrid,
  DataTable,
} from "@shopify/polaris";
import { ChevronRightIcon } from "@shopify/polaris-icons";

import {
  getCollection,
  SORT_SIGNALS,
  SOURCE_LABELS,
  SORT_STATUS_META,
  SORT_RUNS,
  PRODUCTS,
  signalLabel,
  type CollectionRow,
} from "../mock/data";
import ProductSortTable from "./ProductSortTable";

export default function CollectionDetailView({
  id,
  basePath = "/app",
}: {
  id: string;
  basePath?: string;
}) {
  const collection = getCollection(id);
  const [tab, setTab] = useState(0);
  const [signal, setSignal] = useState<string>(collection?.activeRule ?? SORT_SIGNALS[0].value);
  const [schedule, setSchedule] = useState<string>(collection?.schedule ?? "Daily");

  if (!collection) {
    return (
      <Page title="Collection not found" backAction={{ content: "Collections", url: `${basePath}/collections` }}>
        <Card>
          <Text as="p">This collection doesn't exist.</Text>
        </Card>
      </Page>
    );
  }

  const meta = SORT_STATUS_META[collection.sortStatus];

  // Primary action shifts with the lifecycle.
  const primaryAction =
    collection.sortStatus === "Live"
      ? { content: "Pause smart sort" }
      : collection.sortStatus === "Testing"
        ? { content: "Go live" }
        : { content: "Apply smart sort" };

  // Preview & test is the far-right (last) step before going live.
  const tabs = [
    { id: "setup", content: "Setup" },
    { id: "manual", content: "Manual order" },
    { id: "activity", content: "Activity" },
    { id: "preview", content: "Preview & test" },
  ];

  return (
    <Page
      backAction={{ content: "Collections", url: `${basePath}/collections` }}
      title={collection.title}
      titleMetadata={
        <InlineStack gap="200">
          <Badge>{SOURCE_LABELS[collection.source]}</Badge>
          <Badge tone={meta.tone} progress={collection.sortStatus === "Live" ? "complete" : "incomplete"}>
            {meta.label}
          </Badge>
        </InlineStack>
      }
      subtitle={`${collection.membership} collection · ${collection.products} products`}
      primaryAction={primaryAction}
      secondaryActions={[{ content: "Run test" }, { content: "View on storefront" }]}
      fullWidth
    >
      <BlockStack gap="400">
        <LifecycleStepper status={collection.sortStatus} />
        <AtAGlance collection={collection} />

            <Card padding="0">
              <Tabs tabs={tabs} selected={tab} onSelect={setTab} />
              <Box padding="400">
                {tab === 0 && (
                  <SetupTab
                    signal={signal}
                    setSignal={setSignal}
                    schedule={schedule}
                    setSchedule={setSchedule}
                    membership={collection.membership}
                    source={collection.source}
                  />
                )}
                {tab === 1 && <ProductSortTable />}
                {tab === 2 && <ActivityTab />}
                {tab === 3 && <PreviewTab signal={signal} />}
              </Box>
            </Card>
      </BlockStack>
    </Page>
  );
}

/* ---------- At a glance (horizontal stat strip) ---------- */

function AtAGlance({ collection }: { collection: CollectionRow }) {
  const items = [
    { label: "Active signal", value: collection.activeRule ? signalLabel(collection.activeRule) : "None" },
    { label: "Schedule", value: collection.schedule },
    { label: "CTR (30d)", value: collection.ctr },
    { label: "Views (30d)", value: collection.views30d },
    { label: "Last sorted", value: collection.lastSorted },
    { label: "Next run", value: collection.sortStatus === "Live" ? "in 4 hours" : "—" },
  ];
  return (
    <Card>
      <InlineGrid columns={{ xs: 2, sm: 3, md: 6 }} gap="400">
        {items.map((s) => (
          <BlockStack key={s.label} gap="100">
            <Text as="span" variant="bodySm" tone="subdued">
              {s.label}
            </Text>
            <Text as="span" variant="headingSm">
              {s.value}
            </Text>
          </BlockStack>
        ))}
      </InlineGrid>
    </Card>
  );
}

/* ---------- Lifecycle stepper ---------- */

function LifecycleStepper({ status }: { status: string }) {
  const steps = ["Configure", "Test", "Live"];
  const activeIndex = status === "Live" ? 2 : status === "Testing" ? 1 : 0;
  return (
    <Card>
      <InlineStack gap="200" blockAlign="center" wrap={false}>
        {steps.map((s, i) => (
          <InlineStack key={s} gap="200" blockAlign="center" wrap={false}>
            <Badge tone={i <= activeIndex ? "success" : undefined} progress={i <= activeIndex ? "complete" : "incomplete"}>
              {s}
            </Badge>
            {i < steps.length - 1 && (
              <Box>
                <Icon source={ChevronRightIcon} tone="subdued" />
              </Box>
            )}
          </InlineStack>
        ))}
        <Box width="100%">
          <Text as="span" variant="bodySm" tone="subdued" alignment="end">
            Configure a signal, preview it safely, then go live.
          </Text>
        </Box>
      </InlineStack>
    </Card>
  );
}

/* ---------- Tab 1: Setup ---------- */

function SetupTab({
  signal,
  setSignal,
  schedule,
  setSchedule,
  membership,
  source,
}: {
  signal: string;
  setSignal: (v: string) => void;
  schedule: string;
  setSchedule: (v: string) => void;
  membership: string;
  source: string;
}) {
  const [mode, setMode] = useState("Rolling");
  const [unit, setUnit] = useState("Hour");
  const [value, setValue] = useState("24");
  const [resync, setResync] = useState(true);
  const [push, setPush] = useState(false);
  const [resyncInterval, setResyncInterval] = useState("Every 5 minutes");

  const signalLabelText = SORT_SIGNALS.find((s) => s.value === signal)?.label ?? signal;
  const windowSummary =
    mode === "Rolling"
      ? `Last ${value} ${unit.toLowerCase()}${Number(value) === 1 ? "" : "s"}`
      : mode === "Fixed snapshot"
        ? "Fixed snapshot range"
        : "Named period";

  return (
    <BlockStack gap="400">
      {source === "shopify" && membership === "Automated" && (
        <Banner tone="warning">
          This is a Shopify automated collection. To let qSortBy control product order we'll switch
          its sort to <strong>Manual</strong> in Shopify. You can revert anytime.
        </Banner>
      )}

      <Layout>
        {/* Left: settings */}
        <Layout.Section>
          <BlockStack gap="400">
            <Card>
              <BlockStack gap="300">
                <Text as="h3" variant="headingMd">
                  Ranking
                </Text>
                <Select
                  label="Sort signal"
                  options={SORT_SIGNALS.map((s) => ({ label: s.label, value: s.value }))}
                  value={signal}
                  onChange={setSignal}
                  helpText={SORT_SIGNALS.find((s) => s.value === signal)?.help}
                />
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="300">
                <BlockStack gap="100">
                  <Text as="h3" variant="headingMd">
                    Window
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Time window the ranking criteria uses. Pick a rolling duration, a fixed snapshot
                    range, or a named period.
                  </Text>
                </BlockStack>
                <InlineGrid columns={{ xs: 1, sm: 3 }} gap="300">
                  <Select
                    label="Mode"
                    options={["Rolling", "Fixed snapshot", "Named period"]}
                    value={mode}
                    onChange={setMode}
                  />
                  <Select
                    label="Unit"
                    options={["Hour", "Day", "Week", "Month"]}
                    value={unit}
                    onChange={setUnit}
                  />
                  <TextField label="Value" type="number" value={value} onChange={setValue} autoComplete="off" />
                </InlineGrid>
                <Text as="p" variant="bodySm" tone="subdued">
                  Rolling: the window slides with the clock — always the last N units up to right now.
                </Text>
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="300">
                <BlockStack gap="100">
                  <Text as="h3" variant="headingMd">
                    Automation
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Let the app reorder this collection on a schedule using its current sort criteria.
                    Turn off to keep it a static snapshot — Run test still works either way.
                  </Text>
                </BlockStack>
                <Checkbox
                  label="Resync on schedule"
                  helpText={resync ? "Cron recomputes the order automatically." : "Cron leaves this collection alone (status: Paused)."}
                  checked={resync}
                  onChange={setResync}
                />
                <Checkbox
                  label="Push on schedule"
                  helpText="Cron stages the new order. Click Push to Shopify in the status card to ship."
                  checked={push}
                  onChange={setPush}
                />
                <Select
                  label="Resync interval"
                  options={["Every 5 minutes", "Every 15 minutes", "Hourly", "Daily"]}
                  value={resyncInterval}
                  onChange={setResyncInterval}
                  disabled={!resync}
                  helpText={resync ? undefined : 'Turn on "Resync on schedule" to enable.'}
                />
              </BlockStack>
            </Card>

            <InlineStack gap="200">
              <Button variant="primary">Save & preview</Button>
              <Button>Save as draft</Button>
            </InlineStack>
          </BlockStack>
        </Layout.Section>

        {/* Right: overview */}
        <Layout.Section variant="oneThird">
          <Card>
            <BlockStack gap="400">
              <BlockStack gap="100">
                <Text as="h3" variant="headingMd">
                  Setup overview
                </Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Review the full configuration before going live.
                </Text>
              </BlockStack>
              <Divider />
              <OverviewRow label="Signal">
                <Badge tone="info">{signalLabelText}</Badge>
              </OverviewRow>
              <OverviewRow label="Window">
                <Text as="span" variant="bodyMd" fontWeight="semibold">
                  {mode} · {windowSummary}
                </Text>
              </OverviewRow>
              <OverviewRow label="Re-sort schedule">
                <Text as="span" variant="bodyMd" fontWeight="semibold">
                  {schedule}
                </Text>
              </OverviewRow>
              <Divider />
              <OverviewRow label="Resync">
                <Badge tone={resync ? "success" : undefined}>
                  {resync ? resyncInterval : "Off"}
                </Badge>
              </OverviewRow>
              <OverviewRow label="Push to Shopify">
                <Badge tone={push ? "success" : "attention"}>
                  {push ? "Automatic" : "Manual"}
                </Badge>
              </OverviewRow>
              <Box
                background="bg-surface-secondary"
                padding="300"
                borderRadius="200"
              >
                <Text as="p" variant="bodySm" tone="subdued">
                  {resync
                    ? `Re-ranks ${resyncInterval.toLowerCase()} by ${signalLabelText.toLowerCase()} over the ${windowSummary.toLowerCase()}.`
                    : `Static snapshot ranked by ${signalLabelText.toLowerCase()}. Resync manually when you want a refresh.`}
                </Text>
              </Box>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </BlockStack>
  );
}

function OverviewRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <InlineStack align="space-between" blockAlign="center" wrap={false}>
      <Text as="span" variant="bodySm" tone="subdued">
        {label}
      </Text>
      {children}
    </InlineStack>
  );
}

/* ---------- Last tab: Preview & test (final dry-run before going live) ---------- */

function PreviewTab({ signal }: { signal: string }) {
  const current = PRODUCTS;
  const proposed = [...PRODUCTS].sort((a, b) => b.sold - a.sold);
  // Movement delta vs the current order (+ = moves up).
  const currentIndex: Record<string, number> = {};
  current.forEach((p, i) => (currentIndex[p.id] = i));

  return (
    <BlockStack gap="400">
      <Banner tone="info">
        Dry run — this is how <strong>{signalLabel(signal as never)}</strong> would reorder the
        collection. Nothing is published to your storefront until you go live.
      </Banner>
      <InlineStack align="space-between">
        <Text as="h3" variant="headingSm">
          Current vs proposed order
        </Text>
        <Button>Re-run test</Button>
      </InlineStack>
      <Layout>
        <Layout.Section variant="oneHalf">
          <BlockStack gap="200">
            <Text as="span" variant="bodySm" tone="subdued">
              Current order
            </Text>
            {current.map((p, i) => (
              <OrderLine key={p.id} pos={i + 1} title={p.title} meta={`${p.sold} sold`} />
            ))}
          </BlockStack>
        </Layout.Section>
        <Layout.Section variant="oneHalf">
          <BlockStack gap="200">
            <Text as="span" variant="bodySm" tone="subdued">
              Proposed order
            </Text>
            {proposed.map((p, i) => (
              <OrderLine
                key={p.id}
                pos={i + 1}
                title={p.title}
                meta={`${p.sold} sold · ${p.ctr.toFixed(1)}% CTR`}
                delta={currentIndex[p.id] - i}
              />
            ))}
          </BlockStack>
        </Layout.Section>
      </Layout>
      <Banner tone="warning">
        Debug: 1 product has no sales in the last 30 days and was ranked by the fallback (newest
        first).
      </Banner>
    </BlockStack>
  );
}

function OrderLine({
  pos,
  title,
  meta,
  delta,
}: {
  pos: number;
  title: string;
  meta: string;
  delta?: number;
}) {
  return (
    <Box padding="200" borderColor="border" borderWidth="025" borderRadius="200">
      <InlineStack align="space-between" blockAlign="center" wrap={false}>
        <InlineStack gap="300" blockAlign="center" wrap={false}>
          <Text as="span" variant="headingSm" tone="subdued">
            {pos}
          </Text>
          <BlockStack gap="0">
            <Text as="span" variant="bodyMd" fontWeight="semibold">
              {title}
            </Text>
            <Text as="span" variant="bodySm" tone="subdued">
              {meta}
            </Text>
          </BlockStack>
        </InlineStack>
        {delta !== undefined && delta !== 0 && (
          <Badge tone={delta > 0 ? "success" : "warning"}>
            {delta > 0 ? `▲ ${delta}` : `▼ ${Math.abs(delta)}`}
          </Badge>
        )}
      </InlineStack>
    </Box>
  );
}

/* ---------- Activity (monitor) ---------- */

function ActivityTab() {
  const rows = SORT_RUNS.map((r) => [
    r.time,
    signalLabel(r.signal),
    String(r.moved),
    r.status,
    r.note,
  ]);
  return (
    <BlockStack gap="400">
      <InlineStack gap="400">
        <MiniStat label="CTR before" value="3.6%" />
        <MiniStat label="CTR now" value="5.2%" tone="success" />
        <MiniStat label="Uplift" value="+1.6pt" tone="success" />
        <MiniStat label="Runs (30d)" value="42" />
      </InlineStack>
      <Divider />
      <Text as="h3" variant="headingSm">
        Run history
      </Text>
      <DataTable
        columnContentTypes={["text", "text", "numeric", "text", "text"]}
        headings={["Time", "Signal", "Moved", "Status", "Detail"]}
        rows={rows}
      />
    </BlockStack>
  );
}

/* ---------- Small helpers ---------- */

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "success";
}) {
  return (
    <BlockStack gap="050">
      <Text as="span" variant="bodySm" tone="subdued">
        {label}
      </Text>
      <Text as="span" variant="headingMd" tone={tone === "success" ? "success" : undefined}>
        {value}
      </Text>
    </BlockStack>
  );
}
