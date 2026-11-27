# Deployment Instructions - Season Pass Studio

## Option 1: Deploy to Vercel (Recommended)

### Step-by-Step Instructions

1. **Install Vercel CLI (one-time setup)**
   ```bash
   npm install -g vercel
   ```

2. **Navigate to your project**
   ```bash
   cd /c/Users/sprin/season-pass-studio
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Follow the prompts:**
   - Set up and deploy? **Yes**
   - Which framework? Select **Vite**
   - Linked to Git? **Skip for now** (we're deploying manually)
   - Repository? **Skip**
   - Redirects? **Yes**
   - Root Directory? **dist**
   - Build Command? **npm run build**
   - Output Directory? **dist**
   - Don't touch the rest

5. **Configure Environment Variables**
   - Vercel will ask if you want to set environment variables
   - Select **Add**
   - Add two variables:
     - **Name**: `VITE_SUPABASE_URL`
       - **Value**: Your Supabase project URL (from Settings → API)
     - **Name**: `VITE_SUPABASE_ANON_KEY`
       - **Value**: Your Supabase anon key (from Settings → API)
   - Click **Add** for each
   - Click **Save and Deploy**

6. **Your site is live!**
   - Vercel will show you the URL (e.g., `https://season-pass-studio.vercel.app`)
   - Test it immediately
   - Share the URL

### Alternative: Deploy via Vercel Dashboard

1. Go to https://vercel.com/new
2. Click "Import Project"
3. Select "Deploy manually"
4. Choose "Deploy from folder"
5. Connect to your Windows file system (or use FTP/SSH)
6. Select the `season-pass-studio` folder
7. Set framework preset to **Vite**
8. Set build command to `npm run build`
9. Set output directory to `dist`
10. Add environment variables in Settings → Environment Variables
11. Click **Deploy**

---

## Option 2: Deploy to Netlify

### Step-by-Step Instructions

1. **Install Netlify CLI (one-time setup)**
   ```bash
   npm install -g netlify-cli
   ```

2. **Navigate to your project**
   ```bash
   cd /c/Users/sprin/season-pass-studio
   ```

3. **Build first**
   ```bash
   npm run build
   ```

4. **Deploy**
   ```bash
   netlify deploy --prod
   ```

5. **Follow the prompts:**
   - Netlify will ask for configuration
   - Base directory: **dist**
   - Build command: **npm run build**
   - Publish directory: **dist**
   - Functions directory: **skip**

6. **Configure Environment Variables**
   - Go to your site in Netlify dashboard
   - Settings → Environment variables
   - Add:
     - `VITE_SUPABASE_URL` = your Supabase URL
     - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key

7. **Deploy again**
   ```bash
   netlify deploy --prod
   ```

---

## Post-Deployment Checklist

✅ **Test the live URL:**
- Open your deployed site
- Verify all sections load correctly
- Test the hero form
- Test a pricing tier button
- Verify success message appears

✅ **Test mobile responsiveness:**
- Open in browser dev tools
- Set to 375px width (iPhone SE)
- Verify layout stacks correctly
- Verify buttons are accessible

✅ **Test lead capture:**
- Submit a test email
- Check Supabase dashboard → Table Editor → leads
- Verify the lead appears with correct source and tier

✅ **Update your social media posts:**
- Replace `[YOUR LINK]` with your live URL
- Post the 3 posts from the Share Kit

---

## Supabase Setup Reminder

Before lead capture works:

1. Create Supabase project (free tier)
2. Create `leads` table with columns: email, source, tier, created_at
3. Set up row-level policies:
   - Allow INSERT
   - Block SELECT, UPDATE, DELETE
4. Get your project URL and anon key
5. Add them to your deployment platform's environment variables

---

## Troubleshooting

**Build fails:**
- Run `npm install` first
- Check Node.js version (should be 18+)
- Clear cache: `rm -rf node_modules package-lock.json` then `npm install`

**Forms don't submit:**
- Check browser console for errors
- Verify .env variables are set correctly
- Check Supabase table exists and has correct schema

**Site looks broken:**
- Rebuild: `npm run build`
- Clear browser cache
- Check browser dev tools for 404 errors

**Environment variables not working:**
- On Vercel/Netlify, you MUST add them in the dashboard
- They won't work from local .env file
- Redeploy after adding variables

---

## Next Steps After Deployment

1. **Update SUPABASE_SETUP.md** with your actual Supabase credentials
2. **Share the live URL** with your network
3. **Post the 3 social media posts** from the Share Kit
4. **Monitor leads** in Supabase dashboard
5. **Collect feedback** from early adopters

---

## Share Kit Posts (Ready to Use)

Once deployed, replace `[YOUR LINK]` with your live URL and post:

**Post 1 — r/restaurantowners**
```
Title: Did the math on why Wingstop/Olive Garden season passes work — and whether a small chain could run one

Body: Traffic's been negative basically all year and the big chains keep shipping prepaid passes — Wingstop sold 100 Wing Passes in under a minute, Olive Garden moved 10,000 Pasta Passes in July. I've been researching whether a 2–20 location group could run the same format without it turning into a blanket discount for regulars. The short answer: the design matters more than the discount — a hard cap, a slow-daypart-only window, and a required purchase on every redemption keep the worst case positive. I worked through the full math for a 6-location taco concept and put together a page showing the model, including the scenario where every redeemer is a regular. Would genuinely like to hear from anyone who's tried a prepaid pass or punch-card promo — did it bring new visits or just reprice the ones you had? Page is here if you want to poke holes in the numbers: [YOUR LINK]
```

**Post 2 — LinkedIn**
```
Wingstop sold 100 Wing Passes in under a minute. Olive Garden moved 10,000 Pasta Passes in July. Meanwhile, same-store restaurant traffic has been negative in 15 of the last 16 months — and price hikes have stopped covering it. I've been researching why small multi-location chains don't run this format, and the answer isn't tech (Square and Toast can handle it). It's that nobody on a 6-location team knows how to price the pass, cap it, or prove it made money afterward. So I modeled one: a $29 four-week pass for a 6-location taco concept, capped at 200 per store, valid only in the dead Tue–Wed afternoon window, with a required entrée purchase. Expected contribution: about $10K per store. Worst case — every redeemer a regular, max redemptions — still positive. I put together a page walking through the full teardown and the service I'm building around it. If you run or advise a 2–20 location group, I'd value your honest read on the math: [YOUR LINK]
```

**Post 3 — Multi-unit restaurant operators Facebook group**
```
Question for the multi-unit folks here: has anyone tried a prepaid season pass (Wingstop/Panera style) at a smaller chain? I've been digging into the format — the national brands keep selling them out, but I can't find small groups running them, and I think it's because nobody's done the margin math for them. I worked through a full model for a 6-location fast casual group — pass price, scarcity cap, redemption rules tied to the slow daypart, and the worst-case scenario in actual dollars — and put it on a page along with a service I'm building to run these launches end to end. Honest feedback wanted, especially from anyone who's been burned by a promo that "worked" but didn't make money: [YOUR LINK]

DM version:
I've been researching why small chains don't run Wingstop-style season passes and ended up modeling the full economics — caps, redemption rules, and the worst case in dollars per store. I put the teardown on a page and would really value your read as someone who runs multiple locations: [YOUR LINK]
```

---

## Success Confirmation

Once you've completed all steps:

✅ Build successful
✅ Live on public URL
✅ Lead capture working
✅ All 7 sections rendering correctly
✅ Mobile responsive
✅ Meta tags optimized
✅ Social posts ready to share

**Your site is production-ready!** 🚀
