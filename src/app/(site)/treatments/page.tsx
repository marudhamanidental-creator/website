import Link from "next/link";
import { clinic } from "@/lib/clinic";
import { treatments, type Treatment } from "@/lib/treatments";
import { pageMeta, JsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/ui/CtaBand";

const description = `Implants, root canals, braces, aligners, whitening, wisdom teeth and children's dentistry at ${clinic.shortName}, ${clinic.address.city}.`;
export const metadata = pageMeta({ title: "Dental treatments", description, path: "/treatments" });

const groups: Treatment["group"][] = ["General care", "Restorative", "Surgical", "Orthodontic", "Cosmetic", "Children"];

export default function TreatmentsPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd("Dental treatments", "/treatments", description)} />
      <PageHero image="checkup" eyebrow="Treatments" title="Every treatment, explained with care." intro="Choose a treatment to learn what it involves, what to expect and how to prepare." crumbs={[{ name: "Treatments", path: "/treatments" }]} />
      <section className="container-x space-y-12 md:space-y-20 pb-14 md:pb-24">
        {groups.map((g) => {
          const list = treatments.filter((t) => t.group === g);
          if (!list.length) return null;
          return (
            <div key={g} className="grid gap-8 lg:grid-cols-[16rem_1fr]">
              <h2 className="eyebrow pt-2">{g}</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {list.map((t, i) => (
                  <Reveal key={t.slug} delay={i * 0.05}>
                    <li>
                      <Link href={`/treatments/${t.slug}`} className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-7 transition-all duration-500 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                        <h3 className="font-display text-2xl font-light">{t.name}</h3>
                        <p className="mt-2 flex-1 text-navy/60">{t.summary}</p>
                        <span className="mt-6 text-sm font-medium">Learn more <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                      </Link>
                    </li>
                  </Reveal>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
      <CtaBand title="Not sure which treatment you need?" text="Book a consultation. We will examine, explain and recommend — with no pressure." />
    </>
  );
}
