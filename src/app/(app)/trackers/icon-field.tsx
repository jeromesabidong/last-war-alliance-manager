import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  TRACKER_ICONS,
  TRACKER_ICON_DETAILS,
  isTrackerIcon,
  type TrackerIconName,
} from "@/lib/trackers";

/** Picks one icon. There is always one selected. */
export function IconField({
  value,
  onChange,
}: {
  value: TrackerIconName;
  onChange: (icon: TrackerIconName) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-base leading-none">
        <span id="tracker-icon-label" className="font-medium">
          Icon
        </span>
        <span role="status" className="text-muted-foreground">
          {TRACKER_ICON_DETAILS[value].label}
        </span>
      </div>
      <input type="hidden" name="icon" value={value} />
      <ToggleGroup
        aria-labelledby="tracker-icon-label"
        variant="outline"
        size="icon"
        value={[value]}
        // Empty when the selected icon is pressed again, which keeps it.
        onValueChange={([next]) => isTrackerIcon(next) && onChange(next)}
        className="grid grid-cols-5"
      >
        {TRACKER_ICONS.map((name) => {
          const { label, icon: Icon } = TRACKER_ICON_DETAILS[name];
          return (
            <ToggleGroupItem key={name} value={name} aria-label={label}>
              <Icon className="size-5" aria-hidden />
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </div>
  );
}
