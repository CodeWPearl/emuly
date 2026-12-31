"use client";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { pollBrowserDevice, startBrowserDevice, type BrowserDevicePoll, type BrowserDeviceStart } from "@/app/actions/browser-device";
import l from "@/components/link/link.module.css";
import s from "@/components/link/browser-device.module.css";

const EMPTY: BrowserDeviceStart = { ok: false, message: "" };
const POLL_MS = 5_000;

/** The "Get a sign-in code" button. Success re-renders the page with the code. */
export function StartBrowserDevice({ label }: { label: string }) {
  const [state, start, starting] = useActionState(startBrowserDevice, EMPTY);
  return <>
    <form action={start} className={l.actions}>
      <button type="submit" className={`${l.primary} ${s.start}`} disabled={starting} aria-busy={starting || undefined}>
        {starting && <svg className={s.spin} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.2-8.56" /></svg>}
        {starting ? "Getting a code…" : label}
      </button>
    </form>
    {state.message && <p className={l.error} role="alert">{state.message}</p>}
  </>;
}

/** In every stage except "approved", which opens the console by itself. */
export function ConsoleLink() {
  return <p className={l.console}><Link href="/app">Go to console <span aria-hidden="true">→</span></Link></p>;
}

const ENDED: Record<Exclude<BrowserDevicePoll["status"], "pending" | "approved">, string> = {
  denied: "Your user denied this sign-in.",
  expired: "This code expired or was already used.",
  none: "This code expired or was already used.",
};

/** Checks every few seconds whether the user approved the code, then opens the console.
    `children` is the code and its instructions: they go away when the code is over. */
export function WaitForApproval({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<BrowserDevicePoll["status"]>("pending");
  useEffect(() => {
    if (status !== "pending") return;
    let stopped = false;
    const check = async () => {
      const next = await pollBrowserDevice().catch(() => ({ status: "pending" as const }));
      if (stopped) return;
      if (next.status === "approved") { stopped = true; clearInterval(timer); router.replace("/app"); }
      setStatus(next.status);
    };
    const timer = setInterval(() => { void check(); }, POLL_MS);
    return () => { stopped = true; clearInterval(timer); };
  }, [status, router]);
  if (status === "pending") return <>
    {children}
    <p className={s.waiting} role="status"><i aria-hidden="true" />Waiting for approval. The code lasts 10 minutes.</p>
    <ConsoleLink />
  </>;
  if (status === "approved") return <p className={l.foot} role="status">Approved. Opening the console…</p>;
  return <>
    <p className={l.error} role="alert">{ENDED[status]}</p>
    <StartBrowserDevice label="Get a new code" />
    <ConsoleLink />
  </>;
}
