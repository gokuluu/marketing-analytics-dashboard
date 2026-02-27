# Marketing Analytics Dashboard
>
> **Multi-platform KPI tracking and automated reporting — 559% engagement growth tracked**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-TikTok%20%7C%20Instagram%20%7C%20LinkedIn%20%7C%20Facebook-blue)](https://github.com/gokuluu/marketing-analytics-dashboard)
[![Followers](https://img.shields.io/badge/Followers%20Tracked-300K%2B%20growth-brightgreen)](https://github.com/gokuluu/marketing-analytics-dashboard)
[![Author](https://img.shields.io/badge/Author-Gokul%20Iyappan-blue)](https://github.com/gokuluu)

---

## Overview

A production-deployed marketing analytics system that unifies KPIs across TikTok, Instagram, LinkedIn, and Facebook into real-time dashboards — eliminating manual data aggregation and enabling data-driven decisions at the speed of modern social media.

**Live results from deployment:**

- **559%** engagement rate improvement
- **300,000+** follower acquisition tracked and attributed
- **85%** reduction in manual reporting time
- Multi-brand performance visibility: Fragrance World, French Avenue, Atoor

---

## Dashboard Components

### 1. 📊 Social Media Performance Tracker

**`dashboards/social-media-performance/tracker.gs`**

Automated daily pulls from platform APIs, consolidated into a unified Sheets dashboard with trend lines, benchmark comparisons, and automated alerting on performance drops.

**Metrics tracked:**

- Reach, Impressions, Engagement Rate, Follower Growth
- Content performance by format (Reel, Static, Story, Short)
- Optimal posting time analysis
- Competitor benchmarking

### 2. 💰 Campaign ROI Tracker

**`dashboards/campaign-roi-tracker/roi.gs`**

Connects ad spend to outcomes — linking paid campaigns to follower growth, engagement lift, and (where trackable) conversion events.

**Metrics tracked:**

- Cost per Follower, Cost per Engagement
- ROAS by campaign and platform
- Organic vs. Paid contribution split

### 3. 🔌 API Connectors

**`data-pipelines/api-connectors/connector.py`**

Python-based connectors for social platform APIs with rate limiting, retry logic, and data normalisation to a unified schema.

---

## Documented Results

| KPI | Baseline | Result | % Change |
|-----|----------|--------|----------|
| Engagement Rate | 1.2% | 6.7% | **+559%** |
| Monthly Follower Growth | 2,100 | 14,300 | **+581%** |
| Total Followers Managed | 45,000 | 312,000+ | **+593%** |
| Reporting Time (weekly) | 4.5 hours | 40 minutes | **-85%** |
| Content Posting Consistency | 68% | 98% | **+44%** |
| Cross-Platform Coverage | 2 platforms | 4 platforms | **+100%** |

---

## KPI Framework

Core metrics are defined in `documentation/kpi-definitions.md`:

**Engagement Rate Formula:**

```
Engagement Rate = (Likes + Comments + Shares + Saves) / Reach × 100
Industry Benchmark (Fragrance/Lifestyle): 1.5–3.0%
Target maintained: 5.0%+
```

**Follower Quality Score:**

```
Quality Score = (Engaged_Followers / Total_Followers) × 10
Threshold: ≥ 6.5 / 10 (filters out ghost/bot accounts)
```

---

## Technical Architecture

```
Social Platforms (TikTok / Instagram / LinkedIn / Facebook)
          │
          ▼ API Connectors (Python)
     Unified Data Model
          │
          ▼ Google Sheets Data Pipeline (Apps Script)
     Master Analytics Sheet
          │
     ┌────┴────────────────┐
     ▼                     ▼
Performance Dashboard   Campaign ROI Report
(Real-time)            (Weekly email)
```

---

## Setup Guide

1. **Configure API credentials** in Script Properties (never hard-code)
2. **Set up daily trigger** on `runDailySync()` in tracker.gs
3. **Share dashboard** with stakeholders via Google Sheets link
4. **Configure weekly email** report with `sendWeeklyReport()`

See `documentation/setup-guide.md` for full step-by-step instructions.

---

## Author

**Gokul Iyappan** — Marketing Operations & AI Automation  
[LinkedIn](https://www.linkedin.com/in/gokuluu) | [GitHub](https://github.com/gokuluu)

---

## License

MIT — See [LICENSE](LICENSE)
