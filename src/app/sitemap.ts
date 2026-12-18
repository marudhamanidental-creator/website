import type { MetadataRoute } from "next";
import { clinic } from "@/lib/clinic";
import { treatments } from "@/lib/treatments";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${clinic.url}${p}`;
  const pages: [string, number][] = [
    ["", 1], ["/appointment", 0.9], ["/treatments", 0.9], ["/doctors", 0.8], ["/about", 0.7],
    [`/dentist-in-${clinic.address.city.toLowerCase().replace(/\s+/g, "-")}`, 0.8],
    ["/technology", 0.6], ["/gallery", 0.5], ["/patient-guide", 0.6], ...(clinic.testimonials.length ? [["/testimonials", 0.5] as [string, number]] : []), ["/contact", 0.7],
    ["/privacy-policy", 0.2], ["/terms", 0.2],
  ];
  return [
    ...pages.map(([p, priority]) => ({ url: u(p), changeFrequency: "monthly" as const, priority })),
    ...treatments.map((t) => ({ url: u(`/treatments/${t.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
