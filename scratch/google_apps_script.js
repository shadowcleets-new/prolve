// --- CONFIGURATION ---
// Set this to match your GOOGLE_SHEETS_API_KEY environment variable.
// If empty, authentication checks will be skipped.
var SECRET_KEY = ""; 

function verifySecret(e, payload) {
  if (!SECRET_KEY) return true;
  
  // 1. Check headers (for POST requests)
  if (e && e.parameter && e.parameter['X-Prolve-Secret'] === SECRET_KEY) return true;
  
  // 2. Check query params (for GET requests)
  if (e && e.parameter && e.parameter.secret === SECRET_KEY) return true;
  
  // 3. Check post payload (for POST requests)
  if (payload && payload.secret === SECRET_KEY) return true;
  
  return false;
}

function doGet(e) {
  if (!verifySecret(e, null)) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Unauthorized' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet;
  
  if (e.parameter.tab === 'feedback') {
    sheet = ss.getSheetByName('Feedback') || ss.insertSheet('Feedback');
    
    // Ensure Feedback headers exist if sheet is new
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['ID', 'Feedback Type', 'Message', 'Screenshot', 'Page', 'User Agent', 'Created At']);
    }
    
    var data = sheet.getDataRange().getValues();
    var results = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      results.push({
        id: row[0],
        feedback_type: row[1],
        message: row[2],
        screenshot: row[3],
        page: row[4],
        user_agent: row[5],
        created_at: row[6]
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify(results))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Invalid tab parameter' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    // Wait for up to 30 seconds to acquire the lock
    lock.waitLock(30000);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Could not acquire script lock: ' + err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  try {
    var payload = JSON.parse(e.postData.contents);
    
    if (!verifySecret(e, payload)) {
      return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Unauthorized' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Check if the payload is for feedback
    if (payload.type === 'feedback') {
      var feedbackSheet = ss.getSheetByName('Feedback') || ss.insertSheet('Feedback');
      if (feedbackSheet.getLastRow() === 0) {
        feedbackSheet.appendRow(['ID', 'Feedback Type', 'Message', 'Screenshot', 'Page', 'User Agent', 'Created At']);
      }
      feedbackSheet.appendRow([
        payload.id,
        payload.feedback_type,
        payload.message,
        payload.screenshot,
        payload.page,
        payload.user_agent,
        payload.created_at
      ]);
      return ContentService.createTextOutput(JSON.stringify({ status: 'success', id: payload.id }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    var sheet = ss.getSheetByName('Problems') || ss.getSheets()[0];
    
    if (payload.action === 'create') {
      // Ensure headers exist if sheet is new
      if (sheet.getLastRow() === 0) {
        sheet.appendRow([
          'ID', 'Date', 'Time', 'Feedback', 'Category', 'Suggested Title', 'Issue Type', 
          'Votes', 'Status', 'Language', 'City', 'State', 'Major Outfit Source', 
          'Translated Text', 'Severity', 'Sentiment', 'Confidence', 'User Edited'
        ]);
      }
      
      sheet.appendRow([
        payload.id,
        payload.date,
        payload.time,
        payload.feedback,
        payload.category,
        payload.suggested_title,
        payload.issue_type,
        payload.votes || 0,
        payload.status || 'open',
        payload.language,
        payload.city,
        payload.state,
        payload.major_outfit_source,
        payload.translated_text,
        payload.severity,
        payload.sentiment,
        payload.confidence,
        payload.user_edited === true || payload.user_edited === 'TRUE' ? 'TRUE' : 'FALSE'
      ]);
      
      return ContentService.createTextOutput(JSON.stringify({ status: 'success', id: payload.id }))
        .setMimeType(ContentService.MimeType.JSON);
        
    } else if (payload.action === 'vote') {
      var data = sheet.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        if (data[i][0] == payload.problemId) {
          var voteCell = sheet.getRange(i + 1, 8); // Column H (Votes)
          voteCell.setValue(Number(voteCell.getValue()) + 1);
          break;
        }
      }
      return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
        .setMimeType(ContentService.MimeType.JSON);
        
    } else if (payload.action === 'update_status') {
      var data = sheet.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        if (data[i][0] == payload.problemId) {
          var statusCell = sheet.getRange(i + 1, 9); // Column I (Status)
          statusCell.setValue(payload.status);
          break;
        }
      }
      return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
        .setMimeType(ContentService.MimeType.JSON);
        
    } else if (payload.action === 'delete') {
      var idsToDelete = new Set(payload.ids || []);
      var data = sheet.getDataRange().getValues();
      var rowsToDelete = [];
      
      for (var i = 1; i < data.length; i++) {
        if (idsToDelete.has(data[i][0].toString())) {
          rowsToDelete.push(i + 1);
        }
      }
      
      if (rowsToDelete.length > 0) {
        rowsToDelete.sort(function(a, b) { return a - b; });
        var blocks = [];
        var start = rowsToDelete[0];
        var count = 1;
        
        for (var k = 1; k < rowsToDelete.length; k++) {
          if (rowsToDelete[k] === start + count) {
            count++;
          } else {
            blocks.push({ startRow: start, numRows: count });
            start = rowsToDelete[k];
            count = 1;
          }
        }
        blocks.push({ startRow: start, numRows: count });
        
        // Delete backwards so row indexes don't shift for pending deletions
        for (var b = blocks.length - 1; b >= 0; b--) {
          sheet.deleteRows(blocks[b].startRow, blocks[b].numRows);
        }
      }
      return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
        .setMimeType(ContentService.MimeType.JSON);
        
    } else if (payload.action === 'clear') {
      var lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();
      }
      return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Unknown action' }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
