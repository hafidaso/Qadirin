import {
  allStructures,
  cnssPrestations,
  concours,
  demarches,
  metadata,
  qadirinSummary,
  regionalStats,
} from '../data/qadirinData';

const CACHE_KEY = 'qadirin_opendata_cache_v1';
const CACHE_VERSION = '2026-12-21.1';

export interface OfflineCacheInfo {
  saved: boolean;
  version: string;
  cachedAt: string;
  sizeKb: number;
  counts: {
    structures: number;
    demarches: number;
    concours: number;
  };
  error?: string;
}

/**
 * Automatically persists the complete official data.gov.ma snapshot
 * into localStorage on first visit (~1.1 MB / 5 MB quota) so Qadirin
 * keeps working instantly on weak or zero rural connectivity.
 */
export function ensureOfflineSnapshot(force = false): OfflineCacheInfo {
  try {
    if (!force) {
      const existingRaw = localStorage.getItem(CACHE_KEY);
      if (existingRaw) {
        const parsed = JSON.parse(existingRaw) as {
          version: string;
          cachedAt: string;
          counts: OfflineCacheInfo['counts'];
        };
        if (parsed.version === CACHE_VERSION) {
          return {
            saved: true,
            version: parsed.version,
            cachedAt: parsed.cachedAt,
            sizeKb: Math.round((existingRaw.length * 2) / 1024),
            counts: parsed.counts,
          };
        }
      }
    }

    const counts = {
      structures: allStructures.length,
      demarches: demarches.length,
      concours: concours.reservedRows.length,
    };
    const payload = {
      version: CACHE_VERSION,
      cachedAt: new Date().toISOString(),
      counts,
      data: {
        structures: allStructures,
        demarches,
        concours,
        regionalStats,
        cnssPrestations,
        qadirinSummary,
        metadata,
      },
    };
    const serialized = JSON.stringify(payload);
    localStorage.setItem(CACHE_KEY, serialized);

    return {
      saved: true,
      version: CACHE_VERSION,
      cachedAt: payload.cachedAt,
      sizeKb: Math.round((serialized.length * 2) / 1024),
      counts,
    };
  } catch (err) {
    return {
      saved: false,
      version: CACHE_VERSION,
      cachedAt: '',
      sizeKb: 0,
      counts: { structures: 0, demarches: 0, concours: 0 },
      error: err instanceof Error ? err.message : 'Quota localStorage dépassé',
    };
  }
}

export function getOfflineCacheInfo(): OfflineCacheInfo {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) {
      return {
        saved: false,
        version: CACHE_VERSION,
        cachedAt: '',
        sizeKb: 0,
        counts: { structures: 0, demarches: 0, concours: 0 },
      };
    }
    const parsed = JSON.parse(raw) as {
      version: string;
      cachedAt: string;
      counts: OfflineCacheInfo['counts'];
    };
    return {
      saved: true,
      version: parsed.version,
      cachedAt: parsed.cachedAt,
      sizeKb: Math.round((raw.length * 2) / 1024),
      counts: parsed.counts,
    };
  } catch {
    return {
      saved: false,
      version: CACHE_VERSION,
      cachedAt: '',
      sizeKb: 0,
      counts: { structures: 0, demarches: 0, concours: 0 },
    };
  }
}

export function clearOfflineSnapshot(): void {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore storage errors
  }
}
