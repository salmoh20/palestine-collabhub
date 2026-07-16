# Palestine CollabHub

A public directory of Palestinian businesses — no account needed to list or
browse. Anyone can add a business; edits go through a review step that you
handle directly in Supabase.

## Stack
- React + Vite
- Tailwind CSS v4 (Cairo typeface, Palestinian flag color theme)
- Supabase (database only — no auth, no accounts, no admin app pages)
- React Router

## Pages
- `/` — the directory: search by name, filter by category/location
- `/add` — add a business (name, brand name, description, category-or-other,
  one or more locations, contact info, social handles). Shows a one-time
  **access code** on success.
- `/edit` — request an edit. Two paths, converging on the same form:
  - **Have the code** → enter it → the full form loads prefilled → submit
  - **Don't have it** → pick the business by name + give a WhatsApp number →
    the same full form loads prefilled → submit. You verify with them over
    WhatsApp before approving, since this path isn't code-verified.

Both paths write to `edit_requests` with the proposed field values in
`pending_data` — the no-code path also tags the row
(`request_type: 'unverified'`, plus `whatsapp_contact`) so you can tell at a
glance which ones need a WhatsApp check before you apply them.

## Moderation — done entirely in Supabase, no app UI
- `businesses.status`: `approved` (visible, default) or `pending` (hidden) —
  flip it directly in the Table Editor.
- `edit_requests.pending_data` (jsonb): the proposed new field values.
  - **Approve**: copy the values onto the matching `businesses` row (by
    `business_id`), update its locations via `business_locations`, then
    delete the `edit_requests` row.
  - **Reject**: change `status` from `pending` to `rejected` and leave it —
    invisible to the public, kept for your record.

There is no login anywhere in the app. Your own Supabase dashboard access
already bypasses Row Level Security, so all of this is a direct table edit.

## Setup
1. `npm install`
2. Run `palestine_collabhub_schema_v2.sql`, then `palestine_collabhub_add_name.sql`,
   in the Supabase SQL editor.
3. `cp .env.example .env` and fill in `VITE_SUPABASE_URL` /
   `VITE_SUPABASE_ANON_KEY`.
4. `npm run dev`

## Deploying
See `vercel.json` for the SPA rewrite rule. Push to GitHub, import into
Vercel, set the two env vars, deploy.
