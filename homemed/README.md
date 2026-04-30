# HomeMed

A shared family medication inventory tracker. Built for iPhone Safari, with login, expiry alerts, dispose flow, history notes, and an AI-powered camera scan that pulls brand + generic name from medication packaging.

This README is written for someone with **no coding background**. Follow it top to bottom.

---

## What you need before starting (10 minutes)

1. A **GitHub** account → https://github.com/signup (free, no credit card)
2. A **Render** account → https://render.com/register — sign in with the same GitHub account so Render can read your repo
3. An **OpenAI** account with an API key → https://platform.openai.com → API Keys → "Create new secret key" (you'll add ~$5 of credits — enough for many months of family use)

That's it. You'll never need to touch a terminal.

---

## Step 1 — Put the code on GitHub (3 min)

1. Unzip the `homemed` folder I gave you onto your desktop.
2. Go to https://github.com/new
3. Name the repo **`homemed`**, leave it Private, click **Create repository**.
4. On the new repo page click **"uploading an existing file"** (it's a small link).
5. Drag the **contents of the homemed folder** (not the folder itself — the files and subfolders inside) into the upload box.
6. Scroll down, click **Commit changes**.

Your code is now on GitHub.

---

## Step 2 — Deploy to Render (5 min)

1. Go to https://dashboard.render.com
2. Click the purple **New +** button → **Blueprint**.
3. Pick the **homemed** repository you just created.
4. Render will detect the `render.yaml` file and show a summary:
   - One web service (HomeMed)
   - One persistent disk (1 GB, for the database)
5. It will ask you for **OPENAI_API_KEY** — paste the key from your OpenAI account.
6. Click **Apply**.
7. Wait 3–5 minutes while Render installs and builds. When the status turns green, click on the service name. Your URL will be at the top — something like `https://homemed-xxxx.onrender.com`.

> **Cost note:** the `render.yaml` uses Render's **Starter** plan ($7/month). This is required because the free plan does **not** include persistent disks, which means your medication database would be wiped every time Render restarts the server. If you want to test for free first, edit `render.yaml` to set `plan: free` and remove the `disk:` block — but understand data will be lost on every restart.

---

## Step 3 — First login & setup (2 min)

1. Open the Render URL on your iPhone in Safari.
2. Log in with: **Username:** `Admin` **Password:** `Admin`
3. Tap **Settings** (top right of the inventory page).
4. **Change password** → set a strong password for the Admin account.
5. **Add another user** → create an account for your wife.
6. Have your wife open the same URL on her iPhone and log in with her new account.

### Save the app to the iPhone home screen (recommended)

In Safari, tap the **Share** button → **Add to Home Screen**. The app then opens full-screen like a real app. Do this on both phones.

---

## How the app works

- **📦 Inventory** — every active medication. Tap a card to edit. Tap a quick-set percentage button to update "amount left" without opening the editor. Tap **Used up** to move it to History.
- **⚠️ Expired** — anything expiring within 30 days or already past expiry. Tap **Confirm disposed** to move it to History.
- **📋 History** — everything that's been used up, disposed, or archived. Tap **Edit** on any item to add notes ("worked well", "too expensive", "bad taste") — useful before pharmacy visits or doctor appointments.

### Camera scan

- Tap **Add medication** → **📷 Scan packaging**.
- The first time, Safari will ask for camera permission — allow it.
- Point at the box, tap the white shutter button.
- The app sends the photo to OpenAI Vision. Within a few seconds the brand name and generic ingredient appear pre-filled. You can correct them, then tap **Use these** to drop them into the form.
- If the camera doesn't work, tap **Upload photo** to pick from your photo library instead.

---

## Costs (transparent)

- **Render Starter plan:** $7/month
- **OpenAI Vision (gpt-4o-mini):** roughly **$0.001 per scan**. At 100 scans/month that's $0.10/month. A $5 OpenAI top-up will likely last you years.
- **GitHub:** free
- **Total: ~$7/month** for a private, shared, scannable family medication tracker.

---

## Local development (optional — skip if you just want to deploy)

If you ever want to run the app on your laptop:

```bash
# In Terminal, inside the homemed folder:
npm install
cd client && npm install && cd ..
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
npm run dev:server   # leave this running
# In a second terminal:
npm run dev:client   # opens http://localhost:5173
```

For a production-style local run:

```bash
npm install
npm run build
node server.js       # then visit http://localhost:3000
```

---

## Troubleshooting

**"Vision API error" when scanning** — check that `OPENAI_API_KEY` is set in Render → Environment, and that your OpenAI account has credit.

**"Camera access denied"** — iOS Safari → Settings → Safari → Camera → Allow. Or use the **Upload photo** option.

**Lost the Admin password** — open Render → your service → Shell tab, then run:
```bash
node -e "const Database=require('better-sqlite3');const bcrypt=require('bcryptjs');const db=new Database(process.env.DATA_DIR+'/homemed.db');db.prepare('UPDATE users SET password_hash=? WHERE username=?').run(bcrypt.hashSync('Admin',10),'Admin');console.log('Reset.');"
```
That resets Admin's password back to `Admin`.

**App is slow on first open after a few minutes idle** — Render Starter plan keeps it warm 24/7, so this shouldn't happen. On free plan it would (cold-start ~30s).

---

## What's intentionally not in v1

To keep the app small and reliable: no photos of the meds themselves, no shared barcode scanning, no notification push (the Expired tab is the source of truth). All easy to add later.

Built for your family. Stay healthy.
