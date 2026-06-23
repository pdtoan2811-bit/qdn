import { useState } from "react";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  Text,
  TextField,
  Select,
  ChoiceList,
  Checkbox,
  Banner,
  Box,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";
import { getRule, SORT_SIGNALS, COLLECTIONS } from "../mock/data";

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  const isNew = params.id === "new";
  const rule = isNew ? null : getRule(params.id || "");
  if (!isNew && !rule) {
    throw new Response("Not found", { status: 404 });
  }
  return json({ isNew, rule });
};

export default function RuleEditor() {
  const { isNew, rule } = useLoaderData<typeof loader>();

  const [name, setName] = useState(rule?.name ?? "");
  const [signal, setSignal] = useState(rule?.signal ?? SORT_SIGNALS[0].value);
  const [collection, setCollection] = useState(COLLECTIONS[0].id);
  const [schedule, setSchedule] = useState<string[]>([rule?.schedule ?? "Daily"]);
  const [pinNew, setPinNew] = useState(true);
  const [excludeOOS, setExcludeOOS] = useState(true);

  return (
    <Page
      backAction={{ content: "Sort Rules", url: "/app/sort-rules" }}
      title={isNew ? "Create sort rule" : rule!.name}
      primaryAction={{ content: isNew ? "Create rule" : "Save changes" }}
      secondaryActions={isNew ? [] : [{ content: "Run now" }, { content: "Delete", destructive: true }]}
    >
      <TitleBar title={isNew ? "New sort rule" : rule!.name} />
      <Layout>
        <Layout.Section>
          <BlockStack gap="400">
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">
                  Rule details
                </Text>
                <TextField
                  label="Rule name"
                  value={name}
                  onChange={setName}
                  autoComplete="off"
                  placeholder="e.g. Promote best sellers"
                />
                <Select
                  label="Apply to collection"
                  options={COLLECTIONS.map((c) => ({ label: c.title, value: c.id }))}
                  value={collection}
                  onChange={setCollection}
                />
                <Select
                  label="Sort signal"
                  options={SORT_SIGNALS.map((s) => ({ label: s.label, value: s.value }))}
                  value={signal}
                  onChange={(v) => setSignal(v as typeof signal)}
                  helpText={SORT_SIGNALS.find((s) => s.value === signal)?.help}
                />
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">
                  Automation
                </Text>
                <ChoiceList
                  title="When should we re-sort?"
                  choices={[
                    { label: "Real-time (as events arrive)", value: "Real-time" },
                    { label: "Hourly", value: "Hourly" },
                    { label: "Daily", value: "Daily" },
                    { label: "Manual only", value: "Manual" },
                  ]}
                  selected={schedule}
                  onChange={setSchedule}
                />
                <Checkbox
                  label="Pin newly added products to the top for 24 hours"
                  checked={pinNew}
                  onChange={setPinNew}
                />
                <Checkbox
                  label="Push out-of-stock products to the bottom"
                  checked={excludeOOS}
                  onChange={setExcludeOOS}
                />
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>

        <Layout.Section variant="oneThird">
          <BlockStack gap="400">
            <Banner title="Powered by Shopify events" tone="info">
              <p>
                This rule uses logged storefront events (views, clicks, orders) to rank products.
                Real-time scheduling requires the Growth plan or higher.
              </p>
            </Banner>
            <Card>
              <BlockStack gap="200">
                <Text as="h2" variant="headingMd">
                  Estimated impact
                </Text>
                <Box>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Projected CTR uplift
                  </Text>
                  <Text as="p" variant="headingLg">
                    +0.8pt
                  </Text>
                </Box>
                <Text as="p" variant="bodySm" tone="subdued">
                  Estimate based on similar collections. Placeholder figure.
                </Text>
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
