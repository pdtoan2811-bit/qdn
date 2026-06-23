import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Text,
  Card,
  Button,
  BlockStack,
  InlineGrid,
  InlineStack,
  Badge,
  Box,
  Banner,
  ProgressBar,
  Icon,
  ResourceList,
  ResourceItem,
} from "@shopify/polaris";
import { CheckCircleIcon, CircleUpIcon } from "@shopify/polaris-icons";
import { TitleBar } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";
import { METRICS, ONBOARDING_STEPS, RULES, signalLabel } from "../mock/data";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return { metrics: METRICS, steps: ONBOARDING_STEPS, rules: RULES.slice(0, 4) };
};

export default function Dashboard() {
  const { metrics, steps, rules } = useLoaderData<typeof loader>();
  const completed = steps.filter((s) => s.done).length;
  const progress = Math.round((completed / steps.length) * 100);

  return (
    <Page>
      <TitleBar title="Dashboard" />
      <BlockStack gap="500">
        <Banner
          title="You're 60% set up"
          tone="info"
          action={{ content: "Resume setup", url: "/app/onboarding" }}
        >
          <p>Finish onboarding to unlock real-time, automated collection sorting.</p>
        </Banner>

        {/* KPI tiles */}
        <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400">
          {metrics.map((m) => (
            <Card key={m.label}>
              <BlockStack gap="200">
                <Text as="span" variant="bodySm" tone="subdued">
                  {m.label}
                </Text>
                <Text as="p" variant="headingXl">
                  {m.value}
                </Text>
                <InlineStack gap="100" blockAlign="center">
                  <Icon source={CircleUpIcon} tone="success" />
                  <Text as="span" variant="bodySm" tone="success">
                    {m.delta}
                  </Text>
                </InlineStack>
              </BlockStack>
            </Card>
          ))}
        </InlineGrid>

        <Layout>
          {/* Onboarding checklist */}
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <InlineStack align="space-between" blockAlign="center">
                  <Text as="h2" variant="headingMd">
                    Getting started
                  </Text>
                  <Badge tone="attention">{`${completed} of ${steps.length} complete`}</Badge>
                </InlineStack>
                <ProgressBar progress={progress} tone="primary" size="small" />
                <BlockStack gap="300">
                  {steps.map((step) => (
                    <InlineStack key={step.id} gap="300" blockAlign="start" wrap={false}>
                      <Box minWidth="20px">
                        <Icon
                          source={step.done ? CheckCircleIcon : CircleUpIcon}
                          tone={step.done ? "success" : "subdued"}
                        />
                      </Box>
                      <BlockStack gap="050">
                        <Text as="span" variant="bodyMd" fontWeight="semibold">
                          {step.title}
                        </Text>
                        <Text as="span" variant="bodySm" tone="subdued">
                          {step.description}
                        </Text>
                      </BlockStack>
                    </InlineStack>
                  ))}
                </BlockStack>
                <InlineStack gap="200">
                  <Button variant="primary" url="/app/onboarding">
                    Continue setup
                  </Button>
                  <Button url="/app/sort-rules">Create a sort rule</Button>
                </InlineStack>
              </BlockStack>
            </Card>
          </Layout.Section>

          {/* Quick actions + recent activity */}
          <Layout.Section variant="oneThird">
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="300">
                  <Text as="h2" variant="headingMd">
                    Quick actions
                  </Text>
                  <Button fullWidth url="/app/collections">
                    Manage collections
                  </Button>
                  <Button fullWidth url="/app/sort-rules">
                    New sort rule
                  </Button>
                  <Button fullWidth url="/app/insights">
                    View insights
                  </Button>
                </BlockStack>
              </Card>
              <Card padding="0">
                <Box padding="400" paddingBlockEnd="200">
                  <Text as="h2" variant="headingMd">
                    Active rules
                  </Text>
                </Box>
                <ResourceList
                  resourceName={{ singular: "rule", plural: "rules" }}
                  items={rules}
                  renderItem={(rule) => (
                    <ResourceItem
                      id={rule.id}
                      url={`/app/sort-rules/${rule.id}`}
                      accessibilityLabel={`View ${rule.name}`}
                    >
                      <InlineStack align="space-between" blockAlign="center">
                        <BlockStack gap="050">
                          <Text as="span" variant="bodyMd" fontWeight="semibold">
                            {rule.name}
                          </Text>
                          <Text as="span" variant="bodySm" tone="subdued">
                            {signalLabel(rule.signal)} · {rule.schedule}
                          </Text>
                        </BlockStack>
                        <Badge tone={rule.status === "Active" ? "success" : undefined}>
                          {rule.status}
                        </Badge>
                      </InlineStack>
                    </ResourceItem>
                  )}
                />
              </Card>
            </BlockStack>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
