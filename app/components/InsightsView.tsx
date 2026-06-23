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
  Select,
  DataTable,
  Box,
  Divider,
} from "@shopify/polaris";

import { CTR_SERIES, EVENTS, EVENT_LABELS, METRICS } from "../mock/data";
import CustomerEventsTab from "./CustomerEventsTab";

export default function InsightsView() {
  const [tab, setTab] = useState(0);

  const tabs = [
    { id: "overview", content: "Overview" },
    { id: "customer-events", content: "Customer events" },
    { id: "event-log", content: "Event log" },
  ];

  return (
    <Page title="Insights">
      <Card padding="0">
        <Tabs tabs={tabs} selected={tab} onSelect={setTab} />
        <Box padding="400">
          {tab === 0 && <OverviewTab />}
          {tab === 1 && <CustomerEventsTab />}
          {tab === 2 && <EventLogTab />}
        </Box>
      </Card>
    </Page>
  );
}

/* ---------- Overview ---------- */

function OverviewTab() {
  const series = CTR_SERIES;
  const max = Math.max(...series);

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
