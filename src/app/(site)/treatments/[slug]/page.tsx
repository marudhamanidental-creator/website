import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { clinic } from "@/lib/clinic";
import { bookingCategoryFor, treatments, treatmentBySlug } from "@/lib/treatments";
import { pageMeta, JsonLd, serviceJsonLd, faqJsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { treatmentPhoto } from "@/lib/stockPhotos";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/ui/CtaBand";

export const dynamicParams = false;

export function generateStaticParams() {
  return treatments.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/treatments/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = treatmentBySlug(slug);
  if (!t) return {};
  return pageMeta({ title: `${t.name} in ${clinic.address.city}`, description: `${t.summary} ${t.name} in ${clinic.address.city} at ${clinic.shortName}. Book online.`, path: `/treatments/${t.slug}` });
}

export default async function TreatmentPage({ params }: PageProps<"/treatments/[slug]">) {
  const { slug } = await params;
  const t = treatmentBySlug(slug);
  if (!t) notFound();
  const related = t.related.map(treatmentBySlug).filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <>
      <JsonLd data={[serviceJsonLd(t), faqJsonLd(t.faqs), webPageJsonLd(t.name, `/treatments/${t.slug}`, t.summary)]} />
      <PageHero image={treatmentPhoto[t.slug] ?? "checkup"} eyebrow={t.group} title={t.name} intro={t.intro} crumbs={[{ name: "Treatments", path: "/treatments" }, { name: t.name, path: `/treatments/${t.slug}` }]}>
        <div className="mt-7 md:mt-10 flex flex-wrap gap-3">
          <Link href={`/appointment?treatment=${encodeURIComponent(bookingCategoryFor(t))}`} className="btn btn-primary">Book a consultation</Link>
          <a href={`tel:${clinic.phoneE164}`} className="btn btn-ghost">Call {clinic.phone}</a>
        </div>
      </PageHero>

      <section className="container-x grid gap-10 md:gap-16 pb-14 md:pb-24 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <Reveal>
            <h2 className="font-display text-3xl font-light">When to see a dentist</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {t.reasons.map((r) => (
                <li key={r} className="flex gap-3 rounded-2xl border border-line bg-white p-4 text-navy/75">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-champagne" />{r}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal>
            <h2 className="mt-10 md:mt-16 font-display text-3xl font-light">About the procedure</h2>
            <p className="mt-5 text-lg leading-relaxed text-navy/70">{t.procedure}</p>
          </Reveal>
          <Reveal>
            <h2 className="mt-10 md:mt-16 font-display text-3xl font-light">Your treatment, step by step</h2>
            <ol className="mt-8 space-y-0 border-l border-champagne/60">
              {t.steps.map((s, i) => (
                <li key={s.title} className="relative pb-8 pl-10 last:pb-0">
                  <span className="absolute -left-4 top-0 flex size-8 items-center justify-center rounded-full bg-navy font-display text-xs text-ivory tabular">{i + 1}</span>
                  <h3 className="font-display text-lg">{s.title}</h3>
                  <p className="mt-1 text-navy/65">{s.text}</p>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal>
            <h2 className="mt-10 md:mt-16 font-display text-3xl font-light">Frequently asked questions</h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {t.faqs.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-medium">
                    {f.q}
                    <span aria-hidden className="text-xl text-champagne-ink transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-navy/65">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
          <p className="mt-7 md:mt-10 text-sm text-navy/50">
            This page is general information, not a diagnosis. Your dentist will advise you after an examination.
            {t.reviewedBy && <> Medically reviewed by {t.reviewedBy}.</>}
          </p>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
          <div className="card p-7">
            <p className="eyebrow">Book this treatment</p>
            <p className="mt-3 text-navy/70">Request a time online — we will call to confirm.</p>
            <Link href={`/appointment?treatment=${encodeURIComponent(bookingCategoryFor(t))}`} className="btn btn-primary mt-6 w-full">Request appointment</Link>
          </div>
          {related.length > 0 && (
            <nav aria-label="Related treatments" className="card p-7">
              <p className="eyebrow">Related treatments</p>
              <ul className="mt-4 divide-y divide-line">
                {related.map((r) => (
                  <li key={r.slug}><Link href={`/treatments/${r.slug}`} className="flex justify-between py-3 hover:text-teal-ink">{r.name}<span aria-hidden>→</span></Link></li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
      </section>
      <CtaBand title={`Considering ${t.name.toLowerCase()}?`} />
    </>
  );
}
