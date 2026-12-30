import s from "@/components/phone/tool-popover.module.css";

/** The card beside a device tool: a title, small tools, a close button, then the content. Escape closes it. */
export function ToolPopover({ title, meta, tools, onClose, children }: {
  title: string;
  /** Next to the title, such as a count. */
  meta?: React.ReactNode;
  /** Small buttons (ToolPopoverButton) before the close button. */
  tools?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return <div className={s.panel} role="group" aria-label={title}
    onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } }}>
    <div className={s.head}>
      <span>{title}</span>
      {meta}
      <span className={s.tools}>
        {tools}
        <ToolPopoverButton label="Close" onClick={onClose}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </ToolPopoverButton>
      </span>
    </div>
    {children}
  </div>;
}

export function ToolPopoverButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className={s.tool} aria-label={label} title={label} disabled={disabled} onClick={onClick}>{children}</button>;
}

/** The one main button of a popover, over the full width. */
export function ToolPopoverMain({ busy = false, children }: { busy?: boolean; children: React.ReactNode }) {
  return <span className={s.main} inert={busy}>{children}</span>;
}
