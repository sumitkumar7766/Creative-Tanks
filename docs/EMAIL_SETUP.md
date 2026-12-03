# Creative Tanks — Resend Email Setup & Operations Guide

Creative Tanks Agency OS uses the **Resend Email API** (`src/lib/email/`) for all transactional and workspace notifications across Admin, Team Workspace, Event Management, and Client Portal.

---

## 1. Create a Resend Account & API Key
1. Sign up or log in at [resend.com](https://resend.com).
2. Navigate to **API Keys → Create API Key**.
3. Give it a name (e.g. `creative-tanks-production`), select **Sending access** for `creativetanks.com`, and copy the key (`re_...`).
4. Never commit `RESEND_API_KEY` to Git or expose it in client-side code.

---

## 2. Domain Verification (`creativetanks.com`)
To send production emails from `notifications@creativetanks.com`, verify `creativetanks.com` in Resend:
1. In Resend Dashboard, open **Domains → Add Domain** and enter `creativetanks.com`.
2. Resend will display the exact DNS records to add at your DNS provider (Cloudflare, Namecheap, GoDaddy, Route53, etc.):
   - **DKIM (`TXT` records)**: Copy the exact hostnames and values provided by Resend.
   - **SPF (`TXT` record)**:
     - If your domain **does not** have an existing SPF record, add the exact SPF TXT record provided by Resend.
     - If your domain **already has** an SPF record (e.g. `v=spf1 include:_spf.google.com ~all`), **do not** create a second `v=spf1` TXT record. Instead, merge Resend's `include:` mechanism into your existing SPF record before `~all` / `-all`.
   - **DMARC (`TXT` record at `_dmarc.creativetanks.com`)**: Recommended `v=DMARC1; p=none;` (or stricter once verified).
3. Click **Verify DNS Records** in Resend and wait until status shows **Verified**.
4. Do not send production emails from an unverified custom domain.

---

## 3. Environment Variables
Add the following variables to `.env.local` (local dev) and **Vercel → Project Settings → Environment Variables**:

```env
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_your_api_key_here
EMAIL_FROM="Creative Tanks <notifications@creativetanks.com>"
ADMIN_NOTIFICATION_EMAIL=sumit@creativetanks.com

# Optional Free-Plan Usage Protection & Dev Mode
EMAIL_DAILY_LIMIT=90
EMAIL_MONTHLY_LIMIT=2800
EMAIL_ALLOW_DEV_SEND=false

# Optional Resend Webhook Signature Verification
RESEND_WEBHOOK_SECRET=whsec_your_webhook_secret
```

---

## 4. Local Development & Admin Testing
- By default (`NODE_ENV !== "production"` and `EMAIL_ALLOW_DEV_SEND !== "true"`), **Development Guard** prevents accidental live emails during local testing and logs them as `Deferred`.
- To test live Resend delivery:
  1. Log into Admin → **Notifications → Resend Email Testing & Logs**.
  2. Choose any template (`team-invitation`, `client-invitation`, `task-assigned`, `event-invitation`, etc.).
  3. Click **Preview** to inspect the rendered responsive HTML.
  4. Enter a test recipient email, check **Force live Resend API call in development mode** (if testing locally), and click **Send Test**.

---

## 5. Resend Webhooks Setup (Delivery Status Tracking)
1. In Resend Dashboard, go to **Webhooks → Add Webhook**.
2. Endpoint URL: `https://your-domain.com/api/webhooks/resend`
3. Subscribe to events: `email.sent`, `email.delivered`, `email.delivery_delayed`, `email.bounced`, `email.failed`.
4. Copy the Signing Secret (`whsec_...`) and set it as `RESEND_WEBHOOK_SECRET` in Vercel.
5. Signature verification is enforced via Svix HMAC-SHA256 headers in `src/app/api/webhooks/resend/route.ts`.

---

## 6. Free-Plan Quota Protection & Troubleshooting
- `src/lib/email/email-service.ts` enforces configurable `EMAIL_DAILY_LIMIT` and `EMAIL_MONTHLY_LIMIT` counters against `EmailLog` in MongoDB.
- When limits are reached, emails are recorded as `Deferred`, in-app portal notifications remain active, and Admin receives an in-app alert.
- Duplicate emails with the same `dedupeKey` within 15 minutes are automatically skipped.
- Transient failures (`429` / `5xx`) retry up to 2 times with exponential backoff; email failures never block task creation, enquiry submission, or account activation.
