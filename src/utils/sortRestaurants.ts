import type {
  CongestionLevel,
  CongestionReport,
  Restaurant,
} from '../types/restaurant';

export type RestaurantSortOption = 'waitingAsc' | 'distanceAsc';

export interface RestaurantWithReportSummary extends Restaurant {
  latestCongestionLevel: CongestionLevel | null;
  latestWaitingTime: number | null;
  lastReportDate: string | null;
  reportCount: number;
}

const getReportTimestamp = (report: CongestionReport): number => {
  const timestamp = Date.parse(report.reportDate);
  return Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp;
};

export const mergeRestaurantReports = (
  restaurants: Restaurant[],
  reports: CongestionReport[],
): RestaurantWithReportSummary[] =>
  restaurants.map((restaurant) => {
    const restaurantReports = reports.filter(
      (report) => report.restaurantId === restaurant.restaurantId,
    );
    const latestReport = restaurantReports.reduce<
      CongestionReport | undefined
    >((latest, report) => {
      if (!latest || getReportTimestamp(report) > getReportTimestamp(latest)) {
        return report;
      }
      return latest;
    }, undefined);

    return {
      ...restaurant,
      latestCongestionLevel: latestReport?.congestionLevel ?? null,
      latestWaitingTime:
        latestReport && Number.isFinite(latestReport.waitingTime)
          ? latestReport.waitingTime
          : null,
      lastReportDate: latestReport?.reportDate ?? null,
      reportCount: restaurantReports.length,
    };
  });

export const sortRestaurants = (
  restaurants: RestaurantWithReportSummary[],
  sortBy: RestaurantSortOption,
): RestaurantWithReportSummary[] =>
  [...restaurants].sort((a, b) => {
    if (sortBy === 'distanceAsc') {
      return a.distanceMeters - b.distanceMeters;
    }

    if (a.latestWaitingTime === null) return b.latestWaitingTime === null ? 0 : 1;
    if (b.latestWaitingTime === null) return -1;
    return a.latestWaitingTime - b.latestWaitingTime;
  });
