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
  ChoiceList,
  TextField,
  Divider,
  Box,
  Banner,
  InlineGrid,
  DataTable,
} from "@shopify/polaris";

import {
  getCollection,
  SORT_SIGNALS,
  SOURCE_LABELS,
  SORT_RUNS,
  PRODUCTS,
  signalLabel,
} from "../mock/data";
import ProductSortTable from "./ProductSortTable";
import { CollectionStatusBadge } from "./statusBadge";

export default function CollectionDetailView({
  id,
  basePath = "/app",
}: {
  id: string;
  basePath?: string;
}) {
  const isNew = id === "new";
  const collection = getCollection(id);
  const [tab, setTab] = useState(0);
  const [signal, setSignal] = useState<string>(collection?.activeRule ?? SORT_SIGNALS[0].value);
  const [schedule, setSchedule] = useState<string>(collection?.schedule ?? "Daily");
  const [name, setName] = useState("");
  const [membership, setMembership] = useState<string[]>(["manual"]);

  if (isNew) {
    const memb = membership[0] === "automated" ? "Automated" : "Manual";
    return (
      <Page
        title="Create collection"
        backAction={{ content: "Collections", url: `${basePath}/collections` }}
        primaryAction={{
          content: "Create collection",
          url: `${basePath}/collections`,
          disabled: !name.trim(),
        }}
        secondaryActions={[{ content: "Cancel", url: `${basePath}/collections` }]}
        fullWidth
      >
        <SetupTab
          signal={signal}
          setSignal={setSignal}
          schedule={schedule}
          setSchedule={setSchedule}
          membership={memb}
          source="qsortby"
          hideActions
          leadingContent={
            <Card>
              <BlockStack gap="400">
                <Text as="h3" variant="headingMd">
                  Collection details
                </Text>
                <TextField
                  label="Collection name"
                  value={name}
                  onChange={setName}
                  autoComplete="off"
                  placeholder="e.g. Summer Essentials"
                />
                <ChoiceList
                  title="How are products added?"
                  choices={[
                    { label: "Manually — I'll pick products", value: "manual" },
                    { label: "Automatically — by conditions (tag, type, price…)", value: "automated" },
                  ]}
                  selected={membership}
                  onChange={setMembership}
                />
                <Text as="p" variant="bodySm" tone="subdued">
                  Creates a real Shopify collection in your store, then applies the sort below.
                </Text>
              </BlockStack>
            </Card>
          }
        />
      </Page>
    );
  }

  if (!collection) {
    return (
      <Page title="Collection not found" backAction={{ content: "Collections", url: `${basePath}/collections` }}>
        <Card>
          <Text as="p">This collection doesn't exist.</Text>
        </Card>
      </Page>
    );
  }

  // Primary action shifts with the status.
  const primaryAction =
    collection.sortStatus === "Live"
      ? { content: "Pause smart sort" }
      : collection.sortStatus === "Paused"
        ? { content: "Resume smart sort" }
        : collection.sortStatus === "Archived"
          ? { content: "Restore collection" }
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
          <CollectionStatusBadge status={collection.sortStatus} />
        </InlineStack>
      }
      subtitle={`${collection.membership} collection · ${collection.products} products`}
      primaryAction={primaryAction}
      secondaryActions={[{ content: "Run test" }, { content: "View on storefront" }]}
      fullWidth
    >
      <BlockStack gap="400">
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
                {tab === 1 && <ProductSortTable embedded={basePath === "/app"} />}
                {tab === 2 && <ActivityTab />}
                {tab === 3 && <PreviewTab signal={signal} />}
              </Box>
            </Card>
      </BlockStack>
    </Page>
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
  hideActions = false,
  leadingContent,
}: {
  signal: string;
  setSignal: (v: string) => void;
  schedule: string;
  setSchedule: (v: string) => void;
  membership: string;
  source: string;
  hideActions?: boolean;
  leadingContent?: React.ReactNode;
}) {
  const [windowPreset, setWindowPreset] = useState("7d");
  const [customVal, setCustomVal] = useState("14");
  const [customUnit, setCustomUnit] = useState("Day");

  const WINDOW_OPTIONS = [
    { label: "Last 24 hours", value: "24h" },
    { label: "Last 7 days", value: "7d" },
    { label: "Last 30 days", value: "30d" },
    { label: "Last 3 months", value: "90d" },
    { label: "All time", value: "all" },
    { label: "Custom…", value: "custom" },
  ];
  const FREQ = [
    { label: "As sales come in", value: "Real-time" },
    { label: "Every hour", value: "Hourly" },
    { label: "Every day", value: "Daily" },
  ];

  const signalLabelText = SORT_SIGNALS.find((s) => s.value === signal)?.label ?? signal;
  const autoUpdate = schedule !== "Manual";
  const windowLabel =
    windowPreset === "custom"
      ? `${customVal} ${customUnit.toLowerCase()}${Number(customVal) === 1 ? "" : "s"}`
      : (WINDOW_OPTIONS.find((o) => o.value === windowPreset)?.label ?? "");
  const freqLabel = FREQ.find((f) => f.value === schedule)?.label ?? "Every day";

  return (
    <BlockStack gap="400">
      {source === "shopify" && membership === "Automated" && (
        <Banner tone="info">
          We'll set this collection's sort to <strong>Manual</strong> so the app can order it. You
          can undo this anytime.
        </Banner>
      )}

      <Layout>
        {/* Left: three simple steps */}
        <Layout.Section>
          <BlockStack gap="400">
            {leadingContent}
            <Card>
              <BlockStack gap="200">
                <Text as="h3" variant="headingMd">
                  1. Sort products by
                </Text>
                <Select
                  label="Sort products by"
                  labelHidden
                  options={SORT_SIGNALS.map((s) => ({ label: s.label, value: s.value }))}
                  value={signal}
                  onChange={setSignal}
                />
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="200">
                <Text as="h3" variant="headingMd">
                  2. Use sales from
                </Text>
                <Select
                  label="Use sales from"
                  labelHidden
                  options={WINDOW_OPTIONS}
                  value={windowPreset}
                  onChange={setWindowPreset}
                />
                {windowPreset === "custom" && (
                  <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                    <TextField
                      label="Amount"
                      type="number"
                      value={customVal}
                      onChange={setCustomVal}
                      autoComplete="off"
                    />
                    <Select
                      label="Period"
                      options={["Hour", "Day", "Week", "Month"]}
                      value={customUnit}
                      onChange={setCustomUnit}
                    />
                  </InlineGrid>
                )}
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="200">
                <Text as="h3" variant="headingMd">
                  3. Keep it updated
                </Text>
                <Checkbox
                  label="Update automatically"
                  helpText="We re-sort the collection as new sales come in."
                  checked={autoUpdate}
                  onChange={(v) => setSchedule(v ? "Daily" : "Manual")}
                />
                {autoUpdate && (
                  <Select label="How often" options={FREQ} value={schedule} onChange={setSchedule} />
                )}
              </BlockStack>
            </Card>

            {!hideActions && (
              <InlineStack>
                <Button variant="primary">Save changes</Button>
              </InlineStack>
            )}
          </BlockStack>
        </Layout.Section>

        {/* Right: plain-words summary (Embody) */}
        <Layout.Section variant="oneThird">
          <Card>
            <BlockStack gap="400">
              <Text as="h3" variant="headingMd">
                In plain words
              </Text>
              <Box background="bg-surface-secondary" padding="400" borderRadius="200">
                <Text as="p" variant="bodyMd">
                  Show <strong>{signalLabelText.toLowerCase()}</strong> first, based on sales from the{" "}
                  <strong>{windowLabel.toLowerCase()}</strong>, and{" "}
                  {autoUpdate ? (
                    <>
                      update <strong>{freqLabel.toLowerCase()}</strong>.
                    </>
                  ) : (
                    <>only update when you choose.</>
                  )}
                </Text>
              </Box>
              <Divider />
              <OverviewRow label="Sort by">
                <Badge tone="info">{signalLabelText}</Badge>
              </OverviewRow>
              <OverviewRow label="Sales from">
                <Badge>{windowLabel}</Badge>
              </OverviewRow>
              <OverviewRow label="Updates">
                <Badge tone={autoUpdate ? "success" : undefined}>
                  {autoUpdate ? freqLabel : "Manual"}
                </Badge>
              </OverviewRow>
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
