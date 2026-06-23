import { useState } from "react";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useNavigate } from "@remix-run/react";
import {
  Page,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  ProgressBar,
  Icon,
  Box,
  Select,
  Checkbox,
  Badge,
} from "@shopify/polaris";
import { CheckCircleIcon } from "@shopify/polaris-icons";
import { TitleBar } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";
import { ONBOARDING_STEPS, SORT_SIGNALS, COLLECTIONS } from "../mock/data";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return { steps: ONBOARDING_STEPS };
};

export default function Onboarding() {
  const { steps } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const [current, setCurrent] = useState(2); // first two steps pre-completed in mock
  const total = steps.length;
  const progress = Math.round((current / total) * 100);

  const next = () => {
    if (current >= total - 1) {
      navigate("/app");
    } else {
      setCurrent((c) => c + 1);
    }
  };

  return (
    <Page narrowWidth>
      <TitleBar title="Set up your app" />
      <BlockStack gap="500">
        <Box>
          <InlineStack align="space-between" blockAlign="center">
            <Text as="span" variant="bodySm" tone="subdued">
              Step {current + 1} of {total}
            </Text>
            <Badge tone="attention">{`${progress}% complete`}</Badge>
          </InlineStack>
          <Box paddingBlockStart="200">
            <ProgressBar progress={progress} tone="primary" size="small" />
          </Box>
        </Box>

        <Card>
          <BlockStack gap="400">
            <BlockStack gap="100">
              <Text as="h2" variant="headingLg">
                {steps[current].title}
              </Text>
              <Text as="p" tone="subdued">
                {steps[current].description}
              </Text>
            </BlockStack>

            {/* Step-specific placeholder controls */}
            {current === 2 && (
              <BlockStack gap="300">
                <Select
                  label="Collection"
                  options={COLLECTIONS.map((c) => ({ label: c.title, value: c.id }))}
                  value={COLLECTIONS[0].id}
                  onChange={() => {}}
                />
                <Select
                  label="Sort signal"
                  options={SORT_SIGNALS.map((s) => ({ label: s.label, value: s.value }))}
                  value={SORT_SIGNALS[0].value}
                  onChange={() => {}}
                />
              </BlockStack>
            )}
            {current === 3 && (
              <BlockStack gap="200">
                <Checkbox label="Real-time (recommended)" checked onChange={() => {}} />
                <Checkbox label="Hourly" checked={false} onChange={() => {}} />
                <Checkbox label="Daily" checked={false} onChange={() => {}} />
              </BlockStack>
            )}
            {current === 4 && (
              <Box>
                <Button url="/app/plans" variant="primary">
                  View plans & start free trial
                </Button>
              </Box>
            )}

            <InlineStack align="space-between">
              <Button
                disabled={current === 0}
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
              >
                Back
              </Button>
              <Button variant="primary" onClick={next}>
                {current >= total - 1 ? "Finish" : "Continue"}
              </Button>
            </InlineStack>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="300">
            <Text as="h3" variant="headingMd">
              Checklist
            </Text>
            {steps.map((step, i) => (
              <InlineStack key={step.id} gap="300" blockAlign="center">
                <Icon
                  source={CheckCircleIcon}
                  tone={i < current ? "success" : "subdued"}
                />
                <Text
                  as="span"
                  variant="bodyMd"
                  tone={i < current ? undefined : "subdued"}
                >
                  {step.title}
                </Text>
              </InlineStack>
            ))}
          </BlockStack>
        </Card>
      </BlockStack>
    </Page>
  );
}
