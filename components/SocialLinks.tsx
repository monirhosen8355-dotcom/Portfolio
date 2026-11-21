import { socialData } from "@/data/social";

type SocialIconName = (typeof socialData.links)[number]["icon"];
type SocialLinksProps = {
  variant: "contact" | "footer";
  order?: readonly (typeof socialData.links)[number]["name"][];
};

export function SocialIcon({ name }: { name: SocialIconName }) {
  switch (name) {
    case "facebook":
      return (
        <svg className="social-icon social-icon--facebook" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13.2 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8c-.3 0-1.4-.1-2.7-.1-2.7 0-4.5 1.7-4.5 4.7V10H6v3h3.3v8z" />
        </svg>
      );
    case "instagram":
      return (
        <svg className="social-icon social-icon--instagram" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle className="social-icon-dot" cx="17.6" cy="6.8" r="1" />
        </svg>
      );
    case "x":
      return (
        <svg className="social-icon social-icon--x" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.9 3H22l-6.8 7.8L23.2 21h-6.3L12 14.8 6.1 21H3l7.3-8.4L2.8 3h6.5l4.4 5.8zm-1.1 16h1.7L8.3 4.9H6.5z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg className="social-icon social-icon--linkedin" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5.2 8.6A2.2 2.2 0 1 0 5.2 4a2.2 2.2 0 0 0 0 4.6M3.3 10.3h3.8V21H3.3zm6.2 0h3.6v1.5h.1a4 4 0 0 1 3.6-2c3.9 0 4.6 2.5 4.6 5.8V21h-3.8v-4.8c0-1.2 0-2.8-1.8-2.8s-2.1 1.4-2.1 2.7V21H9.5z" />
        </svg>
      );
    case "youtube":
      return (
        <svg className="social-icon social-icon--youtube" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8M9.8 15.8V8.2l6.3 3.8z" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg className="social-icon social-icon--whatsapp" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.5 4.1 1.6 5.9L.2 24l6.5-1.7a11.8 11.8 0 0 0 5.4 1.3h.1c6.5 0 11.8-5.3 11.8-11.8a11.8 11.8 0 0 0-3.5-8.3M12.1 21.6h-.1a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.9 1 1-3.8-.3-.4a9.8 9.8 0 1 1 18.3-5c0 5.4-4.4 9.8-9.6 9.8m5.4-7.3c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.7-1.4-1.7-1.5-2-.2-.3 0-.4.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.1-.2-.5-.5-.4-.7-.4H8c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.1 3c.1.2 2 3.1 4.9 4.3.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4" />
        </svg>
      );
    case "telegram":
      return (
        <svg className="social-icon social-icon--telegram" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21.7 3.4 18.5 20c-.2 1.2-.9 1.5-1.9.9l-5.3-3.9-2.6 2.5c-.3.3-.6.6-1.2.6l.4-5.4 9.8-8.9c.4-.4-.1-.6-.6-.2L5 13.2l-5.1-1.6c-1.1-.3-1.1-1.1.2-1.6L20 2.3c.9-.3 1.8.2 1.7 1.1Z" />
        </svg>
      );
    case "email":
      return (
        <svg className="social-icon social-icon--email" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
          <path d="m3.5 6 8.5 7 8.5-7" />
        </svg>
      );
  }
}

export function SocialLinks({ variant, order }: SocialLinksProps) {
  const links = order
    ? order
        .map((name) => socialData.links.find((social) => social.name === name))
        .filter((social): social is (typeof socialData.links)[number] => social !== undefined)
    : socialData.links;

  return (
    <div className={`social-links social-links--${variant}`}>
      {links.map((social) => (
        <a
          className="social-link"
          href={social.href}
          key={social.name}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${social.name}: ${social.display}`}
          title={social.display}
        >
          <SocialIcon name={social.icon} />
          {variant === "contact" && (
            <span>{social.display}</span>
          )}
          {variant === "footer" && <span className="social-link-label">{social.name}</span>}
        </a>
      ))}
    </div>
  );
}
