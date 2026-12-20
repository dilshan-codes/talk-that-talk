import { getLang } from '../_shared/languages.ts';

// Below this match score we assume MyMemory fell back to weak machine translation.
// A starting guess: log a few real results and tune it.
export const MYMEMORY_MIN_MATCH = 0.85;

export type MyMemoryResult = { translation: string; match: number };

export async function myMemory(
  text: string, source: string, target: string,
): Promise<MyMemoryResult | null> {
  const src = getLang(source)?.mymemory;
  const tgt = getLang(target)?.mymemory;
  if (!src || !tgt) return null;

  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text);
  url.searchParams.set('langpair', `${src}|${tgt}`);
  const email = Deno.env.get('MYMEMORY_EMAIL');
  if (email) url.searchParams.set('de', email); // raises the free daily limit

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const data = await res.json();
    const translated: string | undefined = data?.responseData?.translatedText;
    if (Number(data?.responseStatus) !== 200 || !translated) return null;
    if (translated.toUpperCase().includes('MYMEMORY WARNING')) return null; // daily quota used up
    return { translation: translated, match: Number(data.responseData.match ?? 0) };
  } catch {
    return null;
  }
}