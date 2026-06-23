import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useNavigate } from "@remix-run/react";
import {
  Page,
  Card,
  IndexTable,
  Badge,
  Text,
  Box,
  EmptyState,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";
import { RULES, signalLabel } from "../mock/data";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return { rules: RULES };
};

export default function SortRules() {
  const { rules } = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  const rows = rules.map((rule, index) => (
    <IndexTable.Row
      id={rule.id}
      key={rule.id}
      position={index}
      onClick={() => navigate(`/app/sort-rules/${rule.id}`)}
    >
      <IndexTable.Cell>
        <Text variant="bodyMd" fontWeight="semibold" as="span">
          {rule.name}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>{signalLabel(rule.signal)}</IndexTable.Cell>
      <IndexTable.Cell>{rule.appliesTo}</IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={rule.schedule === "Real-time" ? "info" : undefined}>{rule.schedule}</Badge>
      </IndexTable.Cell>
      <IndexTable.Cell>{rule.lastRun}</IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={rule.status === "Active" ? "success" : "warning"}>{rule.status}</Badge>
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <Page>
      <TitleBar title="Sort Rules">
        <button variant="primary" onClick={() => navigate("/app/sort-rules/new")}>
          Create sort rule
        </button>
      </TitleBar>
      <Card padding="0">
        {rules.length === 0 ? (
          <Box padding="800">
            <EmptyState
              heading="Automate how your collections sort"
              action={{ content: "Create sort rule", onAction: () => navigate("/app/sort-rules/new") }}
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
