import Link from "next/link";
import type { Metadata } from "next";
import { clinic } from "@/lib/clinic";
import { treatments } from "@/lib/treatments";
import { pageMeta, JsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { CtaBand } from "@/components/ui/CtaBand";
import { ContactBlock } from "@/components/sections/ContactBlock";

const city = clinic.address.city;
const slug = city.toLowerCase().replace(/\s+/g, "-");

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    title: `Dentist in ${city} | ${clinic.name}`,
    absoluteTitle: true,
    description: `Looking for a dentist in ${city}? Family dentistry, root canals, implants, braces and oral surgery. Open daily, 10 AM–9:30 PM.`,
    path: `/dentist-in-${slug}`,
  });
}

const highlights = ["dental-implants", "root-canal-treatment", "dental-cleaning-and-scaling", "cosmetic-dentistry", "orthodontics-and-braces", "wisdom-tooth-removal"];

export default function LocalPage() {
  const list = highlights.map((s) => treatments.find((t) => t.slug === s)!).filter(Boolean);
  return (
    <>
      <JsonLd data={webPageJsonLd(`Dentist in ${city}`, `/dentist-in-${slug}`, `Dental clinic in ${city}`)} />
      <PageHero image="clinicRoom" eyebrow={`Dental clinic in ${city}`} title={`Your family dentist in ${city}.`} intro={`${clinic.name} cares for patients across ${city} and nearby areas — from routine check-ups and teeth cleaning to root canal treatment, implants and oral surgery.`} crumbs={[{ name: `Dentist in ${city}`, path: `/dentist-in-${slug}` }]}>
        <div className="mt-7 md:mt-10 flex flex-wrap gap-3">
          <Link href="/appointment" className="btn btn-primary">Book an appointment</Link>
          <a href={`tel:${clinic.phoneE164}`} className="btn btn-ghost">Call {clinic.phone}</a>
        </div>
      </PageHero>
      <section className="container-x pb-12 md:pb-20">
        <div className="prose-clinic max-w-3xl">
          <h2>Why patients in {city} choose us</h2>
          <p>Our clinic is led by Dr. C. Marudhamani, an oral & maxillofacial surgeon with 26 years of experience, together with general dentist Dr. M. Sri Arun Karthik. That means most treatments — simple or complex — can be planned and carried out in one place.</p>
          <p>We are open every day from 10 AM to 9:30 PM (closed on the 2nd and 4th Sundays), which makes it easier to fit a visit around work and school.</p>
          <h2>Treatments in {city}</h2>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => (
            <li key={t.slug}>
              <Link href={`/treatments/${t.slug}`} className="block h-full rounded-[var(--radius-card)] border border-line bg-white p-6 hover:shadow-[var(--shadow-lift)]">
                <h3 className="font-display text-xl">{t.name} in {city}</h3>
                <p className="mt-2 text-sm text-navy/60">{t.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="container-x pb-8"><ContactBlock /></section>
      <CtaBand />
    </>
  );
}
