import type {
  CongestionLevel,
  CongestionReport,
  Restaurant,
  RestaurantReportConsensus,
} from '../types/restaurant';

export type RestaurantSortOption = 'waitingAsc' | 'distanceAsc';

export interface RestaurantWithReportSummary
  extends Restaurant, RestaurantReportConsensus {
  latestCongestionLevel: CongestionLevel | null;
  latestWaitingTime: number | null;
  lastReportDate: string | null;
  reportCount: number;
}

const CONSENSUS_WINDOW_MS = 20 * 60 * 1000;

const getReportTimestamp = (report: CongestionReport): number => {
  const timestamp = Date.parse(report.reportDate);
  return Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp;
};

export const mergeRestaurantReports = (
  restaurants: Restaurant[],
  reports: CongestionReport[],
  now: number = Date.now(),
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

    const recentReports = restaurantReports.filter((report) => {
      const timestamp = getReportTimestamp(report);
      return timestamp >= now - CONSENSUS_WINDOW_MS && timestamp <= now;
    });
    const consensusCounts = new Map<CongestionLevel, number>();
    for (const report of recentReports) {
      consensusCounts.set(
        report.congestionLevel,
        (consensusCounts.get(report.congestionLevel) ?? 0) + 1,
      );
    }

    const highestConsensusCount = Math.max(0, ...consensusCounts.values());
    const consensusCongestionLevel =
      highestConsensusCount === 0
        ? null
        : recentReports
            .filter(
              (report) =>
                consensusCounts.get(report.congestionLevel) ===
                highestConsensusCount,
            )
            .reduce<CongestionReport | undefined>((latest, report) => {
              if (
                !latest ||
                getReportTimestamp(report) > getReportTimestamp(latest)
              ) {
                return report;
              }
              return latest;
            }, undefined)?.congestionLevel ?? null;

    return {
      ...restaurant,
      latestCongestionLevel: latestReport?.congestionLevel ?? null,
      latestWaitingTime:
        latestReport && Number.isFinite(latestReport.waitingTime)
          ? latestReport.waitingTime
          : null,
      lastReportDate: latestReport?.reportDate ?? null,
      reportCount: restaurantReports.length,
      consensusCongestionLevel,
      consensusCount: highestConsensusCount,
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
