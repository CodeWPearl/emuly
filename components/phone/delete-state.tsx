import Link from "next/link";
import type { PhoneDeleteRequest } from "@/lib/data/phone-deletions";
import type { Phone } from "@/lib/phone/phones";
import { DeleteRequestView } from "@/components/phone/delete-request-view";
import s from "@/components/link/link.module.css";

export function State({ eyebrow, title, message, state, consoleLink = false }: {
  eyebrow: string; title: string; message: string; state: string;
  /** For a final state: nothing is left to do here. */
  consoleLink?: boolean;
}) {
  return <>
    <p className={s.eyebrow} data-state={state}>{eyebrow}</p>
    <h1 id="delete-title" className={s.title}>{title}</h1>
    <p className={s.sub}>{message}</p>
    {consoleLink && <p className={s.console}><Link href="/app">Go to console <span aria-hidden="true">→</span></Link></p>}
  </>;
}

/** The text side of the delete page, for each state of the request. */
export function DeleteState({ request, token, phone, apps }: {
  request: Pick<PhoneDeleteRequest, "status"> | null; token?: string; phone?: Pick<Phone, "name" | "state">; apps: number | null;
}) {
  if (!request) {
    return <State consoleLink eyebrow="Deletion link" title="This link is not valid" state="expired"
      message="Ask your agent for a new deletion link." />;
  }
  if (request.status === "done" || (request.status === "pending" && !phone)) {
    return <State consoleLink eyebrow="Deleted" title="Phone deleted" state="deleted"
      message="The codespace and its data are gone. Your agent will see the result on its next check." />;
  }
  if (request.status === "denied") {
    return <State consoleLink eyebrow="Kept" title="Phone kept" state="kept"
      message={`${phone?.name ?? "This phone"} was not deleted.`} />;
  }
  if (request.status === "expired") {
    return <State consoleLink eyebrow="Expired" title="This request expired" state="expired"
      message="Deletion links last 10 minutes. Ask your agent for a new one." />;
  }
  if (request.status === "approved") {
    return <State eyebrow="Deleting" title="Deletion in progress" state="deleted"
      message="The phone is being removed. Refresh in a moment." />;
  }
  if (!phone || !token) {
    return <State consoleLink eyebrow="Deletion link" title="This link is not valid" state="expired"
      message="Ask your agent for a new deletion link." />;
  }
  return <DeleteRequestView token={token} name={phone.name} state={phone.state} apps={apps} />;
}
