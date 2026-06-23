import { useState, useCallback } from "react";
import { Popover, Button, OptionList, DatePicker, Box, BlockStack, Divider } from "@shopify/polaris";
import { CalendarIcon } from "@shopify/polaris-icons";

export type DateRange = { label: string; preset: string };

const PRESETS = [
  { label: "Today", value: "today" },
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
  { label: "Custom", value: "custom" },
];

function fmt(d: Date) {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function DateRangePicker({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (range: DateRange) => void;
}) {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState(value.preset);
  // Deterministic initial month (June 2026) to avoid SSR hydration drift.
  const [{ month, year }, setMonth] = useState({ month: 5, year: 2026 });
  const [selected, setSelected] = useState<{ start: Date; end: Date }>({
    start: new Date(2026, 5, 1),
    end: new Date(2026, 5, 23),
  });

  const toggle = useCallback(() => setOpen((o) => !o), []);

  const choosePreset = (values: string[]) => {
    const v = values[0];
    setPreset(v);
    if (v !== "custom") {
      const label = PRESETS.find((p) => p.value === v)?.label ?? "Last 30 days";
      onChange({ label, preset: v });
      setOpen(false);
    }
  };

  const onDateChange = (range: { start: Date; end: Date }) => {
    setSelected(range);
    setPreset("custom");
    onChange({ label: `${fmt(range.start)} – ${fmt(range.end)}`, preset: "custom" });
  };

  return (
    <Popover
      active={open}
      onClose={() => setOpen(false)}
      preferredAlignment="right"
      activator={
        <Button icon={CalendarIcon} disclosure onClick={toggle}>
          {value.label}
        </Button>
      }
    >
      <Box minWidth="320px">
        <OptionList
          options={PRESETS.map((p) => ({ value: p.value, label: p.label }))}
          selected={[preset]}
          onChange={choosePreset}
        />
        {preset === "custom" && (
          <BlockStack gap="0">
            <Divider />
            <Box padding="300">
              <DatePicker
                month={month}
                year={year}
                onChange={onDateChange}
                onMonthChange={(m, y) => setMonth({ month: m, year: y })}
                selected={selected}
                allowRange
              />
            </Box>
          </BlockStack>
        )}
      </Box>
    </Popover>
  );
}
