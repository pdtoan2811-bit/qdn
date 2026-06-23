import { useState } from "react";
import {
  Page,
  Layout,
  Card,
  Tabs,
  BlockStack,
  InlineStack,
  InlineGrid,
  Text,
  Badge,
  Link,
  Select,
  DataTable,
  Box,
  Divider,
} from "@shopify/polaris";

import {
  CTR_SERIES,
  EVENTS,
  EVENT_LABELS,
  METRICS,
  COLLECTIONS,
  COLLECTION_TRENDS,
  signalLabel,
} from "../mock/data";
import CustomerEventsTab from "./CustomerEventsTab";
import Sparkline from "./Sparkline";

export default function InsightsView({ basePath = "/app" }: { basePath?: string }) {
  const [tab, setTab] = useState(0);

  const tabs = [
    { id: "overview", content: "Overview" },
    { id: "customer-events", content: "Customer events" },
    { id: "event-log", content: "Event log" },
  ];

  return (
    <Page title="Insights" fullWidth>
      <Card padding="0">
        <Tabs tabs={tabs} selected={tab} onSelect={setTab} />
        <Box padding="400">
          {tab === 0 && <OverviewTab basePath={basePath} />}
          {tab === 1 && <CustomerEventsTab />}
          {tab === 2 && <EventLogTab />}
        </Box>
      </Card>
    </Page>
  );
}

/* ---------- Overview ---------- */

function upliftTone(uplift: string): "success" | "critical" | undefined {
  if (uplift.startsWith("+") && !uplift.startsWith("+0.0")) return "success";
  if (uplift.startsWith("-")) return "critical";
  return undefined;
}

function OverviewTab({ basePath }: { basePath: string }) {
  const series = CTR_SERIES;
  const max = Math.max(...series);

  const rows = COLLECTIONS.map((c) => {
    const t = COLLECTION_TRENDS[c.id];
    const tone = upliftTone(t.uplift);
    return [
      <Link key={c.id} url={`${basePath}/collections/${c.id}`} removeUnderline>
        {c.title}
      </Link>,
      c.activeRule ? signalLabel(c.activeRule) : "—",
      c.ctr,
      <Box key={`${c.id}-spark`} minWidth="96px">
        <Sparkline data={t.ctrTrend} />
      </Box>,
      c.views30d,
      t.revenue,
      <Badge key={`${c.id}-up`} tone={tone === "critical" ? "critical" : tone === "success" ? "success" : undefined}>
        {t.uplift}
      </Badge>,
    ];
  });

  return (
    <BlockStack gap="500">
      <InlineStack align="space-between" blockAlign="center">
        <Text as="h2" variant="headingMd">
          Performance
        </Text>
        <Box minWidth="180px">
          <Select
            label="Date range"
            labelHidden
            options={["Last 7 days", "Last 30 days", "Last 90 days"]}
            value="Last 30 days"
            onChange={() => {}}
          />
        </Box>
      </InlineStack>

      <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400">
        {METRICS.map((m) => (
          <Card key={m.label}>
            <BlockStack gap="100">
              <Text as="span" variant="bodySm" tone="subdued">
                {m.label}
              </Text>
              <Text as="p" variant="headingLg">
                {m.value}
              </Text>
              <Text as="span" variant="bodySm" tone="success">
                {m.delta}
              </Text>
            </BlockStack>
          </Card>
        ))}
      </InlineGrid>

      {/* Per-collection performance with an embedded CTR trendline. */}
      <Card padding="0">
        <Box padding="400" paddingBlockEnd="200">
          <InlineStack align="space-between" blockAlign="center">
            <Text as="h3" variant="headingMd">
              Performance by collection
            </Text>
            <Text as="span" variant="bodySm" tone="subdued">
              CTR trend = last 8 weeks
            </Text>
          </InlineStack>
        </Box>
        <DataTable
          columnContentTypes={["text", "text", "numeric", "text", "numeric", "numeric", "text"]}
          headings={[
            "Collection",
            "Signal",
            "CTR (30d)",
            "CTR trend",
            "Views (30d)",
            "Revenue",
            "Uplift",
          ]}
          rows={rows}
          hoverable
        />
      </Card>

      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h3" variant="headingMd">
                Average collection CTR
              </Text>
              <Box paddingBlock="400">
                <InlineStack gap="200" blockAlign="end">
                  {series.map((v, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${(v / max) * 160}px`,
                        background: "var(--p-color-bg-fill-info)",
                        borderRadius: "var(--p-border-radius-100)",
                        minWidth: 8,
                      }}
                      title={`${v}%`}
                    />
                  ))}
                </InlineStack>
              </Box>
              <Text as="span" variant="bodySm" tone="subdued">
                Mocked trend over the last 12 weeks.
              </Text>
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section variant="oneThird">
          <Card>
            <BlockStack gap="300">
              <Text as="h3" variant="headingMd">
                Top signals by uplift
              </Text>
              <Divider />
              {[
                { name: "Highest CTR", uplift: "+1.2pt" },
                { name: "Best sellers", uplift: "+0.9pt" },
                { name: "Trending", uplift: "+0.7pt" },
                { name: "Newest", uplift: "+0.3pt" },
              ].map((row) => (
                <InlineStack key={row.name} align="space-between">
                  <Text as="span" variant="bodyMd">
                    {row.name}
                  </Text>
                  <Badge tone="success">{row.uplift}</Badge>
                </InlineStack>
              ))}
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </BlockStack>
  );
}

/* ---------- Event log (the live feed) ---------- */

function EventLogTab() {
  const eventRows = EVENTS.map((e) => [e.time, EVENT_LABELS[e.type], e.product, e.collection]);
  return (
    <BlockStack gap="300">
      <InlineStack align="space-between" blockAlign="center">
        <Text as="h3" variant="headingMd">
          Live Shopify events
        </Text>
        <Badge tone="info">Streaming</Badge>
      </InlineStack>
      <Text as="p" variant="bodySm" tone="subdued">
        Raw storefront events as they arrive — the signals that feed your smart sorts.
      </Text>
      <DataTable
        columnContentTypes={["text", "text", "text", "text"]}
        headings={["Time", "Event", "Product", "Collection"]}
        rows={eventRows}
      />
    </BlockStack>
  );
}
