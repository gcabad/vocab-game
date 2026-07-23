import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useGameState } from "@/utils/useGameState";
import { WordCard } from "@/components/WordCard";
import { OptionButton } from "@/components/OptionButton";
import { ScoreBoard } from "@/components/ScoreBoard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { addToBlacklist } from "@/utils/blacklist";
import type { WordDefinition } from "@/services/dictionaryApi";
import "./GameScreen.css";

export const GameScreen = () => {
  const navigate = useNavigate();
  const { state, loadQuestion, selectOption, nextQuestion, toggleAllDefinitions } = useGameState();
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!loadedRef.current) {
      loadedRef.current = true;
      loadQuestion();
    }
  }, [loadQuestion]);

  useEffect(() => {
    if (state.isGameOver) {
      navigate("/results", {
        state: { score: state.score, total: state.totalQuestions },
      });
    }
  }, [state.isGameOver, state.score, state.totalQuestions, navigate]);

  const handleNext = () => {
    if (state.questionNumber >= state.totalQuestions) {
      nextQuestion();
    } else {
      nextQuestion();
      loadQuestion();
    }
  };

  const handleMarkWrong = (def: WordDefinition) => {
    addToBlacklist(def.word, def.definition);
    alert("Definición marcada como errónea. No volverá a aparecer.");
  };

  if (state.isLoading || !state.currentWord) {
    return (
      <div className="game-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="game-screen">
      <div className="game-container">
        <ScoreBoard
          score={state.score}
          questionNumber={state.questionNumber}
          totalQuestions={state.totalQuestions}
        />

        <p className="instruction">Que significa esta palabra?</p>

        <WordCard word={state.currentWord} />

        <div className="options-container">
          {state.options.map((option) => (
            <OptionButton
              key={option.word}
              option={option}
              isSelected={state.selectedOption === option.word}
              isAnswered={state.isAnswered}
              onClick={() => selectOption(option.word)}
            />
          ))}
        </div>

        {state.isAnswered && (
          <div className="feedback-container">
            {state.isCorrect ? (
              <p className="feedback correct">Correcto!</p>
            ) : (
              <p className="feedback incorrect">Incorrecto</p>
            )}

            <div className="action-buttons">
              <button
                className="action-button secondary"
                onClick={toggleAllDefinitions}
              >
                {state.showAllDefinitions ? "Ocultar definiciones" : "Ver todas las definiciones"}
              </button>

              <button
                className="action-button danger"
                onClick={() => handleMarkWrong(state.currentWord!)}
              >
                Marcar como errónea
              </button>
            </div>

            {state.showAllDefinitions && (
              <div className="all-definitions">
                <h4>Todas las definiciones de "{state.currentWord!.word}":</h4>
                {state.allDefinitions.map((def, index) => (
                  <div
                    key={index}
                    className={`definition-item ${def.definition === state.currentWord!.definition ? "current" : ""}`}
                  >
                    <span className="definition-pos">{def.partOfSpeech}</span>
                    <p className="definition-text">{def.definition}</p>
                    {def.example && (
                      <p className="definition-example">Ejemplo: "{def.example}"</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <button className="next-button" onClick={handleNext}>
              {state.questionNumber >= state.totalQuestions
                ? "Ver Resultados"
                : "Siguiente"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
