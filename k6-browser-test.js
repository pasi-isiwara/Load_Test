import { browser } from 'k6/browser';
import { check, sleep } from 'k6';
import { BASE_URL, ROUTES, getRandomItem, getRandomThinkTime, createReportSummary } from './config.js';

export const options = {
  scenarios: {
    browser_journey: {
      executor: 'shared-iterations',
      exec: 'browserUserJourney',
      vus: 2,
      iterations: 10,
      maxDuration: '10m',
      options: {
        browser: {
          type: 'chromium',
          args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
        },
      },
    },
  },
  thresholds: {
    checks: ['rate>=0.90'],
    browser_http_req_duration: ['p(95)<=8000'],
  },
};

export async function browserUserJourney() {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultNavigationTimeout(60000); // 60s timeout for browser page loads under load

  try {
    // 1. Visit Homepage
    await page.goto(`${BASE_URL}${ROUTES.homepage}`, { waitUntil: 'domcontentloaded' });
    const pageTitle = await page.title();
    check(page, {
      'Browser Homepage loaded successfully': () => pageTitle.length > 0,
    });

    await page.waitForTimeout(2000);

    // 2. Visit Destination Page
    const destinationPath = getRandomItem(ROUTES.destinations);
    await page.goto(`${BASE_URL}${destinationPath}`, { waitUntil: 'domcontentloaded' });
    const currentUrl = page.url();
    check(page, {
      'Browser Destination page active': () => currentUrl.includes('destination'),
    });

    await page.waitForTimeout(2000);

    // 3. Visit Category Page
    const categoryPath = getRandomItem(ROUTES.categories);
    await page.goto(`${BASE_URL}${categoryPath}`, { waitUntil: 'domcontentloaded' });

    await page.waitForTimeout(2000);

    // 4. Execute Product Search
    const searchQuery = getRandomItem(ROUTES.searchQueries);
    const searchUrl = `${BASE_URL}/search?q=${encodeURIComponent(searchQuery)}`;
    await page.goto(searchUrl, { waitUntil: 'domcontentloaded' });

    await page.waitForTimeout(2000);

    // 5. Open Product Detail Page
    const productRoute = getRandomItem(ROUTES.hotelProducts);
    await page.goto(`${BASE_URL}${productRoute}`, { waitUntil: 'domcontentloaded' });
    const pageContent = await page.content();
    check(page, {
      'Browser Product detail page rendered': () => pageContent.length > 500,
    });

  } catch (error) {
    console.error(`Browser journey error: ${error}`);
  } finally {
    await page.close();
    await context.close();
  }
}

export function handleSummary(data) {
  return createReportSummary('k6-browser-test', data);
}

