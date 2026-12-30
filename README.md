# Meal Management Platform — Employee PWA

Premium, Arabic-first employee meal portal built with React + Vite + PWA and deployed on Vercel.

## Current scope
- Employee login UI (employee ID + PIN).
- Employee dashboard and meal eligibility state.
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
