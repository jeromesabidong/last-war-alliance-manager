/** Game server time is UTC-2 all year. The sign in `Etc/GMT` zone names is inverted. */
export const SERVER_TIME_ZONE = "Etc/GMT+2";

/** Formats a moment in a timezone. Leave out `timeZone` or `locale` to use the viewer's own. */
export function formatClock(moment: Date, timeZone?: string, locale?: string) {
  const format = (options: Intl.DateTimeFormatOptions, inLocale = locale) =>
    new Intl.DateTimeFormat(inLocale, { ...options, timeZone });

  const offset = format({ timeZoneName: "shortOffset" }, "en")
    .formatToParts(moment)
    .find((part) => part.type === "timeZoneName")?.value;

  return {
    time: format({ hour: "numeric", minute: "2-digit", second: "2-digit" }).format(moment),
    date: format({ weekday: "short", month: "short", day: "numeric" }).format(moment),
    offset: offset?.replace("GMT", "UTC") ?? "",
  };
}

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/** The game server's weekday, as an index into `WEEKDAYS`. */
export function serverWeekday(moment: Date) {
  const day = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: SERVER_TIME_ZONE,
  }).format(moment);
  return WEEKDAYS.findIndex((weekday) => weekday === day);
}

const HOUR = 3_600_000;
const SERVER_OFFSET = -2 * HOUR;

/** The moment of `hour` o'clock server time, `daysAhead` server days after the one containing `now`. */
export function serverMoment(now: Date, daysAhead: number, hour: number) {
  const day = 24 * HOUR;
  const serverDay = Math.floor((now.getTime() + SERVER_OFFSET) / day) + daysAhead;
  return new Date(serverDay * day + hour * HOUR - SERVER_OFFSET);
}

/** The Monday of the server week containing `moment`, as YYYY-MM-DD. */
export function serverWeek(moment: Date) {
  return serverDate(serverMoment(moment, -serverWeekday(moment), 0));
}

/** The server day containing `moment`, as YYYY-MM-DD. */
export function serverDate(moment: Date) {
  return new Date(moment.getTime() + SERVER_OFFSET).toISOString().slice(0, 10);
}
