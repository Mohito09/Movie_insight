const BASE = 'https://api.themoviedb.org/3'
const get = (path: string) =>
  fetch(`${BASE}${path}`, { headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` } }).then(r => r.json())

export async function getMovieBundle(imdbId: string) {
  const { movie_results } = await get(`/find/${imdbId}?external_source=imdb_id`)
  const m = movie_results?.[0]
  if (!m) throw new Error('Movie not found')

  const [d, credits, { results: reviews }] = await Promise.all([
    get(`/movie/${m.id}`),
    get(`/movie/${m.id}/credits`),
    get(`/movie/${m.id}/reviews`),
  ])

  return {
    title: d.title,
    poster: d.poster_path ? `https://image.tmdb.org/t/p/w500${d.poster_path}` : null,
    year: d.release_date?.slice(0, 4) ?? 'N/A',
    rating: Number(d.vote_average).toFixed(1),
    plot: d.overview,
    cast: (credits.cast as any[]).slice(0, 8).map((c) => c.name),
    reviews: (reviews as any[]).slice(0, 5).map((r) => (r.content as string).slice(0, 500)),
  }
}
