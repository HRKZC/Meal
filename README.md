# Meal Management Platform — Employee PWA

Premium, Arabic-first employee meal portal built with React + Vite + PWA and deployed on Vercel.

## Current scope
- Employee login UI (employee ID + PIN).
- Employee dashboard and meal eligibility state.
- Actual QR image rendering in the employee portal (time-limited payload from the API).
- Cashier token verification, employee detail preview, and confirmation UI; accepts QR scanner keyboard input or a pasted token.
- PWA manifest and install prompt.
- Server-side Vercel proxy to Google Apps Script.
- API adapter prepared for the existing Apps Script backend.

## Important integration status
The frontend is **not yet connected to the live HR/Meal Apps Script**. The existing Apps Script deployment URL and its current function/API contract were not supplied with this project. Do not treat the sample UI or QR placeholder as a working meal pass.

The app expects these JSON actions from Apps Script:
- `employeeLogin` with `{ employeeId, pin }` -> `{ ok:true, data:{ sessionToken, employee:{ id, name, department?, photoUrl? } } }`
- `getMealStatus` with `{ sessionToken }` -> `{ ok:true, data:{ status:"AVAILABLE"|"REDEEMED"|"INELIGIBLE", eligible, message?, nextEligibleDate? } }`
- `issueMealQr` with `{ sessionToken }` -> `{ ok:true, data:{ qrPayload, expiresAt, ttlSeconds } }`
- `logout` with `{ sessionToken }`

All QR issuance and redemption checks must be server-side. The cashier must validate the token and employee identity, enforce one redemption per employee per Cairo calendar day, and atomically record the transaction. Never trust a client-side eligibility flag.

## Local development
```bash
npm install
npm run dev
```

## Deploy to GitHub + Vercel
1. Create a private GitHub repository and upload this project.
2. Import the repository into Vercel.
3. Add `GAS_WEB_APP_URL` in Vercel Project Settings -> Environment Variables.
4. Redeploy.
5. Add the Apps Script API contract above to the existing Apps Script project and deploy a new version.

## PWA install
- Android: open the deployed HTTPS URL in Chrome -> Install app / Add to Home screen.
- iPhone: open in Safari -> Share -> Add to Home Screen.
- Desktop: use the install icon in supported browsers.

## Security checklist before production
- Serve only over HTTPS.
- Do not store PIN in browser storage.
- Hash PIN with a per-user salt on the server.
- Rate-limit failed login attempts.
- Use short-lived, revocable sessions.
- Store QR tokens as hashes, expire them quickly, and consume them once.
- Use `LockService` or a transactional database for concurrent redemption protection.
- Restrict employee photo access and avoid public photo links.
- Keep Apps Script secrets out of GitHub.
- Test duplicate redemption from two cashier devices before launch.

## Vercel environment
Copy `.env.example` values into Vercel Environment Variables. Do not commit real production secrets.


## Branding and app version
- Edit `manifest.json` to change the installed app name, short name, description, colors, orientation, and icon file paths. Vite PWA uses this file to generate the browser manifest during build.
- Replace `public/pwa-192.png` and `public/pwa-512.png` with your logo exported as PNG at exactly 192x192 and 512x512 pixels. Keep the same filenames, or update the paths in `manifest.json`.
- Change the app/package version in `package.json` under `version` (currently `0.1.0`). Example: `0.1.1` for a small fix, `0.2.0` for a feature update, and `1.0.0` for the first production release.
- After changing the branding or version, commit and push to GitHub; Vercel will rebuild and deploy. For installed PWAs, users may need to close and reopen the app to receive the updated icon/name.


## Apps Script integration added on the development branch

The file `apps-script/Integration.gs` defines the JSON `doPost(e)` bridge used by the Vercel API proxy and the current frontend action names. It must be added to the **same Apps Script project** as the existing backend functions in `Code.gs`; it is not a standalone replacement for the backend.

### Employee photo storage

The integration uses the private Google Drive folder ID supplied for this project:
`1aRR-qmFYADEPTmnlJXoI8q8R_1i3EOYH`

After adding `Integration.gs` to Apps Script, run `configureMealPhotoFolder()` once from the Apps Script editor while signed in as the script owner. This verifies editor access and stores `MEAL_PHOTO_FOLDER_ID` in Script Properties. It does not make the folder or photos public.

### Deployment checklist

1. Add `apps-script/Integration.gs` to the existing Apps Script project alongside the existing `Code.gs`.
2. Run `configureMealPhotoFolder()` once and authorize Drive access.
3. Deploy a **new version** of the Apps Script Web App. The deployment must allow the Vercel server-side request to reach the script; do not expose the spreadsheet itself.
4. Set `GAS_WEB_APP_URL` in Vercel Project Settings -> Environment Variables, then redeploy.
5. Test employee login, cashier login, status, QR issuance, QR preview, and confirmation with test accounts before production.

The employee and cashier portal shells are not proof that live redemption is ready. Cashier scanning UI, HR write operations, treasury UI, and end-to-end security testing remain to be completed. Never use a QR placeholder as a live meal pass.


## Latest development update

- The employee QR panel now renders a real QR graphic from the server-issued payload and shows its expiry countdown.
- The cashier workspace now accepts a scanned token from a USB/Bluetooth QR reader (which types into the input) or a pasted token, requests server-side validation, displays the returned employee details/photo when provided, and asks for explicit cashier confirmation before submitting redemption.
- These screens depend on the Apps Script JSON actions `issueMealQr`, `cashierPreviewQr`, and `confirmMeal`. They are interface/API wiring only until the Apps Script adapter is reconciled against the actual existing `Code.gs` and tested with real cashier and employee accounts.
- No live camera scanning is claimed yet; mobile camera scanning remains a follow-up.


## HR and Treasury workspaces

- HR portal uses `adminLogin` and provides live read views for employees, cashiers, cafeterias, and administrator accounts.
- HR can import employee rows from CSV (required columns: `Employee_ID`, `Name`; optional: `Department`, `Status`) and upload employee photos to the configured private Drive folder.
- Treasury portal loads the report for a selected date range and displays total vouchers, totals by cafeteria/day, and transaction rows using the actual Apps Script report field names.
- HR create/edit forms for cashier, cafeteria, and administrator records, employee PIN reset UI, and camera-based mobile QR scanning remain follow-up items. The corresponding server-side HR actions are exposed in the Apps Script bridge.
- A GitHub Actions workflow now runs `npm install` and `npm run build` for pushes to development branches and pull requests. Check the workflow result before merging.


### Current build status

The first GitHub Actions run reached TypeScript compilation and found an escaped-line-break syntax issue in the cashier handlers. That issue has been corrected in the development branch; the corrected commit still needs a fresh successful CI run before the PR is ready to merge.
