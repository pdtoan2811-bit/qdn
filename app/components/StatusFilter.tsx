import { useState, useCallback } from "react";
import { Popover, Button, Box, ChoiceList, BlockStack, InlineStack, Text } from "@shopify/polaris";
import { FilterIcon } from "@shopify/polaris-icons";

export type StatusOption = {
  label: string;
  value: string;
  /** CSS color for the leading dot — a quick visual cue. */
  color?: string;
};

function Dot({ color }: { color?: string }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: 10,
        height: 10,
        borderRadius: "50%",
        background: color ?? "var(--p-color-border)",
        flex: "0 0 auto",
      }}
    />
  );
}

/** A dropdown checklist filter (Popover + multi-select ChoiceList) with status dots. */
export default function StatusFilter({
  label = "Status",
  options,
  selected,
  onChange,
}: {
  label?: string;
  options: StatusOption[];
  selected: string[];
  onChange: (v: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((o) => !o), []);

  const choices = options.map((o) => ({
    value: o.value,
    label: (
      <InlineStack gap="200" blockAlign="center" wrap={false}>
        <Dot color={o.color} />
        <Text as="span" variant="bodyMd">
          {o.label}
        </Text>
      </InlineStack>
    ),
  }));

  const activator = (
    <Button icon={FilterIcon} disclosure onClick={toggle}>
      {selected.length ? `${label} · ${selected.length}` : label}
    </Button>
  );

  return (
    <Popover active={open} activator={activator} onClose={() => setOpen(false)} preferredAlignment="right">
      <Box padding="300" minWidth="240px">
        <BlockStack gap="200">
          <ChoiceList
            title={label}
            titleHidden
            allowMultiple
            choices={choices}
            selected={selected}
            onChange={onChange}
          />
          {selected.length > 0 && (
            <InlineStack align="end">
              <Button variant="plain" onClick={() => onChange([])}>
                Clear
              </Button>
            </InlineStack>
          )}
        </BlockStack>
      </Box>
    </Popover>
  );
}

/** Shared status colors so dots match the badges. */
export const STATUS_COLORS: Record<string, string> = {
  Live: "var(--p-color-bg-fill-success)",
  Testing: "var(--p-color-bg-fill-caution)",
  Draft: "var(--p-color-bg-fill-info)",
  Paused: "var(--p-color-bg-fill-warning)",
  Off: "var(--p-color-border)",
  Active: "var(--p-color-bg-fill-success)",
};
