# FieldLog

Field documentation app for solo trade workers. Log jobs, photos, material costs, and export PDF reports.

---

## Stack
- **Frontend**: React + Vite (mobile-first web app)
- **Backend/DB**: Supabase (auth, database, file storage)
- **Payments**: Stripe (subscriptions via Edge Functions)
- **PDF**: jsPDF

---

## Setup (step by step)

### 1. Supabase project
1. Go to [supabase.com](https://supabase.com) → New project
2. In the **SQL editor**, paste and run all the `CREATE TABLE` statements from `src/lib/supabase.js`
3. In **Storage**, create two buckets:
   - `photos` — private, 10MB max file size
   - `receipts` — private, 5MB max file size
4. Copy your project URL and anon key from **Settings → API**

### 2. Environment variables
```bash
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

### 3. Install and run
```bash
npm install
npm run dev
# Opens at http://localhost:3000
```

### 4. Stripe setup (do this when ready to charge)
1. Create account at [stripe.com](https://stripe.com)
2. Create a **Product** → $9/month recurring price → copy the `price_id`
3. Install Supabase CLI: `npm install -g supabase`
4. Link your project: `supabase link --project-ref <your-ref>`
5. Set secrets:
   ```bash
   supabase secrets set STRIPE_SECRET_KEY=sk_live_...
   supabase secrets set STRIPE_PRICE_ID=price_...
   supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
   supabase secrets set APP_URL=https://yourapp.com
   ```
6. Deploy edge functions:
   ```bash
   supabase functions deploy create-checkout
   supabase functions deploy stripe-webhook
   ```
7. In Stripe dashboard → Webhooks → Add endpoint:
   - URL: `https://<project>.supabase.co/functions/v1/stripe-webhook`
   - Events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`

### 5. Deploy to production
```bash
npm run build
# Deploy the /dist folder to Vercel, Netlify, or Cloudflare Pages
# All are free tiers and work well with Vite
```

---

## Converting to iOS/Android (Phase 3)

When you're ready to wrap for the App Store:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
npx cap init FieldLog com.yourname.fieldlog
npx cap add ios
npm run build
npx cap sync
npx cap open ios   # Opens in Xcode for final submission
```

Camera and GPS features are already written to use browser APIs which Capacitor bridges natively. No code changes needed.

---

## Project structure

```
src/
  hooks/
    useAuth.jsx       # Auth state + subscription access check
    useJobs.js        # Job CRUD + GPS
    usePhotos.js      # Photo upload/delete via Supabase Storage
    useMaterials.js   # Material cost tracking
  lib/
    supabase.js       # Client + DB schema comments
    pdf.js            # Job report + daily summary PDF generation
  pages/
    HomePage.jsx      # Start/end job, voice notes, live timer
    PhotosPage.jsx    # Before/after/general photo capture
    CostsPage.jsx     # Material entry + receipt attachment
    HistoryPage.jsx   # Job history + PDF export
    AuthPage.jsx      # Sign in / sign up
    SubscribePage.jsx # Paywall when trial expires
  components/
    layout/Layout.jsx # Bottom nav shell
  styles/
    global.css        # Design system (dark, industrial aesthetic)
supabase/
  functions/
    create-checkout/  # Stripe Checkout session creator
    stripe-webhook/   # Syncs Stripe subscription status to DB
```

---

## Revenue
- $9/month per user
- Apple takes 15% (Small Business Program) on in-app purchases only
- Web signups via Stripe: you keep ~97% (minus Stripe's 2.9% + $0.30)
- Enroll in Apple's Small Business Program immediately after App Store launch
