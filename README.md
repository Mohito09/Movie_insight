# 🎬 Movie Insight Builder

AI-powered audience sentiment analysis for any movie — enter an IMDb ID, get instant insights.

**Live Demo:** _[Add your Vercel URL here after deployment]_

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- TMDb API account (free) — [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
- Groq API key (free, no card) — [console.groq.com](https://console.groq.com)
- Neon Postgres DB (free) — [neon.tech](https://neon.tech)

### Local Development
```bash
# 1. Clone and install
git clone <your-repo-url>
cd movie-insights
npm install

# 2. Set environment variables
cp .env.local.example .env.local
# Fill in: TMDB_TOKEN, GROQ_API_KEY, DATABASE_URL

# 3. Push Prisma schema to your Neon DB
npx prisma db push

# 4. Run dev server
npm run dev
# → http://localhost:3000
```

### Environment Variables

| Variable | Where to get it |
|---|---|
| `TMDB_TOKEN` | TMDb → Settings → API → Read Access Token (v4 auth) |
| `GROQ_API_KEY` | Groq Console → API Keys → Create API Key |
| `DATABASE_URL` | Neon dashboard → Connection string (postgresql://...) |

### Deploy to Vercel
```bash
# Push to GitHub first, then:
npx vercel --prod

# Add all 3 env vars in Vercel dashboard → Settings → Environment Variables
```

### Run Tests
```bash
npm test
```

---

## Tech Stack Rationale

| Choice | Reason |
|---|---|
| **Next.js 14 (App Router)** | Unified full-stack in one repo — API routes + React UI without a separate server. App Router's `route.ts` files collocate backend logic cleanly. |
| **TypeScript** | Catches shape mismatches between TMDb responses and our types at compile time, not runtime. Critical when chaining 3 API calls. |
| **TMDb API** | Only stable free API that provides movie details, cast, AND user reviews in one ecosystem. OMDb lacks reviews; IMDb has no public API. |
| **Groq (llama-3.3-70b-versatile)** | Completely free with no billing required. Groq's inference is extremely fast. System prompt forces raw JSON output, avoiding markdown fence parsing issues. |
| **Prisma + Neon Postgres** | Neon is serverless Postgres that works on Vercel's edge infrastructure. Prisma gives type-safe DB queries without raw SQL. Caching avoids repeat TMDb/Groq calls for the same movie. |
| **Tailwind CSS** | Utility classes keep styling co-located with markup. No context-switching between files. |

---

## Assumptions

1. **TMDb reviews only** — We use TMDb's `/movie/{id}/reviews` endpoint. Some films (especially older or non-English titles) may have 0 reviews on TMDb; the AI insight card handles this gracefully with a fallback message.
2. **IMDb ID format** — Validated as `tt` followed by 7–8 digits (regex: `/^tt\d{7,8}$/`). IMDb introduced 8-digit IDs in 2018 for newer titles.
3. **Review truncation** — Each review is capped at 500 characters before being sent to the AI to stay within token limits.
4. **Cast limit** — Top 8 cast members are shown (TMDb returns them sorted by billing order).
5. **Caching strategy** — Movie data and AI insights are cached permanently in Postgres. Error results (e.g. from a failed AI call) are never cached — the app always retries the AI if the previous result was an error. If needed, a TTL column could be added to `schema.prisma` for expiry.
6. **TMDb rate limiting** — TMDb free tier allows ~40 requests per 10 seconds. Each movie lookup uses 3 requests (find + details + reviews). The app includes automatic retry logic with a 2-second delay on 429 responses.
7. **No auth** — This is a public lookup tool; no user accounts are needed for the assignment scope.