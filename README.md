# UPSC Mitra — Deployment Guide for Hostinger

## Why the "Failed to fetch" happened
The original site called the Anthropic API directly from the browser.
Browsers block this due to **CORS** — Anthropic's API only accepts requests
from servers, not from random websites. The fix is a tiny **backend proxy**
(`server.js`) that sits between your website and Anthropic. Your API key stays
safely on the server and never reaches the browser.

---

## Folder structure
```
upsc-mitra/
├── server.js          ← Node.js proxy server
├── package.json
├── .env.example       ← copy to .env and add your API key
├── .gitignore
└── public/
    └── index.html     ← the full frontend (unchanged visually)
```

---

## Step-by-step: Deploy on Hostinger

### 1. Make sure you have a Node.js hosting plan
Hostinger's **Business** or **Cloud** plans support Node.js apps.
Log in → Hosting → Manage → look for **Node.js** in the left sidebar.
If you don't see it, you need to upgrade or switch to a VPS plan.

### 2. Upload the files
In Hostinger's **File Manager** (or via FTP/SSH):
- Upload the entire `upsc-mitra/` folder to your domain's root, OR
- If using SSH, `git clone` or SCP the folder in.

### 3. Create your .env file
In File Manager, create a file called `.env` (no `.example`) beside `server.js`:
```
ANTHROPIC_API_KEY=sk-ant-YOUR_REAL_KEY_HERE
PORT=3000
ALLOWED_ORIGIN=https://yourdomain.com
```
Get your API key from: https://console.anthropic.com/settings/keys

### 4. Install dependencies
Open Hostinger's **Terminal** (or SSH in) and run:
```bash
cd upsc-mitra
npm install
```

### 5. Set the startup file in Hostinger
In Hostinger panel → Node.js settings:
- **Application root**: `/home/username/upsc-mitra`  (or wherever you uploaded)
- **Application startup file**: `server.js`
- **Node.js version**: 18 or 20

Click **Save** → **Restart**.

### 6. Test it
Visit your domain. Upload an answer. It should work.

---

## Keeping the server alive (optional but recommended)
If Hostinger gives you SSH access, install PM2 to keep the server running
after crashes or restarts:
```bash
npm install -g pm2
pm2 start server.js --name upsc-mitra
pm2 save
pm2 startup
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot find module 'express'` | Run `npm install` again in the project folder |
| Still getting CORS error | Make sure `ALLOWED_ORIGIN` in `.env` matches your exact domain |
| 500 error on evaluate | Check that `ANTHROPIC_API_KEY` in `.env` is correct and has credits |
| Site loads but white screen | Check File Manager — `public/index.html` must exist |
| Port already in use | Change `PORT=3000` to `PORT=8080` in `.env` |

---

## Local development (test before deploying)
```bash
cd upsc-mitra
cp .env.example .env        # then add your real API key
npm install
node server.js
# Open http://localhost:3000
```
