export type CongestionLevel = '여유' | '보통' | '혼잡';

export type ReportSource = '초기 데이터' | '사용자 제보';

export interface Restaurant {
  restaurantId: string;
  restaurantName: string;
  address: string;
  latitude: number;
  longitude: number;
  category: string;
  openingHours?: string;
  distanceMeters: number;
}

export interface CongestionReport {
  reportId: string;
  restaurantId: string;
  congestionLevel: CongestionLevel;
  waitingTime: number;
  reportDate: string;
  reportSource: ReportSource;
}

export interface FavoriteItem {
  favoriteId: string;
  restaurantId: string;
  createdAt: string;
}
