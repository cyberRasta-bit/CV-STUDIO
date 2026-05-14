// /api/parse-cv  —  Vercel serverless function
//
// Proxies CV-parser requests from the browser to the Anthropic API.
// The API key lives in the Vercel environment (ANTHROPIC_API_KEY) and
// is never sent to the client.
//
// Frontend POSTs the same body shape it would have sent directly to
// https://api.anthropic.com/v1/messages — this function just forwards
// it with the right auth headers.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error:
        'ANTHROPIC_API_KEY is not set on the server. Add it in Vercel → Settings → Environment Variables and redeploy.',
    });
  }

  // Vercel parses JSON bodies automatically when content-type is application/json
  const body = req.body;
  if (!body || !body.messages) {
    return res.status(400).json({
      error: 'Request body must include a `messages` array.',
    });
  }

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: body.model || 'claude-sonnet-4-20250514',
        max_tokens: body.max_tokens ?? 2000,
        messages: body.messages,
      }),
    });

    const text = await upstream.text();
    // Mirror Anthropic's status + body so the frontend's existing error
    // handling continues to work.
    res
      .status(upstream.status)
      .setHeader('content-type', 'application/json')
      .send(text);
  } catch (err) {
    return res.status(502).json({
      error: 'Upstream Anthropic request failed',
      detail: err?.message || String(err),
    });
  }
}
