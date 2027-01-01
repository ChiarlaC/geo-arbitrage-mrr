import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPrice, loadPricingData } from "@/lib/data";
import PriceCard from "@/components/PriceCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedLinks from "@/components/RelatedLinks";

interface PageProps {
  params: Promise<{
    service: string;
    country: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { service, country } = await params;
  const data = getPrice(service, country);

  if (!data) {
    return {
      title: "Price Not Found",
      description: "Subscription price information not available.",
    };
  }

  const title = `${data.service} ${data.country} Price 2026: $${data.priceUSD.toFixed(2)}/mo — ${data.savingsPercent.toFixed(0)}% Cheaper Than US`;
  const description = `${data.service} in ${data.country} costs $${data.priceUSD.toFixed(2)}/mo — ${data.savingsPercent.toFixed(0)}% cheaper than the US price. Updated June 2026. Step-by-step VPN guide to get this price today.`;

  const serviceSlug = service;
  const countrySlug = country;

  return {
    title,
    description,
    alternates: {
      canonical: `https://subpricing.com/${serviceSlug}/${countrySlug}`,
    },
  };
}

export async function generateStaticParams() {
  const pricingData = await loadPricingData();
  
  return pricingData.map((item) => ({
    service: item.service.toLowerCase().replace(/\+/g, "-plus").replace(/\s+/g, "-"),
    country: item.country.toLowerCase(),
  }));
}

export default async function ServiceCountryPage({ params }: PageProps) {
  const { service, country } = await params;
  const data = getPrice(service, country);

  if (!data) {
    notFound();
  }

  const pricingData = await loadPricingData();

  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: data.service, href: `/${data.service.toLowerCase().replace(/\+/g, '-plus').replace(/\s+/g, '-')}` },
    { label: data.country, href: `/${data.service.toLowerCase().replace(/\+/g, '-plus').replace(/\s+/g, '-')}/${data.country.toLowerCase()}` }
  ];

  return (
    <div className="space-y-8">
      <Breadcrumbs items={breadcrumbItems} />

      <div>
        <h1>
          {data.service} Price in {data.country}
        </h1>
        <p className="text-gray-600 mt-2">
          Current pricing for {data.service} in {data.country}. Updated for 2026.
        </p>
      </div>

      {["netflix", "spotify", "youtube-premium", "disney-plus", "tidal", "canva-pro"].includes(service) && (
        <div className="bg-primary-50/60 border border-primary-200/60 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-gray-900">Want the full step-by-step setup guide?</p>
            <p className="text-gray-600 text-sm mt-1">VPN setup, billing address tips, and payment methods that work — all in one place.</p>
          </div>
          <Link
            href={`/guide/${service}`}
            className="shrink-0 text-sm font-semibold text-primary-600 border border-primary-400 rounded-lg px-5 py-2.5 hover:bg-primary-50"
          >
            Read the Full Guide →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <PriceCard data={data} />

          <div className="bg-white border border-gray-300 p-6 mt-6">
            <h3 className="font-semibold mb-3">How to Get This Price</h3>
            <ol className="list-decimal pl-5 space-y-2">
              <li>Sign up for a VPN service (we recommend NordVPN)</li>
              <li>Connect to a server in {data.country}</li>
              <li>Visit the {data.service} website</li>
              <li>Sign up using a local payment method</li>
              <li>Enjoy your subscription at the local price</li>
            </ol>
          </div>

          <div className="bg-gray-50 border border-gray-300 p-6 mt-6">
            <h3 className="font-semibold mb-3">Why Prices Vary by Country</h3>
            <p className="mb-3">
              Subscription services adjust prices based on local purchasing power, competition, and market conditions.
              This is why you can save up to {data.savingsPercent.toFixed(1)}% by subscribing from {data.country}.
            </p>
            <p>
              Note: You must maintain a VPN connection during signup, but can usually watch without VPN after.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-gray-300 p-6">
            <h3 className="font-semibold mb-3">Key Insights</h3>
            <ul className="space-y-3">
              <li className="flex items-center">
                <span className="inline-block w-3 h-3 bg-accent mr-2"></span>
                Save ${(data.priceUSD * 12 * (data.savingsPercent / 100)).toFixed(2)} per year
              </li>
              <li className="flex items-center">
                <span className="inline-block w-3 h-3 bg-accent mr-2"></span>
                {data.savingsPercent > 70 ? "Extreme" : data.savingsPercent > 40 ? "High" : "Moderate"} savings tier
              </li>
              <li className="flex items-center">
                <span className="inline-block w-3 h-3 bg-accent mr-2"></span>
                VPN required for activation
              </li>
            </ul>
          </div>

          <RelatedLinks currentService={data.service} currentCountry={data.country} allData={pricingData} />
        </div>
      </div>
    </div>
  );
}
