import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { SharedShortlist } from "@/components/landing/SharedShortlist";

export const metadata: Metadata = {
  title: "Help choose a pet name",
  description: "A shared shortlist of pet name ideas. Pick your favourite and send it back.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/shortlist" },
};

export default function ShortlistPage() {
  return <main className="legal-page shortlist-page"><Container><SharedShortlist /></Container></main>;
}
