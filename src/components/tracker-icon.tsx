import { TRACKER_ICON_DETAILS, type TrackerIconName } from "@/lib/trackers";

/** Decorative: always show the tracker's name beside it. */
export function TrackerIcon({ name }: { name: TrackerIconName }) {
  const { icon: Icon } = TRACKER_ICON_DETAILS[name];
  return <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />;
}
