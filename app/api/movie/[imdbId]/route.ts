import { NextResponse } from 'next/server'
import { isValidImdbId } from '@/lib/validators'
import { getMovieBundle } from '@/lib/tmdb'
import { db } from '@/lib/db'

export async function GET(_: Request, { params }: { params: Promise<{ imdbId: string }> }) {
  const { imdbId } = await params

  if (!isValidImdbId(imdbId))
    return NextResponse.json({ error: 'Invalid IMDb ID. Use format: tt1234567' }, { status: 400 })

  const cached = await db.movie.findUnique({ where: { id: imdbId } })
  if (cached) return NextResponse.json(JSON.parse(cached.data))

  try {
    const data = await getMovieBundle(imdbId)
    await db.movie.create({ data: { id: imdbId, data: JSON.stringify(data) } })
    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 404 })
  }
}
