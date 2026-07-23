import type { WordDefinition } from "@/services/dictionaryApi";

export interface GameOption {
  word: string;
  definition: string;
  isCorrect: boolean;
}

export const generateOptions = (
  correctWord: string,
  correctDefinition: string,
  otherWords: WordDefinition[]
): GameOption[] => {
  const incorrectOptions: GameOption[] = otherWords
    .filter((w): w is WordDefinition => w !== null && w.word !== correctWord)
    .slice(0, 3)
    .map((w) => ({
      word: w.word,
      definition: w.definition,
      isCorrect: false,
    }));

  const correctOption: GameOption = {
    word: correctWord,
    definition: correctDefinition,
    isCorrect: true,
  };

  const allOptions = [correctOption, ...incorrectOptions];
  return shuffleArray(allOptions);
};

const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};
