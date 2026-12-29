import { formatDay } from "@/lib/calendar";

/** How many days can be changed at once. */
export const MAX_TRAIN_DAYS = 7;

/** How many members can conduct on the same day. */
export const MAX_CONDUCTORS = 2;

export type TrainAssignment = {
  /** The server day, as YYYY-MM-DD. */
  date: string;
  /** One or two different members. */
  memberIds: string[];
};

export type TrainPass = {
  date: string;
  /** Every conductor of the day, with who they passed to, or null if they kept the role. */
  passes: { from: string; to: string | null }[];
};

/** One side of a swap: a conductor and the day they give up. */
export type TrainSpot = { date: string; memberId: string };

/** The calendar page. Leave out the month for the current one, and the member for no search. */
export function trainHref({ month, member }: { month?: string; member?: string }) {
  const params = new URLSearchParams({ ...(month && { month }), ...(member && { member }) });
  return `/events/train-conductors${params.size > 0 ? `?${params}` : ""}`;
}

/** A day with the conductors' names instead of their ids. */
export type NamedTrainDay = {
  date: string;
  conductors: { name: string; passedTo: string | null }[];
};

/** The week as plain text for an in-game announcement. */
export function formatTrainWeek(days: NamedTrainDay[]): string {
  const lines = days.map(({ date, conductors }) => {
    const names = conductors.map(({ name, passedTo }) =>
      passedTo ? `${name} (passed to ${passedTo})` : name,
    );
    const day = formatDay(date, { weekday: "short", month: "short", day: "numeric" });
    return `${day}: ${names.join(", ") || "No conductor"}`;
  });
  return ["Train conductors this week (server time)", "", ...lines].join("\n");
}
