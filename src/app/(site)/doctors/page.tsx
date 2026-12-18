import { clinic } from "@/lib/clinic";
import { pageMeta, JsonLd, personJsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/ui/CtaBand";
import { DoctorCard } from "@/components/sections/DoctorCard";

const description = `Meet ${clinic.doctors.map((d) => `${d.name} (${d.qualification})`).join(" and ")}, the dentists at ${clinic.shortName}, ${clinic.address.city}.`;
export const metadata = pageMeta({ title: "Our doctors", description, path: "/doctors" });

export default function DoctorsPage() {
  return (
    <>
      <JsonLd data={[webPageJsonLd("Our doctors", "/doctors", description), ...clinic.doctors.map(personJsonLd)]} />
      <PageHero image="procedure"
        eyebrow="Our doctors"
        title="Experienced hands. Gentle approach."
        intro="Surgical expertise and everyday family dentistry, under one roof."
        crumbs={[{ name: "Doctors", path: "/doctors" }]}
      />
      <section className="container-x flex flex-col gap-14 md:gap-24 pb-14 md:pb-24">
        {clinic.doctors.map((d, i) => (
          <Reveal key={d.id} delay={i * 0.05}><DoctorCard doctor={d} detailed /></Reveal>
        ))}
      </section>
      <CtaBand title="Book a consultation with our doctors." />
    </>
  );
}
