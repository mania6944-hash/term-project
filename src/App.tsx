import { useMemo, useState } from 'react';
import { SEED_REPORTS, SEED_RESTAURANTS } from './data/seedRestaurants';
import ReportForm, { type NewCongestionReport } from './components/ReportForm';
import RestaurantList from './components/RestaurantList';
import type { CongestionReport } from './types/restaurant';
import { loadCongestionReports, saveCongestionReports } from './utils/storage';
import {
  mergeRestaurantReports,
  sortRestaurants,
  type RestaurantSortOption,
} from './utils/sortRestaurants';

const createReportId = (): string =>
  `report-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export default function App() {
  const [reports, setReports] = useState<CongestionReport[]>(() => [
    ...SEED_REPORTS,
    ...loadCongestionReports(),
  ]);
  const [sortBy, setSortBy] = useState<RestaurantSortOption>('waitingAsc');
  const [notice, setNotice] = useState('');

  const restaurants = useMemo(
    () =>
      sortRestaurants(
        mergeRestaurantReports(SEED_RESTAURANTS, reports),
        sortBy,
      ),
    [reports, sortBy],
  );

  const handleReportSubmit = (newReport: NewCongestionReport) => {
    const report: CongestionReport = {
      ...newReport,
      reportId: createReportId(),
      reportDate: new Date().toISOString(),
      reportSource: '사용자 제보',
    };
    const updatedReports = [...reports, report];
    const userReports = updatedReports.filter(
      (item) => item.reportSource === '사용자 제보',
    );

    setReports(updatedReports);
    const saved = saveCongestionReports(userReports);
    setNotice(
      saved
        ? '제보가 등록되어 식당 정보에 반영됐어요.'
        : '제보는 화면에 반영됐지만 브라우저 저장에 실패했어요.',
    );
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#" aria-label="런치레이더 홈">
            <span className="brand-mark" aria-hidden="true">
              <span />
            </span>
            <span>
              <strong>런치레이더</strong>
              <small>LUNCH RADAR</small>
            </span>
          </a>
          <span className="header-location">
            <span aria-hidden="true">⌖</span> 런치대학교 주변
          </span>
        </div>
      </header>

      <main className="page-content">
        <section className="welcome-panel" aria-labelledby="page-title">
          <div className="welcome-copy">
            <p className="eyebrow">오늘 점심, 더 가볍게</p>
            <h1 id="page-title">
              기다림은 줄이고,
              <br />
              점심은 여유롭게.
            </h1>
            <p className="welcome-description">
              주변 식당의 실시간 제보를 확인하고
              <br className="desktop-break" /> 지금 바로 맛있는 점심을 골라보세요.
            </p>
          </div>
          <div className="welcome-illustration" aria-hidden="true">
            <span className="sun-shape" />
            <span className="plate-shape">
              <span className="plate-food">🍛</span>
            </span>
            <span className="sparkle sparkle-one">✦</span>
            <span className="sparkle sparkle-two">✦</span>
          </div>
        </section>

        <div className="dashboard-layout">
          <section className="restaurants-section" aria-labelledby="list-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">NEARBY PLACES</p>
                <h2 id="list-title">주변 식당</h2>
                <p className="section-description">
                  현재 대기 상황을 확인해 보세요.
                </p>
              </div>
              <div className="sort-control" aria-label="식당 정렬 방식">
                <button
                  type="button"
                  className={sortBy === 'waitingAsc' ? 'active' : ''}
                  aria-pressed={sortBy === 'waitingAsc'}
                  onClick={() => setSortBy('waitingAsc')}
                >
                  대기시간순
                </button>
                <button
                  type="button"
                  className={sortBy === 'distanceAsc' ? 'active' : ''}
                  aria-pressed={sortBy === 'distanceAsc'}
                  onClick={() => setSortBy('distanceAsc')}
                >
                  거리순
                </button>
              </div>
            </div>

            <RestaurantList restaurants={restaurants} />
          </section>

          <aside className="report-panel" aria-labelledby="report-title">
            <div className="report-panel-heading">
              <span className="report-icon" aria-hidden="true">
                ✎
              </span>
              <div>
                <p className="eyebrow">SHARE THE MOMENT</p>
                <h2 id="report-title">지금 상황 제보하기</h2>
              </div>
            </div>
            <p className="report-intro">
              여러분의 한 번의 제보가
              <br />
              누군가의 점심시간을 아껴줘요.
            </p>
            <ReportForm
              restaurants={SEED_RESTAURANTS}
              onSubmit={handleReportSubmit}
            />
            {notice && (
              <p className="report-notice" role="status">
                <span aria-hidden="true">✓</span> {notice}
              </p>
            )}
            <p className="privacy-note">
              <span aria-hidden="true">🔒</span> 제보는 이 브라우저에 저장돼요.
            </p>
          </aside>
        </div>

        <footer className="site-footer">
          <span>Lunch Radar</span>
          <span>대학가 점심 탐색을 더 똑똑하게</span>
        </footer>
      </main>
    </div>
  );
}
