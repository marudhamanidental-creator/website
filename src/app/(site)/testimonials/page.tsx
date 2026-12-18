import { clinic } from "@/lib/clinic";
import { pageMeta, JsonLd, webPageJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { CtaBand } from "@/components/ui/CtaBand";
import { Testimonials } from "@/components/sections/Testimonials";

const description = `What patients say about ${clinic.name}, ${clinic.address.city}.`;
export const metadata = pageMeta({ title: "Patient testimonials", description, path: "/testimonials", noindex: clinic.testimonials.length === 0 });

export default function TestimonialsPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd("Patient testimonials", "/testimonials", description)} />
      <PageHero image="smile" eyebrow="Testimonials" title="In our patients' words." intro="Shared with permission. We never edit reviews or publish them without consent." crumbs={[{ name: "Testimonials", path: "/testimonials" }]} />
      <section className="container-x pb-14 md:pb-24"><Testimonials /></section>
      <CtaBand />
    </>
  );
}
