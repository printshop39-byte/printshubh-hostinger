/**
 * StudioLocation — the /contact "find the studio" block: a small card beside a
 * drawn route map from the Kolhapur Central Bus Stand to the studio.
 *
 * The map is our own SVG: no tiles, no embed, and nothing is requested from a
 * map service by the visitor's browser. Geometry comes from OpenStreetMap
 * (scripts/build-location-map.mjs). Only the two places the owner asked for
 * are labelled. The distance is by road, as computed by the router; no travel
 * time is shown.
 */
import { MessageCircle, Navigation, Phone } from "lucide-react";
import { LocationMap } from "@/components/location/location-map";
import { LOCATION_MAP as MAP } from "@/lib/location-map-data";
import { GOOGLE_PROFILE_URL, OPENING_HOURS, SHOP_ADDRESS } from "@/lib/shop-profile";
import { buildWhatsAppUrl, WHATSAPP_NUMBER } from "@/lib/whatsapp";

const BTN =
  "inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-black uppercase tracking-[0.08em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1EA] motion-reduce:transition-none";
const BTN_GOLD = `${BTN} bg-[#B89052] text-[#0d1c33] hover:bg-[#c9a466]`;
const BTN_LINE = `${BTN} border border-[#B89052]/70 text-[#F6F1EA] hover:bg-white/10`;

function Pin({ at, fill, scale = 1 }: { at: readonly [number, number]; fill: string; scale?: number }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${scale})`}>
      <ellipse cy={3} rx={14} ry={5} fill="#020814" opacity={0.5} />
      <g className="ps-map-pin">
        <path d="M0 0C-4-12-17-19-17-32a17 17 0 1 1 34 0C17-19 4-12 0 0Z" fill={fill} stroke="#F6F1EA" strokeWidth={2} />
        <circle cy={-32} r={7} fill="#183153" />
      </g>
    </g>
  );
}

function PlaceName({ at, name, detail }: { at: readonly [number, number]; name: string; detail: string }) {
  return (
    <text textAnchor="middle" className="ps-map-label" fill="#F6F1EA" paintOrder="stroke" stroke="#0d1c33" strokeWidth={8} strokeLinejoin="round">
      <tspan x={at[0]} y={at[1]} dy="1.3em" fontWeight={800}>
        {name}
      </tspan>
      <tspan x={at[0]} dy="1.2em" fontSize="0.82em">
        {detail}
      </tspan>
    </text>
  );
}

export function StudioLocation() {
  if (!SHOP_ADDRESS) return null;

  const distance = `About ${MAP.distanceMetres} m from CBS by road`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${MAP.shop.lat},${MAP.shop.lon}`;
  const whatsapp = buildWhatsAppUrl({
    message: "Hello PrintShubh, I would like to enquire about printing.",
    campaign: "contact-map",
  });

  const base = (
    <g aria-hidden="true">
      <rect x={-600} y={-600} width={3200} height={2200} fill="#183153" />
      {MAP.buildings.map((d) => (
        <g key={d}>
          <path d={d} transform="translate(5 8)" fill="#0b1830" opacity={0.75} />
          <path d={d} fill="#22406a" stroke="#B89052" strokeOpacity={0.28} />
        </g>
      ))}
      {MAP.roads.map((road) => (
        <path
          key={road.d}
          d={road.d}
          fill="none"
          stroke={road.w >= 40 ? "#3b5d91" : road.w <= 5 ? "#6f87ab" : "#31507f"}
          strokeWidth={road.w}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={road.w <= 5 ? "3 9" : undefined}
        />
      ))}
      {MAP.rail.map((d) => (
        <path key={d} d={d} fill="none" stroke="#F6F1EA" strokeOpacity={0.3} strokeWidth={6} strokeDasharray="16 12" />
      ))}
    </g>
  );

  const labels = (
    <g aria-hidden="true">
      {/* the short walk between each pin and the road */}
      <path
        d={`M${MAP.cbs.at.join(" ")}L${MAP.routeStart.join(" ")}M${MAP.routeEnd.join(" ")}L${MAP.shop.at.join(" ")}`}
        stroke="#59b4ff"
        strokeWidth={4}
        strokeDasharray="2 10"
        strokeLinecap="round"
        fill="none"
      />
      <path id="ps-street" d={MAP.streetLabelPath} fill="none" />
      <text className="ps-map-street" fill="#F6F1EA" paintOrder="stroke" stroke="#183153" strokeWidth={6}>
        <textPath href="#ps-street" startOffset="50%" textAnchor="middle">
          <tspan dy={-34}>Benadikar Path</tspan>
        </textPath>
      </text>
      <Pin at={MAP.cbs.at} fill="#F6F1EA" />
      <Pin at={MAP.shop.at} fill="#B89052" scale={1.45} />
      <PlaceName at={MAP.cbs.at} name="CBS" detail="(Central Bus Stand)" />
      <PlaceName at={MAP.shop.at} name="PRINTSHUBH" detail="(Mahalaxmi Chambers)" />
    </g>
  );

  return (
    <section aria-labelledby="studio-location-heading" className="px-5 pt-8 sm:px-8">
      <div data-surface="dark" className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[#B89052]/40 bg-[#0d1c33] text-[#F6F1EA]">
        <div className="flex flex-col lg:flex-row-reverse">
          <div className="relative aspect-square w-full sm:aspect-[4/3] lg:aspect-auto lg:min-h-[560px] lg:flex-1">
            <LocationMap
              base={base}
              labels={labels}
              route={MAP.route}
              initialCar={MAP.parkedCar}
              park={MAP.park}
              description={`Map of the route from Kolhapur Central Bus Stand along Benadikar Path to PRINTSHUBH at Mahalaxmi Chamber. ${distance}.`}
            />
            <p className="absolute bottom-0 right-0 rounded-tl-lg bg-[#0d1c33]/90 px-2 py-1 text-[11px] leading-4">
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                © OpenStreetMap contributors
              </a>{" "}
              · Route: OSRM
            </p>
          </div>

          <div className="ps-map-card flex flex-col gap-5 p-6 sm:p-8 lg:w-[22rem] lg:shrink-0 lg:justify-center">
            <div>
              <p className="text-[12px] font-black uppercase tracking-[0.2em] text-[#B89052]">Visit the studio</p>
              <h2 id="studio-location-heading" className="mt-2 text-2xl leading-tight text-[#F6F1EA]">
                PRINTSHUBH – Premium Print &amp; Visual Studio
              </h2>
            </div>
            <address className="text-[15px] not-italic leading-7">
              {SHOP_ADDRESS.lines.en.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <div className="text-sm leading-6 text-[#c9d3e3]">
              {OPENING_HOURS?.rows.map((row) => (
                <p key={row.days.en}>
                  {row.days.en}: {row.time.en}
                </p>
              ))}
              <p className="mt-2 font-bold text-[#F6F1EA]">{distance}</p>
            </div>
            <div className="flex flex-col gap-2.5">
              <a href={directions} target="_blank" rel="noopener noreferrer" className={BTN_GOLD}>
                <Navigation className="size-4" aria-hidden="true" />
                Get directions
              </a>
              <a href={`tel:+${WHATSAPP_NUMBER}`} className={BTN_LINE}>
                <Phone className="size-4" aria-hidden="true" />
                Call now
              </a>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={BTN_LINE}>
                <MessageCircle className="size-4" aria-hidden="true" />
                WhatsApp enquiry
              </a>
            </div>
          </div>
        </div>
      </div>

      {GOOGLE_PROFILE_URL && (
        <div className="mx-auto mt-3 max-w-6xl">
          <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="btn btn-forest btn-lg w-full justify-center sm:w-auto">
            <Navigation className="size-4" aria-hidden="true" />
            Open in Google Maps
          </a>
        </div>
      )}
    </section>
  );
}
