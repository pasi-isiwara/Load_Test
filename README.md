# BookLanka Performance Test Suite (k6)

This repository contains the complete performance testing suite for **BookLanka**, designed strictly according to [BookLanka_Performance_Test_Plan_v1.0.md](file:///d:/testing/load_test/BookLanka_Performance_Test_Plan_v1.0.md).

## Test Suite Structure

- **[config.js](file:///d:/testing/load_test/config.js)**: Centralized configuration containing base URLs, target routes (Homepage, Destinations, Categories, Search, Products), SLA thresholds, and randomized think times.
- **[k6-load-test.js](file:///d:/testing/load_test/k6-load-test.js)**: Core **500 Concurrent VU Protocol Load Test** implementing the exact 22-minute ramp profile and end-to-end user journeys.
- **[k6-browser-test.js](file:///d:/testing/load_test/k6-browser-test.js)**: **k6 Browser End-to-End User Journey Test** using Chromium to measure browser rendering and DOM performance.
- **[k6-stress-test.js](file:///d:/testing/load_test/k6-stress-test.js)**: Stress testing script ramping up to 1,000 VUs to determine system breaking points.

---

## Load Ramp Schedule (500 Concurrent VUs)

| Phase | Duration | Target Load (VUs) | Goal |
|---|---|---|---|
| Phase 1 | 2 mins | 0 → 100 VUs | Initial Ramp-up |
| Phase 2 | 3 mins | 100 → 250 VUs | Moderate Load Ramp |
| Phase 3 | 5 mins | 250 → 500 VUs | Full Target Load Ramp |
| Phase 4 | 10 mins | 500 VUs (Hold) | Peak Steady State Validation |
| Phase 5 | 2 mins | 500 → 0 VUs | Ramp Down & Cool-off |
| **Total** | **22 mins** | **500 VUs** | **Complete Load Test** |

---

## KPI Thresholds (Enforced automatically)

- **HTTP Error Rate**: `< 1%` (`http_req_failed < 0.01`)
- **HTTP Success Rate**: `> 99%`
- **Average Response Time**: `≤ 2.0s` (`avg <= 2000ms`)
- **95th Percentile Response Time**: `≤ 3.0s` (`p(95) <= 3000ms`)
- **Maximum Response Time**: `≤ 5.0s` (`max <= 5000ms`)

---

## User Journey Flow

Each simulated anonymous user traverses:
```
Homepage (/) 
   ➔ Destination Page (/destinations/*) 
   ➔ Category Page (/categories/*) 
   ➔ Product Search (/search?q=*) 
   ➔ Product Detail Page (Hotel / Activity / Package) 
   ➔ Return to Search
```

---

## How to Run the Tests

### Prerequisites
1. Install [k6](https://k6.io/docs/getting-started/installation/):
   ```bash
   # Windows (winget or choco)
   winget install k6 --source winget
   # OR
   choco install k6
   ```

### 1. Verification / Dry-Run (Quick test with 1 VU)
Run a quick 1-VU check to verify route availability and script logic:
```bash
k6 run --vus 1 --duration 10s k6-load-test.js
```

### 2. Full 500 VU Load Test (22 Minutes)
Run the standard load test:
```bash
k6 run k6-load-test.js
```

Overriding target environment URL via environment variable:
```bash
k6 run -e BASE_URL=https://www.booklanka.com k6-load-test.js
```

### 3. k6 Browser Test (Chromium End-to-End)
Run the browser journey test (requires `k6` with browser support enabled):
```bash
K6_BROWSER_ENABLED=true k6 run k6-browser-test.js
```

### 4. Stress Test (Up to 1,000 VUs)
Run stress test to find breaking points beyond 500 VUs:
```bash
k6 run k6-stress-test.js
```

---

## Exporting Test Reports & Metrics

Running any test (`k6 run <script>.js`) automatically exports formatted **HTML reports** and **Text summaries** to a dedicated, timestamped folder for future reference:

```
reports/
├── k6-load-test/
│   ├── latest/               (Latest run shortcut)
│   │   ├── summary.html
│   │   └── summary.txt
│   └── YYYY-MM-DD_HH-mm-ss/  (Historical archive per run)
│       ├── summary.html
│       └── summary.txt
├── k6-browser-test/
│   ├── latest/
│   │   ├── summary.html
│   │   └── summary.txt
│   └── YYYY-MM-DD_HH-mm-ss/
│       ├── summary.html
│       └── summary.txt
└── k6-stress-test/
    ├── latest/
    │   ├── summary.html
    │   └── summary.txt
    └── YYYY-MM-DD_HH-mm-ss/
        ├── summary.html
        └── summary.txt
```

### Viewing Reports
- Open `reports/<test-name>/latest/summary.html` in any web browser to view the latest interactive HTML performance report.
- Historical test runs are preserved under `reports/<test-name>/<timestamp>/` for future comparison and auditing.

