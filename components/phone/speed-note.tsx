"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { dismissSpeedNote } from "@/app/actions/speed-note";
import { CopyButton } from "@/components/ui/copy-button";
import { AGENT_PROMPT } from "@/lib/agent-prompt-text";
import { TASKS, taskText, type AgentPhone } from "@/components/phone/agent-tasks";
import s from "./speed-note.module.css";

/** Tells a person that the live screen has a delay, and hands the work to their agent. The cross hides it for good. */
export function SpeedNote(phone: AgentPhone) {
  const [open, setOpen] = useState(true);
  const router = useRouter();
  if (!open) return null;
  async function close() {
    setOpen(false);
    await dismissSpeedNote();
    // A cached copy of a phone page would still show the note.
    router.refresh();
  }
  return <aside className={s.note} aria-label="About the screen delay">
    <p><b>Taps have a short delay.</b> The screen streams from GitHub. Agents do not need the stream.</p>
    <CopyButton text={AGENT_PROMPT} label="Copy prompt" prepareSetupPrompt setupTask={taskText(phone, TASKS[0]!.task)} />
    <button type="button" className={s.close} aria-label="Do not show again" title="Do not show again" onClick={() => void close()}><X size={14} aria-hidden /></button>
  </aside>;
}
