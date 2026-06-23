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
  ButtonGroup,
  Select,
  Divider,
  Box,
  Banner,
  Icon,
  DataTable,
  Tooltip,
} from "@shopify/polaris";
import {
  DragHandleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ChevronRightIcon,
  PinIcon,
} from "@shopify/polaris-icons";

import {
  getCollection,
  SORT_SIGNALS,
  SOURCE_LABELS,
  SORT_STATUS_META,
  SORT_RUNS,
  signalLabel,
} from "../mock/data";

type Product = {
  id: string;
  title: string;
  sales: number;
  ctr: string;
  proposedDelta: number; // + moves up, - moves down, in the proposed (smart) order
  pinned?: boolean;
};

const BASE_PRODUCTS: Product[] = [
  { id: "p-1", title: "Aurora Hoodie", sales: 1204, ctr: "5.2%", proposedDelta: 0, pinned: true },
  { id: "p-2", title: "Drift Sneakers", sales: 986, ctr: "4.8%", proposedDelta: 2 },
  { id: "p-3", title: "Coastal Tee", sales: 812, ctr: "4.1%", proposedDelta: -1 },
  { id: "p-4", title: "Pinnacle Cap", sales: 640, ctr: "3.7%", proposedDelta: 3 },
  { id: "p-5", title: "Summit Jacket", sales: 521, ctr: "3.3%", proposedDelta: -2 },
  { id: "p-6", title: "Trail Socks", sales: 410, ctr: "2.9%", proposedDelta: 1 },
];

export default function CollectionDetailView({
  id,
  basePath = "/app",
}: {
  id: string;
  basePath?: string;
}) {
  const collection = getCollection(id);
  const [tab, setTab] = useState(0);
  const [order, setOrder] = useState<Product[]>(BASE_PRODUCTS);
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

  const move = (index: number, dir: -1 | 1) => {
    setOrder((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };
  const togglePin = (pid: string) =>
    setOrder((prev) => prev.map((p) => (p.id === pid ? { ...p, pinned: !p.pinned } : p)));

  // Primary action shifts with the lifecycle.
  const primaryAction =
    collection.sortStatus === "Live"
      ? { content: "Pause smart sort" }
      : collection.sortStatus === "Testing"
        ? { content: "Go live" }
        : { content: "Apply smart sort" };

  const tabs = [
    { id: "setup", content: "Setup" },
    { id: "preview", content: "Preview & test" },
    { id: "manual", content: "Manual order" },
    { id: "activity", content: "Activity" },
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
    >
      <Layout>
        <Layout.Section>
          <BlockStack gap="400">
            <LifecycleStepper status={collection.sortStatus} />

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
                {tab === 1 && <PreviewTab order={order} signal={signal} />}
                {tab === 2 && <ManualTab order={order} move={move} togglePin={togglePin} />}
                {tab === 3 && <ActivityTab />}
              </Box>
            </Card>
          </BlockStack>
        </Layout.Section>

        <Layout.Section variant="oneThird">
          <BlockStack gap="400">
            <Card>
              <BlockStack gap="300">
                <Text as="h2" variant="headingMd">
                  Sort status
                </Text>
                <InlineStack gap="200" blockAlign="center">
                  <Badge tone={meta.tone} progress={collection.sortStatus === "Live" ? "complete" : "incomplete"}>
                    {meta.label}
                  </Badge>
                  <Text as="span" variant="bodySm" tone="subdued">
                    {meta.help}
                  </Text>
                </InlineStack>
                <Divider />
                <ButtonGroup fullWidth>
                  <Button variant="primary">{primaryAction.content}</Button>
                  <Button>Run test</Button>
                </ButtonGroup>
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="300">
                <Text as="h2" variant="headingMd">
                  At a glance
                </Text>
                <StatLine label="Active signal" value={collection.activeRule ? signalLabel(collection.activeRule) : "None"} />
                <StatLine label="Schedule" value={collection.schedule} />
                <StatLine label="CTR (30d)" value={collection.ctr} />
                <StatLine label="Views (30d)" value={collection.views30d} />
                <StatLine label="Last sorted" value={collection.lastSorted} />
                <StatLine label="Next run" value={collection.sortStatus === "Live" ? "in 4 hours" : "—"} />
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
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
  return (
    <BlockStack gap="400">
      {source === "shopify" && membership === "Automated" && (
        <Banner tone="warning">
          This is a Shopify automated collection. To let qSortBy control product order we'll switch
          its sort to <strong>Manual</strong> in Shopify. You can revert anytime.
        </Banner>
      )}
      <Select
        label="Sort signal"
        options={SORT_SIGNALS.map((s) => ({ label: s.label, value: s.value }))}
        value={signal}
        onChange={setSignal}
        helpText={SORT_SIGNALS.find((s) => s.value === signal)?.help}
      />
      <Select
        label="Re-sort schedule"
        options={[
          { label: "Real-time (reacts to events, debounced)", value: "Real-time" },
          { label: "Hourly", value: "Hourly" },
          { label: "Daily", value: "Daily" },
          { label: "Manual only", value: "Manual" },
        ]}
        value={schedule}
        onChange={setSchedule}
        helpText="Real-time uses Shopify events; reordering runs as an async job within seconds."
      />
      <Divider />
      <InlineStack gap="200">
        <Button variant="primary">Save & preview</Button>
        <Button>Save as draft</Button>
      </InlineStack>
    </BlockStack>
  );
}

/* ---------- Tab 2: Preview & test (debug) ---------- */

function PreviewTab({ order, signal }: { order: Product[]; signal: string }) {
  const proposed = [...order].sort((a, b) => b.sales - a.sales);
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
            {order.map((p, i) => (
              <OrderLine key={p.id} pos={i + 1} title={p.title} meta={`${p.sales} sold`} />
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
                meta={`${p.sales} sold · ${p.ctr} CTR`}
                delta={p.proposedDelta}
              />
            ))}
          </BlockStack>
        </Layout.Section>
      </Layout>
      <Banner tone="warning">
        Debug: 2 products have no sales in the last 30 days and were ranked by the fallback (newest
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

/* ---------- Tab 3: Manual order (drag / reorder / pin) ---------- */

function ManualTab({
  order,
  move,
  togglePin,
}: {
  order: Product[];
  move: (i: number, dir: -1 | 1) => void;
  togglePin: (id: string) => void;
}) {
  return (
    <BlockStack gap="400">
      <Banner tone="info">
        Manual mode lets you drag products into any order — something Shopify blocks on automated
        collections. Pinned products always stay on top, even when smart sort runs.
      </Banner>
      <BlockStack gap="200">
        {order.map((p, i) => (
          <Box key={p.id} padding="200" borderColor="border" borderWidth="025" borderRadius="200">
            <InlineStack align="space-between" blockAlign="center" wrap={false}>
              <InlineStack gap="300" blockAlign="center" wrap={false}>
                <Tooltip content="Drag to reorder">
                  <span style={{ cursor: "grab", display: "inline-flex" }}>
                    <Icon source={DragHandleIcon} tone="subdued" />
                  </span>
                </Tooltip>
                <Text as="span" variant="headingSm" tone="subdued">
                  {i + 1}
                </Text>
                <BlockStack gap="0">
                  <InlineStack gap="150" blockAlign="center">
                    <Text as="span" variant="bodyMd" fontWeight="semibold">
                      {p.title}
                    </Text>
                    {p.pinned && <Badge tone="success" size="small">Pinned</Badge>}
                  </InlineStack>
                  <Text as="span" variant="bodySm" tone="subdued">
                    {p.sales} sold · {p.ctr} CTR
                  </Text>
                </BlockStack>
              </InlineStack>
              <ButtonGroup>
                <Button
                  icon={p.pinned ? PinIcon : PinIcon}
                  variant={p.pinned ? "primary" : "tertiary"}
                  accessibilityLabel="Pin to top"
                  onClick={() => togglePin(p.id)}
                />
                <Button
                  icon={ArrowUpIcon}
                  accessibilityLabel="Move up"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                />
                <Button
                  icon={ArrowDownIcon}
                  accessibilityLabel="Move down"
                  disabled={i === order.length - 1}
                  onClick={() => move(i, 1)}
                />
              </ButtonGroup>
            </InlineStack>
          </Box>
        ))}
      </BlockStack>
      <InlineStack gap="200">
        <Button variant="primary">Save manual order</Button>
        <Button>Reset to smart order</Button>
      </InlineStack>
    </BlockStack>
  );
}

/* ---------- Tab 4: Activity (monitor) ---------- */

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

function StatLine({ label, value }: { label: string; value: string }) {
  return (
    <InlineStack align="space-between">
      <Text as="span" variant="bodySm" tone="subdued">
        {label}
      </Text>
      <Text as="span" variant="bodySm" fontWeight="medium">
        {value}
      </Text>
    </InlineStack>
  );
}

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
