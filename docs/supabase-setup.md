# Supabase Setup

NetQuest+ uses Supabase for Auth, Postgres, RLS, and Edge Functions.

## 1. Create a Supabase project

1. Create a new project in Supabase.
2. Open `Project Settings -> API`.
3. Copy these values:
   - `Project URL`
   - `anon public` key
   - `service_role` key

## 2. Configure local environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Client code in this app reads only those two values.

## 3. Apply database schema

Run these SQL files in the Supabase SQL Editor, in this order:

1. `supabase/migrations/20260315_initial_schema.sql`
2. `supabase/migrations/20260315_readiness_exam_weight.sql`

This creates:

- `profiles`
- `domains`
- `missions`
- `vocabulary`
- `mission_vocabulary`
- `user_answers`
- `review_queue`
- `exam_sessions`
- `exam_session_items`
- `ai_prompt_versions`
- `ai_generation_logs`

It also enables RLS and adds the `handle_new_user` trigger.

## 4. Configure Auth for email OTP

This app uses `signInWithOtp()` and `verifyOtp()` with the code token that Supabase emails to the user.

Dashboard checklist:

1. Open `Authentication`.
2. Keep Email auth enabled.
3. Open `Email Templates`.
4. Update the Magic Link template so it shows `{{ .Token }}` instead of relying on `{{ .ConfirmationURL }}`.

Example template body:

```html
<h2>NetQuest+ login code</h2>
<p>Please enter this code in the app: {{ .Token }}</p>
```

Because the app verifies the code directly, you do not need deep links just to support the current email-code flow.

## 5. Configure Edge Function secrets

Set these secrets in Supabase before deploying `grade-answer`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-1.5-flash
```

You can copy `supabase/.secrets.example` and use it as the source file for CLI-based secret upload.

## 6. Deploy the Edge Function

Deploy:

```bash
supabase functions deploy grade-answer
```

Set secrets:

```bash
supabase secrets set --env-file supabase/.secrets.example
```

## 7. Confirm local app behavior

1. Start the app.
2. If `.env.local` is missing, the app should show the setup-required screen.
3. Enter an email address in the auth card.
4. Confirm that Supabase sends a code token email.
5. Verify that login creates a row in `profiles`.

## 8. Recommended production checklist

- Replace placeholder Site URL with your production web URL if you later use magic links or OAuth.
- Keep `service_role` only in Supabase secrets, never in `.env.local`.
- Review RLS in SQL Editor after applying migrations.
- Test `grade-answer` after secrets are present.

## References

- Supabase passwordless email / OTP: https://supabase.com/docs/guides/auth/auth-email-passwordless
- Supabase email templates: https://supabase.com/docs/guides/auth/auth-email-templates
- Supabase redirect URLs: https://supabase.com/docs/guides/auth/redirect-urls
- Supabase Edge Functions: https://supabase.com/docs/guides/functions
- Supabase CLI secrets reference: https://supabase.com/docs/reference/cli/getting-started
