# BookLanka Website Performance Test Plan

**Version:** 1.0  
**Environment:** Production (<www.booklanka.com>)

## 1\. Objective

The purpose of this performance test is to evaluate the responsiveness, stability, and overall performance of the BookLanka website under a simulated load of 500 concurrent anonymous users. The test focuses on validating the browsing experience of typical website visitors and identifying potential performance bottlenecks.

## 2\. Scope

Included Pages:  
• Homepage  
• Destination Page  
• Category Page  
• Product Search  
• Hotel Product Page  
• Activity Product Page  
• Package Product Page  
<br/>Excluded:  
• User Login  
• Customer Registration  
• Booking Process  
• Payment Gateway  
• CMS/Admin Portal  
• External APIs (Availability & Booking)

## 3\. Test Environment

Environment: Production  
Web Server: Nginx  
CMS: Statamic  
Framework: Laravel  
PHP: 8.2  
Database: MySQL  
CDN: None  
User Type: Anonymous Visitors

## 4\. Test Tools

• k6 - Load and stress testing  
• k6 Browser - Browser user journey testing  
• Google Lighthouse - Frontend performance assessment

## 5\. Load Test Scenario

Typical user journey:  
Homepage → Destination Page → Category Page → Product Search → Product Detail → Return to Search

## 6\. Load Profile

Target Load: 500 Concurrent Users  
<br/>Ramp-up Schedule:  
• 0-100 users: 2 minutes  
• 100-250 users: 3 minutes  
• 250-500 users: 5 minutes  
• Maintain 500 users: 10 minutes  
• Ramp down: 2 minutes  
<br/>Total Test Duration: 22 minutes

## 7\. Test Scenarios

1\. Homepage Performance  
2\. Destination Browsing  
3\. Category Browsing  
4\. Product Search  
5\. Product Detail Pages (Hotel, Activity, Package)

## 8\. Key Performance Indicators (KPIs)

Website KPIs  
• Concurrent Users: 500  
• Average Response Time: ≤ 2.0 sec  
• 95th Percentile Response Time: ≤ 3.0 sec  
• Maximum Response Time: ≤ 5.0 sec  
• Error Rate: < 1%  
• HTTP Success Rate: > 99%  
<br/>Google Lighthouse  
• Performance: ≥ 90  
• Accessibility: ≥ 90  
• Best Practices: ≥ 90  
• SEO: ≥ 90  
• Largest Contentful Paint (LCP): < 2.5 sec  
• First Contentful Paint (FCP): < 1.8 sec  
• Time to Interactive (TTI): < 3.5 sec  
• Cumulative Layout Shift (CLS): < 0.1  
<br/>Server KPIs  
• CPU Utilization: < 75%  
• Memory Utilization: < 80%  
• MySQL Connections: Stable  
• Nginx Critical Errors: 0  
• HTTP 5xx Errors: 0

## 9\. Success Criteria

• Website remains available throughout the test.  
• Response times remain within KPI thresholds.  
• Error rate remains below 1%.  
• No critical server failures.  
• Lighthouse targets achieved.

## 10\. Deliverables

• k6 Load Test Summary  
• k6 Browser Report  
• Google Lighthouse Report  
• KPI Achievement Summary  
• Performance Bottleneck Analysis  
• Improvement Recommendations

## 11\. Expected Outcomes

Validate support for 500 concurrent anonymous users, establish a performance baseline, identify optimization opportunities, and provide management confidence in the production environment.