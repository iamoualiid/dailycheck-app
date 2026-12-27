# DailyCheck

A daily check-in app for one person: habits, project time, meals and clothes on one screen, with a single line telling you what to do next.

Built with Next.js (App Router), TypeScript, Tailwind CSS and Supabase. It installs to your phone's home screen as a PWA.

## What it does

- **Today:** a daily score, your open items and one next step based on the time of day and what is still open.
- **Hygiene:** daily and weekly checklists. Weekly items come back 7 days after you last checked them.
- **Build:** log time on your projects against a target for each kind of day.
- **Fuel:** protein and carb targets, with saved meals you can log in one tap.
- **Wardrobe:** picks an outfit from your clean clothes and never repeats yesterday's.
- **Weekly review:** how the last seven days went, and what cost you the most points.
- **Ask bar:** type `log tuna`, `log 45 min` or `log floss`, or ask a question. Questions can go to Gemini; logging never uses AI.

Each day is a gym, cardio or rest day. It comes from your week plan, and sets the targets for that day. The score is Hygiene 30%, Build 30%, Fuel 30% and Outfit 10%.

## Try it

Requires Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Without Supabase keys the app runs in **local mode**: no login, the day type is saved in that browser only, and the other screens are empty.

## Set up your own

1. Create a free project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run `supabase/schema.sql`.
3. Under **Authentication > Users**, add your user with an email and password, and confirm it.
4. Under **Authentication > Sign In / Providers**, turn off new user sign-ups. This keeps the app to one person.
5. In the **SQL Editor**, run `supabase/seed.sql` once for some starter data.
6. Copy `.env.example` to `.env.local` and fill in the project URL and the anon (or publishable) key.
7. Restart `npm run dev`, sign in, and set your name, city and schedule in **Settings**.

When deploying, set the same variables on your host before the first build. Without them, the deployed app opens in local mode.

### Assistant (optional)

Without a key, the ask bar answers from the app's own rules. To use Gemini, create a key at [aistudio.google.com/api-keys](https://aistudio.google.com/api-keys) and add it as `GEMINI_API_KEY`.

The key stays on the server. Each question sends the day's open items, meals, clothes, project, schedule and city to Google, but not your name or weight. Google may use free-tier prompts to improve its products.

## Security

- Every table uses row-level security, so a signed-in user can only reach their own rows. Signed-out requests get nothing.
- The assistant endpoint checks for a signed-in user before using the Gemini key.
- **Settings > Download backup** saves all your data as JSON. It is personal, so `.gitignore` leaves it out.

## Development

```sh
npm run lint
npm run typecheck
npm run build
```

GitHub Actions runs the same three on every push and pull request.

| Path | Purpose |
| --- | --- |
| `src/app/` | Screens, login and the assistant endpoint |
| `src/features/` | One folder per module. `education` is Build, `nutrition` is Fuel |
| `src/features/day-plan/` | Day types, week plan, targets and their defaults |
| `src/features/assistant/directive.ts` | Every sentence of the next-step line |
| `src/lib/supabase/` | Browser, server and session clients |
| `src/types/database.ts` | Table types. Keep in step with `supabase/schema.sql` |
