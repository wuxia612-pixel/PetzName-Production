import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { site } from "@/lib/site";

type Section = { title: string; content: React.ReactNode; id?: string };
export function LegalPage({ eyebrow, title, intro, updatedAt = "July 12, 2026", sections }: { eyebrow: string; title: string; intro: string; updatedAt?: string; sections: Section[] }) {
  return <main className="legal-page"><Container><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="lead">{intro}</p><p className="legal-updated">Last updated: {updatedAt}</p><div className="legal-content">{sections.map((section) => <section key={section.title} id={section.id}><h2>{section.title}</h2><div>{section.content}</div></section>)}</div><p className="legal-back"><Link href="/">Return to the pet name generator</Link></p></Container></main>;
}
export const siteEmail = <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>;
