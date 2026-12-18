import { BranchInfo } from '../data/branches';

interface BranchCardProps {
  branch: BranchInfo;
  isSelected: boolean;
  liveDistanceShort?: string;
  onFocusOnMap: () => void;
  onOpenMenu: () => void;
}

export function BranchCard({
  branch,
  isSelected,
  liveDistanceShort,
  onFocusOnMap,
  onOpenMenu,
}: BranchCardProps) {
  return (
    <article
      id={`card-${branch.id}`}
      className={`rounded-md bg-light-surface-container-lowest border p-gutter-lg flex flex-col gap-gutter-md transition-colors duration-150 ease-out ${
        isSelected ? 'border-light-primary' : 'border-light-outline-variant'
      }`}
    >
      <div className="flex items-start justify-between gap-gutter-sm">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <h3 className="font-title text-title-md text-light-on-surface">
            {branch.name}
          </h3>
          <span className="font-body text-body-md text-light-on-surface-variant">
            {branch.address}
          </span>
        </div>
        <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm text-light-primary shrink-0 whitespace-nowrap">
          <span>مفتوح الآن</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-gutter-sm text-light-on-surface-variant">
        <div className="flex items-center gap-gutter-xs min-w-0">
          <span
            className="material-symbols-outlined text-light-secondary text-lg shrink-0"
            aria-hidden="true"
          >
            schedule
          </span>
          <span className="font-body text-body-md tabular-nums truncate">
            {branch.hours}
          </span>
        </div>
        <div className="flex items-center gap-gutter-xs min-w-0">
          <span
            className="material-symbols-outlined text-light-secondary text-lg shrink-0"
            aria-hidden="true"
          >
            near_me
          </span>
          <span className="font-body text-body-md tabular-nums truncate">
            {liveDistanceShort ?? branch.distanceShort}
          </span>
        </div>
      </div>

      <p className="font-body text-body-md text-light-on-surface-variant">
        {branch.description}
      </p>

      <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
        <button
          type="button"
          onClick={onOpenMenu}
          className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary py-gutter-sm px-gutter-md min-h-[42px] font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 ease-out cursor-pointer whitespace-nowrap"
        >
          <span>قائمة الفرع</span>
        </button>
        <button
          type="button"
          onClick={onFocusOnMap}
          className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary py-gutter-sm px-gutter-md min-h-[42px] font-label text-label-lg transition-colors duration-150 ease-out hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-base" aria-hidden="true">
            my_location
          </span>
          <span>تحديد على الخريطة</span>
        </button>
      </div>

      <a
        href={branch.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary py-gutter-sm px-gutter-md min-h-[42px] font-label text-label-lg transition-colors duration-150 ease-out hover:bg-light-surface-container-low whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-base" aria-hidden="true">
          map
        </span>
        <span>فتح الموقع في خرائط Google</span>
        <span className="material-symbols-outlined text-base" aria-hidden="true">
          open_in_new
        </span>
      </a>
    </article>
  );
}
