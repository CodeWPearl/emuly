"use client";
import { useEffect, useId, useRef, useState } from "react";
import { copyText } from "@/components/ui/ui-provider";
import l from "@/components/link/link.module.css";
import s from "@/components/link/browser-device.module.css";

/**
 * The value is plain, selectable text, and the button is a separate control with its own name. So an agent
 * finds the full link in the page text and in the accessibility tree, and does not need the clipboard.
 * It is not an <a>: the user opens the link, not the agent.
 */
export function CopyRow({ name, copyLabel, text, code = false }: { name: string; copyLabel: string; text: string; code?: boolean }) {
  const id = useId();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    // The row itself says "Copied", so no toast. If the browser blocks the copy, the manual copy dialog opens.
    if (!await copyText(text, () => {})) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }
  return <div role="group" aria-labelledby={id} className={s.row} data-copied={copied || undefined}>
    <span id={id} className={s.rowName}>{name}</span>
    {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- extra way for mouse users; the button below is the keyboard and agent way */}
    <code className={code ? s.codeText : s.linkText} onClick={() => void copy()} {...(code ? { "data-user-code": text } : { "data-user-link": text })}>{text}</code>
    <button type="button" className={s.copy} aria-label={copyLabel} onClick={() => void copy()}>
      {copied
        ? <svg key="done" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12.5 9 17.5 20 6.5" /></svg>
        : <svg key="copy" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>}
      <span className={s.tip} aria-hidden="true">{copied ? "Copied" : "Click to copy"}</span>
    </button>
    <span className={l.srOnly} role="status">{copied ? `${name} copied` : ""}</span>
  </div>;
}
