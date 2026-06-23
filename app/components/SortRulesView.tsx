import { useState } from "react";
import { useNavigate } from "@remix-run/react";
import { Page, Card, IndexTable, Badge, Text, Box, EmptyState, InlineStack } from "@shopify/polaris";

import { RULES, signalLabel, type RuleStatus } from "../mock/data";
import StatusFilter, { STATUS_COLORS } from "./StatusFilter";

const statusTone = (s: RuleStatus): "success" | "warning" | "info" | undefined =>
  s === "Active" ? "success" : s === "Paused" ? "warning" : "info";

const STATUS_OPTIONS = [
  { label: "Active", value: "Active", color: STATUS_COLORS.Active },
  { label: "Draft", value: "Draft", color: STATUS_COLORS.Draft },
  { label: "Paused", value: "Paused", color: STATUS_COLORS.Paused },
];

export default function SortRulesView({ basePath = "/app" }: { basePath?: string }) {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string[]>([]);

  const rules = RULES.filter((r) => statusFilter.length === 0 || statusFilter.includes(r.status));

  const rows = rules.map((rule, index) => {
    const isDraft = rule.status === "Draft";
    return (
      <IndexTable.Row
        id={rule.id}
        key={rule.id}
        position={index}
        onClick={() => navigate(`${basePath}/sort-rules/${rule.id}`)}
      >
        <IndexTable.Cell>
          <Text variant="bodyMd" fontWeight="semibold" as="span" tone={isDraft ? "subdued" : undefined}>
            {rule.name}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{signalLabel(rule.signal)}</IndexTable.Cell>
        <IndexTable.Cell>{rule.appliesTo}</IndexTable.Cell>
        <IndexTable.Cell>
          <Badge tone={rule.schedule === "Real-time" ? "info" : undefined}>{rule.schedule}</Badge>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Text as="span" tone={isDraft ? "subdued" : undefined}>
            {rule.lastRun}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Badge tone={statusTone(rule.status)} progress={isDraft ? "incomplete" : undefined}>
            {rule.status}
          </Badge>
        </IndexTable.Cell>
      </IndexTable.Row>
    );
  });

  return (
    <Page
      title="Sort Rules"
      primaryAction={{ content: "Create sort rule", onAction: () => navigate(`${basePath}/sort-rules/new`) }}
    >
      <Card padding="0">
        <Box padding="300" borderBlockEndWidth="025" borderColor="border">
          <InlineStack align="space-between" blockAlign="center">
            <Text as="span" variant="bodySm" tone="subdued">
              {rules.length} of {RULES.length} rules
            </Text>
            <StatusFilter
              label="Status"
              options={STATUS_OPTIONS}
              selected={statusFilter}
              onChange={setStatusFilter}
            />
          </InlineStack>
        </Box>
        {rules.length === 0 ? (
          <Box padding="800">
            <EmptyState
              heading="No rules match this filter"
              action={{ content: "Clear filter", onAction: () => setStatusFilter([]) }}
              image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
            >
              <p>Pick a signal like best sellers or CTR and let it re-order collections on a schedule.</p>
            </EmptyState>
          </Box>
        ) : (
          <IndexTable
            resourceName={{ singular: "rule", plural: "rules" }}
            itemCount={rules.length}
            selectable={false}
            headings={[
              { title: "Rule" },
              { title: "Signal" },
              { title: "Applies to" },
              { title: "Schedule" },
              { title: "Last run" },
              { title: "Status" },
            ]}
          >
            {rows}
          </IndexTable>
        )}
      </Card>
    </Page>
  );
}
