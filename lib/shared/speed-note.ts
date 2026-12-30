import type { DatabaseQueries } from "../data/async-database.ts";

/** The note on the phone page: taps have a delay, so let an agent do the work. It shows until the user closes it once. */
export async function speedNoteOpen(database: DatabaseQueries, userId: number): Promise<boolean> {
  const row = (await database.execute({ sql: "SELECT speed_note_closed FROM display_settings WHERE user_id = ?", args: [userId] })).rows[0];
  return Number(row?.speed_note_closed ?? 0) === 0;
}

export async function closeSpeedNote(database: DatabaseQueries, userId: number) {
  await database.execute({ sql: `INSERT INTO display_settings (user_id, speed_note_closed) VALUES (?, 1)
    ON CONFLICT(user_id) DO UPDATE SET speed_note_closed = 1`, args: [userId] });
}
