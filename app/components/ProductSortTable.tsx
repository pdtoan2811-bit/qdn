import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
  useSortable,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Box,
  BlockStack,
  InlineStack,
  Text,
  Badge,
  Button,
  Select,
  Thumbnail,
  Tooltip,
  Icon,
  Pagination,
} from "@shopify/polaris";
import { DragHandleIcon, PinIcon, ImageIcon, InfoIcon } from "@shopify/polaris-icons";

import { PRODUCTS, type ProductStat } from "../mock/data";
import AppSaveBar from "./AppSaveBar";

const PRESETS = [
  { label: "Shopify: Default", value: "default" },
  { label: "Manual (custom order)", value: "manual" },
  { label: "Best sellers", value: "sold" },
  { label: "Most viewed", value: "views" },
  { label: "Highest CTR", value: "ctr" },
];

const PAGE_SIZES = ["10", "20", "50", "100"];

// drag | # | product | status | sold | views | clicks | ctr | add-to-cart | dwell | pin
const COLS = "28px 32px minmax(190px,1.4fr) 96px 64px 64px 64px 64px 96px 70px 52px";

const METRIC_HELP: Record<string, string> = {
  Sold: "Units sold in the selected window",
  Views: "Product impressions in the collection grid",
  Clicks: "Clicks from the collection grid",
  CTR: "Click-through rate (clicks ÷ views)",
  "Add to cart": "Add-to-cart events",
  Dwell: "Median time spent on the product",
};

function dwellLabel(s: number) {
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

function sortByPreset(list: ProductStat[], preset: string) {
  if (preset === "default" || preset === "manual") return list;
  const key = preset as keyof ProductStat;
  return [...list].sort((a, b) => Number(b[key]) - Number(a[key]));
}

export default function ProductSortTable({ embedded = false }: { embedded?: boolean }) {
  const [items, setItems] = useState<ProductStat[]>(PRODUCTS);
  const [preset, setPreset] = useState("default");
  const [dirty, setDirty] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState("10");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const size = Number(pageSize);
  const total = items.length;
  const start = page * size;
  const pageItems = items.slice(start, start + size);

  const applyPreset = (p: string) => {
    setPreset(p);
    setItems((prev) => sortByPreset(prev, p));
    setDirty(true);
  };

  const togglePin = (id: string) => {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, pinned: !p.pinned } : p)));
    setDirty(true);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setItems((prev) => {
      const oldIndex = prev.findIndex((x) => x.id === active.id);
      const newIndex = prev.findIndex((x) => x.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
    setPreset("manual");
    setDirty(true);
  };

  const save = () => setDirty(false);
  const discard = () => {
    setItems(PRODUCTS);
    setPreset("default");
    setDirty(false);
  };

  return (
    <BlockStack gap="300">
      <InlineStack align="space-between" blockAlign="center">
        <Text as="span" variant="bodySm" tone="subdued">
          Drag the handle to reorder. Pinned products stay on top.
        </Text>
        <Box minWidth="220px">
          <Select label="Sort preset" labelInline options={PRESETS} value={preset} onChange={applyPreset} />
        </Box>
      </InlineStack>

      <Box borderColor="border" borderWidth="025" borderRadius="300" overflowX="scroll">
        <div style={{ minWidth: 900 }}>
          {/* Header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: COLS,
              alignItems: "center",
              columnGap: 8,
              padding: "10px 12px",
              borderBottom: "1px solid var(--p-color-border)",
              background: "var(--p-color-bg-surface-secondary)",
            }}
          >
            <span />
            <Text as="span" variant="bodySm" tone="subdued">
              #
            </Text>
            <Text as="span" variant="bodySm" tone="subdued" fontWeight="medium">
              Product
            </Text>
            <Text as="span" variant="bodySm" tone="subdued" fontWeight="medium">
              Status
            </Text>
            {["Sold", "Views", "Clicks", "CTR", "Add to cart", "Dwell"].map((h) => (
              <div key={h} style={{ justifySelf: "end" }}>
                <InlineStack gap="050" blockAlign="center" wrap={false}>
                  <Text as="span" variant="bodySm" tone="subdued" fontWeight="medium">
                    {h}
                  </Text>
                  <Tooltip content={METRIC_HELP[h]}>
                    <span style={{ display: "inline-flex", width: 14, height: 14 }}>
                      <Icon source={InfoIcon} tone="subdued" />
                    </span>
                  </Tooltip>
                </InlineStack>
              </div>
            ))}
            <span />
          </div>

          {/* Rows */}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={pageItems.map((p) => p.id)} strategy={verticalListSortingStrategy}>
              {pageItems.map((p, i) => (
                <SortableRow
                  key={p.id}
                  product={p}
                  position={start + i + 1}
                  onTogglePin={() => togglePin(p.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      </Box>

      {/* Pagination footer */}
      <InlineStack align="space-between" blockAlign="center">
        <Box minWidth="200px">
          <Select
            label="Rows per page"
            labelInline
            options={PAGE_SIZES}
            value={pageSize}
            onChange={(v) => {
              setPageSize(v);
              setPage(0);
            }}
          />
        </Box>
        <InlineStack gap="300" blockAlign="center">
          <Text as="span" variant="bodySm" tone="subdued">
            {total === 0 ? "0" : `${start + 1}–${Math.min(start + size, total)}`} of {total}
          </Text>
          <Pagination
            hasPrevious={page > 0}
            onPrevious={() => setPage((p) => Math.max(0, p - 1))}
            hasNext={start + size < total}
            onNext={() => setPage((p) => p + 1)}
          />
        </InlineStack>
      </InlineStack>

      <AppSaveBar embedded={embedded} dirty={dirty} onSave={save} onDiscard={discard} />
    </BlockStack>
  );
}

function SortableRow({
  product: p,
  position,
  onTogglePin,
}: {
  product: ProductStat;
  position: number;
  onTogglePin: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: p.id,
  });

  const style: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: COLS,
    alignItems: "center",
    columnGap: 8,
    padding: "8px 12px",
    borderBottom: "1px solid var(--p-color-border)",
    transform: CSS.Transform.toString(transform),
    transition,
    background: isDragging ? "var(--p-color-bg-surface-selected)" : "var(--p-color-bg-surface)",
    boxShadow: isDragging ? "var(--p-shadow-300)" : undefined,
    position: "relative",
    zIndex: isDragging ? 1 : 0,
  };

  const num = (v: string | number) => (
    <Box>
      <Text as="span" variant="bodyMd" numeric alignment="end">
        {v}
      </Text>
    </Box>
  );

  return (
    <div ref={setNodeRef} style={style}>
      <Tooltip content="Drag to reorder">
        <span
          {...attributes}
          {...listeners}
          style={{ cursor: "grab", display: "inline-flex", touchAction: "none" }}
          aria-label={`Reorder ${p.title}`}
        >
          <Icon source={DragHandleIcon} tone="subdued" />
        </span>
      </Tooltip>
      <Text as="span" variant="bodySm" tone="subdued">
        {position}
      </Text>
      <InlineStack gap="300" blockAlign="center" wrap={false}>
        <Thumbnail source={ImageIcon} alt="" size="small" />
        <InlineStack gap="150" blockAlign="center" wrap={false}>
          <Text as="span" variant="bodyMd" fontWeight="medium">
            {p.title}
          </Text>
          {p.pinned && (
            <Badge tone="success" size="small">
              Pinned
            </Badge>
          )}
        </InlineStack>
      </InlineStack>
      <Box>
        <Badge tone={p.status === "Active" ? "success" : "warning"}>{p.status}</Badge>
      </Box>
      {num(p.sold.toLocaleString())}
      {num(p.views.toLocaleString())}
      {num(p.clicks.toLocaleString())}
      {num(`${p.ctr.toFixed(1)}%`)}
      {num(p.addToCart.toLocaleString())}
      {num(dwellLabel(p.dwell))}
      <Box>
        <InlineStack align="end">
          <Button
            icon={PinIcon}
            variant={p.pinned ? "primary" : "tertiary"}
            accessibilityLabel={p.pinned ? "Unpin" : "Pin to top"}
            onClick={onTogglePin}
          />
        </InlineStack>
      </Box>
    </div>
  );
}
