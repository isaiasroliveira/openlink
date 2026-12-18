import type { CSSProperties } from "react";
import type { SocialLink } from "../types/profile";
import { SocialIconView } from "./SocialIcon";

interface SocialCardProps {
  link: SocialLink;
  index: number;
  variant?: "primary" | "secondary";
}

export function SocialCard({ link, index, variant = "secondary" }: SocialCardProps) {
  const isPrimary = variant === "primary";

  return (
    <a
      className={isPrimary ? "social-pill" : "social-card"}
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ "--delay": `${index * 70 + 180}ms` } as CSSProperties}
    >
      <span className="social-icon" aria-hidden="true">
        <SocialIconView name={link.icon} />
      </span>
      <span className="social-copy">
        <strong>{link.label}</strong>
        {link.caption && (
          <>
            {" "}
            <small>{link.caption}</small>
          </>
        )}
      </span>
      {!isPrimary && (
        <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )}
      {" "}
      <span className="sr-only">(abre em nova aba)</span>
    </a>
  );
}
