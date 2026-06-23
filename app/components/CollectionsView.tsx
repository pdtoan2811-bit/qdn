import { useState, useCallback } from "react";
import { useNavigate } from "@remix-run/react";
import {
  Page,
  Card,
  Tabs,
  IndexTable,
  Badge,
  Text,
  BlockStack,
  InlineGrid,
  Modal,
  TextField,
  FormLayout,
  Select,
  ChoiceList,
  Banner,
  useIndexResourceState,
} from "@shopify/polaris";

import {
  COLLECTIONS,
  collectionsBySource,
  SORT_SIGNALS,
  SOURCE_LABELS,
  SORT_STATUS_META,
  signalLabel,
  type CollectionRow,
} from "../mock/data";

const TABS = [
  { id: "all", label: "All", source: "all" as const },
  { id: "shopify", label: "From Shopify", source: "shopify" as const },
  { id: "qsortby", label: "From qSortBy", source: "qsortby" as const },
  { id: "smart", label: "Smart collections", source: "smart" as const },
];

export default function CollectionsView({ basePath = "/app" }: { basePath?: string }) {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [membership, setMembership] = useState<string[]>(["manual"]);
  const [signal, setSignal] = useState(SORT_SIGNALS[0].value);

  const closeModal = useCallback(() => setModalOpen(false), []);

  const activeSource = TABS[selectedTab].source;
  const rowsData = collectionsBySource(activeSource);

  const tabs = TABS.map((t) => ({
    id: t.id,
    content: t.label,
    badge: String(collectionsBySource(t.source).length),
    panelID: `panel-${t.id}`,
  }));

  // Summary stats across all collections.
  const liveCount = COLLECTIONS.filter((c) => c.sortStatus === "Live").length;
  const testingCount = COLLECTIONS.filter((c) => c.sortStatus === "Testing").length;
  const offCount = COLLECTIONS.filter((c) => c.sortStatus === "Off").length;

  const { selectedResources, allResourcesSelected, handleSelectionChange } =
    useIndexResourceState(rowsData as unknown as { [key: string]: unknown }[]);

  const renderRow = (c: CollectionRow, index: number) => {
    const meta = SORT_STATUS_META[c.sortStatus];
    return (
      <IndexTable.Row
        id={c.id}
        key={c.id}
        selected={selectedResources.includes(c.id)}
        position={index}
        onClick={() => navigate(`${basePath}/collections/${c.id}`)}
      >
        <IndexTable.Cell>
          <BlockStack gap="050">
            <Text variant="bodyMd" fontWeight="semibold" as="span">
              {c.title}
            </Text>
            <Text variant="bodySm" tone="subdued" as="span">
              {SOURCE_LABELS[c.source]} · {c.membership} · {c.products} products
            </Text>
          </BlockStack>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Badge tone={meta.tone} progress={c.sortStatus === "Live" ? "complete" : "incomplete"}>
            {meta.label}
          </Badge>
        </IndexTable.Cell>
        <IndexTable.Cell>{c.activeRule ? signalLabel(c.activeRule) : "—"}</IndexTable.Cell>
        <IndexTable.Cell>{c.schedule}</IndexTable.Cell>
        <IndexTable.Cell>
          <Text as="span" variant="bodyMd" alignment="end">
            {c.ctr}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{c.lastSorted}</IndexTable.Cell>
      </IndexTable.Row>
    );
  };

  return (
    <Page
      title="Collections"
      subtitle="Apply smart, event-driven sorting to any collection — from Shopify or created here."
      primaryAction={{ content: "Create collection", onAction: () => setModalOpen(true) }}
    >
      <BlockStack gap="400">
        {/* Summary stats */}
        <InlineGrid columns={{ xs: 2, sm: 4 }} gap="300">
          <StatTile label="Collections" value={String(COLLECTIONS.length)} />
          <StatTile label="Smart sort live" value={String(liveCount)} tone="success" />
          <StatTile label="In testing" value={String(testingCount)} tone="attention" />
          <StatTile label="Not optimized" value={String(offCount)} tone="subdued" />
        </InlineGrid>

        <Card padding="0">
          <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
            <IndexTable
              resourceName={{ singular: "collection", plural: "collections" }}
              itemCount={rowsData.length}
              selectedItemsCount={allResourcesSelected ? "All" : selectedResources.length}
              onSelectionChange={handleSelectionChange}
              headings={[
                { title: "Collection" },
                { title: "Smart sort" },
                { title: "Signal" },
                { title: "Schedule" },
                { title: "CTR (30d)", alignment: "end" },
                { title: "Last sorted" },
              ]}
              promotedBulkActions={[
                { content: "Apply smart sort", onAction: () => {} },
                { content: "Pause sort", onAction: () => {} },
              ]}
            >
              {rowsData.map((c, i) => renderRow(c, i))}
            </IndexTable>
          </Tabs>
        </Card>
      </BlockStack>

      {/* Create-in-app flow (real Shopify collection + sort in one step). */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Create collection"
        primaryAction={{ content: "Create & apply sort", onAction: closeModal }}
        secondaryActions={[{ content: "Cancel", onAction: closeModal }]}
      >
        <Modal.Section>
          <FormLayout>
            <Banner tone="info">
              This creates a real Shopify collection in your store and applies a smart sort in one
              step.
            </Banner>
            <TextField
              label="Collection title"
              value={name}
              onChange={setName}
              autoComplete="off"
              placeholder="e.g. Summer Essentials"
            />
            <ChoiceList
              title="How are products added?"
              choices={[
                { label: "Manually — I'll pick products", value: "manual" },
                {
                  label: "Automatically — by conditions (tag, type, price…)",
                  value: "automated",
                },
              ]}
              selected={membership}
              onChange={setMembership}
            />
            <Select
              label="Smart sort signal"
              options={SORT_SIGNALS.map((s) => ({ label: s.label, value: s.value }))}
              value={signal}
              onChange={(v) => setSignal(v as typeof signal)}
              helpText="You can preview and test this before it goes live."
            />
          </FormLayout>
        </Modal.Section>
      </Modal>
    </Page>
  );
}

function StatTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "success" | "attention" | "subdued";
}) {
  const valueTone =
    tone === "success" ? "success" : tone === "attention" ? "caution" : undefined;
  return (
    <Card>
      <BlockStack gap="100">
        <Text as="span" variant="bodySm" tone="subdued">
          {label}
        </Text>
        <Text as="span" variant="headingLg" tone={valueTone}>
          {value}
        </Text>
      </BlockStack>
    </Card>
  );
}
