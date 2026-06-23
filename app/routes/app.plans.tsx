import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  Page,
  InlineGrid,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  Badge,
  Box,
  Icon,
  Banner,
  Divider,
} from "@shopify/polaris";
import { CheckIcon } from "@shopify/polaris-icons";
import { TitleBar } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";
import { PLANS } from "../mock/data";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return { plans: PLANS, currentPlan: "starter" };
};

export default function Plans() {
  const { plans, currentPlan } = useLoaderData<typeof loader>();

  return (
    <Page>
      <TitleBar title="Plans & Billing" />
      <BlockStack gap="500">
        <Banner tone="info">
          <p>
            All paid plans include a <strong>7-day free trial</strong>. Billing is handled securely
            through Shopify — you won't be charged until the trial ends. (Wired through Shopify
            Managed Pricing at launch.)
          </p>
        </Banner>

        <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlan;
            return (
              <Card key={plan.id} background={plan.highlighted ? "bg-surface-secondary" : undefined}>
                <BlockStack gap="400">
                  <BlockStack gap="200">
                    <InlineStack align="space-between" blockAlign="center">
                      <Text as="h2" variant="headingMd">
                        {plan.name}
                      </Text>
                      {plan.highlighted && <Badge tone="success">Most popular</Badge>}
                    </InlineStack>
                    <InlineStack gap="100" blockAlign="baseline">
                      <Text as="span" variant="heading2xl">
                        {plan.price}
                      </Text>
                      {plan.cadence && (
                        <Text as="span" variant="bodySm" tone="subdued">
                          {plan.cadence}
                        </Text>
                      )}
                    </InlineStack>
                    <Text as="p" variant="bodySm" tone="subdued">
                      {plan.tagline}
                    </Text>
                  </BlockStack>

                  <Button
                    variant={plan.highlighted ? "primary" : "secondary"}
                    fullWidth
                    disabled={isCurrent}
                    url={plan.contactSales ? "mailto:sales@example.com" : undefined}
                  >
                    {isCurrent ? "Current plan" : plan.cta}
                  </Button>

                  <Divider />

                  <BlockStack gap="200">
                    {plan.features.map((feature) => (
                      <InlineStack key={feature} gap="200" blockAlign="start" wrap={false}>
                        <Box minWidth="20px">
                          <Icon source={CheckIcon} tone="success" />
                        </Box>
                        <Text as="span" variant="bodySm">
                          {feature}
                        </Text>
                      </InlineStack>
                    ))}
                  </BlockStack>
                </BlockStack>
              </Card>
            );
          })}
        </InlineGrid>

        <Card>
          <BlockStack gap="200">
            <Text as="h2" variant="headingMd">
              Frequently asked
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              <strong>Can I change plans later?</strong> Yes — upgrade or downgrade anytime, prorated
              automatically by Shopify.
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              <strong>What happens after the trial?</strong> You'll be billed the plan price unless
              you cancel before day 7.
            </Text>
          </BlockStack>
        </Card>
      </BlockStack>
    </Page>
  );
}
