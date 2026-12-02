import Link from "next/link";
import { Logo } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { RecoveryReview } from "@/components/recovery-client";

type AccountView = "account" | "client";

export function RecoveryAccountLinks({ view }: { view: AccountView }) {
  return <>
    <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-6"><Logo /><Link href="/" className="text-sm underline underline-offset-4">Home</Link></header>
    <main id="main" className="mx-auto max-w-3xl space-y-6 px-5 pb-16 pt-6">
      <div className="space-y-3"><p className="text-sm font-semibold tracking-wide">4u Digital</p><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{view === "client" ? "Your consultation" : "Access your booking"}</h1><p>4u Digital consultations can be requested and managed inside BriefBooth.</p></div>
      <section aria-labelledby="booking-link-title" className="space-y-4 rounded-2xl border border-border p-5 sm:p-7">
        <h2 id="booking-link-title" className="text-xl font-semibold">Open your private booking link</h2>
        <p>Use the link saved after your request or included in your confirmation email. It shows your current status, your Google Meet link once confirmed, and your cancellation options.</p>
        <p>You do not need an account to request a 4u Digital consultation. These consultations use the private booking link rather than the account history.</p>
        <Button asChild><Link href="/book/4u-digital/">Request a consultation</Link></Button>
        <p className="text-sm">Lost your booking link? <a className="underline underline-offset-4" href="mailto:admin@customtechbuilt4u.com">Contact 4u Digital</a> from the email address used for your request.</p>
      </section>
      <section aria-labelledby="account-access-title" className="space-y-4 rounded-2xl border border-border p-5 sm:p-7">
        <h2 id="account-access-title" className="text-xl font-semibold">Consultant and client accounts</h2>
        <p>Sign in to manage your consultant page and Google Calendar connection, or view bookings linked to your client account.</p>
        <div className="flex flex-wrap gap-3"><Button asChild variant="outline"><Link href="/account/sign-in/">Sign in to your account</Link></Button><Button asChild variant="outline"><Link href="/client/?workspace=account">Open account bookings</Link></Button></div>
      </section>
      <section aria-labelledby="owner-access-title" className="space-y-4 rounded-2xl border border-border p-5 sm:p-7">
        <h2 id="owner-access-title" className="text-xl font-semibold">For the 4u Digital owner</h2>
        <p>Use your existing private owner key to review requests and manage current consultations. Your current consultation settings and business Calendar connection are separate from the consultant account workspace.</p>
        <Button asChild variant="outline"><Link href="/booking-review/">Review consultation requests</Link></Button>
      </section>
    </main>
    <footer className="mx-auto flex max-w-3xl flex-wrap gap-5 px-5 pb-8 text-sm"><Link href="/privacy/" className="underline">Privacy</Link><a href="mailto:admin@customtechbuilt4u.com" className="underline">Contact 4u Digital</a></footer>
  </>;
}

export function RecoveryStudio() {
  return <RecoveryReview />;
}
