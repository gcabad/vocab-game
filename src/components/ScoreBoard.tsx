import "./ScoreBoard.css";

interface ScoreBoardProps {
  score: number;
  questionNumber: number;
  totalQuestions: number;
}

export const ScoreBoard = ({ score, questionNumber, totalQuestions }: ScoreBoardProps) => {
  return (
    <div className="score-board">
      <div className="score-item">
        <span className="score-label">Pregunta</span>
        <span className="score-value">{questionNumber}/{totalQuestions}</span>
      </div>
      <div className="score-divider"></div>
      <div className="score-item">
        <span className="score-label">Puntos</span>
        <span className="score-value score-highlight">{score}</span>
      </div>
    </div>
  );
};
