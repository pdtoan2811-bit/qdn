import { useMemo, useState, useCallback } from "react";
import {
  Card,
  IndexTable,
  IndexFilters,
  useSetIndexFiltersMode,
  ChoiceList,
  Badge,
  Text,
  BlockStack,
  InlineStack,
  Select,
  Box,
  Modal,
  Icon,
  type IndexFiltersProps,
} from "@shopify/polaris";
import { PersonIcon, ProductIcon } from "@shopify/polaris-icons";

import { VISITORS, VISITOR_TOTAL, VISITOR_TIMELINE, type Visitor } from "../mock/data";

export default function CustomerEventsTab() {
  const { mode, setMode } = useSetIndexFiltersMode();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<string[]>([]);
  const [sortSelected, setSortSelected] = useState<string[]>(["events desc"]);
  const [range, setRange] = useState("week");
  const [openVisitor, setOpenVisitor] = useState<Visitor | null>(null);

  const sortOptions: IndexFiltersProps["sortOptions"] = [
    { label: "Events", value: "events asc", directionLabel: "Fewest" },
    { label: "Events", value: "events desc", directionLabel: "Most" },
    { label: "Last seen", value: "lastSeen desc", directionLabel: "Most recent" },
  ];

  const filtered = useMemo(() => {
    let rows = VISITORS;
    if (kind.length) rows = rows.filter((v) => kind.includes(v.kind));
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(
        (v) =>
          v.id.toLowerCase().includes(q) ||
          v.ip.includes(q) ||
          v.topAction.toLowerCase().includes(q),
      );
    }
    const [field, dir] = (sortSelected[0] ?? "events desc").split(" ");
    rows = [...rows].sort((a, b) => {
      const av = field === "events" ? a.events : a.lastSeen;
      const bv = field === "events" ? b.events : b.lastSeen;
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return dir === "asc" ? cmp : -cmp;
    });
    return rows;
  }, [kind, query, sortSelected]);

  const filters = [
    {
      key: "kind",
      label: "Visitor type",
      filter: (
        <ChoiceList
          title="Visitor type"
          titleHidden
          allowMultiple
          choices={[
            { label: "Customer", value: "Customer" },
            { label: "Guest", value: "Guest" },
          ]}
          selected={kind}
          onChange={setKind}
        />
      ),
      shortcut: true,
    },
  ];

  const appliedFilters = kind.length
    ? [{ key: "kind", label: `Type: ${kind.join(", ")}`, onRemove: () => setKind([]) }]
    : [];

  const clearAll = useCallback(() => {
    setKind([]);
    setQuery("");
  }, []);

  const rowMarkup = filtered.map((v, index) => (
    <IndexTable.Row id={v.id} key={v.id} position={index} onClick={() => setOpenVisitor(v)}>
      <IndexTable.Cell>
        <Text as="span" variant="bodyMd" fontWeight="medium">
          <code>{v.id}</code>
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={v.kind === "Customer" ? "info" : undefined}>{v.kind}</Badge>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Text as="span" variant="bodyMd" numeric alignment="end">
          {v.events.toLocaleString()}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>{v.topAction}</IndexTable.Cell>
      <IndexTable.Cell>{v.device}</IndexTable.Cell>
      <IndexTable.Cell>
        <Text as="span" variant="bodyMd" tone="subdued">
          <code>{v.ip}</code>
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Text as="span" tone="subdued">
          {v.lastSeen}
        </Text>
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <BlockStack gap="300">
      <InlineStack align="space-between" blockAlign="center">
        <Text as="p" variant="bodyMd" tone="subdued">
          Visitors active on your store, grouped by activity. Click a row to see that visitor's full
          event timeline.
        </Text>
        <Box minWidth="170px">
          <Select
            label="Last seen"
            labelInline
            options={[
              { label: "Last 24 hours", value: "day" },
              { label: "Last week", value: "week" },
              { label: "Last 30 days", value: "month" },
            ]}
            value={range}
            onChange={setRange}
          />
        </Box>
      </InlineStack>

      <Card padding="0">
        <IndexFilters
          queryValue={query}
          queryPlaceholder="Search visitors, IP or action"
          onQueryChange={setQuery}
          onQueryClear={() => setQuery("")}
          tabs={[]}
          selected={0}
          onSelect={() => {}}
          filters={filters}
          appliedFilters={appliedFilters}
          onClearAll={clearAll}
          sortOptions={sortOptions}
          sortSelected={sortSelected}
          onSort={setSortSelected}
          mode={mode}
          setMode={setMode}
          cancelAction={{ onAction: clearAll, disabled: false, loading: false }}
          canCreateNewView={false}
        />
        <IndexTable
          resourceName={{ singular: "visitor", plural: "visitors" }}
          itemCount={filtered.length}
          selectable={false}
          headings={[
            { title: "Visitor" },
            { title: "Type" },
            { title: "Events", alignment: "end" },
            { title: "Top action" },
            { title: "Device" },
            { title: "IP" },
            { title: "Last seen" },
          ]}
          pagination={{
            hasNext: true,
            hasPrevious: false,
            label: `Page 1 of 2000 · ${VISITOR_TOTAL.toLocaleString()} visitors`,
          }}
        >
          {rowMarkup}
        </IndexTable>
      </Card>

      <Modal
        open={openVisitor !== null}
        onClose={() => setOpenVisitor(null)}
        title="Visitor event timeline"
        secondaryActions={[{ content: "Close", onAction: () => setOpenVisitor(null) }]}
      >
        {openVisitor && (
          <>
            <Modal.Section>
              <InlineStack gap="300" blockAlign="center">
                <Icon source={PersonIcon} tone="subdued" />
                <BlockStack gap="050">
                  <Text as="span" variant="bodyMd" fontWeight="semibold">
                    <code>{openVisitor.id}</code>
                  </Text>
                  <Text as="span" variant="bodySm" tone="subdued">
                    {openVisitor.kind} · {openVisitor.device} · {openVisitor.ip} ·{" "}
                    {openVisitor.events.toLocaleString()} events
                  </Text>
                </BlockStack>
              </InlineStack>
            </Modal.Section>
            <Modal.Section>
              <BlockStack gap="300">
                {VISITOR_TIMELINE.map((e, i) => (
                  <InlineStack key={i} gap="300" blockAlign="start" wrap={false}>
                    <Box minWidth="64px">
                      <Text as="span" variant="bodySm" tone="subdued" numeric>
                        {e.time}
                      </Text>
                    </Box>
                    <Box>
                      <Icon source={ProductIcon} tone={e.signal ? "success" : "subdued"} />
                    </Box>
                    <BlockStack gap="025">
                      <InlineStack gap="150" blockAlign="center">
                        <Text as="span" variant="bodyMd" fontWeight="medium">
                          {e.action}
                        </Text>
                        {e.signal && (
                          <Badge tone="success" size="small">
                            Sort signal
                          </Badge>
                        )}
                      </InlineStack>
                      <Text as="span" variant="bodySm" tone="subdued">
                        {e.detail}
                      </Text>
                    </BlockStack>
                  </InlineStack>
                ))}
              </BlockStack>
            </Modal.Section>
          </>
        )}
      </Modal>
    </BlockStack>
  );
}
