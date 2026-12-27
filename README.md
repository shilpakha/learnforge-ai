# LearnForge AI

[Open the demo](https://learnforge-ai-demo.vercel.app)

Try Resume course, answer the regression quiz, then complete the lesson and refresh. Create course combines sample lessons into a personal study plan. The demo stores courses, bookmarks, completion and quiz scores in localStorage. Clear the site's storage to restore the samples. Demo courses do not migrate to accounts.

## Run locally

Use Node 24 and Python 3.12. From the project root run

```sh
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn api.index:app --reload
```

In another terminal run `npm run dev`. Open http://localhost:5173. Vite proxies /api to FastAPI on port 8000. Open http://localhost:8000/docs for the API. The sample library also works with the frontend alone.

## Enable live course generation

1. Apply supabase/schema.sql once to a fresh Supabase database. Enable email authentication and configure your site URL and allowed confirmation redirects. Test with two accounts to verify isolation before public use.
2. Copy .env.example to .env. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. Use only the publishable key here. Both the React client and Python API read these values.
3. Set GEMINI_API_KEY and select an available structured-output model with GEMINI_MODEL. For video embeds enable YouTube Data API v3 and set YOUTUBE_API_KEY. Keep both keys server-side. Verify current free quotas and avoid enabling paid usage. Without YouTube access lessons offer search links.
4. Restart both processes. Sign up from the sidebar, confirm your email and sign in. Create a course with 3 to 5 lessons. Check /api/health for configuration status. It does not validate credentials.
5. For production, set the same variables in Vercel and redeploy the root as a Vite project. The current demo was deployed directly. Connect the private GitHub repo to the existing Vercel project for future pushes.

## Architecture

React and Tailwind render the library and Markdown lessons. Supabase Auth manages sessions. POST /api/generate-course verifies the bearer token, reserves one of three daily attempts per user in PostgreSQL, sends the topic to Gemini and validates the result with Pydantic. Optional parallel YouTube searches use lesson queries. The API saves course JSON through PostgREST under the learner's token. Failed upstream requests still consume an attempt. GET /api/health reports configuration only.

Supabase row-level security isolates courses. Modules and quizzes are nested in content JSONB. The browser updates progress JSONB directly and grades self-study quizzes locally. Answers are visible to learners. Concurrent sessions can overwrite progress. Review AI lessons for accuracy. Before opening registration broadly, add global quota controls and abuse monitoring.

## Tests

```sh
.venv/bin/pip install pytest
.venv/bin/python -m pytest -q
npm run build
npx playwright install chromium
npm test
```

Set CHROMIUM to a system Chromium executable to skip the browser download. Backend tests mock external APIs. Browser tests exercise demo quiz persistence and mobile course creation.
