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
  InlineStack,
  InlineGrid,
  Box,
  Thumbnail,
  Button,
  Popover,
  ActionList,
  Modal,
  TextField,
  FormLayout,
  Select,
  ChoiceList,
  Banner,
  useIndexResourceState,
} from "@shopify/polaris";
import { ImageIcon, MenuHorizontalIcon } from "@shopify/polaris-icons";

import StatusFilter from "./StatusFilter";
import { CollectionStatusBadge, COLLECTION_STATUS_OPTIONS } from "./statusBadge";
import {
  COLLECTIONS,
  SORT_SIGNALS,
  SOURCE_LABELS,
  signalLabel,
  type CollectionRow,
  type SortStatus,
} from "../mock/data";

const TABS: { id: string; label: string; filter: (c: CollectionRow) => boolean }[] = [
  { id: "all", label: "All", filter: () => true },
  { id: "shopify", label: "From Shopify", filter: (c) => c.source === "shopify" },
  { id: "qsortby", label: "From qSortBy", filter: (c) => c.source === "qsortby" },
  { id: "smart", label: "Smart collections", filter: (c) => c.source === "smart" },
];

const STATUS_ORDER: Record<SortStatus, number> = { Live: 0, Paused: 1, Draft: 2, Archived: 3 };
const count = (s: SortStatus) => COLLECTIONS.filter((c) => c.sortStatus === s).length;

export default function CollectionsView({ basePath = "/app" }: { basePath?: string }) {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  // Default sort by status: Live → Paused → Draft → Archived (see STATUS_ORDER).
  const [sortIndex, setSortIndex] = useState(1);
  const [sortDir, setSortDir] = useState<"ascending" | "descending">("ascending");
  const [menuId, setMenuId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [membership, setMembership] = useState<string[]>(["manual"]);
  const [signal, setSignal] = useState(SORT_SIGNALS[0].value);
  const closeModal = useCallback(() => setModalOpen(false), []);

  const matchesStatus = (c: CollectionRow) =>
    statusFilter.length === 0 || statusFilter.includes(c.sortStatus);

  const sortVal = (c: CollectionRow): string | number =>
    sortIndex === 0 ? c.title.toLowerCase() : sortIndex === 1 ? STATUS_ORDER[c.sortStatus] : parseFloat(c.ctr);

  const rowsData = COLLECTIONS.filter(TABS[selectedTab].filter)
    .filter(matchesStatus)
    .sort((a, b) => {
      const av = sortVal(a);
      const bv = sortVal(b);
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === "ascending" ? cmp : -cmp;
    });

  const tabs = TABS.map((t) => ({
    id: t.id,
    content: t.label,
    badge: String(COLLECTIONS.filter(t.filter).filter(matchesStatus).length),
    panelID: `panel-${t.id}`,
  }));

  const { selectedResources, allResourcesSelected, handleSelectionChange } =
    useIndexResourceState(rowsData as unknown as { [key: string]: unknown }[]);

  const renderRow = (c: CollectionRow, index: number) => {
    const needsAttention = c.sortStatus === "Draft";
    const isLive = c.sortStatus === "Live";
    return (
      <IndexTable.Row
        id={c.id}
        key={c.id}
        selected={selectedResources.includes(c.id)}
        position={index}
        onClick={() => navigate(`${basePath}/collections/${c.id}`)}
      >
        <IndexTable.Cell>
          <InlineStack gap="300" blockAlign="center" wrap={false}>
            <Thumbnail source={ImageIcon} size="small" alt="" />
            <BlockStack gap="050">
              <InlineStack gap="150" blockAlign="center" wrap={false}>
                <Text variant="bodyMd" fontWeight="semibold" as="span">
                  {c.title}
                </Text>
                {needsAttention && (
                  <Badge tone="attention" size="small">
                    Needs setup
                  </Badge>
                )}
              </InlineStack>
              <Text variant="bodySm" tone="subdued" as="span">
                {SOURCE_LABELS[c.source]} · {c.membership} · {c.products} products
              </Text>
            </BlockStack>
          </InlineStack>
        </IndexTable.Cell>

        {/* Merged Sort column: status + signal */}
        <IndexTable.Cell>
          <BlockStack gap="100" inlineAlign="start">
            <CollectionStatusBadge status={c.sortStatus} />
            <Text as="span" variant="bodySm" tone="subdued">
              {c.activeRule ? signalLabel(c.activeRule) : "No signal"}
            </Text>
          </BlockStack>
        </IndexTable.Cell>

        <IndexTable.Cell>{c.schedule}</IndexTable.Cell>
        <IndexTable.Cell>
          <Text as="span" variant="bodyMd" alignment="end" numeric>
            {c.ctr}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{c.lastSorted}</IndexTable.Cell>

        {/* Row overflow actions */}
        <IndexTable.Cell>
          <div onClick={(e) => e.stopPropagation()}>
            <InlineStack align="end">
              <Popover
                active={menuId === c.id}
                onClose={() => setMenuId(null)}
                activator={
                  <Button
                    icon={MenuHorizontalIcon}
                    variant="tertiary"
                    accessibilityLabel={`Actions for ${c.title}`}
                    onClick={() => setMenuId(menuId === c.id ? null : c.id)}
                  />
                }
              >
                <ActionList
                  actionRole="menuitem"
                  items={[
                    isLive
                      ? { content: "Pause sort", onAction: () => setMenuId(null) }
                      : { content: "Resume sort", onAction: () => setMenuId(null) },
                    { content: "Run now", onAction: () => setMenuId(null) },
                    {
                      content: "Edit",
                      onAction: () => {
                        setMenuId(null);
                        navigate(`${basePath}/collections/${c.id}`);
                      },
                    },
                  ]}
                />
              </Popover>
            </InlineStack>
          </div>
        </IndexTable.Cell>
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
          <StatTile label="Live" value={String(count("Live"))} tone="success" />
          <StatTile label="Needs setup" value={String(count("Draft"))} tone="attention" />
          <StatTile label="Paused" value={String(count("Paused"))} tone="subdued" />
        </InlineGrid>

        <Card padding="0">
          <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
            <Box padding="300" borderBlockEndWidth="025" borderColor="border">
              <InlineStack gap="300" blockAlign="center">
                <StatusFilter
                  label="Status"
                  options={COLLECTION_STATUS_OPTIONS}
                  selected={statusFilter}
                  onChange={setStatusFilter}
                />
                <Text as="span" variant="bodySm" tone="subdued">
                  {rowsData.length} {rowsData.length === 1 ? "collection" : "collections"}
                </Text>
              </InlineStack>
            </Box>
            <IndexTable
              resourceName={{ singular: "collection", plural: "collections" }}
              itemCount={rowsData.length}
              selectedItemsCount={allResourcesSelected ? "All" : selectedResources.length}
              onSelectionChange={handleSelectionChange}
              sortable={[true, true, false, true, false, false]}
              sortColumnIndex={sortIndex}
              sortDirection={sortDir}
              onSort={(index, direction) => {
                setSortIndex(index);
                setSortDir(direction);
              }}
              headings={[
                { title: "Collection" },
                { title: "Sort Rule" },
                { title: "Schedule" },
                { title: "CTR (30d)", alignment: "end" },
                { title: "Last sorted" },
                { title: "Actions", hidden: true, alignment: "end" },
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
                { label: "Automatically — by conditions (tag, type, price…)", value: "automated" },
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
  const valueTone = tone === "success" ? "success" : tone === "attention" ? "caution" : undefined;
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
