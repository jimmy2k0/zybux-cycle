# ZYBUX Cycle v1.1.1 — Deploy, Install and Update Guide

Everything below uses website buttons only. No Terminal needed.

## What is in the package
| File | What it is |
|---|---|
| index.html | The whole app |
| sw.js, manifest.json, icon-*.png | Make it installable and work offline |
| worker.js | Family sync server (Cloudflare Worker) |
| wrangler.toml | Only needed if you later use the command line |

---
## PART 1. Put the sync server online (once only, about 10 minutes)

This is what lets mum and daughter (and any phone) share the same family data. All data is encrypted on the phone first. The server cannot read it.

1. Go to https://dash.cloudflare.com and sign in.
2. DONE ALREADY: I created the KV storage in your Cloudflare account, named `zybux-cycle-kv`. Skip this step.
3. Left menu: **Workers & Pages**. Click **Create**, then **Create Worker**.
4. Name it `zybux-cycle-sync`. Click **Deploy**.
5. Click **Edit code**. Select everything in the editor (Cmd+A on Mac, Ctrl+A on Windows), delete it, and paste the full contents of **worker.js**. Click **Deploy**.
6. Go back to the worker page. Click **Settings → Bindings → Add → KV namespace**.
   - Variable name: `CYCLE_KV` (exactly this)
   - KV namespace: pick `zybux-cycle-kv`
   - Click **Deploy**.
7. Copy your worker address from the top of the page. It looks like `https://zybux-cycle-sync.YOURNAME.workers.dev`. Open it in a browser. You should see `{"ok":true,"service":"zybux-cycle-sync"...}`.

Keep that address. You will type it into the app.

## PART 2A. Hosting on GitHub Pages (what you are using now, works from a phone)

The app files live in your GitHub repo `jimmy2k0/zybux-cycle`. GitHub Pages serves them at `https://jimmy2k0.github.io/zybux-cycle/`.
- One time: repo **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
- Every update: I push the new files to the repo and Pages rebuilds in about a minute. You do not upload anything.

## PART 2B. Hosting on Cloudflare Pages (optional, for your own zybux.co.uk address)

1. Cloudflare: **Workers & Pages → Create → Pages → Upload assets**.
2. Project name: `zybux-cycle`. Click **Create project**.
3. Drag in these files: index.html, sw.js, manifest.json, icon-180.png, icon-192.png, icon-512.png. Click **Deploy site**.
4. Your app is now live at `https://zybux-cycle.pages.dev`.
5. Your own address (optional): Pages project → **Custom domains → Set up a domain** → type `cycle.zybux.co.uk` and follow the prompts. If zybux.co.uk uses Cloudflare DNS it is added automatically. If not, add the CNAME record it shows you at your DNS provider.

## PART 3. Install on each device

**iPhone / iPad (use Safari, not Chrome):**
1. Open your app address in Safari.
2. Tap the Share button (square with an arrow).
3. Scroll down, tap **Add to Home Screen**, then **Add**.
4. Open it from the new Home Screen icon.

**Android:** open the address in Chrome → tap the ⋮ menu → **Install app** (or **Add to Home screen**).

**Windows PC:** open the address in Edge or Chrome → click the install icon at the right end of the address bar (or ⋯ menu → Apps → Install this site as an app).

**Mac:** Safari → File → **Add to Dock**.

## PART 4. First run and family set-up

1. On the first phone (mum's): open the app. Create a profile (name, year of birth, last period date).
2. Tap **＋ Add** to create the daughter's profile. Give her a 4-digit PIN if she wants privacy.
3. **More → Cloud sync**. Enter:
   - Server address: your `workers.dev` address from Part 1
   - Family secret: a long phrase you will remember (write it down safely)
   - Tap **Create new family cloud**.
4. Copy the **Family ID** shown after it connects.
5. On the daughter's phone: install the app, create no profile, go to **More → Cloud sync → Join an existing family**. Enter the server address, Family ID and the family secret. Her profile appears.

Warning: if you lose the family secret, the cloud copy cannot be recovered. Use **More → Backup** now and then.

## PART 5. Updating the app (every new version) — beginner steps

With GitHub Pages hosting (current setup):
1. I tell you the new version number and that it is pushed. Wait 1 to 2 minutes.
2. On each phone open the app, go to **More → About & updates → Check for update**. The app reloads.
3. Check **More → About** shows the new version number. Your data stays.
4. If the number is still old, close the app completely (swipe it away), reopen it and repeat step 2.

With Cloudflare Pages hosting instead, upload the new files in the Pages project (Create deployment) and then do steps 2 to 4.

### Older instructions (Cloudflare upload)

When I give you a new version:
1. Cloudflare → Workers & Pages → your `zybux-cycle` Pages project → **Create deployment**.
2. Upload the new files (replace the old ones) and click **Deploy**.
3. On each phone: open the app → **More → About & updates → Check for update**. Your data stays.

Tip: if you later connect the Pages project to GitHub, every change you push deploys automatically and Part 5 steps 1 and 2 disappear.

If the sync server (worker.js) ever changes, I will say so. Then repeat Part 1 step 5 only.

## Troubleshooting
- **"Sync problem: Wrong family secret"**: the secret is case-sensitive. Re-enter it.
- **"Family not found"**: the Family ID was pasted wrongly, or it was created on a different server address.
- **Server error / 500**: in the worker's Settings → Bindings check the KV variable name is exactly `CYCLE_KV`.
- **App shows an old version**: More → About & updates → Check for update.
- **Forgot a profile PIN**: tell me and I will add a reset option. For now, restoring from a backup into a fresh install also works.
- **Stuck on any step**: paste the error or a screenshot and I will fix it and take you back to the same step.

## Native app stores (later)
This version runs from the home screen on iPhone, iPad, Android and Windows. An App Store / Google Play version (Expo, same as your other apps) is a later step. Say the word when you want it.
