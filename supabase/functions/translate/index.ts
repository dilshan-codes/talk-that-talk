import { corsHeaders, json } from '../_shared/cors.ts';
import { getLang } from '../_shared/languages.ts';

const MAX_CHARS = 500;

type Body = { sessionId?: string; text?: string; source?: string; target?: string };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }

  const { sessionId, text, source, target } = body;
  if (!sessionId || !text || !source || !target) return json({ error: 'missing_fields' }, 400);
  if (text.length > MAX_CHARS) return json({ error: 'too_long' }, 413);
  if (!getLang(source) || !getLang(target)) return json({ error: 'unsupported_language' }, 400);

  // TODO(session): verify the session and its language pair
  // TODO(cache): tier 1
  // TODO(mymemory): tier 2
  // TODO(nllb): tier 3
  // TODO(gemini): tier 4

  return json({ translation: `[stub] ${text}`, engine: 'stub' });
});