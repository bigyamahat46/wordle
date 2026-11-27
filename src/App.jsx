import { useState, useEffect, useCallback } from 'react';
import GameBoard from './components/GameBoard.jsx';
import Keyboard from './components/Keyboard.jsx';
import ResultModal from './components/ResultModal.jsx';
import { WORDS } from './utils/words.js';
import {
  getKeyStatuses,
  WORD_LENGTH,
  MAX_GUESSES
} from './utils/checkGuess.js';
import './App.css';

const pickWord = () =>
  WORDS[Math.floor(Math.random() * WORDS.length)];

export default function App() {
  // Centralised game state
  const [solutionWord, setSolutionWord] = useState(pickWord);
  const [currentGuess, setCurrentGuess] = useState('');
  const [pastGuesses, setPastGuesses] = useState([]);
  const [gameStatus, setGameStatus] = useState('IN_PROGRESS');
  const [message, setMessage] = useState('');

  const flash = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 1400);
  };

  // One handler shared by the physical and on-screen keyboard.
  const handleKey = useCallback(
    (key) => {
      if (gameStatus !== 'IN_PROGRESS') return;

      if (key === 'ENTER') {
        if (currentGuess.length < WORD_LENGTH) {
          return flash('Not enough letters');
        }

        const updated = [...pastGuesses, currentGuess];

        setPastGuesses(updated);
        setCurrentGuess('');

        if (currentGuess === solutionWord) {
          setGameStatus('WON');
        } else if (updated.length === MAX_GUESSES) {
          setGameStatus('LOST');
        }
      } else if (key === 'BACKSPACE') {
        setCurrentGuess((g) => g.slice(0, -1));
      } else if (/^[A-Z]$/.test(key)) {
        if (currentGuess.length < WORD_LENGTH) {
          setCurrentGuess((g) => g + key);
        }
      }
    },
    [gameStatus, currentGuess, pastGuesses, solutionWord]
  );

  // Listen to the physical keyboard.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      if (e.key === 'Enter') {
        handleKey('ENTER');
      } else if (e.key === 'Backspace') {
        handleKey('BACKSPACE');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleKey]);

  // Restart the game.
  const restartGame = () => {
    setSolutionWord(pickWord());
    setCurrentGuess('');
    setPastGuesses([]);
    setGameStatus('IN_PROGRESS');
    setMessage('');
  };

  const keyStatuses = getKeyStatuses(
    pastGuesses,
    solutionWord
  );

  return (
    <main className="game-container">
      <h1 className="game-title">WORDLE</h1>

      {message && (
        <div className="toast">{message}</div>
      )}

      <GameBoard
        pastGuesses={pastGuesses}
        currentGuess={currentGuess}
        solutionWord={solutionWord}
      />

      <Keyboard
        keyStatuses={keyStatuses}
        onKey={handleKey}
      />

      {gameStatus !== 'IN_PROGRESS' && (
        <ResultModal
          gameStatus={gameStatus}
          solutionWord={solutionWord}
          attempts={pastGuesses.length}
          onRestart={restartGame}
        />
      )}
    </main>
  );
}
