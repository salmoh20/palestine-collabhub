# Palestine CollabHub

A public directory of Palestinian businesses — no account needed to list or
browse. Anyone can add a business; edits go through a review step that you
handle directly in Supabase.

## Stack
- React + Vite
- Tailwind CSS v4 (Cairo typeface, Palestinian flag color theme)
- Supabase (database only — no auth, no accounts, no admin app pages)
- React Router

## How it works

**Adding a business** (`/add`): anyone fills out the form (brand name,
description, category, one or more locations, contact info, social links) and
it's live immediately — no signup. On success they're shown a one-time
**access code**, which is the only way to edit the listing later.

**Requesting an edit** (`/edit`): enter the access code to look up the
business, then submit changes. This does NOT update the listing directly — it
creates a row in the `edit_requests` table with the proposed data in
`pending_data`, awaiting your review.

**Moderation — done entirely in Supabase, no app UI**:
- Open the Supabase Table Editor.
- `businesses` table: each row's `status` column is `approved` (visible,
  default) or `pending` (hidden). Flip it directly in the table to
  hide/show a listing. Delete a row to remove it permanently.
- `edit_requests` table: each pending row has `pending_data` (jsonb) with the
  proposed changes.
  - **To approve**: copy the values from `pending_data` onto the matching
    row in `businesses` (by `business_id`), then delete the `edit_requests`
    row.
  - **To reject**: change that row's `status` from `pending` to `rejected`
    and leave it — it's now invisible to the public (the app only ever reads
    approved businesses) but kept for your own record.

There is no login anywhere in this app — moderation happens with your own
Supabase dashboard access, which already bypasses Row Level Security.

## Setup

1. `npm install`
2. Run `palestine_collabhub_schema_v2.sql` in the Supabase SQL editor.
3. `cp .env.example .env` and fill in `VITE_SUPABASE_URL` /
   `VITE_SUPABASE_ANON_KEY`.
4. `npm run dev`

## What changed from the earlier (accounts-based) version
- No signup/login/email-confirmation for business owners — that was the
  actual complaint that triggered this rebuild.
- No admin login or admin app pages either — moderation is done directly in
  the Supabase dashboard.
- The partnership-request / inbox feature is gone — it depended on knowing
  who was logged in to send/receive a request. Direct contact info on each
  card (phone/WhatsApp/email) is now the point of contact instead.
- A business can now list **multiple locations**, not just one.
- Category has a real "Other" option with free text, instead of being a fixed
  list only.
- Contact fields split into phone / WhatsApp / email separately. Social links
  (Facebook/Instagram/TikTok) store just the username, not a full URL — the
  app builds the link.
- Search by business name added on the directory page.

## Deploying
Same as before — see `vercel.json` (already in the repo) for the SPA rewrite
rule. Push to GitHub, import into Vercel, set the two env vars, deploy.
