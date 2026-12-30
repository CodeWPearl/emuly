"use client";
import { useState } from "react";
import { ToolPopover, ToolPopoverMain } from "@/components/phone/tool-popover";
import { CopyButton } from "@/components/ui/copy-button";
import s from "@/components/phone/desktop-popover.module.css";

type DesktopOs = "windows" | "mac" | "linux";
const osLogos: Record<DesktopOs, { label: string; app: string; icon: React.ReactNode }> = {
  windows: { label: "Windows", app: "PowerShell", icon: <path d="M3 5.5 10.5 4.5v7H3zM11.5 4.4 21 3v8.5h-9.5zM3 12.5h7.5v7L3 18.5zM11.5 12.5H21V21l-9.5-1.4z" /> },
  mac: { label: "macOS", app: "Terminal", icon: <><path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5a4.3 4.3 0 0 0-3.4-1.8c-1.4-.1-2.8.9-3.5.9s-1.9-.8-3.1-.8A4.6 4.6 0 0 0 4.5 9.8c-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.5 3 2.4 1.2 0 1.6-.8 3.1-.8s1.8.8 3.1.8 2.1-1.2 2.9-2.4a10 10 0 0 0 1.3-2.7 4.1 4.1 0 0 1-2.7-4.1z" /><path d="M14.1 5.6A4 4 0 0 0 15 2.7a4.1 4.1 0 0 0-2.7 1.4 3.8 3.8 0 0 0-1 2.8 3.4 3.4 0 0 0 2.8-1.3z" /></> },
  linux: { label: "Linux", app: "a terminal", icon: <><path d="M12 2c-2.2 0-3.6 1.8-3.6 4.4 0 1.3-.3 2.2-1.2 3.4C5.8 11.6 5 13.6 5 15.6c0 .7.1 1.3.3 1.9-.8.4-1.8.9-1.8 1.7 0 1.2 2.4 1.3 3.3 2.2.7.7 1.4.8 2.2.4.6-.3 1.6-.4 3-.4s2.4.1 3 .4c.8.4 1.5.3 2.2-.4.9-.9 3.3-1 3.3-2.2 0-.8-1-1.3-1.8-1.7.2-.6.3-1.2.3-1.9 0-2-.8-4-2.2-5.8-.9-1.2-1.2-2.1-1.2-3.4C15.6 3.8 14.2 2 12 2z" /><circle cx="10.5" cy="6.5" r=".9" fill="var(--panel)" /><circle cx="13.5" cy="6.5" r=".9" fill="var(--panel)" /><path d="M10.8 8.3h2.4L12 9.6z" fill="#e8a33d" /></> },
};
const systems = Object.keys(osLogos) as DesktopOs[];

function thisSystem(): DesktopOs {
  // userAgentData is newer and exact (Chromium); the user agent string covers Safari and Firefox.
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.userAgent;
  return /win/i.test(platform) ? "windows" : /mac|iphone|ipad/i.test(platform) ? "mac" : "linux";
}

/** "Open on your computer": one command (app/open) that opens this phone in its own window. */
export function DesktopPopover({ id, onClose }: { id: string; onClose: () => void }) {
  // This opens only after a click, so the first render is always in the browser.
  const [os, setOs] = useState(thisSystem);
  const origin = window.location.origin;
  const command = os === "windows"
    ? `powershell -ExecutionPolicy Bypass -c "irm ${origin}/open/${id}.ps1 | iex"`
    : `curl -fsSL ${origin}/open/${id}.sh | sh`;

  return <ToolPopover title="Open in its own window" onClose={onClose}>
    <p className={s.lead}>Faster video. Paste this in {osLogos[os].app}.</p>
    <div className={s.systems} role="group" aria-label="Your system" style={{ "--at": systems.indexOf(os) } as React.CSSProperties}>
      {systems.map(name => <button key={name} type="button" aria-pressed={os === name} onClick={() => setOs(name)}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{osLogos[name].icon}</svg>{osLogos[name].label}
      </button>)}
    </div>
    <div className={s.command}><code key={command} title={command}>{command}</code></div>
    <ToolPopoverMain><CopyButton key={os} text={command} label="Copy command" toast="Command copied" /></ToolPopoverMain>
  </ToolPopover>;
}
