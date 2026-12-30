"use client";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import s from "@/components/phone/phone-clipboard.module.css";

export type ClipboardView =
  /** `stale` is the text from the last read. It stays visible while the next read runs. */
  | { kind: "reading"; stale: string }
  | { kind: "empty" }
  | { kind: "text"; text: string };

/** The "Copy from phone" popover: a shimmer while the phone answers, then the text or a short hint. */
export function PhoneClipboard({ view, canRead, onReadSelection, onClose }: {
  view: ClipboardView;
  canRead: boolean;
  onReadSelection: () => void;
  onClose: () => void;
}) {
  const reading = view.kind === "reading";
  const text = view.kind === "text" ? view.text : view.kind === "reading" ? view.stale : "";
  const area = useRef<HTMLTextAreaElement>(null);
  // Fit the box to the text. The CSS sets the smallest and the largest height.
  useEffect(() => {
    const node = area.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${node.scrollHeight}px`;
    // Longer than the box: the CSS fades the last line, so it is clear that more text follows.
    node.toggleAttribute("data-long", node.scrollHeight > node.clientHeight);
  }, [text]);
  const characters = [...text].length;
  const status = reading ? "Reading the phone clipboard" : view.kind === "empty" ? "The phone clipboard is empty" : "Text copied from the phone";

  return <div className={s.panel} role="group" aria-label="Phone clipboard"
    onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } }}>
    <div className={s.head}>
      <span>Phone clipboard</span>
      {view.kind === "text" && <span className={s.count}>{characters.toLocaleString("en")} {characters === 1 ? "character" : "characters"}</span>}
      <span className={s.tools}>
      {text && <button type="button" className={s.tool} aria-label="Copy the text selected on the phone" title="Copy the text selected on the phone" disabled={reading || !canRead} onClick={onReadSelection}>
        <svg className={reading ? s.spin : undefined} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.3 4L20 15M20 20v-5h-5" /></svg>
      </button>}
      <button type="button" className={s.tool} aria-label="Close clipboard" onClick={onClose}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
      </span>
    </div>
    <span className={s.srOnly} role="status">{status}</span>
    <div className={s.body} data-kind={text ? "text" : view.kind} data-reading={reading || undefined}>
      {text
        ? <textarea ref={area} key="text" className={s.text} readOnly rows={1} value={text} aria-label="Text copied from the phone" onFocus={event => event.currentTarget.select()} />
        : reading
          ? <div key="reading" className={s.lines} aria-hidden="true"><i /><i /><i /></div>
          : <div key="empty" className={s.empty}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 4H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2" /><rect x="9" y="2.5" width="6" height="3.5" rx="1" />
            </svg>
            <p><b>Nothing copied yet</b>Select text on the phone, then copy it here.</p>
          </div>}
    </div>
    {/* One main button in each state, always the same size and place. */}
    {text
      ? <span className={s.main} inert={reading}><CopyButton key={text} text={text} label="Copy to computer" toast="Copied from the phone" /></span>
      : <span className={s.main} inert={reading}><Button type="button" tiny aria-busy={reading || undefined} disabled={reading || !canRead} onClick={onReadSelection}>Copy selected text</Button></span>}
  </div>;
}
