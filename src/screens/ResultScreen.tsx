import { useLocation, useNavigate } from "react-router-dom";
import "./ResultScreen.css";

interface LocationState {
  score: number;
  total: number;
}

export const ResultScreen = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { score, total } = (location.state as LocationState) || { score: 0, total: 10 };

  const percentage = Math.round((score / total) * 100);

  const getMessage = () => {
    if (percentage >= 90) return "Excelente!";
    if (percentage >= 70) return "Muy bien!";
    if (percentage >= 50) return "Buen intento";
    return "Sigue practicando";
  };

  const getEmoji = () => {
    if (percentage >= 90) return "🏆";
    if (percentage >= 70) return "🎉";
    if (percentage >= 50) return "👍";
    return "💪";
  };

  return (
    <div className="result-screen">
      <div className="result-content">
        <div className="result-emoji">{getEmoji()}</div>
        <h1 className="result-title">{getMessage()}</h1>

        <div className="score-circle">
          <span className="score-number">{score}</span>
          <span className="score-divider">/</span>
          <span className="score-total">{total}</span>
        </div>

        <p className="percentage-text">{percentage}% de aciertos</p>

        <div className="result-stats">
          <div className="stat">
            <span className="stat-value correct">{score}</span>
            <span className="stat-label">Correctas</span>
          </div>
          <div className="stat">
            <span className="stat-value incorrect">{total - score}</span>
            <span className="stat-label">Incorrectas</span>
          </div>
        </div>

        <div className="result-buttons">
          <button className="play-again-button" onClick={() => navigate("/game")}>
            Jugar de nuevo
          </button>
          <button className="home-button" onClick={() => navigate("/")}>
            Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
};
