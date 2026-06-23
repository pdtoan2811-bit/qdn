import { useState, useCallback } from "react";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useNavigate } from "@remix-run/react";
import {
  Page,
  Card,
  IndexTable,
  Badge,
  Text,
  useIndexResourceState,
  Modal,
  TextField,
  FormLayout,
  Select,
  EmptyState,
  Box,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";
import { COLLECTIONS, SORT_SIGNALS, signalLabel } from "../mock/data";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return { collections: COLLECTIONS };
};

export default function Collections() {
  const { collections } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("Smart");
  const [signal, setSignal] = useState(SORT_SIGNALS[0].value);

  const resourceName = { singular: "collection", plural: "collections" };
  const { selectedResources, allResourcesSelected, handleSelectionChange } =
    useIndexResourceState(collections as unknown as { [key: string]: unknown }[]);

  const closeModal = useCallback(() => setModalOpen(false), []);

  const statusTone = (status: string) =>
    status === "Active" ? "success" : status === "Paused" ? "warning" : undefined;

  const rows = collections.map((c, index) => (
    <IndexTable.Row
      id={c.id}
      key={c.id}
      selected={selectedResources.includes(c.id)}
      position={index}
      onClick={() => navigate(`/app/collections/${c.id}`)}
    >
      <IndexTable.Cell>
        <Text variant="bodyMd" fontWeight="semibold" as="span">
          {c.title}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>{c.type}</IndexTable.Cell>
      <IndexTable.Cell>{c.products}</IndexTable.Cell>
      <IndexTable.Cell>{c.activeRule ? signalLabel(c.activeRule) : "—"}</IndexTable.Cell>
      <IndexTable.Cell>{c.lastSorted}</IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={statusTone(c.status)}>{c.status}</Badge>
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <Page>
      <TitleBar title="Collections">
        <button variant="primary" onClick={() => setModalOpen(true)}>
          Create collection
        </button>
      </TitleBar>

      <Card padding="0">
        {collections.length === 0 ? (
          <Box padding="800">
            <EmptyState
              heading="Create your first collection"
              action={{ content: "Create collection", onAction: () => setModalOpen(true) }}
              image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
            >
              <p>Build smart or manual collections and let sort rules keep them optimized.</p>
            </EmptyState>
          </Box>
        ) : (
          <IndexTable
            resourceName={resourceName}
            itemCount={collections.length}
            selectedItemsCount={allResourcesSelected ? "All" : selectedResources.length}
            onSelectionChange={handleSelectionChange}
            headings={[
              { title: "Collection" },
              { title: "Type" },
              { title: "Products" },
              { title: "Active rule" },
              { title: "Last sorted" },
              { title: "Status" },
            ]}
            promotedBulkActions={[
              { content: "Apply sort rule", onAction: () => {} },
              { content: "Pause", onAction: () => {} },
            ]}
          >
            {rows}
          </IndexTable>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Create collection"
        primaryAction={{ content: "Create", onAction: closeModal }}
        secondaryActions={[{ content: "Cancel", onAction: closeModal }]}
      >
        <Modal.Section>
          <FormLayout>
            <TextField
              label="Collection title"
              value={name}
              onChange={setName}
              autoComplete="off"
              placeholder="e.g. Summer Essentials"
            />
            <Select
              label="Collection type"
              options={["Smart", "Manual"]}
              value={type}
              onChange={setType}
              helpText="Smart collections auto-include products by conditions. Manual collections are curated."
            />
            <Select
              label="Default sort signal"
              options={SORT_SIGNALS.map((s) => ({ label: s.label, value: s.value }))}
              value={signal}
              onChange={(v) => setSignal(v as typeof signal)}
              helpText="You can change or automate this later from Sort Rules."
            />
          </FormLayout>
        </Modal.Section>
      </Modal>
    </Page>
  );
}
