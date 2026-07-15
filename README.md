# Palestine CollabHub

A directory platform for Palestinian businesses to register, showcase their services, and request partnerships with each other.

## Stack
- React + Vite
- Tailwind CSS (v4)
- Supabase (auth + database)
- React Router

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Set up Supabase:
   - Create a project at https://supabase.com
   - In the SQL editor, run the schema and seed files from your database folder (categories, locations, businesses, partnership_requests tables + RLS policies)
   - Go to Project Settings -> API to get your project URL and anon key

3. Configure environment variables:
   ```
   cp .env.example .env
   ```
   Then fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

4. Run the dev server:
   ```
   npm run dev
   ```

## Project structure
```
src/
  lib/            # Supabase client
  pages/          # Route-level pages (Home, Register, Dashboard, Profile...)
  components/     # Reusable UI pieces
  context/        # React context (auth state, language/direction)
  locales/        # Arabic/English translation strings
```

## Status
- [x] Project setup
- [x] Auth (phone-or-email login, one-step registration)
- [x] Business card & public profile page
- [x] Dashboard (browse, filter) + Inbox (partnership requests)
- [x] Visual redesign — Palestinian flag color theme, cards show full info inline
- [x] Edit profile, persistent header, modern dropdowns, redesigned Inbox
- [x] Premium redesign pass — Cairo typeface, inline profile editing, expanded inbox cards
- [x] Arabic/English i18n — Arabic default, RTL/LTR, mobile-responsive
- [x] Real custom dropdown, richer inbox cards, Arabic grammar fix
- [x] Forgot password, long-text overflow fix, wider dropdowns — this step

## This round's fixes
- **Forgot password** — added at `/forgot-password` (linked from the login
  form) and `/reset-password` (where Supabase's emailed reset link lands).
  Standard Supabase email-based reset; works because every account has a real
  email even when they log in by phone.
- **Fixed a real overflow bug**: a long, unbroken description (like the test
  data in the screenshot) was breaking out of the card because there was no
  wrap rule on it. Fixed with proper text wrapping, plus a "See more / See
  less" toggle (`ExpandableText`, shared by the card, profile page, and inbox
  cards) so long descriptions don't dominate the layout either.
- **Description now has a visible label** ("Description" / "الوصف") on the
  card and inbox request cards, instead of being unlabeled body text.
- **Profile edit mode** now also shows the account email as a dimmed,
  read-only field (it isn't part of what you can edit here, but it stays
  visible instead of disappearing while editing).
- **Dropdowns widened** (`min-width` bumped, option text no longer truncates)
  so longer category names — especially the Arabic ones — display in full.

## Auth design notes
- Registration is **one form**: account credentials + full business profile together.
- Email confirmation is still required (Supabase default) — but the business profile
  data is stashed in the user's auth metadata at signup, and automatically turned into
  a real `businesses` row the first time they log in after confirming. The user never
  sees a second form.
- Login accepts **either email or phone number**. Phone lookups go through the
  `get_email_by_phone` SQL function (see `palestine_collabhub_phone_login.sql`) —
  run that file in Supabase if you haven't yet.
- No SMS/WhatsApp OTP — kept zero-cost per project constraints. The safety net against
  fake/spam listings is manual moderation via the `is_published` flag on `businesses`,
  not identity verification.
