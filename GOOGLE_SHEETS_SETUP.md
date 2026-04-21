# Google Sheets Integration — Setup Guide
## Annai AC Works — Contact Form

This guide explains how to connect the contact form and quick-booking form on the website to a Google Spreadsheet so that every submission is automatically saved as a new row.

---

## Step 1: Create a Google Spreadsheet

1. Go to [sheets.google.com](https://sheets.google.com) and create a new spreadsheet.
2. Name it something like **"Annai AC Works — Leads"**.
3. In **Row 1**, add the following column headers exactly:

   | A | B | C | D | E | F | G |
   |---|---|---|---|---|---|---|
   | Timestamp | Name | Phone | Email | Service | Message | Source |

---

## Step 2: Create a Google Apps Script

1. Inside the spreadsheet, click **Extensions → Apps Script**.
2. Delete any existing code in the editor and paste the following:

```javascript
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data  = JSON.parse(e.postData.contents);

    sheet.appendRow([
      data.timestamp || new Date().toLocaleString(),
      data.name      || '',
      data.phone     || '',
      data.email     || '',
      data.service   || '',
      data.message   || '',
      data.source    || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

3. Click **Save** (name the project anything, e.g. "Annai AC Form Handler").

---

## Step 3: Deploy the Script as a Web App

1. Click **Deploy → New deployment**.
2. Click the gear icon next to "Select type" and choose **Web app**.
3. Configure the following settings:
   - **Description**: Annai AC Form Handler
   - **Execute as**: Me (your Google account)
   - **Who has access**: **Anyone** *(this is required so the website can post data)*
4. Click **Deploy**.
5. When prompted, click **Authorise access** and follow the steps to grant permission.
6. After deployment, copy the **Web App URL** — it will look like:
   `https://script.google.com/macros/s/AKfycby.../exec`

---

## Step 4: Add the URL to the Website

1. Open the file `js/script.js` in your code editor.
2. Find this line near the top:
   ```javascript
   const GOOGLE_SHEETS_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE';
   ```
3. Replace `YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE` with the URL you copied in Step 3.
4. Save the file and push it to GitHub.

---

## What Data Gets Saved?

Every time a user submits the **Contact Page Form** or the **Quick Booking Form**, the following information is saved as a new row in your spreadsheet:

| Column    | Description                         |
|-----------|-------------------------------------|
| Timestamp | Date and time of submission (IST)   |
| Name      | Customer's full name                |
| Phone     | Customer's mobile number            |
| Email     | Customer's email (contact form only)|
| Service   | Service selected from dropdown      |
| Message   | Additional message (contact form)   |
| Source    | Which form was used                 |

---

## Tips for Analysing Patterns

- Use **Google Sheets filters** to sort by service type or date.
- Use **pivot tables** to count how many requests each service receives per month.
- Use **Google Data Studio** (free) to build visual dashboards from the sheet data.

---

## Troubleshooting

**Form submits but nothing appears in the sheet?**
- Make sure the Apps Script is deployed with "Who has access: Anyone".
- Re-deploy after any code changes (create a new deployment each time).

**Getting a CORS or network error?**
- The `mode: 'no-cors'` setting in `script.js` is correct — this is expected behaviour with Google Apps Script. The data is still sent and saved.
