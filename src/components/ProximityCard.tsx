import { BRANCHES, BranchId, ProximityRadius } from '../data/branches';

export type GpsStatus = 'idle' | 'watching' | 'error';
export type NotificationPermState = 'default' | 'granted' | 'denied' | 'unsupported';

interface ProximityCardProps {
  activeBranch: BranchId;
  proximityEnabled: boolean;
  activeRadius: ProximityRadius;
  gpsStatus: GpsStatus;
  gpsAccuracy?: number | null;
  gpsError?: string | null;
  notificationPermission: NotificationPermState;
  nativeMode?: boolean;
  nativeSyncedCount?: number;
  onToggleProximity: () => void;
  onSelectRadius: (radius: ProximityRadius) => void;
  onToggleGps: () => void;
  onRequestNotifications: () => void;
  onTestNotification: () => void;
}

const RADIUS_OPTIONS: ProximityRadius[] = ['150', '250', '500'];

export function ProximityCard({
  activeBranch,
  proximityEnabled,
  activeRadius,
  gpsStatus,
  gpsAccuracy,
  gpsError,
  notificationPermission,
  nativeMode = false,
  nativeSyncedCount = 0,
  onToggleProximity,
  onSelectRadius,
  onToggleGps,
  onRequestNotifications,
  onTestNotification,
}: ProximityCardProps) {
  const branch = BRANCHES[activeBranch];
  const isWatching = gpsStatus === 'watching';

  const permissionLabel =
    notificationPermission === 'granted'
      ? 'إشعارات المتصفح: مفعّلة'
      : notificationPermission === 'denied'
        ? 'إشعارات المتصفح: محظورة'
        : notificationPermission === 'unsupported'
          ? 'إشعارات داخل التطبيق فقط'
          : 'تفعيل إشعارات المتصفح';

  return (
    <section aria-label="إعدادات إشعارات القرب">
      <article className="rounded-md bg-light-primary-container text-light-on-primary p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-light-on-primary"
                aria-hidden="true"
              >
                notifications_active
              </span>
              <h2 className="font-title text-title-md text-light-on-primary">
                تنبيه القرب التلقائي
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-primary-container text-pretty">
              {nativeMode
                ? `مربوط بنظام الهاتف (Geofencing) — يصلك إشعار حتى والتطبيق مغلق (${nativeSyncedCount} فرع مفعّل).`
                : 'يفحص موقعك الفعلي عبر الـ GPS أثناء فتح التطبيق ويرسل إشعاراً فور دخولك نطاق الفرع.'}
            </p>
          </div>
          <button
            id="proximity-toggle"
            type="button"
            role="switch"
            aria-checked={proximityEnabled}
            aria-label="تفعيل تنبيه القرب التلقائي"
            onClick={onToggleProximity}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-150 ease-out cursor-pointer ${
              proximityEnabled ? 'bg-light-secondary' : 'bg-light-outline'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-light-on-secondary transition-transform duration-150 ease-out ${
                proximityEnabled ? '-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Real GPS & Notification Permission Controls */}
        <div className="flex flex-col gap-gutter-sm border-t border-light-primary pt-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <button
              type="button"
              onClick={onToggleGps}
              className={`inline-flex items-center justify-center gap-gutter-xs rounded-full px-gutter-md py-gutter-xs min-h-[38px] font-label text-label-sm transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                isWatching
                  ? 'bg-light-secondary text-light-on-secondary hover:opacity-90'
                  : 'bg-light-on-primary text-light-primary hover:bg-light-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                {isWatching ? 'gps_fixed' : 'my_location'}
              </span>
              <span>{isWatching ? 'إيقاف فحص الـ GPS' : 'تفعيل الـ GPS الحقيقي'}</span>
            </button>

            {notificationPermission === 'default' ? (
              <button
                type="button"
                onClick={onRequestNotifications}
                className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary border border-light-on-primary-container/35 px-gutter-md py-gutter-xs min-h-[38px] font-label text-label-sm hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  notifications
                </span>
                <span>{permissionLabel}</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-primary-container px-gutter-xs">
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  {notificationPermission === 'granted' ? 'check_circle' : 'info'}
                </span>
                <span>{permissionLabel}</span>
              </span>
            )}
          </div>

          {isWatching && (
            <p className="font-body text-label-sm text-light-on-primary-container tabular-nums">
              {gpsAccuracy
                ? `يتم الآن تتبع موقعك الفعلي بدقة ±${Math.round(gpsAccuracy)} م أثناء فتح التطبيق.`
                : 'جارٍ تحديد موقعك عبر GPS…'}
            </p>
          )}

          {gpsError && (
            <p
              role="alert"
              className="rounded-sm bg-light-primary px-gutter-md py-gutter-xs font-body text-label-sm text-light-secondary-container"
            >
              {gpsError}
            </p>
          )}
        </div>

        {/* Proximity Radius Selector */}
        <div className="flex items-center justify-between gap-gutter-sm border-t border-light-primary pt-gutter-md">
          <span className="font-label text-label-sm text-light-on-primary-container whitespace-nowrap">
            نطاق التنبيه:
          </span>
          <div className="flex items-center gap-gutter-xs" role="group" aria-label="نطاق التنبيه بالمتر">
            {RADIUS_OPTIONS.map((radius) => {
              const selected = activeRadius === radius;
              return (
                <button
                  key={radius}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectRadius(radius)}
                  className={`rounded-full px-gutter-md py-gutter-xs min-h-[34px] font-label text-label-sm tabular-nums transition-colors duration-150 ease-out cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-primary text-light-on-primary-container hover:text-light-on-primary'
                  }`}
                >
                  {radius} م
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Notification Preview */}
        <div
          id="notification-preview"
          className={`rounded-sm bg-light-primary p-gutter-md flex flex-col gap-gutter-xs transition-opacity duration-150 ${
            proximityEnabled ? 'opacity-100' : 'opacity-60'
          }`}
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-primary-container">
              معاينة الإشعار
            </span>
            <span
              id="preview-status-badge"
              className="font-label text-label-sm text-light-on-primary tabular-nums"
            >
              {proximityEnabled ? `مفعّل • ${activeRadius} م` : 'متوقف مؤقتاً'}
            </span>
          </div>
          <p className="font-title text-title-md text-light-on-primary">
            هل تناولت قهوتك اليوم؟ اشتقنا لك
          </p>
          <p
            id="preview-branch-body"
            className="font-body text-body-md text-light-on-primary-container"
          >
            {branch.previewBody}
          </p>

          <div className="flex justify-end pt-gutter-xs">
            <button
              type="button"
              onClick={onTestNotification}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-light-on-primary-container/40 px-gutter-md py-1 min-h-[34px] font-label text-label-sm text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                send
              </span>
              <span>تجربة الإشعار</span>
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}
