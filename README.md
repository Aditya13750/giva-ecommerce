# GIVA Android/Web Portfolio App

This workspace contains:

- A responsive GIVA-style shopping web app.
- A Capacitor Android wrapper and APK project.
- A native Jetpack Compose Android project under `android-app/`.
- A Node.js/Express/PostgreSQL backend under `backend/`.
- The exact supplied ring image under `src/assets/product.jpeg`.
- Exact demo order, tracking, and ₹0 promotional pricing data.

## Web app

```bash
npm install
npm run dev
npm run build
```

Open `http://127.0.0.1:5173/` during development.

### Render frontend deployment

Create a Render Static Site from this repository with:

- Root Directory: repository root
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Environment Variable: `VITE_API_URL=https://giva-ecommerce.onrender.com`

Add the SPA rewrite `/*` to `/index.html` in the Static Site rewrite settings so app screens load on refresh.
Gold, Silver and Demifine are collection tabs in the root mobile-style app; their card/product data is built from the current `src/main.ts` catalog.

## Backend

```bash
cd backend
npm install
copy .env.example .env
npm start
```

Set `DATABASE_URL` to a Neon PostgreSQL connection string, then run:

```sql
-- Execute backend/migrations/001_init.sql with Neon SQL editor or psql
```

Health endpoint:

- `http://localhost:4000/api/health`
- `http://localhost:4000/api/products/demo-ring`
- `http://localhost:4000/api/orders/OD339068515100710100`

## Android Capacitor APK

```bash
npm run build
npx cap sync android
cd android
gradlew.bat assembleDebug
```

`android:sync` now builds the root mobile app in `src/` and copies its `dist/` output into the Capacitor WebView. Production uses `VITE_API_URL` when configured; otherwise it connects to `https://giva-ecommerce.onrender.com/api`. Local Vite development proxies `/api` to `http://localhost:4000`.

Output:

`android/app/build/outputs/apk/debug/app-debug.apk`

## Native Jetpack Compose project

Open `android-app/` in Android Studio as a Gradle project. Sync Gradle, then run `assembleDebug` or launch on an emulator/device.

## Hosting

### Static web app

1. Run `npm run build`.
2. Deploy the generated `dist/` folder to Netlify, Vercel, Cloudflare Pages, or GitHub Pages.
3. Set the publish directory to `dist`.

### Backend

1. Create a Neon PostgreSQL database.
2. Run `backend/migrations/001_init.sql`.
3. Deploy `backend/` to Render or Railway.
4. Configure `DATABASE_URL`, `DATABASE_SSL=true`, `CORS_ORIGIN`, `PORT`, and `JWT_SECRET`.

No fake payment or transaction is created. The Diwali discount is explicitly simulated.
