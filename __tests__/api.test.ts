/**
 * API route unit tests — mock fetch so no real network calls are made.
 * Tests focus on: validation rejection, not-found handling, and happy path shape.
 */

// Mock the db module so tests don't need a real database
jest.mock('../lib/db', () => ({
  db: { movie: { findUnique: jest.fn().mockResolvedValue(null), create: jest.fn() } },
}))

// Mock the tmdb module
jest.mock('../lib/tmdb', () => ({
  getMovieBundle: jest.fn(),
}))

import { GET } from '../app/api/movie/[imdbId]/route'
import { getMovieBundle } from '../lib/tmdb'

const mockBundle = jest.mocked(getMovieBundle)

function makeRequest(imdbId: string) {
  const req = new Request(`http://localhost/api/movie/${imdbId}`)
  return GET(req, { params: Promise.resolve({ imdbId }) })
}

describe('GET /api/movie/[imdbId]', () => {
  afterEach(() => jest.clearAllMocks())

  test('returns 400 for invalid IMDb ID format', async () => {
    const res = await makeRequest('not-valid')
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/Invalid IMDb ID/)
  })

  test('returns 400 for ID that is too short', async () => {
    const res = await makeRequest('tt12345')
    expect(res.status).toBe(400)
  })

  test('returns 404 when TMDb cannot find the movie', async () => {
    mockBundle.mockRejectedValueOnce(new Error('Movie not found'))
    const res = await makeRequest('tt9999999')
    expect(res.status).toBe(404)
    const body = await res.json()
    expect(body.error).toBe('Movie not found')
  })

  test('returns 200 with movie data for valid ID', async () => {
    const fakeMovie = {
      title: 'The Matrix', poster: 'https://image.tmdb.org/p/w500/test.jpg',
      year: '1999', rating: '8.7', plot: 'A hacker discovers reality.', cast: ['Keanu Reeves'], reviews: [],
    }
    mockBundle.mockResolvedValueOnce(fakeMovie)
    const res = await makeRequest('tt0133093')
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.title).toBe('The Matrix')
    expect(body).toHaveProperty('cast')
    expect(body).toHaveProperty('reviews')
  })
})
