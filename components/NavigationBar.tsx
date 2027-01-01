import Link from "next/link";
import { services, countries, guides } from "@/lib/routes";

type Item = { name: string; slug: string };
function Menu({ label, items, prefix }: { label: string; items: Item[]; prefix: string }) {
  return (
    <details className="relative group">
      <summary className="cursor-pointer list-none text-sm px-3 py-2 rounded-lg hover:bg-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500">
        {label} <span aria-hidden="true" className="text-xs">+</span>
      </summary>
      <div className="mt-1 md:absolute md:z-50 md:min-w-[210px] rounded-xl bg-white shadow-lg border border-neutral-200 p-2">
        {items.map(item => (
          <Link key={item.slug} href={prefix + item.slug} className="block px-3 py-2 text-sm rounded-lg hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500">
            {item.name}
          </Link>
        ))}
      </div>
    </details>
  );
}

export default function NavigationBar() {
  return (
    <nav aria-label="Main navigation" className="glass bg-white/60 backdrop-blur-md border-b border-white/20 relative z-40">
      <div className="container mx-auto px-4 py-4 flex flex-wrap items-start md:items-center justify-between gap-3">
        <Link href="/" className="text-xl font-display font-semibold tracking-tight py-2">Subpricing</Link>
        <div className="flex flex-wrap items-start gap-1 md:gap-2 w-full md:w-auto order-last md:order-none">
          <Link href="/" className="text-sm px-3 py-2 rounded-lg hover:bg-white/50">Dashboard</Link>
          <Menu label="Services" items={services} prefix="/" />
          <Menu label="Countries" items={countries} prefix="/country/" />
          <Link href="/ai-pricing" className="text-sm px-3 py-2 rounded-lg hover:bg-white/50">AI Pricing</Link>
          <Menu label="Guides" items={guides} prefix="/guide/" />
        </div>
        <a href="https://go.nordvpn.net/aff_c?offer_id=15&aff_id=143797" target="_blank" rel="noopener noreferrer sponsored" className="btn-primary bg-gradient-to-b from-primary-500 to-primary-600 text-white uppercase text-sm px-4 py-2">Get NordVPN</a>
      </div>
    </nav>
  );
}
