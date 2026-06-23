import { useState } from "react";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  Text,
  Select,
  Checkbox,
  TextField,
  Badge,
  InlineStack,
  Button,
  Divider,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return { plan: "Starter" };
};

const LOCALES = [
  { label: "English (US)", value: "en" },
  { label: "Français", value: "fr" },
  { label: "Deutsch", value: "de" },
  { label: "Español", value: "es" },
  { label: "日本語", value: "ja" },
];

export default function Settings() {
  const { plan } = useLoaderData<typeof loader>();
  const [locale, setLocale] = useState("en");
  const [timezone, setTimezone] = useState("UTC");
  const [tracking, setTracking] = useState(true);
  const [autopilot, setAutopilot] = useState(false);
  const [digest, setDigest] = useState(true);
  const [pinnedDuration, setPinnedDuration] = useState("24");

  return (
    <Page>
      <TitleBar title="Settings" />
      <Layout>
        <Layout.AnnotatedSection
          title="General"
          description="Store-wide defaults for how the app behaves."
        >
          <Card>
            <BlockStack gap="400">
              <Select
                label="Timezone"
                options={["UTC", "America/New_York", "Europe/London", "Asia/Tokyo"]}
                value={timezone}
                onChange={setTimezone}
                helpText="Scheduled sorts run relative to this timezone."
              />
              <TextField
                label="Default pin duration (hours)"
                type="number"
                value={pinnedDuration}
                onChange={setPinnedDuration}
                autoComplete="off"
              />
            </BlockStack>
          </Card>
        </Layout.AnnotatedSection>

        <Layout.AnnotatedSection
          title="Language"
          description="Display language for the app interface. (Localization is mocked in this skeleton.)"
        >
          <Card>
            <BlockStack gap="300">
              <Select label="Display language" options={LOCALES} value={locale} onChange={setLocale} />
              <InlineStack gap="200" blockAlign="center">
                <Badge tone="attention">Preview</Badge>
                <Text as="span" variant="bodySm" tone="subdued">
                  Translations are placeholders — wire up i18n before launch for Built for Shopify.
                </Text>
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.AnnotatedSection>

        <Layout.AnnotatedSection
          title="Event tracking"
          description="Control how storefront events feed the sort engine."
        >
          <Card>
            <BlockStack gap="300">
              <Checkbox
                label="Enable Shopify event logging (web pixel)"
                helpText="Captures product views, clicks, add-to-cart and orders to compute CTR and best sellers."
                checked={tracking}
                onChange={setTracking}
              />
              <Checkbox
                label="Autopilot — let the app suggest the best signal per collection"
                helpText="We recommend a sort signal based on each collection's event history."
                checked={autopilot}
                onChange={setAutopilot}
              />
            </BlockStack>
          </Card>
        </Layout.AnnotatedSection>

        <Layout.AnnotatedSection
          title="Notifications"
          description="Stay informed about automated sorting activity."
        >
          <Card>
            <BlockStack gap="300">
              <Checkbox
                label="Weekly performance digest email"
                checked={digest}
                onChange={setDigest}
              />
            </BlockStack>
          </Card>
        </Layout.AnnotatedSection>

        <Layout.AnnotatedSection
          title="Plan"
          description="Manage your subscription and billing."
        >
          <Card>
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="050">
                  <Text as="span" variant="bodyMd" fontWeight="semibold">
                    Current plan
                  </Text>
                  <Text as="span" variant="bodySm" tone="subdued">
                    {plan} · 7-day free trial available on paid plans
                  </Text>
                </BlockStack>
                <Badge>{plan}</Badge>
              </InlineStack>
              <Divider />
              <InlineStack>
                <Button url="/app/plans">Manage plan</Button>
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.AnnotatedSection>
      </Layout>
    </Page>
  );
}
