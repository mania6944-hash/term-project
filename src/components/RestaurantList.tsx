import { useEffect, useState } from 'react';
import type { FavoriteItem } from '../types/restaurant';
import { getBusinessStatus } from '../utils/businessHours';
import type { RestaurantWithReportSummary } from '../utils/sortRestaurants';

interface RestaurantListProps {
  restaurants: RestaurantWithReportSummary[];
  favorites: FavoriteItem[];
  onToggleFavorite: (restaurantId: string) => void;
}

const formatReportTime = (reportDate: string | null): string => {
  if (!reportDate) return '제보 없음';

  const date = new Date(reportDate);
  if (Number.isNaN(date.getTime())) return '시간 정보 없음';

  return date.toLocaleString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function RestaurantList({
  restaurants,
  favorites,
  onToggleFavorite,
}: RestaurantListProps) {
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(
      () => setCurrentTime(new Date()),
      60_000,
    );
    return () => window.clearInterval(intervalId);
  }, []);

  if (restaurants.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon" aria-hidden="true">
          🍽️
        </span>
        <p>조건에 맞는 식당이 없습니다.</p>
      </div>
    );
  }

  const favoriteRestaurantIds = new Set(
    favorites.map((favorite) => favorite.restaurantId),
  );

  return (
    <ul className="restaurant-list" aria-label="주변 식당 목록">
      {restaurants.map((restaurant) => {
        const congestion = restaurant.latestCongestionLevel;
        const statusClass = congestion
          ? `status-${congestion}`
          : 'status-unknown';
        const isFavorite = favoriteRestaurantIds.has(
          restaurant.restaurantId,
        );
        const businessStatus = restaurant.openingHours
          ? getBusinessStatus(restaurant.openingHours, currentTime)
          : '영업종료';

        return (
          <li className="restaurant-card" key={restaurant.restaurantId}>
            <div className="restaurant-card-top">
              <div className="restaurant-title-group">
                <span className="category-label">{restaurant.category}</span>
                <h3>{restaurant.restaurantName}</h3>
              </div>
              <div className="restaurant-card-actions">
                <button
                  type="button"
                  className={`favorite-button${isFavorite ? ' is-favorite' : ''}`}
                  aria-label={`${isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}: ${restaurant.restaurantName}`}
                  aria-pressed={isFavorite}
                  onClick={() => onToggleFavorite(restaurant.restaurantId)}
                >
                  {isFavorite ? '★' : '☆'}
                </button>
                <span className={`congestion-badge ${statusClass}`}>
                  {congestion ?? '제보 없음'}
                </span>
              </div>
            </div>

            <p className="restaurant-address">{restaurant.address}</p>

            <div className="business-hours-row">
              <span
                className={`business-status ${
                  businessStatus === '영업중' ? 'business-open' : 'business-closed'
                }`}
              >
                {businessStatus}
              </span>
              <span className="business-hours">
                영업시간 {restaurant.openingHours ?? '정보 없음'}
              </span>
            </div>

            <div className="restaurant-metrics">
              <div className="wait-metric">
                <span className="metric-label">예상 대기</span>
                <strong>
                  {restaurant.latestWaitingTime === null
                    ? '정보 없음'
                    : `${restaurant.latestWaitingTime}분`}
                </strong>
              </div>
              <div>
                <span className="metric-label">거리</span>
                <strong>{restaurant.distanceMeters}m</strong>
              </div>
            </div>

            <div
              className={`consensus-indicator${
                restaurant.consensusCount > 0 ? ' has-consensus' : ''
              }`}
              aria-live="polite"
            >
              <span className="consensus-indicator-dot" aria-hidden="true" />
              <span>
                {restaurant.consensusCount > 0
                  ? `최근 20분 내 ${restaurant.consensusCount}명 제보 일치`
                  : '최근 20분 제보 없음'}
              </span>
              {restaurant.consensusCongestionLevel && (
                <strong>{restaurant.consensusCongestionLevel}</strong>
              )}
            </div>

            <div className="restaurant-card-footer">
              <span>
                마지막 제보 <time>{formatReportTime(restaurant.lastReportDate)}</time>
              </span>
              <span>{restaurant.reportCount}건 제보</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
