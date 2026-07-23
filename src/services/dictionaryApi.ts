import { isBlacklisted } from "@/utils/blacklist";

export interface WordDefinition {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  example?: string;
}

interface DictionaryResponse {
  word: string;
  phonetic?: string;
  phonetics: Array<{ text?: string }>;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      example?: string;
    }>;
  }>;
}

const API_BASE = "https://api.dictionaryapi.dev/api/v2/entries/en";

const cache = new Map<string, WordDefinition[]>();

const BAD_DEFINITIONS = [
  /^\(/,
  /\(specifically\)/i,
  /\(contrasted/i,
  /\(see also\)/i,
  /\(plural\)/i,
  /\(informal\)/i,
  /\(slang\)/i,
  /\(archaic\)/i,
  /\(obsolete\)/i,
  /\(rare\)/i,
  /\(dialect\)/i,
  /\(regional\)/i,
  /\(technical\)/i,
  /\(specialized\)/i,
  /Also called/i,
  /Also known as/i,
  /symbol/i,
  /typographic/i,
  /[‒–—―]/,
  /Unicode/i,
  /ASCII/i,
  /mathematical/i,
  /chemical formula/i,
  /genus /i,
  /species /i,
  /family /i,
  /abbreviation/i,
  /initialism/i,
  /contraction/i,
  /short for/i,
  /variant of/i,
  /inflected form/i,
  /past tense/i,
  /plural of/i,
  /comparative form/i,
  /superlative form/i,
  /^a pack-horse/i,
  /^a horizontal beam/i,
  /^a person who sums/i,
  /^a machine or algorithm/i,
  /^a felt-tipped/i,
  /^a permanent marker/i,
];

const isValidDefinition = (def: string, word: string): boolean => {
  if (!def || def.length < 15) return false;

  for (const pattern of BAD_DEFINITIONS) {
    if (pattern.test(def)) return false;
  }

  if (/^a\s+\w+$/i.test(def)) return false;

  if (isBlacklisted(word, def)) return false;

  return true;
};

const scoreDefinition = (def: string, partOfSpeech: string, index: number, hasExample: boolean): number => {
  let score = 0;

  if (index === 0) score += 5;

  if (partOfSpeech === "adjective") score += 3;
  else if (partOfSpeech === "verb") score += 3;
  else if (partOfSpeech === "noun") score += 1;
  else if (partOfSpeech === "adverb") score += 2;

  if (def.length >= 20 && def.length <= 120) score += 3;

  if (def.length < 30) score -= 1;

  if (hasExample) score += 2;

  if (/\(of .+\)/i.test(def)) score += 2;

  return score;
};

const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const findAllDefinitions = (data: DictionaryResponse[]): WordDefinition[] => {
  const allDefinitions: Array<{
    word: string;
    phonetic: string;
    partOfSpeech: string;
    definition: string;
    example?: string;
    score: number;
  }> = [];

  for (const entry of data) {
    if (!entry.meanings || entry.meanings.length === 0) continue;

    for (const meaning of entry.meanings) {
      if (!meaning.definitions || meaning.definitions.length === 0) continue;

      meaning.definitions.forEach((def, index) => {
        if (!isValidDefinition(def.definition, entry.word)) return;

        const score = scoreDefinition(def.definition, meaning.partOfSpeech, index, !!def.example);

        allDefinitions.push({
          word: entry.word,
          phonetic: entry.phonetic || entry.phonetics?.[0]?.text || "",
          partOfSpeech: meaning.partOfSpeech,
          definition: def.definition,
          example: def.example,
          score,
        });
      });
    }
  }

  if (allDefinitions.length === 0) return [];

  const maxScore = Math.max(...allDefinitions.map(d => d.score));
  const threshold = maxScore - 3;

  const goodDefinitions = allDefinitions.filter(d => d.score >= threshold);
  const shuffled = shuffleArray(goodDefinitions);

  return shuffled.map(({ score: _, ...def }) => def);
};

export const fetchAllDefinitions = async (word: string): Promise<WordDefinition[]> => {
  if (cache.has(word)) {
    return cache.get(word)!;
  }

  try {
    const response = await fetch(`${API_BASE}/${encodeURIComponent(word)}`);

    if (!response.ok) {
      cache.set(word, []);
      return [];
    }

    const data: DictionaryResponse[] = await response.json();

    if (!data || data.length === 0) {
      cache.set(word, []);
      return [];
    }

    const results = findAllDefinitions(data);
    cache.set(word, results);
    return results;
  } catch {
    cache.set(word, []);
    return [];
  }
};

export const fetchDefinition = async (word: string): Promise<WordDefinition | null> => {
  const all = await fetchAllDefinitions(word);
  return all.length > 0 ? all[0] : null;
};

export const fetchMultipleDefinitions = async (
  words: string[]
): Promise<Map<string, WordDefinition | null>> => {
  const results = new Map<string, WordDefinition | null>();

  await Promise.all(
    words.map(async (word) => {
      const def = await fetchDefinition(word);
      results.set(word, def);
    })
  );

  return results;
};
