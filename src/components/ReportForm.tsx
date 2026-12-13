import { useState, type FormEvent } from 'react';
import type { CongestionLevel, Restaurant } from '../types/restaurant';

export interface NewCongestionReport {
  restaurantId: string;
  congestionLevel: CongestionLevel;
  waitingTime: number;
}

interface ReportFormProps {
  restaurants: Restaurant[];
  onSubmit: (report: NewCongestionReport) => void;
}

const CONGESTION_LEVELS: CongestionLevel[] = ['여유', '보통', '혼잡'];

export default function ReportForm({
  restaurants,
  onSubmit,
}: ReportFormProps) {
  const [restaurantId, setRestaurantId] = useState(
    restaurants[0]?.restaurantId ?? '',
  );
  const [congestionLevel, setCongestionLevel] =
    useState<CongestionLevel>('보통');
  const [waitingTime, setWaitingTime] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!restaurantId) {
      setError('제보할 식당을 선택해 주세요.');
      return;
    }

    if (waitingTime.trim() === '') {
      setError('예상 대기시간을 입력해 주세요.');
      return;
    }

    const parsedWaitingTime = Number(waitingTime);
    if (!Number.isFinite(parsedWaitingTime) || parsedWaitingTime < 0) {
      setError('대기시간은 0 이상의 숫자로 입력해 주세요.');
      return;
    }

    setError('');
    onSubmit({
      restaurantId,
      congestionLevel,
      waitingTime: parsedWaitingTime,
    });
    setWaitingTime('');
  };

  return (
    <form className="report-form" onSubmit={handleSubmit} noValidate>
      <label className="form-field">
        <span>식당 선택</span>
        <select
          value={restaurantId}
          onChange={(event) => setRestaurantId(event.target.value)}
          required
        >
          {restaurants.length === 0 ? (
            <option value="">선택 가능한 식당이 없습니다</option>
          ) : (
            restaurants.map((restaurant) => (
              <option
                key={restaurant.restaurantId}
                value={restaurant.restaurantId}
              >
                {restaurant.restaurantName}
              </option>
            ))
          )}
        </select>
      </label>

      <label className="form-field">
        <span>현재 혼잡도</span>
        <select
          value={congestionLevel}
          onChange={(event) =>
            setCongestionLevel(event.target.value as CongestionLevel)
          }
        >
          {CONGESTION_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </label>

      <label className="form-field">
        <span>예상 대기시간</span>
        <div className="input-with-suffix">
          <input
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={waitingTime}
            onChange={(event) => setWaitingTime(event.target.value)}
            placeholder="예: 10"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'waiting-time-error' : undefined}
          />
          <span aria-hidden="true">분</span>
        </div>
      </label>

      {error && (
        <p className="form-error" id="waiting-time-error" role="alert">
          {error}
        </p>
      )}

      <button
        className="submit-report-button"
        type="submit"
        disabled={restaurants.length === 0}
      >
        제보 등록
      </button>
    </form>
  );
}
