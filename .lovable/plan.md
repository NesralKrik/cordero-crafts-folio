
# Send Review Invite — Implementation Plan

## Goal
Let an admin (you) email clients a review link from a footer button. Clients submit a star rating + comment + optional link/images via a public form. Reviews are held in a `pending` state until an admin approves them, then appear behind a footer rating widget on nesral.online. Clients can edit their submission within 48 hours via a one-click link sent in the confirmation email.

---

## 1. Authentication & Admin Role
- Add Supabase Email/Password auth (no signup UI — just `/admin/login` page).
- New tables:
  - `app_role` enum: `admin`, `user`
  - `user_roles(user_id, role)` with `has_role()` security-definer function (per Lovable user-roles standard)
- You'll create your admin account once via Supabase dashboard, then I'll insert your `admin` row.
- The footer "Send Review Invite" button + admin approval UI only render when `has_role(auth.uid(), 'admin')` is true. Public visitors never see them.

## 2. Database
| Table | Purpose | Key fields |
|---|---|---|
| `review_invites` | One row per invite the admin sends | `id`, `project_id`, `project_title_snapshot`, `client_name`, `client_email`, `invite_token` (uuid), `status` (sent/used/expired), `created_at` |
| `reviews` | Submitted reviews | `id`, `invite_id`, `project_id`, `project_title_snapshot`, `client_name`, `client_email`, `rating` (1–5), `comment`, `project_link`, `image_urls` (text[]), `status` (pending/approved/rejected), `edit_token` (uuid), `edit_expires_at` (now + 48h), `created_at`, `updated_at` |
| Storage bucket `review-images` | Public, 5 MB / image, max 4 images per review |

RLS:
- Anyone can `INSERT` a review with a valid unexpired `invite_token` (validated in the edge function, not client SQL).
- Public `SELECT` on `reviews WHERE status = 'approved'`.
- Admins (`has_role`) can do everything.

## 3. Edge Functions
1. **`send-review-invite`** — admin-only. Inserts `review_invites` row, generates token, sends branded email via the existing Resend setup:
   > "Thank you for choosing our service, [Client]. Your project **[Project]** is complete — we'd love your feedback. [⭐ Review]  Best Regards, Nesral."
   Button links to `https://nesral.online/review/{invite_token}`.
2. **`submit-review`** — public, validates `invite_token`, accepts form payload + already-uploaded image URLs, creates `reviews` row with 48h `edit_token`, marks invite `used`, sends confirmation email with **✏️ Edit Review** button → `/review/edit/{edit_token}`.
3. **`approve-review`** — admin-only. Sets `status = 'approved'` or `'rejected'`.

All three: zod input validation, CORS headers, never expose service-role key.

## 4. Frontend Routes & Components
- `/review/:token` — public form. Pre-fills project + client name (locked), email editable, required 1–5 star selector, comment textarea (required), optional project URL, optional image uploads (direct-to-storage from browser using anon key + RLS). Optional fields show a tooltip on focus: *"Optional — links and images help us verify your review."*
- `/review/edit/:editToken` — same form pre-filled with previous submission; rejects if `edit_expires_at < now()`.
- `/review/thanks` — confirmation page with Edit button if within window.
- `/admin/login` — Supabase email/password sign-in.
- `/admin/reviews` — admin-only list with pending/approved tabs, approve/reject buttons, image previews.
- **Footer widget (`src/components/Footer.tsx`)** — right side, next to music button:
  - Always: small ⭐ pill showing average rating + count, clickable → opens modal listing approved reviews (stars, comment, link, images).
  - Admin only: 📩 Send Review Invite button next to it → opens modal with Project dropdown (from existing `projects` table), Client Name, Client Email, 🚀 Send button.

## 5. Email Templates
Two transactional templates matching site's violet/white palette:
- **Invite email** — subject *"We'd love your feedback on [Project]"*, ⭐ Review CTA.
- **Confirmation email** — subject *"Thanks for your review!"*, recap of submission, ✏️ Edit Review CTA, note about 48h window.

## 6. Out of Scope (for this build)
- Self-serve client signup (clients never log in — they use one-time tokens).
- Editing reviews after 48h from the client side (admin can still edit in dashboard).
- Notification emails to admin on new submission (can add later).
- Multilingual review form.

---

## What I need from you before I start
1. **Admin email** — the email address you'll use to log in. I'll set up the auth + role insert migration around it (you set the password yourself after the first migration runs).
2. **Sender email** — confirm I should keep using your existing Resend-configured sender domain for these emails (same one the contact form uses).

Reply with those two values (or "use defaults") and I'll execute the full build in the next turn.
