import type { Metadata } from "next";
import { getHomeContent } from "@/lib/api";
import { shareImage } from "@/lib/site";
import type { Doc } from "@/lib/content";
import { SiteCta, SiteFooter, SiteNav } from "./SiteChrome";
import { Star } from "./studio-home/Logo";
import { Button } from "./ui/Button";
import { Eyebrow } from "./ui/Eyebrow";

export function docMetadata(page: Doc, path: string): Metadata {
  return {
    title: page.name,
    description: page.lead,
    alternates: { canonical: path },
    openGraph: {
      title: `${page.name} — Phistreams`,
      description: page.lead,
      url: path,
      type: "website",
      siteName: "Phistreams",
      images: [shareImage],
    },
  };
}

/**
 * Every inner page: services, the two tracks, case studies, how we work,
 * careers and the legal pages. Same structure as /apply.
 *
 *   ink     cream       cream      ink
 *   intro   sections    CTA band   footer
 */
export async function DocPage({ page }: { page: Doc }) {
  const home = await getHomeContent();

  return (
    <>
      <SiteNav />
      <main id="main">
        <section className="surface-ink pb-16 pt-40 md:pb-24 md:pt-48">
          <div className="container-x">
            <Eyebrow tone="gold-on-ink">{page.eyebrow}</Eyebrow>
            <h1 className="mt-6 max-w-[18ch] font-display text-display-xl font-light text-cream">
              {page.title}
            </h1>
            <p className="mt-8 max-w-[52ch] text-body-l text-cream/80">
              {page.lead}
            </p>
          </div>
        </section>

        <section className="surface-cream section-y">
          <div className="container-x">
            {page.sections.map((section) => (
              <section
                key={section.heading}
                id={section.id}
                className="grid scroll-mt-28 grid-cols-12 gap-x-4 md:gap-x-8 gap-y-5 border-t border-taupe/40 py-12 last:border-b"
              >
                <div className="col-span-12 md:col-span-5">
                  {section.eyebrow ? (
                    <Eyebrow tone="on-cream" className="mb-4">
                      {section.eyebrow}
                    </Eyebrow>
                  ) : null}
                  <h2 className="font-display text-display-m text-ink">
                    {section.heading}
                  </h2>
                </div>

                <div className="col-span-12 space-y-5 md:col-span-7">
                  {section.body.map((p) => (
                    <p key={p} className="max-w-[60ch] text-body text-ink/70">
                      {p}
                    </p>
                  ))}
                  {section.points?.length ? (
                    <ul className="max-w-[60ch] space-y-3">
                      {section.points.map((point) => (
                        <li key={point} className="flex gap-3 text-body text-ink">
                          <span aria-hidden="true" className="mt-[0.4em] w-3.5 shrink-0 [&_.star]:fill-gold-deep">
                            <Star />
                          </span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {section.link ? (
                    <div className="pt-2">
                      <Button
                        href={section.link.href}
                        variant="ghost-light"
                        arrow
                      >
                        {section.link.label}
                      </Button>
                    </div>
                  ) : null}
                </div>
              </section>
            ))}
          </div>
        </section>

        {page.cta === false ? null : <SiteCta />}
      </main>
      <SiteFooter email={home?.contact.email} socialLinks={home?.socialLinks} />
    </>
  );
}
