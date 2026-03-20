# NetQuest+

Mobile-first CompTIA Network+ learning app built with Next.js, Capacitor, Supabase, and Gemini.

## Initial architecture

- Web UI: Next.js App Router with static export for Capacitor packaging
- Native bridge: Capacitor 6 plugins for haptics, keyboard, status bar, and local notifications
- Backend: Supabase for auth, Postgres, storage, and Edge Functions
- AI: Gemini is intended to run behind Supabase Edge Functions, never directly from the client

## Native projects

- `android/` and `ios/` are generated and synced with Capacitor
- Run `npm.cmd run build` and then `npm.cmd run sync:mobile` to push the latest static export into both native projects
- `npm run cap:open:android` opens Android Studio project files
- `npm run cap:open:ios` opens the Xcode project when run on macOS
- On Windows, the iOS project can be generated and synced, but CocoaPods / Xcode build steps still require macOS
- In this Windows environment, nested "build and sync" npm scripts hit `spawn EPERM`, so build and sync are intentionally split
- `android/` and `ios/` are intended to stay in version control; only local build artifacts are ignored
- Android debug builds require a local JDK plus Android SDK configuration before `android\\gradlew.bat assembleDebug` will work
- If `java -version`, `JAVA_HOME`, or `ANDROID_SDK_ROOT` are missing, install Android Studio and point `JAVA_HOME` at its bundled `jbr` and `ANDROID_SDK_ROOT` at your SDK folder
- Run `npm.cmd run android:doctor` to check Windows Android prerequisites before building
- Run `npm.cmd run android:prepare` to generate `android/local.properties` from your SDK path
- Run `npm.cmd run android:debug` to build, sync, and assemble the debug APK in one step
- Full Android setup steps: `docs/android-setup.md`

## Key files

- `supabase/migrations/20260315_initial_schema.sql`: schema, RLS, profile trigger, readiness function
- `supabase/functions/grade-answer/index.ts`: Gemini-backed grading Edge Function
- `app/page.tsx`: mobile-first dashboard entry
- `components/auth/auth-shell.tsx`: auth-aware app shell
- `components/providers/auth-provider.tsx`: Supabase session and profile sync
- `components/providers/review-notifications-provider.tsx`: review queue to local notification sync
- `components/providers/native-app-provider.tsx`: native shell wiring for status bar, keyboard resize, and app resume sync
- `components/dashboard/home-dashboard.tsx`: Home dashboard UI
- `components/review/review-shell.tsx`: 10-second review flow backed by `review_queue`
- `components/exam/exam-shell.tsx`: exam flow controller with local draft resume
- `components/exam/exam-history-shell.tsx`: exam history screen
- `components/exam/exam-detail-shell.tsx`: per-session analysis and question review
- `capacitor.config.ts`: native wrapper config

## Auth notes

- Client auth uses Supabase session persistence, which works with static export and Capacitor webviews
- The sign-in UI is built around email OTP code verification
- To use emailed OTP codes instead of magic links, configure the Supabase email template for `{{ .Token }}`
- Gemini should still be called only through Supabase Edge Functions
- Full setup steps: `docs/supabase-setup.md`

## Edge Functions

- `grade-answer` blends deterministic rubric scoring with Gemini explanation output
- If Gemini is unavailable, the function still returns a fallback evaluation using rubric and options
- The function also writes `user_answers`, `ai_generation_logs`, and review queue entries for weak areas
- Local review reminders are synced on-device from `review_queue` via Capacitor Local Notifications
- A dedicated `/review` route lets users clear due review cards, complete them, or snooze them by one day
- Exam mode now supports local draft resume plus a history view backed by `exam_sessions`
- Submitted exam sessions can be opened in a detail view that summarizes domain performance and question-level feedback
- Required secrets for deployment:
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `GEMINI_API_KEY`
  - optional: `GEMINI_MODEL`

## Next steps

1. Run the SQL migration in Supabase
2. Wire `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Create the Supabase project auth settings for email OTP
4. Deploy `grade-answer` with Supabase secrets
5. Build the mission UI that calls `lib/ai/grade-answer.ts`
6. Add a second Edge Function for mission generation or adaptive hints
