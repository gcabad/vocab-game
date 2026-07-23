const STORAGE_KEY = "vocab-game-blacklist";

export const getBlacklist = (): string[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const addToBlacklist = (word: string, definition: string): void => {
  const blacklist = getBlacklist();
  const entry = `${word}|||${definition}`;
  if (!blacklist.includes(entry)) {
    blacklist.push(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blacklist));
  }
};

export const isBlacklisted = (word: string, definition: string): boolean => {
  const blacklist = getBlacklist();
  const entry = `${word}|||${definition}`;
  return blacklist.includes(entry);
};

export const removeFromBlacklist = (word: string, definition: string): void => {
  const blacklist = getBlacklist();
  const entry = `${word}|||${definition}`;
  const filtered = blacklist.filter((e) => e !== entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

export const clearBlacklist = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
