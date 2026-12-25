import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { hero, how, what, where, who } from "@/lib/studio-home/content";
import { HomeMotion } from "./HomeMotion";
import { SiteApply } from "./SiteApply";
import { SiteFooter, type SiteFooterProps } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { Letters, Words } from "./Words";
import "./studio-home.css";

const BROWN = { "data-bg": "#2A201A", "data-fg": "#ECE9DF" };
const PAPER = { "data-bg": "#ECE9DF", "data-fg": "#2A201A" };

/**
 * The home page. Server-rendered; HomeMotion animates it after hydration.
 * Section ids match the links used across the site (/#what, /#work, /#approach,
 * /#studio, /#contact).
 */
export function StudioHome({ email, socialLinks }: Pick<SiteFooterProps, "email" | "socialLinks">) {
  return (
    <HomeMotion className="sh">
      <SiteHeader home />

      <main id="main">
        <section id="top" className="hero" {...BROWN}>
          <div className="stage">
            <div className="poster">
              <Image src="/home/hero.jpg" alt="The Phi logo in off-white with a gold star over the i" fill sizes="100vw" />
            </div>
            <canvas className="gl" aria-hidden="true" />
            <div className="foot two">
              <h1>
                {hero.lines.map((line) => (
                  <span key={line} className="m">
                    <span className="exit">
                      <span className="enter">{line}</span>
                    </span>{" "}
                  </span>
                ))}
              </h1>
              <div className="side">
                <p>{hero.note}</p>
                <button type="button" data-motion>Pause motion</button>
              </div>
            </div>
            <div className="flood">
              <p><Words text={hero.statement} /></p>
            </div>
          </div>
        </section>

        <section id="what" className="sec paper what" {...PAPER}>
          <div className="two">
            <h2 className="label">{what.label}</h2>
            <p className="lead lift-text"><Words text={what.lead} /></p>
          </div>
          <div className="list">
            {what.services.map((s) => (
              <Link key={s.slug} href={`/services#${s.slug}`} data-image={s.image}>
                <h3 className="lift-text"><Words text={s.title} /></h3>
                <p>{s.body}</p>
                {/* Touch screens get the picture in the row; a mouse gets the one that follows it. */}
                <Picture image={s.image} alt="" sizes="100vw" />
              </Link>
            ))}
          </div>
        </section>
        <div className="peek" aria-hidden="true">
          {what.services.map((s) => (
            <div key={s.slug} className="shot" data-shot={s.image}>
              <Image src={`/home/${s.image}.jpg`} alt="" fill sizes="380px" />
            </div>
          ))}
        </div>

        <section id="work" className="sec who" {...BROWN}>
          <div className="two">
            {who.map((w) => (
              <article key={w.image}>
                <Picture image={w.image} alt={w.alt} sizes="(max-width: 760px) 100vw, 50vw" />
                <h3 className="lift-text"><Words text={w.title} /></h3>
                <p>{w.body}</p>
                <Link className="lnk on" href={w.link.href}>
                  {w.link.label}
                  <span className="sr-only">: {w.title}</span>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="approach" className="how" aria-label="How we work">
          {how.map((s) => (
            <div key={s.title} className="pan" data-bg={s.bg} data-fg={s.fg} style={{ "--c": s.bg, "--f": s.fg } as CSSProperties}>
              <div className="in">
                <div className="two">
                  <p className="label">{s.label}</p>
                  <p className="t">{s.body}</p>
                </div>
                <h3 className="xl"><Letters text={s.title} /></h3>
              </div>
              <div className="shade" />
            </div>
          ))}
        </section>

        <section id="studio" className="where" {...BROWN}>
          <div className="stage">
            <canvas className="globe" role="img" aria-label="A dotted globe with a gold star on Islamabad" />
            <div className="head">
              <h2 className="label">{where.label}</h2>
              <p>
                {where.place}<br />
                It’s <span className="clock" suppressHydrationWarning>now</span> at the studio.
              </p>
            </div>
            <div className="veil" />
            <p className="xl"><Letters text={where.city} /></p>
          </div>
        </section>

        <SiteApply />
      </main>

      <SiteFooter email={email} socialLinks={socialLinks} motionToggle />
    </HomeMotion>
  );
}

function Picture({ image, alt, sizes }: { image: string; alt: string; sizes: string }) {
  return (
    <div className="pic">
      <div className="px">
        <Image src={`/home/${image}.jpg`} alt={alt} fill sizes={sizes} />
      </div>
    </div>
  );
}
