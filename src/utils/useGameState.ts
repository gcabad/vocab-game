import { useState, useCallback, useRef } from "react";
import { fetchAllDefinitions, fetchMultipleDefinitions } from "@/services/dictionaryApi";
import { getRandomWord, getRandomWords } from "@/data/words";
import { generateOptions, type GameOption } from "@/utils/generateOptions";
import type { WordDefinition } from "@/services/dictionaryApi";

export interface GameState {
  currentWord: WordDefinition | null;
  allDefinitions: WordDefinition[];
  options: GameOption[];
  score: number;
  questionNumber: number;
  totalQuestions: number;
  isAnswered: boolean;
  selectedOption: string | null;
  isCorrect: boolean | null;
  isLoading: boolean;
  isGameOver: boolean;
  showAllDefinitions: boolean;
}

const TOTAL_QUESTIONS = 10;

export const useGameState = () => {
  const [state, setState] = useState<GameState>({
    currentWord: null,
    allDefinitions: [],
    options: [],
    score: 0,
    questionNumber: 1,
    totalQuestions: TOTAL_QUESTIONS,
    isAnswered: false,
    selectedOption: null,
    isCorrect: null,
    isLoading: true,
    isGameOver: false,
    showAllDefinitions: false,
  });

  const otherWordsRef = useRef<WordDefinition[]>([]);

  const loadQuestion = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      isLoading: true,
      isAnswered: false,
      selectedOption: null,
      isCorrect: null,
      showAllDefinitions: false,
      allDefinitions: [],
    }));

    let attempts = 0;
    let allDefs: WordDefinition[] = [];

    while (allDefs.length === 0 && attempts < 10) {
      const randomWord = getRandomWord();
      allDefs = await fetchAllDefinitions(randomWord);
      attempts++;
    }

    if (allDefs.length === 0) {
      setState((prev) => ({ ...prev, isLoading: false }));
      return;
    }

    const wordData = allDefs[0];

    let otherWords: WordDefinition[] = [];
    let extraAttempts = 0;

    while (otherWords.length < 3 && extraAttempts < 5) {
      const otherRandomWords = getRandomWords(10, wordData.word);
      const otherDefs = await fetchMultipleDefinitions(otherRandomWords);
      const valid = Array.from(otherDefs.values()).filter(
        (w): w is WordDefinition =>
          w !== null && w.word !== wordData.word && w.definition.length >= 15
      );
      otherWords = [...otherWords, ...valid.filter(v => !otherWords.some(o => o.word === v.word))];
      extraAttempts++;
    }

    otherWordsRef.current = otherWords;

    const options = generateOptions(
      wordData.word,
      wordData.definition,
      otherWordsRef.current
    );

    if (options.length < 4) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        currentWord: null,
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      currentWord: wordData,
      allDefinitions: allDefs,
      options,
      isLoading: false,
    }));
  }, []);

  const selectOption = useCallback((selectedWord: string) => {
    setState((prev) => {
      if (prev.isAnswered) return prev;

      const isCorrect =
        prev.options.find((o) => o.word === selectedWord)?.isCorrect ?? false;

      return {
        ...prev,
        isAnswered: true,
        selectedOption: selectedWord,
        isCorrect,
        score: isCorrect ? prev.score + 1 : prev.score,
      };
    });
  }, []);

  const nextQuestion = useCallback(() => {
    setState((prev) => {
      if (prev.questionNumber >= prev.totalQuestions) {
        return { ...prev, isGameOver: true };
      }
      return {
        ...prev,
        questionNumber: prev.questionNumber + 1,
        isLoading: true,
        currentWord: null,
        allDefinitions: [],
        options: [],
        isAnswered: false,
        selectedOption: null,
        isCorrect: null,
        showAllDefinitions: false,
      };
    });
  }, []);

  const startGame = useCallback(() => {
    setState({
      currentWord: null,
      allDefinitions: [],
      options: [],
      score: 0,
      questionNumber: 1,
      totalQuestions: TOTAL_QUESTIONS,
      isAnswered: false,
      selectedOption: null,
      isCorrect: null,
      isLoading: true,
      isGameOver: false,
      showAllDefinitions: false,
    });
  }, []);

  const toggleAllDefinitions = useCallback(() => {
    setState((prev) => ({
      ...prev,
      showAllDefinitions: !prev.showAllDefinitions,
    }));
  }, []);

  return {
    state,
    loadQuestion,
    selectOption,
    nextQuestion,
    startGame,
    toggleAllDefinitions,
  };
};
