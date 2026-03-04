const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

export async function getInsight(title: string, reviews: string[]) {
  if (!reviews.length) return { summary: 'No reviews available to analyze.', sentiment: 'mixed' }

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      // NO response_format — not supported by this model
      messages: [{
        role: 'system',
        content: 'You are a JSON-only API. Respond with ONLY a raw JSON object, no markdown, no backticks, no explanation.',
      }, {
        role: 'user',
        content: `Analyze these reviews for the movie "${title}". Return ONLY this JSON: {"summary":"2-3 sentence summary of audience sentiment","sentiment":"positive"}\n\nValid sentiment values: positive, mixed, negative\n\nReviews:\n${reviews.join('\n---\n')}`,
      }],
    }),
  })

  const data = await res.json()
  console.log('GROQ RAW:', JSON.stringify(data))
  // Check for Groq API errors
  if (data.error) throw new Error(data.error.message)
  
  const content = data.choices[0].message.content.trim()
  
  // Strip markdown code fences if model adds them anyway
  const clean = content.replace(/^```json?\s*/i, '').replace(/```\s*$/i, '').trim()
  
  return JSON.parse(clean)
}