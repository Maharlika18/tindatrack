# TindaTrack (Aureon PH)
Profit and inventory tracker for Shopee, Lazada and TikTok Shop sellers. Android tablet and phone.

## Before you build
1. Edit `www/config.js`: put your full name on GCash/BPI, and change `secret` to your own private text.
2. Upload this whole folder to a new GitHub repo (see steps in chat).
3. GitHub > Actions > Build APK > Run workflow. Download `TindaTrack-APK` from the run page.

## Activation codes
Seller sends the Device ID and payment reference. You check the payment, then run:
`node tools/make-code.js DEVICE_ID 30` (30 for monthly, 365 for yearly) and send the code back.

## Run in a browser to preview
`npx serve www`
