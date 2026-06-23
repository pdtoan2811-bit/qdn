import { useState, useCallback } from "react";
import {
  Popover,
  Button,
  Box,
  ChoiceList,
  BlockStack,
  InlineStack,
  Badge,
  type BadgeProps,
} from "@shopify/polaris";
import { FilterIcon } from "@shopify/polaris-icons";

export type StatusOption = {
  label: string;
  value: string;
  /** Polaris Badge tone — renders the real status pill as the visual cue. */
  tone?: BadgeProps["tone"];
  icon?: BadgeProps["icon"];
};

/** A dropdown checklist filter (Popover + multi-select ChoiceList) with status badges. */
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
      <Badge tone={o.tone} icon={o.icon}>
        {o.label}
      </Badge>
    ),
  }));

  const activator = (
    <Button icon={FilterIcon} disclosure onClick={toggle}>
      {selected.length ? `${label} · ${selected.length}` : label}
    </Button>
  );

  return (
    <Popover active={open} activator={activator} onClose={() => setOpen(false)} preferredAlignment="left">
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
