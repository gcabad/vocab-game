import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { WORDS } from "@/data/words";
import { fetchAllDefinitions } from "@/services/dictionaryApi";
import type { WordDefinition } from "@/services/dictionaryApi";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import "./WordListScreen.css";

const ITEMS_PER_PAGE = 100;

export const WordListScreen = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [definitions, setDefinitions] = useState<WordDefinition[]>([]);
  const [loadingWord, setLoadingWord] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const observerRef = useRef<HTMLDivElement>(null);

  const sortedWords = useMemo(() => {
    const filtered = search.trim()
      ? WORDS.filter((w) => w.toLowerCase().includes(search.toLowerCase()))
      : WORDS;
    return [...filtered].sort();
  }, [search]);

  const visibleWords = useMemo(
    () => sortedWords.slice(0, visibleCount),
    [sortedWords, visibleCount]
  );

  const hasMore = visibleCount < sortedWords.length;

  useEffect(() => {
    if (!observerRef.current || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasMore]);

  useEffect(() => {
    setVisibleCount(ITEMS_PER_PAGE);
  }, [search]);

  const handleWordClick = useCallback(
    async (word: string) => {
      if (selectedWord === word) {
        setSelectedWord(null);
        setDefinitions([]);
        return;
      }

      setSelectedWord(word);
      setLoadingWord(word);
      setDefinitions([]);

      const defs = await fetchAllDefinitions(word);
      setDefinitions(defs);
      setLoadingWord(null);
    },
    [selectedWord]
  );

  return (
    <div className="wordlist-screen">
      <div className="wordlist-container">
        <div className="wordlist-header">
          <button className="back-button" onClick={() => navigate("/")}>
            ← Volver
          </button>
          <h1 className="wordlist-title">Diccionario</h1>
          <p className="wordlist-subtitle">
            {sortedWords.length.toLocaleString()} palabras
          </p>
        </div>

        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="Buscar palabra..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch("")}>
              ✕
            </button>
          )}
        </div>

        <div className="wordlist-grid">
          {visibleWords.map((word) => (
            <div key={word} className="wordlist-item-wrapper">
              <button
                className={`wordlist-item ${selectedWord === word ? "selected" : ""}`}
                onClick={() => handleWordClick(word)}
              >
                {word}
                <span className="wordlist-arrow">
                  {selectedWord === word ? "▾" : "›"}
                </span>
              </button>

              {selectedWord === word && (
                <div className="word-detail">
                  {loadingWord === word ? (
                    <div className="word-detail-loading">
                      <LoadingSpinner />
                    </div>
                  ) : definitions.length > 0 ? (
                    <div className="word-definitions">
                      {definitions.map((def, i) => (
                        <div key={i} className="word-definition-item">
                          <span className="definition-pos">{def.partOfSpeech}</span>
                          <p className="definition-text">{def.definition}</p>
                          {def.example && (
                            <p className="definition-example">
                              Ejemplo: "{def.example}"
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="word-no-definitions">
                      No se encontraron definiciones
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {hasMore && (
          <div ref={observerRef} className="load-more">
            <LoadingSpinner />
          </div>
        )}
      </div>
    </div>
  );
};
