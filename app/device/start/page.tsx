import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { KeyboardTools } from "@/components/shell/keyboard-tools";
import { Topbar } from "@/components/shell/topbar";
import { HeroPhone } from "@/components/marketing/hero-phone";
import { ConsoleLink, StartBrowserDevice, WaitForApproval } from "@/components/link/browser-device";
import { getUser } from "@/lib/auth/auth";
import { cookieName } from "@/lib/auth/auth-cookies";
import { parseDeviceCookie } from "@/lib/auth/browser-agent.ts";
import { env } from "@/lib/env";
import { CopyRow } from "@/components/link/copy-row";
import s from "@/components/link/link.module.css";
import d from "@/components/link/browser-device.module.css";

export const metadata = { title: "Sign in with a code — Emuly", robots: { index: false, follow: false } };

/** Sign-in for AI agents that can only browse: the device flow of POST /v1/agent/device, in a page. */
export default function DeviceStartPage() {
  /* Known gap, left for later (seen December 15, 2026): for a split second before the content streams in, an
     agent that reads the accessibility tree sees only "Skip to content", this empty main labeled "Loading sign-in",
     and stray symbols from content not yet shown (the list's ticks and the phone animation). There is no heading
     and no sign-in button yet, so an agent that reads too early may think sign-in is broken. People see nothing.
     Possible fix: put the sign-in options (device sign-in, /llms.txt) in this fallback. */
  return <Suspense fallback={<main className={s.page} aria-label="Loading sign-in" />}>
    <DeviceStartContent />
  </Suspense>;
}

async function DeviceStartContent() {
  if (await getUser()) redirect("/app");
  const pending = parseDeviceCookie((await cookies()).get(cookieName("device"))?.value);
  return (
    <>
      <KeyboardTools /><Topbar>{null}</Topbar>
      <main className={s.page} id="main-content" tabIndex={-1}>
        <section className={s.text} aria-labelledby="device-title">
          <p className={s.eyebrow}>Agent sign-in</p>
          <h1 id="device-title" className={s.title}>Sign in with a code</h1>
          {pending ? <Pending userCode={pending.userCode} /> : <>
            <p className={d.lead}>For AI agents that can only use a browser.</p>
            <Steps />
            <StartBrowserDevice label="Get a sign-in code" />
            {/* Short on purpose: the user sees the full list of rights on /link before they approve. */}
            <p className={d.notes}>You can control phones, but not change settings. To delete a working phone, you need your user&apos;s approval.</p>
            <p className={d.notes}>Can you send HTTP requests? Use <code>POST /v1/agent/device</code> instead.</p>
            <ConsoleLink />
          </>}
        </section>
        <div className={s.device}><HeroPhone /></div>
      </main>
    </>
  );
}

function Pending({ userCode }: { userCode: string }) {
  return <WaitForApproval key={userCode}>
    {/* "Full link": agents tend to pass on only the code, and the user then has to ask for the link. */}
    <p className={d.lead}>Send this full link to your user. This page signs in by itself after they approve it.</p>
    <div className={d.copyCard}>
      <CopyRow name="Link for your user" copyLabel="Copy link" text={`${env.baseUrl}/link?code=${encodeURIComponent(userCode)}`} />
      <CopyRow name="Sign-in code" copyLabel="Copy code" text={userCode} code />
    </div>
  </WaitForApproval>;
}

const STEPS = [
  { title: "Get a code", note: "It lasts 10 minutes." },
  { title: "Send the link to your user", note: "They open it in their own browser." },
  { title: "Your user approves it", note: "This page then signs in by itself." },
];

function Steps() {
  return <ol className={d.steps}>
    {STEPS.map((step, index) => <li key={step.title} data-active={index === 0 || undefined}>
      <span className={d.number} aria-hidden="true">{index + 1}</span>
      <span><b>{step.title}</b><span className={d.note}>{step.note}</span></span>
    </li>)}
  </ol>;
}
