import { AppView } from '../data/branches';

interface BottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

export function BottomNav({ activeView, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed bottom-0 inset-x-0 z-20 lg:hidden max-w-md mx-auto bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin py-gutter-sm"
    >
      <div className="grid grid-cols-2 items-center">
        <button
          type="button"
          onClick={() => onNavigate('menu')}
          aria-current={activeView === 'menu' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs min-h-[44px] transition-colors duration-150 cursor-pointer ${
            activeView === 'menu'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined ${
              activeView === 'menu' ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            local_cafe
          </span>
          <span className="font-label text-label-sm">القائمة</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('branches')}
          aria-current={activeView === 'branches' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs min-h-[44px] transition-colors duration-150 cursor-pointer ${
            activeView === 'branches'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined ${
              activeView === 'branches' ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            location_on
          </span>
          <span className="font-label text-label-sm">الفروع</span>
        </button>
      </div>
    </nav>
  );
}
