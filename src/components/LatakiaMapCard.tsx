import { BRANCHES, BranchId, ProximityRadius } from '../data/branches';

interface LatakiaMapCardProps {
  activeBranch: BranchId;
  proximityEnabled: boolean;
  activeRadius: ProximityRadius;
  liveDistanceText?: string;
  userCoords?: { lat: number; lng: number } | null;
  onSelectBranch: (id: BranchId) => void;
  onBrowseMenu: (id: BranchId) => void;
}

const RADIUS_SVG_MAP: Record<ProximityRadius, number> = {
  '150': 26,
  '250': 38,
  '500': 54,
};

/**
 * Projects real lat/lng coordinates onto the stylized 360x240 Latakia vector map,
 * anchored to the two known branch pins so nearby movement feels natural.
 */
function projectUserToMap(coords: { lat: number; lng: number } | null | undefined): {
  x: number;
  y: number;
} {
  if (!coords) {
    return { x: 175, y: 98 };
  }
  const azar = BRANCHES.azar;
  const corniche = BRANCHES.corniche;
  // Lat range spanned by branches (~0.01504 deg) mapped to SVG y (75..148)
  const tLat = (azar.lat - coords.lat) / (azar.lat - corniche.lat);
  const tLng = (coords.lng - corniche.lng) / (azar.lng - corniche.lng);
  const rawY = azar.pinCy + tLat * (corniche.pinCy - azar.pinCy);
  const rawX = corniche.pinCx + tLng * (azar.pinCx - corniche.pinCx);
  return {
    x: Math.max(24, Math.min(336, Math.round(rawX))),
    y: Math.max(24, Math.min(216, Math.round(rawY))),
  };
}

export function LatakiaMapCard({
  activeBranch,
  proximityEnabled,
  activeRadius,
  liveDistanceText,
  userCoords,
  onSelectBranch,
  onBrowseMenu,
}: LatakiaMapCardProps) {
  const branch = BRANCHES[activeBranch];
  const ringRadius = proximityEnabled ? RADIUS_SVG_MAP[activeRadius] : 0;
  const userPin = projectUserToMap(userCoords);

  return (
    <section id="latakia-map-section" aria-label="خريطة فروع Mr.Bean في اللاذقية" className="scroll-mt-20">
      <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col">
        {/* Stylized Vector Map of Latakia */}
        <div className="relative w-full h-64 lg:h-72 bg-light-surface-container-low overflow-hidden">
          <svg
            viewBox="0 0 360 240"
            className="w-full h-full"
            role="img"
            aria-label="خريطة مواقع فرعي شارع 8 آذار والكورنيش الجنوبي في اللاذقية"
          >
            {/* Sea Strip */}
            <path d="M0,155 Q95,148 165,185 T360,210 L360,240 L0,240 Z" fill="#DDE6E0" />
            <path d="M0,155 Q95,148 165,185 T360,210" fill="none" stroke="#99B2A1" strokeWidth="2" />

            {/* Major Latakia Street Grid */}
            <g stroke="#D5DCD5" strokeWidth="1.5" fill="none">
              <path d="M0,55 L360,55" />
              <path d="M0,105 L360,105" />
              <path d="M75,0 L75,165" />
              <path d="M180,0 L180,190" />
              <path d="M275,0 L275,205" />
              <path d="M40,145 Q140,135 260,180" stroke="#C2C8C2" strokeWidth="3" />
              <path d="M115,25 L265,90" stroke="#C2C8C2" strokeWidth="3" />
            </g>

            {/* Map District Labels */}
            <text
              x="58"
              y="215"
              fill="#424844"
              fontFamily="Cairo, sans-serif"
              fontSize="11"
              fontWeight="600"
            >
              البحر المتوسط
            </text>
            <text
              x="200"
              y="47"
              fill="#424844"
              fontFamily="Cairo, sans-serif"
              fontSize="10"
              fontWeight="600"
            >
              شارع 8 آذار
            </text>
            <text
              x="152"
              y="132"
              fill="#424844"
              fontFamily="Cairo, sans-serif"
              fontSize="10"
              fontWeight="600"
            >
              الكورنيش الجنوبي
            </text>

            {/* Proximity Radius Ring (Moves smoothly to Active Branch) */}
            <circle
              id="map-proximity-ring"
              cx={branch.pinCx}
              cy={branch.pinCy}
              r={ringRadius}
              fill="#2F4538"
              fillOpacity="0.12"
              stroke="#2F4538"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              className="transition-all duration-200 ease-out"
            />

            {/* User Current Location Dot */}
            <g
              transform={`translate(${userPin.x}, ${userPin.y})`}
              className="transition-transform duration-200 ease-out"
            >
              <circle cx="0" cy="0" r="10" fill="#B85D3B" fillOpacity="0.2" />
              <circle cx="0" cy="0" r="5" fill="#B85D3B" stroke="#FFFFFF" strokeWidth="2" />
            </g>

            {/* Branch 1 Pin: 8 Azar */}
            <g
              id="pin-azar"
              className="cursor-pointer outline-none"
              role="button"
              tabIndex={0}
              aria-label="فرع شارع 8 آذار"
              aria-pressed={activeBranch === 'azar'}
              transform="translate(235, 75)"
              onClick={() => onSelectBranch('azar')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectBranch('azar');
                }
              }}
            >
              <circle
                cx="0"
                cy="0"
                r={activeBranch === 'azar' ? 14 : 12}
                fill={activeBranch === 'azar' ? '#192F23' : '#737973'}
                stroke="#FFFFFF"
                strokeWidth={activeBranch === 'azar' ? 2.5 : 2}
                className="transition-all duration-150 ease-out"
              />
              <circle cx="0" cy="0" r="4" fill="#FFFFFF" />
            </g>

            {/* Branch 2 Pin: South Corniche */}
            <g
              id="pin-corniche"
              className="cursor-pointer outline-none"
              role="button"
              tabIndex={0}
              aria-label="فرع الكورنيش الجنوبي"
              aria-pressed={activeBranch === 'corniche'}
              transform="translate(115, 148)"
              onClick={() => onSelectBranch('corniche')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectBranch('corniche');
                }
              }}
            >
              <circle
                cx="0"
                cy="0"
                r={activeBranch === 'corniche' ? 14 : 12}
                fill={activeBranch === 'corniche' ? '#192F23' : '#737973'}
                stroke="#FFFFFF"
                strokeWidth={activeBranch === 'corniche' ? 2.5 : 2}
                className="transition-all duration-150 ease-out"
              />
              <circle cx="0" cy="0" r="4" fill="#FFFFFF" />
            </g>
          </svg>

          {/* Floating Map Legend */}
          <div className="absolute top-3 right-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-xs flex items-center gap-gutter-sm">
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface">
              <span className="w-2.5 h-2.5 rounded-full bg-light-secondary inline-block" />
              <span>{userCoords ? 'موقعك (GPS)' : 'موقعك'}</span>
            </span>
            <span className="text-light-outline-variant" aria-hidden="true">
              |
            </span>
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface">
              <span className="w-2.5 h-2.5 rounded-full bg-light-primary inline-block" />
              <span>الفرع</span>
            </span>
          </div>
        </div>

        {/* Selected Map Pin Summary Footer */}
        <div className="p-gutter-lg flex items-center justify-between gap-gutter-md border-t border-light-outline-variant">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <span
              id="map-selected-title"
              className="font-title text-title-md text-light-on-surface truncate"
            >
              {branch.name}
            </span>
            <span
              id="map-selected-distance"
              className="font-body text-body-md text-light-on-surface-variant tabular-nums"
            >
              {liveDistanceText ?? branch.distanceText}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onBrowseMenu(activeBranch)}
            className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm min-h-[40px] font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-primary-container transition-colors duration-150 ease-out cursor-pointer"
          >
            <span>تصفح القائمة</span>
          </button>
        </div>
      </article>
    </section>
  );
}
