import type { Metadata } from "next";
import { clinic, fullAddress, type Doctor } from "./clinic";
import type { Treatment } from "./treatments";

const abs = (path: string) => `${clinic.url}${path === "/" ? "" : path}`;

/** Share picture (public/og-image.png) used when any page link is shared on WhatsApp, Facebook, X… */
export const shareImage = { url: "/og-image.png", width: 1200, height: 630, alt: `${clinic.name}, dentist in ${clinic.address.city}` };

/** Social cards show about 125 characters: keep whole sentences that fit, else cut at a word. */
export function shortText(text: string, max = 125) {
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [];
  let out = "";
  for (const s of sentences) { if ((out + s).trim().length > max) break; out += s; }
  if (out.trim().length >= 60) return out.trim();
  return text.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

/** Per-page metadata with canonical URL and social cards. */
export function pageMeta({ title, description, path, noindex, absoluteTitle }: { title: string; description: string; path: string; noindex?: boolean; absoluteTitle?: boolean }): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: abs(path) },
    openGraph: { title, description: shortText(description), url: abs(path), siteName: clinic.name, type: "website", locale: "en_IN", images: [shareImage] },
    twitter: { card: "summary_large_image", title, description: shortText(description), images: [shareImage.url] },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON-LD is built from our own config, never from user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

const postalAddress = () => ({
  "@type": "PostalAddress",
  ...(clinic.address.street && { streetAddress: clinic.address.street }),
  addressLocality: clinic.address.city,
  addressRegion: clinic.address.state,
  ...(clinic.address.postalCode && { postalCode: clinic.address.postalCode }),
  addressCountry: clinic.address.country,
});

/** Dentist is a subtype of LocalBusiness and MedicalOrganization. No ratings are added. */
export const clinicJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": ["Dentist", "LocalBusiness"],
  "@id": `${clinic.url}/#clinic`,
  name: clinic.name,
  url: clinic.url,
  logo: `${clinic.url}/clinic/brand/logo.png`,
  image: `${clinic.url}/og-image.png`,
  telephone: clinic.phoneE164,
  email: clinic.email,
  address: postalAddress(),
  geo: { "@type": "GeoCoordinates", latitude: clinic.geo.lat, longitude: clinic.geo.lng },
  hasMap: clinic.mapsUrl,
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: clinic.hours.open,
      closes: clinic.hours.close,
    },
  ],
  medicalSpecialty: "Dentistry",
  employee: clinic.doctors.map((d) => ({ "@id": `${clinic.url}/doctors#${d.id}` })),
  sameAs: Object.values(clinic.social).filter(Boolean),
});

export const websiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${clinic.url}/#website`,
  url: clinic.url,
  name: clinic.name,
  publisher: { "@id": `${clinic.url}/#clinic` },
  inLanguage: "en-IN",
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...items].map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: abs(it.path),
  })),
});

export const webPageJsonLd = (name: string, path: string, description: string) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  name,
  url: abs(path),
  description,
  isPartOf: { "@id": `${clinic.url}/#website` },
  about: { "@id": `${clinic.url}/#clinic` },
});

export const serviceJsonLd = (t: Treatment) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name: t.name,
  serviceType: t.name,
  description: t.summary,
  url: abs(`/treatments/${t.slug}`),
  provider: { "@id": `${clinic.url}/#clinic` },
  areaServed: { "@type": "City", name: clinic.address.city },
});

export const faqJsonLd = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const personJsonLd = (d: Doctor) => ({
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${clinic.url}/doctors#${d.id}`,
  name: d.name,
  jobTitle: `${d.role} — ${d.specialization}`,
  hasCredential: { "@type": "EducationalOccupationalCredential", credentialCategory: "degree", name: d.qualification },
  worksFor: { "@id": `${clinic.url}/#clinic` },
  address: fullAddress(),
});
