"use server";
import { requireUser } from "../../lib/auth/auth";
import { asyncDb } from "../../lib/data/async-db";
import { closeSpeedNote } from "../../lib/shared/speed-note";
import { logError } from "../../lib/shared/log-error";

/** The cross on the speed note: it never shows again for this user. */
export async function dismissSpeedNote() {
  const user = await requireUser();
  if (user.authKind === "agent") return;
  try { await closeSpeedNote(asyncDb(), user.id); } catch (error) { logError("speed_note", error); }
}
