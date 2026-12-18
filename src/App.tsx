import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { BranchCard } from './components/BranchCard';
import { BrandHeader } from './components/BrandHeader';
import { LatakiaMapCard } from './components/LatakiaMapCard';
import { MenuView, OrderItem } from './components/MenuView';
import { OrderDrawer } from './components/OrderDrawer';
import {
  GpsStatus,
  NotificationPermState,
  ProximityCard,
} from './components/ProximityCard';
import { ToastBanner } from './components/ToastBanner';
import {
  AppView,
  BRANCHES,
  BranchId,
  formatDistanceArabic,
  haversineDistanceMeters,
  ProximityRadius,
} from './data/branches';
import {
  isNativeApp,
  requestNativeGeofencePermissions,
  syncNativeGeofences,
} from './native/geofence';

const STORAGE_KEY_SETTINGS = 'mrbean_proximity_settings_v1';
const STORAGE_KEY_FAVORITES = 'mrbean_favorites_v1';

interface SavedSettings {
  activeBranch: BranchId;
  proximityEnabled: boolean;
  activeRadius: ProximityRadius;
}

function loadSettings(): SavedSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedSettings>;
      return {
        activeBranch: parsed.activeBranch === 'corniche' ? 'corniche' : 'azar',
        proximityEnabled:
          typeof parsed.proximityEnabled === 'boolean'
            ? parsed.proximityEnabled
            : true,
        activeRadius:
          parsed.activeRadius === '150' ||
          parsed.activeRadius === '250' ||
          parsed.activeRadius === '500'
            ? parsed.activeRadius
            : '250',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    activeBranch: 'azar',
    proximityEnabled: true,
    activeRadius: '250',
  };
}

function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FAVORITES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

function getInitialNotificationPermission(): NotificationPermState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export default function App() {
  const initial = loadSettings();
  const [activeView, setActiveView] = useState<AppView>('branches');
  const [activeBranch, setActiveBranch] = useState<BranchId>(initial.activeBranch);
  const [proximityEnabled, setProximityEnabled] = useState<boolean>(
    initial.proximityEnabled
  );
  const [activeRadius, setActiveRadius] = useState<ProximityRadius>(
    initial.activeRadius
  );
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);

  // Real GPS & Notification API state
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>('idle');
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
  } | null>(null);
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermState>(() => getInitialNotificationPermission());
  const nativeMode = useMemo(() => isNativeApp(), []);
  const [nativeSyncedCount, setNativeSyncedCount] = useState(0);

  const watchIdRef = useRef<number | null>(null);
  // Tracks branches already notified for the current entry (reset after leaving radius + 50m)
  const notifiedBranchesRef = useRef<Set<BranchId>>(new Set());

  const [toast, setToast] = useState<{
    visible: boolean;
    title: string;
    body: string;
    actionLabel?: string;
    actionType?: 'menu';
    targetBranch?: BranchId;
  }>({
    visible: false,
    title: '',
    body: '',
  });

  // Persist proximity settings
  useEffect(() => {
    try {
      const payload: SavedSettings = {
        activeBranch,
        proximityEnabled,
        activeRadius,
      };
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [activeBranch, proximityEnabled, activeRadius]);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  // Auto-dismiss toast after 5s
  useEffect(() => {
    if (!toast.visible) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [toast.visible]);

  // Clean up GPS watcher on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const showToast = useCallback(
    (
      title: string,
      body: string,
      actionLabel?: string,
      actionType?: 'menu',
      targetBranch?: BranchId
    ) => {
      setToast({
        visible: true,
        title,
        body,
        actionLabel,
        actionType,
        targetBranch,
      });
    },
    []
  );

  const dispatchBrowserNotification = useCallback(
    (title: string, body: string) => {
      try {
        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          new Notification(`Mr.Bean — ${title}`, {
            body,
            dir: 'rtl',
            lang: 'ar',
            tag: 'mrbean-proximity',
          });
        }
      } catch {
        // Blocked in restricted iframes — in-app toast always renders as fallback
      }
    },
    []
  );

  // Compute live distances when GPS coordinates exist
  const liveDistances = useMemo(() => {
    if (!userCoords) return null;
    const azarMeters = haversineDistanceMeters(
      userCoords.lat,
      userCoords.lng,
      BRANCHES.azar.lat,
      BRANCHES.azar.lng
    );
    const cornicheMeters = haversineDistanceMeters(
      userCoords.lat,
      userCoords.lng,
      BRANCHES.corniche.lat,
      BRANCHES.corniche.lng
    );
    return {
      azar: { meters: azarMeters, ...formatDistanceArabic(azarMeters) },
      corniche: {
        meters: cornicheMeters,
        ...formatDistanceArabic(cornicheMeters),
      },
    };
  }, [userCoords]);

  // Automatically check proximity whenever real GPS coordinates, toggle, or radius change
  useEffect(() => {
    if (!proximityEnabled || !liveDistances || gpsStatus !== 'watching') return;

    const radiusMeters = Number(activeRadius);
    const branchIds: BranchId[] = ['azar', 'corniche'];

    for (const id of branchIds) {
      const dist = liveDistances[id].meters;
      if (dist <= radiusMeters && !notifiedBranchesRef.current.has(id)) {
        notifiedBranchesRef.current.add(id);
        const branch = BRANCHES[id];
        const title = 'هل تناولت قهوتك اليوم؟ اشتقنا لك';
        const body = `أنت الآن على بُعد ${dist} م من ${branch.name} — قهوتك المفضلة بانتظارك.`;
        showToast(title, body, 'تصفح القائمة', 'menu', id);
        dispatchBrowserNotification(title, body);
      } else if (dist > radiusMeters + 50 && notifiedBranchesRef.current.has(id)) {
        // Reset once user moves clearly outside the branch radius
        notifiedBranchesRef.current.delete(id);
      }
    }
  }, [
    proximityEnabled,
    liveDistances,
    gpsStatus,
    activeRadius,
    showToast,
    dispatchBrowserNotification,
  ]);

  // Sync OS-level geofences automatically when running inside native Capacitor app shell
  useEffect(() => {
    if (!nativeMode) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await syncNativeGeofences(proximityEnabled, activeRadius);
        if (!cancelled && res.synced) {
          setNativeSyncedCount(res.activeCount);
        }
      } catch {
        if (!cancelled) {
          setNativeSyncedCount(0);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [nativeMode, proximityEnabled, activeRadius]);

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === 'granted') {
        showToast(
          'تم تفعيل إشعارات المتصفح',
          'ستصلك التنبيهات تلقائياً عند اقترابك من فروع Mr.Bean أثناء فتح التطبيق.'
        );
      } else if (result === 'denied') {
        showToast(
          'الإشعارات محظورة من المتصفح',
          'ستظهر التنبيهات داخل التطبيق فقط. يمكنك السماح بها من إعدادات الموقع.'
        );
      }
    } catch {
      setNotificationPermission('unsupported');
    }
  };

  const stopGpsWatch = () => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsStatus('idle');
    setGpsError(null);
    setUserCoords(null);
    notifiedBranchesRef.current.clear();
  };

  const handleToggleGps = async () => {
    if (gpsStatus === 'watching') {
      stopGpsWatch();
      showToast('تم إيقاف فحص الموقع', 'عدت إلى وضع المعاينة على الخريطة.');
      return;
    }

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsStatus('error');
      setGpsError('هذا المتصفح لا يدعم خدمة تحديد الموقع (GPS).');
      return;
    }

    // In native Capacitor shell, request OS background location + notification permissions
    if (nativeMode) {
      try {
        const perms = await requestNativeGeofencePermissions();
        setNotificationPermission(perms.notifications);
        if (perms.location === 'granted') {
          const res = await syncNativeGeofences(proximityEnabled, activeRadius);
          setNativeSyncedCount(res.activeCount);
          showToast(
            'تم تفعيل تنبيهات الخلفية',
            'ستصلك إشعارات القرب تلقائياً حتى والتطبيق مغلق.'
          );
        } else if (perms.location === 'when-in-use') {
          setGpsError(
            'لتعمل الإشعارات والتطبيق مغلق، اختر «السماح دائماً» للموقع من إعدادات الهاتف.'
          );
        } else {
          setGpsError('تم رفض صلاحية الموقع. فعّلها من إعدادات التطبيق في الهاتف.');
          return;
        }
      } catch {
        setGpsError('تعذّر تفعيل صلاحيات الخلفية.');
      }
    }

    // Request notification permission on user gesture if not yet decided
    if (
      !nativeMode &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      try {
        const perm = await Notification.requestPermission();
        setNotificationPermission(perm);
      } catch {
        setNotificationPermission('unsupported');
      }
    }

    setGpsError(null);
    setGpsStatus('watching');
    notifiedBranchesRef.current.clear();

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setGpsError(null);
      },
      (err) => {
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
        setGpsStatus('error');
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('تم رفض صلاحية الوصول للموقع. اسمح للمتصفح بتحديد موقعك ثم حاول مجدداً.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGpsError('تعذّر تحديد موقعك الحالي. تأكد من تفعيل خدمة الموقع (GPS) على جهازك.');
        } else if (err.code === err.TIMEOUT) {
          setGpsError('انتهت مهلة تحديد الموقع. حاول مجدداً في مكان مفتوح.');
        } else {
          setGpsError('حدث خطأ أثناء قراءة الموقع.');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
        timeout: 15000,
      }
    );
  };

  const handleToggleBranch = () => {
    setActiveBranch((prev) => (prev === 'azar' ? 'corniche' : 'azar'));
  };

  const handleFocusOnMap = (branchId: BranchId) => {
    setActiveBranch(branchId);
    const mapEl = document.getElementById('latakia-map-section');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleOpenMenu = (branchId: BranchId) => {
    setActiveBranch(branchId);
    setActiveView('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTestNotification = async () => {
    const branch = BRANCHES[activeBranch];
    if (!proximityEnabled) {
      showToast(
        'تنبيه القرب متوقف مؤقتاً',
        'فعّل مفتاح التنبيه التلقائي لتصلك إشعارات الاقتراب من الفروع.'
      );
      return;
    }

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      try {
        const perm = await Notification.requestPermission();
        setNotificationPermission(perm);
      } catch {
        setNotificationPermission('unsupported');
      }
    }

    const title = 'هل تناولت قهوتك اليوم؟ اشتقنا لك';
    const body = branch.previewBody;

    // Show reliable in-app notification banner first
    showToast(title, body, 'تصفح القائمة', 'menu', activeBranch);

    // Send real browser Notification if granted
    dispatchBrowserNotification(title, body);
  };

  const handleToggleFavorite = (itemId: string) => {
    setFavorites((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleAddToOrder = (newEntry: Omit<OrderItem, 'key' | 'qty'>) => {
    const key = `${newEntry.item.id}-${newEntry.size}-${newEntry.note ?? ''}`;
    setOrderItems((prev) => {
      const existing = prev.find((e) => e.key === key);
      if (existing) {
        return prev.map((e) => (e.key === key ? { ...e, qty: e.qty + 1 } : e));
      }
      return [...prev, { ...newEntry, key, qty: 1 }];
    });
    showToast(
      `تمت إضافة ${newEntry.item.name}`,
      `مضاف إلى قائمة طلبك لفرع ${BRANCHES[activeBranch].shortName}.`
    );
  };

  const handleUpdateOrderQty = (key: string, delta: number) => {
    setOrderItems((prev) =>
      prev
        .map((e) => (e.key === key ? { ...e, qty: e.qty + delta } : e))
        .filter((e) => e.qty > 0)
    );
  };

  const handleConfirmPickup = () => {
    const branchName = BRANCHES[activeBranch].name;
    setOrderDrawerOpen(false);
    setOrderItems([]);
    showToast(
      'تم حفظ قائمة طلبك',
      `يمكنك إظهارها للباريستا عند وصولك إلى ${branchName}.`
    );
  };

  const totalOrderCount = orderItems.reduce((sum, e) => sum + e.qty, 0);

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col pb-24 lg:pb-12">
      <BrandHeader
        activeBranch={activeBranch}
        activeView={activeView}
        orderCount={totalOrderCount}
        onToggleBranch={handleToggleBranch}
        onNavigate={handleNavigate}
        onOpenOrderDrawer={() => setOrderDrawerOpen(true)}
      />

      <main className="flex-1 w-full max-w-md lg:max-w-5xl mx-auto px-page-margin lg:px-8 pt-gutter-lg lg:pt-8 flex flex-col gap-section">
        {activeView === 'branches' ? (
          <>
            {/* Page Heading */}
            <section className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
                فروعنا في اللاذقية
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                تصفح مواقع فروع Mr.Bean وفعّل إشعارات القرب التلقائية.
              </p>
            </section>

            {/* Responsive Layout: faithful stacked column on mobile, balanced 2-column grid on desktop */}
            <div className="flex flex-col gap-section lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
              {/* Map + Proximity Card */}
              <div className="flex flex-col gap-section lg:col-span-6">
                <LatakiaMapCard
                  activeBranch={activeBranch}
                  proximityEnabled={proximityEnabled}
                  activeRadius={activeRadius}
                  liveDistanceText={liveDistances?.[activeBranch].full}
                  userCoords={userCoords}
                  onSelectBranch={setActiveBranch}
                  onBrowseMenu={handleOpenMenu}
                />

                <ProximityCard
                  activeBranch={activeBranch}
                  proximityEnabled={proximityEnabled}
                  activeRadius={activeRadius}
                  gpsStatus={gpsStatus}
                  gpsAccuracy={userCoords?.accuracy ?? null}
                  gpsError={gpsError}
                  notificationPermission={notificationPermission}
                  nativeMode={nativeMode}
                  nativeSyncedCount={nativeSyncedCount}
                  onToggleProximity={() => setProximityEnabled((prev) => !prev)}
                  onSelectRadius={setActiveRadius}
                  onToggleGps={handleToggleGps}
                  onRequestNotifications={handleRequestNotifications}
                  onTestNotification={handleTestNotification}
                />
              </div>

              {/* Branches List */}
              <section
                aria-label="تفاصيل الفروع"
                className="flex flex-col gap-gutter-md lg:col-span-6"
              >
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  تفاصيل الفروع
                </h2>

                <BranchCard
                  branch={BRANCHES.azar}
                  isSelected={activeBranch === 'azar'}
                  liveDistanceShort={liveDistances?.azar.short}
                  onFocusOnMap={() => handleFocusOnMap('azar')}
                  onOpenMenu={() => handleOpenMenu('azar')}
                />

                <BranchCard
                  branch={BRANCHES.corniche}
                  isSelected={activeBranch === 'corniche'}
                  liveDistanceShort={liveDistances?.corniche.short}
                  onFocusOnMap={() => handleFocusOnMap('corniche')}
                  onOpenMenu={() => handleOpenMenu('corniche')}
                />
              </section>
            </div>
          </>
        ) : (
          <MenuView
            activeBranch={activeBranch}
            favorites={favorites}
            onSwitchBranch={setActiveBranch}
            onToggleFavorite={handleToggleFavorite}
            onAddToOrder={handleAddToOrder}
            onBackToBranches={() => handleNavigate('branches')}
          />
        )}
      </main>

      <BottomNav activeView={activeView} onNavigate={handleNavigate} />

      <OrderDrawer
        open={orderDrawerOpen}
        activeBranch={activeBranch}
        items={orderItems}
        onClose={() => setOrderDrawerOpen(false)}
        onUpdateQty={handleUpdateOrderQty}
        onClear={() => setOrderItems([])}
        onConfirmPickup={handleConfirmPickup}
      />

      <ToastBanner
        visible={toast.visible}
        title={toast.title}
        body={toast.body}
        actionLabel={toast.actionLabel}
        onAction={
          toast.actionType === 'menu'
            ? () => handleOpenMenu(toast.targetBranch ?? activeBranch)
            : undefined
        }
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
