import { Badge, type BadgeProps } from "@shopify/polaris";
import { PlayCircleIcon, PauseCircleIcon, EditIcon, ArchiveIcon, DisabledIcon } from "@shopify/polaris-icons";

import type { SortStatus, RuleStatus } from "../mock/data";

type Meta = { label: string; tone: BadgeProps["tone"]; icon: BadgeProps["icon"] };

/** Unified status styling — same icon + pill language across collections and rules. */
export const COLLECTION_STATUS_META: Record<SortStatus, Meta> = {
  Live: { label: "Live", tone: "success", icon: PlayCircleIcon },
  Paused: { label: "Paused", tone: "warning", icon: PauseCircleIcon },
  Draft: { label: "Draft", tone: "info", icon: EditIcon },
  Archived: { label: "Archived", tone: undefined, icon: ArchiveIcon },
};

export const RULE_STATUS_META: Record<RuleStatus, Meta> = {
  Running: { label: "Running", tone: "success", icon: PlayCircleIcon },
  Paused: { label: "Paused", tone: "warning", icon: PauseCircleIcon },
  Off: { label: "Off", tone: undefined, icon: DisabledIcon },
};

export function CollectionStatusBadge({ status }: { status: SortStatus }) {
  const m = COLLECTION_STATUS_META[status];
  return (
    <Badge tone={m.tone} icon={m.icon}>
      {m.label}
    </Badge>
  );
}

export function RuleStatusBadge({ status }: { status: RuleStatus }) {
  const m = RULE_STATUS_META[status];
  return (
    <Badge tone={m.tone} icon={m.icon}>
      {m.label}
    </Badge>
  );
}

/** Filter dropdown options (badge pills) built from the meta. */
export const COLLECTION_STATUS_OPTIONS = (Object.keys(COLLECTION_STATUS_META) as SortStatus[]).map(
  (value) => ({ value, ...COLLECTION_STATUS_META[value] }),
);

export const RULE_STATUS_OPTIONS = (Object.keys(RULE_STATUS_META) as RuleStatus[]).map((value) => ({
  value,
  ...RULE_STATUS_META[value],
}));
