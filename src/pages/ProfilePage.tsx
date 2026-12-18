import { useEffect, useRef, useState } from "react";
import { profile } from "../config/profile";
import type { Profile } from "../types/profile";
import { SocialCard } from "../components/SocialCard";

export function ProfilePage({ data = profile }: { data?: Profile }) {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const nameParts = data.name.trim().split(/\s+/).filter(Boolean);
  const fullName = nameParts.join(" ");
  const tag = data.tag?.trim();
  const [primaryLink, ...secondaryLinks] = data.links;

  useEffect(() => {
    document.title = `${data.name} | Links`;
  }, [data.name]);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  function notify(text: string) {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(""), 2400);
  }

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${data.name} | Links`,
          text: `Acesse os links de ${data.name}.`,
          url: location.href,
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(location.href);
        notify("Link copiado.");
      } else {
        notify("Não foi possível compartilhar.");
      }
    } catch (error) {
      const cancelled =
        typeof error === "object" && error !== null && "name" in error && error.name === "AbortError";
      if (!cancelled) notify("Não foi possível compartilhar.");
    }
  }

  return (
    <div className="profile-page">
      <a className="skip-link" href="#social-links">
        Ir para as redes sociais
      </a>
      <div className="profile-frame">
        <div className="profile-card">
          <div className="portrait-stage">
            <picture className="portrait-picture">
              <source
                type="image/webp"
                srcSet="/assets/eu-480.webp 480w, /assets/eu-900.webp 900w, /assets/eu-1440.webp 1440w"
                sizes="(max-width: 600px) 100vw, 440px"
              />
              <img
                src="/assets/eu.png"
                alt={`Retrato de ${fullName}`}
                width={1620}
                height={2880}
                decoding="async"
                fetchPriority="high"
              />
            </picture>
            <div className="portrait-blur portrait-blur-soft" aria-hidden="true" />
            <div className="portrait-blur portrait-blur-mid" aria-hidden="true" />
            <div className="portrait-blur portrait-blur-deep" aria-hidden="true" />
            <div className="portrait-shade" aria-hidden="true" />
            <div className="portrait-grain" aria-hidden="true" />
          </div>

          <main className="profile-shell" id="profile">
            <section className="profile-content" aria-labelledby="profile-name">
              {tag && (
                <div className="availability" data-testid="availability">
                  <span className="tag-dot" aria-hidden="true" />
                  <span>{tag}</span>
                </div>
              )}

              <div className="identity-block">
                <h1 id="profile-name">{fullName}</h1>
                <p className="eyebrow">{data.role}</p>
              </div>

              <div className="action-row" id="social-links">
                {primaryLink && <SocialCard link={primaryLink} index={0} variant="primary" />}
                <button
                  className={`share-button${primaryLink ? "" : " is-solo"}`}
                  type="button"
                  aria-label="Compartilhar esta página"
                  onClick={share}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="18" cy="5" r="2.5" />
                    <circle cx="6" cy="12" r="2.5" />
                    <circle cx="18" cy="19" r="2.5" />
                    <path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5" />
                  </svg>
                  {!primaryLink && <span>Compartilhar</span>}
                </button>
              </div>

              <div className="bio-card">
                <p className="bio">{data.bio}</p>
              </div>

              {(secondaryLinks.length > 0 || data.links.length === 0) && (
                <nav className="social-links" aria-label="Redes sociais">
                  {secondaryLinks.map((link, index) => (
                    <SocialCard key={link.url} link={link} index={index + 1} variant="secondary" />
                  ))}
                  {data.links.length === 0 && (
                    <p className="empty-links">Novos links serão publicados em breve.</p>
                  )}
                </nav>
              )}

              <footer className="profile-footer">
                <span>{data.location}</span>
                <span className="footer-sep" aria-hidden="true">
                  •
                </span>
                <span>© {new Date().getFullYear()}</span>
              </footer>
            </section>
          </main>
        </div>
      </div>

      <div className={`toast${message ? " is-visible" : ""}`} role="status" aria-live="polite">
        {message}
      </div>
    </div>
  );
}
