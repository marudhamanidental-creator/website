# Appointments → Google Sheets + Resend email (Apps Script)

The website has no server. When a patient books, the browser sends the request to this
Google Apps Script (running on the clinic's Google account). The script:

- adds a row to the **DENTFLOW – APPOINTMENT MANAGEMENT** Google Sheet,
- blocks double-booking (same doctor, date and time) and repeat requests from one mobile number for the same date,
- emails the clinic about every new request, and the patient if they gave an email,
- emails the patient again when staff set **Appointment Status** to Confirmed, Rescheduled or Cancelled.

Emails go out through **Resend** (from your own domain, e.g. `appointments@drmarudhamani.in`).
If Resend is not set up yet, or a Resend send fails, the script falls back to the clinic's Gmail,
so no booking email is lost. The Resend API key is stored inside the script, never in the website.

---

## Step 1 — Create the Google Sheet and script (10 min)

1. Sign in to the **clinic's Google account** (the one that should own patient data).
2. Go to <https://sheets.new> to create a blank sheet. Any name is fine — setup renames it.
3. In the sheet: **Extensions → Apps Script**. Delete the sample code, paste in **all of `Code.gs`**, click **Save** (💾).
4. At the top of the script, check the `CONFIG` block:
   - `clinicEmail` — the inbox that receives new-request alerts
   - `clinicPhone`, `clinicAddress` (full street address), `siteUrl` (your live website address)
   - doctor names
5. In the function dropdown (next to **Debug**) choose **`setup`** and click **Run**.
   Google asks for permission → choose the clinic account → **Advanced → Go to project (unsafe) → Allow**.
   (The "unsafe" wording appears for every private script; it is your own code.)
6. Back in the sheet you now have an **Appointments** tab with the columns, status dropdown, colours,
   and a new **DENTFLOW** menu (reload the sheet if you don't see it).

## Step 2 — Get a Resend API key (10 min)

1. Sign up at <https://resend.com> (free plan: 3,000 emails/month, 100/day).
2. **Domains → Add Domain** → enter `drmarudhamani.in`.
3. Resend shows DNS records (MX, TXT/SPF, DKIM). Add them where your domain's DNS is managed
   (if the site is on Cloudflare: **Cloudflare dashboard → your domain → DNS → Records → Add record**, one per row, copy-paste exactly).
4. Click **Verify DNS Records** in Resend. It usually turns **Verified** within minutes (can take up to a few hours).
5. **API Keys → Create API Key** → name `dentflow-appointments`, permission **Sending access**, domain = your domain → **Add**.
   Copy the key (starts with `re_`). It is shown only once.

> Without a verified domain, Resend can only send from `onboarding@resend.dev` **to your own Resend login email** — fine for a quick test, not for patients.

## Step 3 — Put the Resend key into the script (2 min)

1. In Apps Script, click **⚙ Project Settings** (left sidebar) → scroll to **Script Properties** → **Add script property**:

   | Property | Value |
   | --- | --- |
   | `RESEND_API_KEY` | the `re_…` key from Step 2 |
   | `RESEND_FROM` | `Dr. C. Marudhamani Dental Clinic <appointments@drmarudhamani.in>` (must use the verified domain) |
   | `RESEND_NO_FALLBACK` | *(optional)* `true` = never fall back to Gmail |

2. Click **Save script properties**.
3. Back in the editor, choose **`sendTestEmail`** → **Run**. Allow the new permission ("connect to an external service").
   Check the clinic inbox for a **[TEST]** email. The log shows `sent via Resend (…id…)`.
   If it says `sent via Gmail (fallback — Resend 4xx …)`, the message after `Resend` tells you what to fix
   (usually the domain isn't verified yet, or `RESEND_FROM` uses a different domain).

## Step 4 — Publish the script as a Web App (3 min)

1. **Deploy → New deployment** → click the ⚙ next to *Select type* → **Web app**.
   - *Description*: `appointments`
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
2. **Deploy** → copy the **Web app URL** (ends in `/exec`).
3. Quick check: open `<that URL>?action=slots&date=2030-01-07` in a browser. You should see `{"ok":true,…"unavailable":[]}`.

## Step 5 — Connect the website (5 min)

1. Local testing: put the URL in `website/.env.local`:
   ```
   NEXT_PUBLIC_APPOINTMENT_ENDPOINT=https://script.google.com/macros/s/XXXX/exec
   ```
2. Live site (Cloudflare): **Cloudflare dashboard → Workers & Pages → marudhamanidental → Settings → Build → Variables and secrets → Add**
   - Name `NEXT_PUBLIC_APPOINTMENT_ENDPOINT`, value = the `/exec` URL.
   - (Optional, same place) `NEXT_PUBLIC_GA_ID` = your GA4 ID `G-XXXXXXX`.

   It must be a **build** variable — the value is baked into the pages when they are built.
3. **Deployments → Retry / redeploy** the latest build (or push any commit).
4. Book a test appointment on the live site. Within a few seconds you should see a new row in the sheet,
   an email in the clinic inbox, and (if you entered one) an email to the patient address.

---

## Daily use (reception team)

- New requests appear as **Pending**, and the clinic gets an email (reply to it to email the patient directly).
- After calling the patient, change **Appointment Status**:
  - **Confirmed** → patient gets a confirmation email; *Confirmation Date* is filled in.
  - **Rescheduled** → first edit *Requested Date* (`YYYY-MM-DD`) and *Requested Time* (e.g. `4:30 PM`), then set the status.
  - **Cancelled** → patient gets a cancellation email and the slot opens again on the website.
  - **Approved, Completed, No Show** → recorded only, no email.
- **Email Log** column shows every email, whether it went via Resend or Gmail, and any error.
- **Resend an email:** click a row, then **DENTFLOW menu → Resend patient email for selected row**
  (or *Resend clinic alert for selected row*).
- Export: **File → Download → Microsoft Excel / CSV**.

## Updating the script later

Edit `Code.gs` → **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy**.
The URL stays the same, so the website does not need to change.

## Limits & privacy

- Resend free plan: 3,000 emails/month, 100/day. Gmail fallback: ~100/day (free Gmail) or 1,500/day (Workspace).
- The Resend key lives only in Script Properties. Never put it in the website code or `.env` files.
- Share the sheet only with clinic staff. Never make it public.
- If the key ever leaks: Resend → API Keys → delete it, create a new one, and update `RESEND_API_KEY`.
