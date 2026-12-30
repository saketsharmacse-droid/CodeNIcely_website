import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import { AssistantChat } from "@/components/assistant/AssistantChat";
import { ContactForm } from "@/components/contact/ContactForm";
import { CopyEmail } from "@/components/layout/CopyEmail";
import { FooterClocks } from "@/components/layout/FooterClocks";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import styles from "./door.module.css";

/** Official WhatsApp link from the current /contact page ("Quick Questions"). */
const WHATSAPP = "https://wa.me/918109109457";

/**
 * /contact, "The open door". The words and the form are on a sunlit wall; the
 * door beside them opens as the form is filled in, and the other ways to reach
 * the team are in the hall behind it. The form is ordinary, flat and usable
 * before anything else has loaded. World: world/worlds/door.ts.
 */
export function DoorPage() {
  return (
    <World name="door" stills={["arrival", "form", "talk", "ask", "leave"]} className={styles.world}>
      <div data-beat="arrival" data-side="left">
        <PageHeader
          className={styles.head}
          title={
            <>
              Let&rsquo;s Build Something <span className="mark" data-draw>Amazing</span>
            </>
          }
          intro="Ready to turn your idea into reality? We’re here to help founders launch products that matter."
        />
      </div>

      <section data-surface="bone" data-beat="form" data-side="left" className={styles.formStop}>
        <div className={styles.form}>
          <ContactForm />
        </div>
      </section>

      <section data-surface="bone" className={styles.through}>
        <aside data-beat="talk" data-side="left" className={cn(stage.stop, stage.long)} aria-label="Other ways to reach us">
          <div data-hold className={stage.hold}>
            <div data-set="2.6" className={styles.words}>
              <h2 className={styles.ask}>Prefer to talk first?</h2>
              <p className={styles.claim}>Book a free <span className="whitespace-nowrap">30-minute</span> strategy call.</p>
              <div className={styles.go}>
                <ButtonLink href={site.booking}>Start a Conversation</ButtonLink>
              </div>
              <dl className={styles.ways}>
                <div className={styles.full}>
                  <dt>Email</dt>
                  <dd>
                    <CopyEmail email={site.email} />
                  </dd>
                </div>
                {site.phones.map((p) => (
                  <div key={p.label}>
                    <dt>{p.label === "US" ? "United States" : "India"}</dt>
                    <dd>
                      <a href={p.href} className="link-u inline-flex items-center gap-2 text-lead">
                        <Phone size={16} strokeWidth={1.5} aria-hidden />
                        {p.display}
                      </a>
                      {p.label === "US" && <p className="t-note mt-1 text-[var(--on-surface-2)]">{p.note}</p>}
                    </dd>
                  </div>
                ))}
                <div>
                  <dt>Quick questions</dt>
                  <dd>
                    <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-2">
                      <MessageCircle size={16} strokeWidth={1.5} aria-hidden />
                      WhatsApp chat
                      <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </dd>
                </div>
                <div className={styles.office}>
                  <dt>Our office</dt>
                  <dd>
                    <address className="not-italic">
                      {site.address.lines.map((l) => (
                        <span key={l} className="block">
                          {l}
                        </span>
                      ))}
                    </address>
                  </dd>
                </div>
                <div>
                  <dt>Local time</dt>
                  <dd>
                    <FooterClocks />
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </aside>
      </section>

      <section data-surface="carbon" data-beat="ask" data-side="left" className={styles.table} aria-labelledby="ask-title">
        <div className={styles.answer}>
          <p className={styles.ask}>Not sure what to ask for?</p>
          <h2 id="ask-title" className={styles.claim}>
            Ask first, then decide.
          </h2>
          <p>
            The assistant answers from this website&rsquo;s own pages. It can draft a brief from what you tell it, which you check and send
            yourself, or not at all.
          </p>
        </div>
        <div data-solid data-surface="bone" className={styles.chat}>
          <AssistantChat variant="inline" />
        </div>
      </section>
      <div data-surface="bone">
        <div data-beat="leave" className={styles.garden} />
      </div>
    </World>
  );
}
