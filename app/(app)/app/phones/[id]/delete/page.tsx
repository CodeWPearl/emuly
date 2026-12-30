import { Suspense } from "react";
import { requireUser } from "../../../../../../lib/auth/auth";
import { asyncDb } from "../../../../../../lib/data/async-db";
import { getPhoneDeleteRequestByToken } from "../../../../../../lib/data/phone-deletions";
import { runnerApps } from "../../../../../../lib/phone/phone-runner";
import { findPhone, type Phone } from "../../../../../../lib/phone/phones";
import { DeleteState, State } from "@/components/phone/delete-state";
import { KeyboardTools } from "@/components/shell/keyboard-tools";
import { Topbar } from "@/components/shell/topbar";
import { DeletePhoneArt } from "@/components/phone/delete-phone-art";
import s from "@/components/link/link.module.css";

export const metadata = { title: "Delete phone — Emuly" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ request?: string | string[] }>;
};

export default function DeletePhonePage(props: Props) {
  return <Suspense fallback={<main className={s.page} aria-label="Loading deletion request" />}>
    <DeletePhoneContent {...props} />
  </Suspense>;
}

async function DeletePhoneContent({ params, searchParams }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const { request: raw } = await searchParams;
  const rawToken = Array.isArray(raw) ? raw[0] : raw;
  const request = rawToken ? await getPhoneDeleteRequestByToken(asyncDb(), rawToken, user.id) : null;
  const phone = request ? await findPhone(user.id, request.phoneId) : undefined;
  const apps = phone ? await installedCount(user.id, phone) : null;
  return (
    <>
      <KeyboardTools />
      <Topbar breadcrumb={phone ? ["Phones", phone.name] : ["Phones"]}>{null}</Topbar>
      <main className={s.page} id="main-content" tabIndex={-1}>
        <section className={s.text} aria-labelledby="delete-title">
          {user.authKind === "agent"
            ? <State eyebrow="Browser only" title="Open this link in a browser" state="denied"
                message="Agent keys cannot approve a phone deletion. Ask the user to open the link." />
            : <DeleteState request={request} token={rawToken} phone={phone} apps={apps} />}
        </section>
        <div className={s.device}><DeletePhoneArt name={phone?.name ?? "your phone"} /></div>
      </main>
    </>
  );
}

async function installedCount(userId: number, phone: Phone) {
  if (phone.state !== "running" || phone.android_state !== "ready") return null;
  try {
    const response = await runnerApps(userId, phone.id, "/apps", { method: "GET" });
    if (!response.ok) return null;
    const value: unknown = await response.json();
    const apps = value && typeof value === "object" ? (value as Record<string, unknown>).apps : undefined;
    return Array.isArray(apps) ? apps.length : null;
  } catch { return null; }
}
