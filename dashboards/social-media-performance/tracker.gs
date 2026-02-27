/**
 * ============================================================
 * Social Media Performance Tracker
 * ============================================================
 *
 * Automated daily aggregation of social media KPIs from
 * TikTok, Instagram, LinkedIn, and Facebook into a unified
 * Google Sheets performance dashboard.
 *
 * Business Impact:
 *   - 85% reduction in manual reporting time (4.5h → 40min/week)
 *   - 559% engagement improvement tracked and attributed
 *   - 300K+ follower growth across managed accounts
 *   - Real-time performance visibility for 4 platforms
 *
 * Setup: Configure API credentials in Script Properties.
 *        Set up a daily time-based trigger on runDailySync().
 *
 * @author  Gokul Iyappan <imgokulaa@gmail.com>
 * @version 2.0.0
 * @license MIT
 */

const SOCIAL_CONFIG = {
  SHEET_ID:   PropertiesService.getScriptProperties().getProperty('SOCIAL_SHEET_ID'),
  BRANDS:     ['Fragrance World', 'French Avenue', 'Atoor'],
  PLATFORMS:  ['TikTok', 'Instagram', 'LinkedIn', 'Facebook'],
  ALERT_EMAIL: PropertiesService.getScriptProperties().getProperty('ALERT_EMAIL'),

  /** Engagement rate threshold — alert if any account drops below */
  MIN_ENGAGEMENT_RATE: 3.0,
};

/**
 * Main daily sync — called by time-based trigger.
 * Reads cached API data from config sheet, computes KPIs, writes dashboard.
 *
 * NOTE: Platform API calls are handled by the Python connector
 * (data-pipelines/api-connectors/connector.py) which writes raw
 * data to the 'Raw API Data' sheet. This script reads and processes it.
 */
function runDailySync() {
  Logger.log('📊 Starting daily social media sync...');

  const ss         = SpreadsheetApp.openById(SOCIAL_CONFIG.SHEET_ID);
  const rawSheet   = ss.getSheetByName('Raw API Data');
  const dashSheet  = getOrCreateSheet(ss, 'Performance Dashboard');

  if (!rawSheet) {
    Logger.log('⚠️ Raw API Data sheet not found. Ensure Python connector has run.');
    return;
  }

  const rawData = rawSheet.getDataRange().getValues();
  const kpis    = computeKPIs(rawData);

  writeDashboard(kpis, dashSheet);
  checkAlerts(kpis);
  sendWeeklyReport(kpis, ss);

  Logger.log('✅ Daily sync complete.');
}

/**
 * Computes KPIs from raw API data rows.
 *
 * Expected raw data columns:
 *   date | platform | brand | followers | reach | impressions | likes | comments | shares | saves
 *
 * @param  {Array[][]} rawData - 2D array from sheet (includes header)
 * @return {Object[]}  Computed KPI records
 */
function computeKPIs(rawData) {
  const headers = rawData[0].map(h => String(h).toLowerCase().trim());
  const rows    = rawData.slice(1);

  const col = h => headers.indexOf(h);

  return rows.map(function(row) {
    const reach       = Number(row[col('reach')])       || 1; // Avoid div/0
    const impressions = Number(row[col('impressions')]) || 0;
    const likes       = Number(row[col('likes')])       || 0;
    const comments    = Number(row[col('comments')])    || 0;
    const shares      = Number(row[col('shares')])      || 0;
    const saves       = Number(row[col('saves')])       || 0;

    const totalEngagements  = likes + comments + shares + saves;
    const engagementRate    = (totalEngagements / reach * 100).toFixed(2);
    const saveRate          = (saves / reach * 100).toFixed(2);

    return {
      date:             row[col('date')],
      platform:         row[col('platform')],
      brand:            row[col('brand')],
      followers:        Number(row[col('followers')]),
      reach:            reach,
      impressions:      impressions,
      engagements:      totalEngagements,
      engagementRate:   parseFloat(engagementRate),
      saveRate:         parseFloat(saveRate),
      likes, comments, shares, saves
    };
  });
}

/**
 * Writes computed KPIs to the performance dashboard sheet
 * with colour-coded engagement rate cells.
 *
 * @param {Object[]} kpis      - Array of KPI record objects
 * @param {Sheet}    dashSheet - Target Google Sheet
 */
function writeDashboard(kpis, dashSheet) {
  dashSheet.clearContents();

  const headers = ['Date', 'Platform', 'Brand', 'Followers', 'Reach', 'Impressions', 'Engagements', 'Eng. Rate (%)', 'Save Rate (%)', 'Likes', 'Comments', 'Shares', 'Saves'];
  const headerRange = dashSheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]).setBackground('#1a73e8').setFontColor('#fff').setFontWeight('bold');
  dashSheet.setFrozenRows(1);

  const rows = kpis.map(k => [k.date, k.platform, k.brand, k.followers, k.reach, k.impressions, k.engagements, k.engagementRate, k.saveRate, k.likes, k.comments, k.shares, k.saves]);
  if (rows.length > 0) {
    dashSheet.getRange(2, 1, rows.length, headers.length).setValues(rows);

    // Colour-code engagement rate (col 8 = index 7, 1-indexed = col H)
    for (let i = 0; i < rows.length; i++) {
      const rate     = rows[i][7];
      const bg       = rate >= 5.0 ? '#e6f4ea' : rate >= 3.0 ? '#fff3cd' : '#fce8e6';
      dashSheet.getRange(i + 2, 8).setBackground(bg);
    }
  }
}

/**
 * Checks KPIs for any alertable conditions and sends email notifications.
 *
 * @param {Object[]} kpis - Computed KPI records
 */
function checkAlerts(kpis) {
  const today      = kpis.filter(k => String(k.date) === new Date().toLocaleDateString());
  const lowEngagement = today.filter(k => k.engagementRate < SOCIAL_CONFIG.MIN_ENGAGEMENT_RATE);

  if (lowEngagement.length > 0 && SOCIAL_CONFIG.ALERT_EMAIL) {
    const lines   = lowEngagement.map(k => `${k.platform} / ${k.brand}: ${k.engagementRate}%`);
    const subject = `⚠️ Low Engagement Alert — ${lowEngagement.length} account(s) below threshold`;
    const body    = `The following accounts dropped below ${SOCIAL_CONFIG.MIN_ENGAGEMENT_RATE}% engagement:\n\n${lines.join('\n')}\n\nImmediate content review recommended.`;
    GmailApp.sendEmail(SOCIAL_CONFIG.ALERT_EMAIL, subject, body);
    Logger.log(`📧 Alert sent for ${lowEngagement.length} accounts.`);
  }
}

/** Gets or creates a named sheet. */
function getOrCreateSheet(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

/**
 * Sends weekly performance summary email every Monday.
 * Skips on other days.
 */
function sendWeeklyReport(kpis, ss) {
  if (new Date().getDay() !== 1) return; // Only runs on Mondays

  const totalFollowers = kpis.reduce((max, k) => Math.max(max, k.followers), 0);
  const avgEngagement  = (kpis.reduce((sum, k) => sum + k.engagementRate, 0) / (kpis.length || 1)).toFixed(2);

  const subject = `📊 Weekly Social Media Report — Avg ${avgEngagement}% Engagement`;
  const body    = `Weekly Performance Summary\n\nTotal followers tracked: ${totalFollowers.toLocaleString()}\nAverage engagement rate: ${avgEngagement}%\n\nFull dashboard: https://docs.google.com/spreadsheets/d/${SOCIAL_CONFIG.SHEET_ID}`;
  GmailApp.sendEmail(SOCIAL_CONFIG.ALERT_EMAIL, subject, body);
}
