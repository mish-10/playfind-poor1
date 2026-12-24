# PLAYFIND – Local Sports Talent Directory

A simple, traditional web directory prototype where young athletes in smaller Indian towns can register their basic details, browse other registered athletes by preferred sport, and explore sports categories and sample coaching opportunities.

> **Scope Note:** This application is intentionally basic. It does not include AI features, video analysis, automated scouting, charts, or advanced matching.

## Pages Included

1. **Home** – Introduction, heading (*"Find Your Place in Sports."*), quick buttons to browse sports or register as an athlete, and featured sports categories.
2. **Athlete Registration** – Simple form for Full Name, Age, City, State, Preferred Sport, Experience Level, and Contact Information with client-side validation and Firebase Firestore persistence.
3. **Athlete Directory** – Displays registered athletes (and clearly labeled **Sample** demonstration profiles) as basic rectangular cards with sport-based search and filtering.
4. **Athlete Profile Details** – Shows full profile details. Private contact details are isolated in a Firestore subcollection and visible only to the profile owner. Owners can edit or delete their own registered profile.
5. **Sports Directory** – Information cards for Athletics, Football, Cricket, Basketball, Volleyball, and Badminton.
6. **Opportunities** – Basic list of sample sports academies and coaching centers, clearly labeled as **Demonstration Data**.

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS
- **Database & Auth:** Firebase Firestore & Firebase Authentication (Google Sign-In)
- **Icons:** `lucide-react`

## Project Structure

```text
├── firebase-applet-config.json  # Firebase project configuration (generated on setup)
├── firebase-blueprint.json      # Schema blueprint for athletes & private contact docs
├── firestore.rules              # Hardened Firestore security rules
├── eslint.config.js             # ESLint config with Firestore security rules plugin
├── security_spec.md             # Security invariants & test scenarios
├── index.html                   # App HTML entry point
├── package.json
└── src/
    ├── App.tsx                  # Main layout & hash-based page navigation
    ├── index.css                # Tailwind CSS base styles
    ├── main.tsx                 # React entry point
    ├── components/
    │   ├── ErrorBoundary.tsx
    │   ├── Footer.tsx
    │   └── Navbar.tsx
    ├── context/
    │   └── AuthContext.tsx      # Google Sign-In state provider
    ├── data/
    │   ├── demoAthletes.ts      # Sample demonstration athlete profiles
    │   ├── opportunities.ts     # Sample demonstration academies
    │   └── sports.ts            # Six sports category descriptions
    ├── firebase/
    │   ├── athletes.ts          # Firestore read/write helpers & validation
    │   └── config.ts            # Firebase SDK initialization & error handler
    ├── pages/
    │   ├── AthleteProfilePage.tsx
    │   ├── DirectoryPage.tsx
    │   ├── HomePage.tsx
    │   ├── OpportunitiesPage.tsx
    │   ├── RegisterPage.tsx
    │   └── SportsPage.tsx
    └── types/
        └── index.ts             # Shared TypeScript types & field constraints
```

## Firestore Data Model

- `/athletes/{athleteId}` — Public non-PII directory profile (`fullName`, `age`, `city`, `state`, `preferredSport`, `experienceLevel`, `isPublic`, `isDemo`, `ownerUid`, `createdAt`, `updatedAt`).
- `/athletes/{athleteId}/private/contact` — Private contact record (`contactInfo`, `ownerUid`, `createdAt`, `updatedAt`), readable and writable strictly by the owning verified user.

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Ensure `firebase-applet-config.json` contains your Firebase web configuration and `firestoreDatabaseId`.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
5. Lint TypeScript and Firestore security rules:
   ```bash
   npm run lint
   npx eslint firestore.rules
   ```

## Deployment Instructions

### Deploying to Firebase Hosting (or any static host)

1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Deploy Firestore security rules from `firestore.rules` to your Firebase project:
   ```bash
   firebase deploy --only firestore:rules
   ```
3. Upload the generated `dist/` folder to your static hosting provider (Firebase Hosting, Netlify, Vercel, or GitHub Pages).
4. In the Firebase Console under **Authentication → Settings → Authorized domains**, add your deployed domain so Google Sign-In works in production.

### Security Reminder

Please review and harden `firestore.rules` against your own project requirements before opening the directory to broad public use.

## License

Apache-2.0
