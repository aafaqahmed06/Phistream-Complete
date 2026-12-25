import Link from "next/link";
import { contactEmail, footer } from "@/lib/studio-home/content";
import { Star } from "./Logo";

export interface SiteFooterProps {
  /** From the backend; the static address is used when it is unavailable. */
  email?: string | null;
  socialLinks?: { label: string; url: string }[] | null;
  /** The home page adds the switch that pauses its animations. */
  motionToggle?: boolean;
}

export function SiteFooter({ email, socialLinks, motionToggle = false }: SiteFooterProps) {
  const mail = email ?? contactEmail;
  return (
    <footer className="end" data-bg="#2A201A" data-fg="#ECE9DF">
      <div className="tape">
        {[0, 1, 2, 3].map((copy) => (
          <span key={copy} aria-hidden={copy > 0 || undefined}>
            {footer.phrases.map((phrase) => (
              <span key={phrase}>{phrase}<Star /></span>
            ))}
          </span>
        ))}
      </div>
      <div className="two cols">
        <p className="big">{footer.line}</p>
        <div>
          <ul>
            {footer.services.map((l) => (
              <li key={l.href}><Link className="lnk" href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
          <ul>
            <li><a className="lnk" href={`mailto:${mail}`}>{mail}</a></li>
            <li>{footer.place}</li>
            {(socialLinks ?? []).map((s) => (
              <li key={s.url}><a className="lnk" href={s.url} rel="noopener">{s.label}</a></li>
            ))}
            <li><Link className="lnk" href="/careers">Careers</Link></li>
          </ul>
        </div>
      </div>
      <div className="low">
        <span>{footer.copyright}</span>
        {motionToggle ? <button type="button" data-motion>Pause motion</button> : null}
        {footer.legal.map((l) => <Link key={l.href} className="lnk" href={l.href}>{l.label}</Link>)}
      </div>
    </footer>
  );
}
