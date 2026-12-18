/**
 * Single source of truth for every clinic detail shown on the site,
 * in emails, structured data and the Google Sheet.
 *
 * Values below come from the clinic's current public website
 * (www.drmarudhamani.in). Anything marked CONFIRM must be checked
 * with the clinic before launch. Never add qualifications, ratings or
 * statistics the clinic has not supplied.
 */

export type Doctor = {
  id: string;
  name: string;
  qualification: string;
  role: string;
  specialization: string;
  experienceYears?: number;
  bio: string;
  /** Path under /public, e.g. /clinic/doctors/marudhamani.jpg. Empty until supplied. */
  photo?: string;
  availability: string;
};

export type Testimonial = { name: string; text: string; treatment?: string; source: string };

const env = (k: string, fallback: string) => process.env[k]?.trim() || fallback;

export const clinic = {
  /** Working project name of the product. */
  product: "DENTFLOW",
  name: env("NEXT_PUBLIC_CLINIC_NAME", "Dr. C. Marudhamani Dental Clinic"),
  shortName: env("NEXT_PUBLIC_CLINIC_SHORT_NAME", "Marudhamani Dental"),
  tagline: "Advanced dental care in Erode",
  url: env("NEXT_PUBLIC_SITE_URL", "https://www.drmarudhamani.in").replace(/\/$/, ""),
  phone: env("NEXT_PUBLIC_CLINIC_PHONE", "+91 95979 93355"),
  phoneE164: env("NEXT_PUBLIC_CLINIC_PHONE_E164", "+919597993355"),
  whatsappE164: env("NEXT_PUBLIC_CLINIC_WHATSAPP", "919597993355"),
  email: env("NEXT_PUBLIC_CLINIC_EMAIL", "care@drmarudhamanidental.com"),
  address: {
    // CONFIRM: street address is not published on the current site.
    street: env("NEXT_PUBLIC_CLINIC_STREET", ""),
    city: env("NEXT_PUBLIC_CLINIC_CITY", "Erode"),
    district: env("NEXT_PUBLIC_CLINIC_DISTRICT", "Erode"),
    state: env("NEXT_PUBLIC_CLINIC_STATE", "Tamil Nadu"),
    postalCode: env("NEXT_PUBLIC_CLINIC_POSTAL_CODE", ""),
    country: "IN",
  },
  geo: {
    // CONFIRM: exact coordinates from the Google Business Profile.
    lat: Number(env("NEXT_PUBLIC_CLINIC_LAT", "11.3410")),
    lng: Number(env("NEXT_PUBLIC_CLINIC_LNG", "77.7172")),
  },
  mapsUrl: env(
    "NEXT_PUBLIC_CLINIC_MAPS_URL",
    "https://www.google.com/maps/search/?api=1&query=Dr.+C.+Marudhamani+Dental+Clinic+Erode",
  ),
  hours: {
    label: "Open all days, 10:00 AM – 9:30 PM",
    note: "Closed on the 2nd and 4th Sundays of every month",
    open: "10:00",
    close: "21:30",
    /** Sundays of the month (1-based) when the clinic is closed. */
    closedSundays: [2, 4],
  },
  booking: {
    slotMinutes: 30,
    /** How far ahead patients may request. */
    maxDaysAhead: 60,
    /** Minimum notice before a same-day slot. */
    minNoticeMinutes: 60,
  },
  social: {
    instagram: env("NEXT_PUBLIC_SOCIAL_INSTAGRAM", ""),
    facebook: env("NEXT_PUBLIC_SOCIAL_FACEBOOK", ""),
    youtube: env("NEXT_PUBLIC_SOCIAL_YOUTUBE", ""),
    googleReviews: env("NEXT_PUBLIC_GOOGLE_REVIEWS_URL", ""),
  },
  /** Facts shown in trust indicators. Only add what the clinic has confirmed. */
  trust: [
    { value: "26", suffix: "yrs", label: "Experience in dentistry & oral surgery" },
    { value: "2", suffix: "", label: "Dentists, including an oral & maxillofacial surgeon" },
    { value: "7", suffix: "days", label: "Open every week, 10 AM – 9:30 PM" },
  ],
  doctors: [
    {
      id: "dr-c-marudhamani",
      name: "Dr. C. Marudhamani",
      qualification: "MDS",
      role: "Consultant",
      specialization: "Oral & Maxillofacial Surgeon",
      experienceYears: 26,
      bio: "Dr. C. Marudhamani leads the clinic with 26 years of experience in dentistry and oral surgery, with a focus on surgical care, implants, extractions and facial trauma.",
      photo: "/clinic/doctors/dr-c-marudhamani.webp",
      availability: "Consultation by appointment",
    },
    {
      id: "dr-m-sri-arun-karthik",
      name: "Dr. M. Sri Arun Karthik",
      qualification: "BDS",
      role: "General Dentist",
      specialization: "General & Family Dentistry",
      bio: "Dr. M. Sri Arun Karthik provides everyday dental care for the whole family — check-ups, cleaning, fillings, root canal care and restorations.",
      photo: "/clinic/doctors/dr-m-sri-arun-karthik.webp",
      availability: "Consultation by appointment",
    },
  ] satisfies Doctor[],
  /**
   * Technology & facilities. Only items with confirmed: true appear on the live site;
   * unconfirmed drafts show in development with a "confirm" badge so the clinic can review them.
   */
  facilities: [
    { title: "Digital dental X-ray", text: "Quick, low-dose imaging to see what the eye cannot — shown to you on screen.", confirmed: false },
    { title: "Sterilisation & infection control", text: "Instruments are cleaned, packed and sterilised between every patient.", confirmed: false },
    { title: "Implant & surgical suite", text: "A dedicated set-up for implants, extractions and oral surgery.", confirmed: false },
    { title: "Rotary endodontics", text: "Precise, efficient root canal cleaning for more comfortable treatment.", confirmed: false },
    { title: "Intraoral camera", text: "Close-up images so you can see exactly what the dentist sees.", confirmed: false },
    { title: "Comfortable treatment rooms", text: "Calm, ergonomic chairs and a welcoming waiting area.", confirmed: false },
  ],
  /** Gallery photos: put files in /public/clinic/gallery and list them here. */
  gallery: [] as { src: string; alt: string }[],
  /** Real, consented patient testimonials only. Leave empty until supplied. */
  testimonials: [] as Testimonial[],
  integrations: {
    gaId: env("NEXT_PUBLIC_GA_ID", ""),
    gtmId: env("NEXT_PUBLIC_GTM_ID", "GTM-T4LNCNNN"),
    searchConsole: env("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION", ""),
    /** Google Apps Script Web App URL that writes the sheet and sends emails. */
    appointmentEndpoint: env("NEXT_PUBLIC_APPOINTMENT_ENDPOINT", ""),
  },
} as const;

export const fullAddress = () =>
  [clinic.address.street, clinic.address.city, clinic.address.state, clinic.address.postalCode]
    .filter(Boolean)
    .join(", ");

export const whatsappLink = (message = `Hello, I would like to book an appointment at ${clinic.name}.`) =>
  `https://wa.me/${clinic.whatsappE164}?text=${encodeURIComponent(message)}`;

export const doctorById = (id?: string | null) => clinic.doctors.find((d) => d.id === id);
