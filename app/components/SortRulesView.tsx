import { useState } from "react";
import { useNavigate } from "@remix-run/react";
import { Page, Card, IndexTable, Badge, Text, Box, EmptyState, InlineStack } from "@shopify/polaris";

import { RULES, signalLabel } from "../mock/data";
import StatusFilter from "./StatusFilter";
import { RuleStatusBadge, RULE_STATUS_OPTIONS } from "./statusBadge";

export default function SortRulesView({ basePath = "/app" }: { basePath?: string }) {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string[]>([]);

  const rules = RULES.filter((r) => statusFilter.length === 0 || statusFilter.includes(r.status));

  const rows = rules.map((rule, index) => {
    const isOff = rule.status === "Off";
    return (
      <IndexTable.Row
        id={rule.id}
        key={rule.id}
        position={index}
        onClick={() => navigate(`${basePath}/sort-rules/${rule.id}`)}
      >
        <IndexTable.Cell>
          <Text variant="bodyMd" fontWeight="semibold" as="span" tone={isOff ? "subdued" : undefined}>
            {rule.name}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{signalLabel(rule.signal)}</IndexTable.Cell>
        <IndexTable.Cell>{rule.appliesTo}</IndexTable.Cell>
        <IndexTable.Cell>
          <Badge tone={rule.schedule === "Real-time" ? "info" : undefined}>{rule.schedule}</Badge>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Text as="span" tone={isOff ? "subdued" : undefined}>
            {rule.lastRun}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <RuleStatusBadge status={rule.status} />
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
          <InlineStack gap="300" blockAlign="center">
            <StatusFilter
              label="Status"
              options={RULE_STATUS_OPTIONS}
              selected={statusFilter}
              onChange={setStatusFilter}
            />
            <Text as="span" variant="bodySm" tone="subdued">
              {rules.length} of {RULES.length} rules
            </Text>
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
