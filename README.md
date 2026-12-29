# BookCycle
Private multi-reader marketplace for ChatGPT Sites. Hosted accounts use the authenticated Site identity. Only people granted access through the Site can participate. The project starts owner-only. Do not publish on a host that accepts visitor-supplied identity headers.

## Build and test
Use Node 24. No npm packages required. Run node build.mjs, node scripts/validate-artifact.mjs, node test.mjs and node smoke.mjs. For single-reader development only, node local.mjs serves http://127.0.0.1:4321 and stores data under .data. Do not expose the local emulator to the internet.

## Hosting
Deploy dist/server/index.js and dist/.openai/hosting.json via Sites. Provision private R2 binding BUCKET. State is initialized in market-v1. Updates use conditional writes. Photos are stored as JPEG objects with randomized paths. Back up the full bucket. Retention and removal of old photos require maintenance. ADMIN_ID optionally enables basic reports and fee settings for the matching hashed profile ID. Never embed login secrets in the browser. For a separate project replace the project ID in the source manifest.

## Pilot scope
First open My account and set a public display name. Add real photos under List a Book. Readers can hide sample listings under Filters. Other authorised readers can make requests. Check My account > Orders & swaps and refresh orders. Confirm only after handover. Sample books have simulated owners. Private messages poll while open. No precise GPS coordinates are stored.
BookCycle Plus uses a one-time 30-day preview per account without renewal or billing. Switching plans keeps the original expiration date. Fees, earnings and checkout are estimates. No payment gateway, payout, refund or delivery booking is connected. Do not collect payment or address data in chat.
Before public launch add provider onboarding, payment verification and dispute handling, expand moderation, move the single shared record to transactional tables, test accessibility and device layouts, and configure retention and backups. ISBN lookup sends ISBNs to Open Library. Venue links open Google Maps.