# 🎬 Movie Insight Builder

AI-powered audience sentiment analysis for any movie — enter an IMDb ID, get instant insights.

**Live Demo:** _[Add your Vercel URL here after deployment]_

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- TMDb API account (free) — [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
- OpenAI API key — [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- Neon Postgres DB (free) — [neon.tech](https://neon.tech)

### Local Development

```bash
# 1. Clone and install
git clone <your-repo-url>
cd movie-insights
npm install

# 2. Set environment variables
cp .env.local.example .env.local
# Fill in: TMDB_TOKEN, OPENAI_API_KEY, DATABASE_URL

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
| `OPENAI_API_KEY` | OpenAI platform |
| `DATABASE_URL` | Neon dashboard → Connection string (postgres://...) |

### Deploy to Vercel

```bash
# Push to GitHub first, then:
npx vercel --prod

# Add all 3 env vars in Vercel project dashboard → Settings → Environment Variables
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
| **OpenAI gpt-4o-mini** | Cheapest model with `response_format: json_object` support — zero parsing fragility, structured output guaranteed. |
| **Prisma + Neon Postgres** | Neon is serverless Postgres that works on Vercel's edge infrastructure. Prisma gives type-safe DB queries without raw SQL. Caching avoids repeat TMDb/OpenAI calls for the same movie. |
| **Tailwind CSS** | Utility classes keep styling co-located with markup. No context-switching between files. |

---

## Assumptions

1. **TMDb reviews only** — We use TMDb's `/movie/{id}/reviews` endpoint. Some films (especially older or non-English titles) may have 0 reviews on TMDb; the AI insight card handles this gracefully.
2. **IMDb ID format** — Validated as `tt` followed by 7–8 digits (regex: `/^tt\d{7,8}$/`). IMDb introduced 8-digit IDs in 2018 for newer titles.
3. **Review truncation** — Each review is capped at 500 characters before being sent to the AI to stay within token limits and reduce cost.
4. **Cast limit** — Top 8 cast members are shown (TMDb returns them sorted by billing order).
5. **Caching strategy** — Movie data and AI insights are cached permanently in Postgres. This is acceptable because movie metadata rarely changes; if needed, a TTL column could be added to `schema.prisma`.
6. **No auth** — This is a public lookup tool; no user accounts are needed for the assignment scope.
