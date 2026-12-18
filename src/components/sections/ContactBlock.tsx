import { clinic, fullAddress, whatsappLink } from "@/lib/clinic";

export function ContactBlock() {
  const q = encodeURIComponent(`${clinic.name}, ${fullAddress()}`);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      <div className="card flex flex-col gap-7 p-8 md:p-10">
        <div>
          <p className="eyebrow">Address</p>
          <p className="mt-2 text-lg">{fullAddress()}</p>
          <a href={clinic.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-medium text-teal-ink underline-offset-4 hover:underline">Get directions →</a>
        </div>
        <div>
          <p className="eyebrow">Call or message</p>
          <p className="mt-2 flex flex-col gap-1 text-lg">
            <a href={`tel:${clinic.phoneE164}`} className="tabular hover:text-teal-ink">{clinic.phone}</a>
            <a href={`mailto:${clinic.email}`} className="text-base hover:text-teal-ink">{clinic.email}</a>
          </p>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-4 !py-2.5">WhatsApp us</a>
        </div>
        <div>
          <p className="eyebrow">Hours</p>
          <p className="mt-2 text-lg">{clinic.hours.label}</p>
          <p className="text-sm text-navy/55">{clinic.hours.note}</p>
        </div>
      </div>
      <div className="relative min-h-[240px] md:min-h-[360px] overflow-hidden rounded-[var(--radius-card)] border border-line bg-ivory-deep">
        <iframe
          title={`Map showing ${clinic.name}`}
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          className="absolute inset-0 size-full grayscale-[35%]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}
