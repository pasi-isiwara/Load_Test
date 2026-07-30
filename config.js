import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

// Configuration file for BookLanka k6 Performance Test Suite
// Based on BookLanka_Performance_Test_Plan_v1.0.md

export const BASE_URL = __ENV.BASE_URL || 'https://www.booklanka.com';

// User think time range in seconds (simulating human behavior)
export const THINK_TIME = {
  min: 1,
  max: 4,
};

// Route datasets covering all in-scope pages
export const ROUTES = {
  homepage: '/',
  destinations: [
    '/destination/sri-lanka',
    '/destination/sri-lanka/north-coast',
    '/destination/sri-lanka/north-coast/kalpitiya',
    '/destination/sri-lanka/south-coast/galle',
    '/destination/sri-lanka/cultural-triangle/sigiriya',
    '/destination/sri-lanka/hill-country/nuwara-eliya',
  ],
  categories: [
    '/category/adventure-experiences',
    '/things-to-do',
    '/places-to-stay',
    '/packages',
  ],
  searchQueries: [
    'colombo',
    'beach',
    'safari',
    'kandy',
    'luxury',
    'sigiriya',
  ],
  hotelProducts: [
    '/sri-lanka/west-coast/colombo/sofia-colombo-city-hotel',
    '/sri-lanka/south-coast/mirissa/mirissa-beach-villa-1',
    '/sri-lanka/south-coast/south-coast/jetwing-kaduruketha',
  ],
  activityProducts: [
    '/sri-lanka/south-coast/mirissa/scuba-diving-in-mirissa-7',
    '/sri-lanka/west-coast/colombo/sigiriya-and-dambulla-from-colombo',
    '/sri-lanka/south-coast/bentota/bentota-city-tour-from-ahangama',
  ],
  packageProducts: [
    '/sri-lanka/colombo/colombo/ramayana-heritage-trail-4-nights-5-days',
    '/sri-lanka/cultural-triangle/sigiriya/4-day-cultural-heritage-tour',
    '/sri-lanka/hill-country/nuwara-eliya/10-day-discover-sri-lanka-culture-wildlife',
  ],
};

// KPI Thresholds defined in Section 8 of the Test Plan
export const THRESHOLDS = {
  http_req_failed: ['rate<0.01'],   // Error rate < 1% (Success rate > 99%)
  http_req_duration: [
    'avg<=2000',                     // Average response time <= 2.0s
    'p(95)<=3000',                   // 95th percentile <= 3.0s
    'max<=5000',                     // Maximum response time <= 5.0s
  ],
};

/**
 * Utility function to pick a random element from an array
 */
export function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Utility function to generate a random sleep/think time duration between min and max seconds
 */
export function getRandomThinkTime(min = THINK_TIME.min, max = THINK_TIME.max) {
  return Math.random() * (max - min) + min;
}

/**
 * Helper function to create timestamped HTML and text report summaries.
 * Saves reports in reports/<testFolderName>/<timestamp>/ and updates reports/<testFolderName>/latest/
 */
export function createReportSummary(testFolderName, data) {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timestamp = `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;

  let htmlContent;
  try {
    htmlContent = htmlReport(data, { title: `BookLanka Test Report - ${testFolderName}` });
  } catch (e) {
    htmlContent = `<!DOCTYPE html><html><head><title>Report</title></head><body><h1>Summary for ${testFolderName}</h1><p>Date: ${timestamp}</p></body></html>`;
  }

  let textContent;
  try {
    textContent = textSummary(data, { indent: ' ', enableColors: false });
  } catch (e) {
    textContent = `Test Summary for ${testFolderName} (${timestamp})`;
  }

  let stdoutContent;
  try {
    stdoutContent = textSummary(data, { indent: ' ', enableColors: true });
  } catch (e) {
    stdoutContent = textContent;
  }

  return {
    [`reports/${testFolderName}/summary-${timestamp}.html`]: htmlContent,
    [`reports/${testFolderName}/summary-${timestamp}.txt`]: textContent,
    [`reports/${testFolderName}/summary-latest.html`]: htmlContent,
    [`reports/${testFolderName}/summary-latest.txt`]: textContent,
    stdout: stdoutContent,
  };
}


