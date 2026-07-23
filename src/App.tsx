import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HomeScreen } from "@/screens/HomeScreen";
import { GameScreen } from "@/screens/GameScreen";
import { ResultScreen } from "@/screens/ResultScreen";
import { WordListScreen } from "@/screens/WordListScreen";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/game" element={<GameScreen />} />
        <Route path="/results" element={<ResultScreen />} />
        <Route path="/words" element={<WordListScreen />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
