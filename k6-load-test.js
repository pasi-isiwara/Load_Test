import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';
import { BASE_URL, ROUTES, THRESHOLDS, getRandomItem, getRandomThinkTime, createReportSummary } from './config.js';

// Custom metrics for granular per-page performance tracking
const homepageDuration = new Trend('homepage_req_duration', true);
const destinationDuration = new Trend('destination_req_duration', true);
const categoryDuration = new Trend('category_req_duration', true);
const searchDuration = new Trend('search_req_duration', true);
const productDetailDuration = new Trend('product_detail_req_duration', true);

const successfulJourneys = new Counter('successful_user_journeys');
const failedRequestsRate = new Rate('custom_error_rate');

// Default HTTP request parameters
const DEFAULT_PARAMS = {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 (k6-load-test; Anonymous User)',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    'Connection': 'keep-alive',
  },
};

// 22-minute Load Ramp Schedule matching Section 6 of Test Plan
export const options = {
  stages: [
    { duration: '2m', target: 10 },  // Ramp up 0-100 users in 2 minutes
    { duration: '2m', target: 25 },  // Ramp up 100-250 users in 3 minutes
    { duration: '5m', target: 50 },  // Ramp up 250-500 users in 5 minutes
    { duration: '10m', target: 50 }, // Maintain peak 500 users for 10 minutes
    { duration: '2m', target: 0 },    // Ramp down to 0 users in 2 minutes
  ],
  thresholds: {
    ...THRESHOLDS,
    // Additional granular page-specific response thresholds
    'homepage_req_duration': ['p(95)<=3000'],
    'search_req_duration': ['p(95)<=3000'],
    'product_detail_req_duration': ['p(95)<=3000'],
    'custom_error_rate': ['rate<0.01'],
  },
};

export default function () {
  let journeySuccess = true;

  // Step 1: Homepage
  group('01_Homepage', function () {
    const res = http.get(`${BASE_URL}${ROUTES.homepage}`, {
      tags: { page_type: 'homepage' },
    });

    homepageDuration.add(res.timings.duration);
    const passed = check(res, {
      'Homepage status is 200': (r) => r.status >= 200 && r.status < 400,
      'Homepage loaded within 5s': (r) => r.timings.duration <= 5000,
    });

    failedRequestsRate.add(!passed);
    if (!passed) journeySuccess = false;
  });

  sleep(getRandomThinkTime());

  // Step 2: Destination Browsing
  group('02_Destination_Page', function () {
    const destRoute = getRandomItem(ROUTES.destinations);
    const res = http.get(`${BASE_URL}${destRoute}`, {
      tags: { page_type: 'destination' },
    });

    destinationDuration.add(res.timings.duration);
    const passed = check(res, {
      'Destination status is 200': (r) => r.status >= 200 && r.status < 400,
      'Destination page content present': (r) => r.body && r.body.length > 0,
    });

    failedRequestsRate.add(!passed);
    if (!passed) journeySuccess = false;
  });

  sleep(getRandomThinkTime());

  // Step 3: Category Browsing
  group('03_Category_Page', function () {
    const categoryRoute = getRandomItem(ROUTES.categories);
    const res = http.get(`${BASE_URL}${categoryRoute}`, {
      tags: { page_type: 'category' },
    });

    categoryDuration.add(res.timings.duration);
    const passed = check(res, {
      'Category status is 200': (r) => r.status >= 200 && r.status < 400,
      'Category page loaded under 5s': (r) => r.timings.duration <= 5000,
    });

    failedRequestsRate.add(!passed);
    if (!passed) journeySuccess = false;
  });

  sleep(getRandomThinkTime());

  // Step 4: Product Search
  group('04_Product_Search', function () {
    const query = getRandomItem(ROUTES.searchQueries);
    const searchUrl = `${BASE_URL}/search?q=${encodeURIComponent(query)}`;
    const res = http.get(searchUrl, {
      tags: { page_type: 'search' },
    });

    searchDuration.add(res.timings.duration);
    const passed = check(res, {
      'Search status is 200': (r) => r.status >= 200 && r.status < 400,
      'Search response contains data': (r) => r.body && r.body.length > 0,
    });

    failedRequestsRate.add(!passed);
    if (!passed) journeySuccess = false;
  });

  sleep(getRandomThinkTime());

  // Step 5: Product Detail Pages (Hotel, Activity, Package)
  group('05_Product_Detail_Page', function () {
    // Randomly select product type (Hotel, Activity, or Package)
    const productTypes = [
      { type: 'hotel', route: getRandomItem(ROUTES.hotelProducts) },
      { type: 'activity', route: getRandomItem(ROUTES.activityProducts) },
      { type: 'package', route: getRandomItem(ROUTES.packageProducts) },
    ];

    const selectedProduct = getRandomItem(productTypes);
    const res = http.get(`${BASE_URL}${selectedProduct.route}`, {
      tags: { page_type: `product_${selectedProduct.type}` },
    });

    productDetailDuration.add(res.timings.duration);
    const passed = check(res, {
      'Product Detail status is OK': (r) => r.status >= 200 && r.status < 400,
      'Product Detail loaded within 5s': (r) => r.timings.duration <= 5000,
    });

    failedRequestsRate.add(!passed);
    if (!passed) journeySuccess = false;
  });

  sleep(getRandomThinkTime());

  // Step 6: Return to Search / Browse Again
  group('06_Return_To_Search', function () {
    const returnQuery = getRandomItem(ROUTES.searchQueries);
    const res = http.get(`${BASE_URL}/search?q=${encodeURIComponent(returnQuery)}`, {
      tags: { page_type: 'search_return' },
    });

    searchDuration.add(res.timings.duration);
    const passed = check(res, {
      'Return to Search status is OK': (r) => r.status >= 200 && r.status < 400,
    });

    failedRequestsRate.add(!passed);
    if (!passed) journeySuccess = false;
  });

  if (journeySuccess) {
    successfulJourneys.add(1);
  }

  // Final think time before VU loops
  sleep(getRandomThinkTime(2, 5));
}

export function handleSummary(data) {
  return createReportSummary('k6-load-test', data);
}

