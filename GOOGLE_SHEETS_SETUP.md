# Google Sheets Contact Form Setup

Follow these steps to store contact form messages in Google Sheets.

## 1) Create a Google Sheet

- Create a new Google Sheet.
- Rename the first sheet tab to `Contacts`.
- Add headers in row 1:
  - `Timestamp`
  - `Name`
  - `Email`
  - `Message`

## 2) Open Apps Script

- In Google Sheet, go to `Extensions` -> `Apps Script`.
- Remove any code and paste this:

```javascript
const SHEET_NAME = "Contacts";

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) throw new Error("Sheet not found: " + SHEET_NAME);

    // Handles application/x-www-form-urlencoded requests from frontend.
    const name = (e.parameter.name || "").trim();
    const email = (e.parameter.email || "").trim();
    const message = (e.parameter.message || "").trim();

    if (!name || !email || !message) {
      throw new Error("Missing required fields");
    }

    sheet.appendRow([new Date(), name, email, message]);

    return ContentService.createTextOutput(
      JSON.stringify({ success: true, message: "Saved successfully" })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ success: false, message: error.message })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
```

## 3) Deploy as Web App

- Click `Deploy` -> `New deployment`.
- Select type: `Web app`.
- Execute as: `Me`.
- Who has access: `Anyone`.
- Click `Deploy`.
- Copy the generated `Web app URL`.

## 4) Add URL in your website code

- Open `script.js`.
- Replace:
  - `PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE`
- With your actual web app URL.

## 5) Test

- Open `index.html` in browser (or run with Live Server).
- Submit the contact form.
- Check your Google Sheet for a new row.

---

If you edited Apps Script code after deployment, deploy a **new version** again and use the latest web app URL.
This project sends `application/x-www-form-urlencoded` in `no-cors` mode from frontend because it works reliably with Google Apps Script web apps.
