import "server-only";
import type { DuelDay } from "@/lib/alliance-duel";
import { requireSession } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { WEEKDAYS } from "@/lib/time";
import { DuelDayModel } from "@/models/duel-day";

/** The Alliance Duel (VS) schedule, Monday to Sunday, so indexes match `WEEKDAYS`. */
export async function getDuelDays(): Promise<DuelDay[]> {
  await requireSession();
  await connectDb();
  const docs = await DuelDayModel.find().lean();
  return WEEKDAYS.map((weekday) => {
    const doc = docs.find(({ _id }) => _id === weekday);
    if (!doc) throw new Error(`The duel day ${weekday} is missing. Run the migrations.`);
    const { theme, points, prepare, steps, warning, armsRace } = doc;
    return {
      weekday,
      theme,
      points,
      prepare,
      steps,
      warning: warning ?? null,
      armsRace: armsRace
        ? { event: armsRace.event, startHour: armsRace.startHour, endHour: armsRace.endHour }
        : null,
    };
  });
}

/** Replaces all details of one day. */
export async function updateDuelDay({ weekday, warning, armsRace, ...details }: DuelDay): Promise<void> {
  await requireSession();
  await connectDb();
  const { matchedCount } = await DuelDayModel.updateOne(
    { _id: weekday },
    {
      $set: { ...details, ...(warning && { warning }), ...(armsRace && { armsRace }) },
      $unset: { ...(!warning && { warning: "" }), ...(!armsRace && { armsRace: "" }) },
    },
    { runValidators: true },
  );
  if (matchedCount === 0) throw new Error(`The duel day ${weekday} does not exist`);
}
