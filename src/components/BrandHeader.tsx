import { useState } from 'react';
import { AppView, BRANCHES, BranchId, MR_BEAN_LOGO_URL } from '../data/branches';

interface BrandHeaderProps {
  activeBranch: BranchId;
  activeView: AppView;
  orderCount: number;
  onToggleBranch: () => void;
  onNavigate: (view: AppView) => void;
  onOpenOrderDrawer: () => void;
}

export function BrandHeader({
  activeBranch,
  activeView,
  orderCount,
  onToggleBranch,
  onNavigate,
  onOpenOrderDrawer,
}: BrandHeaderProps) {
  const [logoError, setLogoError] = useState(false);
  const branch = BRANCHES[activeBranch];

  return (
    <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-md lg:max-w-5xl mx-auto px-page-margin lg:px-8 py-gutter-md flex items-center justify-between gap-gutter-sm">
        {/* Brand lockup (faithful to Stitch design) */}
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('branches')}
            aria-label="Mr.Bean — الصفحة الرئيسية"
            className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant p-1 flex items-center justify-center shrink-0 overflow-hidden cursor-pointer hover:border-light-primary transition-colors duration-150"
          >
            {!logoError ? (
              <img
                src={MR_BEAN_LOGO_URL}
                alt="شعار Mr.Bean"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain mix-blend-multiply"
              />
            ) : (
              <svg
                viewBox="0 0 32 32"
                className="w-6 h-6 text-light-primary"
                fill="currentColor"
                aria-hidden="true"
              >
                <ellipse cx="16" cy="16" rx="9" ry="12" transform="rotate(-22 16 16)" />
                <path
                  d="M12.5 6.5 C16.5 13 15.5 19 19.5 25.5"
                  fill="none"
                  stroke="#F6FBF3"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>

          <div className="flex flex-col min-w-0">
            <span className="font-title text-title-md text-light-on-surface leading-tight whitespace-nowrap">
              Mr.Bean
            </span>
            <button
              id="header-branch-toggle"
              type="button"
              onClick={onToggleBranch}
              className="inline-flex items-center gap-gutter-xs text-light-on-surface-variant font-label text-label-sm hover:text-light-primary transition-colors duration-150 cursor-pointer whitespace-nowrap"
              title="اضغط للتبديل بين الفرعين"
            >
              <span
                className="material-symbols-outlined text-light-secondary text-base"
                aria-hidden="true"
              >
                location_on
              </span>
              <span id="header-branch-name" className="truncate">
                {branch.name}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop navigation links + optional order tray button */}
        <div className="flex items-center gap-gutter-sm lg:gap-6 shrink-0">
          <nav
            aria-label="التنقل العلوي"
            className="hidden lg:flex items-center gap-6"
          >
            <button
              type="button"
              onClick={() => onNavigate('branches')}
              className={`font-label text-label-lg py-1 border-b-2 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === 'branches'
                  ? 'border-light-primary text-light-primary'
                  : 'border-transparent text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              الفروع
            </button>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className={`font-label text-label-lg py-1 border-b-2 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === 'menu'
                  ? 'border-light-primary text-light-primary'
                  : 'border-transparent text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              القائمة
            </button>
          </nav>

          {orderCount > 0 && (
            <button
              type="button"
              onClick={onOpenOrderDrawer}
              className="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs min-h-[36px] font-label text-label-sm hover:bg-light-primary-container transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
              aria-label={`عرض قائمتي (${orderCount})`}
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                shopping_bag
              </span>
              <span className="tabular-nums">{orderCount}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
