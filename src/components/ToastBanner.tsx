interface ToastBannerProps {
  visible: boolean;
  title: string;
  body: string;
  onDismiss: () => void;
  onAction?: () => void;
  actionLabel?: string;
}

export function ToastBanner({
  visible,
  title,
  body,
  onDismiss,
  onAction,
  actionLabel,
}: ToastBannerProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm animate-toast-in rounded-md bg-light-primary text-light-on-primary border border-light-on-primary-container/25 shadow-lg p-gutter-md flex flex-col gap-gutter-sm"
    >
      <div className="flex items-start justify-between gap-gutter-sm">
        <div className="flex items-start gap-gutter-sm min-w-0">
          <div className="w-8 h-8 rounded-full bg-light-secondary flex items-center justify-center shrink-0 mt-0.5">
            <span
              className="material-symbols-outlined text-light-on-secondary text-base"
              aria-hidden="true"
            >
              notifications_active
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-sm text-light-on-primary-container">
              Mr.Bean • الآن
            </span>
            <p className="font-title text-title-md text-light-on-primary leading-snug">
              {title}
            </p>
            <p className="font-body text-body-md text-light-on-primary-container leading-snug mt-0.5">
              {body}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="إغلاق الإشعار"
          className="text-light-on-primary-container hover:text-light-on-primary p-1 min-w-[32px] min-h-[32px] flex items-center justify-center cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-base" aria-hidden="true">
            close
          </span>
        </button>
      </div>
      {onAction && actionLabel && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              onAction();
              onDismiss();
            }}
            className="rounded-full bg-light-secondary text-light-on-secondary px-gutter-md py-1.5 font-label text-label-sm hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
