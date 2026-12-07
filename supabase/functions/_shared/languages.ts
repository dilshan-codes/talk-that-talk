export type Lang = { code: string; name: string; nllb: string; mymemory: string };

export const LANGS: Lang[] = [
  { code: 'en', name: 'English',    nllb: 'eng_Latn', mymemory: 'en' },
  { code: 'si', name: 'Sinhala',    nllb: 'sin_Sinh', mymemory: 'si' },
  { code: 'ta', name: 'Tamil',      nllb: 'tam_Taml', mymemory: 'ta' },
  { code: 'hi', name: 'Hindi',      nllb: 'hin_Deva', mymemory: 'hi' },
  { code: 'zh', name: 'Chinese',    nllb: 'zho_Hans', mymemory: 'zh-CN' },
  { code: 'ja', name: 'Japanese',   nllb: 'jpn_Jpan', mymemory: 'ja' },
  { code: 'ko', name: 'Korean',     nllb: 'kor_Hang', mymemory: 'ko' },
  { code: 'fr', name: 'French',     nllb: 'fra_Latn', mymemory: 'fr' },
  { code: 'de', name: 'German',     nllb: 'deu_Latn', mymemory: 'de' },
  { code: 'es', name: 'Spanish',    nllb: 'spa_Latn', mymemory: 'es' },
  { code: 'pt', name: 'Portuguese', nllb: 'por_Latn', mymemory: 'pt' },
  { code: 'it', name: 'Italian',    nllb: 'ita_Latn', mymemory: 'it' },
  { code: 'ru', name: 'Russian',    nllb: 'rus_Cyrl', mymemory: 'ru' },
  { code: 'ar', name: 'Arabic',     nllb: 'arb_Arab', mymemory: 'ar' },
  { code: 'th', name: 'Thai',       nllb: 'tha_Thai', mymemory: 'th' },
  { code: 'vi', name: 'Vietnamese', nllb: 'vie_Latn', mymemory: 'vi' },
  { code: 'id', name: 'Indonesian', nllb: 'ind_Latn', mymemory: 'id' },
  { code: 'tr', name: 'Turkish',    nllb: 'tur_Latn', mymemory: 'tr' },
];

const byCode = new Map(LANGS.map((l) => [l.code, l]));
export const getLang = (code: string) => byCode.get(code);