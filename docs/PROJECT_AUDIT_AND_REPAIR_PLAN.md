# PROJECT AUDIT AND REPAIR PLAN — Balla Rongdhonu Eleven

## Repository Audit Summary

**Project:** Balla Rongdhonu Eleven  
**Location:** C:\Users\User\Downloads\B.R.E  
**Last Audit:** 2026-12-24  
**Current Phase:** Phase 1 — Foundation and Build Stability

---

## 1. Identified Problems

### Severity: Critical

| # | Problem | File(s) | Description |
|---|---------|---------|-------------|
| C1 | **GitHub Pages deployment workflow instead of Firebase Hosting** | `.github/workflows/deploy-github-pages.yml`, `vite.config.ts` | Project has GitHub Pages CI/CD but approved architecture is Firebase Hosting. Base path is conditionally set for GitHub Pages. |
| C2 | **Admin authorization relies on frontend email comparison** | `src/services/firebase.ts`, `src/contexts/AuthContext.tsx` | `isCurrentUserAdmin()` checks `VITE_ADMIN_EMAIL` against user email. Per security rules, this must use Firebase Custom Claims or server-controlled authorization. |
| C3 | **Scoring engine: legal-ball and batter-ball counting incorrect** | `src/services/scoringEngine.ts` | `updateBatterStats` always increments striker balls; `updateBowlerStats` always increments bowler balls and charges all runs to bowler. Does not distinguish delivery types (wide, no-ball, bye, leg-bye, penalty). |
| C4 | **HomePage uses mock data** | `src/pages/HomePage.tsx` | `mockLiveMatch`, `mockUpcomingMatches`, `mockRecentResults`, `mockPointsTable` are placeholder data, not connected to Firebase. |

### Severity: High

| # | Problem | File(s) | Description |
|---|---------|---------|-------------|
| H1 | **Missing Firebase Hosting deployment workflow** | `.github/workflows/`, `vite.config.ts` | No GitHub Actions workflow for Firebase Hosting build+deploy. Only GitHub Pages workflow exists. |
| H2 | **Vite base-path not configured for Firebase Hosting** | `vite.config.ts` | `base` uses `GITHUB_PAGES` env var; needs `FIREBASE` var for Firebase Hosting (`base: '/'`). |
| H3 | **AuthContext setState-in-effect warnings** | `src/contexts/AuthContext.tsx` | 3 ESLint warnings for calling setState synchronously within useEffect. |
| H4 | **No service worker registered** | Missing SW file, `public/manifest.json` | No working service worker for PWA offline experience. |
| H5 | **Manifest references icons with relative paths** | `public/manifest.json` | Icons at `/icons/icon-192.png` etc. exist, but some sizes referenced may be missing. |

### Severity: Medium

| # | Problem | File(s) | Description |
|---|---------|---------|-------------|
| M1 | **Admin pages are all placeholders** | `src/pages/admin/*.tsx` | All admin pages use `AdminPlaceholderPage` with feature lists, no real implementation. |
| M2 | **HomePage stats are not from Firebase** | `src/pages/HomePage.tsx` | Uses hardcoded mock values instead of fetching from Firestore. |
| M3 | **Login page hardcodes admin email** | `src/pages/LoginPage.tsx` | Placeholder email `admin@ballarongdhonu.com` in placeholder text. |
| M4 | **TypeScript config loose** | `tsconfig.json` | `skipLibCheck: true`, `noUnusedLocals: true`, `noUnusedParameters: true` enabled but some may need review. |

### Severity: Low

| # | Problem | File(s) | Description |
|---|---------|---------|-------------|
| L1 | **ESLint set-state-in-effect warnings** | `src/contexts/AuthContext.tsx` | 3 help notes, not errors, but should be fixed for clean lint. |
| L2 | **Dependency versions could be reviewed** | `package.json` | All deps are current but should be verified for compatibility. |

---

## 2. Files Modified (Phase 1)

No files modified yet — audit and planning phase.

---

## 3. Recommended Fixes — Phase 1

### C1/C2: Deployment Workflow & Firebase Init

1. **Add Firebase Hosting GitHub Actions workflow** (`.github/workflows/deploy-firebase.yml`):
   - Install dependencies (`npm ci`)
   - Run lint (`npm run lint`)
   - Run type check (`npx tsc --noEmit`)
   - Run tests (`npm test` if configured)
   - Build production (`npm run build`)
   - Deploy to Firebase Hosting (`firebase deploy --only hosting`)
   - Use GitHub Secrets for Firebase credentials (never commit keys)

2. **Fix Vite base-path configuration** (`vite.config.ts`):
   ```ts
   export default defineConfig({
     plugins: [react()],
     base: process.env.FIREBASE ? '/' : '/B.R.E./',
   })
   ```

3. **Fix Firebase admin authorization** (`src/services/firebase.ts`):
   - Remove frontend email comparison as authorization mechanism
   - Use Firebase Custom Claims: `user.getIdTokenResult().claims.admin === true`
   - Document secure process for assigning admin custom claims via Admin SDK on backend

4. **Prevent duplicate Firebase initialization**:
   - The `initializeFirebase()` call at module level (line 238-239) runs on import
   - The `initializeFirebase()` function already has duplicate check (`getApps().length > 0`)
   - Ensure initialization is triggered by app startup, not module load side-effect

### H1/H2: TypeScript & ESLint Repair

5. **Fix AuthContext setState-in-effect** (`src/contexts/AuthContext.tsx`):
   - Move `checkAdminStatus` call outside the useEffect or use a named function
   - Initialize admin state from a derived value or event handler

6. **Remove `VITE_ADMIN_EMAIL` env var usage** from admin checks

### C3: Scoring Engine Repair (Critical)

7. **Fix delivery-type-aware scoring** (`src/services/scoringEngine.ts`):
   - `scoreRuns()`: Only increment legal balls and batter faces for normal deliveries
   - `scoreWide()`: 0 legal balls, 0 batter faces, 0 bowler balls; add 1 wide to extras
   - `scoreNoBall()`: 0 legal balls, 1 batter face, 0 bowler balls; add 1 no-ball to bowler stats
   - `scoreByes()`: 1 legal ball, 1 batter face, 1 bowler ball; runs NOT charged to bowler
   - `scoreLegByes()`: 1 legal ball, 1 batter face, 1 bowler ball; runs NOT charged to bowler
   - `scorePenalty()`: 0 legal balls, 0 batter faces, 0 bowler balls

8. **Update `updateBatterStats`** to only count ball faced for legal deliveries and no-balls, not wides

9. **Update `updateBowlerStats`** to only count balls and charge runs based on delivery type

10. **Update `updateInningsScore`** to properly track extras (wides, no-balls, byes, leg-byes, penalties) separately from legal ball count

### M1/M2: HomePage Mock Data

12. **Connect HomePage to Firebase** or replace mock data with real data fetching

13. **Remove or conditionalize mock data** based on auth state

---

## 4. Testing Requirements (Phase 1)

- `npm ci` — install dependencies cleanly
- `npm run build` — production build succeeds
- `npm run lint` — no errors (warnings to be fixed)
- Verify GitHub Actions workflows are valid

---

## 5. Dependencies That Could Cost Money

| Dependency | Tier | Potential Cost |
|------------|------|----------------|
| Firebase (v13) | Free tier | Firestore reads/writes/storage within free-tier limits |
| Cloudinary (referenced in package/README) | Free tier | Monthly bandwidth/storage credits |
| GitHub Actions | Free tier | Minutes included; additional minutes may incur cost |

---

## 6. Next Steps — Phase 1

1. Create Firebase Hosting GitHub Actions workflow
2. Fix Vite base-path configuration
3. Fix Firebase admin authorization (Custom Claims)
4. Fix AuthContext setState-in-effect ESLint warnings
5. Fix scoring engine delivery-type accounting
6. Run `npm ci`, `npm run build`, `npm run lint` to verify
7. Create audit report and proceed to Phase 2
