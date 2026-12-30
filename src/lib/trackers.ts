import {
  Bomb,
  Castle,
  Coins,
  Crown,
  Flag,
  Flame,
  Gem,
  Handshake,
  Medal,
  Shield,
  Skull,
  Swords,
  Tag,
  Target,
  ThumbsDown,
  ThumbsUp,
  TrainFront,
  Trophy,
  type LucideIcon,
} from "lucide-react";

/** Whether what a tracker records is good, bad, or neither. */
export const TRACKER_KINDS = ["positive", "negative", "generic"] as const;

export type TrackerKind = (typeof TRACKER_KINDS)[number];

export const isTrackerKind = (value: unknown): value is TrackerKind =>
  TRACKER_KINDS.includes(value as TrackerKind);

export const KIND_DETAILS = {
  positive: { label: "Positive", icon: ThumbsUp },
  negative: { label: "Negative", icon: ThumbsDown },
  generic: { label: "Generic", icon: Tag },
} as const;

/** The icons to choose from, in the order they are shown. The first is the default. */
export const TRACKER_ICONS = [
  "target",
  "swords",
  "shield",
  "bomb",
  "skull",
  "flame",
  "castle",
  "flag",
  "train",
  "handshake",
  "crown",
  "trophy",
  "medal",
  "gem",
  "coins",
] as const;

export type TrackerIconName = (typeof TRACKER_ICONS)[number];

export const isTrackerIcon = (value: unknown): value is TrackerIconName =>
  TRACKER_ICONS.includes(value as TrackerIconName);

export const TRACKER_ICON_DETAILS: Record<TrackerIconName, { label: string; icon: LucideIcon }> = {
  target: { label: "Target", icon: Target },
  swords: { label: "Swords", icon: Swords },
  shield: { label: "Shield", icon: Shield },
  bomb: { label: "Bomb", icon: Bomb },
  skull: { label: "Skull", icon: Skull },
  flame: { label: "Flame", icon: Flame },
  castle: { label: "Castle", icon: Castle },
  flag: { label: "Flag", icon: Flag },
  train: { label: "Train", icon: TrainFront },
  handshake: { label: "Handshake", icon: Handshake },
  crown: { label: "Crown", icon: Crown },
  trophy: { label: "Trophy", icon: Trophy },
  medal: { label: "Medal", icon: Medal },
  gem: { label: "Gem", icon: Gem },
  coins: { label: "Coins", icon: Coins },
};

/** What a tracker keeps for each member: a number that goes up and down, or a set of days. */
export const TRACKER_TYPES = ["count", "date"] as const;

export type TrackerType = (typeof TRACKER_TYPES)[number];

export const isTrackerType = (value: unknown): value is TrackerType =>
  TRACKER_TYPES.includes(value as TrackerType);

export const TYPE_LABELS = { count: "Count", date: "Date" } as const;

/**
 * The default tracker, created by a migration. The train calendar fills it in, so it cannot be
 * deleted and its records cannot be changed by hand.
 */
export const TRAIN_TRACKER_ID = "000000000000000000000001";

export const isAutomatic = ({ id }: { id: string }) => id === TRAIN_TRACKER_ID;

export const MAX_TRACKER_NAME = 50;

/** How many members can be tracked at once. An alliance has up to 100. */
export const MAX_TRACKED_MEMBERS = 100;

/** How many of the latest changes a log shows. */
export const SHOWN_LOG = 100;

export const countOf = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;
