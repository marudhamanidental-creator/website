import Image from "next/image";
import { clinic } from "@/lib/clinic";

/**
 * Clinic logo: the caring-hands emblem with the clinic name set beside it.
 * Files: public/clinic/brand/ (logo.png = full logo, emblem.webp = hands & cross, emblem-light.webp = for dark backgrounds).
 */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Image
        src={light ? "/clinic/brand/emblem-light.webp" : "/clinic/brand/emblem.webp"}
        alt=""
        width={125}
        height={132}
        priority={!light}
        className="h-10 w-auto shrink-0 md:h-11"
      />
      <span className="leading-tight">
        <span className={`block font-serif text-[1.08rem] font-semibold tracking-tight md:text-[1.18rem] ${light ? "text-ivory" : "text-[#1B2F57]"}`}>
          Dr. Marudhamani
        </span>
        <span className={`mt-0.5 block text-[0.6rem] font-medium uppercase tracking-[0.26em] ${light ? "text-champagne" : "text-[#1B2F57]/75"}`}>
          Dental Clinic · {clinic.address.city}
        </span>
      </span>
    </span>
  );
}
