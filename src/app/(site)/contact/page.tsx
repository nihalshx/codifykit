import JsonLd from "@/components/JsonLd";
import ContactView from "@/views/ContactView";
import { breadcrumbSchema, pageMeta, webPageSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";

const DESC = `Tell Codifykit about your business, project or college brief. Message us on WhatsApp at ${SITE.phone} or by email and we reply with a plan and a price.`;
export const metadata = pageMeta({ title: "Contact: start a project with Codifykit", description: DESC, path: "/contact" });

export default function Page() {
  return (
    <>
      <JsonLd data={[webPageSchema({ type: "ContactPage", path: "/contact", name: "Contact Codifykit", description: DESC }), breadcrumbSchema([["Home", "/"], ["Contact", "/contact"]])]} />
      <ContactView />
    </>
  );
}
