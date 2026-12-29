import type { Metadata } from "next";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { TensionRule } from "@/components/strings/TensionRule";
import { ContactForm } from "@/components/contact/ContactForm";
import { AssistantChat } from "@/components/assistant/AssistantChat";
import { CopyEmail } from "@/components/layout/CopyEmail";
import { FooterClocks } from "@/components/layout/FooterClocks";
import { ButtonLink } from "@/components/ui/Button";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with CodeNicely for a free strategy call. Email, phone, or book a meeting.",
  alternates: { canonical: "/contact" },
};

/** Official WhatsApp link from the current /contact page ("Quick Questions"). */
const WHATSAPP = "https://wa.me/918109109457";

export default function ContactPage() {
  return (
    <>
      <PageHeader
        scene="door"
        title={
          <>
            Let&rsquo;s Build Something <span className="mark" data-draw>Amazing</span>
          </>
        }
        intro="Ready to turn your idea into reality? We’re here to help founders launch products that matter."
      />

      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page grid-page gap-y-16">
          <div className="col-span-full border-t border-[var(--rule-strong)] pt-10 lg:col-span-7">
            <ContactForm />
          </div>

          <aside className="col-span-full lg:col-span-4 lg:col-start-9" aria-label="Other ways to reach us">
            <div className="border-t border-[var(--rule-strong)] pt-10">
              <h2 className="t-label">Prefer to talk first?</h2>
              <p className="t-display text-display-s mt-4">Book a free 30-minute strategy call.</p>
              <div className="mt-6">
                <ButtonLink href={site.booking}>Start a Conversation</ButtonLink>
              </div>
            </div>

            <dl className="mt-12 space-y-8">
              <div>
                <dt className="t-note text-[var(--on-surface-2)]">Email</dt>
                <dd className="mt-2">
                  <CopyEmail email={site.email} />
                </dd>
              </div>
              {site.phones.map((p) => (
                <div key={p.label}>
                  <dt className="t-note text-[var(--on-surface-2)]">{p.label === "US" ? "United States" : "India"}</dt>
                  <dd className="mt-2">
                    <a href={p.href} className="link-u inline-flex items-center gap-2 text-lead">
                      <Phone size={16} strokeWidth={1.5} aria-hidden />
                      {p.display}
                    </a>
                    {p.label === "US" && <p className="t-note mt-1 text-[var(--on-surface-2)]">{p.note}</p>}
                  </dd>
                </div>
              ))}
              <div>
                <dt className="t-note text-[var(--on-surface-2)]">Quick questions</dt>
                <dd className="mt-2">
                  <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-2">
                    <MessageCircle size={16} strokeWidth={1.5} aria-hidden />
                    WhatsApp chat
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
              <div>
                <dt className="t-note text-[var(--on-surface-2)]">Our office</dt>
                <dd className="mt-2">
                  <address className="not-italic text-[var(--on-surface-2)]">
                    {site.address.lines.map((l) => (
                      <span key={l} className="block">
                        {l}
                      </span>
                    ))}
                  </address>
                </dd>
              </div>
              <div>
                <dt className="t-note text-[var(--on-surface-2)]">Local time</dt>
                <dd className="mt-2">
                  <FooterClocks />
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section data-surface="bone-2" className="section-y" aria-labelledby="ask-title">
        <div className="container-page mb-12">
          <TensionRule />
        </div>
        <div className="container-page grid-page gap-y-10">
          <div className="col-span-full lg:col-span-4">
            <p className="t-label">Not sure what to ask for?</p>
            <h2 data-voice="words" id="ask-title" className="t-display text-display-m mt-4">
              Ask first, then decide.
            </h2>
            <p className="mt-4 text-[var(--on-surface-2)]">
              The assistant answers from this website&rsquo;s own pages. It can draft a brief from what you tell it, which you check and send
              yourself, or not at all.
            </p>
          </div>
          <div className="col-span-full lg:col-span-7 lg:col-start-6">
            <AssistantChat variant="inline" />
          </div>
        </div>
      </section>
    </>
  );
}
