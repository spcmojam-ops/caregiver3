
/**
 * FAMILY CAREGIVERS' LOG - ADVANCED SYNC ENGINE V2
 * 
 * This script turns a Google Sheet into a centralized clinical database.
 */

const DB_SHEET_NAME = "SystemState";
const AUDIT_SHEET_NAME = "AuditLogs";

/**
 * Initializes the required sheets if they don't exist
 */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(DB_SHEET_NAME)) {
    ss.insertSheet(DB_SHEET_NAME);
  }
  if (!ss.getSheetByName(AUDIT_SHEET_NAME)) {
    const audit = ss.insertSheet(AUDIT_SHEET_NAME);
    audit.appendRow(["Timestamp", "Operator", "Action", "Details"]);
  }
}

/**
 * GET Handler: Returns the current system state
 */
function doGet(e) {
  setup();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const dbSheet = ss.getSheetByName(DB_SHEET_NAME);
  const data = dbSheet.getRange(1, 1).getValue();
  
  return ContentService.createTextOutput(data || "{}")
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * POST Handler: Updates the system state or appends a log
 */
function doPost(e) {
  setup();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  try {
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action || "PUSH_STATE";
    
    if (action === "PUSH_STATE") {
      const dbSheet = ss.getSheetByName(DB_SHEET_NAME);
      dbSheet.getRange(1, 1).setValue(JSON.stringify(payload.data));
      
      // Audit the sync
      const auditSheet = ss.getSheetByName(AUDIT_SHEET_NAME);
      auditSheet.appendRow([new Date(), payload.operator || "System", "SYNC_PUSH", "Full database update"]);
      
      return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "Cloud state updated" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Unknown action" }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
