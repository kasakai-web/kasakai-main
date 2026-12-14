import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { imageUrl, type VenueCardData } from "@/utils/seoData";

export function VenueCard({ venue }: { venue: VenueCardData }) {
  const photo = imageUrl(venue.photo);
  return (
    <Link
      href={`/venue/${venue.slug}`}
      className="group grid sm:grid-cols-12 overflow-hidden rounded-xl border border-white/10 bg-[#141414] hover:border-[#f4efe8]/60 transition-colors"
    >
      <div className="relative sm:col-span-5 h-44 sm:h-full min-h-[11rem] bg-zinc-900 overflow-hidden">
        {photo ? (
          // Absolute, so a tall photo cannot stretch the card; the text sets its height.
          // eslint-disable-next-line @next/next/no-img-element -- images are unoptimised site-wide (next.config)
          <img
            src={photo}
            alt={`${venue.name}${venue.locality ? `, ${venue.locality.name}` : ""}`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
          />
        ) : (
          // No photo uploaded yet: a pitch outline instead of an empty box.
          <div aria-hidden="true" className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#16200a] to-[#0e0e0e]">
            <div className="relative h-24 w-36 rounded-sm border-2 border-[#f4efe8]/40">
              <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-[#f4efe8]/40" />
              <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f4efe8]/40" />
            </div>
          </div>
        )}
      </div>
      <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#f4efe8]">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{venue.locality?.name || venue.area}</span>
            {venue.rating && (
              <span className="inline-flex items-center gap-0.5 text-zinc-300">
                · <Star className="h-3 w-3 fill-current text-[#f4efe8]" aria-hidden="true" /> {venue.rating.average}
              </span>
            )}
            {typeof venue.distanceKm === "number" && <span className="text-zinc-400 font-mono">· {venue.distanceKm} km</span>}
          </div>
          <h3 className="mt-1 text-base font-bold text-white group-hover:text-[#c8f135] transition-colors">{venue.name}</h3>
          <p className="mt-1.5 text-xs text-zinc-400 line-clamp-2">{venue.address}</p>
        </div>
        <div className="flex items-center justify-between text-xs text-zinc-300 pt-2 border-t border-white/10">
          <span>{venue.formats.length ? venue.formats.join(" · ") : `${venue.upcomingCount} upcoming`}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#f4efe8]">
            View turf <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
