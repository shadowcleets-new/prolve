const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local
const env = {};
if (fs.existsSync('.env.local')) {
  fs.readFileSync('.env.local', 'utf8').split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      env[match[1]] = match[2] ? match[2].trim().replace(/^["']|["']$/g, '') : '';
    }
  });
}

const scriptUrl = env['GOOGLE_SHEETS_SCRIPT_URL'] || process.env['GOOGLE_SHEETS_SCRIPT_URL'];
const secretKey = env['GOOGLE_SHEETS_API_KEY'] || process.env['GOOGLE_SHEETS_API_KEY'] || 'prolve_scraped_complaints_secret';

if (!scriptUrl) {
  console.error("Error: GOOGLE_SHEETS_SCRIPT_URL is not set in .env.local!");
  console.log("Please copy your Google Apps Script Web App URL to .env.local under GOOGLE_SHEETS_SCRIPT_URL and retry.");
  process.exit(1);
}

const cachePath = path.join(__dirname, 'scraped_complaints.json');
if (!fs.existsSync(cachePath)) {
  console.error(`Error: Cache file not found at ${cachePath}`);
  process.exit(1);
}

const complaints = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
console.log(`Loaded ${complaints.length} complaints to upload.`);

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function uploadAll() {
  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < complaints.length; i++) {
    const item = complaints[i];
    const payload = {
      secret: secretKey,
      category: item.category,
      complaint: item.complaint,
      issue_type: item.issue_type,
      source: item.source,
      severity: item.severity,
      sentiment: item.sentiment
    };

    console.log(`[${i + 1}/${complaints.length}] Uploading to tab "${item.category}": "${item.complaint.substring(0, 50)}..."`);

    let attempt = 0;
    let success = false;
    
    while (attempt < 3 && !success) {
      try {
        const res = await fetch(scriptUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });
        
        const responseText = await res.text();
        let responseData;
        try {
          responseData = JSON.parse(responseText);
        } catch {
          responseData = { status: 'error', message: responseText };
        }

        if (res.ok && responseData.status === 'success') {
          console.log(`   Success!`);
          success = true;
          successCount++;
        } else {
          console.error(`   Failed (Attempt ${attempt + 1}): ${responseData.message}`);
          attempt++;
          if (attempt < 3) await delay(2000 * attempt);
        }
      } catch (err) {
        console.error(`   Error (Attempt ${attempt + 1}): ${err.message}`);
        attempt++;
        if (attempt < 3) await delay(2000 * attempt);
      }
    }

    if (!success) {
      failCount++;
    }

    // Small delay between requests to prevent hitting Google rate limits or concurrent lock conflicts
    await delay(100);
  }

  console.log(`\nUpload run finished!`);
  console.log(`Successful uploads: ${successCount}`);
  console.log(`Failed uploads: ${failCount}`);
}

uploadAll();
