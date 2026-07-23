import { useNavigate } from "react-router-dom";
import { WORDS } from "@/data/words";
import "./HomeScreen.css";

export const HomeScreen = () => {
  const navigate = useNavigate();

  return (
    <div className="home-screen">
      <div className="home-content">
        <div className="home-icon">📚</div>
        <h1 className="home-title">Vocab Challenge</h1>
        <p className="home-subtitle">
          Pon a prueba tu vocabulario en ingles con preguntas de opcion multiple
        </p>

        <div className="home-word-count">
          <span className="word-count-number">{WORDS.length.toLocaleString()}</span>
          <span className="word-count-label">palabras en el diccionario</span>
        </div>

        <div className="home-features">
          <div className="feature">
            <span className="feature-icon">🎯</span>
            <span>10 preguntas por partida</span>
          </div>
          <div className="feature">
            <span className="feature-icon">⚡</span>
            <span>Retroalimentacion inmediata</span>
          </div>
          <div className="feature">
            <span className="feature-icon">📖</span>
            <span>Aprende nuevas palabras</span>
          </div>
        </div>
        <button className="start-button" onClick={() => navigate("/game")}>
          Comenzar Juego
        </button>
        <button className="wordlist-button" onClick={() => navigate("/words")}>
          📖 Ver lista completa de palabras
        </button>
      </div>
    </div>
  );
};
