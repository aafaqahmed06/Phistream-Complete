import { SiteApply } from "./studio-home/SiteApply";
import { SiteFooter as Footer, type SiteFooterProps } from "./studio-home/SiteFooter";
import { SiteHeader } from "./studio-home/SiteHeader";
import "./studio-home/studio-home.css";

/**
 * The header, closing call to action and footer for every page except the home
 * page, which renders the same three itself. Each sits in its own .sh wrapper
 * because their styles are scoped to it.
 */
export function SiteNav() {
  return <div className="sh"><SiteHeader /></div>;
}

export function SiteCta() {
  return <div className="sh"><SiteApply /></div>;
}

export function SiteFooter(props: Omit<SiteFooterProps, "motionToggle">) {
  return <div className="sh"><Footer {...props} /></div>;
}
