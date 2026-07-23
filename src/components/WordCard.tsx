import type { WordDefinition } from "@/services/dictionaryApi";
import "./WordCard.css";

interface WordCardProps {
  word: WordDefinition;
}

export const WordCard = ({ word }: WordCardProps) => {
  return (
    <div className="word-card">
      <h2 className="word">{word.word}</h2>
      {word.phonetic && <p className="phonetic">{word.phonetic}</p>}
      <span className="part-of-speech">{word.partOfSpeech}</span>
    </div>
  );
};
