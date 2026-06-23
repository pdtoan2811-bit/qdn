import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Badge,
  Button,
  Select,
  Divider,
  ResourceList,
  ResourceItem,
  Thumbnail,
  Box,
} from "@shopify/polaris";
import { ImageIcon } from "@shopify/polaris-icons";
import { TitleBar } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";
import { getCollection, SORT_SIGNALS, signalLabel } from "../mock/data";

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  const collection = getCollection(params.id || "");
  if (!collection) {
    throw new Response("Not found", { status: 404 });
  }
  // Mocked product preview ordered by the active sort signal.
  const products = [
    { id: "p-1", title: "Aurora Hoodie", meta: "1,204 sold · 5.2% CTR" },
    { id: "p-2", title: "Drift Sneakers", meta: "986 sold · 4.8% CTR" },
    { id: "p-3", title: "Coastal Tee", meta: "812 sold · 4.1% CTR" },
    { id: "p-4", title: "Pinnacle Cap", meta: "640 sold · 3.7% CTR" },
    { id: "p-5", title: "Summit Jacket", meta: "521 sold · 3.3% CTR" },
  ];
  return json({ collection, products });
};

export default function CollectionDetail() {
  const { collection, products } = useLoaderData<typeof loader>();

  return (
    <Page
      backAction={{ content: "Collections", url: "/app/collections" }}
      title={collection.title}
      titleMetadata={
        <Badge tone={collection.status === "Active" ? "success" : "warning"}>
          {collection.status}
        </Badge>
      }
      subtitle={`${collection.type} collection · ${collection.products} products`}
      primaryAction={{ content: "Sort now" }}
      secondaryActions={[{ content: "Edit in Shopify", url: "shopify:admin/collections" }]}
    >
      <TitleBar title={collection.title} />
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                Product order preview
              </Text>
              <Text as="p" tone="subdued" variant="bodySm">
                Showing the order products would appear in using the active sort signal:{" "}
                {collection.activeRule ? signalLabel(collection.activeRule) : "none"}.
              </Text>
              <Divider />
              <ResourceList
                resourceName={{ singular: "product", plural: "products" }}
                items={products}
                renderItem={(product, _id, index) => (
                  <ResourceItem
                    id={product.id}
                    media={<Thumbnail source={ImageIcon} alt="" size="small" />}
                    accessibilityLabel={product.title}
                    onClick={() => {}}
                  >
                    <InlineStack align="space-between" blockAlign="center">
                      <InlineStack gap="300" blockAlign="center">
                        <Text as="span" variant="headingSm" tone="subdued">
                          {index + 1}
                        </Text>
                        <BlockStack gap="050">
                          <Text as="span" variant="bodyMd" fontWeight="semibold">
                            {product.title}
                          </Text>
                          <Text as="span" variant="bodySm" tone="subdued">
                            {product.meta}
                          </Text>
                        </BlockStack>
                      </InlineStack>
                      <Button variant="plain">Pin</Button>
                    </InlineStack>
                  </ResourceItem>
                )}
              />
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section variant="oneThird">
          <BlockStack gap="400">
            <Card>
              <BlockStack gap="300">
                <Text as="h2" variant="headingMd">
                  Sort configuration
                </Text>
                <Select
                  label="Active signal"
                  options={SORT_SIGNALS.map((s) => ({ label: s.label, value: s.value }))}
                  value={collection.activeRule ?? "MANUAL"}
                  onChange={() => {}}
                />
                <Select
                  label="Schedule"
                  options={["Real-time", "Hourly", "Daily", "Manual"]}
                  value="Daily"
                  onChange={() => {}}
                />
                <Button>Save configuration</Button>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="200">
                <Text as="h2" variant="headingMd">
                  Last activity
                </Text>
                <Box>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Last sorted {collection.lastSorted}
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Next run in 4 hours
                  </Text>
                </Box>
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
