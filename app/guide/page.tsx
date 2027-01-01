import Link from "next/link";
import { guides } from "@/lib/routes";

export const metadata = {
  title: "Subscription Guides | Subpricing",
  description: "Explore subscription guides by service. Check current pricing, availability, payment options and provider eligibility.",
  alternates: { canonical: "https://subpricing.com/guide" },
};

export default function GuidesPage() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-display font-semibold">Subscription Guides</h1>
      <p className="text-neutral-600">Explore guides for individual services. Pricing and eligibility may change; consult the provider before subscribing.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {guides.map(guide => (
          <Link key={guide.slug} href={"/guide/" + guide.slug} className="card block bg-white border border-neutral-200 rounded-xl p-6 hover:shadow-md">
            <h2 className="font-semibold text-lg">{guide.name}</h2>
            <span className="text-sm text-primary-600">Read guide</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
