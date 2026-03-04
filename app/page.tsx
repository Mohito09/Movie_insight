'use client'
import { useState } from 'react'

type Movie = {
  title: string; poster: string | null; year: string
  rating: string; plot: string; cast: string[]; reviews: string[]
}
type Insight = { summary: string; sentiment: 'positive' | 'mixed' | 'negative' }

const SENTIMENT_CONFIG = {
  positive: { cls: 'badge-positive', label: '✦ Positive', meter: 'bg-green-500', pct: '88%' },
  mixed:    { cls: 'badge-mixed',    label: '◈ Mixed',    meter: 'bg-yellow-400', pct: '52%' },
  negative: { cls: 'badge-negative', label: '✦ Negative', meter: 'bg-red-500',   pct: '18%' },
}

function SkeletonLoader() {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="card p-5 flex gap-5">
        <div className="skeleton w-32 h-48 shrink-0" />
        <div className="flex-1 space-y-3 pt-2">
          <div className="skeleton h-7 w-3/4" />
          <div className="skeleton h-4 w-1/3" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
          <div className="skeleton h-4 w-4/6" />
        </div>
      </div>
      <div className="card p-5 space-y-3">
        <div className="skeleton h-4 w-1/4" />
        <div className="flex gap-2 flex-wrap">
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton h-7 w-24 rounded-full" />)}
        </div>
      </div>
      <div className="card p-5 space-y-3">
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
      </div>
    </div>
  )
}

function SpinnerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
      style={{ animation: 'spin-slow 0.8s linear infinite' }}>
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
    </svg>
  )
}

export default function Home() {
  const [id, setId] = useState('')
  const [movie, setMovie] = useState<Movie | null>(null)
  const [insight, setInsight] = useState<Insight | null>(null)
  const [loading, setLoading] = useState(false)
  const [insightLoading, setInsightLoading] = useState(false)
  const [error, setError] = useState('')

  async function search(overrideId?: string) {
    const imdbId = (overrideId ?? id).trim()
    if (!imdbId) return
    setLoading(true); setError(''); setMovie(null); setInsight(null)

    try {
      // Step 1: fetch movie — failure here shows error banner
      const r = await fetch(`/api/movie/${imdbId}`)
      const data = await r.json()
      if (!r.ok) throw new Error(data.error)
      setMovie(data)
      setLoading(false)

      // Step 2: fetch AI insight separately — failure here never hides the movie
      setInsightLoading(true)
      try {
        const ir = await fetch('/api/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imdbId, title: data.title, reviews: data.reviews }),
        })
        setInsight(await ir.json())
      } catch {
        setInsight({ summary: 'AI analysis temporarily unavailable. Please retry.', sentiment: 'mixed' })
      } finally {
        setInsightLoading(false)
      }
      return
    } catch (e: any) {
      setError(e.message ?? 'Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  const sc = insight ? SENTIMENT_CONFIG[insight.sentiment] : null

  return (
    <>
      <div className="bg-orb" />

      <main style={{ position: 'relative', zIndex: 1, minHeight: '100vh', padding: '0 16px 60px' }}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>

          {/* Hero header */}
          <header style={{ paddingTop: '72px', paddingBottom: '52px', textAlign: 'center' }} className="animate-fade-up">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 20,
              background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)',
              borderRadius: 999, padding: '5px 14px', fontSize: 12, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: '#c9a84c' }}>
              ✦ AI-Powered Analysis
            </div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(38px, 7vw, 62px)',
              fontWeight: 700, lineHeight: 1.1, color: '#e8e3d8', marginBottom: 16 }}>
              Movie Insight<br />
              <span style={{ color: '#c9a84c' }}>Builder</span>
            </h1>
            <p style={{ color: '#6b6660', fontSize: 15, maxWidth: 380, margin: '0 auto', lineHeight: 1.6 }}>
              Enter any IMDb ID to unlock AI-powered sentiment analysis from real audience reviews.
            </p>
          </header>

          {/* Search bar */}
          <div className="animate-fade-up-2" style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                className="search-input"
                value={id}
                onChange={e => setId(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && search()}
                placeholder="e.g. tt0133093 — The Matrix"
              />
              <button className="btn-gold" onClick={() => search()} disabled={loading || !id.trim()}>
                {loading ? <SpinnerIcon /> : 'Analyse'}
              </button>
            </div>

            {/* Quick examples */}
            <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: '#6b6660', alignSelf: 'center' }}>Try:</span>
              {[['tt0133093','The Matrix'],['tt0111161','Shawshank'],['tt0068646','Godfather']].map(([tid, label]) => (
                <button key={tid} onClick={() => { setId(tid); search(tid) }}
                  style={{ fontSize: 12, color: '#8a6f2e', background: 'rgba(201,168,76,0.06)',
                    border: '1px solid rgba(201,168,76,0.15)', borderRadius: 6, padding: '3px 10px',
                    cursor: 'pointer', transition: 'all 0.2s' }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Error state */}
          {error && (
            <div className="animate-fade-in" style={{ background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)', borderRadius: 13,
              padding: '14px 18px', marginBottom: 24,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#f87171', fontSize: 14 }}>⚠ {error}</span>
              <button onClick={() => search()} style={{ fontSize: 12, color: '#f87171',
                textDecoration: 'underline', background: 'none', border: 'none',
                cursor: 'pointer', marginLeft: 16 }}>Retry</button>
            </div>
          )}

          {/* Loading skeleton */}
          {loading && <SkeletonLoader />}

          {/* Results */}
          {movie &&  (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Movie hero card */}
              <div className="card animate-fade-up" style={{ padding: '20px', display: 'flex', gap: 20 }}>
                {movie.poster ? (
                  <img src={movie.poster} alt={movie.title}
                    style={{ width: 120, borderRadius: 10, objectFit: 'cover',
                      flexShrink: 0, boxShadow: '0 8px 32px rgba(0,0,0,0.6)' }} />
                ) : (
                  <div style={{ width: 120, height: 180, borderRadius: 10, flexShrink: 0,
                    background: '#18181d', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 32 }}>🎬</div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22,
                    fontWeight: 700, lineHeight: 1.2, color: '#e8e3d8', marginBottom: 8 }}>
                    {movie.title}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 13, color: '#6b6660' }}>{movie.year}</span>
                    <span style={{ color: '#18181d', background: '#c9a84c', borderRadius: 6,
                      padding: '2px 9px', fontSize: 12, fontWeight: 700, display: 'flex',
                      alignItems: 'center', gap: 4 }}>
                      ★ {movie.rating}
                    </span>
                  </div>
                  <div className="gold-line" style={{ marginBottom: 14 }} />
                  <p style={{ fontSize: 13, color: '#9a948a', lineHeight: 1.65 }}>{movie.plot}</p>
                </div>
              </div>

              {/* Cast */}
              <div className="card animate-fade-up-2" style={{ padding: '18px 20px' }}>
                <p style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase',
                  color: '#c9a84c', marginBottom: 14, fontWeight: 500 }}>Cast</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {movie.cast.map(name => (
                    <span key={name} style={{ fontSize: 13, color: '#b8b2a8',
                      background: '#18181d', border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 99, padding: '4px 12px' }}>
                      {name}
                    </span>
                  ))}
                </div>
              </div>

              {/* AI Insight */}
              {insight && sc && (
                <div className="card animate-fade-up-3" style={{ padding: '18px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <p style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase',
                      color: '#c9a84c', fontWeight: 500 }}>AI Sentiment Analysis</p>
                    <span className={sc.cls} style={{ fontSize: 12, fontWeight: 600,
                      borderRadius: 99, padding: '3px 11px' }}>
                      {sc.label}
                    </span>
                  </div>

                  {/* Sentiment meter */}
                  <div style={{ height: 3, background: '#18181d', borderRadius: 2, marginBottom: 16, overflow: 'hidden' }}>
                    <div className={sc.meter} style={{ height: '100%', width: sc.pct,
                      borderRadius: 2, animation: 'meter-grow 1s cubic-bezier(0.22,1,0.36,1) both 0.2s',
                      transition: 'width 1s cubic-bezier(0.22,1,0.36,1)' }} />
                  </div>

                  <p style={{ fontSize: 14, color: '#9a948a', lineHeight: 1.7 }}>{insight.summary}</p>

                  {movie.reviews.length === 0 && (
                    <p style={{ marginTop: 10, fontSize: 12, color: '#6b6660' }}>
                      ⚠ No reviews found on TMDb for this title.
                    </p>
                  )}
                </div>
              )}

              {/* Reviews count badge */}
              {movie.reviews.length > 0 && (
                <div className="animate-fade-up-4" style={{ textAlign: 'center',
                  fontSize: 12, color: '#6b6660' }}>
                  Analysis based on {movie.reviews.length} audience review{movie.reviews.length > 1 ? 's' : ''}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
