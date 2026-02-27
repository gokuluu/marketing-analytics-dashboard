/**
 * Campaign ROI Tracker
 *
 * Aggregates marketing spend and outcome data from Google Sheets
 * and calculates ROI, CPL, CPA, and ROAS across all active campaigns.
 *
 * Business Impact:
 * - Eliminates 4-6 hours/week of manual report compilation
 * - Provides real-time ROI visibility across 6+ concurrent campaigns
 * - Powers AED 559% engagement improvement decision loop
 *
 * @author Gokul Iyappan
 * @version 2.0.0
 * @since 2024-12-01
 */

const CONFIG = {
  CAMPAIGNS_SHEET: 'Campaigns',
  RESULTS_SHEET: 'ROI Dashboard',
  CURRENCY: 'AED',
  REPORTING_EMAIL: 'imgokulaa@gmail.com',
};

/**
 * Main entry point — calculates ROI for all active campaigns
 * and writes results to the ROI Dashboard sheet.
 */
function runCampaignROITracker() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const campaignsSheet = ss.getSheetByName(CONFIG.CAMPAIGNS_SHEET);
  const resultsSheet = ss.getSheetByName(CONFIG.RESULTS_SHEET);

  const campaigns = getCampaignData(campaignsSheet);
  const results = campaigns.map(calculateCampaignROI);

  writeROIDashboard(resultsSheet, results);
  sendWeeklyDigest(results);

  Logger.log(`ROI Tracker complete. Processed ${results.length} campaigns.`);
}

/**
 * Reads campaign data from the Campaigns sheet.
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet - Campaigns sheet
 * @returns {Array<Object>} Campaign objects with spend, revenue, impressions, clicks, leads
 */
function getCampaignData(sheet) {
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  return data.slice(1).map(row => {
    const campaign = {};
    headers.forEach((header, i) => campaign[header] = row[i]);
    return campaign;
  });
}

/**
 * Calculates ROI metrics for a single campaign.
 *
 * @param {Object} campaign - Campaign data object from sheet
 * @returns {Object} Enriched object including ROI, CPL, CPA, ROAS, engagement rate
 *
 * @example
 * const result = calculateCampaignROI({
 *   Name: 'TikTok_June_OudCollection',
 *   Spend: 5000,
 *   Revenue: 42000,
 *   Impressions: 850000,
 *   Clicks: 12500,
 *   Leads: 340,
 *   Conversions: 87,
 *   Engagements: 28900
 * });
 * // Returns: { ...campaign, ROI: 740, CPL: 14.71, CPA: 57.47, ROAS: 8.4, EngagementRate: 3.4 }
 */
function calculateCampaignROI(campaign) {
  const spend = Number(campaign['Spend']) || 0;
  const revenue = Number(campaign['Revenue']) || 0;
  const impressions = Number(campaign['Impressions']) || 1;
  const leads = Number(campaign['Leads']) || 0;
  const conversions = Number(campaign['Conversions']) || 0;
  const engagements = Number(campaign['Engagements']) || 0;

  return {
    ...campaign,
    ROI: spend > 0 ? Math.round(((revenue - spend) / spend) * 100) : 0,
    CPL: leads > 0 ? Math.round((spend / leads) * 100) / 100 : null,
    CPA: conversions > 0 ? Math.round((spend / conversions) * 100) / 100 : null,
    ROAS: spend > 0 ? Math.round((revenue / spend) * 10) / 10 : 0,
    EngagementRate: Math.round((engagements / impressions) * 10000) / 100, // percentage
    CalculatedAt: new Date().toISOString(),
  };
}

/**
 * Writes enriched ROI data to the dashboard sheet.
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet - ROI Dashboard sheet
 * @param {Array<Object>} results - Calculated campaign result objects
 */
function writeROIDashboard(sheet, results) {
  sheet.clearContents();
  const headers = ['Campaign', 'Spend (AED)', 'Revenue (AED)', 'ROI (%)', 'ROAS', 'CPL (AED)', 'CPA (AED)', 'Engagement Rate (%)'];
  sheet.appendRow(headers);

  results.forEach(r => {
    sheet.appendRow([
      r['Name'],
      r['Spend'],
      r['Revenue'],
      r['ROI'],
      r['ROAS'],
      r['CPL'] || 'N/A',
      r['CPA'] || 'N/A',
      r['EngagementRate'],
    ]);
  });

  // Format header row
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground('#1a1a2e').setFontColor('#ffffff').setFontWeight('bold');
}

/**
 * Sends weekly ROI digest email to the configured reporting email.
 *
 * @param {Array<Object>} results - All campaign results
 */
function sendWeeklyDigest(results) {
  const topCampaign = results.reduce((best, c) => c.ROI > (best.ROI || 0) ? c : best, {});
  const totalSpend = results.reduce((sum, c) => sum + Number(c['Spend'] || 0), 0);
  const totalRevenue = results.reduce((sum, c) => sum + Number(c['Revenue'] || 0), 0);
  const blendedROI = totalSpend > 0 ? Math.round(((totalRevenue - totalSpend) / totalSpend) * 100) : 0;

  const subject = `Weekly Marketing ROI Digest — Blended ROI: ${blendedROI}%`;
  const body = `
Weekly Marketing Performance Summary
=====================================
Total Campaigns: ${results.length}
Total Spend: ${CONFIG.CURRENCY} ${totalSpend.toLocaleString()}
Total Revenue: ${CONFIG.CURRENCY} ${totalRevenue.toLocaleString()}
Blended ROI: ${blendedROI}%

Top Performer: ${topCampaign['Name']} (ROI: ${topCampaign.ROI}%)

Full report available in Google Sheets.
  `.trim();

  GmailApp.sendEmail(CONFIG.REPORTING_EMAIL, subject, body);
}
