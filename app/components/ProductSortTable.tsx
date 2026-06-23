import { useRef, useState } from "react";
import {
  Box,
  BlockStack,
  InlineStack,
  Text,
  Badge,
  Button,
  ButtonGroup,
  Thumbnail,
  Tooltip,
  Icon,
  Select,
  Banner,
} from "@shopify/polaris";
import {
  DragHandleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  PinIcon,
  ImageIcon,
  InfoIcon,
} from "@shopify/polaris-icons";

import { PRODUCTS, type ProductStat } from "../mock/data";

const PRESETS = [
  { label: "Shopify: Default", value: "default" },
  { label: "Manual (custom order)", value: "manual" },
  { label: "Best sellers", value: "sold" },
  { label: "Most viewed", value: "views" },
  { label: "Most clicks", value: "clicks" },
  { label: "Highest CTR", value: "ctr" },
  { label: "Most add to cart", value: "addToCart" },
  { label: "Longest dwell", value: "dwell" },
];

// drag | # | product | status | sold | views | clicks | ctr | add-to-cart | dwell | actions
const COLS = "28px 26px minmax(190px,1.4fr) 96px 64px 64px 64px 64px 96px 70px 104px";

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

export default function ProductSortTable() {
  const [items, setItems] = useState<ProductStat[]>(PRODUCTS);
  const [preset, setPreset] = useState("default");
  const [dragging, setDragging] = useState<number | null>(null);
  const dragIndex = useRef<number | null>(null);

  const applyPreset = (p: string) => {
    setPreset(p);
    setItems((prev) => sortByPreset(prev, p));
  };

  const move = (i: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev];
      const t = i + dir;
      if (t < 0 || t >= next.length) return prev;
      [next[i], next[t]] = [next[t], next[i]];
      return next;
    });
    setPreset("manual");
  };

  const togglePin = (id: string) =>
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, pinned: !p.pinned } : p)));

  const onDragStart = (i: number) => {
    dragIndex.current = i;
    setDragging(i);
  };
  const onDragOver = (e: React.DragEvent, i: number) => {
    e.preventDefault();
    const from = dragIndex.current;
    if (from === null || from === i) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(i, 0, moved);
      return next;
    });
    dragIndex.current = i;
    setDragging(i);
    setPreset("manual");
  };
  const onDragEnd = () => {
    dragIndex.current = null;
    setDragging(null);
  };

  const numCell = (v: string | number) => (
    <Box>
      <Text as="span" variant="bodyMd" numeric alignment="end">
        {v}
      </Text>
    </Box>
  );

  return (
    <BlockStack gap="300">
      <InlineStack align="space-between" blockAlign="center">
        <Text as="span" variant="bodySm" tone="subdued">
          Drag rows to reorder · pinned products stay on top
        </Text>
        <Box minWidth="220px">
          <Select
            label="Sort preset"
            labelInline
            options={PRESETS}
            value={preset}
            onChange={applyPreset}
          />
        </Box>
      </InlineStack>

      <Banner tone="info">
        Manual mode lets you drag products into any order — something Shopify blocks on automated
        collections. Choosing a preset re-ranks instantly; dragging switches to a custom order.
      </Banner>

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
                    <span style={{ display: "inline-flex" }}>
                      <Icon source={InfoIcon} tone="subdued" />
                    </span>
                  </Tooltip>
                </InlineStack>
              </div>
            ))}
            <span />
          </div>

          {/* Rows */}
          {items.map((p, i) => (
            <div
              key={p.id}
              draggable
              onDragStart={() => onDragStart(i)}
              onDragOver={(e) => onDragOver(e, i)}
              onDragEnd={onDragEnd}
              style={{
                display: "grid",
                gridTemplateColumns: COLS,
                alignItems: "center",
                columnGap: 8,
                padding: "8px 12px",
                borderBottom:
                  i === items.length - 1 ? "none" : "1px solid var(--p-color-border)",
                background:
                  dragging === i ? "var(--p-color-bg-surface-selected)" : undefined,
              }}
            >
              <Tooltip content="Drag to reorder">
                <span style={{ cursor: "grab", display: "inline-flex" }}>
                  <Icon source={DragHandleIcon} tone="subdued" />
                </span>
              </Tooltip>
              <Text as="span" variant="bodySm" tone="subdued">
                {i + 1}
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
              {numCell(p.sold.toLocaleString())}
              {numCell(p.views.toLocaleString())}
              {numCell(p.clicks.toLocaleString())}
              {numCell(`${p.ctr.toFixed(1)}%`)}
              {numCell(p.addToCart.toLocaleString())}
              {numCell(dwellLabel(p.dwell))}
              <Box>
                <InlineStack align="end">
                  <ButtonGroup>
                    <Button
                      icon={PinIcon}
                      variant={p.pinned ? "primary" : "tertiary"}
                      accessibilityLabel="Pin to top"
                      onClick={() => togglePin(p.id)}
                    />
                    <Button
                      icon={ArrowUpIcon}
                      accessibilityLabel="Move up"
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                    />
                    <Button
                      icon={ArrowDownIcon}
                      accessibilityLabel="Move down"
                      disabled={i === items.length - 1}
                      onClick={() => move(i, 1)}
                    />
                  </ButtonGroup>
                </InlineStack>
              </Box>
            </div>
          ))}
        </div>
      </Box>

      <InlineStack gap="200">
        <Button variant="primary">Save order</Button>
        <Button onClick={() => applyPreset("default")}>Reset to Shopify default</Button>
      </InlineStack>
    </BlockStack>
  );
}
