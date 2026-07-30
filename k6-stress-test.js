import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL, ROUTES, THRESHOLDS, getRandomItem, createReportSummary } from './config.js';

// Stress Test Options: Escalates beyond 500 VUs up to 1000 VUs to determine system breaking point
export const options = {
  stages: [
    { duration: '2m', target: 200 },   // Warmup to 200 VUs
    { duration: '3m', target: 500 },   // Target 500 VUs baseline
    { duration: '5m', target: 750 },   // Stress step 1: 750 VUs
    { duration: '5m', target: 1000 },  // Stress step 2: 1000 VUs (Peak Stress)
    { duration: '3m', target: 1000 },  // Hold peak stress for 3 minutes
    { duration: '2m', target: 0 },     // Cool down
  ],
  thresholds: {
    ...THRESHOLDS,
  },
};

export default function () {
  // Heavy concurrent search & detail page requests under stress
  const searchTerms = ['hotel', 'colombo', 'tour', 'beach', 'safari'];
  const query = getRandomItem(searchTerms);

  const resSearch = http.get(`${BASE_URL}/search?q=${encodeURIComponent(query)}`);
  check(resSearch, {
    'Stress search status 200': (r) => r.status === 200,
    'Stress search time <= 3s': (r) => r.timings.duration <= 3000,
  });

  sleep(1);

  const detailRoute = getRandomItem([
    ...ROUTES.hotelProducts,
    ...ROUTES.activityProducts,
    ...ROUTES.packageProducts,
  ]);

  const resDetail = http.get(`${BASE_URL}${detailRoute}`);
  check(resDetail, {
    'Stress detail status 200': (r) => r.status === 200,
  });

  sleep(1);
}

export function handleSummary(data) {
  return createReportSummary('k6-stress-test', data);
}

