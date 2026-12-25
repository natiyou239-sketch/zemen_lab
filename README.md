# Zemen Labs — Signature Edition

A new premium responsive website, rebuilt from scratch with an animated cinematic hero, editorial layout, service concept previews, transparent pricing, FAQ, accessible order/contact dialogs, and a Vercel email function. No fabricated testimonials or client counts.

## Preview

Open `index.html` in a browser. The animation and page layout work offline; Google Fonts require internet. Forms cannot send while opened as a local file — deploy to Vercel to test.

## Deploy

1. Keep a backup of your previous Zemen Labs repository first. Replace its `index.html` with this one and add the `api/`, `package.json`, and `.gitignore` files. Push to GitHub and let Vercel redeploy. Do **not** delete the existing repo or history.
2. In Vercel's project settings → Environment Variables, configure:
   - `SMTP_USER` — the Gmail sender account, such as `youwebsite673@gmail.com`.
   - `SMTP_APP_PASSWORD` — a Google App Password for the sender Gmail account. Never use the normal Google password. Two-Step Verification must be enabled and App Passwords available.
   - `MAIL_TO` — the mailbox that should receive inquiries, orders and attachments, such as `youwebsite673@gmail.com`.
3. Redeploy after changing the variables, then submit a test **question**, a test **project order**, and a sample **payment receipt**. Check the actual recipient inbox and spam. Email success only means SMTP accepted the message, not that a person read or verified it.
4. Do not collect live payments until this end-to-end test works. Verify the shown Telebirr payment information with the account owner.

## Site details

- Payment display: **Nathnael — 0991736569**.
- Prices: Cafe 15,000 ETB; Store 20,000 ETB; Restaurant & Hotel 30,000 ETB; Apartment & Real Estate 40,000 ETB.
- The artwork in the service section is conceptual CSS scenery, not real client work. Replace with licensed photos or approved project images when available.
- Motion is built with HTML Canvas and CSS rather than a large downloadable video. Honors reduced-motion accessibility settings. Compatible with modern mobile browsers.
- Gmail notifications are sent by Vercel's `api/contact.js` endpoint. File attachments must be JPG, PNG, WebP or PDF, no larger than 3 MB per file, 4 files total, 5 MB combined.
- Public release should also include bot/spam protection and a clear privacy/data retention policy before significant volume. Server credentials must only exist in Vercel environment variables.
