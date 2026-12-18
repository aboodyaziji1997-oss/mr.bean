import { BRANCHES, BranchId, ProximityRadius } from '../data/branches';

export interface GeofenceRegion {
  id: BranchId;
  name: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  notificationTitle: string;
  notificationBody: string;
}

interface NativeGeofencePlugin {
  requestPermissions(): Promise<{
    location: 'granted' | 'when-in-use' | 'denied';
    notifications: 'granted' | 'denied';
  }>;
  syncGeofences(options: { regions: GeofenceRegion[] }): Promise<{ activeCount: number }>;
  clearGeofences(): Promise<void>;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins?: {
    MrBeanGeofence?: NativeGeofencePlugin;
  };
}

function getCapacitor(): CapacitorGlobal | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { Capacitor?: CapacitorGlobal };
  return w.Capacitor ?? null;
}

/**
 * Returns true only when running inside a compiled Capacitor Android/iOS app shell.
 */
export function isNativeApp(): boolean {
  const cap = getCapacitor();
  return Boolean(cap?.isNativePlatform?.());
}

export function getNativePlatform(): 'android' | 'ios' | 'web' {
  const cap = getCapacitor();
  const p = cap?.getPlatform?.();
  if (p === 'android' || p === 'ios') return p;
  return 'web';
}

export function buildBranchRegions(radius: ProximityRadius): GeofenceRegion[] {
  const radiusMeters = Number(radius);
  return (['azar', 'corniche'] as BranchId[]).map((id) => {
    const branch = BRANCHES[id];
    return {
      id,
      name: branch.name,
      lat: branch.lat,
      lng: branch.lng,
      radiusMeters,
      notificationTitle: 'هل تناولت قهوتك اليوم؟ اشتقنا لك',
      notificationBody: branch.previewBody,
    };
  });
}

function getPlugin(): NativeGeofencePlugin | null {
  const cap = getCapacitor();
  return cap?.Plugins?.MrBeanGeofence ?? null;
}

/**
 * Requests OS-level background location + notification permissions when inside native Capacitor app.
 */
export async function requestNativeGeofencePermissions(): Promise<{
  location: 'granted' | 'when-in-use' | 'denied';
  notifications: 'granted' | 'denied';
}> {
  const plugin = getPlugin();
  if (!plugin) {
    return { location: 'denied', notifications: 'denied' };
  }
  return plugin.requestPermissions();
}

/**
 * Registers or clears OS-level geofences for both Latakia branches so alerts fire even when closed.
 */
export async function syncNativeGeofences(
  enabled: boolean,
  radius: ProximityRadius
): Promise<{ synced: boolean; activeCount: number }> {
  const plugin = getPlugin();
  if (!plugin) {
    return { synced: false, activeCount: 0 };
  }
  if (!enabled) {
    await plugin.clearGeofences();
    return { synced: true, activeCount: 0 };
  }
  const regions = buildBranchRegions(radius);
  const res = await plugin.syncGeofences({ regions });
  return { synced: true, activeCount: res.activeCount };
}
