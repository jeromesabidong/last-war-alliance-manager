import { WEEKDAYS } from "@/lib/time";

export type Weekday = (typeof WEEKDAYS)[number];

export type DuelDay = {
  weekday: Weekday;
  theme: string;
  /** Actions that earn points. Empty on the free day. */
  points: string[];
  /** What to save or set up before the day starts. */
  prepare: string[];
  /** What to do once the day starts. */
  steps: string[];
  warning: string | null;
  /** Arms Race event that rewards the same actions. Hours are in server time. */
  armsRace: { event: string; startHour: number; endHour: number } | null;
};

/** The day as typed into the form. Lists have one item per line. */
export type DuelDayValues = Record<
  "theme" | "points" | "prepare" | "steps" | "warning" | "event" | "startHour" | "endHour",
  string
>;

export type DuelDayErrors = Partial<Record<keyof DuelDayValues, string>>;

// The migration enforces the same limits.
export const MAX_NAME = 50;
export const MAX_TEXT = 500;
const MAX_ITEMS = 30;

export function toDuelDayValues(day: DuelDay): DuelDayValues {
  return {
    theme: day.theme,
    points: day.points.join("\n"),
    prepare: day.prepare.join("\n"),
    steps: day.steps.join("\n"),
    warning: day.warning ?? "",
    event: day.armsRace?.event ?? "",
    startHour: day.armsRace ? String(day.armsRace.startHour) : "",
    endHour: day.armsRace ? String(day.armsRace.endHour) : "",
  };
}

/** Checks what was typed. Returns the day's details, or a message for each field to fix. */
export function parseDuelDay(
  values: DuelDayValues,
): { details: Omit<DuelDay, "weekday"> } | { errors: DuelDayErrors } {
  const errors: DuelDayErrors = {};

  const theme = values.theme.trim();
  if (!theme) errors.theme = "Enter the theme.";
  else if (theme.length > MAX_NAME) errors.theme = `Use ${MAX_NAME} characters or fewer.`;

  const list = (field: "points" | "prepare" | "steps") => {
    const items = values[field]
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const tooLong = items.find((item) => item.length > MAX_TEXT);
    if (items.length > MAX_ITEMS) errors[field] = `Use ${MAX_ITEMS} lines or fewer.`;
    else if (tooLong)
      errors[field] = `Use ${MAX_TEXT} characters or fewer per line. Shorten "${tooLong.slice(0, 30)}…".`;
    return items;
  };
  const points = list("points");
  const prepare = list("prepare");
  const steps = list("steps");

  // Shown as one paragraph, so line breaks become spaces.
  const warning = values.warning.trim().replace(/\s+/g, " ");
  if (warning.length > MAX_TEXT) errors.warning = `Use ${MAX_TEXT} characters or fewer.`;

  const event = values.event.trim();
  const startHour = values.startHour.trim();
  const endHour = values.endHour.trim();
  const hasArmsRace = Boolean(event || startHour || endHour);
  if (hasArmsRace) {
    if (!event) errors.event = "Enter the event, or clear both hours.";
    else if (event.length > MAX_NAME) errors.event = `Use ${MAX_NAME} characters or fewer.`;

    if (!isHour(startHour, 0, 23)) errors.startHour = "Enter a whole number from 0 to 23.";
    if (!isHour(endHour, 1, 24)) errors.endHour = "Enter a whole number from 1 to 24.";
    else if (!errors.startHour && Number(endHour) <= Number(startHour))
      errors.endHour = "Enter an hour later than the start.";
  }

  if (Object.keys(errors).length > 0) return { errors };
  return {
    details: {
      theme,
      points,
      prepare,
      steps,
      warning: warning || null,
      armsRace: hasArmsRace
        ? { event, startHour: Number(startHour), endHour: Number(endHour) }
        : null,
    },
  };
}

function isHour(value: string, min: number, max: number) {
  return /^\d{1,2}$/.test(value) && Number(value) >= min && Number(value) <= max;
}

/** The day as plain text for an in-game announcement. Times are in server time only, which everyone shares. */
export function formatDuelDay({ weekday, theme, warning, armsRace, ...day }: DuelDay): string {
  const hour = (value: number) => `${String(value).padStart(2, "0")}:00`;
  const list = (title: string, items: string[]) =>
    items.length > 0 && [`${title}:`, ...items.map((item) => `- ${item}`)].join("\n");
  const heading = [
    `Alliance Duel (VS) - Day ${WEEKDAYS.indexOf(weekday) + 1} (${weekday}): ${theme}`,
    armsRace &&
      `Best time: ${hour(armsRace.startHour)} - ${hour(armsRace.endHour)} server time, during ${armsRace.event} in Arms Race`,
  ];
  return [
    heading.filter(Boolean).join("\n"),
    warning && `Warning: ${warning}`,
    list("Earns points", day.points),
    list("Prepare", day.prepare),
    list("On the day", day.steps),
  ]
    .filter(Boolean)
    .join("\n\n");
}
