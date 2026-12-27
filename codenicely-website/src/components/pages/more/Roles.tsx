import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import type { Role } from "@/content/pagesMore";
import styles from "./careers.module.css";

const apply = (email: string, role: Role) =>
  `mailto:${email}?subject=${encodeURIComponent(`Application - ${role.title}`)}&body=${encodeURIComponent(
    `Hello CodeNicely team,\n\nI'd like to apply for the ${role.title} role (${role.department}, ${role.location}).\n\nName:\nPhone:\nLinkedIn / portfolio:\nYears of experience:\n\nPlease find my resume attached.\n`,
  )}`;

/**
 * The roles as an index the visitor can open one at a time: title, team and
 * experience on the row; the description, skills and a way to apply inside.
 * Applying opens the visitor's own email with the role in the subject, the
 * same route the current careers page uses.
 */
export function Roles({ roles, email }: { roles: Role[]; email: string }) {
  return (
    <div className={styles.roles}>
      <div className={styles.rolesHead} aria-hidden>
        <span className="t-note">Role</span>
        <span className="t-note">Team</span>
        <span className="t-note">Experience</span>
        <span />
      </div>
      {roles.map((r, i) => (
        <details key={r.title} className={styles.role} data-reveal style={{ ["--reveal-delay" as string]: i * 60 }}>
          <summary className={styles.roleRow}>
            <span className="t-display text-display-s">{r.title}</span>
            <span className={styles.roleMeta}>{r.department}</span>
            <span className={styles.roleMeta}>{r.experience}</span>
            <Plus size={22} strokeWidth={1.5} aria-hidden className={styles.roleIcon} />
          </summary>
          <div className={styles.roleBody}>
            <div>
              <p className="text-lead measure">{r.description}</p>
              <p className="t-note mt-6 text-[var(--on-surface-2)]">
                {r.type} · {r.location} · Office-based
              </p>
            </div>
            <div>
              <p className="t-note mb-3 text-[var(--on-surface-2)]">Skills</p>
              <ul className={styles.skills}>
                {r.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <ButtonLink href={apply(email, r)} className="mt-8" aria-label={`Apply for ${r.title} by email`}>
                Apply by email
              </ButtonLink>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
