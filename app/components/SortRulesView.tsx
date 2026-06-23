import { useState } from "react";
import { useNavigate } from "@remix-run/react";
import { Page, Card, Tabs, IndexTable, Badge, Text, Box, EmptyState, Icon } from "@shopify/polaris";
import { EditIcon } from "@shopify/polaris-icons";

import { RULES, signalLabel, type RuleStatus } from "../mock/data";

const statusTone = (s: RuleStatus): "success" | "warning" | "info" | undefined =>
  s === "Active" ? "success" : s === "Paused" ? "warning" : "info";

const TABS: { id: string; label: string; filter: (s: RuleStatus) => boolean }[] = [
  { id: "all", label: "All", filter: () => true },
  { id: "active", label: "Active", filter: (s) => s === "Active" },
  { id: "draft", label: "Draft", filter: (s) => s === "Draft" },
  { id: "paused", label: "Paused", filter: (s) => s === "Paused" },
];

export default function SortRulesView({ basePath = "/app" }: { basePath?: string }) {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState(0);

  const rules = RULES.filter((r) => TABS[selectedTab].filter(r.status));

  const tabs = TABS.map((t) => ({
    id: t.id,
    content: t.label,
    badge: String(RULES.filter((r) => t.filter(r.status)).length),
    panelID: `panel-${t.id}`,
  }));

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
          {/* Draft rules get a clear visual cue: an edit icon + tinted name. */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {isDraft && (
              <span style={{ display: "inline-flex", width: 16, height: 16, flex: "0 0 auto" }}>
                <Icon source={EditIcon} tone="subdued" />
              </span>
            )}
            <Text variant="bodyMd" fontWeight="semibold" as="span" tone={isDraft ? "subdued" : undefined}>
              {rule.name}
            </Text>
          </div>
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
        <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
          {rules.length === 0 ? (
            <Box padding="800">
              <EmptyState
                heading={selectedTab === 2 ? "No draft rules" : "Automate how your collections sort"}
                action={{ content: "Create sort rule", onAction: () => navigate(`${basePath}/sort-rules/new`) }}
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
        </Tabs>
      </Card>
    </Page>
  );
}
