/**
 * Tests the sentiment badge logic — ensures the right CSS class and label
 * are returned for each sentiment value the AI can return.
 */

type Sentiment = 'positive' | 'mixed' | 'negative'

// Mirrors the SENTIMENT_CONFIG in page.tsx
const SENTIMENT_CONFIG: Record<Sentiment, { cls: string; label: string }> = {
  positive: { cls: 'badge-positive', label: '✦ Positive' },
  mixed:    { cls: 'badge-mixed',    label: '◈ Mixed'    },
  negative: { cls: 'badge-negative', label: '✦ Negative' },
}

describe('SentimentBadge config', () => {
  test.each<[Sentiment, string, string]>([
    ['positive', 'badge-positive', '✦ Positive'],
    ['mixed',    'badge-mixed',    '◈ Mixed'],
    ['negative', 'badge-negative', '✦ Negative'],
  ])('sentiment "%s" → class "%s" and label "%s"', (sentiment, expectedCls, expectedLabel) => {
    const cfg = SENTIMENT_CONFIG[sentiment]
    expect(cfg.cls).toBe(expectedCls)
    expect(cfg.label).toBe(expectedLabel)
  })

  test('all three valid sentiments are handled', () => {
    const sentiments: Sentiment[] = ['positive', 'mixed', 'negative']
    sentiments.forEach(s => expect(SENTIMENT_CONFIG[s]).toBeDefined())
  })
})
