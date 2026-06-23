import { useState, useCallback } from "react";
import { Popover, Button, Box, ChoiceList, BlockStack, InlineStack } from "@shopify/polaris";
import { FilterIcon } from "@shopify/polaris-icons";

/** A dropdown checklist filter (Popover + multi-select ChoiceList). */
export default function StatusFilter({
  label = "Status",
  options,
  selected,
  onChange,
}: {
  label?: string;
  options: { label: string; value: string }[];
  selected: string[];
  onChange: (v: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((o) => !o), []);

  const activator = (
    <Button icon={FilterIcon} disclosure onClick={toggle}>
      {selected.length ? `${label}: ${selected.length}` : label}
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
            choices={options}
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
