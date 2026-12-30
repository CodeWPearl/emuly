import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "../data/async-database.ts";
import { migrateHosted } from "../data/hosted-migrations.ts";
import { closeSpeedNote, speedNoteOpen } from "./speed-note.ts";

test("speed note: shows until the user closes it, then never again, and other settings and users stay", async () => {
  const database = createClient({ url: "file::memory:" });
  try {
    await migrateHosted(database);
    const at = "2026-12-31T00:00:00.000Z";
    for (const id of [1, 2]) await database.execute({ sql: `INSERT INTO users (id, github_id, login, token_cipher, token_scopes, created_at, last_seen_at)
      VALUES (?, ?, ?, x'00', 'codespace', ?, ?)`, args: [id, id, `user${id}`, at, at] });
    assert.equal(await speedNoteOpen(database, 1), true, "no settings row yet");
    await database.execute("INSERT INTO display_settings (user_id, stream_quality) VALUES (1, 'sharp')");
    assert.equal(await speedNoteOpen(database, 1), true, "a settings row without a close");
    await closeSpeedNote(database, 1);
    await closeSpeedNote(database, 1);
    assert.equal(await speedNoteOpen(database, 1), false);
    assert.equal((await database.execute("SELECT stream_quality FROM display_settings WHERE user_id = 1")).rows[0]!.stream_quality, "sharp");
    assert.equal(await speedNoteOpen(database, 2), true, "another user still sees it");
    await closeSpeedNote(database, 2);
    assert.equal(await speedNoteOpen(database, 2), false, "a close with no settings row");
  } finally { database.close(); }
});
