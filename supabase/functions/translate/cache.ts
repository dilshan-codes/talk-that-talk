import { isCacheable, normalize } from '../_shared/normalize.ts';
import { db } from './db.ts';

export type Engine = 'seed' | 'mymemory' | 'nllb' | 'gemini';

export async function cacheGet(source: string, target: string, text: string) {
  const { data, error } = await db.rpc('cache_lookup', {
    p_src: source,
    p_tgt: target,
    p_text: normalize(text),
  });
  if (error || !data?.length) return null;
  return { translation: data[0].translated_text as string, engine: data[0].engine as Engine };
}

export async function cachePut(
  source: string, target: string, text: string, translation: string, engine: Engine,
) {
  if (!isCacheable(text)) return;
  await db.from('translations').upsert(
    {
      source_lang: source,
      target_lang: target,
      source_text: normalize(text),
      translated_text: translation,
      engine,
    },
    { onConflict: 'source_lang,target_lang,source_text', ignoreDuplicates: true },
  );
}