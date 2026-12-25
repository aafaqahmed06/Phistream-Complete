import Link from "next/link";
import { apply } from "@/lib/studio-home/content";
import { Star } from "./Logo";
import { Words } from "./Words";

/** The closing call to action: one very large button and what happens after it. */
export function SiteApply() {
  return (
    <section id="contact" className="sec paper apply" data-bg="#ECE9DF" data-fg="#2A201A">
      <h2 className="xl lift-text"><Words text={apply.heading} /></h2>
      <Link className="go" href={apply.href}>
        <i />
        <Star />
        <b>
          <span className="roll">
            <span>{apply.button}</span>
            <span aria-hidden="true">{apply.button}</span>
          </span>
        </b>
      </Link>
      <ol>
        {apply.steps.map((text) => <li key={text}>{text}</li>)}
      </ol>
    </section>
  );
}
