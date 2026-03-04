import { NextResponse } from 'next/server'
import { getInsight } from '@/lib/ai'
import { db } from '@/lib/db'

export async function POST(req: Request) {
  try {
    const { imdbId, title, reviews } = await req.json()

    // Return cached insight if available — avoids repeat API calls
    const cached = await db.movie.findUnique({ where: { id: imdbId } })
    if (cached?.insight) {
  const parsed = JSON.parse(cached.insight)
  // Don't return cached error results — retry the AI
  if (!parsed.error) return NextResponse.json(parsed)
}

    const insight = await getInsight(title, reviews)
    if (imdbId) await db.movie.update({ where: { id: imdbId }, data: { insight: JSON.stringify(insight) } })

    return NextResponse.json(insight)
  } catch (e: any) {
    // Always return valid JSON — never return empty body
    return NextResponse.json({
      summary: 'AI analysis is temporarily unavailable. Please retry in a moment.',
      sentiment: 'mixed',
      error: true,
    })
  }
}