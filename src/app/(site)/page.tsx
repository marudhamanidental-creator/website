import Link from "next/link";
import { clinic, fullAddress } from "@/lib/clinic";
import { journey, specialties } from "@/lib/content";
import { treatments } from "@/lib/treatments";
import { pageMeta } from "@/lib/seo";
import { Hero } from "@/components/hero/Hero";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { AutoSlider } from "@/components/ui/AutoSlider";
import { treatmentPhoto } from "@/lib/stockPhotos";
import { CtaBand } from "@/components/ui/CtaBand";
import { DoctorCard } from "@/components/sections/DoctorCard";
import { Facilities } from "@/components/sections/Facilities";
import { Testimonials } from "@/components/sections/Testimonials";
import { Gallery } from "@/components/sections/Gallery";
import { ContactBlock } from "@/components/sections/ContactBlock";

export const metadata = pageMeta({
  title: `${clinic.name}, ${clinic.address.city} | Dentist & Oral Surgeon`,
  absoluteTitle: true,
  description: `Dental clinic in ${clinic.address.city} with an MDS oral & maxillofacial surgeon. Implants, root canals, braces and family dentistry. Open daily — book online.`,
  path: "/",
});

const featured = ["dental-implants", "root-canal-treatment", "clear-aligners", "wisdom-tooth-removal", "teeth-whitening", "pediatric-dentistry"]
  .map((s) => treatments.find((t) => t.slug === s)!)
  .filter(Boolean);

export default function HomePage() {
  return (
    <>
      <Hero trust={[...clinic.trust]} city={clinic.address.city} />

      {/* Introduction */}
      <section className="container-x grid gap-8 md:gap-14 py-14 md:py-36 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <Reveal>
          <PhotoSlot stock="chair" alt={`Inside ${clinic.name}`} label="Clinic interior" className="aspect-[16/10] sm:aspect-[4/5] lg:aspect-[5/6]" />
        </Reveal>
        <Reveal delay={0.1}>
          <SectionHeading
            eyebrow="Welcome"
            title={<>Unhurried dentistry, <span className="text-teal-ink">guided by experience.</span></>}
            intro={`${clinic.name} has cared for families in ${clinic.address.city} with a simple promise: listen first, explain clearly and treat gently.`}
          />
          <p className="mt-4 hidden max-w-xl leading-relaxed text-navy/65 sm:block md:mt-5">
            Led by an oral & maxillofacial surgeon with 26 years of experience, our team brings everyday care and complex procedures together under one roof — so you never have to start over somewhere new.
          </p>
          <Link href="/about" className="btn btn-ghost mt-7 md:mt-10">About the clinic</Link>
        </Reveal>
      </section>

      {/* Trust indicators */}
      <section aria-label="Why patients choose us" className="border-y border-line bg-white">
        <dl className="container-x grid grid-cols-3 divide-x divide-line py-6 md:py-14">
          {clinic.trust.map((t, i) => (
            <Reveal key={t.label} delay={i * 0.08} className="flex flex-col px-2 py-2 text-center first:pl-0 last:pr-0 md:px-10 md:py-6 md:text-left">
              <dt className="order-2 mt-1.5 text-[11px] leading-snug text-navy/60 md:mt-3 md:text-sm">{t.label}</dt>
              <dd className="font-display text-3xl font-light text-navy tabular md:text-6xl">
                {t.value}<span className="ml-1 text-sm text-champagne-ink md:ml-2 md:text-xl">{t.suffix}</span>
              </dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* Specialties — editorial list */}
      <section className="container-x py-14 md:py-36">
        <div className="grid gap-8 md:gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading eyebrow="Specialties" title={`Dental treatments in ${clinic.address.city}, from check-ups to oral surgery.`} intro="One clinic for the whole family, with surgical expertise when you need it." />
          </Reveal>
          <ul className="border-t border-line">
            {specialties.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.04}>
                <li>
                  <Link href={s.href} className="group grid grid-cols-[2rem_1fr_auto] items-baseline gap-3 border-b border-line py-4 md:grid-cols-[3rem_1fr_auto] md:gap-4 md:py-8 transition-colors hover:bg-white/60 md:px-4">
                    <span className="font-display text-sm text-champagne-ink tabular">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block font-display text-xl font-light text-navy md:text-3xl">{s.title}</span>
                      <span className="mt-1 block text-sm text-navy/60 md:mt-2 md:text-base">{s.text}</span>
                    </span>
                    <span aria-hidden className="text-xl text-navy/30 transition-transform duration-500 group-hover:translate-x-1 group-hover:text-navy">→</span>
                  </Link>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured treatments */}
      <section className="bg-white py-14 md:py-32">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end md:gap-8">
            <SectionHeading eyebrow="Featured treatments" title="Implants, root canals and braces, explained simply." />
            <Link href="/treatments" className="btn btn-ghost shrink-0">All 16 treatments</Link>
          </div>
          <AutoSlider className="mt-6 md:mt-14">
            {featured.map((t, i) => (
              <Reveal key={t.slug} delay={(i % 3) * 0.08} className="w-[82%] shrink-0 snap-start sm:w-auto">
                <Link href={`/treatments/${t.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-ivory transition-all duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-[var(--shadow-lift)]">
                  <PhotoSlot stock={treatmentPhoto[t.slug] ?? "checkup"} width={700} alt={t.name} className="aspect-[16/10] !rounded-none" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 80vw" />
                  <div className="flex flex-1 flex-col p-5 md:p-8">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-ink">{t.group}</span>
                    <h3 className="mt-2 font-display text-xl font-light text-navy md:mt-4 md:text-2xl">{t.name}</h3>
                    <p className="mt-2 flex-1 text-sm text-navy/60 md:mt-3 md:text-base">{t.summary}</p>
                    <span className="mt-4 text-sm font-medium text-navy md:mt-6">Learn more <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </AutoSlider>
        </div>
      </section>

      {/* Doctors */}
      <section className="container-x py-14 md:py-36">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end md:gap-8">
          <SectionHeading eyebrow="Your dentists" title={`Meet your dentists in ${clinic.address.city}.`} />
          <Link href="/doctors" className="btn btn-ghost shrink-0">View doctor profiles</Link>
        </div>
        <div className="mt-7 grid gap-8 md:mt-16 md:gap-20 lg:grid-cols-2 lg:gap-14">
          {clinic.doctors.map((d, i) => (
            <Reveal key={d.id} delay={i * 0.1}><DoctorCard doctor={d} /></Reveal>
          ))}
        </div>
      </section>

      {/* Technology & facilities */}
      <section className="bg-navy py-14 text-ivory md:py-32">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end md:gap-8">
            <SectionHeading light eyebrow="Technology & facilities" title="Precision you can feel, comfort you will notice." />
            <Link href="/technology" className="btn btn-light shrink-0">Explore technology</Link>
          </div>
          <div className="mt-8 md:mt-14"><Facilities dark /></div>
        </div>
      </section>

      {/* Patient journey */}
      <section className="container-x py-14 md:py-36">
        <SectionHeading eyebrow="Your visit" title="What to expect, step by step." align="center" />
        <ol className="relative mt-7 grid grid-cols-2 gap-x-4 gap-y-6 md:mt-16 md:grid-cols-3 md:gap-10 lg:grid-cols-6 lg:gap-6">
          <span aria-hidden className="absolute left-0 right-0 top-5 hidden h-px bg-champagne/50 lg:block" />
          {journey.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <li className="relative">
                <span className="relative z-10 flex size-8 items-center justify-center rounded-full bg-navy font-display text-xs text-ivory tabular ring-8 ring-ivory md:size-10 md:text-sm">{i + 1}</span>
                <h3 className="mt-3 font-display text-lg text-navy md:mt-6 md:text-xl">{s.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-navy/60 md:mt-2 md:text-sm">{s.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Gallery */}
      <section className="bg-white py-14 md:py-32">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end md:gap-8">
            <SectionHeading eyebrow="Inside the clinic" title="A calm space designed around you." />
            <Link href="/gallery" className="btn btn-ghost shrink-0">View gallery</Link>
          </div>
          <div className="mt-8 md:mt-14"><Gallery limit={6} /></div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-x py-14 md:py-32">
        <SectionHeading eyebrow="Patient stories" title="Trusted by families across the region." />
        <div className="mt-8 md:mt-12"><Testimonials /></div>
      </section>

      <CtaBand title={`Book your visit to our ${clinic.address.city} clinic.`} />

      {/* Contact */}
      <section className="container-x pb-16 md:pb-28">
        <SectionHeading eyebrow="Visit us" title={`Find our dental clinic in ${clinic.address.city}.`} />
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy/65 md:mt-6 md:text-lg">
          Looking for a <Link href={`/dentist-in-${clinic.address.city.toLowerCase()}`} className="text-navy underline underline-offset-4 hover:text-teal-ink">dentist in {clinic.address.city}</Link>?
          We are at {fullAddress()}. See our <Link href="/contact" className="text-navy underline underline-offset-4 hover:text-teal-ink">contact details and map</Link>.
        </p>
        <div className="mt-8 md:mt-12"><ContactBlock /></div>
      </section>
    </>
  );
}
