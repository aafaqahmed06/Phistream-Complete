import { getHomeContent } from "@/lib/api";
import { contactEmail } from "@/lib/studio-home/content";
import { siteUrl } from "@/lib/site";
import { StudioHome } from "@/components/studio-home/StudioHome";

/** Matches the backend Cache-Control max-age. */
export const revalidate = 60;

export default async function Home() {
  const home = await getHomeContent();

  // Who the site is about, for search engines: name, address, contact, profiles.
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Phistreams",
    url: siteUrl,
    logo: `${siteUrl}/icon.svg`,
    email: home?.contact.email ?? contactEmail,
    description:
      "A studio for creators and founders. Funnels, operations, identity and scaling.",
    address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
    ...(home?.socialLinks?.length ? { sameAs: home.socialLinks.map((s) => s.url) } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so no value can close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }}
      />
      <StudioHome email={home?.contact.email} socialLinks={home?.socialLinks} />
    </>
  );
}
