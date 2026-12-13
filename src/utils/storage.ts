import type {
  CongestionReport,
  FavoriteItem,
} from '../types/restaurant';

const REPORTS_STORAGE_KEY = 'lunch-radar-reports';
const FAVORITES_STORAGE_KEY = 'lunch-radar-favorites';

// 브라우저 localStorage를 사용하며 별도 서버 없이 동작합니다.
const getLocalStorage = (): Storage | null => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
};

const isCongestionReport = (value: unknown): value is CongestionReport => {
  if (typeof value !== 'object' || value === null) return false;

  const report = value as Record<string, unknown>;
  return (
    typeof report.reportId === 'string' &&
    typeof report.restaurantId === 'string' &&
    (report.congestionLevel === '여유' ||
      report.congestionLevel === '보통' ||
      report.congestionLevel === '혼잡') &&
    typeof report.waitingTime === 'number' &&
    Number.isFinite(report.waitingTime) &&
    typeof report.reportDate === 'string' &&
    (report.reportSource === '초기 데이터' ||
      report.reportSource === '사용자 제보')
  );
};

const isFavoriteItem = (value: unknown): value is FavoriteItem => {
  if (typeof value !== 'object' || value === null) return false;

  const favorite = value as Record<string, unknown>;
  return (
    typeof favorite.favoriteId === 'string' &&
    typeof favorite.restaurantId === 'string' &&
    typeof favorite.createdAt === 'string'
  );
};

const loadArray = <T>(
  key: string,
  isItem: (value: unknown) => value is T,
): T[] => {
  try {
    const storage = getLocalStorage();
    if (!storage) return [];

    const serialized = storage.getItem(key);
    if (serialized === null) return [];

    const parsed: unknown = JSON.parse(serialized);
    return Array.isArray(parsed) && parsed.every(isItem) ? parsed : [];
  } catch {
    return [];
  }
};

const saveArray = <T>(key: string, items: T[]): boolean => {
  try {
    const storage = getLocalStorage();
    if (!storage) return false;

    storage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
};

export const loadCongestionReports = (): CongestionReport[] =>
  loadArray(REPORTS_STORAGE_KEY, isCongestionReport);

export const saveCongestionReports = (
  reports: CongestionReport[],
): boolean => saveArray(REPORTS_STORAGE_KEY, reports);

export const loadFavorites = (): FavoriteItem[] =>
  loadArray(FAVORITES_STORAGE_KEY, isFavoriteItem);

export const saveFavorites = (favorites: FavoriteItem[]): boolean =>
  saveArray(FAVORITES_STORAGE_KEY, favorites);
