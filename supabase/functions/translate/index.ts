import { corsHeaders, json } from '../_shared/cors.ts';
import { getLang } from '../_shared/languages.ts';
import { cacheGet, cachePut } from './cache.ts';
import { db } from './db.ts';
import { myMemory, MYMEMORY_MIN_MATCH } from './mymemory.ts';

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

  // Only real, active sessions may translate, and only in that session's language pair.
  const { data: session } = await db
    .from('sessions')
    .update({ last_active: new Date().toISOString() }) // also resets the idle timer
    .eq('id', sessionId)
    .select('traveller_lang, local_lang')
    .maybeSingle();
  if (!session || !session.local_lang) return json({ error: 'invalid_session' }, 403);

  const pair = [session.traveller_lang, session.local_lang];
  if (!pair.includes(source) || !pair.includes(target)) {
    return json({ error: 'language_mismatch' }, 403);
  }
  if (source === target) return json({ translation: text, engine: 'none' });

  // Tier 1: our own cache
  const hit = await cacheGet(source, target, text);
  if (hit) return json(hit);

  // Tier 2: MyMemory, trusted only when it reports a high match
  const mm = await myMemory(text, source, target);
  if (mm && mm.match >= MYMEMORY_MIN_MATCH) {
    await cachePut(source, target, text, mm.translation, 'mymemory');
    return json({ translation: mm.translation, engine: 'mymemory' });
  }

  // TODO(nllb): tier 3
  // TODO(gemini): tier 4

  // Everything failed: a weak MyMemory guess beats silence
  if (mm) return json({ translation: mm.translation, engine: 'mymemory-low' });
  return json({ error: 'translation_failed' }, 502);
});